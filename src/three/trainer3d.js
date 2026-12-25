import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {
  getBrushedMetalMaps,
  getMicroGrainMap,
  FilmicColorGradingShader
} from './utils/pbr.js';

/**
 * Photorealistic Interactive 3D Digital Electronics Trainer Kit (DT-7400)
 * - Persistent WebGL scene (never recreated on switch/wire/card updates!)
 * - Real clickable terminals for +5V, GND, Breadboard Rails, IN_D1..10, OUT_D1..10,
 *   and every IC's Pin 14 (VCC), Pin 7 (GND), IN, and OUT pins
 * - Hover highlight ring, selected-pin pulse ring, and 3D Hint Guide rings + preview arc
 * - True physical connection graph (`getConnectionReport()`) driving honest LED outputs
 *   and real "What Went Wrong?" diagnostics
 */

export const CIRCUIT_OUT_PORTS = {
  half_adder: [0, 1],
  full_adder: [0, 1],
  half_subtractor: [0, 1],
  full_subtractor: [0, 1],
  mux: [0, 4, 5, 6, 7],
  encdec: [0, 1, 4, 5, 6, 7],
  gray: [0, 1, 2, 3],
  parity: [0, 1, 2],
  universal: [0, 1, 2, 3, 4],
  comparator: [0, 1, 2],
  rcacla: [0, 1, 2, 3, 4],
  sr_ff: [0, 1],
  jk_ff: [0, 1],
  d_ff: [0, 1],
  t_ff: [0, 1],
  counter: [0, 1, 2, 3],
  fsm: [0, 4, 5, 6, 7]
};

