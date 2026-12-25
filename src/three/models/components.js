import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import {
  getBrushedMetalMaps,
  getMicroGrainMap,
  getUltrasonicMeshTexture,
  getLensFlareSpriteTexture
} from '../utils/pbr.js';

/**
 * Studio Macro-Grade 3D Electronic Components
 * High-detail procedural geometry, physical optical materials, internal gears,
 * conformal resistor color bands, knurled potentiometer knobs, cross-hatched
 * acoustic sonar grills, and HDR optical LED lens flares.
 */

function createBentLead(startPoint, midPoint, endPoint, radius = 0.022) {
  const curve = new THREE.CurvePath();
  curve.add(new THREE.LineCurve3(startPoint, midPoint));
  curve.add(new THREE.LineCurve3(midPoint, endPoint));

  const tubeGeo = new THREE.TubeGeometry(curve, 22, radius, 12, false);
  const leadMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce2e8,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 0.25
  });
  const mesh = new THREE.Mesh(tubeGeo, leadMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * 5mm Through-Hole LED with Optical Translucency, Parabolic Reflector Cup & Lens Flare
 */
export function createLedComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'LED';

  let currentColor = config.color || 0xef4444;
  const id = config.id || `led_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-16', 'bb-e-18'];

  const lensGroup = new THREE.Group();

  // 1. Procedurally Lathed 5mm Epoxy Dome with Flanged Collar Lip + Optical PBR
  const ledProfile = [
    new THREE.Vector2(0.0, -0.21),
    new THREE.Vector2(0.278, -0.21),
    new THREE.Vector2(0.278, -0.148),
    new THREE.Vector2(0.242, -0.142),
    new THREE.Vector2(0.242, 0.16),
    new THREE.Vector2(0.232, 0.23),
    new THREE.Vector2(0.194, 0.31),
    new THREE.Vector2(0.125, 0.372),
    new THREE.Vector2(0.0, 0.405)
  ];
  const epoxyGeo = new THREE.LatheGeometry(ledProfile, 36);
  const ledMat = new THREE.MeshPhysicalMaterial({
    color: currentColor,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.04,
    metalness: 0.01,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transmission: 0.86,
    ior: 1.54,
    thickness: 0.62,
    attenuationColor: new THREE.Color(currentColor),
    attenuationDistance: 1.1,
    transparent: true,
    opacity: 0.94,
    depthWrite: false
  });
  const bodyMesh = new THREE.Mesh(epoxyGeo, ledMat);
  bodyMesh.castShadow = true;
  bodyMesh.renderOrder = 3;
  addInkOutline(bodyMesh, 30, 0x1a1a1a, 0.58);
  lensGroup.add(bodyMesh);

  // 2. Internal Leadframe: Parabolic Reflector Cup, Cathode Post, Gold Bond Wire & Glowing Die
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.1 });

  const anvilGeo = new THREE.BoxGeometry(0.10, 0.21, 0.032);
  const anvil = new THREE.Mesh(anvilGeo, metalMat);
  anvil.position.set(-0.055, 0.055, 0);
  lensGroup.add(anvil);

  // Parabolic reflector dish atop anvil
  const cupProfile = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.055, 0.015),
    new THREE.Vector2(0.075, 0.048),
    new THREE.Vector2(0.068, 0.052)
  ];
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupProfile, 16), metalMat);
  cup.position.set(-0.055, 0.15, 0);
  lensGroup.add(cup);

  const postGeo = new THREE.BoxGeometry(0.042, 0.17, 0.032);
  const post = new THREE.Mesh(postGeo, metalMat);
  post.position.set(0.055, 0.04, 0);
  lensGroup.add(post);

  // Micro gold bond wire connecting semiconductor die to cathode post
  const bondCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.055, 0.178, 0),
    new THREE.Vector3(0.0, 0.232, 0.01),
    new THREE.Vector3(0.055, 0.125, 0)
  ]);
  const bondWire = new THREE.Mesh(
    new THREE.TubeGeometry(bondCurve, 12, 0.008, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.96, roughness: 0.14 })
  );
  lensGroup.add(bondWire);

  // Semiconductor crystal die atop the reflector cup (HDR emissive for selective Bloom)
  const dieGeo = new THREE.BoxGeometry(0.056, 0.048, 0.056);
  const dieMat = new THREE.MeshStandardMaterial({
    color: currentColor,
    emissive: 0x000000,
    emissiveIntensity: 0
  });
  const dieMesh = new THREE.Mesh(dieGeo, dieMat);
  dieMesh.position.set(-0.055, 0.17, 0);
  lensGroup.add(dieMesh);

  // Emissive Point Light illuminating breadboard & adjacent jumper boots
  const light = new THREE.PointLight(currentColor, 0, 5.6, 2);
  light.position.set(0, 0.3, 0);
  lensGroup.add(light);

  // Soft Optical Glow Halo sphere
  const haloGeo = new THREE.SphereGeometry(0.54, 24, 16);
  const haloMat = new THREE.MeshBasicMaterial({
    color: currentColor,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 0.14, 0);
  haloMesh.renderOrder = 4;
  lensGroup.add(haloMesh);

  // Crisp optical cross-streak lens flare sprite
  const flareMat = new THREE.SpriteMaterial({
    map: getLensFlareSpriteTexture(),
    color: currentColor,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flareSprite = new THREE.Sprite(flareMat);
  flareSprite.position.set(0, 0.22, 0);
  flareSprite.scale.set(1.45, 1.45, 1.0);
  flareSprite.renderOrder = 5;
  lensGroup.add(flareSprite);

  lensGroup.position.y = 0.96;
  group.add(lensGroup);

  // 3. Tinned Leads (exact 2-hole breadboard pitch = 0.508)
  group.add(createBentLead(
    new THREE.Vector3(-0.09, 0.78, 0),
    new THREE.Vector3(-0.254, 0.78, 0),
    new THREE.Vector3(-0.254, 0.06, 0)
  ));
  group.add(createBentLead(
    new THREE.Vector3(0.09, 0.78, 0),
    new THREE.Vector3(0.254, 0.78, 0),
    new THREE.Vector3(0.254, 0.06, 0)
  ));

  let isLit = false;
  let isBurnedOut = false;

  function setState(active, brightness = 1.0) {
    isLit = active;
    if (isBurnedOut) {
      ledMat.emissive.setHex(0x000000);
      ledMat.emissiveIntensity = 0;
      dieMat.emissive.setHex(0x000000);
      dieMat.emissiveIntensity = 0;
      light.intensity = 0;
      haloMat.opacity = 0;
      flareMat.opacity = 0;
      return;
    }
    if (active) {
      ledMat.emissive.setHex(currentColor);
      ledMat.emissiveIntensity = 0.92 * brightness;
      dieMat.emissive.setHex(currentColor);
      dieMat.emissiveIntensity = 2.1 * brightness;
      light.intensity = 2.2 * brightness;
      haloMat.opacity = 0.11 * brightness;
      flareMat.opacity = 0.20 * brightness;
    } else {
      ledMat.emissive.setHex(0x000000);
      ledMat.emissiveIntensity = 0;
      dieMat.emissive.setHex(0x000000);
      dieMat.emissiveIntensity = 0;
      light.intensity = 0;
      haloMat.opacity = 0;
      flareMat.opacity = 0;
    }
  }

  function setBurnedOut(burned = true) {
    isBurnedOut = Boolean(burned);
    if (isBurnedOut) {
      ledMat.color.setHex(0x1f1916);
      ledMat.attenuationColor.setHex(0x1a1412);
      ledMat.transmission = 0.16;
      ledMat.roughness = 0.55;
      ledMat.clearcoat = 0.15;
      dieMat.color.setHex(0x111111);
      setState(false, 0);
    } else {
      ledMat.color.setHex(currentColor);
      ledMat.attenuationColor.setHex(currentColor);
      ledMat.transmission = 0.86;
      ledMat.roughness = 0.04;
      ledMat.clearcoat = 1.0;
      dieMat.color.setHex(currentColor);
      setState(isLit, 1.0);
    }
    ledMat.needsUpdate = true;
  }

  function setColor(hex) {
    currentColor = hex;
    if (!isBurnedOut) {
      ledMat.color.setHex(hex);
      ledMat.attenuationColor.setHex(hex);
      dieMat.color.setHex(hex);
    }
    light.color.setHex(hex);
    haloMat.color.setHex(hex);
    flareMat.color.setHex(hex);
    if (isLit && !isBurnedOut) {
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
    setBurnedOut,
    get isBurnedOut() { return isBurnedOut; },
    get color() { return currentColor; },
    userData: { type: 'led', id, label: 'LED (5mm Optical)' }
  };
}

/**
 * Axial Dumbbell Resistor with Glazed Ceramic Body & Conformal Contoured Color Bands
 */
export function createResistorComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Resistor';

  const id = config.id || `resistor_${Date.now()}`;
  let currentResistance = config.resistance || 220;
  const pinAnchors = config.pinAnchors || ['bb-d-12', 'bb-d-16'];

  const bodyLength = 0.78;
  const bodyRadius = 0.165;

  const getProfileRadius = (x) => {
    const u = Math.abs(x) / (bodyLength * 0.5);
    if (u <= 0.24) return bodyRadius;
    if (u <= 0.68) return bodyRadius + Math.sin(((u - 0.24) / 0.44) * Math.PI) * 0.028;
    return bodyRadius * Math.max(0.88, 1.0 - (u - 0.68) * 0.35);
  };

  // High-res procedurally Lathed Hourglass / Dumbbell Glazed Ceramic Body
  const resProfile = [new THREE.Vector2(0.0, -bodyLength / 2 - 0.03)];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const y = -bodyLength / 2 - 0.01 + (i / steps) * (bodyLength + 0.02);
    resProfile.push(new THREE.Vector2(getProfileRadius(y), y));
  }
  resProfile.push(new THREE.Vector2(0.0, bodyLength / 2 + 0.03));

  const bodyGeo = new THREE.LatheGeometry(resProfile, 36);
  bodyGeo.rotateZ(Math.PI / 2);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xeed8ab,
    roughness: 0.24,
    metalness: 0.03,
    clearcoat: 0.78,
    clearcoatRoughness: 0.12,
    bumpMap: getMicroGrainMap(2),
    bumpScale: 0.0025
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.position.y = 0.55;
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  addInkOutline(bodyMesh, 26, 0x1f1912, 0.78);
  group.add(bodyMesh);

  // Brass end-cap collars where leads enter ceramic body
  const capGeo = new THREE.CylinderGeometry(0.06, 0.048, 0.08, 16);
  capGeo.rotateZ(Math.PI / 2);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.94, roughness: 0.2 });
  [-bodyLength / 2 - 0.015, bodyLength / 2 + 0.015].forEach(x => {
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(x, 0.55, 0);
    group.add(cap);
  });

  const bandsGroup = new THREE.Group();
  group.add(bandsGroup);

  const COLOR_MAP = {
    0: 0x111111, 1: 0x8b4513, 2: 0xdc2626, 3: 0xf97316, 4: 0xfacc15,
    5: 0x16a34a, 6: 0x2563eb, 7: 0x9333ea, 8: 0x9ca3af, 9: 0xffffff,
    gold: 0xe5b83b
  };

  function updateBands(resistance) {
    while (bandsGroup.children.length > 0) {
      const child = bandsGroup.children[0];
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
      bandsGroup.remove(child);
    }

    let b1 = 2, b2 = 2, mult = 1;
    if (resistance === 330) { b1 = 3; b2 = 3; mult = 1; }
    else if (resistance === 1000) { b1 = 1; b2 = 0; mult = 2; }
    else if (resistance === 10000) { b1 = 1; b2 = 0; mult = 3; }

    const bandList = [
      { color: COLOR_MAP[b1], x: -0.22, w: 0.062 },
      { color: COLOR_MAP[b2], x: -0.07, w: 0.058 },
      { color: COLOR_MAP[mult], x: 0.07, w: 0.058 },
      { color: COLOR_MAP.gold, x: 0.23, w: 0.062, isGold: true }
    ];

    bandList.forEach(b => {
      const rL = getProfileRadius(b.x - b.w * 0.5) + 0.005;
      const rM = getProfileRadius(b.x) + 0.0055;
      const rR = getProfileRadius(b.x + b.w * 0.5) + 0.005;
      const bandProfile = [
        new THREE.Vector2(rL, -b.w * 0.5),
        new THREE.Vector2(rM, 0),
        new THREE.Vector2(rR, b.w * 0.5)
      ];
      const bandGeo = new THREE.LatheGeometry(bandProfile, 32);
      bandGeo.rotateZ(Math.PI / 2);
      const bandMat = new THREE.MeshPhysicalMaterial({
        color: b.color,
        roughness: b.isGold ? 0.18 : 0.24,
        metalness: b.isGold ? 0.92 : 0.04,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14
      });
      const bandMesh = new THREE.Mesh(bandGeo, bandMat);
      bandMesh.position.set(b.x, 0.55, 0);
      bandsGroup.add(bandMesh);
    });
  }
  updateBands(currentResistance);

  group.add(createBentLead(
    new THREE.Vector3(-bodyLength / 2, 0.55, 0),
    new THREE.Vector3(-0.508, 0.55, 0),
    new THREE.Vector3(-0.508, 0.06, 0)
  ));
  group.add(createBentLead(
    new THREE.Vector3(bodyLength / 2, 0.55, 0),
    new THREE.Vector3(0.508, 0.55, 0),
    new THREE.Vector3(0.508, 0.06, 0)
  ));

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
 * Tactile Momentary Pushbutton with Brushed Steel Cover, Corner Rivets & Gull-Wing Legs
 */
export function createButtonComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'PushButton';

  const id = config.id || `button_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-22', 'bb-e-24', 'bb-f-22', 'bb-f-24'];
  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();

  // Molded ABS base housing
  const baseGeo = new THREE.BoxGeometry(0.82, 0.34, 0.82);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1d2228,
    roughness: 0.62,
    bumpMap: getMicroGrainMap(4),
    bumpScale: 0.004
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.25;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  addInkOutline(baseMesh, 25, 0x0f1419, 0.78);
  group.add(baseMesh);

  // Brushed stainless steel top retainer plate
  const plateGeo = new THREE.BoxGeometry(0.85, 0.055, 0.85);
  const plateMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4dae2,
    metalness: 0.94,
    roughness: 0.22,
    normalMap: brushedNormal,
    roughnessMap: brushedRough,
    normalScale: new THREE.Vector2(0.35, 0.35),
    clearcoat: 0.2
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = 0.43;
  plate.castShadow = true;
  plate.receiveShadow = true;
  group.add(plate);

  // 4 black molded corner staking posts on top plate
  const rivetGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.05, 12);
  const rivetMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 });
  [[-0.31, -0.31], [0.31, -0.31], [-0.31, 0.31], [0.31, 0.31]].forEach(([rx, rz]) => {
    const rivet = new THREE.Mesh(rivetGeo, rivetMat);
    rivet.position.set(rx, 0.46, rz);
    group.add(rivet);
  });

  // 4 gull-wing tinned steel legs entering breadboard
  [[-0.254, -0.45], [0.254, -0.45], [-0.254, 0.45], [0.254, 0.45]].forEach(([lx, lz]) => {
    const signZ = Math.sign(lz);
    group.add(createBentLead(
      new THREE.Vector3(lx, 0.20, signZ * 0.38),
      new THREE.Vector3(lx, 0.20, lz),
      new THREE.Vector3(lx, 0.05, lz),
      0.02
    ));
  });

  // Glossy lathed dome red actuator cap
  const actProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.245, 0.0),
    new THREE.Vector2(0.245, 0.22),
    new THREE.Vector2(0.215, 0.265),
    new THREE.Vector2(0.14, 0.285),
    new THREE.Vector2(0.0, 0.29)
  ];
  const actGeo = new THREE.LatheGeometry(actProfile, 28);
  const actMat = new THREE.MeshPhysicalMaterial({
    color: 0xe63946,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12
  });
  const actuator = new THREE.Mesh(actGeo, actMat);
  actuator.position.y = 0.44;
  actuator.castShadow = true;
  addInkOutline(actuator, 28, 0x4a0e12, 0.55);
  group.add(actuator);

  let isPressed = false;
  function press() { isPressed = true; actuator.position.y = 0.35; }
  function release() { isPressed = false; actuator.position.y = 0.44; }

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
 * 10k Rotary Potentiometer with Hex Nut, Threaded Bushing & Knurled Knob
 */
