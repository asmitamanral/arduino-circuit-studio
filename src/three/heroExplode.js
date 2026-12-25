import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createArduinoUno } from './models/uno.js';
import { createEsp32Board } from './models/esp32.js';
import { createRaspberryPiBoard } from './models/raspberryPi.js';
import { createGsmModuleBoard } from './models/gsmModule.js';
import { createDigitalTrainerBoard } from './models/digitalTrainer.js';

/**
 * Scroll-Driven 3D Exploded-View Showcase for the Ardence Homepage
 * Smoothly scatters every component of the active board outward as the user scrolls down,
 * and snaps them back intact when scrolling up. Supports Uno, ESP32, Raspberry Pi 4B, and SIM800L GSM.
 */
export class HeroExplodeShowcase {
  constructor(container) {
    this.container = container;
    this.active = true;
    this.targetProgress = 0;
    this.currentProgress = 0;
    this.activeBoardType = 'uno';
    this.boards = new Map();
    this.explodeParts = new Map(); // boardType -> Array<{ obj, basePos, baseRot, offset, rotDelta }>
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    this.rafId = null;
    this.onProgressChange = null;
    this.onCalloutsUpdate = null;
    this._projVec = new THREE.Vector3();

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 640;
    const height = this.container.clientHeight || 460;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    this.camera.position.set(0, 7.6, 12.2);
    this.camera.lookAt(0, 0.5, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.container.appendChild(this.renderer.domElement);

    // Subtle studio reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    // Warm editorial 3-point + rim lighting
    this.scene.add(new THREE.AmbientLight(0xfff4e0, 0.72));
    this.scene.add(new THREE.HemisphereLight(0xfffaf0, 0xd4a373, 0.45));

    const keyLight = new THREE.DirectionalLight(0xffe6bd, 1.55);
    keyLight.position.set(-10, 18, 12);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffe2cc, 0.45);
    fillLight.position.set(12, 8, -6);
    this.scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff8eb, 0.65);
    rimLight.position.set(4, 10, -14);
    this.scene.add(rimLight);

    // Stage pivot for smooth orbit & breathing float
    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    // Soft floating radial contact shadow underneath the board
    this.shadowMesh = this.createFloatingShadow();
    this.scene.add(this.shadowMesh);

    // Volumetric transition effects behind & around the scatter animation
    this.currentTheme = 'paper';
    this.createVolumetricAura();
    this.createTechnicalRings();
    this.createPaperDraftingGrid();
    this.createSageAstrolabe();
    this.createDepthParticles();
    this.setTheme(this.currentTheme);

    // Build initial board
    this.setBoard('uno');

