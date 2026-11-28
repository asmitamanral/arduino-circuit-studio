import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';

/**
 * Enhanced 3D Components with Physical Materials & Interactive States
 * Supports LEDs, Resistors, Pushbuttons, Potentiometers, Piezo Buzzers,
 * SG90 Micro Servos, HC-SR04 Ultrasonic Distance Sensors, and RGB LEDs.
 */

function createBentLead(startPoint, midPoint, endPoint, radius = 0.022) {
  const curve = new THREE.CurvePath();
  curve.add(new THREE.LineCurve3(startPoint, midPoint));
  curve.add(new THREE.LineCurve3(midPoint, endPoint));

  const tubeGeo = new THREE.TubeGeometry(curve, 20, radius, 10, false);
  const leadMat = new THREE.MeshStandardMaterial({
    color: 0xd4d9e0,
    metalness: 0.95,
    roughness: 0.18
  });
  const mesh = new THREE.Mesh(tubeGeo, leadMat);
  mesh.castShadow = true;
  return mesh;
}

/**
 * 5mm Through-Hole LED with Optical Translucency & Leadframe
 */
export function createLedComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'LED';

  let currentColor = config.color || 0xef4444; // Default Red
  const id = config.id || `led_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-16', 'bb-e-18'];

  const lensGroup = new THREE.Group();

  // 1. Physical Glass/Epoxy Dome with Optical Refraction
  const bodyGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 32);
  const ledMat = new THREE.MeshPhysicalMaterial({
    color: currentColor,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.06,
    metalness: 0.05,
    transmission: 0.88,
    ior: 1.54,
    thickness: 0.52,
    transparent: true,
    opacity: 0.92
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, ledMat);
  lensGroup.add(bodyMesh);

  const domeGeo = new THREE.SphereGeometry(0.24, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMesh = new THREE.Mesh(domeGeo, ledMat);
  domeMesh.position.y = 0.18;
  lensGroup.add(domeMesh);

  const rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 32);
  const rimMesh = new THREE.Mesh(rimGeo, ledMat);
  rimMesh.position.y = -0.18;
  addInkOutline(rimMesh, 25, 0x1a1a1a, 0.85);
  lensGroup.add(rimMesh);

  // 2. Internal Leadframe: Anvil, Post & Glowing Semiconductor Die
  const anvilGeo = new THREE.BoxGeometry(0.09, 0.2, 0.03);
  const anvilMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, metalness: 0.95, roughness: 0.12 });
  const anvil = new THREE.Mesh(anvilGeo, anvilMat);
  anvil.position.set(-0.05, 0.06, 0);
  lensGroup.add(anvil);

  const postGeo = new THREE.BoxGeometry(0.04, 0.15, 0.03);
  const post = new THREE.Mesh(postGeo, anvilMat);
  post.position.set(0.05, 0.04, 0);
  lensGroup.add(post);

  // Micro semiconductor crystal die atop the anvil
  const dieGeo = new THREE.BoxGeometry(0.045, 0.045, 0.045);
  const dieMat = new THREE.MeshStandardMaterial({
    color: currentColor,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const dieMesh = new THREE.Mesh(dieGeo, dieMat);
  dieMesh.position.set(-0.05, 0.165, 0);
  lensGroup.add(dieMesh);

  // Emissive Point Light & Soft Optical Glow Halo
  const light = new THREE.PointLight(currentColor, 0, 4.5);
  light.position.set(0, 0.28, 0);
  lensGroup.add(light);

  const haloGeo = new THREE.SphereGeometry(0.48, 24, 16);
  const haloMat = new THREE.MeshBasicMaterial({
    color: currentColor,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 0.14, 0);
  lensGroup.add(haloMesh);

  lensGroup.position.y = 0.96;
  group.add(lensGroup);

  // 3. Tinned Leads (exact 2-hole breadboard pitch = 0.508)
  const anodeLead = createBentLead(
    new THREE.Vector3(-0.09, 0.78, 0),
    new THREE.Vector3(-0.254, 0.78, 0),
    new THREE.Vector3(-0.254, 0.06, 0)
  );
  group.add(anodeLead);

  const cathodeLead = createBentLead(
    new THREE.Vector3(0.09, 0.78, 0),
    new THREE.Vector3(0.254, 0.78, 0),
    new THREE.Vector3(0.254, 0.06, 0)
  );
  group.add(cathodeLead);

  let isLit = false;

  function setState(active, brightness = 1.0) {
    isLit = active;
    if (active) {
      ledMat.emissive.setHex(currentColor);
      ledMat.emissiveIntensity = 2.8 * brightness;
      dieMat.emissive.setHex(currentColor);
      dieMat.emissiveIntensity = 4.5 * brightness;
      light.intensity = 3.6 * brightness;
      haloMat.opacity = 0.42 * brightness;
    } else {
      ledMat.emissive.setHex(0x000000);
      ledMat.emissiveIntensity = 0;
      dieMat.emissive.setHex(0x000000);
      dieMat.emissiveIntensity = 0;
      light.intensity = 0;
      haloMat.opacity = 0;
    }
  }

  function setColor(hex) {
    currentColor = hex;
    ledMat.color.setHex(hex);
    dieMat.color.setHex(hex);
    light.color.setHex(hex);
    haloMat.color.setHex(hex);
    if (isLit) {
      ledMat.emissive.setHex(hex);
      dieMat.emissive.setHex(hex);
    }
  }

  return {
    group,
    id,
    type: 'led',
    pinAnchors,
    setState,
    setColor,
    get color() { return currentColor; },
    userData: { type: 'led', id, label: 'LED (5mm Optical)' }
  };
}

/**
 * Axial Dumbbell Resistor with Glazed Ceramic Body & 4 Color Bands
 */
export function createResistorComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Resistor';

  const id = config.id || `resistor_${Date.now()}`;
  let currentResistance = config.resistance || 220;
  const pinAnchors = config.pinAnchors || ['bb-d-12', 'bb-d-16'];

  const bodyLength = 0.76;
  const bodyRadius = 0.19;

  const bodyGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyLength, 32);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xebd5aa,
    roughness: 0.28,
    metalness: 0.04
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.y = 0.55;
  bodyMesh.castShadow = true;
  addInkOutline(bodyMesh, 20, 0x1f1912, 0.85);
  group.add(bodyMesh);

  const endCapGeo = new THREE.SphereGeometry(bodyRadius * 1.06, 24, 16);
  const endCap1 = new THREE.Mesh(endCapGeo, bodyMat);
  endCap1.position.set(-bodyLength / 2 + 0.05, 0.55, 0);
  endCap1.scale.set(0.6, 1, 1);
  group.add(endCap1);

  const endCap2 = new THREE.Mesh(endCapGeo, bodyMat);
  endCap2.position.set(bodyLength / 2 - 0.05, 0.55, 0);
  endCap2.scale.set(0.6, 1, 1);
  group.add(endCap2);

  const bandsGroup = new THREE.Group();
  group.add(bandsGroup);

  const COLOR_MAP = {
    0: 0x111111, 1: 0x8b4513, 2: 0xef4444, 3: 0xf97316, 4: 0xfacc15,
    5: 0x22c55e, 6: 0x3b82f6, 7: 0xa855f7, 8: 0x9ca3af, 9: 0xffffff,
    gold: 0xfbbf24
  };

  function updateBands(resistance) {
    while (bandsGroup.children.length > 0) {
      bandsGroup.remove(bandsGroup.children[0]);
    }

    let b1 = 2, b2 = 2, mult = 1;
    if (resistance === 330) { b1 = 3; b2 = 3; mult = 1; }
    else if (resistance === 1000) { b1 = 1; b2 = 0; mult = 2; }
    else if (resistance === 10000) { b1 = 1; b2 = 0; mult = 3; }

    const bandList = [
      { color: COLOR_MAP[b1], x: -0.22 },
      { color: COLOR_MAP[b2], x: -0.07 },
      { color: COLOR_MAP[mult], x: 0.07 },
      { color: COLOR_MAP.gold, x: 0.23 }
    ];

    bandList.forEach(b => {
      const bandGeo = new THREE.CylinderGeometry(bodyRadius + 0.009, bodyRadius + 0.009, 0.06, 28);
      bandGeo.rotateZ(Math.PI / 2);
      const bandMat = new THREE.MeshStandardMaterial({
        color: b.color,
        roughness: 0.3,
        metalness: b.color === COLOR_MAP.gold ? 0.8 : 0.08
      });
      const bandMesh = new THREE.Mesh(bandGeo, bandMat);
      bandMesh.position.set(b.x, 0.55, 0);
      bandsGroup.add(bandMesh);
    });
  }
  updateBands(currentResistance);

  const lead1 = createBentLead(
    new THREE.Vector3(-bodyLength / 2, 0.55, 0),
    new THREE.Vector3(-0.508, 0.55, 0),
    new THREE.Vector3(-0.508, 0.06, 0)
  );
  group.add(lead1);

  const lead2 = createBentLead(
    new THREE.Vector3(bodyLength / 2, 0.55, 0),
    new THREE.Vector3(0.508, 0.55, 0),
    new THREE.Vector3(0.508, 0.06, 0)
  );
  group.add(lead2);

  function setResistance(val) {
    currentResistance = val;
    updateBands(val);
  }

  return {
    group,
    id,
    type: 'resistor',
    pinAnchors,
    setResistance,
    get resistance() { return currentResistance; },
    userData: { type: 'resistor', id, label: `Resistor (${currentResistance}Ω)` }
  };
}

/**
 * Tactile Momentary Pushbutton
 */
export function createButtonComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'PushButton';

  const id = config.id || `button_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-22', 'bb-e-24', 'bb-f-22', 'bb-f-24'];

  const baseGeo = new THREE.BoxGeometry(0.82, 0.36, 0.82);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1f2428, roughness: 0.65 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.25;
  baseMesh.castShadow = true;
  group.add(baseMesh);

  const plateGeo = new THREE.BoxGeometry(0.84, 0.06, 0.84);
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 0.44;
  group.add(plate);

  const actGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.26, 24);
  const actMat = new THREE.MeshStandardMaterial({ color: 0xff3b3b, roughness: 0.3 });
  const actuator = new THREE.Mesh(actGeo, actMat);
  actuator.position.y = 0.56;
  actuator.castShadow = true;
  group.add(actuator);

  let isPressed = false;

  function press() {
    isPressed = true;
    actuator.position.y = 0.47;
  }

  function release() {
    isPressed = false;
    actuator.position.y = 0.56;
  }

  return {
    group,
    id,
    type: 'button',
    pinAnchors,
    get isPressed() { return isPressed; },
    press,
    release,
    userData: { type: 'button', id, label: 'Tactile Pushbutton' }
  };
}