export function createPotentiometerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Potentiometer';

  const id = config.id || `pot_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-i-20', 'bb-i-21', 'bb-i-22'];
  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();

  // Blue trimmer housing
  const bodyGeo = new THREE.BoxGeometry(0.92, 0.66, 0.92);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.32,
    clearcoat: 0.42,
    clearcoatRoughness: 0.2,
    bumpMap: getMicroGrainMap(4),
    bumpScale: 0.003
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.4;
  body.castShadow = true;
  body.receiveShadow = true;
  addInkOutline(body, 26, 0x082f49, 0.65);
  group.add(body);

  // 3 metallic base pins descending into breadboard
  [-0.254, 0, 0.254].forEach(x => {
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.94, roughness: 0.16 })
    );
    pin.position.set(x, 0.09, 0);
    group.add(pin);
  });

  // Brushed aluminum threaded bushing & hex mounting nut + washer
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xc8d2dc,
    metalness: 0.94,
    roughness: 0.2,
    normalMap: brushedNormal,
    roughnessMap: brushedRough
  });
  const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.03, 28), collarMat);
  washer.position.y = 0.745;
  group.add(washer);

  const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.09, 6), collarMat);
  hexNut.position.y = 0.79;
  hexNut.castShadow = true;
  group.add(hexNut);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.26, 24), collarMat);
  collar.position.y = 0.88;
  group.add(collar);

  // Knurled dark matte rotary knob with metallic top cap
  const knobGroup = new THREE.Group();
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    roughness: 0.56,
    metalness: 0.08
  });
  const knobMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.37, 0.44, 32), knobMat);
  knobMesh.castShadow = true;
  knobGroup.add(knobMesh);

  // Subtle vertical knurl ridges around the knob perimeter
  const ridgeGeo = new THREE.BoxGeometry(0.025, 0.36, 0.035);
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x2d333b, roughness: 0.5 });
  const ridgeInst = new THREE.InstancedMesh(ridgeGeo, ridgeMat, 20);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 0.358, -0.02, Math.cos(a) * 0.358);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    ridgeInst.setMatrixAt(i, dummy.matrix);
  }
  ridgeInst.instanceMatrix.needsUpdate = true;
  ridgeInst.computeBoundingSphere();
  knobGroup.add(ridgeInst);

  // Brushed aluminum inset top cap
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.025, 28),
    collarMat
  );
  topCap.position.y = 0.22;
  knobGroup.add(topCap);

  // Crisp bright orange/white pointer line
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.042, 0.038, 0.25),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  indicator.position.set(0, 0.23, 0.14);
  knobGroup.add(indicator);

  knobGroup.position.y = 1.15;
  group.add(knobGroup);

  let value = 0.5;
  function setValue(v) {
    value = Math.max(0, Math.min(1, v));
    knobGroup.rotation.y = (value - 0.5) * Math.PI * 1.5;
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
 * Piezo Buzzer with Chamfered Shell, Inner Brass Diaphragm & Polarity Mark
 */
export function createBuzzerComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'Buzzer';

  const id = config.id || `buzzer_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-26', 'bb-h-28'];

  // Chamfered lathed acoustic body
  const profile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.67, 0.0),
    new THREE.Vector2(0.69, 0.06),
    new THREE.Vector2(0.69, 0.72),
    new THREE.Vector2(0.64, 0.79),
    new THREE.Vector2(0.24, 0.79),
    new THREE.Vector2(0.21, 0.71),
    new THREE.Vector2(0.0, 0.71)
  ];
  const bodyGeo = new THREE.LatheGeometry(profile, 40);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1e24,
    roughness: 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.42,
    bumpMap: getMicroGrainMap(5),
    bumpScale: 0.004
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.08;
  body.castShadow = true;
  body.receiveShadow = true;
  addInkOutline(body, 28, 0x090b0e, 0.75);
  group.add(body);

  // Gleaming recessed brass piezo element inside acoustic port
  const diaphragm = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.02, 24),
    new THREE.MeshStandardMaterial({ color: 0xe6be54, metalness: 0.92, roughness: 0.22 })
  );
  diaphragm.position.y = 0.805;
  group.add(diaphragm);

  // Raised subtle silver "+" polarity embossing
  const plusMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.35 });
  const pH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.036), plusMat);
  pH.position.set(-0.4, 0.875, 0);
  const pV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.015, 0.16), plusMat);
  pV.position.set(-0.4, 0.875, 0);
  group.add(pH, pV);

  // Two metal pins entering breadboard
  [-0.254, 0.254].forEach(x => {
    const pin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10),
      new THREE.MeshStandardMaterial({ color: 0xdce2e8, metalness: 0.94, roughness: 0.18 })
    );
    pin.position.set(x, 0.06, 0);
    group.add(pin);
  });

  return {
    group,
    id,
    type: 'buzzer',
    pinAnchors,
    userData: { type: 'buzzer', id, label: 'Piezo Buzzer' }
  };
}