    // Subtle pointer parallax
    this.container.addEventListener('pointermove', (e) => {
      const rect = this.container.getBoundingClientRect();
      this.pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      this.pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    this.container.addEventListener('pointerleave', () => {
      this.pointerX = 0;
      this.pointerY = 0;
    });

    window.addEventListener('resize', () => this.resize());

    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  createFloatingShadow() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(68, 42, 18, 0.30)');
    grad.addColorStop(0.55, 'rgba(68, 42, 18, 0.11)');
    grad.addColorStop(1, 'rgba(68, 42, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const tex = new THREE.CanvasTexture(canvas);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.5, 7.2),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -1.25;
    return mesh;
  }

  getThemeColors(theme = 'paper') {
    if (theme === 'midnight') {
      return {
        auraInner: 'rgba(56, 189, 248, 0.34)',
        auraMid: 'rgba(14, 165, 233, 0.14)',
        auraOuter: 'rgba(14, 165, 233, 0)',
        ring: 0x38bdf8,
        ringSecondary: 0x7dd3fc,
        guide: 0x38bdf8,
        particle: 0xbae6fd
      };
    }
    if (theme === 'sage') {
      return {
        auraInner: 'rgba(224, 185, 96, 0.30)',
        auraMid: 'rgba(111, 181, 141, 0.12)',
        auraOuter: 'rgba(111, 181, 141, 0)',
        ring: 0xd4a94e,
        ringSecondary: 0x86c9a2,
        guide: 0xd4a94e,
        particle: 0xf1dfb0
      };
    }
    return {
      auraInner: 'rgba(217, 119, 85, 0.24)',
      auraMid: 'rgba(217, 168, 92, 0.10)',
      auraOuter: 'rgba(217, 168, 92, 0)',
      ring: 0xc45b36,
      ringSecondary: 0x0f766e,
      guide: 0xa48862,
      particle: 0xd98a2b
    };
  }

  createAuraTexture(inner, mid, outer) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 248);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.42, mid);
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  createVolumetricAura() {
    const c = this.getThemeColors(this.currentTheme);
    this.auraMat = new THREE.MeshBasicMaterial({
      map: this.createAuraTexture(c.auraInner, c.auraMid, c.auraOuter),
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      depthTest: false,
      blending: THREE.NormalBlending
    });
    // Rear volumetric light halo plane safely behind all 3D geometry (never slices PCB)
    this.auraMesh = new THREE.Mesh(new THREE.PlaneGeometry(22, 16.5), this.auraMat);
    this.auraMesh.position.set(0, 0.4, -6.5);
    this.auraMesh.renderOrder = -10;
    this.scene.add(this.auraMesh);

    // Secondary horizontal ground aura below the dropped PCB
    this.beamMat = new THREE.MeshBasicMaterial({
      map: this.createAuraTexture(c.auraInner, c.auraMid, c.auraOuter),
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.beamMesh = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), this.beamMat);
    this.beamMesh.rotation.x = -Math.PI / 2;
    this.beamMesh.position.set(0, -1.38, 0);
    this.beamMesh.renderOrder = -5;
    this.scene.add(this.beamMesh);
  }

  createTechnicalRings() {
    this.ringsGroup = new THREE.Group();
    this.ringsGroup.position.y = -0.35;
    this.scene.add(this.ringsGroup);

    this.ringMaterials = [];
    const ringConfigs = [
      { radius: 3.85, tube: 0.018, y: 0.0, opacity: 0.16, dashed: false },
      { radius: 5.15, tube: 0.013, y: 0.35, opacity: 0.10, dashed: true },
      { radius: 6.45, tube: 0.010, y: 0.85, opacity: 0.06, dashed: false }
    ];

    this.ringMeshes = ringConfigs.map((cfg) => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xc45b36,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false
      });
      this.ringMaterials.push({ mat, baseOpacity: cfg.opacity, baseY: cfg.y });