/**
 * 10k Rotary Potentiometer
 */
export function createPotentiometerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Potentiometer';

  const id = config.id || `pot_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-i-20', 'bb-i-21', 'bb-i-22'];

  const bodyGeo = new THREE.BoxGeometry(0.92, 0.68, 0.92);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.4;
  body.castShadow = true;
  group.add(body);

  const collarGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.25, 20);
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.9, roughness: 0.2 });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = 0.82;
  group.add(collar);

  const knobGroup = new THREE.Group();
  const knobGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.46, 28);
  const knobMat = new THREE.MeshStandardMaterial({ color: 0x1f2327, roughness: 0.55 });
  const knobMesh = new THREE.Mesh(knobGeo, knobMat);
  knobGroup.add(knobMesh);

  const indGeo = new THREE.BoxGeometry(0.04, 0.05, 0.26);
  const indMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const indicator = new THREE.Mesh(indGeo, indMat);
  indicator.position.set(0, 0.24, 0.15);
  knobGroup.add(indicator);

  knobGroup.position.y = 1.1;
  knobGroup.castShadow = true;
  group.add(knobGroup);

  let value = 0.5;

  function setValue(v) {
    value = Math.max(0, Math.min(1, v));
    const angle = (value - 0.5) * Math.PI * 1.5;
    knobGroup.rotation.y = angle;
  }
  setValue(value);

  return {
    group,
    id,
    type: 'potentiometer',
    pinAnchors,
    get value() { return value; },
    setValue,
    userData: { type: 'potentiometer', id, label: '10k Potentiometer' }
  };
}

/**
 * Piezo Buzzer
 */
export function createBuzzerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Buzzer';

  const id = config.id || `buzzer_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-26', 'bb-h-28'];

  const bodyGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.78, 36);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a1e22, roughness: 0.5 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.46;
  body.castShadow = true;
  group.add(body);

  const holeGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24);
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x090b0d });
  const hole = new THREE.Mesh(holeGeo, holeMat);
  hole.position.y = 0.86;
  group.add(hole);

  return {
    group,
    id,
    type: 'buzzer',
    pinAnchors,
    userData: { type: 'buzzer', id, label: 'Piezo Buzzer' }
  };
}