/**
 * Micro Servo Motor SG90 (9g) with Translucent Shell, Visible Internal Gears & Screw Horn
 */
export function createServoComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'ServoSG90';

  const id = config.id || `servo_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-6', 'bb-h-7', 'bb-h-8'];

  // Visible internal white nylon & brass micro gears inside translucent blue housing
  const gearMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42 });
  const brassGearMat = new THREE.MeshStandardMaterial({ color: 0xe6be54, metalness: 0.9, roughness: 0.22 });
  const g1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), gearMat);
  g1.position.set(-0.18, 1.24, 0);
  const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.14, 16), brassGearMat);
  g2.position.set(0.08, 1.28, 0);
  const g3 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 18), gearMat);
  g3.position.set(0.3, 1.32, 0);
  group.add(g1, g2, g3);

  // Translucent sapphire-azure polycarbonate housing
  const caseMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.88,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.82
  });
  const servoCase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 0.6), caseMat);
  servoCase.position.y = 0.7;
  servoCase.castShadow = true;
  servoCase.receiveShadow = true;
  addInkOutline(servoCase, 28, 0x082f49, 0.58);
  group.add(servoCase);

  // Mounting tabs with steel screw heads
  const tab = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.12, 0.6), caseMat);
  tab.position.y = 0.85;
  tab.castShadow = true;
  group.add(tab);

  const screwMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.18 });
  [-0.73, 0.73].forEach(sx => {
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 12), screwMat);
    screw.position.set(sx, 0.92, 0);
    group.add(screw);
  });

  // Side specification label decal
  const lblCanvas = document.createElement('canvas');
  lblCanvas.width = 256;
  lblCanvas.height = 128;
  const lctx = lblCanvas.getContext('2d');
  lctx.fillStyle = '#0f172a';
  lctx.fillRect(0, 0, 256, 128);
  lctx.fillStyle = '#e0f2fe';
  lctx.font = 'bold 34px sans-serif';
  lctx.fillText('SG90', 22, 54);
  lctx.fillStyle = '#38bdf8';
  lctx.font = '600 18px monospace';
  lctx.fillText('Micro Servo 9g', 22, 86);
  const lblTex = new THREE.CanvasTexture(lblCanvas);
  lblTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.44),
    new THREE.MeshBasicMaterial({ map: lblTex })
  );
  label.position.set(0, 0.48, 0.305);
  group.add(label);

  // Gear box cylindrical boss
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.3, 24), caseMat);
  head.position.set(0.3, 1.5, 0);
  group.add(head);

  // Rotating Horn Group (White tapered nylon arm + center screw)
  const hornGroup = new THREE.Group();
  hornGroup.position.set(0.3, 1.68, 0);
  const hornMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.34, clearcoat: 0.25 });

  hornGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 20), hornMat));

  const armShape = new THREE.Shape();
  armShape.moveTo(0, -0.10);
  armShape.lineTo(0.70, -0.055);
  armShape.quadraticCurveTo(0.76, 0, 0.70, 0.055);
  armShape.lineTo(0, 0.10);
  armShape.closePath();
  const armGeo = new THREE.ExtrudeGeometry(armShape, { depth: 0.065, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
  armGeo.rotateX(Math.PI / 2);
  const arm = new THREE.Mesh(armGeo, hornMat);
  arm.position.set(0, 0.04, 0);
  arm.castShadow = true;
  hornGroup.add(arm);

  const hubScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.11, 14), screwMat);
  hubScrew.position.y = 0.015;
  hornGroup.add(hubScrew);

  group.add(hornGroup);

  let currentAngle = 0;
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
 * HC-SR04 Ultrasonic Distance Sensor with Cross-Hatched Acoustic Mesh & SMD PCB Detail
 */
export function createUltrasonicComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'UltrasonicHCSR04';

  const id = config.id || `sonar_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-a-20', 'bb-a-21', 'bb-a-22', 'bb-a-23'];
  const { normalMap: brushedNormal } = getBrushedMetalMaps();
  const meshTex = getUltrasonicMeshTexture();

  // Blue FR4 PCB Backing Plate with clearcoat solder mask
  const pcbGeo = new THREE.BoxGeometry(1.82, 0.86, 0.11);
  const pcbMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22
  });
  const pcb = new THREE.Mesh(pcbGeo, pcbMat);
  pcb.position.y = 0.56;
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  addInkOutline(pcb, 26, 0x082f49, 0.65);
  group.add(pcb);

  // Silver metallic center crystal oscillator (4.000 MHz)
  const xtal = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.15, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.18 })
  );
  xtal.position.set(0, 0.72, 0.08);
  group.add(xtal);

  // 4 Gold Mounting Header Pins descending into breadboard
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c44d, metalness: 0.95, roughness: 0.16 });
  [-0.381, -0.127, 0.127, 0.381].forEach(px => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.036), goldMat);
    pin.position.set(px, 0.12, 0);
    group.add(pin);
  });

  // Two Brushed Aluminum Cylindrical Transducers (Transmitter "T" & Receiver "R")
  const drumGeo = new THREE.CylinderGeometry(0.325, 0.325, 0.45, 32);
  drumGeo.rotateX(Math.PI / 2);
  const drumMat = new THREE.MeshStandardMaterial({
    color: 0xdce2e8,
    metalness: 0.92,
    roughness: 0.2,
    normalMap: brushedNormal,
    normalScale: new THREE.Vector2(0.35, 0.35)
  });
  const bezelGeo = new THREE.TorusGeometry(0.30, 0.025, 10, 28);
  const grillGeo = new THREE.CircleGeometry(0.285, 28);
  const grillMat = new THREE.MeshStandardMaterial({
    map: meshTex,
    metalness: 0.65,
    roughness: 0.45
  });

  [-0.52, 0.52].forEach(dx => {
    const drum = new THREE.Mesh(drumGeo, drumMat);
    drum.position.set(dx, 0.56, 0.26);
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);

    const bezel = new THREE.Mesh(bezelGeo, drumMat);
    bezel.position.set(dx, 0.56, 0.48);
    group.add(bezel);

    const grill = new THREE.Mesh(grillGeo, grillMat);
    grill.position.set(dx, 0.56, 0.486);
    group.add(grill);
  });

  let distance = 25;
  function setDistance(cm) { distance = cm; }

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

