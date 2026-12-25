import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createArduinoUno } from './models/uno.js';
import { createEsp32Board } from './models/esp32.js';
import { createRaspberryPiBoard } from './models/raspberryPi.js';
import { createGsmModuleBoard } from './models/gsmModule.js';
import { createBreadboard } from './models/breadboard.js';
import {
  createLedComponent,
  createResistorComponent,
  createButtonComponent,
  createPotentiometerComponent,
  createBuzzerComponent,
  createServoComponent,
  createUltrasonicComponent,
  createRgbLedComponent,
  createDht22Component,
  createOledComponent,
  createRelayComponent,
  createLdrComponent
} from './models/components.js';
import { createJumperWire } from './models/wire.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  createOakDeskAndMat,
  createThemedMatTexture,
  createCoffeeMugProp,
  createDraftingPencilProp,
  createSucculentPotProp,
  createMultimeterProp,
  createMagnifyingGlassProp,
  createNotebookAndRulerProp,
  createPliersAndSolderProp,
  createLooseComponentsAndRibbonProp,
  createOrangeUsbCableProp,
  createStudioDeskLampProp,
  createBenchOscilloscopeProp,
  createMagneticScrewTrayProp,
  createMicroUsbCableProp,
  createUsbCCableProp,
  createLipoBatteryProp
} from './models/props.js';
import {
  getSoftGlowSpriteTexture,
  getSmokePuffSpriteTexture,
  getWindowGoboTexture,
  FilmicColorGradingShader,
  MacroTiltShiftShader
} from './utils/pbr.js';

export class Workspace3D {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clock = new THREE.Clock();
    this.elapsedTime = 0;

    // 3D Objects
    this.uno = null;
    this.activeBoardType = 'uno';
    this.boardInstances = new Map();
    this.breadboard = null;
    this.components = new Map();
    this.wires = new Map();

    // Fast coordinate lookup
    this.anchorLookup = new Map();
    this.raycastTargets = [];

    // Interaction State
    this.currentTool = 'select'; // 'select' | 'wire' | 'multimeter' | 'place'
    this.wireColor = '#f59e0b';
    this.pendingWireStart = null;
    this.hoveredAnchor = null;
    this.hoveredWire = null;
    this.selectedWire = null;
    this.selectedComponent = null;

