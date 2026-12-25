import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import { getMicroGrainMap } from '../utils/pbr.js';

/**
 * Studio-Grade Jumper Wire Model
 * Features square molded DuPont terminal housings with crimp windows,
 * flexible strain-relief boots, satin silicone PBR insulation with optional
 * subtle dual-tone ribbing, and glowing comet current pulses during simulation.
 */
export function createJumperWire(startPos, endPos, config = {}) {
  const group = new THREE.Group();
  group.name = 'JumperWire';

  const wireColor = config.color || '#f59e0b';
  const wireId = config.id || `wire_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

  // 1. Molded Square DuPont Terminal Boots with Metallic Crimp Window & Flex Collar
  function createBoot(pos) {
    const bootGroup = new THREE.Group();

    const bootMat = new THREE.MeshPhysicalMaterial({
      color: wireColor === '#334155' ? 0x262e39 : 0x1e2630,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.16,
      bumpMap: getMicroGrainMap(4),
      bumpScale: 0.0025
    });

    // Square molded DuPont housing
    const bootGeo = new THREE.BoxGeometry(0.155, 0.40, 0.155);
    const boot = new THREE.Mesh(bootGeo, bootMat);
    boot.position.y = 0.27;
    boot.castShadow = true;
    boot.receiveShadow = true;
    addInkOutline(boot, 25, 0x0e1318, 0.85);
    bootGroup.add(boot);

    // Metallic brass latch window on side of DuPont housing
    const latch = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.12, 0.162),
      new THREE.MeshStandardMaterial({ color: 0xe6be54, metalness: 0.92, roughness: 0.2 })
    );
    latch.position.y = 0.24;
    bootGroup.add(latch);

    // Tapered color-coded strain-relief collar ring at cable exit
    const indGeo = new THREE.CylinderGeometry(0.068, 0.086, 0.08, 16);
    const indMat = new THREE.MeshPhysicalMaterial({
      color: wireColor,
      roughness: 0.3,
      clearcoat: 0.35
    });
    const ind = new THREE.Mesh(indGeo, indMat);
    ind.position.y = 0.49;
    bootGroup.add(ind);

    // Ribbed grip ring
    const ringGeo = new THREE.TorusGeometry(0.072, 0.011, 8, 16);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.58 });
    const r1 = new THREE.Mesh(ringGeo, ringMat);
    r1.position.y = 0.46;
    bootGroup.add(r1);

    // Square nickel-plated male header pin entering socket
    const pinGeo = new THREE.BoxGeometry(0.044, 0.22, 0.044);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.14
    });
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.y = 0.06;
    bootGroup.add(pin);

    bootGroup.position.copy(pos);
    return { bootGroup, bootMat };
  }

  const startBoot = createBoot(startPos);
  const endBoot = createBoot(endPos);
  group.add(startBoot.bootGroup);
  group.add(endBoot.bootGroup);

  // 2. Smooth Catenary Curve
  const dist = startPos.distanceTo(endPos);
  const archHeight = Math.max(0.85, Math.min(2.15, dist * 0.22 + 0.42));

  const p0 = startPos.clone().add(new THREE.Vector3(0, 0.51, 0));
  const p4 = endPos.clone().add(new THREE.Vector3(0, 0.51, 0));

  const mid = new THREE.Vector3()
    .addVectors(p0, p4)
    .multiplyScalar(0.5)
    .add(new THREE.Vector3(0, archHeight, 0));

  const normal = new THREE.Vector3().subVectors(p4, p0).cross(new THREE.Vector3(0, 1, 0)).normalize();
  mid.addScaledVector(normal, 0.15 * Math.sin(dist));

  const p1 = new THREE.Vector3().lerpVectors(p0, mid, 0.5).add(new THREE.Vector3(0, 0.22, 0));
  const p3 = new THREE.Vector3().lerpVectors(p4, mid, 0.5).add(new THREE.Vector3(0, 0.22, 0));

  const organicCurve = new THREE.CatmullRomCurve3([p0, p1, mid, p3, p4]);
  organicCurve.curveType = 'centripetal';
  organicCurve.tension = 0.45;

  // Clean right-angled Manhattan PCB-style routed loom curve
  const loomY = Math.max(p0.y, p4.y) + 0.62 + (Math.abs(dist) % 0.7) * 0.18;
  const elbow1 = new THREE.Vector3(p0.x, loomY, p0.z);
  const elbowMid = new THREE.Vector3(p4.x, loomY, p0.z);
  const elbow2 = new THREE.Vector3(p4.x, loomY, p4.z);
  const tidyCurve = new THREE.CatmullRomCurve3([
    p0.clone(),
    new THREE.Vector3(p0.x, p0.y + 0.25, p0.z),
    elbow1.clone().lerp(elbowMid, 0.08),
    elbowMid.clone().lerp(elbow1, 0.08),
    elbowMid.clone().lerp(elbow2, 0.08),
    elbow2.clone().lerp(elbowMid, 0.08),
    new THREE.Vector3(p4.x, p4.y + 0.25, p4.z),
    p4.clone()
  ]);
  tidyCurve.curveType = 'centripetal';
  tidyCurve.tension = 0.2;

  let isTidyMode = Boolean(config.tidy);
  let curve = isTidyMode ? tidyCurve : organicCurve;

  // Main Cable Mesh (satin silicone insulation with crisp clearcoat & sheen)
  const tubeGeo = new THREE.TubeGeometry(curve, 52, 0.052, 16, false);
  const wireMat = new THREE.MeshPhysicalMaterial({
    color: wireColor,
    roughness: 0.30,
    metalness: 0.03,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
    sheen: 0.4,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0xfff5e4),
    bumpMap: getMicroGrainMap(8),
    bumpScale: 0.0022
  });

  const wireMesh = new THREE.Mesh(tubeGeo, wireMat);
  wireMesh.castShadow = true;
  wireMesh.receiveShadow = true;
  group.add(wireMesh);

  // Subtle technical illustration ink contour around wire
  const outlineGeo = new THREE.TubeGeometry(curve, 52, 0.066, 14, false);
  const outlineMat = new THREE.MeshBasicMaterial({
    color: 0x141d26,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.72
  });
  const outlineMesh = new THREE.Mesh(outlineGeo, outlineMat);
  group.add(outlineMesh);

  // 3. Electric Current Flow Comet Pulses (HDR emissive head + soft trailing halo)
  const pulseCount = 6;
  const pulseGroup = new THREE.Group();
  const pulseGeo = new THREE.SphereGeometry(0.062, 12, 8);
  const pulseMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.4,
    roughness: 0.15,
    transparent: true,
    opacity: 0
  });
  const tailGeo = new THREE.SphereGeometry(0.088, 10, 8);
  const tailMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const pulses = [];
  for (let i = 0; i < pulseCount; i++) {
    const head = new THREE.Mesh(pulseGeo, pulseMat);
    const tail = new THREE.Mesh(tailGeo, tailMat);
    pulseGroup.add(head, tail);
    pulses.push({
      head,
      tail,
      offset: i / pulseCount
    });
  }
  group.add(pulseGroup);

  group.userData = {
    id: wireId,
    type: 'wire',
    from: config.from,
    to: config.to,
    color: wireColor
  };

  let isSelected = false;
  let isCurrentFlowing = false;
  let animTime = 0;
  const _pt = new THREE.Vector3();

  function setHovered(hovered) {
    if (isSelected) return;
    const hex = hovered ? 0x334455 : 0x000000;
    wireMat.emissive.setHex(hex);
    startBoot.bootMat.emissive.setHex(hex);
    endBoot.bootMat.emissive.setHex(hex);
  }

  function setSelected(selected) {
    isSelected = selected;
    if (selected) {
      wireMat.emissive.setHex(0x2dd4bf);
      startBoot.bootMat.emissive.setHex(0x2dd4bf);
      endBoot.bootMat.emissive.setHex(0x2dd4bf);
    } else {
      setHovered(false);
    }
  }

  function setCurrentFlow(active) {
    isCurrentFlowing = active;
    pulseMat.opacity = active ? 0.92 : 0;
    tailMat.opacity = active ? 0.34 : 0;
  }

  function setTidyMode(tidy) {
    const next = Boolean(tidy);
    if (next === isTidyMode) return;
    isTidyMode = next;
    curve = isTidyMode ? tidyCurve : organicCurve;
    const nextTube = new THREE.TubeGeometry(curve, isTidyMode ? 64 : 52, 0.052, 16, false);
    const nextOutline = new THREE.TubeGeometry(curve, isTidyMode ? 64 : 52, 0.066, 14, false);
    wireMesh.geometry.dispose();
    outlineMesh.geometry.dispose();
    wireMesh.geometry = nextTube;
    outlineMesh.geometry = nextOutline;
  }

  function updateAnimation(delta = 0.016) {
    if (!isCurrentFlowing) return;
    animTime += delta * 0.95;
    for (let i = 0; i < pulses.length; i++) {
      const p = pulses[i];
      const t = (p.offset + animTime) % 1.0;
      const fade = Math.sin(t * Math.PI);
      curve.getPointAt(t, _pt);
      p.head.position.copy(_pt);
      p.head.scale.setScalar(0.65 + 0.55 * fade);

      const tTail = (t - 0.028 + 1.0) % 1.0;
      curve.getPointAt(tTail, _pt);
      p.tail.position.copy(_pt);
      p.tail.scale.setScalar(0.65 + 0.65 * fade);
    }
  }

  return {
    group,
    id: wireId,
    mesh: wireMesh,
    get curve() { return curve; },
    setHovered,
    setSelected,
    setCurrentFlow,
    setTidyMode,
    updateAnimation
  };
}
