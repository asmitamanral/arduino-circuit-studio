import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createArduinoUno } from './models/uno.js';
import { createBreadboard } from './models/breadboard.js';
import {
  createLedComponent,
  createResistorComponent,
  createButtonComponent,
  createPotentiometerComponent,
  createBuzzerComponent,
  createServoComponent,
  createUltrasonicComponent
} from './models/components.js';
import { createJumperWire } from './models/wire.js';
import {
  createOakDeskAndMat,
  createCoffeeMugProp,
  createDraftingPencilProp,
  createSucculentPotProp,
  createMultimeterProp,
  createMagnifyingGlassProp,
  createNotebookAndRulerProp,
  createPliersAndSolderProp,
  createLooseComponentsAndRibbonProp,
  createOrangeUsbCableProp
} from './models/props.js';
import { addInkOutline, applyInkOutlinesToGroup } from './utils/edges.js';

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

    // 1. Cozy Warm Studio Backdrop + Horizon Fog
    const bgHex = 0xf5ebe0;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.0035);

    // 2. True Isometric Orthographic Camera matching Dilum Sanjaya's blueprint illustration
    const aspect = width / height;
    this.frustumSize = 13;
    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      200
    );
    this.camera.position.set(-0.2, 22, 26);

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
    this.renderer.toneMappingExposure = 1.06;
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Studio environment reflections for metallic USB, capacitors & gold contacts
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.58;
    pmremGenerator.dispose();

    // 4. Smooth Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.target.set(0.0, 0.35, 0);
    this.controls.maxPolarAngle = Math.PI / 2.12;
    this.controls.minZoom = 0.6;
    this.controls.maxZoom = 4.0;
    this.controls.addEventListener('start', () => {
      this.targetCameraPos = null;
      this.targetControlsTarget = null;
      this.targetZoom = null;
    });

    // 5. Three-Point Golden Afternoon Lighting
    this.ambientLight = new THREE.AmbientLight(0xfff3de, 0.82);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xfffaec, 0xd4a373, 0.58);
    this.hemiLight.position.set(0, 25, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe6bd, 1.48);
    this.sunLight.position.set(-15, 26, 13);
    this.sunLight.castShadow = !isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.bias = -0.0003;
    this.sunLight.shadow.normalBias = 0.015;
    this.sunLight.shadow.radius = 3.6;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 55;
    this.sunLight.shadow.camera.left = -18;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -18;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight(0xffe2cc, 0.38);
    this.fillLight.position.set(14, 12, -8);
    this.scene.add(this.fillLight);

    this.moteParticles = null;

    // 6. Warm Oak Desk, Stitched Cream Drafting Mat & Cozy Peripheral Props
    this.createIsometricGround();

    // 7. Setup Uno & Breadboard aligned harmoniously to the isometric mat
    this.setupHardware();

    // 8. Precision Hover & Wire-Start Indicators
    this.createHoverIndicator();

    // 9. Event Listeners
    this.setupEvents();

    // 10. Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  createIsometricGround() {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    // Warm technical drafting plane matching the reference illustration
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 1024;
    floorCanvas.height = 1024;
    const fctx = floorCanvas.getContext('2d');

    // Warm bisque/cream parchment base
    fctx.fillStyle = '#f4ede1';
    fctx.fillRect(0, 0, 1024, 1024);

    // Delicate warm radial glow
    const radial = fctx.createRadialGradient(512, 480, 80, 512, 512, 600);
    radial.addColorStop(0, 'rgba(255, 250, 238, 0.45)');
    radial.addColorStop(0.7, 'rgba(244, 237, 225, 0.12)');
    radial.addColorStop(1, 'rgba(230, 218, 200, 0.38)');
    fctx.fillStyle = radial;
    fctx.fillRect(0, 0, 1024, 1024);

    // Isometric 30-degree diamond grid matching reference illustration
    const gridSpacing = 42;
    fctx.lineWidth = 1.0;
    fctx.strokeStyle = 'rgba(192, 168, 138, 0.28)';

    // Diagonal lines going across at 30-degree isometric slant
    for (let offset = -1024; offset <= 2048; offset += gridSpacing) {
      fctx.beginPath();
      fctx.moveTo(offset, 0);
      fctx.lineTo(offset + 1024 * 1.732, 1024);
      fctx.stroke();

      fctx.beginPath();
      fctx.moveTo(offset, 1024);
      fctx.lineTo(offset + 1024 * 1.732, 0);
      fctx.stroke();
    }

    // Subtle major grid lines every 4 intervals
    fctx.lineWidth = 1.6;
    fctx.strokeStyle = 'rgba(176, 148, 116, 0.38)';
    for (let offset = -1024; offset <= 2048; offset += gridSpacing * 4) {
      fctx.beginPath();
      fctx.moveTo(offset, 0);
      fctx.lineTo(offset + 1024 * 1.732, 1024);
      fctx.stroke();

      fctx.beginPath();
      fctx.moveTo(offset, 1024);
      fctx.lineTo(offset + 1024 * 1.732, 0);
      fctx.stroke();
    }

    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(4, 4);
    floorTex.anisotropy = maxAniso;

    const floorGeo = new THREE.PlaneGeometry(90, 90);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.94,
      metalness: 0.01
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Empty props group to maintain reference compatibility
    this.cozyPropsGroup = new THREE.Group();
    this.scene.add(this.cozyPropsGroup);
  }

  setBenchAmbience(mode = 'sunlit') {
    if (mode === 'lamp') {
      const bg = 0xf7e9cf;
      this.scene.background.setHex(bg);
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0xffe5b8);
      this.ambientLight.intensity = 0.95;
      this.hemiLight.color.setHex(0xffdeb0);
      this.hemiLight.intensity = 0.65;
      this.sunLight.color.setHex(0xffc272);
      this.sunLight.intensity = 1.65;
      this.fillLight.color.setHex(0xffdfb8);
      this.fillLight.intensity = 0.35;
      this.renderer.toneMappingExposure = 1.08;
    } else if (mode === 'evening') {
      const bg = 0x1c232e;
      this.scene.background.setHex(bg);
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0x758eb7);
      this.ambientLight.intensity = 0.55;
      this.hemiLight.color.setHex(0x8faad9);
      this.hemiLight.intensity = 0.42;
      this.sunLight.color.setHex(0xffb05c);
      this.sunLight.intensity = 1.35;
      this.fillLight.color.setHex(0x5b7aa8);
      this.fillLight.intensity = 0.32;
      this.renderer.toneMappingExposure = 1.02;
    } else {
      const bg = 0xf5ebe0;
      this.scene.background.setHex(bg);
      this.scene.fog.color.setHex(bg);
      this.ambientLight.color.setHex(0xfff3de);
      this.ambientLight.intensity = 0.82;
      this.hemiLight.color.setHex(0xfffaec);
      this.hemiLight.intensity = 0.58;
      this.sunLight.color.setHex(0xffe6bd);
      this.sunLight.intensity = 1.48;
      this.fillLight.color.setHex(0xffe2cc);
      this.fillLight.intensity = 0.38;
      this.renderer.toneMappingExposure = 1.06;
    }
  }

  createContactShadow(width, depth, x, z, rotY = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    grad.addColorStop(0, 'rgba(38, 32, 24, 0.34)');
    grad.addColorStop(0.55, 'rgba(38, 32, 24, 0.12)');
    grad.addColorStop(1, 'rgba(38, 32, 24, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvas);
    const shadowGeo = new THREE.PlaneGeometry(width * 1.32, depth * 1.32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.rotation.z = -rotY;
    shadow.position.set(x, 0.005, z);
    this.scene.add(shadow);
    return shadow;
  }

  setupHardware() {
    // 1. Breadboard on LEFT (aligned to diorama angle matching Image 2)
    this.breadboard = createBreadboard();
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

    // 2. Arduino Uno on RIGHT (with USB port facing right)
    this.uno = createArduinoUno();
    this.uno.group.position.set(4.2, 0, -0.2);
    this.uno.group.rotation.y = -0.55 + Math.PI;
    this.scene.add(this.uno.group);
    this.createContactShadow(7.8, 6.2, 4.2, -0.2, -0.55 + Math.PI);

    this.uno.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(this.uno.group.rotation).add(this.uno.group.position);
      const entry = { ...a, worldPos, source: 'uno' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });

    // Special visual callout anchor for the onboard Pin 13 "L" LED
    const onboardLedLocal = new THREE.Vector3(-0.35, 0.25, -1.05);
    const onboardLedWorld = onboardLedLocal.clone().applyEuler(this.uno.group.rotation).add(this.uno.group.position);
    this.anchorLookup.set('uno-led-l', {
      id: 'uno-led-l',
      label: 'BUILT-IN LED',
      worldPos: onboardLedWorld,
      source: 'uno'
    });

    // 3. Orange USB Cable plugged directly into Uno's USB port
    this.usbCable = createOrangeUsbCableProp();
    this.usbCable.group.position.set(-3.50, 0.74, -1.42);
    this.uno.group.add(this.usbCable.group);

    // 4. Apply crisp technical ink outlines to hardware matching reference illustration
    applyInkOutlinesToGroup(this.breadboard.group, { thresholdAngle: 24, color: 0x241c16, opacity: 0.85 });
    applyInkOutlinesToGroup(this.uno.group, { thresholdAngle: 24, color: 0x241c16, opacity: 0.85 });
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
      hasStripe: color !== '#334155'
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
    return null;
  }

  positionComponentInstance(compObj, config = {}) {
    const rotOffset = config.rotationYOffset || 0;
    const type = compObj.type;
    if (type === 'led' || type === 'resistor' || type === 'buzzer') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        if (type === 'buzzer') {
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
    } else if (type === 'potentiometer') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1) {
        compObj.group.position.set(a1.worldPos.x, 0, a1.worldPos.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'servo') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) {
        compObj.group.position.set(a1.worldPos.x + 0.25, 0, a1.worldPos.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    } else if (type === 'ultrasonic') {
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) {
        compObj.group.position.set(a1.worldPos.x + 0.35, 0, a1.worldPos.z);
        compObj.group.rotation.y = this.breadboard.group.rotation.y + rotOffset;
      }
    }
  }

  addComponent(type, config = {}) {
    const compObj = this.buildComponentInstance(type, config);
    if (!compObj) return null;

    compObj.rotationYOffset = config.rotationYOffset || 0;
    this.positionComponentInstance(compObj, config);

    applyInkOutlinesToGroup(compObj.group, { thresholdAngle: 24, color: 0x241c16, opacity: 0.85 });

    this.scene.add(compObj.group);
    this.components.set(compObj.id, compObj);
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
    }
  }

  clearAllComponents() {
    for (const [, compObj] of this.components) {
      this.scene.remove(compObj.group);
    }
    this.components.clear();
    this.selectComponent(null);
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

    return null;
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
      this.targetCameraPos = new THREE.Vector3(0, 30, 0.1);
      this.targetControlsTarget = new THREE.Vector3(0, 0, 0);
      this.targetZoom = 1.0;
    } else if (presetName === 'uno') {
      this.targetCameraPos = new THREE.Vector3(4.2, 16, 18);
      this.targetControlsTarget = new THREE.Vector3(4.2, 0.35, -0.2);
      this.targetZoom = 1.95;
    } else if (presetName === 'breadboard') {
      this.targetCameraPos = new THREE.Vector3(-4.2, 16, 18);
      this.targetControlsTarget = new THREE.Vector3(-4.2, 0.35, 0.2);
      this.targetZoom = 1.95;
    } else {
      this.targetCameraPos = new THREE.Vector3(-0.2, 22, 26);
      this.targetControlsTarget = new THREE.Vector3(0.0, 0.35, 0);
      this.targetZoom = 1.0;
    }
  }

  setWireCurrentFlow(active) {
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
      const aspect = width / height;
      this.camera.left = (-this.frustumSize * aspect) / 2;
      this.camera.right = (this.frustumSize * aspect) / 2;
      this.camera.top = this.frustumSize / 2;
      this.camera.bottom = -this.frustumSize / 2;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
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

    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);

      // Check pin & hole anchors
      const pinHits = this.raycaster.intersectObjects(this.raycastTargets, false);
      if (pinHits.length > 0) {
        const hit = pinHits[0].object.userData;
        if (hit) {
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

    dom.addEventListener('click', () => {
      if (this.currentTool === 'place' && this.pendingPlaceType) {
        if (this.hoveredAnchor) {
          const plan = this.computePlacementForAnchor(
            this.pendingPlaceType,
            this.hoveredAnchor,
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

    if (this.targetZoom !== null && this.targetZoom !== undefined) {
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, this.targetZoom, 7, delta);
      this.camera.updateProjectionMatrix();
      if (Math.abs(this.camera.zoom - this.targetZoom) < 0.01) {
        this.targetZoom = null;
      }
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
        posAttr.setY(i, m.y + Math.sin(t * m.speed + m.phase) * 0.28);
        posAttr.setX(i, m.x + Math.cos(t * m.speed * 0.65 + m.phase) * 0.18);
      }
      posAttr.needsUpdate = true;
    }

    for (const [id, wire] of this.wires) {
      if (wire.updateAnimation) {
        wire.updateAnimation(delta);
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
          const targetPos = worldPos.clone().add(new THREE.Vector3(0, yLift, 0));
          const proj = targetPos.project(this.camera);

          if (proj.z < 1) {
            const x = ((proj.x + 1) / 2) * containerRect.width;
            const y = ((-proj.y + 1) / 2) * containerRect.height;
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
    }

    this.renderer.render(this.scene, this.camera);
  }
}