    // Interactive Placement & Preview State
    this.pendingPlaceType = null;
    this.placementOrientation = 0;
    this.previewGhostGroup = null;
    this.previewPinMarkers = [];
    this.pendingWirePreviewMesh = null;
    this.pendingWirePreviewMat = null;
    this.boardPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35);
    this.busHighlightMarkers = [];
    this.hintMarkers = [];
    this.compSelectionRing = null;

    // Camera animation state
    this.targetCameraPos = null;
    this.targetControlsTarget = null;
    this.isSimActive = false;
    this.composer = null;
    this.bloomPass = null;
    this.colorGradingPass = null;

    // Screen-space badges
    this.projectedBadges = [];
    this.onBadgeUpdate = null;
    this.onHoverInfo = null;
    this.onWireCreated = null;
    this.onWireSelected = null;
    this.onWireRemoved = null;
    this.onComponentClick = null;
    this.onComponentPlaced = null;
    this.onComponentSelected = null;
    this.onPlacementCancelled = null;
    this.onButtonPressChange = null;
    this.onPotChange = null;
    this.onUltrasonicDistanceChange = null;

    // Pre-allocated scratch math helpers (zero GC in render loop)
    this._tmpVecA = new THREE.Vector3();
    this._tmpVecB = new THREE.Vector3();
    this._tmpVecC = new THREE.Vector3();
    this._contactShadowTex = null;
    this.isSoftwareGl = false;
    this.softboxKey = null;
    this.softboxRim = null;
    this.deskLamp = null;
    this.benchScope = null;
    this.screwTray = null;
    this.windowGoboMesh = null;
    this.macroDofPass = null;
    this.macroDofEnabled = false;
    this.macroDofTargetStrength = 0.0;
    this.tidyLoom = false;
    this.schematicEnabled = false;
    this.schematicMesh = null;
    this.schematicCanvas = null;
    this.schematicCtx = null;
    this.schematicTex = null;
    this.activeToneFreq = 0;
    this.wavefrontRings = [];
    this._waveSpawnTimer = 0;
    this._sonarSpawnTimer = 0;
    this.smokeParticles = null;
    this.smokeData = [];
    this.faultActiveUntil = 0;
    this.faultOrigin = new THREE.Vector3(-3.8, 1.0, 0.2);
    this.faultHotSpot = null;
    this.ultrasonicPuck = null;
    this.dragState = null; // { kind: 'pot' | 'puck' | 'button', comp, startX, startVal }
    this.currentHour = 14;
    this.currentTheme = 'paper';
    this.currentAmbience = 'sunlit';

    this.init();
  }

  detectSoftwareWebGL() {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const isSoftwareGl = this.detectSoftwareWebGL();
    this.isSoftwareGl = isSoftwareGl;

    // 1. Cozy Warm Studio Backdrop + Horizon Fog
    const bgHex = 0xf5ebe0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.0032);

    // 2. Isometric Illustration Camera (Low FOV = 23° removes perspective distortion with comfortable framing)
    this.camera = new THREE.PerspectiveCamera(23, width / height, 0.1, 120);
    this.camera.position.set(-0.2, 23.5, 27.5);

    // 3. Renderer with Crisp Antialiasing & Soft Shadows
    this.renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Studio environment reflections for metallic USB, capacitors, glass & gold contacts
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.44;
    pmremGenerator.dispose();

    // 4. Smooth Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0.1, 0.35, 0);
    this.controls.maxPolarAngle = Math.PI / 2.12;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 42;
    this.controls.addEventListener('start', () => {
      this.targetCameraPos = null;
      this.targetControlsTarget = null;
    });

    // 5. Realistic Three-Point Studio Daylight & Precision Shadow Mapping
    this.ambientLight = new THREE.AmbientLight(0xfff4e2, 0.36);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0xc9a37d, 0.34);
    this.hemiLight.position.set(0, 25, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe9c7, 1.48);
    this.sunLight.position.set(-14, 24, 12);
    this.sunLight.castShadow = !isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.bias = -0.00018;
    this.sunLight.shadow.normalBias = 0.012;
    this.sunLight.shadow.radius = 2.0;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 50;
    this.sunLight.shadow.camera.left = -13;
    this.sunLight.shadow.camera.right = 13;
    this.sunLight.shadow.camera.top = 11;
    this.sunLight.shadow.camera.bottom = -11;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0xd9e6f7, 0.30);
    this.fillLight.position.set(14, 12, -8);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xfff6e8, 0.36);
    this.rimLight.position.set(9, 8, -14);
    this.scene.add(this.rimLight);

    // 5A. Restrained Studio Softbox RectAreaLights for natural specular roll-off (GPU only)
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      this.softboxKey = new THREE.RectAreaLight(0xfff6e8, 1.35, 16, 6);
      this.softboxKey.position.set(-10, 12, 8);
      this.softboxKey.lookAt(0, 0, 0);
      this.scene.add(this.softboxKey);

      this.softboxRim = new THREE.RectAreaLight(0xdbeafe, 0.85, 14, 4);
      this.softboxRim.position.set(11, 9, -10);
      this.softboxRim.lookAt(0, 0, 0);
      this.scene.add(this.softboxRim);
    }

    // 5B. GPU Particle System #1: Soft Golden Sunbeam Dust Motes
    const glowSprite = getSoftGlowSpriteTexture();
    const moteCount = 64;
    const motePos = new Float32Array(moteCount * 3);
    this.moteInitialPos = [];
    for (let i = 0; i < moteCount; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = 0.5 + Math.random() * 5.2;
      const z = (Math.random() - 0.5) * 14;
      motePos[i * 3] = x;
      motePos[i * 3 + 1] = y;
      motePos[i * 3 + 2] = z;
      this.moteInitialPos.push({ x, y, z, speed: 0.25 + Math.random() * 0.45, phase: Math.random() * Math.PI * 2 });
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xfde68a,
      map: glowSprite,
      size: 0.16,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.moteParticles = new THREE.Points(moteGeo, moteMat);
    this.scene.add(this.moteParticles);

    // 6. Warm Oak Desk, Stitched Cream Drafting Mat & Cozy Peripheral Props
    this.createIsometricGround();

    // 6B. GPU Particle System #2: Volumetric Coffee Mug Steam
    this.createMugSteamParticles(glowSprite);

    // 6C. GPU Particle System #3: Energized Circuit Sparks (active during simulation)
    this.createCircuitSparkParticles(glowSprite);

    // 6D. Short-Circuit Magic Smoke, Acoustic Wavefronts, Window Gobo, Schematic Ghost & Ultrasonic Target Puck
    this.createFaultSmokeParticles();
    this.createWavefrontRingPool();
    this.createWindowGoboOverlay();
    this.createSchematicGhostOverlay();
    this.createUltrasonicTargetPuck();

    // 7. Setup Uno & Breadboard aligned harmoniously to the isometric mat
    this.setupHardware();

    // 8. Precision Hover & Wire-Start Indicators
    this.createHoverIndicator();

    // 9. Post-Processing Pipeline: UnrealBloomPass + Filmic Colour Grading + ACES OutputPass
    this.setupPostProcessing(width, height, isSoftwareGl);

    // 10. Event Listeners
    this.setupEvents();

    // 11. Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  createMugSteamParticles(sprite) {
    const count = 24;
    const positions = new Float32Array(count * 3);
    this.steamData = [];
    const base = this.coffeeMug ? this.coffeeMug.group.position : new THREE.Vector3(5.2, 0, -4.2);

    for (let i = 0; i < count; i++) {
      const life = i / count;
      positions[i * 3] = base.x + (Math.random() - 0.5) * 0.35;
      positions[i * 3 + 1] = 1.25 + life * 1.8;
      positions[i * 3 + 2] = base.z + (Math.random() - 0.5) * 0.35;
      this.steamData.push({
        baseX: base.x,
        baseZ: base.z,
        life,
        speed: 0.22 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        radius: 0.12 + Math.random() * 0.14
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfffaf0,
      map: sprite,
      size: 0.42,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    this.steamParticles = new THREE.Points(geo, mat);
    this.scene.add(this.steamParticles);
  }

  createCircuitSparkParticles(sprite) {
    const count = 32;
    const positions = new Float32Array(count * 3);
    this.sparkData = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -10;
      positions[i * 3 + 2] = 0;
      this.sparkData.push({
        life: Math.random(),
        speed: 0.5 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        offsetX: (Math.random() - 0.5) * 0.45,
        offsetZ: (Math.random() - 0.5) * 0.45
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      map: sprite,
      size: 0.2,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.sparkParticles = new THREE.Points(geo, mat);
    this.scene.add(this.sparkParticles);
  }

  setupPostProcessing(width, height, isSoftwareGl) {
    if (isSoftwareGl) {
      this.composer = null;
      return;
    }
    try {
      const renderTarget = new THREE.WebGLRenderTarget(width, height, {
        type: THREE.HalfFloatType,
        samples: 4
      });
      this.composer = new EffectComposer(this.renderer, renderTarget);
      const pr = Math.min(window.devicePixelRatio, 2);
      this.composer.setPixelRatio(pr);
      this.composer.setSize(width, height);

      const renderPass = new RenderPass(this.scene, this.camera);
      this.composer.addPass(renderPass);

      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.07,
        0.2,
        2.45
      );
      this.composer.addPass(this.bloomPass);

      const outputPass = new OutputPass();
      this.composer.addPass(outputPass);

      this.colorGradingPass = new ShaderPass(FilmicColorGradingShader);
      if (this.colorGradingPass.uniforms?.uResolution) {
        this.colorGradingPass.uniforms.uResolution.value.set(width * pr, height * pr);
      }
      this.composer.addPass(this.colorGradingPass);

      this.macroDofPass = new ShaderPass(MacroTiltShiftShader);
      if (this.macroDofPass.uniforms?.uResolution) {
        this.macroDofPass.uniforms.uResolution.value.set(width * pr, height * pr);
      }
      this.macroDofPass.uniforms.uStrength.value = 0.0;
      this.composer.addPass(this.macroDofPass);
    } catch {
      this.composer = null;
      this.macroDofPass = null;
    }
  }

  createIsometricGround() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const { group: deskSurface, deskMat, matBody } = createOakDeskAndMat(maxAniso);
    this.deskMat = deskMat;
    this.matBody = matBody;
    this.maxAniso = maxAniso;
    this.scene.add(deskSurface);

    // Peripheral cozy desk props matching Image 2 diorama
    this.cozyPropsGroup = new THREE.Group();
    this.cozyPropsGroup.position.set(0, 0, 0);

    // 1. Ceramic Coffee Mug (top-right above Uno)
    this.coffeeMug = createCoffeeMugProp();
    this.coffeeMug.group.position.set(5.2, -0.01, -4.2);
    this.coffeeMug.group.rotation.y = 0.45;
    this.cozyPropsGroup.add(this.coffeeMug.group);

    // 2. Drafting Notebook & Brass Ruler (upper-middle behind boards)
    this.notebookRuler = createNotebookAndRulerProp();
    this.notebookRuler.group.position.set(0.0, -0.01, -4.2);
    this.notebookRuler.group.rotation.y = -0.22;
    this.cozyPropsGroup.add(this.notebookRuler.group);

    // 3. Drafting Pencil (top-left above breadboard)
    this.pencil = createDraftingPencilProp();
    this.pencil.group.position.set(-4.6, -0.01, -3.8);
    this.pencil.group.rotation.y = -0.32;
    this.cozyPropsGroup.add(this.pencil.group);

    // 4. Yellow Digital Multimeter (front center between boards)
    this.dmmProp = createMultimeterProp();
    this.dmmProp.group.position.set(0.6, -0.01, 3.6);
    this.dmmProp.group.rotation.y = -0.32;
    this.cozyPropsGroup.add(this.dmmProp.group);

    // 5. Brass Magnifying Glass (between Uno and Multimeter)
    this.magGlass = createMagnifyingGlassProp();
    this.magGlass.group.position.set(2.0, -0.01, 3.2);
    this.magGlass.group.rotation.y = -0.45;
    this.cozyPropsGroup.add(this.magGlass.group);

    // 6. Terracotta Succulent Planter (front-left, below breadboard)
    this.succulent = createSucculentPotProp();
    this.succulent.group.position.set(-1.8, -0.01, 4.4);
    this.cozyPropsGroup.add(this.succulent.group);

    // 7. Wire Stripper / Pliers & Solder Spool (left side, clear of breadboard)
    this.pliersAndSolder = createPliersAndSolderProp();
    this.pliersAndSolder.group.position.set(-7.6, -0.01, 0.8);
    this.pliersAndSolder.group.rotation.y = -0.22;
    this.cozyPropsGroup.add(this.pliersAndSolder.group);

    // 8. Loose Component Cards & Wire Ribbon (bottom-left)
    this.looseParts = createLooseComponentsAndRibbonProp();
    this.looseParts.group.position.set(-4.5, -0.01, 3.8);
    this.looseParts.group.rotation.y = 0.35;
    this.cozyPropsGroup.add(this.looseParts.group);

    // 9. Articulated Architect Studio Desk Lamp (upper-left backdrop framing)
    this.deskLamp = createStudioDeskLampProp();
    this.deskLamp.group.position.set(-8.6, -0.06, -5.6);
    this.deskLamp.group.rotation.y = 0.18;
    this.deskLamp.setMode('sunlit', 'paper');
    this.cozyPropsGroup.add(this.deskLamp.group);

    // 10. Live Mini Bench Oscilloscope (upper-right studio shelf corner)
    this.benchScope = createBenchOscilloscopeProp();
    this.benchScope.group.position.set(7.8, -0.01, -4.6);
    this.benchScope.group.rotation.y = -0.58;
    this.cozyPropsGroup.add(this.benchScope.group);

    // 11. Brushed Stainless Magnetic Screw & Parts Tray (left-rear desk corner)
    this.screwTray = createMagneticScrewTrayProp();
    this.screwTray.group.position.set(-7.6, -0.01, -2.1);
    this.cozyPropsGroup.add(this.screwTray.group);

    // Grounded soft contact shadows under peripheral diorama props
    this.createContactShadow(1.9, 1.9, 5.2, -4.2, 0.45, 0.38);
    this.createContactShadow(3.6, 4.2, 0.0, -4.2, -0.22, 0.28);
    this.createContactShadow(2.4, 3.2, 0.6, 3.6, -0.32, 0.36);
    this.createContactShadow(1.9, 1.9, -1.8, 4.4, 0.0, 0.38);
    this.createContactShadow(1.8, 1.8, -6.8, 3.64, 0.0, 0.34);
    this.createContactShadow(2.8, 2.8, -8.6, -5.6, 0.18, 0.42);
    this.createContactShadow(3.5, 2.1, 7.8, -4.6, -0.58, 0.40);
    this.createContactShadow(2.1, 2.1, -7.6, -2.1, 0.0, 0.36);

    this.scene.add(this.cozyPropsGroup);
  }

  createFaultSmokeParticles() {
    const count = 42;
    const positions = new Float32Array(count * 3);
    this.smokeData = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -20;
      positions[i * 3 + 2] = 0;
      this.smokeData.push({
        life: i / count,
        speed: 0.42 + Math.random() * 0.45,
        driftX: (Math.random() - 0.5) * 0.65,
        driftZ: (Math.random() - 0.5) * 0.65,
        phase: Math.random() * Math.PI * 2
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      map: getSmokePuffSpriteTexture(),
      size: 0.85,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.smokeParticles = new THREE.Points(geo, mat);
    this.smokeParticles.raycast = () => {};
    this.scene.add(this.smokeParticles);

    this.faultHotSpot = new THREE.PointLight(0xff5400, 0, 4.5, 2);
    this.scene.add(this.faultHotSpot);
  }

  createWavefrontRingPool() {
    const geo = new THREE.RingGeometry(0.18, 0.24, 36);
    for (let i = 0; i < 12; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0x14b8a6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.raycast = () => {};
      this.scene.add(mesh);
      this.wavefrontRings.push({ mesh, active: false, life: 0, maxLife: 1.0, kind: 'buzzer', speed: 2.0 });
    }
  }

  createWindowGoboOverlay() {
    const tex = getWindowGoboTexture();
    const geo = new THREE.PlaneGeometry(24, 18);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    this.windowGoboMesh = new THREE.Mesh(geo, mat);
    this.windowGoboMesh.rotation.x = -Math.PI / 2;
    this.windowGoboMesh.rotation.z = -0.35;
    this.windowGoboMesh.position.set(1.2, 0.014, 0.4);
    this.windowGoboMesh.raycast = () => {};
    this.scene.add(this.windowGoboMesh);
  }

  createSchematicGhostOverlay() {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 448;
    this.schematicCanvas = canvas;
    this.schematicCtx = canvas.getContext('2d');
    this.schematicTex = new THREE.CanvasTexture(canvas);
    this.schematicTex.colorSpace = THREE.SRGBColorSpace;

    const geo = new THREE.PlaneGeometry(9.6, 5.6);
    const mat = new THREE.MeshBasicMaterial({
      map: this.schematicTex,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.schematicMesh = new THREE.Mesh(geo, mat);
    this.schematicMesh.rotation.x = -Math.PI / 2;
    this.schematicMesh.position.set(-4.2, 2.35, 0.2);
    this.schematicMesh.rotation.z = -0.55;
    this.schematicMesh.visible = false;
    this.schematicMesh.raycast = () => {};
    this.scene.add(this.schematicMesh);
    this.updateSchematicOverlay();
  }

  createUltrasonicTargetPuck() {
    const group = new THREE.Group();
    group.name = 'UltrasonicTargetPuck';

    const puckMat = new THREE.MeshPhysicalMaterial({
      color: 0xe07a5f,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.6
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.92, 28), puckMat);
    body.position.y = 0.46;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(0.435, 0.03, 10, 28),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
    );
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.56;
    group.add(stripe);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
    );
    cap.position.y = 0.95;
    group.add(cap);

    // Distance label sprite canvas on top
    const lbl = document.createElement('canvas');
    lbl.width = 128; lbl.height = 128;
    const ctx = lbl.getContext('2d');
    const tex = new THREE.CanvasTexture(lbl);
    tex.colorSpace = THREE.SRGBColorSpace;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), new THREE.MeshBasicMaterial({ map: tex }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.995;
    group.add(disc);

    group.userData = { type: 'target-puck', canvas: lbl, ctx, tex };
    group.visible = false;
    this.scene.add(group);
    this.ultrasonicPuck = group;
    this.updatePuckLabel(25);
  }

  updatePuckLabel(cm = 25) {
    if (!this.ultrasonicPuck) return;
    const { ctx, tex } = this.ultrasonicPuck.userData;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#7c2d12';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(cm)}`, 64, 66);
    ctx.font = 'bold 20px monospace';
    ctx.fillText('CM', 64, 96);
    tex.needsUpdate = true;
  }

  syncUltrasonicPuck() {
    if (!this.ultrasonicPuck) return;
    let sonar = null;
    for (const [, c] of this.components) {
      if (c.type === 'ultrasonic') { sonar = c; break; }
    }
    if (!sonar) {
      this.ultrasonicPuck.visible = false;
      return;
    }
    const distCm = Math.max(5, Math.min(80, sonar.distance || 25));
    const worldDist = 1.2 + ((distCm - 5) / 75) * 4.2;
    this._tmpVecA.set(0, 0, 1).applyEuler(sonar.group.rotation).normalize();
    this.ultrasonicPuck.position.copy(sonar.group.position).addScaledVector(this._tmpVecA, worldDist);
    this.ultrasonicPuck.position.y = 0;
    this.ultrasonicPuck.visible = true;
    this.updatePuckLabel(distCm);
  }

  setMacroDoF(enabled = false) {
    this.macroDofEnabled = Boolean(enabled);
    this.macroDofTargetStrength = this.macroDofEnabled ? 0.92 : 0.0;
  }

  setTidyLoom(enabled = false) {
    this.tidyLoom = Boolean(enabled);
    for (const [, wire] of this.wires) {
      if (wire.setTidyMode) wire.setTidyMode(this.tidyLoom);
    }
  }

  setSchematicOverlay(enabled = false) {
    this.schematicEnabled = Boolean(enabled);
    if (this.schematicMesh) {
      this.schematicMesh.visible = this.schematicEnabled;
      this.schematicMesh.material.opacity = this.schematicEnabled ? 0.92 : 0.0;
    }
    if (this.schematicEnabled) this.updateSchematicOverlay();
  }

  updateSchematicOverlay(info = {}) {
    if (!this.schematicCtx || !this.schematicTex) return;
    const ctx = this.schematicCtx;
    const isDark = this.currentTheme === 'midnight' || this.currentTheme === 'sage' || this.currentAmbience === 'evening' || this.thermalEnabled;
    const accent = this.currentTheme === 'midnight' ? '#00f0ff' : (this.currentTheme === 'sage' ? '#86efac' : '#0f8b8d');
    const warn = '#f59e0b';

    ctx.clearRect(0, 0, 768, 448);

    // Subtle translucent blueprint glass panel
    ctx.fillStyle = isDark ? 'rgba(10, 18, 28, 0.56)' : 'rgba(255, 252, 245, 0.58)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.fillRect(16, 16, 736, 416);
    ctx.strokeRect(16, 16, 736, 416);

    // Blueprint corner ticks
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = accent;
    ctx.fillText(`SCHEMATIC OVERLAY · ${(info.board || this.activeBoardType || 'UNO').toUpperCase()}`, 36, 52);
    ctx.textAlign = 'right';
    ctx.fillStyle = info.isRunning ? '#22c55e' : warn;
    ctx.fillText(info.isRunning ? '● LIVE FLOW' : '● STANDBY', 732, 52);
    ctx.textAlign = 'left';

    // Schematic bus lines & directional arrows
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(60, 108); ctx.lineTo(708, 108); ctx.stroke();
    ctx.strokeStyle = '#3b82f6';
    ctx.beginPath(); ctx.moveTo(60, 360); ctx.lineTo(708, 360); ctx.stroke();

    const drawBadge = (x, y, text, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x - 52, y - 22, 104, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(text, x, y + 2);
      ctx.textAlign = 'left';
    };

    const voltage = Number(info.voltage !== undefined ? info.voltage : (info.isRunning ? 5.0 : 0.0));
    const currentMa = Number(info.currentMa !== undefined ? info.currentMa : (info.isRunning ? 13.6 : 0.0));
    const resistance = Number(info.resistance || 220);

    drawBadge(126, 108, '+5.0V', '#dc2626');
    drawBadge(642, 360, 'GND 0V', '#2563eb');
    drawBadge(240, 224, `D13 ${voltage.toFixed(1)}V`, accent);
    drawBadge(420, 224, `${resistance}Ω`, '#b45309');
    drawBadge(580, 224, `LED`, '#e11d48');

    // Animated-feel dashed signal path
    ctx.strokeStyle = info.isRunning ? '#22c55e' : accent;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(126, 125); ctx.lineTo(126, 224); ctx.lineTo(188, 224);
    ctx.moveTo(292, 224); ctx.lineTo(368, 224);
    ctx.moveTo(472, 224); ctx.lineTo(528, 224);
    ctx.moveTo(632, 224); ctx.lineTo(642, 224); ctx.lineTo(642, 343);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ohm's law live readout box
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.84)' : 'rgba(255, 255, 255, 0.88)';
    ctx.fillRect(190, 286, 388, 52);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(190, 286, 388, 52);
    ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`I = V / R  →  ${currentMa.toFixed(1)} mA  (${resistance}Ω)`, 384, 319);
    ctx.textAlign = 'left';

    this.schematicTex.needsUpdate = true;
  }

  setBuzzerTone(freq = 0) {
    this.activeToneFreq = Number(freq) || 0;
  }

  setMultimeterReadout(text, mode = 'volt') {
    if (this.dmmProp && this.dmmProp.setReadout) {
      this.dmmProp.setReadout(text, mode);
    }
  }

  updateBenchScope(voltage = 0, boardName = '', isRunning = false, extraText = '') {
    if (this.benchScope && this.benchScope.pushSample) {
      this.benchScope.pushSample(voltage, boardName || this.activeBoardType, isRunning, extraText);
    }
  }

  triggerFaultSmoke(worldPos = null, durationSec = 4.5, burnLed = true) {
    if (worldPos) {
      this.faultOrigin.copy(worldPos);
    } else {
      let target = null;
      for (const [, c] of this.components) {
        if (c.type === 'led') { target = c; break; }
      }
      if (target) {
        this.faultOrigin.copy(target.group.position).add(new THREE.Vector3(0, 1.0, 0));
        if (burnLed && target.setBurnedOut) target.setBurnedOut(true);
      } else {
        this.faultOrigin.set(-3.8, 0.9, 0.2);
      }
    }
    this.faultActiveUntil = this.elapsedTime + durationSec;
    if (this.smokeParticles) {
      this.smokeParticles.material.opacity = 0.65;
    }
    if (this.faultHotSpot) {
      this.faultHotSpot.position.copy(this.faultOrigin);
      this.faultHotSpot.intensity = 2.8;
    }
  }

  clearFault() {
    this.faultActiveUntil = 0;
    if (this.smokeParticles) this.smokeParticles.material.opacity = 0;
    if (this.faultHotSpot) this.faultHotSpot.intensity = 0;
    for (const [, c] of this.components) {
      if (c.type === 'led' && c.setBurnedOut) c.setBurnedOut(false);
    }
  }

  updateWindowGobo() {
    if (!this.windowGoboMesh) return;
    const isSunlit = this.currentTheme === 'paper' && this.currentAmbience === 'sunlit' && !this.thermalEnabled;
    if (!isSunlit) {
      this.windowGoboMesh.visible = false;
      return;
    }
    this.windowGoboMesh.visible = true;
    const norm = (this.currentHour - 6) / 17;
    this.windowGoboMesh.position.x = -3.8 + norm * 7.6;
    this.windowGoboMesh.position.z = -1.2 + Math.sin(norm * Math.PI) * 2.2;
    this.windowGoboMesh.rotation.z = -0.5 + norm * 0.65;
    const dayFade = Math.sin(Math.max(0, Math.min(1, norm)) * Math.PI);
    this.windowGoboMesh.material.opacity = 0.2 + dayFade * 0.42;
  }

  setXRayMode(enabled = false) {
    this.xrayEnabled = Boolean(enabled);
    if (!this.breadboard || !this.breadboard.group) return;
    this.breadboard.group.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m || m.color === undefined) return;
        const hex = m.color.getHex();
        // Make plastic shell & top plate translucent while leaving metal brass contacts & rails vivid
        const isMetal = (m.metalness || 0) > 0.45;
        const isRail = hex === 0xdc2626 || hex === 0x2563eb;
        if (!isMetal && !isRail) {
          if (m.userData._origOpacity === undefined) {
            m.userData._origOpacity = m.opacity;
            m.userData._origTransparent = m.transparent;
          }
          m.transparent = enabled ? true : m.userData._origTransparent;
          m.opacity = enabled ? 0.22 : m.userData._origOpacity;
          m.depthWrite = !enabled;
          m.needsUpdate = true;
        } else if (isMetal) {
          m.emissive = m.emissive || new THREE.Color(0x000000);
          m.emissive.setHex(enabled ? 0x38bdf8 : 0x000000);
          m.emissiveIntensity = enabled ? 0.45 : 0.0;
        }
      });
    });
  }

  // 1. FLIR-style Thermal / IR Vision Mode (T key)
  setThermalMode(enabled = false) {
    this.thermalEnabled = Boolean(enabled);
    const activeBg = enabled ? 0x0b0520 : (this.currentTheme === 'midnight' ? 0x161c26 : (this.currentTheme === 'sage' ? 0x102418 : 0xf5ebe0));
    this.scene.background.setHex(activeBg);
    this.scene.fog.color.setHex(activeBg);

    const targets = [this.uno?.group, this.esp32?.group, this.rpi?.group, this.gsm?.group, this.breadboard?.group, this.cozyPropsGroup].filter(Boolean);
    targets.forEach((grp) => {
      grp.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m || !m.color) return;
          if (enabled) {
            if (!m.userData._thermalSaved) {
              m.userData._thermalSaved = {
                color: m.color.getHex(),
                emissive: m.emissive ? m.emissive.getHex() : 0x000000,
                emissiveIntensity: m.emissiveIntensity || 0
              };
            }
            const name = (obj.name || '').toLowerCase();
            const isHot = name.includes('chip') || name.includes('mcu') || name.includes('atmega') || name.includes('led') || name.includes('soc') || name.includes('resistor');
            const isWarm = name.includes('cap') || name.includes('reg') || name.includes('usb') || name.includes('pcb') || name.includes('header');
            if (isHot) {
              m.color.setHex(0xffd60a);
              if (m.emissive) { m.emissive.setHex(0xff5400); m.emissiveIntensity = 1.15; }
            } else if (isWarm) {
              m.color.setHex(0x9d174d);
              if (m.emissive) { m.emissive.setHex(0x7e22ce); m.emissiveIntensity = 0.35; }
            } else {
              m.color.setHex(0x1e1b4b);
              if (m.emissive) { m.emissive.setHex(0x312e81); m.emissiveIntensity = 0.12; }
            }
          } else if (m.userData._thermalSaved) {
            m.color.setHex(m.userData._thermalSaved.color);
            if (m.emissive) {
              m.emissive.setHex(m.userData._thermalSaved.emissive);
              m.emissiveIntensity = m.userData._thermalSaved.emissiveIntensity;
            }
          }
          m.needsUpdate = true;
        });
      });
    });

    if (this.bloomPass) {
      this.bloomPass.strength = enabled ? 0.26 : (this.currentTheme === 'midnight' ? 0.17 : 0.07);
      this.bloomPass.threshold = enabled ? 1.65 : (this.currentTheme === 'midnight' ? 2.0 : 2.45);
    }
    this.updateWindowGobo();
    if (this.schematicEnabled) this.updateSchematicOverlay();
  }

  // 2. Dynamic Solar Arc Time-of-Day Sweeper (6.0 .. 23.0 hours)
  setSunTime(hour = 14) {
    const h = Math.max(6, Math.min(23, Number(hour) || 14));
    this.currentHour = h;
    const norm = (h - 6) / 17; // 0 = 6am, 1 = 11pm
    const angle = Math.PI * (0.12 + norm * 0.76);
    const radius = 26;
    this.sunLight.position.set(
      Math.cos(angle) * radius * -1,
      Math.max(4.5, Math.sin(angle) * 24),
      10 + Math.cos(angle) * 6
    );
    if (h < 8.5) {
      // Warm dawn peach
      this.sunLight.color.setHex(0xffc899);
      this.sunLight.intensity = 1.15;
    } else if (h < 16.5) {
      // Crisp bright daylight
      this.sunLight.color.setHex(0xfff1d6);
      this.sunLight.intensity = 1.38;
    } else if (h < 19.5) {
      // Golden hour amber
      this.sunLight.color.setHex(0xffa94d);
      this.sunLight.intensity = 1.25;
    } else {
      // Twilight cool sapphire
      this.sunLight.color.setHex(0x60a5fa);
      this.sunLight.intensity = 0.72;
    }
    this.updateWindowGobo();
  }

  // 3. Explode-on-the-Bench gentle lift (0..1)
  setBenchExplode(amount = 0) {
    const t = Math.max(0, Math.min(1, Number(amount) || 0));
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const liftY = eased * 1.45;
    if (this.breadboard?.group) this.breadboard.group.position.y = liftY * 0.65;
    [this.uno, this.esp32, this.rpi, this.gsm].forEach((b) => {
      if (b?.group) b.group.position.y = liftY;
    });
  }

  // 4. Continuity Scan Laser Sweep across the 3D circuit
  triggerContinuityScan(colorHex = 0x00f0ff) {
    if (!this._scanMesh) {
      const geo = new THREE.BoxGeometry(0.18, 3.2, 16);
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this._scanMesh = new THREE.Mesh(geo, mat);
      this._scanMesh.visible = false;
      this.scene.add(this._scanMesh);
    }
    this._scanMesh.material.color.setHex(colorHex);
    this._scanMesh.visible = true;
    this._scanStart = performance.now();
    const step = (now) => {
      const p = (now - this._scanStart) / 1150;
      if (p >= 1) {
        this._scanMesh.visible = false;
        return;
      }
      this._scanMesh.position.set(-10.5 + p * 21, 1.1, 0);
      this._scanMesh.material.opacity = Math.sin(p * Math.PI) * 0.65;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 5. Dynamic 3D Multimeter Probe Lead from desk DMM prop to target point
  updateProbeLead(targetPoint = null) {
    if (!targetPoint || !this.dmmProp?.group) {
      if (this._probeLeadMesh) this._probeLeadMesh.visible = false;
      return;
    }
    const start = new THREE.Vector3();
    this.dmmProp.group.getWorldPosition(start);
    start.y += 0.35;
    const mid = start.clone().lerp(targetPoint, 0.5);
    mid.y = Math.max(start.y, targetPoint.y) + 2.2;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, targetPoint.clone());
    const newGeo = new THREE.TubeGeometry(curve, 22, 0.038, 8, false);
    if (!this._probeLeadMesh) {
      this._probeLeadMesh = new THREE.Mesh(
        newGeo,
        new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.9 })
      );
      this._probeLeadMesh.raycast = () => {};
      this.scene.add(this._probeLeadMesh);
    } else {
      this._probeLeadMesh.geometry.dispose();
      this._probeLeadMesh.geometry = newGeo;
      this._probeLeadMesh.visible = true;
    }
  }

  setTheme(theme = 'paper') {
    this.currentTheme = theme;
    if (this.matBody && Array.isArray(this.matBody.material)) {
      const topMat = this.matBody.material[2];
      const nextTex = createThemedMatTexture(theme, this.maxAniso || 8);
      if (topMat.map) topMat.map.dispose();
      topMat.map = nextTex;
      topMat.needsUpdate = true;

      const edgeColor = theme === 'midnight' ? 0x0b1f3b : (theme === 'sage' ? 0x1e402b : 0xdecbb1);
      [0, 1, 3, 4, 5].forEach((i) => this.matBody.material[i].color.setHex(edgeColor));
    }

    if (this.deskMat) {
      if (theme === 'midnight') this.deskMat.color.setHex(0x283552);
      else if (theme === 'sage') this.deskMat.color.setHex(0x66785f);
      else this.deskMat.color.setHex(0xf3e8d8);
    }

    if (this.moteParticles && this.moteParticles.material) {
      if (theme === 'midnight') this.moteParticles.material.color.setHex(0x00f0ff);
      else if (theme === 'sage') this.moteParticles.material.color.setHex(0x86efac);
      else this.moteParticles.material.color.setHex(0xf5d796);
    }

    if (this.sparkParticles && this.sparkParticles.material) {
      if (theme === 'midnight') this.sparkParticles.material.color.setHex(0xff2e88);
      else if (theme === 'sage') this.sparkParticles.material.color.setHex(0xe0b960);
      else this.sparkParticles.material.color.setHex(0x7dd3fc);
    }

    // Apply matching ambience, softbox & desk lamp lighting with restrained glow for readability
    if (theme === 'midnight') {
      this.setBenchAmbience('evening');
      this.sunLight.color.setHex(0x9bd6ff);
      if (this.fillLight) { this.fillLight.color.setHex(0xd46a9c); this.fillLight.intensity = 0.26; }
      if (this.rimLight) { this.rimLight.color.setHex(0x5eead4); this.rimLight.intensity = 0.42; }
      if (this.softboxKey) { this.softboxKey.color.setHex(0x7dd3fc); this.softboxKey.intensity = 1.25; }
      if (this.softboxRim) { this.softboxRim.color.setHex(0xf472b6); this.softboxRim.intensity = 0.8; }
      this.scene.environmentIntensity = 0.5;
      if (this.bloomPass) { this.bloomPass.strength = 0.17; this.bloomPass.threshold = 2.0; }
      if (this.deskLamp) this.deskLamp.setMode('evening', 'midnight');
    } else if (theme === 'sage') {
      this.setBenchAmbience('evening');
      const bg = 0x102418;
      this.scene.background.setHex(bg);
      this.scene.fog.color.setHex(bg);
      this.sunLight.color.setHex(0xffe4b3);
      this.sunLight.intensity = 1.28;
      if (this.fillLight) { this.fillLight.color.setHex(0x86efac); this.fillLight.intensity = 0.24; }
      if (this.rimLight) { this.rimLight.color.setHex(0xe0b960); this.rimLight.intensity = 0.36; }
      if (this.softboxKey) { this.softboxKey.color.setHex(0xffe8bf); this.softboxKey.intensity = 1.2; }
      if (this.softboxRim) { this.softboxRim.color.setHex(0x86efac); this.softboxRim.intensity = 0.72; }
      this.scene.environmentIntensity = 0.48;
      if (this.bloomPass) { this.bloomPass.strength = 0.12; this.bloomPass.threshold = 2.15; }
      if (this.deskLamp) this.deskLamp.setMode('evening', 'sage');
    } else {
      this.setBenchAmbience('sunlit');
    }
  }

  setBenchAmbience(mode = 'sunlit') {
    this.currentAmbience = mode;
    if (mode === 'lamp') {
      const bg = 0xf0dec0;
      this.scene.background.setHex(bg);
      if (this.container.parentElement) this.container.parentElement.dataset.ambience = mode;
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0xffe1ad);
      this.ambientLight.intensity = 0.48;
      this.hemiLight.color.setHex(0xffd79e);
      this.hemiLight.intensity = 0.36;
      this.sunLight.color.setHex(0xffbb66);
      this.sunLight.intensity = 1.38;
      this.fillLight.color.setHex(0xffdfb8);
      this.fillLight.intensity = 0.24;
      if (this.rimLight) {
        this.rimLight.color.setHex(0xffd08a);
        this.rimLight.intensity = 0.44;
      }
      if (this.softboxKey) { this.softboxKey.color.setHex(0xffd599); this.softboxKey.intensity = 1.55; }
      if (this.softboxRim) { this.softboxRim.color.setHex(0xffedd5); this.softboxRim.intensity = 0.72; }
      this.scene.environmentIntensity = 0.46;
      this.renderer.toneMappingExposure = 0.95;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.09;
        this.bloomPass.threshold = 2.25;
      }
      if (this.colorGradingPass) {
        this.colorGradingPass.uniforms.uWarmth.value = 0.062;
        this.colorGradingPass.uniforms.uContrast.value = 1.07;
        this.colorGradingPass.uniforms.uSaturation.value = 1.06;
        this.colorGradingPass.uniforms.uVignette.value = 0.2;
        this.colorGradingPass.uniforms.uShadowLift.value.set(0.014, 0.008, 0.0);
      }
    } else if (mode === 'evening') {
      const bg = 0x161c26;
      this.scene.background.setHex(bg);
      if (this.container.parentElement) this.container.parentElement.dataset.ambience = mode;
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0x647da3);
      this.ambientLight.intensity = 0.34;
      this.hemiLight.color.setHex(0x7c97c2);
      this.hemiLight.intensity = 0.28;
      this.sunLight.color.setHex(0xffb56b);
      this.sunLight.intensity = 1.05;
      this.fillLight.color.setHex(0x5a77a3);
      this.fillLight.intensity = 0.26;
      if (this.rimLight) {
        this.rimLight.color.setHex(0x93c5fd);
        this.rimLight.intensity = 0.42;
      }
      if (this.softboxKey) { this.softboxKey.color.setHex(0xffd099); this.softboxKey.intensity = 1.15; }
      if (this.softboxRim) { this.softboxRim.color.setHex(0x60a5fa); this.softboxRim.intensity = 0.85; }
      this.scene.environmentIntensity = 0.48;
      this.renderer.toneMappingExposure = 0.94;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.15;
        this.bloomPass.threshold = 2.05;
      }
      if (this.colorGradingPass) {
        this.colorGradingPass.uniforms.uWarmth.value = -0.005;
        this.colorGradingPass.uniforms.uContrast.value = 1.1;
        this.colorGradingPass.uniforms.uSaturation.value = 1.05;
        this.colorGradingPass.uniforms.uVignette.value = 0.28;
        this.colorGradingPass.uniforms.uShadowLift.value.set(0.006, 0.01, 0.02);
      }
    } else {
      const bg = 0xf5ebe0;
      this.scene.background.setHex(bg);
      if (this.container.parentElement) this.container.parentElement.dataset.ambience = mode;
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0xfff4e2);
      this.ambientLight.intensity = 0.36;
      this.hemiLight.color.setHex(0xf3f7ff);
      this.hemiLight.intensity = 0.34;
      this.sunLight.color.setHex(0xffe9c7);
      this.sunLight.intensity = 1.48;
      this.fillLight.color.setHex(0xd9e6f7);
      this.fillLight.intensity = 0.30;
      if (this.rimLight) {
        this.rimLight.color.setHex(0xfff6e8);
        this.rimLight.intensity = 0.36;
      }
      if (this.softboxKey) { this.softboxKey.color.setHex(0xfff6e8); this.softboxKey.intensity = 1.35; }
      if (this.softboxRim) { this.softboxRim.color.setHex(0xdbeafe); this.softboxRim.intensity = 0.85; }
      this.scene.environmentIntensity = 0.44;
      this.renderer.toneMappingExposure = 0.96;
      if (this.bloomPass) {
        this.bloomPass.strength = 0.07;
        this.bloomPass.threshold = 2.45;
      }
      if (this.colorGradingPass) {
        this.colorGradingPass.uniforms.uWarmth.value = 0.032;
        this.colorGradingPass.uniforms.uContrast.value = 1.06;
        this.colorGradingPass.uniforms.uSaturation.value = 1.05;
        this.colorGradingPass.uniforms.uVignette.value = 0.12;
        this.colorGradingPass.uniforms.uShadowLift.value.set(0.01, 0.006, 0.002);
      }
    }
    if (this.deskLamp) {
      this.deskLamp.setMode(mode, this.currentTheme || 'paper');
    }
    this.updateWindowGobo();
    if (this.schematicEnabled) this.updateSchematicOverlay();
  }

  createContactShadow(width, depth, x, z, rotY = 0, opacity = 1.0) {
    if (!this._contactShadowTex) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
      grad.addColorStop(0, 'rgba(28, 22, 16, 0.42)');
      grad.addColorStop(0.55, 'rgba(28, 22, 16, 0.16)');
      grad.addColorStop(1, 'rgba(28, 22, 16, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      this._contactShadowTex = new THREE.CanvasTexture(canvas);
    }

    const shadowGeo = new THREE.PlaneGeometry(width * 1.32, depth * 1.32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: this._contactShadowTex,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.rotation.z = -rotY;
    shadow.position.set(x, 0.004, z);
    shadow.raycast = () => {};
    this.scene.add(shadow);
    return shadow;
  }

  setupHardware() {
    // 1. Breadboard on LEFT (aligned to diorama angle matching Image 2)
    this.breadboard = createBreadboard(this.maxAniso || 8);
    this.breadboard.group.position.set(-4.2, 0, 0.2);
    this.breadboard.group.rotation.y = -0.55;
    this.scene.add(this.breadboard.group);
    this.createContactShadow(9.6, 6.4, -4.2, 0.2, -0.55);

    this.breadboard.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(this.breadboard.group.rotation).add(this.breadboard.group.position);
      const entry = { ...a, worldPos, source: 'breadboard' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });

    // 2. Active Controller Board Slot on RIGHT (swappable between Uno, ESP32, Raspberry Pi, GSM)
    this.uno = createArduinoUno();
    this.uno.group.position.set(4.2, 0, -0.2);
    this.uno.group.rotation.y = -0.55 + Math.PI;
    this.scene.add(this.uno.group);
    this.boardInstances.set('uno', this.uno);
    this.createContactShadow(7.8, 6.2, 4.2, -0.2, -0.55 + Math.PI);

    // 3. Orange USB Cable plugged directly into Uno's USB port
    this.usbCable = createOrangeUsbCableProp();
    this.usbCable.group.position.set(-3.50, 0.74, -1.42);
    this.uno.group.add(this.usbCable.group);

    this.registerActiveBoardAnchors('uno');
  }

  registerActiveBoardAnchors(boardType = 'uno') {
    // Remove previous non-breadboard anchors and raycast targets
    for (const [id, entry] of this.anchorLookup) {
      if (entry.source !== 'breadboard') {
        this.anchorLookup.delete(id);
      }
    }
    this.raycastTargets = [];
    if (this.breadboard) {
      this.breadboard.anchors.forEach(a => this.raycastTargets.push(a.mesh));
    }

    const active = this.boardInstances.get(boardType);
    if (!active) return;

    active.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(active.group.rotation).add(active.group.position);
      const entry = { ...a, worldPos, source: boardType };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });

    // Built-in LED callout anchor per board
    const ledLocalMap = {
      uno: new THREE.Vector3(-0.35, 0.25, -1.05),
      esp32: new THREE.Vector3(-1.35, 0.25, 0.78),
      rpi: new THREE.Vector3(-3.05, 0.25, 0.72),
      gsm: new THREE.Vector3(1.45, 0.25, 0.55)
    };
    const ledLocal = ledLocalMap[boardType] || ledLocalMap.uno;
    const ledWorld = ledLocal.clone().applyEuler(active.group.rotation).add(active.group.position);
    this.anchorLookup.set('uno-led-l', {
      id: 'uno-led-l',
      label: boardType === 'gsm' ? 'NET LED' : 'BUILT-IN LED',
      worldPos: ledWorld,
      source: boardType
    });
  }

  setActiveBoard(boardType = 'uno') {
    if (!['uno', 'esp32', 'rpi', 'gsm'].includes(boardType)) boardType = 'uno';
    if (!this.boardInstances.has(boardType)) {
      let instance = null;
      if (boardType === 'esp32') {
        instance = createEsp32Board();
        const microUsb = createMicroUsbCableProp();
        microUsb.group.position.set(-2.35, 0.28, 0.0);
        instance.group.add(microUsb.group);
      } else if (boardType === 'rpi') {
        instance = createRaspberryPiBoard();
        const usbC = createUsbCCableProp();
        usbC.group.position.set(-3.15, 0.34, 0.55);
        instance.group.add(usbC.group);
      } else if (boardType === 'gsm') {
        instance = createGsmModuleBoard();
        const lipo = createLipoBatteryProp();
        lipo.group.position.set(-1.35, 0.02, 0.5);
        instance.group.add(lipo.group);
      } else {
        instance = createArduinoUno();
      }

      instance.group.position.set(4.2, 0, -0.2);
      instance.group.rotation.y = boardType === 'uno' ? (-0.55 + Math.PI) : -0.55;
      this.scene.add(instance.group);
      this.boardInstances.set(boardType, instance);
    }

    for (const [type, inst] of this.boardInstances) {
      inst.group.visible = type === boardType;
    }

    this.activeBoardType = boardType;
    this.uno = this.boardInstances.get(boardType);
    this.registerActiveBoardAnchors(boardType);
    if (this.schematicEnabled) this.updateSchematicOverlay({ board: boardType });
  }

  createHoverIndicator() {
    const ringGeo = new THREE.RingGeometry(0.11, 0.175, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.hoverRing = new THREE.Mesh(ringGeo, ringMat);
    this.hoverRing.position.y = 0.08;
    this.scene.add(this.hoverRing);

    const startRingGeo = new THREE.RingGeometry(0.12, 0.19, 28);
    startRingGeo.rotateX(-Math.PI / 2);
    const startRingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.wireStartRing = new THREE.Mesh(startRingGeo, startRingMat);
    this.wireStartRing.position.y = 0.08;
    this.scene.add(this.wireStartRing);

    // Selected Component Halo Ring
    const compRingGeo = new THREE.RingGeometry(0.45, 0.56, 36);
    compRingGeo.rotateX(-Math.PI / 2);
    const compRingMat = new THREE.MeshBasicMaterial({
      color: 0x0f8b8d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.compSelectionRing = new THREE.Mesh(compRingGeo, compRingMat);
    this.compSelectionRing.position.y = 0.06;
    this.scene.add(this.compSelectionRing);

    // Reusable pool of 30 breadboard bus/rail highlight rings
    const busGeo = new THREE.RingGeometry(0.078, 0.118, 16);
    busGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 30; i++) {
      const busMat = new THREE.MeshBasicMaterial({
        color: 0x14b8a6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      });
      const marker = new THREE.Mesh(busGeo, busMat);
      marker.visible = false;
      this.scene.add(marker);
      this.busHighlightMarkers.push(marker);
    }

    // 2 Guided Hint Target Rings (for Build Coach hints)
    const hintGeo = new THREE.RingGeometry(0.14, 0.23, 28);
    hintGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 2; i++) {
      const hintMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xf59e0b : 0x0f8b8d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0
      });
      const marker = new THREE.Mesh(hintGeo, hintMat);
      marker.visible = false;
      this.scene.add(marker);
      this.hintMarkers.push(marker);
    }
  }

  updateBusHighlights(anchor) {
    for (const m of this.busHighlightMarkers) {
      m.visible = false;
      m.material.opacity = 0;
    }
    if (!anchor || anchor.type !== 'breadboard' || !anchor.netId) return;

    const showTools = this.currentTool === 'wire' || this.currentTool === 'place' || this.currentTool === 'multimeter';
    if (!showTools) return;

    let idx = 0;
    for (const [, entry] of this.anchorLookup) {
      if (entry.source === 'breadboard' && entry.netId === anchor.netId && idx < this.busHighlightMarkers.length) {
        const marker = this.busHighlightMarkers[idx++];
        marker.position.set(entry.worldPos.x, entry.worldPos.y + 0.015, entry.worldPos.z);
        marker.material.color.setHex(
          anchor.polarity === 'plus' ? 0xef4444 : anchor.polarity === 'minus' ? 0x3b82f6 : 0x14b8a6
        );
        marker.material.opacity = 0.65;
        marker.visible = true;
      }
    }
  }

  showWiringHint(anchorIdA, anchorIdB) {
    this.clearWiringHint();
    const ids = [anchorIdA, anchorIdB].filter(Boolean);
    ids.forEach((id, idx) => {
      const entry = this.getWorldAnchor(id);
      if (entry && this.hintMarkers[idx]) {
        this.hintMarkers[idx].position.set(entry.worldPos.x, entry.worldPos.y + 0.035, entry.worldPos.z);
        this.hintMarkers[idx].material.opacity = 0.95;
        this.hintMarkers[idx].visible = true;
      }
    });
  }

  clearWiringHint() {
    for (const m of this.hintMarkers) {
      m.visible = false;
      m.material.opacity = 0;
    }
  }

  updatePendingWirePreview(endWorldPos) {
    if (!this.pendingWireStart || !endWorldPos) {
      this.clearPendingWirePreview();
      return;
    }
    const startEntry = this.anchorLookup.get(this.pendingWireStart.id);
    if (!startEntry) return;

    const startPos = startEntry.worldPos;
    const p0 = startPos.clone().add(new THREE.Vector3(0, 0.35, 0));
    const p4 = endWorldPos.clone().add(new THREE.Vector3(0, 0.25, 0));
    const dist = startPos.distanceTo(endWorldPos);
    const archHeight = Math.max(0.9, Math.min(2.9, dist * 0.36 + 0.4));
    const mid = new THREE.Vector3().addVectors(p0, p4).multiplyScalar(0.5).add(new THREE.Vector3(0, archHeight, 0));
    const p1 = new THREE.Vector3().lerpVectors(p0, mid, 0.5).add(new THREE.Vector3(0, 0.16, 0));
    const p3 = new THREE.Vector3().lerpVectors(p4, mid, 0.5).add(new THREE.Vector3(0, 0.16, 0));

    const curve = new THREE.CatmullRomCurve3([p0, p1, mid, p3, p4]);
    const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.042, 10, false);

    if (!this.pendingWirePreviewMat) {
      this.pendingWirePreviewMat = new THREE.MeshStandardMaterial({
        color: this.wireColor,
        roughness: 0.35,
        transparent: true,
        opacity: 0.72
      });
    } else {
      this.pendingWirePreviewMat.color.set(this.wireColor);
    }

    if (!this.pendingWirePreviewMesh) {
      this.pendingWirePreviewMesh = new THREE.Mesh(tubeGeo, this.pendingWirePreviewMat);
      this.scene.add(this.pendingWirePreviewMesh);
    } else {
      this.pendingWirePreviewMesh.geometry.dispose();
      this.pendingWirePreviewMesh.geometry = tubeGeo;
    }
    this.pendingWirePreviewMesh.visible = true;
  }

  clearPendingWirePreview() {
    if (this.pendingWirePreviewMesh) {
      this.pendingWirePreviewMesh.visible = false;
    }
  }

  getWorldAnchor(anchorId) {
    return this.anchorLookup.get(anchorId);
  }

  addWire(fromId, toId, color = '#f59e0b') {
    const fromAnchor = this.getWorldAnchor(fromId);
    const toAnchor = this.getWorldAnchor(toId);
    if (!fromAnchor || !toAnchor) return null;

    const wireObj = createJumperWire(fromAnchor.worldPos, toAnchor.worldPos, {
      from: fromId,
      to: toId,
      color,
      hasStripe: color !== '#334155',
      tidy: this.tidyLoom
    });

    this.scene.add(wireObj.group);
    this.wires.set(wireObj.id, wireObj);
    return wireObj;
  }

  removeWire(wireId) {
    const wireObj = this.wires.get(wireId);
    if (wireObj) {
      this.scene.remove(wireObj.group);
      this.wires.delete(wireId);
      if (this.selectedWire === wireObj) this.selectedWire = null;
    }
  }

  clearAllWires() {
    for (const [, wireObj] of this.wires) {
      this.scene.remove(wireObj.group);
    }
    this.wires.clear();
    this.selectedWire = null;
    this.pendingWireStart = null;
    this.clearPendingWirePreview();
    if (this.wireStartRing) this.wireStartRing.material.opacity = 0;
  }

  buildComponentInstance(type, config = {}) {
    if (type === 'led') return createLedComponent(config);
    if (type === 'resistor') return createResistorComponent(config);
    if (type === 'button') return createButtonComponent(config);
    if (type === 'potentiometer') return createPotentiometerComponent(config);
    if (type === 'buzzer') return createBuzzerComponent(config);
    if (type === 'servo') return createServoComponent(config);
    if (type === 'ultrasonic') return createUltrasonicComponent(config);
    if (type === 'rgbLed') return createRgbLedComponent(config);
    if (type === 'dht22') return createDht22Component(config);
    if (type === 'oled') return createOledComponent(config);
    if (type === 'relay') return createRelayComponent(config);
    if (type === 'ldr') return createLdrComponent(config);
    return null;
  }

  positionComponentInstance(compObj, config = {}) {
    const rotOffset = config.rotationYOffset || 0;
    const type = compObj.type;
    if (type === 'led' || type === 'resistor' || type === 'buzzer' || type === 'ldr') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        if (type === 'buzzer' || type === 'ldr') {
          compObj.group.position.set(center.x, 0, center.z);
        } else {
          compObj.group.position.copy(center);
        }
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'button') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[3] || compObj.pinAnchors[1]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        compObj.group.position.set(center.x, 0, center.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'potentiometer' || type === 'relay') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1) {
        compObj.group.position.set(a1.worldPos.x, 0, a1.worldPos.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'servo') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[1] || compObj.pinAnchors[0]);
      if (a1) {
        compObj.group.position.set(a1.worldPos.x, 0, a1.worldPos.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'ultrasonic' || type === 'rgbLed' || type === 'dht22' || type === 'oled') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[3] || compObj.pinAnchors[0]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        compObj.group.position.set(center.x, 0, center.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    }
  }

  addComponent(type, config = {}) {
    const compObj = this.buildComponentInstance(type, config);
    if (!compObj) return null;

    compObj.rotationYOffset = config.rotationYOffset || 0;
    this.positionComponentInstance(compObj, config);

    this.scene.add(compObj.group);
    this.components.set(compObj.id, compObj);
    if (type === 'ultrasonic') this.syncUltrasonicPuck();
    return compObj;
  }

  selectComponent(compObj) {
    this.selectedComponent = compObj || null;
    if (this.compSelectionRing) {
      if (compObj) {
        this.compSelectionRing.position.set(compObj.group.position.x, 0.08, compObj.group.position.z);
        this.compSelectionRing.material.opacity = 0.85;
      } else {
        this.compSelectionRing.material.opacity = 0;
      }
    }
    if (this.onComponentSelected) {
      this.onComponentSelected(this.selectedComponent);
    }
  }

  flipComponentPolarity(compId) {
    const comp = this.components.get(compId);
    if (!comp || !comp.pinAnchors || comp.pinAnchors.length < 2) return false;
    if (comp.type === 'led' || comp.type === 'resistor' || comp.type === 'buzzer') {
      const tmp = comp.pinAnchors[0];
      comp.pinAnchors[0] = comp.pinAnchors[1];
      comp.pinAnchors[1] = tmp;
      comp.rotationYOffset = (comp.rotationYOffset || 0) + Math.PI;
      comp.group.rotation.y += Math.PI;
      return true;
    }
    return false;
  }

  removeComponent(compId) {
    const compObj = this.components.get(compId);
    if (compObj) {
      this.scene.remove(compObj.group);
      this.components.delete(compId);
      if (this.selectedComponent === compObj) {
        this.selectComponent(null);
      }
      if (compObj.type === 'ultrasonic') this.syncUltrasonicPuck();
    }
  }

  clearAllComponents() {
    for (const [, compObj] of this.components) {
      this.scene.remove(compObj.group);
    }
    this.components.clear();
    this.selectComponent(null);
    this.syncUltrasonicPuck();
  }

  computePlacementForAnchor(partType, anchor, orientation = 0) {
    if (!anchor || anchor.type !== 'breadboard' || anchor.section === 'rail') {
      return null;
    }

    const col = anchor.col;
    const row = anchor.row;
    const upperLetters = ['a', 'b', 'c', 'd', 'e'];
    const lowerLetters = ['f', 'g', 'h', 'i', 'j'];

    if (partType === 'led') {
      const mode = orientation % 4;
      if (mode === 0 || mode === 1) {
        const r = Math.min(28, Math.max(1, row));
        const pinAnchors = mode === 0
          ? [`bb-${col}-${r}`, `bb-${col}-${r + 2}`]
          : [`bb-${col}-${r + 2}`, `bb-${col}-${r}`];
        return { pinAnchors, rotationYOffset: mode === 0 ? 0 : Math.PI };
      } else {
        const letters = anchor.section === 'upper' ? upperLetters : lowerLetters;
        const idx = Math.min(2, Math.max(0, letters.indexOf(col)));
        const c1 = letters[idx];
        const c2 = letters[idx + 2];
        const pinAnchors = mode === 2
          ? [`bb-${c1}-${row}`, `bb-${c2}-${row}`]
          : [`bb-${c2}-${row}`, `bb-${c1}-${row}`];
        return { pinAnchors, rotationYOffset: mode === 2 ? -Math.PI / 2 : Math.PI / 2 };
      }
    }

    if (partType === 'resistor') {
      const mode = orientation % 2;
      if (mode === 0) {
        const r = Math.min(26, Math.max(1, row));
        return { pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 4}`], rotationYOffset: 0 };
      } else {
        const pinAnchors = anchor.section === 'upper'
          ? [`bb-a-${row}`, `bb-e-${row}`]
          : [`bb-f-${row}`, `bb-j-${row}`];
        return { pinAnchors, rotationYOffset: -Math.PI / 2 };
      }
    }

    if (partType === 'button') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-e-${r}`, `bb-e-${r + 2}`, `bb-f-${r}`, `bb-f-${r + 2}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'potentiometer') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 1}`, `bb-${col}-${r + 2}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'servo') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 1}`, `bb-${col}-${r + 2}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'buzzer') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 2}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'ultrasonic' || partType === 'rgbLed' || partType === 'dht22' || partType === 'oled') {
      const r = Math.min(27, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 1}`, `bb-${col}-${r + 2}`, `bb-${col}-${r + 3}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'relay') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 1}`, `bb-${col}-${r + 2}`],
        rotationYOffset: 0
      };
    }

    if (partType === 'ldr') {
      const r = Math.min(28, Math.max(1, row));
      return {
        pinAnchors: [`bb-${col}-${r}`, `bb-${col}-${r + 2}`],
        rotationYOffset: 0
      };
    }

    return null;
  }

  findNearestBreadboardGridAnchor(worldPoint) {
    let best = null;
    let bestDistSq = 0.85 * 0.85;
    for (const [, entry] of this.anchorLookup) {
      if (entry.type !== 'breadboard' || entry.section === 'rail') continue;
      const dx = entry.worldPos.x - worldPoint.x;
      const dz = entry.worldPos.z - worldPoint.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = entry;
      }
    }
    return best;
  }

  startPlacingComponent(partType) {
    this.cancelPlacement(false);
    this.pendingWireStart = null;
    this.clearPendingWirePreview();
    if (this.wireStartRing) this.wireStartRing.material.opacity = 0;

    this.pendingPlaceType = partType;
    this.placementOrientation = 0;
    this.currentTool = 'place';

    const ghostComp = this.buildComponentInstance(partType, {
      pinAnchors: ['bb-e-14', 'bb-e-16', 'bb-e-18', 'bb-f-16']
    });
    if (ghostComp) {
      ghostComp.group.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          child.material.transparent = true;
          child.material.opacity = Math.min(0.62, child.material.opacity || 0.62);
          child.castShadow = false;
        }
      });
      ghostComp.group.visible = false;
      this.scene.add(ghostComp.group);
      this.previewGhostGroup = ghostComp;
    }

    // Create up to 4 pin target rings under ghost legs
    const markerGeo = new THREE.RingGeometry(0.085, 0.14, 20);
    markerGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const markerMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xf59e0b : 0x0f8b8d,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      const ring = new THREE.Mesh(markerGeo, markerMat);
      ring.visible = false;
      this.scene.add(ring);
      this.previewPinMarkers.push(ring);
    }
  }

  rotatePlacement() {
    if (this.currentTool !== 'place' || !this.pendingPlaceType) return;
    this.placementOrientation = (this.placementOrientation + 1) % 4;
    if (this.hoveredAnchor) {
      this.updatePlacementPreview(this.hoveredAnchor);
    }
  }

  updatePlacementPreview(anchor) {
    if (!this.previewGhostGroup || !this.pendingPlaceType) return;
    const plan = this.computePlacementForAnchor(this.pendingPlaceType, anchor, this.placementOrientation);
    if (!plan) {
      this.previewGhostGroup.group.visible = false;
      for (const m of this.previewPinMarkers) m.visible = false;
      return;
    }

    this.previewGhostGroup.pinAnchors = plan.pinAnchors;
    this.positionComponentInstance(this.previewGhostGroup, { rotationYOffset: plan.rotationYOffset });
    this.previewGhostGroup.group.visible = true;

    for (let i = 0; i < this.previewPinMarkers.length; i++) {
      const ring = this.previewPinMarkers[i];
      const anchorId = plan.pinAnchors[i];
      const entry = anchorId ? this.getWorldAnchor(anchorId) : null;
      if (entry) {
        ring.position.set(entry.worldPos.x, entry.worldPos.y + 0.028, entry.worldPos.z);
        ring.visible = true;
      } else {
        ring.visible = false;
      }
    }
  }

  cancelPlacement(notify = true) {
    if (this.previewGhostGroup) {
      this.scene.remove(this.previewGhostGroup.group);
      this.previewGhostGroup.group.traverse((child) => {
        if (child.isMesh) {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        }
      });
      this.previewGhostGroup = null;
    }
    for (const m of this.previewPinMarkers) {
      this.scene.remove(m);
      if (m.geometry) m.geometry.dispose();
      if (m.material) m.material.dispose();
    }
    this.previewPinMarkers = [];
    this.pendingPlaceType = null;
    this.placementOrientation = 0;
    if (this.currentTool === 'place') {
      this.currentTool = 'select';
    }
    if (notify && this.onPlacementCancelled) {
      this.onPlacementCancelled();
    }
  }

  setBadges(badgeDefinitions) {
    this.projectedBadges = badgeDefinitions;
  }

  setCameraPreset(presetName) {
    if (presetName === 'topdown') {
      this.targetCameraPos = new THREE.Vector3(0, 24, 0.1);
      this.targetControlsTarget = new THREE.Vector3(0, 0, 0);
    } else if (presetName === 'uno') {
      this.targetCameraPos = new THREE.Vector3(4.0, 9.2, 10.5);
      this.targetControlsTarget = new THREE.Vector3(3.75, 0.4, -0.35);
    } else if (presetName === 'breadboard') {
      this.targetCameraPos = new THREE.Vector3(-4.0, 9.2, 10.5);
      this.targetControlsTarget = new THREE.Vector3(-3.85, 0.4, 0.45);
    } else {
      this.targetCameraPos = new THREE.Vector3(-0.2, 23.5, 27.5);
      this.targetControlsTarget = new THREE.Vector3(0.0, 0.35, 0);
    }
  }

  setWireCurrentFlow(active) {
    this.isSimActive = active;
    if (this.sparkParticles) {
      this.sparkParticles.material.opacity = active ? 0.44 : 0;
    }
    for (const [id, wire] of this.wires) {
      if (wire.setCurrentFlow) {
        wire.setCurrentFlow(active);
      }
    }
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      if (!this.container) return;
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      if (!width || !height) return;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
      if (this.composer) {
        this.composer.setSize(width, height);
      }
      if (this.bloomPass) {
        this.bloomPass.setSize(width, height);
      }
      if (this.colorGradingPass && this.colorGradingPass.uniforms?.uResolution) {
        const pr = this.renderer.getPixelRatio();
        this.colorGradingPass.uniforms.uResolution.value.set(width * pr, height * pr);
      }
      if (this.macroDofPass && this.macroDofPass.uniforms?.uResolution) {
        const pr = this.renderer.getPixelRatio();
        this.macroDofPass.uniforms.uResolution.value.set(width * pr, height * pr);
      }
    });

    const dom = this.renderer.domElement;

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.selectedWire) {
          const id = this.selectedWire.id;
          this.removeWire(id);
          if (this.onWireSelected) this.onWireSelected(null);
          if (this.onWireRemoved) this.onWireRemoved(id);
        }
      } else if (e.key === 'Escape') {
        if (this.pendingWireStart) {
          this.pendingWireStart = null;
          this.clearPendingWirePreview();
          this.wireStartRing.material.opacity = 0;
          if (this.onHoverInfo) this.onHoverInfo(null);
        }
        if (this.currentTool === 'place') {
          this.cancelPlacement(true);
        }
      }
    });

    dom.addEventListener('pointerdown', (e) => {
      if (this.currentTool !== 'select' || e.button !== 0) return;
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // 1. Check draggable Ultrasonic target puck
      if (this.ultrasonicPuck && this.ultrasonicPuck.visible) {
        const puckHits = this.raycaster.intersectObjects(this.ultrasonicPuck.children, true);
        if (puckHits.length > 0) {
          let sonar = null;
          for (const [, c] of this.components) {
            if (c.type === 'ultrasonic') { sonar = c; break; }
          }
          if (sonar) {
            this.dragState = { kind: 'puck', comp: sonar, moved: false };
            this.controls.enabled = false;
            dom.style.cursor = 'grabbing';
            return;
          }
        }
      }

      // 2. Check interactive Potentiometer drag or Pushbutton momentary hold
      for (const [, comp] of this.components) {
        if (comp.type !== 'potentiometer' && comp.type !== 'button') continue;
        const hits = this.raycaster.intersectObjects(comp.group.children, true);
        if (hits.length > 0) {
          if (comp.type === 'potentiometer') {
            this.dragState = { kind: 'pot', comp, startX: e.clientX, startVal: comp.value || 0.5, moved: false };
            this.controls.enabled = false;
            dom.style.cursor = 'ew-resize';
            this.selectComponent(comp);
            return;
          }
          if (comp.type === 'button') {
            this.dragState = { kind: 'button', comp, moved: false };
            if (comp.press) comp.press();
            if (this.onButtonPressChange) this.onButtonPressChange(comp, true);
            this.selectComponent(comp);
            return;
          }
        }
      }
    });

    window.addEventListener('pointerup', () => {
      if (!this.dragState) return;
      const ds = this.dragState;
      this.dragState = null;
      this.controls.enabled = true;
      dom.style.cursor = 'default';
      if (ds.kind === 'button') {
        if (ds.comp.release) ds.comp.release();
        if (this.onButtonPressChange) this.onButtonPressChange(ds.comp, false);
        this._suppressNextClick = true;
      }
      if (ds.moved) {
        this._suppressNextClick = true;
      }
    });

    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);

      // Handle live interactive 3D dragging (Potentiometer rotation or Ultrasonic target puck)
      if (this.dragState) {
        if (this.dragState.kind === 'pot') {
          const dx = e.clientX - this.dragState.startX;
          if (Math.abs(dx) > 3) this.dragState.moved = true;
          const nextVal = Math.max(0, Math.min(1, this.dragState.startVal + dx / 140));
          this.dragState.comp.setValue(nextVal);
          if (this.onPotChange) this.onPotChange(this.dragState.comp, nextVal);
          return;
        }
        if (this.dragState.kind === 'puck') {
          const hitPt = this._tmpVecB;
          if (this.raycaster.ray.intersectPlane(this.boardPlane, hitPt)) {
            const sonar = this.dragState.comp;
            this._tmpVecA.set(0, 0, 1).applyEuler(sonar.group.rotation).normalize();
            this._tmpVecC.subVectors(hitPt, sonar.group.position);
            const proj = Math.max(1.2, Math.min(5.4, this._tmpVecC.dot(this._tmpVecA)));
            const cm = Math.round(5 + ((proj - 1.2) / 4.2) * 75);
            this.dragState.moved = true;
            sonar.setDistance(cm);
            this.syncUltrasonicPuck();
            if (this.onUltrasonicDistanceChange) this.onUltrasonicDistanceChange(sonar, cm);
          }
          return;
        }
      }

      // Check pin & hole anchors
      const pinHits = this.raycaster.intersectObjects(this.raycastTargets, false);
      let resolvedHit = pinHits.length > 0 ? pinHits[0].object.userData : null;

      // In place mode, snap smoothly to nearest main breadboard hole even between holes or on board body
      if (this.currentTool === 'place' && (!resolvedHit || resolvedHit.type !== 'breadboard' || resolvedHit.section === 'rail')) {
        const bbHits = this.breadboard ? this.raycaster.intersectObjects(this.breadboard.group.children, false) : [];
        if (bbHits.length > 0) {
          const snapped = this.findNearestBreadboardGridAnchor(bbHits[0].point);
          if (snapped) resolvedHit = snapped;
        }
      }

      if (resolvedHit) {
        const hit = resolvedHit;
        const worldEntry = this.anchorLookup.get(hit.id);
        const pos = worldEntry ? worldEntry.worldPos : hit.position;

        if (hit !== this.hoveredAnchor) {
          this.hoveredAnchor = hit;
          dom.style.cursor = 'crosshair';
          this.hoverRing.position.set(pos.x, pos.y + 0.025, pos.z);
          this.hoverRing.material.opacity = 0.92;
          this.updateBusHighlights(hit);

          if (this.currentTool === 'place') {
            this.updatePlacementPreview(hit);
          }

          if (this.onHoverInfo) this.onHoverInfo(hit);
        }

        if (this.currentTool === 'wire' && this.pendingWireStart) {
          this.updatePendingWirePreview(pos);
        }
        return;
      } else {
        if (this.hoveredAnchor) {
          this.hoveredAnchor = null;
          dom.style.cursor = 'default';
          this.hoverRing.material.opacity = 0;
          this.updateBusHighlights(null);
          if (this.currentTool === 'place' && this.previewGhostGroup) {
            this.previewGhostGroup.group.visible = false;
            for (const m of this.previewPinMarkers) m.visible = false;
          }
          if (this.onHoverInfo) this.onHoverInfo(null);
        }
      }

      // Live rubber-band wire preview follows pointer on board plane
      if (this.currentTool === 'wire' && this.pendingWireStart) {
        const hitPoint = new THREE.Vector3();
        if (this.raycaster.ray.intersectPlane(this.boardPlane, hitPoint)) {
          this.updatePendingWirePreview(hitPoint);
        }
      }

      // Check wire meshes
      const wireMeshes = Array.from(this.wires.values()).map(w => w.mesh);
      const wireHits = this.raycaster.intersectObjects(wireMeshes, false);
      if (wireHits.length > 0) {
        const hitWireGroup = wireHits[0].object.parent;
        const wireObj = Array.from(this.wires.values()).find(w => w.group === hitWireGroup);
        if (wireObj && wireObj !== this.hoveredWire) {
          if (this.hoveredWire) this.hoveredWire.setHovered(false);
          this.hoveredWire = wireObj;
          wireObj.setHovered(true);
          dom.style.cursor = 'pointer';
        }
      } else {
        if (this.hoveredWire) {
          this.hoveredWire.setHovered(false);
          this.hoveredWire = null;
          dom.style.cursor = 'default';
        }
      }
    });

    dom.addEventListener('click', (e) => {
      if (this._suppressNextClick) {
        this._suppressNextClick = false;
        return;
      }
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      if (this.currentTool === 'place' && this.pendingPlaceType) {
        let placeAnchor = this.hoveredAnchor;
        if (!placeAnchor || placeAnchor.type !== 'breadboard' || placeAnchor.section === 'rail') {
          const pinHits = this.raycaster.intersectObjects(this.raycastTargets, false);
          if (pinHits.length > 0 && pinHits[0].object.userData?.section !== 'rail') {
            placeAnchor = pinHits[0].object.userData;
          } else if (this.breadboard) {
            const bbHits = this.raycaster.intersectObjects(this.breadboard.group.children, false);
            if (bbHits.length > 0) {
              placeAnchor = this.findNearestBreadboardGridAnchor(bbHits[0].point);
            }
          }
        }
        if (placeAnchor) {
          const plan = this.computePlacementForAnchor(
            this.pendingPlaceType,
            placeAnchor,
            this.placementOrientation
          );
          if (plan) {
            const placedType = this.pendingPlaceType;
            const compObj = this.addComponent(placedType, {
              pinAnchors: plan.pinAnchors,
              rotationYOffset: plan.rotationYOffset
            });
            this.cancelPlacement(false);
            if (compObj && this.onComponentPlaced) {
              this.onComponentPlaced(compObj);
            }
          } else if (this.onHoverInfo) {
            this.onHoverInfo({
              label: 'Pick Main Grid Row',
              actionMessage: 'Click a main breadboard row hole (a–e or f–j) to plug in this component.'
            });
          }
        }
        return;
      }

      if (this.hoveredAnchor) {
        if (this.currentTool === 'wire') {
          if (!this.pendingWireStart) {
            this.pendingWireStart = this.hoveredAnchor;
            const startEntry = this.anchorLookup.get(this.pendingWireStart.id);
            const pos = startEntry ? startEntry.worldPos : this.pendingWireStart.position;
            this.wireStartRing.position.set(pos.x, pos.y + 0.03, pos.z);
            this.wireStartRing.material.opacity = 0.95;

            if (this.onHoverInfo) {
              this.onHoverInfo({
                ...this.hoveredAnchor,
                actionMessage: `Connecting from ${this.hoveredAnchor.label}. Click a destination hole or pin.`
              });
            }
          } else {
            const start = this.pendingWireStart;
            const end = this.hoveredAnchor;
            this.pendingWireStart = null;
            this.clearPendingWirePreview();
            this.wireStartRing.material.opacity = 0;
            if (start.id !== end.id && this.onWireCreated) {
              this.onWireCreated(start.id, end.id, this.wireColor);
            }
          }
        }
        return;
      }

      if (this.hoveredWire) {
        this.selectComponent(null);
        if (this.selectedWire && this.selectedWire !== this.hoveredWire) {
          this.selectedWire.setSelected(false);
        }
        this.selectedWire = this.hoveredWire;
        this.selectedWire.setSelected(true);
        if (this.onWireSelected) this.onWireSelected(this.selectedWire);
        return;
      } else {
        if (this.selectedWire) {
          this.selectedWire.setSelected(false);
          this.selectedWire = null;
          if (this.onWireSelected) this.onWireSelected(null);
        }
      }

      this.raycaster.setFromCamera(this.pointer, this.camera);
      let clickedComp = null;
      for (const [, comp] of this.components) {
        const compHits = this.raycaster.intersectObjects(comp.group.children, true);
        if (compHits.length > 0) {
          clickedComp = comp;
          break;
        }
      }

      if (clickedComp) {
        this.selectComponent(clickedComp);
        if (this.onComponentClick) {
          this.onComponentClick(clickedComp);
        }
      } else {
        this.selectComponent(null);
      }
    });
  }

  animate() {
    requestAnimationFrame(this.animate);
    if (document.hidden || document.body.classList.contains('view-digital') || document.body.classList.contains('view-home')) return;
    const delta = this.clock.getDelta();
    this.elapsedTime += delta;

    if (this.hoverRing && this.hoverRing.material.opacity > 0) {
      const pulse = 1.0 + Math.sin(this.elapsedTime * 6) * 0.1;
      this.hoverRing.scale.setScalar(pulse);
    }

    if (this.wireStartRing && this.wireStartRing.material.opacity > 0) {
      const pulse = 1.05 + Math.sin(this.elapsedTime * 7) * 0.12;
      this.wireStartRing.scale.setScalar(pulse);
    }

    for (const m of this.hintMarkers) {
      if (m.visible) {
        const pulse = 1.0 + Math.sin(this.elapsedTime * 5) * 0.16;
        m.scale.setScalar(pulse);
      }
    }

    if (this.coffeeMug) {
      this.coffeeMug.update(this.elapsedTime);
    }

    if (this.targetCameraPos) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.targetCameraPos.x, 7, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.targetCameraPos.y, 7, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.targetCameraPos.z, 7, delta);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.targetControlsTarget.x, 7, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.targetControlsTarget.y, 7, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.targetControlsTarget.z, 7, delta);
      if (this.camera.position.distanceTo(this.targetCameraPos) < 0.05) {
        this.targetCameraPos = null;
        this.targetControlsTarget = null;
      }
    }

    this.controls.update();

    // Animate golden drifting sunbeam motes
    if (this.moteParticles && this.moteInitialPos) {
      const posAttr = this.moteParticles.geometry.attributes.position;
      const t = this.elapsedTime;
      for (let i = 0; i < this.moteInitialPos.length; i++) {
        const m = this.moteInitialPos[i];
        posAttr.setY(i, m.y + Math.sin(t * m.speed + m.phase) * 0.32);
        posAttr.setX(i, m.x + Math.cos(t * m.speed * 0.65 + m.phase) * 0.22);
      }
      posAttr.needsUpdate = true;
    }

    // Animate volumetric coffee steam particles
    if (this.steamParticles && this.steamData) {
      const steamPos = this.steamParticles.geometry.attributes.position;
      const t = this.elapsedTime;
      for (let i = 0; i < this.steamData.length; i++) {
        const s = this.steamData[i];
        s.life = (s.life + delta * s.speed) % 1.0;
        const y = 1.25 + s.life * 1.95;
        const swirl = s.radius * (0.5 + s.life * 1.4);
        steamPos.setX(i, s.baseX + Math.sin(t * 1.4 + s.phase + s.life * 4.0) * swirl);
        steamPos.setY(i, y);
        steamPos.setZ(i, s.baseZ + Math.cos(t * 1.1 + s.phase + s.life * 3.2) * swirl);
      }
      steamPos.needsUpdate = true;
    }

    // Animate energized circuit sparks around active lit LEDs when running
    if (this.sparkParticles && this.sparkData && this.isSimActive) {
      const sparkPos = this.sparkParticles.geometry.attributes.position;
      const targets = [];
      for (const [, comp] of this.components) {
        if (comp.type === 'led') {
          targets.push(comp.group.position);
        }
      }
      if (targets.length === 0 && this.uno) {
        const pin13 = this.getWorldAnchor('uno-led-l');
        if (pin13) targets.push(pin13.worldPos);
      }
      for (let i = 0; i < this.sparkData.length; i++) {
        const sp = this.sparkData[i];
        sp.life = (sp.life + delta * sp.speed) % 1.0;
        if (targets.length > 0) {
          const anchorPos = targets[i % targets.length];
          const angle = sp.phase + this.elapsedTime * 2.2;
          const r = 0.25 * (1.0 - sp.life * 0.4);
          sparkPos.setX(i, anchorPos.x + Math.cos(angle) * r + sp.offsetX * 0.3);
          sparkPos.setY(i, anchorPos.y + 0.35 + sp.life * 1.15);
          sparkPos.setZ(i, anchorPos.z + Math.sin(angle) * r + sp.offsetZ * 0.3);
        }
      }
      sparkPos.needsUpdate = true;
    }

    for (const [id, wire] of this.wires) {
      if (wire.updateAnimation) {
        wire.updateAnimation(delta);
      }
    }

    // Smooth Macro Tilt-Shift Depth-of-Field transition
    if (this.macroDofPass && this.macroDofPass.uniforms?.uStrength) {
      const cur = this.macroDofPass.uniforms.uStrength.value;
      this.macroDofPass.uniforms.uStrength.value = THREE.MathUtils.damp(cur, this.macroDofTargetStrength, 6, delta);
    }

    // Animate Short-Circuit Magic Smoke puffs & thermal glow
    if (this.smokeParticles && this.smokeData) {
      const isFaultActive = this.elapsedTime < this.faultActiveUntil;
      if (isFaultActive) {
        const remain = Math.min(1, (this.faultActiveUntil - this.elapsedTime) * 0.6);
        this.smokeParticles.material.opacity = 0.62 * remain;
        if (this.faultHotSpot) {
          this.faultHotSpot.intensity = 4.5 + Math.sin(this.elapsedTime * 22) * 2.2;
        }
        const sPos = this.smokeParticles.geometry.attributes.position;
        for (let i = 0; i < this.smokeData.length; i++) {
          const sd = this.smokeData[i];
          sd.life = (sd.life + delta * sd.speed) % 1.0;
          const rise = sd.life * 3.1;
          const spread = sd.life * 1.15;
          sPos.setX(i, this.faultOrigin.x + sd.driftX * spread + Math.sin(this.elapsedTime * 2.0 + sd.phase) * 0.14);
          sPos.setY(i, this.faultOrigin.y + rise);
          sPos.setZ(i, this.faultOrigin.z + sd.driftZ * spread + Math.cos(this.elapsedTime * 1.7 + sd.phase) * 0.14);
        }
        sPos.needsUpdate = true;
      } else if (this.smokeParticles.material.opacity > 0.005) {
        this.smokeParticles.material.opacity = THREE.MathUtils.damp(this.smokeParticles.material.opacity, 0, 2.5, delta);
        if (this.faultHotSpot) this.faultHotSpot.intensity = 0;
      }
    }

    // Animate Acoustic Buzzer Sound Waves & Ultrasonic Sonar Ping Rings
    if (this.wavefrontRings.length > 0) {
      const spawnRing = (pos, kind, colorHex, rotX, rotY, speed, maxLife) => {
        const slot = this.wavefrontRings.find(r => !r.active);
        if (!slot) return;
        slot.active = true;
        slot.life = 0;
        slot.maxLife = maxLife;
        slot.kind = kind;
        slot.speed = speed;
        slot.mesh.position.copy(pos);
        slot.mesh.rotation.set(rotX, rotY, 0);
        slot.mesh.scale.setScalar(0.6);
        slot.mesh.material.color.setHex(colorHex);
        slot.mesh.material.opacity = 0.72;
        slot.mesh.visible = true;
      };

      if (this.isSimActive && this.activeToneFreq > 40) {
        const interval = Math.max(0.14, Math.min(0.45, 220 / this.activeToneFreq));
        this._waveSpawnTimer += delta;
        if (this._waveSpawnTimer >= interval) {
          this._waveSpawnTimer = 0;
          const colorHex = this.currentTheme === 'midnight' ? 0x00f0ff : (this.currentTheme === 'sage' ? 0x86efac : 0xf59e0b);
          for (const [, c] of this.components) {
            if (c.type === 'buzzer') {
              this._tmpVecA.copy(c.group.position);
              this._tmpVecA.y += 0.92;
              spawnRing(this._tmpVecA, 'buzzer', colorHex, -Math.PI / 2, 0, 1.5, 0.95);
            }
          }
        }
      }

      if (this.isSimActive) {
        this._sonarSpawnTimer += delta;
        if (this._sonarSpawnTimer >= 0.65) {
          this._sonarSpawnTimer = 0;
          for (const [, c] of this.components) {
            if (c.type === 'ultrasonic') {
              this._tmpVecA.copy(c.group.position);
              this._tmpVecA.y += 0.56;
              this._tmpVecB.set(0, 0, 0.52).applyEuler(c.group.rotation);
              this._tmpVecA.add(this._tmpVecB);
              const colorHex = this.currentTheme === 'midnight' ? 0x38bdf8 : 0x0ea5e9;
              spawnRing(this._tmpVecA, 'sonar', colorHex, 0, c.group.rotation.y, 2.8, 0.85);
            }
          }
        }
      }

      for (const r of this.wavefrontRings) {
        if (!r.active) continue;
        r.life += delta;
        if (r.life >= r.maxLife) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const p = r.life / r.maxLife;
        r.mesh.scale.setScalar(0.6 + p * 3.8);
        r.mesh.material.opacity = (1 - p) * 0.62;
        if (r.kind === 'buzzer') {
          r.mesh.position.y += delta * 1.15;
        } else {
          this._tmpVecC.set(0, 0, 1).applyEuler(r.mesh.rotation).normalize();
          r.mesh.position.addScaledVector(this._tmpVecC, delta * r.speed);
        }
      }
    }

    // Screen-space callout dot + label projection anchored right onto components
    if (this.projectedBadges.length > 0 && this.onBadgeUpdate) {
      const containerRect = this.container.getBoundingClientRect();
      const screenBadges = [];

      this.projectedBadges.forEach(b => {
        let worldPos = b.worldPos;
        if (!worldPos && b.anchorId) {
          const anchor = this.getWorldAnchor(b.anchorId);
          if (anchor) worldPos = anchor.worldPos;
        }

        if (worldPos) {
          const yLift = b.yOffset !== undefined ? b.yOffset : 0.25;
          this._tmpVecA.copy(worldPos);
          this._tmpVecA.y += yLift;
          this._tmpVecA.project(this.camera);

          if (this._tmpVecA.z < 1) {
            const x = ((this._tmpVecA.x + 1) / 2) * containerRect.width;
            const y = ((-this._tmpVecA.y + 1) / 2) * containerRect.height;
            screenBadges.push({
              id: b.id,
              label: b.label,
              align: b.align || 'right',
              x,
              y
            });
          }
        }
      });

      for (let i = 0; i < screenBadges.length; i++) {
        for (let j = i + 1; j < screenBadges.length; j++) {
          const b1 = screenBadges[i];
          const b2 = screenBadges[j];
          const dx = b1.x - b2.x;
          const dy = b1.y - b2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 32) {
            b2.y += (32 - dist) * 0.7;
          }
        }
      }

      this.onBadgeUpdate(screenBadges);
    } else if (this.onBadgeUpdate) {
      this.onBadgeUpdate([]);
    }

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