/**
 * Micro Servo Motor SG90 (9g) with Rotating Horn Arm
 */
export function createServoComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'ServoSG90';

  const id = config.id || `servo_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-6', 'bb-h-7', 'bb-h-8']; // 5V, GND, Signal (D9)

  // Blue translucent plastic case
  const caseGeo = new THREE.BoxGeometry(1.2, 1.4, 0.6);
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9, // Bright SG90 azure blue
    roughness: 0.3,
    metalness: 0.08,
    transparent: true,
    opacity: 0.92
  });
  const servoCase = new THREE.Mesh(caseGeo, caseMat);
  servoCase.position.y = 0.7;
  servoCase.castShadow = true;
  group.add(servoCase);

  // Mounting tabs with screw holes
  const tabGeo = new THREE.BoxGeometry(1.7, 0.12, 0.6);
  const tab = new THREE.Mesh(tabGeo, caseMat);
  tab.position.y = 0.85;
  group.add(tab);

  // Gear box cylindrical head
  const headGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 20);
  const head = new THREE.Mesh(headGeo, caseMat);
  head.position.set(0.3, 1.5, 0);
  group.add(head);

  // Rotating Horn Group (White plastic cross/arm)
  const hornGroup = new THREE.Group();
  hornGroup.position.set(0.3, 1.68, 0);

  const hornBodyGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16);
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const hornBody = new THREE.Mesh(hornBodyGeo, hornMat);
  hornGroup.add(hornBody);

  // Horn Arm
  const armGeo = new THREE.BoxGeometry(0.75, 0.06, 0.14);
  const arm = new THREE.Mesh(armGeo, hornMat);
  arm.position.set(0.3, 0.02, 0);
  hornGroup.add(arm);

  group.add(hornGroup);

  let currentAngle = 0; // 0 to 180 degrees

  function setAngle(deg) {
    currentAngle = Math.max(0, Math.min(180, deg));
    hornGroup.rotation.y = (currentAngle * Math.PI) / 180;
  }
  setAngle(currentAngle);

  return {
    group,
    id,
    type: 'servo',
    pinAnchors,
    setAngle,
    get angle() { return currentAngle; },
    userData: { type: 'servo', id, label: 'Micro Servo SG90' }
  };
}

/**
 * HC-SR04 Ultrasonic Distance Sensor with Dual Acoustic Drums
 */
export function createUltrasonicComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'UltrasonicHCSR04';

  const id = config.id || `sonar_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-a-20', 'bb-a-21', 'bb-a-22', 'bb-a-23']; // VCC, Trig, Echo, GND

  // Blue PCB Backing Plate
  const pcbGeo = new THREE.BoxGeometry(1.8, 0.85, 0.12);
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 });
  const pcb = new THREE.Mesh(pcbGeo, pcbMat);
  pcb.position.y = 0.55;
  pcb.castShadow = true;
  group.add(pcb);

  // Two Aluminum Cylindrical Transducers (Transmitter "T" & Receiver "R")
  const drumGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.45, 24);
  drumGeo.rotateX(Math.PI / 2);
  const drumMat = new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 0.9, roughness: 0.2 });

  const drumT = new THREE.Mesh(drumGeo, drumMat);
  drumT.position.set(-0.52, 0.55, 0.25);
  drumT.castShadow = true;
  group.add(drumT);

  const drumR = new THREE.Mesh(drumGeo, drumMat);
  drumR.position.set(0.52, 0.55, 0.25);
  drumR.castShadow = true;
  group.add(drumR);

  // Mesh acoustic grills inside drums
  const meshMat = new THREE.MeshBasicMaterial({ color: 0x1f2428 });
  const grillGeo = new THREE.CircleGeometry(0.28, 16);
  const grillT = new THREE.Mesh(grillGeo, meshMat); grillT.position.set(-0.52, 0.55, 0.48); group.add(grillT);
  const grillR = new THREE.Mesh(grillGeo, meshMat); grillR.position.set(0.52, 0.55, 0.48); group.add(grillR);

  let distance = 25; // 25cm

  function setDistance(cm) {
    distance = cm;
  }

  return {
    group,
    id,
    type: 'ultrasonic',
    pinAnchors,
    setDistance,
    get distance() { return distance; },
    userData: { type: 'ultrasonic', id, label: 'HC-SR04 Ultrasonic Sensor' }
  };
}