/**
 * 5mm Common-Cathode RGB LED with Clear Optical Dome & 4 Bent Leads (R, -, G, B)
 */
export function createRgbLedComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'RgbLED';

  const id = config.id || `rgb_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-e-14', 'bb-e-15', 'bb-e-16', 'bb-e-17'];

  const lensGroup = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, -0.21),
    new THREE.Vector2(0.30, -0.21),
    new THREE.Vector2(0.30, -0.145),
    new THREE.Vector2(0.265, -0.14),
    new THREE.Vector2(0.265, 0.17),
    new THREE.Vector2(0.245, 0.25),
    new THREE.Vector2(0.20, 0.33),
    new THREE.Vector2(0.125, 0.39),
    new THREE.Vector2(0.0, 0.42)
  ];
  const domeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.04,
    metalness: 0.01,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transmission: 0.88,
    ior: 1.54,
    thickness: 0.65,
    transparent: true,
    opacity: 0.94,
    depthWrite: false
  });
  const dome = new THREE.Mesh(new THREE.LatheGeometry(profile, 36), domeMat);
  dome.castShadow = true;
  dome.renderOrder = 3;
  addInkOutline(dome, 30, 0x1e293b, 0.5);
  lensGroup.add(dome);

  // Triple RGB semiconductor die cores inside dome
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 });
  const rDieMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x000000, emissiveIntensity: 0 });
  const gDieMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x000000, emissiveIntensity: 0 });
  const bDieMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x000000, emissiveIntensity: 0 });

  [[-0.08, rDieMat], [0.0, gDieMat], [0.08, bDieMat]].forEach(([dx, dm]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.028), metalMat);
    post.position.set(dx, 0.05, 0);
    const die = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.048, 0.048), dm);
    die.position.set(dx, 0.18, 0);
    lensGroup.add(post, die);
  });

  const light = new THREE.PointLight(0xffffff, 0, 5.8, 2);
  light.position.set(0, 0.3, 0);
  lensGroup.add(light);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 16), haloMat);
  halo.position.y = 0.16;
  halo.renderOrder = 4;
  lensGroup.add(halo);

  const flareMat = new THREE.SpriteMaterial({
    map: getLensFlareSpriteTexture(),
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const flare = new THREE.Sprite(flareMat);
  flare.position.y = 0.24;
  flare.scale.set(1.5, 1.5, 1);
  flare.renderOrder = 5;
  lensGroup.add(flare);

  lensGroup.position.y = 0.96;
  group.add(lensGroup);

  // 4 fanned tinned leads aligned to 4 consecutive breadboard rows (pitch = 0.254)
  [-0.381, -0.127, 0.127, 0.381].forEach((lx, i) => {
    const startX = (i - 1.5) * 0.095;
    group.add(createBentLead(
      new THREE.Vector3(startX, 0.78, 0),
      new THREE.Vector3(lx, 0.72, 0),
      new THREE.Vector3(lx, 0.05, 0),
      0.018
    ));
  });

  let r = config.r ?? 255;
  let g = config.g ?? 90;
  let b = config.b ?? 180;
  let isLit = false;
  const _mixColor = new THREE.Color();

  function applyColor() {
    _mixColor.setRGB(r / 255, g / 255, b / 255);
    const active = isLit && (r > 0 || g > 0 || b > 0);
    if (active) {
      domeMat.emissive.copy(_mixColor);
      domeMat.emissiveIntensity = 0.88;
      rDieMat.emissive.setRGB(r / 255, 0, 0);
      rDieMat.emissiveIntensity = (r / 255) * 1.9;
      gDieMat.emissive.setRGB(0, g / 255, 0);
      gDieMat.emissiveIntensity = (g / 255) * 1.9;
      bDieMat.emissive.setRGB(0, 0, b / 255);
      bDieMat.emissiveIntensity = (b / 255) * 1.9;
      light.color.copy(_mixColor);
      light.intensity = 2.0;
      haloMat.color.copy(_mixColor);
      haloMat.opacity = 0.11;
      flareMat.color.copy(_mixColor);
      flareMat.opacity = 0.18;
    } else {
      domeMat.emissive.setHex(0x000000);
      domeMat.emissiveIntensity = 0;
      rDieMat.emissiveIntensity = 0;
      gDieMat.emissiveIntensity = 0;
      bDieMat.emissiveIntensity = 0;
      light.intensity = 0;
      haloMat.opacity = 0;
      flareMat.opacity = 0;
    }
  }

  function setRGB(nr, ng, nb) {
    r = Math.max(0, Math.min(255, Math.round(nr)));
    g = Math.max(0, Math.min(255, Math.round(ng)));
    b = Math.max(0, Math.min(255, Math.round(nb)));
    applyColor();
  }

  function setState(active) {
    isLit = Boolean(active);
    applyColor();
  }

  return {
    group,
    id,
    type: 'rgbLed',
    pinAnchors,
    setRGB,
    setState,
    get rgb() { return { r, g, b }; },
    userData: { type: 'rgbLed', id, label: 'RGB LED (Common Cathode)' }
  };
}

/**
 * DHT22 / AM2302 Digital Temperature & Humidity Sensor
 */
export function createDht22Component(config = {}) {
  const group = new THREE.Group();
  group.name = 'DHT22';

  const id = config.id || `dht_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-h-14', 'bb-h-15', 'bb-h-16', 'bb-h-17'];

  // Iconic white louvered housing with crisp perforated grille texture
  const grillCanvas = document.createElement('canvas');
  grillCanvas.width = 256;
  grillCanvas.height = 320;
  const gctx = grillCanvas.getContext('2d');
  gctx.fillStyle = '#f4f5f2';
  gctx.fillRect(0, 0, 256, 320);
  gctx.strokeStyle = '#cbd5e1';
  gctx.lineWidth = 5;
  gctx.strokeRect(8, 8, 240, 304);
  // Perforated square sensor vent grid
  gctx.fillStyle = '#1e293b';
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 5; col++) {
      gctx.fillRect(38 + col * 38, 42 + row * 28, 24, 16);
    }
  }
  gctx.fillStyle = '#475569';
  gctx.font = 'bold 20px monospace';
  gctx.textAlign = 'center';
  gctx.fillText('AM2302 · DHT22', 128, 294);
  const grillTex = new THREE.CanvasTexture(grillCanvas);
  grillTex.colorSpace = THREE.SRGBColorSpace;

  const sideMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f5f2,
    roughness: 0.42,
    clearcoat: 0.2,
    bumpMap: getMicroGrainMap(4),
    bumpScale: 0.003
  });
  const frontMat = new THREE.MeshPhysicalMaterial({
    map: grillTex,
    roughness: 0.45,
    clearcoat: 0.15
  });
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 1.38, 0.56),
    [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
  );
  body.position.y = 0.88;
  body.castShadow = true;
  body.receiveShadow = true;
  addInkOutline(body, 25, 0x334155, 0.55);
  group.add(body);

  // Top mounting flange tab with brass screw hole
  const tab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.16), sideMat);
  tab.position.set(0, 1.66, -0.2);
  tab.castShadow = true;
  group.add(tab);
  const hole = new THREE.Mesh(
    new THREE.TorusGeometry(0.08, 0.025, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.4 })
  );
  hole.position.set(0, 1.66, -0.11);
  group.add(hole);

  // 4 tinned mounting pins (VCC, SDA, NC, GND)
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.16 });
  [-0.381, -0.127, 0.127, 0.381].forEach(px => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.04), pinMat);
    pin.position.set(px, 0.11, 0);
    group.add(pin);
  });

  // Subtle status LED dot on side
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), ledMat);
  led.position.set(0.42, 0.34, 0.29);
  group.add(led);

  let temperature = config.temperature ?? 24.5;
  let humidity = config.humidity ?? 52;

  function setReadings(t, h) {
    temperature = Number(t);
    humidity = Number(h);
  }
  function setActive(active) {
    ledMat.emissiveIntensity = active ? 1.05 : 0;
  }

  return {
    group,
    id,
    type: 'dht22',
    pinAnchors,
    setReadings,
    setActive,
    get temperature() { return temperature; },
    get humidity() { return humidity; },
    userData: { type: 'dht22', id, label: 'DHT22 Temp/Humidity Sensor' }
  };
}

