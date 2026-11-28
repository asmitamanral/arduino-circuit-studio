import * as THREE from 'three';

/**
 * High-Aesthetic Jumper Wire Model inspired by Dilum Sanjaya's design
 * Features authentic two-tone striped ribbon options, molded strain-relief boots,
 * natural catenary curves, and animated electric current flow pulses!
 */
export function createJumperWire(startPos, endPos, config = {}) {
  const group = new THREE.Group();
  group.name = 'JumperWire';

  const wireColor = config.color || '#e4a966';
  const wireId = config.id || `wire_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const hasStripe = config.hasStripe !== undefined ? config.hasStripe : (wireColor !== '#334155');

  // 1. Molded Terminal Boots (with ribbed grip collars & male header pins)
  function createBoot(pos, isStart) {
    const bootGroup = new THREE.Group();

    // Main rectangular/cylindrical sleeve
    const bootGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.44, 16);
    const bootMat = new THREE.MeshStandardMaterial({
      color: wireColor === '#334155' ? 0x222831 : 0x1c242b, // Dark navy/black dupont boot
      roughness: 0.45,
      metalness: 0.1
    });
    const boot = new THREE.Mesh(bootGeo, bootMat);
    boot.position.y = 0.26;
    boot.castShadow = true;
    bootGroup.add(boot);

    // Ribbed grip collars
    const ringGeo = new THREE.TorusGeometry(0.088, 0.012, 8, 16);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
    const r1 = new THREE.Mesh(ringGeo, ringMat); r1.position.y = 0.21; bootGroup.add(r1);
    const r2 = new THREE.Mesh(ringGeo, ringMat); r2.position.y = 0.31; bootGroup.add(r2);

    // Color indicator ring on boot matching wire color
    const indGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.06, 16);
    const indMat = new THREE.MeshStandardMaterial({ color: wireColor, roughness: 0.3 });
    const ind = new THREE.Mesh(indGeo, indMat);
    ind.position.y = 0.38;
    bootGroup.add(ind);

    // Terminal Pin (Square/Round Nickel Header Pin)
    const pinGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.24, 12);
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xd8dde4,
      metalness: 0.95,
      roughness: 0.18
    });
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.y = 0.08;
    bootGroup.add(pin);

    bootGroup.position.copy(pos);
    return { bootGroup, bootMat };
  }

  const startBoot = createBoot(startPos, true);
  const endBoot = createBoot(endPos, false);
  group.add(startBoot.bootGroup);
  group.add(endBoot.bootGroup);

  // 2. Smooth Catenary Curve
  const dist = startPos.distanceTo(endPos);
  const archHeight = Math.max(1.15, Math.min(3.2, dist * 0.38 + 0.5));

  const p0 = startPos.clone().add(new THREE.Vector3(0, 0.45, 0));
  const p4 = endPos.clone().add(new THREE.Vector3(0, 0.45, 0));

  // Compute arch peak with subtle catenary slack
  const mid = new THREE.Vector3()
    .addVectors(p0, p4)
    .multiplyScalar(0.5)
    .add(new THREE.Vector3(0, archHeight, 0));

  // Subtle lateral wobble / organic drape
  const normal = new THREE.Vector3().subVectors(p4, p0).cross(new THREE.Vector3(0, 1, 0)).normalize();
  mid.addScaledVector(normal, 0.15 * Math.sin(dist));

  const p1 = new THREE.Vector3().lerpVectors(p0, mid, 0.5).add(new THREE.Vector3(0, 0.22, 0));
  const p3 = new THREE.Vector3().lerpVectors(p4, mid, 0.5).add(new THREE.Vector3(0, 0.22, 0));

  const curve = new THREE.CatmullRomCurve3([p0, p1, mid, p3, p4]);
  curve.curveType = 'centripetal';
  curve.tension = 0.45;

  // Main Cable Mesh
  const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.048, 14, false);
  const wireMat = new THREE.MeshStandardMaterial({
    color: wireColor,
    roughness: 0.32,
    metalness: 0.12
  });

  const wireMesh = new THREE.Mesh(tubeGeo, wireMat);
  wireMesh.castShadow = true;
  group.add(wireMesh);

  // Optional Two-Tone Dark Stripe along top of cable (as in the Reel!)
  if (hasStripe && wireColor !== '#334155') {
    const stripeGeo = new THREE.TubeGeometry(curve, 48, 0.05, 4, false);
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0x1f2428,
      roughness: 0.5
    });
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.scale.set(1.01, 0.2, 1.01);
    stripeMesh.position.y += 0.012;
    group.add(stripeMesh);
  }

  // 3. Electric Current Flow Pulse Particles (energized when circuit runs!)
  const pulseCount = 7;
  const pulseGroup = new THREE.Group();
  const pulseGeo = new THREE.SphereGeometry(0.055, 12, 8);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x67e8f9, // Glowing cyan electric spark
    transparent: true,
    opacity: 0
  });

  const pulses = [];
  for (let i = 0; i < pulseCount; i++) {
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    pulseGroup.add(pulse);
    pulses.push({
      mesh: pulse,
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

  function setHovered(hovered) {
    if (isSelected) return;
    if (hovered) {
      wireMat.emissive.setHex(0x334455);
      startBoot.bootMat.emissive.setHex(0x334455);
      endBoot.bootMat.emissive.setHex(0x334455);
    } else {
      wireMat.emissive.setHex(0x000000);
      startBoot.bootMat.emissive.setHex(0x000000);
      endBoot.bootMat.emissive.setHex(0x000000);
    }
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
    pulseMat.opacity = active ? 0.85 : 0;
  }

  function updateAnimation(delta = 0.016) {
    if (!isCurrentFlowing) return;
    animTime += delta * 0.9;
    pulses.forEach(p => {
      const t = (p.offset + animTime) % 1.0;
      const pt = curve.getPointAt(t);
      p.mesh.position.copy(pt);
      // Fade near ends
      const fade = Math.sin(t * Math.PI);
      p.mesh.scale.setScalar(0.7 + 0.5 * fade);
    });
  }

  return {
    group,
    id: wireId,
    mesh: wireMesh,
    curve,
    setHovered,
    setSelected,
    setCurrentFlow,
    updateAnimation
  };
}
