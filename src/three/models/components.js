import * as THREE from 'three';

/**
 * Enhanced 3D Components with Physical Materials & Interactive States
 * Supports dynamic color changes, resistance shifts, button press animations, and knob turning.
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

  // 1. Physical Glass/Epoxy Dome
  const bodyGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 32);
  const ledMat = new THREE.MeshPhysicalMaterial({
    color: currentColor,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.1,
    metalness: 0.05,
    transmission: 0.75,
    ior: 1.52,
    thickness: 0.45,
    transparent: true,
    opacity: 0.94
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, ledMat);
  lensGroup.add(bodyMesh);

  // Hemispherical dome top
  const domeGeo = new THREE.SphereGeometry(0.24, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeMesh = new THREE.Mesh(domeGeo, ledMat);
  domeMesh.position.y = 0.18;
  lensGroup.add(domeMesh);

  // Bottom rim flange with flat cathode edge
  const rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.06, 32);
  const rimMesh = new THREE.Mesh(rimGeo, ledMat);
  rimMesh.position.y = -0.18;
  lensGroup.add(rimMesh);

  // 2. Internal Leadframe: Anvil (wide flag) & Post (small contact)
  const anvilGeo = new THREE.BoxGeometry(0.09, 0.2, 0.03);
  const anvilMat = new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 0.95, roughness: 0.1 });
  const anvil = new THREE.Mesh(anvilGeo, anvilMat);
  anvil.position.set(-0.05, 0.06, 0);
  lensGroup.add(anvil);

  const postGeo = new THREE.BoxGeometry(0.04, 0.15, 0.03);
  const post = new THREE.Mesh(postGeo, anvilMat);
  post.position.set(0.05, 0.04, 0);
  lensGroup.add(post);

  // Tiny bond wire connecting post to anvil semiconductor die
  const wireGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8);
  wireGeo.rotateZ(Math.PI / 4);
  const goldWire = new THREE.Mesh(wireGeo, new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9 }));
  goldWire.position.set(0, 0.14, 0);
  lensGroup.add(goldWire);

  // Emissive Point Light & Halo
  const light = new THREE.PointLight(currentColor, 0, 3.8);
  light.position.set(0, 0.25, 0);
  lensGroup.add(light);

  lensGroup.position.y = 0.96;
  group.add(lensGroup);

  // 3. Tinned Leads
  // Anode leg (long, left)
  const anodeLead = createBentLead(
    new THREE.Vector3(-0.09, 0.78, 0),
    new THREE.Vector3(-0.18, 0.78, 0),
    new THREE.Vector3(-0.18, 0.06, 0)
  );
  group.add(anodeLead);

  // Cathode leg (short with flat notch, right)
  const cathodeLead = createBentLead(
    new THREE.Vector3(0.09, 0.78, 0),
    new THREE.Vector3(0.18, 0.78, 0),
    new THREE.Vector3(0.18, 0.06, 0)
  );
  group.add(cathodeLead);

  // Interactive hit target
  const hitGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.2, 16);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.6;
  group.add(hitMesh);

  let isLit = false;

  function setState(active, brightness = 1.0) {
    isLit = active;
    if (active) {
      ledMat.emissive.setHex(currentColor);
      ledMat.emissiveIntensity = 1.5 * brightness;
      light.intensity = 2.4 * brightness;
    } else {
      ledMat.emissive.setHex(0x000000);
      ledMat.emissiveIntensity = 0;
      light.intensity = 0;
    }
  }

  function setColor(hex) {
    currentColor = hex;
    ledMat.color.setHex(hex);
    light.color.setHex(hex);
    if (isLit) {
      ledMat.emissive.setHex(hex);
    }
  }

  return {
    group,
    id,
    type: 'led',
    pinAnchors,
    hitMesh,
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
  let currentResistance = config.resistance || 220; // 220Ω default
  const pinAnchors = config.pinAnchors || ['bb-d-12', 'bb-d-16'];

  const bodyLength = 0.92;
  const bodyRadius = 0.21;

  // 1. Ceramic Dumbbell Body
  const bodyGeo = new THREE.CylinderGeometry(bodyRadius, bodyRadius, bodyLength, 32);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xedd6ad, // Tan ceramic glaze
    roughness: 0.4,
    metalness: 0.06
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.y = 0.55;
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  // Flared bulbous ends
  const endCapGeo = new THREE.SphereGeometry(bodyRadius * 1.06, 24, 16);
  const endCap1 = new THREE.Mesh(endCapGeo, bodyMat);
  endCap1.position.set(-bodyLength / 2 + 0.05, 0.55, 0);
  endCap1.scale.set(0.6, 1, 1);
  group.add(endCap1);

  const endCap2 = new THREE.Mesh(endCapGeo, bodyMat);
  endCap2.position.set(bodyLength / 2 - 0.05, 0.55, 0);
  endCap2.scale.set(0.6, 1, 1);
  group.add(endCap2);

  // 2. Color Bands Group
  const bandsGroup = new THREE.Group();
  group.add(bandsGroup);

  const COLOR_MAP = {
    0: 0x111111, // Black
    1: 0x6e3b1f, // Brown
    2: 0xcc2222, // Red
    3: 0xee7722, // Orange
    4: 0xeebb22, // Yellow
    5: 0x22aa44, // Green
    6: 0x2266dd, // Blue
    7: 0x8833cc, // Violet
    8: 0x888888, // Gray
    9: 0xffffff, // White
    gold: 0xd4af37 // 5% Tolerance
  };

  function updateBands(resistance) {
    while (bandsGroup.children.length > 0) {
      bandsGroup.remove(bandsGroup.children[0]);
    }

    let b1 = 2, b2 = 2, mult = 1; // 220Ω
    if (resistance === 330) { b1 = 3; b2 = 3; mult = 1; }
    else if (resistance === 1000) { b1 = 1; b2 = 0; mult = 2; }
    else if (resistance === 10000) { b1 = 1; b2 = 0; mult = 3; }

    const bandList = [
      { color: COLOR_MAP[b1], x: -0.26 },
      { color: COLOR_MAP[b2], x: -0.09 },
      { color: COLOR_MAP[mult], x: 0.08 },
      { color: COLOR_MAP.gold, x: 0.28 }
    ];

    bandList.forEach(b => {
      const bandGeo = new THREE.CylinderGeometry(bodyRadius + 0.009, bodyRadius + 0.009, 0.065, 28);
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

  // 3. Tinned Solder Leads
  const lead1 = createBentLead(
    new THREE.Vector3(-bodyLength / 2, 0.55, 0),
    new THREE.Vector3(-0.62, 0.55, 0),
    new THREE.Vector3(-0.62, 0.06, 0)
  );
  group.add(lead1);

  const lead2 = createBentLead(
    new THREE.Vector3(bodyLength / 2, 0.55, 0),
    new THREE.Vector3(0.62, 0.55, 0),
    new THREE.Vector3(0.62, 0.06, 0)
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
 * Tactile Momentary Pushbutton with Brass Rivets & Click Plunger
 */