function makeIcLabelTex(code, sub) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#14171c';
  ctx.fillRect(0, 0, 512, 192);
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let i = 0; i < 600; i++) ctx.fillRect(Math.random() * 512, Math.random() * 192, 2, 2);
  ctx.fillStyle = '#090b0e';
  ctx.beginPath(); ctx.arc(0, 96, 26, -Math.PI / 2, Math.PI / 2); ctx.fill();
  ctx.fillStyle = '#262b33';
  ctx.beginPath(); ctx.arc(36, 152, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d6dbe0';
  ctx.font = 'bold 64px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code + 'N', 268, 94);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = 'bold 34px monospace';
  ctx.fillText(sub, 268, 142);
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('14·VCC', 18, 34);
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'right';
  ctx.fillText('7·GND', 494, 174);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeBcdTex(text = '00') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#140404';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#3f1212';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 152);
  ctx.fillStyle = text === '--' ? '#4f1b1b' : '#ff3333';
  if (text !== '--') {
    ctx.shadowColor = '#dc2626';
    ctx.shadowBlur = 12;
  }
  ctx.font = 'bold 104px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 86);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeBbTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece7db';
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = 'rgba(0,0,0,0.018)';
  for (let i = 0; i < 1200; i++) ctx.fillRect(Math.random() * 1024, Math.random() * 512, 3, 2);
  // Power rail stripes (top red/blue, bottom blue/red)
  ctx.fillStyle = '#b91c1c'; ctx.fillRect(28, 22, 968, 7); ctx.fillRect(28, 483, 968, 7);
  ctx.fillStyle = '#1d4ed8'; ctx.fillRect(28, 46, 968, 7); ctx.fillRect(28, 459, 968, 7);
  // Rail polarity signs
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#b91c1c'; ctx.fillText('+', 10, 32);
  ctx.fillStyle = '#1d4ed8'; ctx.fillText('−', 10, 56);
  ctx.fillStyle = '#1d4ed8'; ctx.fillText('−', 10, 469);
  ctx.fillStyle = '#b91c1c'; ctx.fillText('+', 10, 493);
  // Center DIP IC trench
  ctx.fillStyle = '#dad4c5'; ctx.fillRect(0, 240, 1024, 32);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(1024, 240); ctx.moveTo(0, 272); ctx.lineTo(1024, 272); ctx.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeFaceplateTex() {
  const W = 2048, H = 1200;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const px = (x) => ((x / 12.1) + 0.5) * W;
  const py = (z) => ((z / 6.9) + 0.5) * H;

  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  ctx.strokeStyle = 'rgba(226,232,240,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 28, W - 64, H - 56);

  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARDENCE  DIGITAL TRAINER  DT-7400', px(0), py(-2.98));

  ctx.strokeStyle = 'rgba(203,213,225,0.20)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(px(-5.55), py(-2.85), px(-3.95) - px(-5.55), py(-1.60) - py(-2.85));
  ctx.strokeRect(px(3.95), py(-2.85), px(5.55) - px(3.95), py(-1.45) - py(-2.85));
  ctx.strokeRect(px(3.95), py(-1.25), px(5.55) - px(3.95), py(2.15) - py(-1.25));

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('POWER SUPPLY', px(-4.75), py(-2.64));
  ctx.fillText('+5V     GND', px(-4.75), py(-1.82));
  ctx.fillText('PULSE GEN', px(-4.75), py(-0.20));
  ctx.fillText('PULSERS  P1 / P2', px(-4.75), py(2.05));
  ctx.fillText('LOGIC PROBE', px(4.75), py(-1.62));
  ctx.fillText('GATE BANK', px(4.75), py(-1.02));
  ctx.fillText('BCD', px(4.75), py(0.08));
  ctx.fillText('CRYSTAL CLK', px(4.75), py(1.92));

  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 10; i++) {
    const x = -2.7 + i * 0.6;
    ctx.fillText(`D${i + 1}`, px(x), py(-2.62));
    ctx.fillText(`D${i + 1}`, px(x), py(3.04));
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export class Trainer3DWorkspace {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.wireMode = false;
    this.wireColor = '#ef4444';
    this.pendingPin = null;
    this.hoveredPin = null;
    this.powerOn = true;
    this.swState = new Array(10).fill(0);
    this.outState = new Array(10).fill(0);
    this.currentCircuit = null;
    this.isPresetMode = true;
    this.presetWireGroup = new THREE.Group();
    this.customWireGroup = new THREE.Group();
    this.hintGroup = new THREE.Group();
    this.customWires = []; // { a, b, aLabel, bLabel, color, mesh }
    this.icAnchors = [];
    this.baseTerminals = []; // permanent chassis/breadboard terminals
    this.icTerminals = [];   // per-circuit IC pin terminals
    this.terminalMap = new Map(); // label -> { mesh, pos, kind, group }
    this.swHits = [];
    this.swVisuals = [];
    this.swBases = [];
    this.inPins = [];
    this.outPins = [];
    this.outLedMats = [];
    this.outLedMeshes = [];
    this.swLedMats = [];
    this.swLedMeshes = [];
    this.lpHiMat = null;
    this.lpLoMat = null;
    this.numInputs = 10;
    this.numOutputs = 10;
    this.connectedOutPorts = new Set();
    this.requiredEdges = []; // [{ from, to, color, label }]
    this.icHitMeshes = [];
    this.pulseDots = []; // { mesh, curve, speed, phase }
    this.pulseGroup = new THREE.Group();
    this.sparkGroup = new THREE.Group();
    this.sparks = [];
    this.shortCircuitActive = false;
    this.camTargetGoal = null;
    this.camPosGoal = null;
    this.chassisBaseMat = null;
    this.railAccentMat = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.disposed = false;
    this.hintPair = null;

    this.init();
  }

  init() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || 960));
    const h = Math.max(320, Math.round(rect.height || 600));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1f2329);
    this.scene.fog = new THREE.FogExp2(0x1f2329, 0.015);

    this.camera = new THREE.PerspectiveCamera(25, w / h, 0.1, 100);
    this.camera.position.set(0.25, 6.8, 11.4);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.48;
    pmrem.dispose();

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0, 0.5, 0.1);
    this.controls.maxPolarAngle = Math.PI / 2.08;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 20;

    // Studio bench lighting
    this.scene.add(new THREE.AmbientLight(0xf3efe8, 0.34));
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x262626, 0.48));

    const key = new THREE.DirectionalLight(0xfff5e4, 1.55);
    key.position.set(-6, 15, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.015;
    key.shadow.radius = 3.0;
    key.shadow.camera.left = -8.5;
    key.shadow.camera.right = 8.5;
    key.shadow.camera.top = 6.5;
    key.shadow.camera.bottom = -6.5;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 36;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.52);
    rim.position.set(10, 7, -9);
    this.scene.add(rim);

    // Contact AO shadow
    const aoCanvas = document.createElement('canvas');
    aoCanvas.width = 256; aoCanvas.height = 256;
    const actx = aoCanvas.getContext('2d');
    const agrad = actx.createRadialGradient(128, 128, 20, 128, 128, 124);
    agrad.addColorStop(0, 'rgba(0,0,0,0.62)');
    agrad.addColorStop(0.65, 'rgba(0,0,0,0.28)');
    agrad.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = agrad; actx.fillRect(0, 0, 256, 256);
    const aoPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(14.8, 9.4),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(aoCanvas), transparent: true, depthWrite: false })
    );
    aoPlane.rotation.x = -Math.PI / 2;
    aoPlane.position.y = 0.01;
    this.scene.add(aoPlane);

    // Animated benchtop shader
    this.waterUniforms = {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(0x1f242c) },
      uRippleColor: { value: new THREE.Color(0x3a5166) }
    };
    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.waterUniforms,
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          vUv = uv;
          vec3 p = position;
          float d = length(uv - 0.5) * 18.0;
          float w = sin(d - uTime * 1.4) * 0.025 + sin(p.x * 0.9 + uTime * 0.7) * 0.012;
          p.z += w;
          vWave = w;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uBaseColor;
        uniform vec3 uRippleColor;
        varying vec2 vUv;
        varying float vWave;
        void main() {
          float dist = length(vUv - 0.5);
          float spec = smoothstep(0.0, 0.035, vWave) * 0.35;
          float vig = 1.0 - smoothstep(0.28, 0.62, dist);
          vec3 col = mix(uBaseColor, uRippleColor, clamp(spec + vig * 0.14, 0.0, 0.55));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(46, 32, 96, 64), waterMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.02;
    desk.receiveShadow = true;
    this.scene.add(desk);

    // Subtle GPU dust motes
    const pCount = 56;
    const pArr = new Float32Array(pCount * 3);
    this.pSeeds = [];
    for (let i = 0; i < pCount; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 12;
      pArr[i * 3 + 1] = 1.2 + Math.random() * 2.4;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 6.5;
      this.pSeeds.push({ y: pArr[i * 3 + 1], phase: Math.random() * Math.PI * 2, speed: 0.35 + Math.random() * 0.5 });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    this.benchParticles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0xe5e7eb, size: 0.045, transparent: true, opacity: 0.22, depthWrite: false })
    );
    this.scene.add(this.benchParticles);
    this.clock = new THREE.Clock();

    this.kitGroup = new THREE.Group();
    this.scene.add(this.kitGroup);
    this.icGroup = new THREE.Group();
    this.wireGroup = new THREE.Group();
    this.wireGroup.add(this.presetWireGroup, this.customWireGroup, this.pulseGroup, this.sparkGroup);
    this.kitGroup.add(this.icGroup, this.wireGroup, this.hintGroup);

    // Hover & selected pin rings
    const ringGeo = new THREE.RingGeometry(0.125, 0.175, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.hoverRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    this.hoverRing.visible = false;
    this.kitGroup.add(this.hoverRing);

    const selGeo = new THREE.RingGeometry(0.14, 0.21, 24);
    selGeo.rotateX(-Math.PI / 2);
    this.selectedRing = new THREE.Mesh(
      selGeo,
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95, side: THREE.DoubleSide })
    );
    this.selectedRing.visible = false;
    this.kitGroup.add(this.selectedRing);

    this.buildChassis();
    this.applyTheme(document.documentElement.dataset.theme || 'midnight');
    this.themeObs = new MutationObserver(() => {
      this.applyTheme(document.documentElement.dataset.theme || 'midnight');
    });
    this.themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.setupPostProcessing(w, h, dpr);

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(this.container);
    this.onResizeBound = () => this.resize();
    this.onPointerDownBound = (e) => this.handlePointerDown(e);
    this.onPointerMoveBound = (e) => this.handlePointerMove(e);
    window.addEventListener('resize', this.onResizeBound);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMoveBound);

    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  setupPostProcessing(w, h, dpr) {
    try {
      const rt = new THREE.WebGLRenderTarget(Math.round(w * dpr), Math.round(h * dpr), {
        type: THREE.HalfFloatType,
        samples: 4
      });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(w, h);
      this.composer.addPass(new RenderPass(this.scene, this.camera));

      this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.14, 0.28, 1.85);
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());

      this.colorGradingPass = new ShaderPass(FilmicColorGradingShader);
      this.colorGradingPass.uniforms.uWarmth.value = 0.008;
      this.colorGradingPass.uniforms.uContrast.value = 1.05;
      this.colorGradingPass.uniforms.uSaturation.value = 0.94;
      this.colorGradingPass.uniforms.uVignette.value = 0.18;
      this.composer.addPass(this.colorGradingPass);
    } catch {
      this.composer = null;
    }
  }

  buildChassis() {
    const metalMaps = getBrushedMetalMaps(256);
    const grain = getMicroGrainMap(12);

    const footGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.16, 18);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x0c0e11, roughness: 0.94 });
    [[-5.5, -2.9], [5.5, -2.9], [-5.5, 2.9], [5.5, 2.9]].forEach(([fx, fz]) => {
      const f = new THREE.Mesh(footGeo, footMat);
      f.position.set(fx, 0.08, fz); f.castShadow = true;
      this.kitGroup.add(f);
    });

    this.chassisBaseMat = new THREE.MeshPhysicalMaterial({
      color: 0x171b22, roughness: 0.42, metalness: 0.58,
      bumpMap: metalMaps.bumpMap || grain, bumpScale: 0.006,
      clearcoat: 0.15, clearcoatRoughness: 0.55
    });
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(12.4, 0.68, 7.2),
      this.chassisBaseMat
    );
    base.position.y = 0.46; base.castShadow = true; base.receiveShadow = true;
    this.kitGroup.add(base);

    this.railAccentMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.85, roughness: 0.30 });
    [-6.25, 6.25].forEach((rx) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 7.24), this.railAccentMat);
      r.position.set(rx, 0.46, 0); r.castShadow = true;
      this.kitGroup.add(r);
    });

    const fpTex = makeFaceplateTex();
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x1d232c, roughness: 0.6 });
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(12.1, 0.04, 6.9),
      [edgeMat, edgeMat, new THREE.MeshStandardMaterial({ map: fpTex, roughness: 0.58, metalness: 0.16, bumpMap: grain, bumpScale: 0.003 }), edgeMat, edgeMat, edgeMat]
    );
    trim.position.y = 0.81; trim.receiveShadow = true;
    this.kitGroup.add(trim);

    const screwGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.035, 16);
    const screwMat = new THREE.MeshStandardMaterial({ color: 0xd4a94e, metalness: 0.92, roughness: 0.24 });
    [[-5.82, -3.22], [5.82, -3.22], [-5.82, 3.22], [5.82, 3.22]].forEach(([sx, sz]) => {
      const s = new THREE.Mesh(screwGeo, screwMat);
      s.position.set(sx, 0.84, sz);
      this.kitGroup.add(s);
    });

    // Dual white breadboard
    const bbEdge = new THREE.MeshStandardMaterial({ color: 0xe0dace, roughness: 0.78 });
    const bbTop = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.16, 2.95),
      [bbEdge, bbEdge, new THREE.MeshPhysicalMaterial({ map: makeBbTex(), roughness: 0.66, clearcoat: 0.08, bumpMap: grain, bumpScale: 0.003 }), bbEdge, bbEdge, bbEdge]
    );
    bbTop.position.set(0, 0.90, 0.0); bbTop.receiveShadow = true; bbTop.castShadow = true;
    this.kitGroup.add(bbTop);

    // 288 Instanced breadboard tie-point holes
    const holeGeo = new THREE.BoxGeometry(0.056, 0.014, 0.056);
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.95 });
    const holeInst = new THREE.InstancedMesh(holeGeo, holeMat, 36 * 8);
    const dummy = new THREE.Object3D();
    let hi = 0;
    for (let c = 0; c < 36; c++) {
      for (let r = 0; r < 8; r++) {
        dummy.position.set(-3.32 + c * 0.19, 0.984, r < 4 ? -1.02 + r * 0.20 : 0.30 + (r - 4) * 0.20);
        dummy.updateMatrix();
        holeInst.setMatrixAt(hi++, dummy.matrix);
      }
    }
    holeInst.instanceMatrix.needsUpdate = true;
    this.kitGroup.add(holeInst);

    // Clickable Breadboard Power Rail Tie-Posts (+5V Red Rail & GND Blue Rail)
    this.addTerminalPin(new THREE.Vector3(-3.32, 0.98, -1.27), 'RAIL_VCC', 0xb91c1c, { radius: 0.085, kind: 'rail', permanent: true });
    this.addTerminalPin(new THREE.Vector3(-3.32, 0.98,  1.27), 'RAIL_GND', 0x1d4ed8, { radius: 0.085, kind: 'rail', permanent: true });

    // Left deck: +5V / GND banana binding posts
    const jRed = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 18), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.36 }));
    jRed.position.set(-5.05, 0.94, -2.20);
    const jBlk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.28, 18), new THREE.MeshStandardMaterial({ color: 0x11151b, roughness: 0.44 }));
    jBlk.position.set(-4.45, 0.94, -2.20);
    const brass = new THREE.MeshStandardMaterial({ color: 0xd4a94e, metalness: 0.94, roughness: 0.18 });
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 12), brass); c1.position.set(-5.05, 0.95, -2.20);
    const c2 = c1.clone(); c2.position.x = -4.45;
    this.kitGroup.add(jRed, jBlk, c1, c2);
    this.addTerminalPin(new THREE.Vector3(-5.05, 1.07, -2.20), '+5V', 0xb91c1c, { kind: 'pwr', permanent: true });
    this.addTerminalPin(new THREE.Vector3(-4.45, 1.07, -2.20), 'GND', 0x334155, { kind: 'pwr', permanent: true });

    // Pulse Gen knob
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.35, 0.36, 28), new THREE.MeshStandardMaterial({ color: 0xb8bec8, roughness: 0.28, metalness: 0.80 }));
    knob.position.set(-4.75, 0.98, 0.45); knob.castShadow = true;
    const knobCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.45 }));
    knobCap.position.set(-4.75, 1.17, 0.45);
    this.kitGroup.add(knob, knobCap);

    // Pulsers P1 / P2
    const pBaseMat = new THREE.MeshStandardMaterial({ color: 0x2f3744, roughness: 0.45 });
    const pCapMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.35 });
    [-5.02, -4.48].forEach((px) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), pBaseMat); b.position.set(px, 0.88, 1.56);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.12, 16), pCapMat); cap.position.set(px, 0.98, 1.56);
      this.kitGroup.add(b, cap);
    });

    // Right deck: Power rocker + Logic Probe + Fixed Gate Bank + BCD + Crystal Clock
    this.powerMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xff2626, emissiveIntensity: 1.5, roughness: 0.28 });
    const pwr = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.26, 0.38), this.powerMat);
    pwr.position.set(4.75, 0.94, -2.35); pwr.castShadow = true;
    this.kitGroup.add(pwr);

    this.lpHiMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x22c55e, emissiveIntensity: 0.2 });
    const lpHi = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), this.lpHiMat);
    lpHi.position.set(4.45, 0.89, -1.90);
    this.lpLoMat = new THREE.MeshStandardMaterial({ color: 0x5c1818, emissive: 0xef4444, emissiveIntensity: 0.2 });
    const lpLo = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), this.lpLoMat);
    lpLo.position.set(5.05, 0.89, -1.90);
    this.kitGroup.add(lpHi, lpLo);

    const miniIcMat = new THREE.MeshStandardMaterial({ color: 0x12151a, roughness: 0.55 });
    [-0.74, -0.44, -0.14].forEach((iz) => {
      const mic = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.12, 0.22), miniIcMat);
      mic.position.set(4.75, 0.88, iz); mic.castShadow = true;
      this.kitGroup.add(mic);
    });

    this.bcdTex = makeBcdTex('00');
    this.bcdMat = new THREE.MeshStandardMaterial({ map: this.bcdTex, emissive: 0xff2a2a, emissiveMap: this.bcdTex, emissiveIntensity: 1.5, roughness: 0.22 });
    const bcdBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.06, 1.04),
      new THREE.MeshStandardMaterial({ color: 0x0f1216, roughness: 0.4, metalness: 0.45 })
    );
    bcdBezel.position.set(4.75, 0.84, 0.72);
    this.bcdScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.90), this.bcdMat);
    this.bcdScreen.rotation.x = -Math.PI / 2;
    this.bcdScreen.position.set(4.75, 0.875, 0.72);
    this.kitGroup.add(bcdBezel, this.bcdScreen);

    [4.30, 4.75, 5.20].forEach((cx) => {
      const cb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.28), pBaseMat); cb.position.set(cx, 0.88, 1.56);
      const ccap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 14), new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.32 }));
      ccap.position.set(cx, 0.98, 1.56);
      this.kitGroup.add(cb, ccap);
    });

    // Top Row: 10 Output LEDs + 10 Blue Machined Banana-Socket Ports
    const bezelGeo = new THREE.CylinderGeometry(0.15, 0.17, 0.06, 16);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.88, roughness: 0.24 });
    const ledGeo = new THREE.SphereGeometry(0.115, 16, 12);
    for (let i = 0; i < 10; i++) {
      const x = -2.7 + i * 0.6;
      const bez = new THREE.Mesh(bezelGeo, bezelMat); bez.position.set(x, 0.84, -2.30);
      const mat = new THREE.MeshPhysicalMaterial({ color: 0x4b1515, emissive: 0xff2626, emissiveIntensity: 0, roughness: 0.16, clearcoat: 1.0 });
      const led = new THREE.Mesh(ledGeo, mat); led.position.set(x, 0.91, -2.30); led.castShadow = true;
      this.kitGroup.add(bez, led);
      this.outLedMats.push(mat); this.outLedMeshes.push(led);
      this.outPins.push(this.addTerminalPin(new THREE.Vector3(x, 0.85, -1.80), `OUT_D${i + 1}`, 0x2563eb, { kind: 'out', idx: i, permanent: true }));
    }

    // Bottom Row: 10 Green Machined Banana-Socket Ports + 10 Toggle Switches
    const swBaseGeo = new THREE.BoxGeometry(0.32, 0.14, 0.40);
    const swBaseMat = new THREE.MeshStandardMaterial({ color: 0x27303d, metalness: 0.5, roughness: 0.46 });
    const leverGeo = new THREE.CylinderGeometry(0.032, 0.044, 0.44, 14);
    const leverMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.94, roughness: 0.18 });
    for (let i = 0; i < 10; i++) {
      const x = -2.7 + i * 0.6;
      this.inPins.push(this.addTerminalPin(new THREE.Vector3(x, 0.85, 1.80), `IN_D${i + 1}`, 0x15803d, { kind: 'in', idx: i, permanent: true }));

      const ledMat = new THREE.MeshPhysicalMaterial({ color: 0x3b1212, emissive: 0xff2626, emissiveIntensity: 0, clearcoat: 0.9 });
      const ind = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), ledMat);
      ind.position.set(x, 0.90, 2.20);
      this.kitGroup.add(ind);
      this.swLedMats.push(ledMat); this.swLedMeshes.push(ind);

      const sBase = new THREE.Mesh(swBaseGeo, swBaseMat); sBase.position.set(x, 0.88, 2.62); sBase.castShadow = true;
      const lever = new THREE.Mesh(leverGeo, leverMat); lever.position.set(x, 1.10, 2.62); lever.castShadow = true;
      lever.userData.swIdx = i;
      this.kitGroup.add(sBase, lever);
      this.swBases.push(sBase); this.swHits.push(lever); this.swVisuals.push(lever);
    }
  }

  addTerminalPin(pos, label, colorHex, opts = {}) {
    const { radius = 0.11, kind = 'pin', idx = -1, permanent = false, parentGroup = null } = opts;
    const portGroup = new THREE.Group();
    portGroup.position.copy(pos);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.09, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.15 })
    );
    collar.position.y = 0.02;
    collar.userData.pinLabel = label;
    collar.userData.pinKind = kind;
    collar.userData.pinIdx = idx;

    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, 0.09, 16),
      new THREE.MeshStandardMaterial({ color: 0xd4a94e, metalness: 0.92, roughness: 0.22 })
    );
    ring.position.y = 0.024;
    ring.userData.pinLabel = label;

    const bore = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.36, radius * 0.36, 0.098, 12),
      new THREE.MeshStandardMaterial({ color: 0x0a0c0f, roughness: 0.95 })
    );
    bore.position.y = 0.026;

    portGroup.add(collar, ring, bore);
    (parentGroup || this.kitGroup).add(portGroup);

    if (permanent) this.baseTerminals.push(collar);
    else this.icTerminals.push(collar);

    this.terminalMap.set(label, { mesh: collar, pos: pos.clone(), kind, idx, group: portGroup });
    return portGroup;
  }

  getAllClickableTerminals() {
    return [...this.baseTerminals, ...this.icTerminals].filter((m) => {
      let cur = m;
      while (cur) {
        if (cur.visible === false) return false;
        cur = cur.parent;
      }
      return true;
    });
  }

  createNeatWire(p1, p2, color = '#a33232', lift = 0.22, laneZ = null) {
    const group = new THREE.Group();
    const y = Math.max(p1.y, p2.y) + lift;
    const zMid = laneZ !== null ? laneZ : (p1.z + p2.z) * 0.5;
    const pts = [
      p1.clone(),
      new THREE.Vector3(p1.x, y, p1.z),
      new THREE.Vector3(p1.x, y, zMid),
      new THREE.Vector3(p2.x, y, zMid),
      new THREE.Vector3(p2.x, y, p2.z),
      p2.clone()
    ];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.14);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.020, 8, false),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.50, metalness: 0.02, clearcoat: 0.14 })
    );
    tube.castShadow = true;
    group.add(tube);
    group.userData.curve = curve;

    const bootGeo = new THREE.BoxGeometry(0.068, 0.10, 0.068);
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.7 });
    const b1 = new THREE.Mesh(bootGeo, bootMat); b1.position.copy(p1).y += 0.04;
    const b2 = new THREE.Mesh(bootGeo, bootMat); b2.position.copy(p2).y += 0.04;
    group.add(b1, b2);
    return group;
  }

  clearCircuitTerminals() {
    this.icTerminals.forEach((m) => {
      if (m.userData?.pinLabel) this.terminalMap.delete(m.userData.pinLabel);
    });
    this.icTerminals = [];
  }

  buildRequiredEdges(circuit) {
    const edges = [];
    const outPorts = CIRCUIT_OUT_PORTS[circuit.id] || [0, 1, 2];
    // 1. Power post to breadboard rails
    edges.push({ from: '+5V', to: 'RAIL_VCC', color: '#dc2626', reason: 'Power +5V post → Red breadboard rail' });
    edges.push({ from: 'GND', to: 'RAIL_GND', color: '#334155', reason: 'Power GND post → Blue breadboard rail' });
    // 2. Every IC Pin 14 (VCC) & Pin 7 (GND)
    this.icAnchors.forEach((anc, i) => {
      const code = (circuit.ics?.[i] || `IC${i + 1}`).split(' ')[0];
      edges.push({ from: `IC${i + 1}_VCC`, to: 'RAIL_VCC', color: '#dc2626', reason: `${code} Pin 14 (VCC) → +5V rail` });
      edges.push({ from: `IC${i + 1}_GND`, to: 'RAIL_GND', color: '#334155', reason: `${code} Pin 7 (GND) → GND rail` });
    });
    // 3. Input switches D1..D{icCount}
    this.icAnchors.forEach((anc, i) => {
      const code = (circuit.ics?.[i] || `IC${i + 1}`).split(' ')[0];
      edges.push({ from: `IN_D${i + 1}`, to: `IC${i + 1}_IN`, color: ['#f59e0b', '#22c55e', '#38bdf8', '#a78bfa'][i % 4], reason: `Input D${i + 1} → ${code} input pin` });
    });
    // 4. Every active output LED port
    outPorts.forEach((portIdx, k) => {
      const srcIdx = k % this.icAnchors.length;
      const code = (circuit.ics?.[srcIdx] || `IC${srcIdx + 1}`).split(' ')[0];
      edges.push({ from: `IC${srcIdx + 1}_OUT`, to: `OUT_D${portIdx + 1}`, color: ['#38bdf8', '#a78bfa', '#f59e0b', '#22c55e'][k % 4], reason: `${code} output → LED D${portIdx + 1}` });
    });
    return edges;
  }

  hasEdge(a, b) {
    return this.customWires.some(
      (w) => (w.aLabel === a && w.bLabel === b) || (w.aLabel === b && w.bLabel === a)
    );
  }

  loadCircuit(circuit, showPresetWires = true, preserveCustomWires = false) {
    const circuitChanged = !this.currentCircuit || this.currentCircuit.id !== circuit.id;
    this.currentCircuit = circuit;
    this.isPresetMode = showPresetWires;

    if (circuitChanged || !preserveCustomWires) {
      this.customWires = [];
      this.customWireGroup.clear();
      this.pendingPin = null;
      this.selectedRing.visible = false;
      this.clearHint();
    }

    if (circuitChanged) {
      this.icGroup.clear();
      this.icHitMeshes = [];
      this.clearCircuitTerminals();
      this.icAnchors = [];

      const ics = circuit.ics || ['74LS08 (AND)'];
      const legGeo = new THREE.BoxGeometry(0.046, 0.20, 0.07);
      const legMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, metalness: 0.94, roughness: 0.18 });
      const dummy = new THREE.Object3D();

      ics.forEach((icStr, idx) => {
        const code = icStr.split(' ')[0];
        const sub = (icStr.split(' ')[1] || '').replace(/[()]/g, '');
        const x = (idx - (ics.length - 1) / 2) * 2.05;
        const g = new THREE.Group();
        g.position.set(x, 1.07, 0.0);

        const sideMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.62 });
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.20, 0.88), [
          sideMat, sideMat,
          new THREE.MeshStandardMaterial({ map: makeIcLabelTex(code, sub), roughness: 0.50, metalness: 0.08 }),
          sideMat, sideMat, sideMat
        ]);
        body.castShadow = true;
        body.userData.icStr = icStr;
        g.add(body);
        this.icHitMeshes.push(body);

        const legs = new THREE.InstancedMesh(legGeo, legMat, 14);
        legs.castShadow = true;
        let li = 0;
        for (let p = 0; p < 7; p++) {
          const lx = -0.56 + p * 0.186;
          dummy.position.set(lx, -0.06, 0.46); dummy.updateMatrix(); legs.setMatrixAt(li++, dummy.matrix);
          dummy.position.set(lx, -0.06, -0.46); dummy.updateMatrix(); legs.setMatrixAt(li++, dummy.matrix);
        }
        legs.instanceMatrix.needsUpdate = true;
        g.add(legs);
        this.icGroup.add(g);

        const anc = {
          x,
          code,
          pin14: new THREE.Vector3(x - 0.56, 0.99, -0.60),
          pin7:  new THREE.Vector3(x + 0.56, 0.99,  0.60),
          inPos: new THREE.Vector3(x - 0.19, 0.99,  0.60),
          outPos: new THREE.Vector3(x + 0.19, 0.99, -0.60)
        };
        this.icAnchors.push(anc);

        // Add real clickable IC pin sockets right on the breadboard tie-points!
        this.addTerminalPin(anc.pin14, `IC${idx + 1}_VCC`, 0xdc2626, { radius: 0.068, kind: 'ic_vcc', idx, parentGroup: this.icGroup });
        this.addTerminalPin(anc.pin7,  `IC${idx + 1}_GND`, 0x334155, { radius: 0.068, kind: 'ic_gnd', idx, parentGroup: this.icGroup });
        this.addTerminalPin(anc.inPos, `IC${idx + 1}_IN`,  0x16a34a, { radius: 0.068, kind: 'ic_in',  idx, parentGroup: this.icGroup });
        this.addTerminalPin(anc.outPos,`IC${idx + 1}_OUT`, 0x2563eb, { radius: 0.068, kind: 'ic_out', idx, parentGroup: this.icGroup });
      });

      this.requiredEdges = this.buildRequiredEdges(circuit);
    }

    this.rebuildPresetWires(showPresetWires);
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
  }

  rebuildPresetWires(showPresetWires) {
    this.isPresetMode = showPresetWires;
    this.presetWireGroup.clear();
    if (!showPresetWires || !this.currentCircuit) return;

    const palette = ['#c48b2d', '#2d7a4f', '#2c6b94', '#7c5ca8'];
    const topVccZ = -1.27;
    const botGndZ = 1.27;

    this.presetWireGroup.add(this.createNeatWire(new THREE.Vector3(-5.05, 1.07, -2.20), new THREE.Vector3(-3.32, 0.99, topVccZ), '#b91c1c', 0.16, -1.62));
    this.presetWireGroup.add(this.createNeatWire(new THREE.Vector3(-4.45, 1.07, -2.20), new THREE.Vector3(-3.32, 0.99, botGndZ), '#1b1f26', 0.22, -1.48));

    this.icAnchors.forEach((anc) => {
      this.presetWireGroup.add(this.createNeatWire(anc.pin14, new THREE.Vector3(anc.pin14.x, 0.99, topVccZ), '#b91c1c', 0.06, -0.94));
      this.presetWireGroup.add(this.createNeatWire(anc.pin7,  new THREE.Vector3(anc.pin7.x,  0.99, botGndZ), '#1b1f26', 0.06,  0.94));
    });

    const outPorts = CIRCUIT_OUT_PORTS[this.currentCircuit.id] || [0, 1, 2];

    this.icAnchors.forEach((anc, i) => {
      const swX = -2.7 + i * 0.6;
      const inLaneZ = 0.88 + i * 0.14;
      this.presetWireGroup.add(this.createNeatWire(new THREE.Vector3(swX, 0.90, 1.80), anc.inPos, palette[i % palette.length], 0.12 + i * 0.05, inLaneZ));
    });

    outPorts.forEach((portIdx, k) => {
      const srcAnc = this.icAnchors[k % this.icAnchors.length];
      const ledX = -2.7 + portIdx * 0.6;
      const outLaneZ = -0.84 - (k % 5) * 0.11;
      this.presetWireGroup.add(this.createNeatWire(srcAnc.outPos, new THREE.Vector3(ledX, 0.90, -1.80), palette[(k + 2) % palette.length], 0.10 + (k % 4) * 0.045, outLaneZ));
    });

    this.icAnchors.forEach((anc, i) => {
      if (i + 1 < this.icAnchors.length) {
        const nextAnc = this.icAnchors[i + 1];
        const gapX = (anc.x + nextAnc.x) * 0.5;
        const pts = [
          anc.outPos.clone(),
          new THREE.Vector3(anc.outPos.x, 1.12, -0.78),
          new THREE.Vector3(gapX, 1.12, -0.78),
          new THREE.Vector3(gapX, 1.12,  0.78),
          new THREE.Vector3(nextAnc.inPos.x, 1.12, 0.78),
          nextAnc.inPos.clone()
        ];
        const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.14);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, 38, 0.020, 8, false),
          new THREE.MeshPhysicalMaterial({ color: '#2c6b94', roughness: 0.48, metalness: 0.02, clearcoat: 0.14 })
        );
        tube.castShadow = true;
        this.presetWireGroup.add(tube);
      }
    });
  }

  rebuildPulseDots() {
    this.pulseGroup.clear();
    this.pulseDots = [];
    const dotGeo = new THREE.SphereGeometry(0.038, 10, 8);
    const activeGroups = this.isPresetMode ? this.presetWireGroup.children : this.customWireGroup.children;
    activeGroups.slice(0, 18).forEach((wg, i) => {
      const curve = wg.userData?.curve;
      if (!curve) return;
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0xfbbf24 });
      const mesh = new THREE.Mesh(dotGeo, mat);
      this.pulseGroup.add(mesh);
      this.pulseDots.push({ mesh, curve, speed: 0.42 + (i % 4) * 0.08, phase: (i * 0.19) % 1 });
    });
  }

  triggerShortSparks(pos) {
    this.sparkGroup.clear();
    this.sparks = [];
    const sGeo = new THREE.SphereGeometry(0.032, 8, 6);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xfef08a : 0xf97316, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(sGeo, mat);
      m.position.copy(pos);
      this.sparkGroup.add(m);
      this.sparks.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 2.8,
        vy: 1.4 + Math.random() * 2.2,
        vz: (Math.random() - 0.5) * 2.8,
        life: 0.9 + Math.random() * 0.5
      });
    }
  }

  isShortCircuited() {
    return this.hasEdge('+5V', 'GND') || this.hasEdge('RAIL_VCC', 'RAIL_GND') || this.hasEdge('+5V', 'RAIL_GND') || this.hasEdge('GND', 'RAIL_VCC');
  }

  removeShortWires() {
    const bad = new Set(['+5V|GND', 'GND|+5V', 'RAIL_VCC|RAIL_GND', 'RAIL_GND|RAIL_VCC', '+5V|RAIL_GND', 'RAIL_GND|+5V', 'GND|RAIL_VCC', 'RAIL_VCC|GND']);
    let removed = 0;
    for (let i = this.customWires.length - 1; i >= 0; i--) {
      const w = this.customWires[i];
      if (bad.has(`${w.aLabel}|${w.bLabel}`)) {
        this.customWireGroup.remove(w.mesh);
        this.customWires.splice(i, 1);
        removed++;
      }
    }
    this.shortCircuitActive = false;
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
    return removed;
  }

  applyTheme(themeName = 'midnight') {
    const t = String(themeName).toLowerCase();
    const pal = t === 'paper'
      ? { bg: 0x26211c, base: 0x3d352c, rail: 0xc29b4a, wBase: 0x2c241c, wRip: 0x6b563c }
      : t === 'sage'
      ? { bg: 0x16211c, base: 0x24332b, rail: 0xb8734b, wBase: 0x16241d, wRip: 0x355e4a }
      : { bg: 0x1f2329, base: 0x171b22, rail: 0x6b7280, wBase: 0x1f242c, wRip: 0x3a5166 };
    if (this.scene) {
      this.scene.background = new THREE.Color(pal.bg);
      if (this.scene.fog) this.scene.fog.color.setHex(pal.bg);
    }
    if (this.chassisBaseMat) this.chassisBaseMat.color.setHex(pal.base);
    if (this.railAccentMat) this.railAccentMat.color.setHex(pal.rail);
    if (this.waterUniforms) {
      this.waterUniforms.uBaseColor.value.setHex(pal.wBase);
      this.waterUniforms.uRippleColor.value.setHex(pal.wRip);
    }
  }

  setCameraPreset(name = 'iso') {
    const map = {
      iso:      { pos: new THREE.Vector3(0.25, 6.8, 11.4), tgt: new THREE.Vector3(0, 0.5, 0.1) },
      top:      { pos: new THREE.Vector3(0.0, 12.2, 0.6),  tgt: new THREE.Vector3(0, 0.5, 0.0) },
      ic:       { pos: new THREE.Vector3(0.0, 4.1, 4.3),   tgt: new THREE.Vector3(0, 0.95, 0.0) },
      switches: { pos: new THREE.Vector3(0.0, 4.2, 7.6),   tgt: new THREE.Vector3(0, 0.9, 2.1) }
    };
    const p = map[name] || map.iso;
    this.camPosGoal = p.pos.clone();
    this.camTargetGoal = p.tgt.clone();
  }

  getSnapshotDataUrl() {
    try {
      if (this.composer) this.composer.render();
      else this.renderer.render(this.scene, this.camera);
      return this.renderer.domElement.toDataURL('image/png');
    } catch {
      return '';
    }
  }

  plantFault() {
    if (!this.currentCircuit) return null;
    this.isPresetMode = false;
    this.presetWireGroup.clear();
    this.customWireGroup.clear();
    this.customWires = [];
    // Add all required wires except 1 random critical fault (Pin 7 GND or an output LED)
    const dropIdx = this.requiredEdges.length > 3 ? Math.min(3, this.requiredEdges.length - 1) : 0;
    const dropped = this.requiredEdges[dropIdx];
    this.requiredEdges.forEach((e, i) => {
      if (i !== dropIdx) this.addWireByLabels(e.from, e.to, e.color);
    });
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
    return dropped;
  }

  recomputeConnectedOutputs() {
    this.connectedOutPorts.clear();
    if (!this.currentCircuit) return;
    if (this.isPresetMode) {
      const outPorts = CIRCUIT_OUT_PORTS[this.currentCircuit.id] || [0, 1, 2];
      outPorts.forEach((p) => this.connectedOutPorts.add(p));
      return;
    }
    // In Build From Scratch mode, an output port ONLY lights up when physically wired to an IC_OUT
    // AND that IC is powered & grounded, AND the power rails are hooked up!
    const report = this.getConnectionReport();
    if (!report.hasVccRail || !report.hasGndRail) return;
    this.customWires.forEach((w) => {
      const isOutA = w.aLabel?.startsWith('OUT_D');
      const isOutB = w.bLabel?.startsWith('OUT_D');
      const isIcA = w.aLabel?.endsWith('_OUT');
      const isIcB = w.bLabel?.endsWith('_OUT');
      if (isOutA && isIcB) {
        const outIdx = parseInt(w.aLabel.replace('OUT_D', ''), 10) - 1;
        const icIdx = parseInt(w.bLabel.replace('IC', ''), 10) - 1;
        if (report.icPowered[icIdx] && report.icGrounded[icIdx]) this.connectedOutPorts.add(outIdx);
      } else if (isOutB && isIcA) {
        const outIdx = parseInt(w.bLabel.replace('OUT_D', ''), 10) - 1;
        const icIdx = parseInt(w.aLabel.replace('IC', ''), 10) - 1;
        if (report.icPowered[icIdx] && report.icGrounded[icIdx]) this.connectedOutPorts.add(outIdx);
      }
    });
  }

  getConnectionReport() {
    const ics = this.currentCircuit?.ics || [];
    const totalReq = this.requiredEdges.length;

    if (this.isPresetMode) {
      const outPorts = CIRCUIT_OUT_PORTS[this.currentCircuit?.id] || [0, 1, 2];
      return {
        isPreset: true,
        complete: true,
        doneCount: totalReq,
        totalCount: totalReq,
        totalWires: totalReq,
        hasVccRail: true,
        hasGndRail: true,
        icPowered: ics.map(() => true),
        icGrounded: ics.map(() => true),
        connectedOutPorts: [...outPorts],
        missingEdges: [],
        allChecks: [
          { ok: true, label: '+5V supply post → Red breadboard rail' },
          { ok: true, label: 'GND supply post → Blue breadboard rail' },
          { ok: true, label: `All ${ics.length} IC Pin 14 (VCC) & Pin 7 (GND) shorted to rails` },
          { ok: true, label: `Input switches & ${outPorts.length} output LED sockets wired` }
        ]
      };
    }

    const hasVccRail = this.hasEdge('+5V', 'RAIL_VCC');
    const hasGndRail = this.hasEdge('GND', 'RAIL_GND');
    const icPowered = this.icAnchors.map((_, i) => this.hasEdge(`IC${i + 1}_VCC`, 'RAIL_VCC') || this.hasEdge(`IC${i + 1}_VCC`, '+5V'));
    const icGrounded = this.icAnchors.map((_, i) => this.hasEdge(`IC${i + 1}_GND`, 'RAIL_GND') || this.hasEdge(`IC${i + 1}_GND`, 'GND'));

    const missingEdges = this.requiredEdges.filter((e) => !this.hasEdge(e.from, e.to));
    const doneCount = totalReq - missingEdges.length;

    const allChecks = [];
    allChecks.push({ ok: hasVccRail, label: hasVccRail ? '+5V post connected to red rail' : 'Missing: wire +5V post → RAIL_VCC (red tie-post)' });
    allChecks.push({ ok: hasGndRail, label: hasGndRail ? 'GND post connected to blue rail' : 'Missing: wire GND post → RAIL_GND (blue tie-post)' });
    this.icAnchors.forEach((anc, i) => {
      if (!icPowered[i]) allChecks.push({ ok: false, label: `Missing: ${anc.code} Pin 14 (VCC) → RAIL_VCC` });
      if (!icGrounded[i]) allChecks.push({ ok: false, label: `Missing: ${anc.code} Pin 7 (GND) → RAIL_GND` });
    });
    if (this.icAnchors.length && icPowered.every(Boolean) && icGrounded.every(Boolean)) {
      allChecks.push({ ok: true, label: `All ${this.icAnchors.length} IC power pins (14·VCC & 7·GND) wired` });
    }
    const missingSignals = missingEdges.filter((e) => e.from.startsWith('IN_') || e.to.startsWith('OUT_'));
    if (missingSignals.length === 0 && totalReq > 0) {
      allChecks.push({ ok: true, label: 'All input switches & output LED ports wired' });
    } else {
      missingSignals.slice(0, 4).forEach((m) => allChecks.push({ ok: false, label: `Missing: ${m.reason}` }));
      if (missingSignals.length > 4) {
        allChecks.push({ ok: false, label: `...and ${missingSignals.length - 4} more signal wire(s)` });
      }
    }

    const connectedOut = [];
    if (hasVccRail && hasGndRail) {
      this.customWires.forEach((w) => {
        const check = (oL, iL) => {
          if (oL?.startsWith('OUT_D') && iL?.endsWith('_OUT')) {
            const outIdx = parseInt(oL.replace('OUT_D', ''), 10) - 1;
            const icIdx = parseInt(iL.replace('IC', ''), 10) - 1;
            if (icPowered[icIdx] && icGrounded[icIdx]) connectedOut.push(outIdx);
          }
        };
        check(w.aLabel, w.bLabel);
        check(w.bLabel, w.aLabel);
      });
    }

    return {
      isPreset: false,
      complete: missingEdges.length === 0,
      doneCount,
      totalCount: totalReq,
      totalWires: this.customWires.length,
      hasVccRail,
      hasGndRail,
      icPowered,
      icGrounded,
      connectedOutPorts: [...new Set(connectedOut)],
      missingEdges,
      allChecks
    };
  }

  addWireByLabels(fromLabel, toLabel, color = null) {
    const tA = this.terminalMap.get(fromLabel);
    const tB = this.terminalMap.get(toLabel);
    if (!tA || !tB || fromLabel === toLabel) return false;
    if (this.hasEdge(fromLabel, toLabel)) return false;

    const a = new THREE.Vector3(), b = new THREE.Vector3();
    tA.mesh.getWorldPosition(a);
    tB.mesh.getWorldPosition(b);
    const col = color || this.wireColor;
    const lift = 0.14 + (this.customWires.length % 5) * 0.045;
    const mesh = this.createNeatWire(a, b, col, lift);
    this.customWireGroup.add(mesh);
    this.customWires.push({ a, b, aLabel: fromLabel, bLabel: toLabel, color: col, mesh });
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
    if (this.isShortCircuited()) {
      this.shortCircuitActive = true;
      this.triggerShortSparks(a.clone().lerp(b, 0.5));
      this.callbacks.onShortCircuit?.(fromLabel, toLabel);
    }
    return true;
  }

  wireNextMissingStep() {
    const report = this.getConnectionReport();
    if (!report.missingEdges.length) return null;
    const edge = report.missingEdges[0];
    this.addWireByLabels(edge.from, edge.to, edge.color);
    this.clearHint();
    return edge;
  }

  undoLastWire() {
    const last = this.customWires.pop();
    if (!last) return null;
    this.customWireGroup.remove(last.mesh);
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
    this.shortCircuitActive = this.isShortCircuited();
    return last;
  }

  clearAllWires() {
    this.isPresetMode = false;
    this.presetWireGroup.clear();
    this.customWireGroup.clear();
    this.pulseGroup.clear();
    this.pulseDots = [];
    this.customWires = [];
    this.pendingPin = null;
    this.shortCircuitActive = false;
    this.selectedRing.visible = false;
    this.clearHint();
    this.recomputeConnectedOutputs();
  }

  restorePresetWires() {
    this.customWires = [];
    this.customWireGroup.clear();
    this.pendingPin = null;
    this.shortCircuitActive = false;
    this.selectedRing.visible = false;
    this.clearHint();
    this.rebuildPresetWires(true);
    this.recomputeConnectedOutputs();
    this.rebuildPulseDots();
  }

  highlightStep(fromLabel, toLabel) {
    this.clearHint();
    const tA = this.terminalMap.get(fromLabel);
    const tB = this.terminalMap.get(toLabel);
    if (!tA || !tB) return;

    const a = new THREE.Vector3(), b = new THREE.Vector3();
    tA.mesh.getWorldPosition(a);
    tB.mesh.getWorldPosition(b);
    this.hintPair = { a, b };

    const makeRing = (pos, color) => {
      const geo = new THREE.RingGeometry(0.13, 0.22, 24);
      geo.rotateX(-Math.PI / 2);
      const r = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide }));
      r.position.set(pos.x, pos.y + 0.08, pos.z);
      r.userData.isHintRing = true;
      return r;
    };
    this.hintGroup.add(makeRing(a, 0x38bdf8), makeRing(b, 0xfbbf24));

    const mid = a.clone().lerp(b, 0.5);
    mid.y = Math.max(a.y, b.y) + 0.72;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
    const arc = new THREE.Line(
      arcGeo,
      new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.14, gapSize: 0.08 })
    );
    arc.computeLineDistances();
    this.hintGroup.add(arc);
  }

  clearHint() {
    this.hintGroup.clear();
    this.hintPair = null;
  }

  setIoCount(numIn = 10, numOut = 10) {
    this.numInputs = Math.max(1, Math.min(10, Number(numIn) || 10));
    this.numOutputs = Math.max(1, Math.min(10, Number(numOut) || 10));
    for (let i = 0; i < 10; i++) {
      const sIn = i < this.numInputs, sOut = i < this.numOutputs;
      if (this.swBases[i]) this.swBases[i].visible = sIn;
      if (this.swVisuals[i]) this.swVisuals[i].visible = sIn;
      if (this.swLedMeshes[i]) this.swLedMeshes[i].visible = sIn;
      if (this.inPins[i]) this.inPins[i].visible = sIn;
      if (this.outLedMeshes[i]) this.outLedMeshes[i].visible = sOut;
      if (this.outPins[i]) this.outPins[i].visible = sOut;
    }
  }

  updateState({ powerOn, sw, out, bcd }) {
    this.powerOn = powerOn;
    this.recomputeConnectedOutputs();
    if (this.powerMat) this.powerMat.emissiveIntensity = powerOn ? 1.55 : 0.0;
    this.outLedMats.forEach((m, i) => {
      m.emissiveIntensity = (powerOn && out[i] && this.connectedOutPorts.has(i)) ? 2.1 : 0.0;
    });
    if (this.lpHiMat && this.lpLoMat) {
      const probeActive = powerOn && this.connectedOutPorts.has(0);
      this.lpHiMat.emissiveIntensity = probeActive && out[0] ? 1.8 : 0.08;
      this.lpLoMat.emissiveIntensity = probeActive && !out[0] ? 1.8 : 0.08;
    }
    this.swLedMats.forEach((m, i) => { m.emissiveIntensity = powerOn && sw[i] ? 1.6 : 0.0; });
    this.swVisuals.forEach((lever, i) => { lever.rotation.x = sw[i] ? -0.34 : 0.34; });
    if (this.bcdScreen && this.bcdMat) {
      const nextBcd = powerOn ? bcd : '--';
      if (this._lastBcdText !== nextBcd) {
        this._lastBcdText = nextBcd;
        if (this.bcdTex) this.bcdTex.dispose();
        this.bcdTex = makeBcdTex(nextBcd);
        this.bcdMat.map = this.bcdTex;
        this.bcdMat.emissiveMap = this.bcdTex;
        this.bcdMat.needsUpdate = true;
      }
      this.bcdMat.emissiveIntensity = powerOn ? 1.55 : 0.0;
    }
  }

  handlePointerMove(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.wireMode) {
      const hits = this.raycaster.intersectObjects(this.getAllClickableTerminals(), false);
      if (hits.length) {
        const pin = hits[0].object;
        const p = new THREE.Vector3();
        pin.getWorldPosition(p);
        this.hoverRing.position.set(p.x, p.y + 0.06, p.z);
        this.hoverRing.visible = true;
        this.renderer.domElement.style.cursor = 'crosshair';
        this.hoveredPin = pin;
      } else {
        this.hoverRing.visible = false;
        this.renderer.domElement.style.cursor = 'grab';
        this.hoveredPin = null;
      }
    } else {
      this.hoverRing.visible = false;
      const swHits = this.raycaster.intersectObjects(this.swHits.filter((s) => s.visible), false);
      this.renderer.domElement.style.cursor = swHits.length ? 'pointer' : 'grab';
    }
  }

  handlePointerDown(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    if (this.wireMode) {
      const hits = this.raycaster.intersectObjects(this.getAllClickableTerminals(), false);
      if (hits.length) {
        const pin = hits[0].object;
        const pLabel = pin.userData.pinLabel;
        if (!this.pendingPin) {
          this.pendingPin = pin;
          const p = new THREE.Vector3();
          pin.getWorldPosition(p);
          this.selectedRing.position.set(p.x, p.y + 0.07, p.z);
          this.selectedRing.visible = true;
          this.callbacks.onStatus?.(`Wire start: ${pLabel} — click destination pin/socket`);
        } else if (this.pendingPin === pin) {
          this.pendingPin = null;
          this.selectedRing.visible = false;
          this.callbacks.onStatus?.('Wire cancelled. Click any pin to start a new wire.');
        } else {
          const fromLabel = this.pendingPin.userData.pinLabel;
          const added = this.addWireByLabels(fromLabel, pLabel, this.wireColor);
          this.pendingPin = null;
          this.selectedRing.visible = false;
          if (added) {
            this.callbacks.onStatus?.(`Wired ${fromLabel} → ${pLabel}`);
            this.callbacks.onWiresChanged?.(this.getConnectionReport());
          } else {
            this.callbacks.onStatus?.(`Already connected: ${fromLabel} ↔ ${pLabel}`);
          }
        }
      }
      return;
    }

    const swHits = this.raycaster.intersectObjects(this.swHits.filter((s) => s.visible), false);
    if (swHits.length) {
      this.callbacks.onToggleSwitch?.(swHits[0].object.userData.swIdx);
      return;
    }
    const icHits = this.raycaster.intersectObjects(this.icHitMeshes, false);
    if (icHits.length && icHits[0].object.userData?.icStr) {
      this.callbacks.onSelectIc?.(icHits[0].object.userData.icStr);
    }
  }

  resize() {
    if (this.disposed || !this.container) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(100, Math.round(rect.width));
    const h = Math.max(100, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    if (this.composer) {
      this.composer.setPixelRatio(dpr);
      this.composer.setSize(w, h);
    }
    if (this.bloomPass) {
      this.bloomPass.setSize(w, h);
    }
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (typeof document !== 'undefined' && document.hidden) return;
    const dt = this.clock ? Math.min(this.clock.getDelta(), 0.05) : 0.016;
    const t = this.waterUniforms ? (this.waterUniforms.uTime.value += dt) : 0;

    if (this.benchParticles && this.pSeeds) {
      const attr = this.benchParticles.geometry.attributes.position;
      for (let i = 0; i < this.pSeeds.length; i++) {
        const s = this.pSeeds[i];
        attr.array[i * 3 + 1] = s.y + Math.sin(t * s.speed + s.phase) * 0.14;
      }
      attr.needsUpdate = true;
    }

    // Pulse selected & hint rings
    const pulse = 1 + Math.sin(t * 6.5) * 0.18;
    if (this.selectedRing?.visible) {
      this.selectedRing.scale.set(pulse, pulse, 1);
    }
    if (this.hintGroup?.children?.length) {
      this.hintGroup.children.forEach((c) => {
        if (c.userData?.isHintRing) c.scale.set(pulse, pulse, 1);
      });
    }

    // Animated current pulses along active wires when POWER ON
    const showPulse = this.powerOn && !this.shortCircuitActive;
    this.pulseGroup.visible = showPulse;
    if (showPulse && this.pulseDots.length) {
      for (let i = 0; i < this.pulseDots.length; i++) {
        const pd = this.pulseDots[i];
        const u = (t * pd.speed + pd.phase) % 1;
        pd.curve.getPointAt(u, pd.mesh.position);
      }
    }

    // Short-circuit spark physics
    if (this.sparks.length) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        sp.vy -= 5.8 * dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.material.opacity = Math.max(0, sp.life);
        if (sp.life <= 0) {
          this.sparkGroup.remove(sp.mesh);
          this.sparks.splice(i, 1);
        }
      }
    }

    // Smooth camera preset transition
    if (this.camPosGoal && this.camTargetGoal) {
      this.camera.position.lerp(this.camPosGoal, 0.12);
      this.controls.target.lerp(this.camTargetGoal, 0.12);
      if (this.camera.position.distanceTo(this.camPosGoal) < 0.05) {
        this.camPosGoal = null;
        this.camTargetGoal = null;
      }
    }

    this.controls.update();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObs?.disconnect();
    this.themeObs?.disconnect();
    window.removeEventListener('resize', this.onResizeBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMoveBound);
    this.controls.dispose();
    this.scene?.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose?.());
        else obj.material.dispose?.();
      }
    });
    this.renderer.dispose();
  }
}
