import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createArduinoUno } from './models/uno.js';
import { createBreadboard } from './models/breadboard.js';
import {
  createLedComponent,
  createResistorComponent,
  createButtonComponent,
  createPotentiometerComponent,
  createBuzzerComponent
} from './models/components.js';
import { createJumperWire } from './models/wire.js';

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

    // 3D Objects
    this.uno = null;
    this.breadboard = null;
    this.components = new Map();
    this.wires = new Map();

    // Fast coordinate lookup
    this.anchorLookup = new Map();
    this.raycastTargets = [];

    // Interaction State
    this.currentTool = 'select'; // 'select' | 'wire' | 'move' | 'delete'
    this.wireColor = '#e4a966';
    this.pendingWireStart = null;
    this.hoveredAnchor = null;
    this.hoveredWire = null;
    this.selectedWire = null;
    this.previewWire = null;

    // Camera animation state
    this.targetCameraPos = null;
    this.targetControlsTarget = null;

    // Badges to project to screen space
    this.projectedBadges = [];
    this.onBadgeUpdate = null;
    this.onHoverInfo = null;
    this.onWireCreated = null;
    this.onWireSelected = null;
    this.onComponentClick = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf6f1ea); // Warm Editorial Parchment

    // 2. Camera with tuned FOV for balanced framing
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    // Exact isometric angle inspired by Dilum Sanjaya's reel
    this.camera.position.set(0, 14.5, 17.5);

    // 3. Renderer with soft shadows & Tone Mapping
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    // 4. Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 0, 0);
    this.controls.maxPolarAngle = Math.PI / 2.08;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 28;

    // 5. Studio Three-Point Lighting with Warm Ambient Fill
    const ambientLight = new THREE.AmbientLight(0xfff9f2, 0.96);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2d7c9, 0.65);
    hemiLight.position.set(0, 20, 0);
    this.scene.add(hemiLight);

    // Warm Key Light casting soft contact shadow
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.4);
    keyLight.position.set(12, 24, 14);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 45;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 16;
    keyLight.shadow.camera.bottom = -16;
    this.scene.add(keyLight);

    // Rim / Back light for crisp edges
    const rimLight = new THREE.DirectionalLight(0xdce9f5, 0.55);
    rimLight.position.set(-14, 16, -12);
    this.scene.add(rimLight);

    // 6. Ground Table with Isometric Diamond Grid
    this.createIsometricGround();

    // 7. Setup Uno & Breadboard with Contact Drop Shadows
    this.setupHardware();

    // 8. Hover Highlight Ring Indicator
    this.createHoverIndicator();

    // 9. Event Listeners
    this.setupEvents();

    // 10. Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  /**
   * Creates the signature isometric diamond grid background matching the Reel
   */
  createIsometricGround() {
    // Generate isometric diamond grid pattern on canvas
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f6f1ea';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle 45-degree diamond grid lines
    ctx.strokeStyle = '#dfd6c7';
    ctx.lineWidth = 1.2;

    for (let x = -256; x <= 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 256);
      ctx.lineTo(x + 256, 0);
      ctx.stroke();
    }

    const gridTexture = new THREE.CanvasTexture(canvas);
    gridTexture.wrapS = THREE.RepeatWrapping;
    gridTexture.wrapT = THREE.RepeatWrapping;
    gridTexture.repeat.set(24, 24);
    gridTexture.anisotropy = 8;

    const groundGeo = new THREE.PlaneGeometry(64, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      map: gridTexture,
      roughness: 0.9,
      metalness: 0.02
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  /**
   * Contact shadow generator underneath boards
   */
  createContactShadow(width, depth, x, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(38, 32, 28, 0.42)');
    grad.addColorStop(0.5, 'rgba(45, 38, 34, 0.18)');
    grad.addColorStop(1, 'rgba(45, 38, 34, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvas);
    const shadowGeo = new THREE.PlaneGeometry(width * 1.25, depth * 1.25);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, 0.005, z);
    this.scene.add(shadow);
    return shadow;
  }

  setupHardware() {
    // 1. Arduino Uno on left with contact shadow
    this.uno = createArduinoUno();
    this.uno.group.position.set(-4.4, 0, 0);
    // Subtle jaunty tilt for that handcrafted editorial look
    this.uno.group.rotation.y = 0.04;
    this.scene.add(this.uno.group);
    this.createContactShadow(7.2, 5.6, -4.4, 0);

    this.uno.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(this.uno.group.rotation).add(this.uno.group.position);
      const entry = { ...a, worldPos, source: 'uno' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });

    // 2. Breadboard on right with contact shadow
    this.breadboard = createBreadboard();
    this.breadboard.group.position.set(3.6, 0, 0);
    this.scene.add(this.breadboard.group);
    this.createContactShadow(9.2, 6.0, 3.6, 0);

    this.breadboard.anchors.forEach(a => {
      const worldPos = a.position.clone().add(this.breadboard.group.position);
      const entry = { ...a, worldPos, source: 'breadboard' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });
  }

  createHoverIndicator() {
    const ringGeo = new THREE.RingGeometry(0.12, 0.18, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00e5c8, // Glowing Cyan
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.hoverRing = new THREE.Mesh(ringGeo, ringMat);
    this.hoverRing.position.y = 0.1;
    this.scene.add(this.hoverRing);
  }

  getWorldAnchor(anchorId) {
    return this.anchorLookup.get(anchorId);
  }

  addWire(fromId, toId, color = '#e4a966') {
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
    for (const [id, wireObj] of this.wires) {
      this.scene.remove(wireObj.group);
    }
    this.wires.clear();
    this.selectedWire = null;
  }

  addComponent(type, config = {}) {
    let compObj = null;

    if (type === 'led') {
      compObj = createLedComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        compObj.group.position.copy(center);
      }
    } else if (type === 'resistor') {
      compObj = createResistorComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      const a2 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1 && a2) {
        const center = new THREE.Vector3().addVectors(a1.worldPos, a2.worldPos).multiplyScalar(0.5);
        compObj.group.position.copy(center);
      }
    } else if (type === 'button') {
      compObj = createButtonComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) compObj.group.position.set(a1.worldPos.x + 0.12, 0, 0);
    } else if (type === 'potentiometer') {
      compObj = createPotentiometerComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[1]);
      if (a1) compObj.group.position.set(a1.worldPos.x, 0, a1.worldPos.z);
    } else if (type === 'buzzer') {
      compObj = createBuzzerComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) compObj.group.position.set(a1.worldPos.x + 0.25, 0, a1.worldPos.z);
    }

    if (compObj) {
      this.scene.add(compObj.group);
      this.components.set(compObj.id, compObj);
    }
    return compObj;
  }

  removeComponent(compId) {
    const compObj = this.components.get(compId);
    if (compObj) {
      this.scene.remove(compObj.group);
      this.components.delete(compId);
    }
  }

  clearAllComponents() {
    for (const [id, compObj] of this.components) {
      this.scene.remove(compObj.group);
    }
    this.components.clear();
  }

  setBadges(badgeDefinitions) {
    this.projectedBadges = badgeDefinitions;
  }

  setCameraPreset(presetName) {
    if (presetName === 'topdown') {
      this.targetCameraPos = new THREE.Vector3(0, 21, 0.1);
      this.targetControlsTarget = new THREE.Vector3(0, 0, 0);
    } else if (presetName === 'uno') {
      this.targetCameraPos = new THREE.Vector3(-4.4, 7.5, 7.5);
      this.targetControlsTarget = new THREE.Vector3(-4.4, 0.5, 0);
    } else if (presetName === 'breadboard') {
      this.targetCameraPos = new THREE.Vector3(3.6, 7.5, 7.5);
      this.targetControlsTarget = new THREE.Vector3(3.6, 0.5, 0);
    } else {
      // Default isometric hero view
      this.targetCameraPos = new THREE.Vector3(0, 14.5, 17.5);
      this.targetControlsTarget = new THREE.Vector3(0, 0, 0);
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
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    });

    const dom = this.renderer.domElement;

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.selectedWire) {
          const id = this.selectedWire.id;
          this.removeWire(id);
          if (this.onWireSelected) this.onWireSelected(null);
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
        if (hit && hit !== this.hoveredAnchor) {
          this.hoveredAnchor = hit;
          dom.style.cursor = 'crosshair';

          // Position glowing hover ring
          this.hoverRing.position.set(hit.position.x, hit.position.y + 0.02, hit.position.z);
          this.hoverRing.material.opacity = 0.9;

          if (this.onHoverInfo) this.onHoverInfo(hit);
        }
        return;
      } else {
        if (this.hoveredAnchor) {
          this.hoveredAnchor = null;
          dom.style.cursor = 'default';
          this.hoverRing.material.opacity = 0;
          if (this.onHoverInfo) this.onHoverInfo(null);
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
      if (this.hoveredAnchor) {
        if (this.currentTool === 'wire') {
          if (!this.pendingWireStart) {
            this.pendingWireStart = this.hoveredAnchor;
            if (this.onHoverInfo) {
              this.onHoverInfo({
                ...this.hoveredAnchor,
                actionMessage: `Connecting from ${this.hoveredAnchor.label}. Click destination hole/pin.`
              });
            }
          } else {
            const start = this.pendingWireStart;
            const end = this.hoveredAnchor;
            this.pendingWireStart = null;
            if (start.id !== end.id && this.onWireCreated) {
              this.onWireCreated(start.id, end.id, this.wireColor);
            }
          }
        }
        return;
      }

      if (this.hoveredWire) {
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
      for (const [id, comp] of this.components) {
        const compHits = this.raycaster.intersectObjects(comp.group.children, true);
        if (compHits.length > 0) {
          if (this.onComponentClick) {
            this.onComponentClick(comp);
          }
          break;
        }
      }
    });
  }

  animate() {
    requestAnimationFrame(this.animate);
    const delta = this.clock.getDelta();

    // Smooth camera transition if preset active
    if (this.targetCameraPos) {
      this.camera.position.lerp(this.targetCameraPos, 0.08);
      this.controls.target.lerp(this.targetControlsTarget, 0.08);
      if (this.camera.position.distanceTo(this.targetCameraPos) < 0.05) {
        this.targetCameraPos = null;
        this.targetControlsTarget = null;
      }
    }

    this.controls.update();

    // Update animated electrical current pulses on wires
    for (const [id, wire] of this.wires) {
      if (wire.updateAnimation) {
        wire.updateAnimation(delta);
      }
    }

    // Screen-space badge projection with collision mitigation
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
          const elevatedPos = worldPos.clone().add(new THREE.Vector3(0, 1.25, 0));
          const proj = elevatedPos.project(this.camera);

          if (proj.z < 1) {
            const x = ((proj.x + 1) / 2) * containerRect.width;
            const y = ((-proj.y + 1) / 2) * containerRect.height;
            screenBadges.push({
              id: b.id,
              label: b.label,
              tag: b.tag || 'PIN',
              x,
              y
            });
          }
        }
      });

      // Avoid badge overlaps by staggering close badges
      for (let i = 0; i < screenBadges.length; i++) {
        for (let j = i + 1; j < screenBadges.length; j++) {
          const b1 = screenBadges[i];
          const b2 = screenBadges[j];
          const dx = b1.x - b2.x;
          const dy = b1.y - b2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 42) {
            b2.y -= (42 - dist) * 0.8;
          }
        }
      }

      this.onBadgeUpdate(screenBadges);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