      let obj;
      if (cfg.dashed) {
        const segGeo = new THREE.BufferGeometry();
        const segs = 72;
        const pts = [];
        for (let i = 0; i < segs; i += 2) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          pts.push(Math.cos(a0) * cfg.radius, 0, Math.sin(a0) * cfg.radius);
          pts.push(Math.cos(a1) * cfg.radius, 0, Math.sin(a1) * cfg.radius);
        }
        segGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x0f766e,
          transparent: true,
          opacity: cfg.opacity,
          depthWrite: false
        });
        obj = new THREE.LineSegments(segGeo, lineMat);
        this.ringMaterials[this.ringMaterials.length - 1].mat = lineMat;
        this.ringMaterials[this.ringMaterials.length - 1].isSecondary = true;
      } else {
        obj = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, 96), mat);
        obj.rotation.x = Math.PI / 2;
      }
      obj.position.y = cfg.y;
      this.ringsGroup.add(obj);
      return obj;
    });

    // Subtle vertical explosion lift guide lines
    const guidePts = [];
    const guideCount = 12;
    for (let i = 0; i < guideCount; i++) {
      const angle = (i / guideCount) * Math.PI * 2;
      const r = 2.6 + (i % 3) * 0.95;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      guidePts.push(x, -0.6, z, x, 3.6, z);
    }
    const guideGeo = new THREE.BufferGeometry();
    guideGeo.setAttribute('position', new THREE.Float32BufferAttribute(guidePts, 3));
    this.guideMat = new THREE.LineBasicMaterial({
      color: 0xa48862,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.guideLines = new THREE.LineSegments(guideGeo, this.guideMat);
    this.ringsGroup.add(this.guideLines);
  }

  // PAPER theme signature: crisp architectural crosshair axes & drafting corner brackets
  createPaperDraftingGrid() {
    this.paperGroup = new THREE.Group();
    this.paperGroup.position.y = -0.78;
    this.scene.add(this.paperGroup);

    const axisPts = [];
    const extent = 6.2;
    // X and Z primary drafting axes
    axisPts.push(-extent, 0, 0, extent, 0, 0);
    axisPts.push(0, 0, -extent, 0, 0, extent);
    // Fine tick marks along axes every 0.85 units
    for (let d = -5.1; d <= 5.1; d += 0.85) {
      if (Math.abs(d) < 0.2) continue;
      axisPts.push(d, 0, -0.14, d, 0, 0.14);
      axisPts.push(-0.14, 0, d, 0.14, 0, d);
    }
    // Corner registration L-brackets framing the exploded board footprint
    const bx = 4.6;
    const bz = 3.5;
    const arm = 0.7;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => {
      axisPts.push(sx * bx, 0, sz * bz, sx * (bx - arm), 0, sz * bz);
      axisPts.push(sx * bx, 0, sz * bz, sx * bx, 0, sz * (bz - arm));
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(axisPts, 3));
    this.paperAxisMat = new THREE.LineBasicMaterial({
      color: 0xc45b36,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
    this.paperAxes = new THREE.LineSegments(geo, this.paperAxisMat);
    this.paperGroup.add(this.paperAxes);

    // Subtle square drafting frame ring
    const sqPts = [
      -3.8, 0.45, -2.9,  3.8, 0.45, -2.9,
       3.8, 0.45, -2.9,  3.8, 0.45,  2.9,
       3.8, 0.45,  2.9, -3.8, 0.45,  2.9,
      -3.8, 0.45,  2.9, -3.8, 0.45, -2.9
    ];
    const sqGeo = new THREE.BufferGeometry();
    sqGeo.setAttribute('position', new THREE.Float32BufferAttribute(sqPts, 3));
    this.paperFrameMat = new THREE.LineBasicMaterial({
      color: 0x0f766e,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.paperFrame = new THREE.LineSegments(sqGeo, this.paperFrameMat);
    this.paperGroup.add(this.paperFrame);
  }

  // SAGE theme signature: antique brass astrolabe compass ticks & harmonic rings
  createSageAstrolabe() {
    this.sageGroup = new THREE.Group();
    this.sageGroup.position.y = -0.15;
    this.scene.add(this.sageGroup);

    const tickPts = [];
    const outerR = 5.4;
    const ticks = 48;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * Math.PI * 2;
      const major = i % 6 === 0;
      const len = major ? 0.48 : 0.18;
      tickPts.push(
        Math.cos(a) * (outerR - len), 0, Math.sin(a) * (outerR - len),
        Math.cos(a) * outerR, 0, Math.sin(a) * outerR
      );
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPts, 3));
    this.sageTickMat = new THREE.LineBasicMaterial({
      color: 0xd4a94e,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    this.sageTicks = new THREE.LineSegments(tickGeo, this.sageTickMat);
    this.sageGroup.add(this.sageTicks);

    // Delicate tilted brass armillary ring
    this.sageArmillaryMat = new THREE.MeshBasicMaterial({
      color: 0xe6c67d,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    });
    this.sageArmillary = new THREE.Mesh(
      new THREE.TorusGeometry(4.65, 0.015, 8, 96),
      this.sageArmillaryMat
    );
    this.sageArmillary.rotation.x = Math.PI / 2 - 0.32;
    this.sageArmillary.rotation.z = 0.22;
    this.sageGroup.add(this.sageArmillary);

    // Secondary soft emerald botanical ring
    this.sageEmeraldMat = new THREE.MeshBasicMaterial({
      color: 0x6fb58d,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    });
    this.sageEmeraldRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.014, 8, 84),
      this.sageEmeraldMat
    );
    this.sageEmeraldRing.rotation.x = Math.PI / 2 + 0.16;
    this.sageGroup.add(this.sageEmeraldRing);
  }

  createDepthParticles() {
    const count = 160;
    this.particleBase = new Float32Array(count * 3);
    this.particleDirs = new Float32Array(count * 3);
    this.particlePos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.0 + Math.random() * 5.2;
      const y = -0.8 + Math.random() * 3.8;
      const bx = Math.cos(angle) * radius;
      const bz = Math.sin(angle) * radius;

      this.particleBase[i * 3] = bx;
      this.particleBase[i * 3 + 1] = y;
      this.particleBase[i * 3 + 2] = bz;

      this.particleDirs[i * 3] = Math.cos(angle) * (1.4 + Math.random() * 2.2);
      this.particleDirs[i * 3 + 1] = 0.8 + Math.random() * 2.6;
      this.particleDirs[i * 3 + 2] = Math.sin(angle) * (1.4 + Math.random() * 2.2);

      this.particlePos[i * 3] = bx;
      this.particlePos[i * 3 + 1] = y;
      this.particlePos[i * 3 + 2] = bz;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.particlePos, 3));

    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sctx = spriteCanvas.getContext('2d');
    const sg = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    sg.addColorStop(0, 'rgba(255,255,255,1)');
    sg.addColorStop(0.35, 'rgba(255,255,255,0.65)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);

    this.particleMat = new THREE.PointsMaterial({
      color: 0xd98a2b,
      size: 0.24,
      map: new THREE.CanvasTexture(spriteCanvas),
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });

    this.depthParticles = new THREE.Points(geo, this.particleMat);
    this.depthParticles.userData.count = count;
    this.scene.add(this.depthParticles);
  }

  prepareExplodeVectors(boardType, boardObj) {
    const parts = [];
    const group = boardObj.group;
    const children = group.children;

    // Identify the main PCB base (widest horizontal mesh) so it stays anchored/drops slightly
    let maxFootprint = -1;
    let pcbObj = null;
    children.forEach((child) => {
      if (child.isInstancedMesh) return;
      if (child.isMesh && child.geometry) {
        child.geometry.computeBoundingBox();
        const box = child.geometry.boundingBox;
        if (box) {
          const sx = box.max.x - box.min.x;
          const sz = box.max.z - box.min.z;
          const fp = sx * sz;
          if (fp > maxFootprint) {
            maxFootprint = fp;
            pcbObj = child;
          }
        }
      }
    });

    children.forEach((child, idx) => {
      // Skip invisible raycast hit boxes
      if (child.isMesh && child.material && child.material.visible === false) return;
      if (child.isLight) return;

      const basePos = child.position.clone();
      const baseRot = child.rotation.clone();

      if (child === pcbObj) {
        // PCB drops slightly downward as the anchor layer
        parts.push({
          obj: child,
          basePos,
          baseRot,
          offset: new THREE.Vector3(0, -0.85, 0),
          rotDelta: new THREE.Euler(0, 0, 0)
        });
        return;
      }

      // Compute center direction outward from board origin
      const box = new THREE.Box3().setFromObject(child);
      const center = new THREE.Vector3();
      if (!box.isEmpty()) {
        box.getCenter(center);
      } else {
        center.copy(basePos);
      }

      const len = Math.hypot(center.x, center.z);
      const dirX = len > 0.25 ? center.x / len : Math.cos(idx * 1.9);
      const dirZ = len > 0.25 ? center.z / len : Math.sin(idx * 1.9);

      const radialSpread = child.isInstancedMesh ? 0.55 : (1.15 + (idx % 4) * 0.35);
      const layerLift = child.isInstancedMesh
        ? 1.1 + (idx % 3) * 0.45
        : 1.45 + (idx % 5) * 0.52;

      parts.push({
        obj: child,
        basePos,
        baseRot,
        offset: new THREE.Vector3(dirX * radialSpread, layerLift, dirZ * radialSpread),
        rotDelta: new THREE.Euler(
          ((idx % 2 === 0 ? 1 : -1) * 0.24),
          ((idx % 3 === 0 ? 1 : -1) * 0.32),
          ((idx % 2 === 1 ? 1 : -1) * 0.16)
        )
      });
    });

    this.explodeParts.set(boardType, parts);
  }

  setBoard(boardType = 'uno') {
    if (!['uno', 'esp32', 'rpi', 'gsm', 'trainer'].includes(boardType)) boardType = 'uno';

    if (!this.boards.has(boardType)) {
      let inst;
      if (boardType === 'esp32') inst = createEsp32Board();
      else if (boardType === 'rpi') inst = createRaspberryPiBoard();
      else if (boardType === 'gsm') inst = createGsmModuleBoard();
      else if (boardType === 'trainer') inst = createDigitalTrainerBoard();
      else inst = createArduinoUno();

      inst.group.scale.setScalar(boardType === 'gsm' ? 1.25 : (boardType === 'trainer' ? 0.92 : 1.0));
      if (inst.setLed13State) inst.setLed13State(true);
      this.stageGroup.add(inst.group);
      this.boards.set(boardType, inst);
      this.prepareExplodeVectors(boardType, inst);
    }

    for (const [type, inst] of this.boards) {
      inst.group.visible = type === boardType;
    }

    this.activeBoardType = boardType;
    this.applyExplosion(this.currentProgress);
  }

  setTargetProgress(p) {
    this.targetProgress = Math.max(0, Math.min(1, p));
  }

  setActive(active) {
    this.active = active;
    if (active) {
      this.resize();
      if (!this.rafId) {
        this.clock.getDelta();
        this.rafId = requestAnimationFrame(this.animate);
      }
    }
  }

  setTheme(theme = 'paper') {
    this.currentTheme = theme;
    const c = this.getThemeColors(theme);

    if (theme === 'midnight') {
      this.renderer.toneMappingExposure = 1.15;
      this.scene.environmentIntensity = 0.72;
      if (this.shadowMesh) this.shadowMesh.material.opacity = 0.28;
    } else if (theme === 'sage') {
      this.renderer.toneMappingExposure = 1.12;
      this.scene.environmentIntensity = 0.68;
      if (this.shadowMesh) this.shadowMesh.material.opacity = 0.38;
    } else {
      this.renderer.toneMappingExposure = 1.04;
      this.scene.environmentIntensity = 0.55;
      if (this.shadowMesh) this.shadowMesh.material.opacity = 0.9;
    }

    if (this.auraMat) {
      if (this.auraMat.map) this.auraMat.map.dispose();
      const nextTex = this.createAuraTexture(c.auraInner, c.auraMid, c.auraOuter);
      this.auraMat.map = nextTex;
      this.auraMat.blending = theme === 'paper' ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.auraMat.needsUpdate = true;
      if (this.beamMat) {
        this.beamMat.map = nextTex;
        this.beamMat.blending = theme === 'paper' ? THREE.NormalBlending : THREE.AdditiveBlending;
        this.beamMat.needsUpdate = true;
      }
    }

    if (this.ringMaterials) {
      this.ringMaterials.forEach((entry) => {
        entry.mat.color.setHex(entry.isSecondary ? c.ringSecondary : c.ring);
      });
    }
    if (this.guideMat) {
      this.guideMat.color.setHex(c.guide);
    }
    if (this.particleMat) {
      this.particleMat.color.setHex(c.particle);
      this.particleMat.size = theme === 'sage' ? 0.30 : (theme === 'paper' ? 0.19 : 0.24);
      this.particleMat.blending = theme === 'paper' ? THREE.NormalBlending : THREE.AdditiveBlending;
      this.particleMat.needsUpdate = true;
    }

    // Toggle theme-specific signature transition layers
    if (this.ringsGroup) this.ringsGroup.visible = theme === 'midnight';
    if (this.paperGroup) this.paperGroup.visible = theme === 'paper';
    if (this.sageGroup) this.sageGroup.visible = theme === 'sage';
    if (this.auraMesh) {
      this.auraMesh.visible = true;
      this.auraMat.opacity = theme === 'paper' ? 0.26 : (theme === 'sage' ? 0.42 : 0.52);
    }
  }

  resize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  applyExplosion(t) {
    const parts = this.explodeParts.get(this.activeBoardType);
    if (!parts) return;

    // Smooth ease-in-out curve for crisp magnetic snap
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.obj.position.set(
        p.basePos.x + p.offset.x * eased,
        p.basePos.y + p.offset.y * eased,
        p.basePos.z + p.offset.z * eased
      );
      p.obj.rotation.set(
        p.baseRot.x + p.rotDelta.x * eased,
        p.baseRot.y + p.rotDelta.y * eased,
        p.baseRot.z + p.rotDelta.z * eased
      );
    }

    // Shadow softens & expands as board explodes upward
    if (this.shadowMesh) {
      this.shadowMesh.scale.setScalar(1.0 + eased * 0.42);
      this.shadowMesh.material.opacity = (this.currentTheme === 'paper' ? 0.85 : 0.35) * (1.0 - eased * 0.45);
    }

    // Volumetric glow blooms behind the board as parts scatter outward
    if (this.auraMesh && this.auraMat) {
      this.auraMesh.scale.setScalar(0.95 + eased * 0.48);
      this.auraMat.opacity = (this.currentTheme === 'paper' ? 0.22 : (this.currentTheme === 'sage' ? 0.36 : 0.52)) + eased * (this.currentTheme === 'paper' ? 0.18 : 0.34);
    }
    if (this.beamMesh && this.beamMat) {
      this.beamMesh.scale.setScalar(0.75 + eased * 0.65);
      this.beamMat.opacity = eased * (this.currentTheme === 'paper' ? 0.22 : (this.currentTheme === 'sage' ? 0.46 : 0.55));
    }

    // MIDNIGHT signature: Technical rings expand & stratify along Y axis
    if (this.ringMeshes && this.currentTheme === 'midnight') {
      this.ringMeshes.forEach((mesh, idx) => {
        const entry = this.ringMaterials[idx];
        const scale = 0.94 + eased * (0.28 + idx * 0.12);
        mesh.scale.setScalar(scale);
        mesh.position.y = entry.baseY + eased * (idx - 0.5) * 0.95;
        entry.mat.opacity = entry.baseOpacity + eased * (0.26 - idx * 0.05);
      });
    }
    if (this.guideMat && this.currentTheme === 'midnight') {
      this.guideMat.opacity = eased * 0.28;
    }

    // PAPER signature: Drafting crosshairs expand & upper framing square rises
    if (this.paperGroup && this.currentTheme === 'paper') {
      this.paperAxes.scale.setScalar(0.96 + eased * 0.28);
      this.paperAxisMat.opacity = 0.18 + eased * 0.30;
      this.paperFrame.scale.setScalar(0.92 + eased * 0.34);
      this.paperFrame.position.y = eased * 1.45;
      this.paperFrameMat.opacity = eased * 0.32;
    }

    // SAGE signature: Brass astrolabe expands & armillary rings tilt open
    if (this.sageGroup && this.currentTheme === 'sage') {
      this.sageTicks.scale.setScalar(0.94 + eased * 0.30);
      this.sageTickMat.opacity = 0.20 + eased * 0.34;
      this.sageArmillary.scale.setScalar(0.92 + eased * 0.26);
      this.sageArmillaryMat.opacity = 0.12 + eased * 0.28;
      this.sageEmeraldRing.scale.setScalar(0.90 + eased * 0.36);
      this.sageEmeraldRing.position.y = eased * 0.95;
      this.sageEmeraldMat.opacity = 0.12 + eased * 0.26;
    }
  }

  animate() {
    if (!this.active) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(this.animate);
    if (document.hidden || document.body.classList.contains('view-digital')) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += delta;

    // Spring-damped explosion progress
    const prev = this.currentProgress;
    this.currentProgress = THREE.MathUtils.damp(this.currentProgress, this.targetProgress, 5.5, delta);
    if (Math.abs(this.currentProgress - prev) > 0.0002) {
      this.applyExplosion(this.currentProgress);
      if (this.onProgressChange) this.onProgressChange(this.currentProgress);
    }

    // Smooth cinematic orbit & gentle hover float
    const t = this.currentProgress;
    const baseAngle = -0.48 + t * 0.78 + Math.sin(this.elapsed * 0.35) * 0.08 + this.pointerX * 0.22;
    this.stageGroup.rotation.y = THREE.MathUtils.damp(this.stageGroup.rotation.y, baseAngle, 4.5, delta);
    this.stageGroup.rotation.x = THREE.MathUtils.damp(this.stageGroup.rotation.x, 0.06 - this.pointerY * 0.1 + t * 0.08, 4.5, delta);
    this.stageGroup.position.y = Math.sin(this.elapsed * 1.1) * 0.14 + t * 0.18;

    // Camera pulls back slightly & widens FOV subtly for cinematic volumetric parallax
    const camDist = 11.4 + t * 3.8;
    const camHeight = 7.0 + t * 1.6;
    const targetFov = 28 + t * 4.5;
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, camDist, 4.5, delta);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camHeight, 4.5, delta);
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.5, delta);
      this.camera.updateProjectionMatrix();
    }
    this.camera.lookAt(0, 0.35 + t * 0.5, 0);

    // Keep rear volumetric halo facing camera smoothly & breathing gently
    if (this.auraMesh) {
      this.auraMesh.lookAt(this.camera.position);
      this.auraMesh.position.y = 0.35 + t * 0.55 + Math.sin(this.elapsed * 0.9) * 0.12;
    }
    // Theme-specific motion signatures for surrounding rings / drafting / astrolabe
    if (this.ringsGroup && this.currentTheme === 'midnight') {
      this.ringsGroup.rotation.y = -this.elapsed * 0.06 - t * 0.35;
    }
    if (this.paperGroup && this.currentTheme === 'paper') {
      this.paperGroup.rotation.y = -0.48 + t * 0.18;
    }
    if (this.sageGroup && this.currentTheme === 'sage') {
      this.sageTicks.rotation.y = this.elapsed * 0.05 + t * 0.32;
      this.sageArmillary.rotation.z = 0.22 + Math.sin(this.elapsed * 0.35) * 0.08 + t * 0.28;
      this.sageEmeraldRing.rotation.z = -Math.cos(this.elapsed * 0.28) * 0.06 - t * 0.18;
    }
    // Theme-tuned particle choreography during scatter
    if (this.depthParticles) {
      const count = this.depthParticles.userData.count;
      const posAttr = this.depthParticles.geometry.attributes.position;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const swirlSpeed = this.currentTheme === 'midnight' ? 0.14 : (this.currentTheme === 'sage' ? 0.07 : 0.025);
      const bobAmp = this.currentTheme === 'sage' ? 0.28 : (this.currentTheme === 'paper' ? 0.09 : 0.14);
      const swirl = this.elapsed * swirlSpeed;
      const cs = Math.cos(swirl);
      const sn = Math.sin(swirl);
      for (let i = 0; i < count; i++) {
        const bx = this.particleBase[i * 3] + this.particleDirs[i * 3] * eased;
        const by = this.particleBase[i * 3 + 1] + this.particleDirs[i * 3 + 1] * eased + Math.sin(this.elapsed * (this.currentTheme === 'sage' ? 1.15 : 0.8) + i) * bobAmp;
        const bz = this.particleBase[i * 3 + 2] + this.particleDirs[i * 3 + 2] * eased;
        posAttr.array[i * 3] = bx * cs - bz * sn;
        posAttr.array[i * 3 + 1] = by;
        posAttr.array[i * 3 + 2] = bx * sn + bz * cs;
      }
      posAttr.needsUpdate = true;
      this.particleMat.opacity = (this.currentTheme === 'paper' ? 0.20 : (this.currentTheme === 'sage' ? 0.38 : 0.42)) + eased * (this.currentTheme === 'paper' ? 0.26 : 0.40);
    }

    // Subtle heartbeat pulse on active board's LED
    const inst = this.boards.get(this.activeBoardType);
    if (inst && inst.setLed13State) {
      inst.setLed13State(Math.sin(this.elapsed * 3.2) > -0.2);
    }

    this.renderer.render(this.scene, this.camera);

    // Emit 3D-projected exploded component callouts (fades in smoothly past 48% exploded)
    if (this.onCalloutsUpdate && this.container) {
      const specs = {
        uno: [
          { label: 'ATMEGA328P MCU', pos: [0.6, 1.55, 0.25], side: 'right' },
          { label: 'USB-B PORT', pos: [-2.7, 1.9, -1.0], side: 'left' },
          { label: 'DIGITAL I/O · 14', pos: [0.8, 2.35, -1.75], side: 'right' },
          { label: 'DECOUPLING CAPS', pos: [-1.1, 2.45, 0.9], side: 'left' }
        ],
        esp32: [
          { label: 'ESP-WROOM-32 RF', pos: [0.0, 2.15, -0.35], side: 'right' },
          { label: '2.4 GHz ANTENNA', pos: [0.0, 1.95, -2.25], side: 'left' },
          { label: 'DUAL 15-PIN HEADER', pos: [1.75, 2.05, 0.2], side: 'right' },
          { label: 'MICRO-USB UART', pos: [0.0, 1.55, 2.0], side: 'left' }
        ],
        rpi: [
          { label: 'BCM2711 SOC', pos: [-0.35, 2.1, -0.1], side: 'left' },
          { label: '40-PIN GPIO HEADER', pos: [-0.25, 2.35, -1.65], side: 'right' },
          { label: 'USB 3.0 & ETHERNET', pos: [2.45, 2.2, 0.15], side: 'right' },
          { label: 'USB-C 5.1V POWER', pos: [-2.1, 1.55, 1.55], side: 'left' }
        ],
        gsm: [
          { label: 'SIM800L MODEM', pos: [0.0, 2.1, 0.1], side: 'right' },
          { label: 'HELICAL ANTENNA', pos: [-1.6, 2.25, -0.95], side: 'left' },
          { label: 'RF BULK CAP', pos: [1.25, 1.85, -0.8], side: 'right' },
          { label: '6-PIN UART HEADER', pos: [0.0, 1.45, 1.55], side: 'left' }
        ],
        trainer: [
          { label: '74LS08 AND / 74LS32 OR', pos: [-2.0, 1.9, 0.08], side: 'left' },
          { label: '74LS00 NAND / 74LS02 NOR', pos: [0.1, 2.2, 0.08], side: 'right' },
          { label: '74LS86 XOR / 74LS266 XNOR', pos: [1.7, 1.9, 0.08], side: 'right' },
          { label: 'SW0–SW7 · +5V/GND POSTS', pos: [0.0, 1.45, 1.48], side: 'left' }
        ]
      };
      const items = specs[this.activeBoardType] || specs.uno;
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      const alpha = Math.max(0, Math.min(1, (this.currentProgress - 0.48) / 0.24));
      const projected = alpha > 0.01 ? items.map((it) => {
        this._projVec.set(it.pos[0], it.pos[1] * (0.55 + this.currentProgress * 0.65), it.pos[2]);
        this._projVec.applyMatrix4(this.stageGroup.matrixWorld);
        this._projVec.project(this.camera);
        return {
          label: it.label,
          side: it.side,
          x: (this._projVec.x * 0.5 + 0.5) * w,
          y: (-this._projVec.y * 0.5 + 0.5) * h
        };
      }) : [];
      this.onCalloutsUpdate(projected, alpha);
    }
  }
}