export function createButtonComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'PushButton';

  const id = config.id || `button_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-22', 'bb-e-24', 'bb-f-22', 'bb-f-24'];

  // Base Housing
  const baseGeo = new THREE.BoxGeometry(0.82, 0.36, 0.82);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x1f2428, roughness: 0.65 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.25;
  baseMesh.castShadow = true;
  group.add(baseMesh);

  // Metal Retention Plate with 4 Corner Rivets
  const plateGeo = new THREE.BoxGeometry(0.84, 0.06, 0.84);
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd0d5dd, metalness: 0.9, roughness: 0.2 });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 0.44;
  group.add(plate);

  // Actuator Plunger (Red Button)
  const actGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.26, 24);
  const actMat = new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.35 });
  const actuator = new THREE.Mesh(actGeo, actMat);
  actuator.position.y = 0.56;
  actuator.castShadow = true;
  group.add(actuator);

  // 4 Gull-wing Pins
  const pinGeo = new THREE.BoxGeometry(0.06, 0.28, 0.08);
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xc8ced6, metalness: 0.9 });
  const p1 = new THREE.Mesh(pinGeo, pinMat); p1.position.set(-0.35, 0.12, -0.42); group.add(p1);
  const p2 = new THREE.Mesh(pinGeo, pinMat); p2.position.set(0.35, 0.12, -0.42); group.add(p2);
  const p3 = new THREE.Mesh(pinGeo, pinMat); p3.position.set(-0.35, 0.12, 0.42); group.add(p3);
  const p4 = new THREE.Mesh(pinGeo, pinMat); p4.position.set(0.35, 0.12, 0.42); group.add(p4);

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
 * 10k Rotary Potentiometer with Knurled Dial & White Indicator Mark
 */
export function createPotentiometerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Potentiometer';

  const id = config.id || `pot_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-i-20', 'bb-i-21', 'bb-i-22'];

  // Blue rectangular body
  const bodyGeo = new THREE.BoxGeometry(0.92, 0.68, 0.92);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1565c0, roughness: 0.45 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.4;
  body.castShadow = true;
  group.add(body);

  // Metal threaded collar & hex nut
  const collarGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.25, 20);
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xb0bec5, metalness: 0.9, roughness: 0.2 });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = 0.82;
  group.add(collar);

  // Fluted Rotary Knob with Pointer Mark
  const knobGroup = new THREE.Group();
  const knobGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.46, 28);
  const knobMat = new THREE.MeshStandardMaterial({ color: 0x1f2327, roughness: 0.55 });
  const knobMesh = new THREE.Mesh(knobGeo, knobMat);
  knobGroup.add(knobMesh);

  // Indicator mark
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
 * Piezo Buzzer with Sound Opening & Tone Ring Animation
 */
export function createBuzzerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Buzzer';

  const id = config.id || `buzzer_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-26', 'bb-h-28'];

  // Cylindrical housing
  const bodyGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.78, 36);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a1e22, roughness: 0.5 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.46;
  body.castShadow = true;
  group.add(body);

  // Top sound horn
  const holeGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24);
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x090b0d });
  const hole = new THREE.Mesh(holeGeo, holeMat);
  hole.position.y = 0.86;
  group.add(hole);

  // Inner brass diaphragm visible inside hole
  const brassGeo = new THREE.CircleGeometry(0.18, 16);
  brassGeo.rotateX(-Math.PI / 2);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3 });
  const brass = new THREE.Mesh(brassGeo, brassMat);
  brass.position.y = 0.84;
  group.add(brass);

  // Tone sound ripple ring
  const ringGeo = new THREE.RingGeometry(0.3, 0.45, 32);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x62c3b5, transparent: true, opacity: 0 });
  const ripple = new THREE.Mesh(ringGeo, ringMat);
  ripple.position.y = 0.92;
  group.add(ripple);

  function pulse() {
    ripple.material.opacity = 0.8;
    ripple.scale.set(1, 1, 1);
    const fade = () => {
      ripple.material.opacity *= 0.9;
      ripple.scale.multiplyScalar(1.04);
      if (ripple.material.opacity > 0.05) {
        requestAnimationFrame(fade);
      } else {
        ripple.material.opacity = 0;
      }
    };
    fade();
  }

  return {
    group,
    id,
    type: 'buzzer',
    pinAnchors,
    pulse,
    userData: { type: 'buzzer', id, label: 'Piezo Buzzer' }
  };
}
