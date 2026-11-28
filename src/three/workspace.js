import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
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
    this.currentTool = 'select';
    this.wireColor = '#e4a966';
    this.pendingWireStart = null;
    this.hoveredAnchor = null;
    this.hoveredWire = null;
    this.selectedWire = null;

    // Camera animation state
    this.targetCameraPos = null;
    this.targetControlsTarget = null;

    // Screen-space badges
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

    // 1. Scene with Warm Cozy Buttermilk Background
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xfaf6ef); // Warm Eggshell / Buttermilk Cream

    // 2. Isometric Diorama Camera (Low FOV = 23° removes mechanical distortion and creates charming miniature look)
    this.camera = new THREE.PerspectiveCamera(23, width / height, 0.1, 120);
    this.camera.position.set(-0.6, 26, 28);

    // 3. Renderer with High-Quality Soft Shadows & Warm Tone Mapping
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.container.appendChild(this.renderer.domElement);

    // 4. Smooth Orbit Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(-0.4, 0.4, 0);
    this.controls.maxPolarAngle = Math.PI / 2.1;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 42;

    // 5. Warm Golden Sunlight & Cozy Ambient Lighting
    const ambientLight = new THREE.AmbientLight(0xfff7ed, 1.15); // Warm peach/parchment
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8dacb, 0.85);
    hemiLight.position.set(0, 25, 0);
    this.scene.add(hemiLight);

    // Key Light: Warm golden sunlight casting soft buttery shadows diagonally toward bottom-right
    const sunLight = new THREE.DirectionalLight(0xfff3db, 1.4);
    sunLight.position.set(-14, 28, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0002;
    sunLight.shadow.radius = 3.5; // Soft diffused shadow edges
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 50;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    this.scene.add(sunLight);

    // Warm Bounce Fill Light from bottom-left
    const bounceLight = new THREE.DirectionalLight(0xffeed9, 0.55);
    bounceLight.position.set(-15, 14, -10);
    this.scene.add(bounceLight);

    // Subtle sky rim light
    const rimLight = new THREE.DirectionalLight(0xdcebf5, 0.4);
    rimLight.position.set(-10, 18, 14);
    this.scene.add(rimLight);

    // 6. Ground Table with Warm Isometric Diamond Grid
    this.createIsometricGround();

    // 7. Setup Uno & Breadboard with Soft Contact Shadows
    this.setupHardware();

    // 8. Glowing Hover Ring Indicator
    this.createHoverIndicator();

    // 9. Event Listeners
    this.setupEvents();

    // 10. Animation Loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  createIsometricGround() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Warm Ivory Buttermilk Paper
    ctx.fillStyle = '#faf6ef';
    ctx.fillRect(0, 0, 512, 512);

    // Warm crisp 45-degree isometric diamond grid lines (Dilum Sanjaya aesthetic)
    ctx.strokeStyle = '#dfd2c0';
    ctx.lineWidth = 2.2;

    for (let x = -512; x <= 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 512, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 512);
      ctx.lineTo(x + 512, 0);
      ctx.stroke();
    }

    const gridTexture = new THREE.CanvasTexture(canvas);
    gridTexture.wrapS = THREE.RepeatWrapping;
    gridTexture.wrapT = THREE.RepeatWrapping;
    gridTexture.repeat.set(14, 14);
    gridTexture.anisotropy = 8;

    const groundGeo = new THREE.PlaneGeometry(80, 80);
    const groundMat = new THREE.MeshStandardMaterial({
      map: gridTexture,
      roughness: 0.92,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  createContactShadow(width, depth, x, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
    grad.addColorStop(0, 'rgba(46, 36, 28, 0.38)');
    grad.addColorStop(0.5, 'rgba(56, 44, 34, 0.14)');
    grad.addColorStop(1, 'rgba(56, 44, 34, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(canvas);
    const shadowGeo = new THREE.PlaneGeometry(width * 1.35, depth * 1.35);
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
    // 1. Arduino Uno on left with soft warm shadow & cozy rotation
    this.uno = createArduinoUno();
    this.uno.group.position.set(-4.0, 0, 0);
    this.uno.group.rotation.y = 0.32; // Charming editorial angle matching Dilum Sanjaya Image 1
    this.scene.add(this.uno.group);
    this.createContactShadow(7.8, 6.2, -4.0, 0);

    this.uno.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(this.uno.group.rotation).add(this.uno.group.position);
      const entry = { ...a, worldPos, source: 'uno' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });

    // 2. Breadboard on right with soft warm shadow
    this.breadboard = createBreadboard();
    this.breadboard.group.position.set(4.2, 0, 0);
    this.breadboard.group.rotation.y = 0.05;
    this.scene.add(this.breadboard.group);
    this.createContactShadow(9.6, 6.4, 4.2, 0);

    this.breadboard.anchors.forEach(a => {
      const worldPos = a.position.clone().applyEuler(this.breadboard.group.rotation).add(this.breadboard.group.position);
      const entry = { ...a, worldPos, source: 'breadboard' };
      this.anchorLookup.set(a.id, entry);
      this.raycastTargets.push(a.mesh);
    });
  }

  createHoverIndicator() {
    const ringGeo = new THREE.RingGeometry(0.12, 0.19, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf, // Friendly Mint / Cyan
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    this.hoverRing = new THREE.Mesh(ringGeo, ringMat);
    this.hoverRing.position.y = 0.08;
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
    } else if (type === 'servo') {
      compObj = createServoComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) compObj.group.position.set(a1.worldPos.x + 0.3, 0, a1.worldPos.z);
    } else if (type === 'ultrasonic') {
      compObj = createUltrasonicComponent(config);
      const a1 = this.getWorldAnchor(compObj.pinAnchors[0]);
      if (a1) compObj.group.position.set(a1.worldPos.x + 0.4, 0, a1.worldPos.z);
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
      this.targetCameraPos = new THREE.Vector3(0, 24, 0.1);
      this.targetControlsTarget = new THREE.Vector3(0, 0, 0);
    } else if (presetName === 'uno') {
      this.targetCameraPos = new THREE.Vector3(-4.5, 9.5, 10.5);
      this.targetControlsTarget = new THREE.Vector3(-4.5, 0.5, 0);
    } else if (presetName === 'breadboard') {
      this.targetCameraPos = new THREE.Vector3(3.8, 9.5, 10.5);
      this.targetControlsTarget = new THREE.Vector3(3.8, 0.5, 0);
    } else {
      // Default cozy isometric diorama matching Dilum Sanjaya perspective
      this.targetCameraPos = new THREE.Vector3(-0.6, 26, 28);
      this.targetControlsTarget = new THREE.Vector3(-0.4, 0.4, 0);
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

    if (this.targetCameraPos) {
      this.camera.position.lerp(this.targetCameraPos, 0.08);
      this.controls.target.lerp(this.targetControlsTarget, 0.08);
      if (this.camera.position.distanceTo(this.targetCameraPos) < 0.05) {
        this.targetCameraPos = null;
        this.targetControlsTarget = null;
      }
    }

    this.controls.update();

    for (const [id, wire] of this.wires) {
      if (wire.updateAnimation) {
        wire.updateAnimation(delta);
      }
    }

    // Screen-space badge projection with collision avoidance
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
          const elevatedPos = worldPos.clone().add(new THREE.Vector3(0, 1.35, 0));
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

      for (let i = 0; i < screenBadges.length; i++) {
        for (let j = i + 1; j < screenBadges.length; j++) {
          const b1 = screenBadges[i];
          const b2 = screenBadges[j];
          const dx = b1.x - b2.x;
          const dy = b1.y - b2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 44) {
            b2.y -= (44 - dist) * 0.85;
          }
        }
      }

      this.onBadgeUpdate(screenBadges);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