/**
 * 0.96" I2C OLED Display (SSD1306 128x64) with Live Dynamic CanvasTexture Screen
 */
export function createOledComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'OledSSD1306';

  const id = config.id || `oled_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-a-20', 'bb-a-21', 'bb-a-22', 'bb-a-23'];

  // Midnight-blue FR4 carrier PCB
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 1.32, 0.10),
    new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, roughness: 0.3, clearcoat: 0.55 })
  );
  pcb.position.y = 0.84;
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  addInkOutline(pcb, 26, 0x0f172a, 0.65);
  group.add(pcb);

  // Corner gold-plated mounting pads
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c44d, metalness: 0.95, roughness: 0.16 });
  [[-0.75, 1.36], [0.75, 1.36], [-0.75, 0.32], [0.75, 0.32]].forEach(([mx, my]) => {
    const pad = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.022, 8, 16), goldMat);
    pad.position.set(mx, my, 0.055);
    group.add(pad);
  });

  // 4 Gold header pins (GND, VCC, SCL, SDA)
  [-0.381, -0.127, 0.127, 0.381].forEach(px => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.04), goldMat);
    pin.position.set(px, 0.11, 0);
    group.add(pin);
  });

  // Glossy black glass bezel
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.92, 0.06),
    new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.04 })
  );
  glass.position.set(0, 0.82, 0.07);
  group.add(glass);

  // Live yellow/cyan dual-zone SSD1306 pixel canvas
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshBasicMaterial({ map: tex });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 0.72), screenMat);
  screen.position.set(0, 0.82, 0.104);
  group.add(screen);

  let isPowered = true;
  let lastLines = ['ARDENCE I2C 0x3C', 'TEMP: 24.5 C', 'HUM : 52.0 %'];

  function renderDisplay(lines = lastLines, powered = isPowered) {
    lastLines = lines;
    isPowered = powered;
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, 256, 128);
    if (!powered) {
      tex.needsUpdate = true;
      return;
    }
    // Classic yellow top header zone
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(String(lines[0] || 'ARDENCE OLED').slice(0, 20), 10, 24);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.fillRect(8, 32, 240, 2);

    // Classic ice-cyan body zone
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(String(lines[1] || '').slice(0, 15), 10, 72);
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(String(lines[2] || '').slice(0, 17), 10, 108);
    tex.needsUpdate = true;
  }

  renderDisplay(lastLines, true);

  return {
    group,
    id,
    type: 'oled',
    pinAnchors,
    setText: (line0, line1, line2) => renderDisplay([line0, line1, line2], true),
    setPowered: (on) => renderDisplay(lastLines, Boolean(on)),
    userData: { type: 'oled', id, label: '0.96" I2C OLED Display' }
  };
}

/**
 * 5V Single-Channel Relay Module (Songle SRD-05VDC-SL-C cube + green terminal block)
 */
export function createRelayComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'RelayModule';

  const id = config.id || `relay_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-i-12', 'bb-i-13', 'bb-i-14'];

  // Blue PCB carrier base
  const pcb = new THREE.Mesh(
    new THREE.BoxGeometry(1.72, 0.10, 1.05),
    new THREE.MeshPhysicalMaterial({ color: 0x0b4a6f, roughness: 0.32, clearcoat: 0.45 })
  );
  pcb.position.y = 0.22;
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  addInkOutline(pcb, 25, 0x082f49, 0.65);
  group.add(pcb);

  // Iconic sky-blue Songle relay cube housing
  const cubeCanvas = document.createElement('canvas');
  cubeCanvas.width = 256;
  cubeCanvas.height = 160;
  const rctx = cubeCanvas.getContext('2d');
  rctx.fillStyle = '#0284c7';
  rctx.fillRect(0, 0, 256, 160);
  rctx.fillStyle = '#f8fafc';
  rctx.font = 'bold 26px sans-serif';
  rctx.fillText('SONGLE', 18, 44);
  rctx.font = 'bold 18px monospace';
  rctx.fillText('SRD-05VDC-SL-C', 18, 82);
  rctx.font = '15px monospace';
  rctx.fillText('10A 250VAC · 30VDC', 18, 122);
  const cubeTex = new THREE.CanvasTexture(cubeCanvas);
  cubeTex.colorSpace = THREE.SRGBColorSpace;
  const cubeSideMat = new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.26, clearcoat: 0.65 });
  const cubeTopMat = new THREE.MeshPhysicalMaterial({ map: cubeTex, roughness: 0.28, clearcoat: 0.6 });
  const cube = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.78, 0.78),
    [cubeSideMat, cubeSideMat, cubeTopMat, cubeSideMat, cubeSideMat, cubeSideMat]
  );
  cube.position.set(-0.22, 0.66, 0);
  cube.castShadow = true;
  cube.receiveShadow = true;
  addInkOutline(cube, 25, 0x082f49, 0.6);
  group.add(cube);

  // Green 3-way screw terminal block (NO / COM / NC)
  const term = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.46 })
  );
  term.position.set(0.56, 0.48, 0);
  term.castShadow = true;
  group.add(term);

  const screwMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.18 });
  [-0.26, 0, 0.26].forEach(sz => {
    const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14), screwMat);
    scr.position.set(0.56, 0.72, sz);
    group.add(scr);
  });

  // Power (red) & Signal Active (green) SMD indicator LEDs
  const pwrLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.05, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.78 })
  );
  pwrLed.position.set(-0.56, 0.30, 0.42);
  const sigLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0 });
  const sigLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.06), sigLedMat);
  sigLed.position.set(-0.34, 0.30, 0.42);
  group.add(pwrLed, sigLed);

  const relayLight = new THREE.PointLight(0x22c55e, 0, 2.6, 2);
  relayLight.position.set(-0.34, 0.55, 0.45);
  group.add(relayLight);

  // 3 control header pins descending into breadboard (VCC, GND, IN)
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf0c44d, metalness: 0.95, roughness: 0.16 });
  [-0.254, 0, 0.254].forEach(px => {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.04), goldMat);
    pin.position.set(px, 0.10, 0);
    group.add(pin);
  });

  let isClosed = false;
  function setClosed(closed) {
    isClosed = Boolean(closed);
    sigLedMat.emissiveIntensity = isClosed ? 1.35 : 0;
    relayLight.intensity = isClosed ? 1.0 : 0;
  }

  return {
    group,
    id,
    type: 'relay',
    pinAnchors,
    setClosed,
    get isClosed() { return isClosed; },
    userData: { type: 'relay', id, label: '5V Relay Module' }
  };
}

/**
 * LDR Photoresistor (Light-Dependent Resistor) with Cadmium-Sulfide Zigzag Face
 */
export function createLdrComponent(config = {}) {
  const group = new THREE.Group();
  group.name = 'PhotoresistorLDR';

  const id = config.id || `ldr_${Date.now()}`;
  const pinAnchors = config.pinAnchors || ['bb-d-20', 'bb-d-22'];

  // Printed CdS serpentine track face
  const ldrCanvas = document.createElement('canvas');
  ldrCanvas.width = 256;
  ldrCanvas.height = 256;
  const lctx = ldrCanvas.getContext('2d');
  lctx.fillStyle = '#c2410c';
  lctx.fillRect(0, 0, 256, 256);
  lctx.strokeStyle = '#fde68a';
  lctx.lineWidth = 10;
  lctx.lineCap = 'round';
  lctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const y = 52 + i * 30;
    if (i % 2 === 0) {
      lctx.moveTo(46, y); lctx.lineTo(210, y);
    } else {
      lctx.moveTo(210, y); lctx.lineTo(46, y);
    }
    if (i < 5) lctx.lineTo(i % 2 === 0 ? 210 : 46, y + 30);
  }
  lctx.stroke();
  const faceTex = new THREE.CanvasTexture(ldrCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;

  const discSideMat = new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.25, clearcoat: 0.75 });
  const discFaceMat = new THREE.MeshPhysicalMaterial({ map: faceTex, roughness: 0.14, clearcoat: 0.95, emissive: 0xf59e0b, emissiveIntensity: 0 });
  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.12, 28),
    [discSideMat, discFaceMat, discSideMat]
  );
  disc.position.y = 0.72;
  disc.castShadow = true;
  disc.receiveShadow = true;
  addInkOutline(disc, 28, 0x7c2d12, 0.55);
  group.add(disc);

  // Two bent tinned leads (2-hole span = 0.508)
  group.add(createBentLead(
    new THREE.Vector3(-0.14, 0.66, 0),
    new THREE.Vector3(-0.254, 0.66, 0),
    new THREE.Vector3(-0.254, 0.05, 0),
    0.02
  ));
  group.add(createBentLead(
    new THREE.Vector3(0.14, 0.66, 0),
    new THREE.Vector3(0.254, 0.66, 0),
    new THREE.Vector3(0.254, 0.05, 0),
    0.02
  ));

  let lightLevel = config.lightLevel ?? 0.75; // 0 = dark, 1 = bright sun
  function setLightLevel(val) {
    lightLevel = Math.max(0, Math.min(1, Number(val)));
    discFaceMat.emissiveIntensity = lightLevel * 0.16;
  }
  setLightLevel(lightLevel);

  return {
    group,
    id,
    type: 'ldr',
    pinAnchors,
    setLightLevel,
    get lightLevel() { return lightLevel; },
    userData: { type: 'ldr', id, label: 'LDR Photoresistor' }
  };
}
