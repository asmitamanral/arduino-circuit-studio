import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import { getBrushedMetalMaps, getMicroGrainMap } from '../utils/pbr.js';

/**
 * Procedural PBR 3D Model: SIM800L GSM/GPRS Cellular Module
 * Matte crimson PCB, brushed steel SIM800L RF module, coiled brass helical antenna,
 * gold header pins, electrolytic capacitor, and HDR NET status blink LED.
 */
export function createGsmModuleBoard() {
  const group = new THREE.Group();
  group.name = 'SIM800LGSM';

  const anchors = [];
  const pcbWidth = 4.2;
  const pcbDepth = 4.0;
  const pcbThick = 0.16;

  const grain = getMicroGrainMap(5);
  const { bumpMap: brushedBump } = getBrushedMetalMaps();

  // 1. High-res Crimson Silkscreen
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9e2620';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle darker traces
  ctx.strokeStyle = '#7f1d18';
  ctx.lineWidth = 4;
  for (let i = 60; i < 450; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 30);
    ctx.lineTo(i + 40, 480);
    ctx.stroke();
  }

  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('SIM800L', 175, 86);
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('GSM / GPRS · QUAD BAND', 120, 118);

  // Pin labels on bottom edge
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 18px monospace';
  ['NET', 'VCC', 'RST', 'RXD', 'TXD', 'GND'].forEach((lbl, i) => {
    ctx.fillText(lbl, 58 + i * 68, 466);
  });

  const pcbTex = new THREE.CanvasTexture(canvas);
  pcbTex.colorSpace = THREE.SRGBColorSpace;
  pcbTex.anisotropy = 8;

  const topMat = new THREE.MeshPhysicalMaterial({
    map: pcbTex,
    roughness: 0.56,
    metalness: 0.04,
    clearcoat: 0.28,
    bumpMap: grain,
    bumpScale: 0.004
  });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x7a1c17, roughness: 0.72 });

  const pcbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pcbWidth, pcbThick, pcbDepth),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  pcbMesh.position.y = pcbThick / 2;
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  addInkOutline(pcbMesh, 22, 0x2a0f0d, 0.9);
  group.add(pcbMesh);

  // 2. Brushed SIM800L RF Shield Can
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.2,
    bumpMap: brushedBump,
    bumpScale: 0.004
  });

  const canCanvas = document.createElement('canvas');
  canCanvas.width = 512;
  canCanvas.height = 512;
  const cctx = canCanvas.getContext('2d');
  cctx.fillStyle = '#cbd5e1';
  cctx.fillRect(0, 0, 512, 512);
  cctx.fillStyle = '#1e293b';
  cctx.font = 'bold 54px monospace';
  cctx.fillText('SIM800L', 125, 220);
  cctx.font = 'bold 28px monospace';
  cctx.fillText('SIMCom · GSM', 142, 275);
  cctx.font = '22px monospace';
  cctx.fillText('AT COMMAND READY', 136, 325);
  const canTex = new THREE.CanvasTexture(canCanvas);
  canTex.colorSpace = THREE.SRGBColorSpace;

  const canTopMat = new THREE.MeshStandardMaterial({
    map: canTex,
    metalness: 0.84,
    roughness: 0.24,
    bumpMap: brushedBump,
    bumpScale: 0.003
  });
  const rfCan = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.36, 2.0),
    [metalMat, metalMat, canTopMat, metalMat, metalMat, metalMat]
  );
  rfCan.position.set(0.05, pcbThick + 0.18, -0.1);
  rfCan.castShadow = true;
  rfCan.receiveShadow = true;
  addInkOutline(rfCan, 24, 0x1e293b, 0.85);
  group.add(rfCan);

  // 3. Coiled Brass Helical Spring Antenna (procedural TubeGeometry helix!)
  const helixPts = [];
  const turns = 6;
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = 0.2;
    helixPts.push(new THREE.Vector3(-1.45 + Math.cos(angle) * r, pcbThick + 0.12 + t * 1.45, -1.35 + Math.sin(angle) * r));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe3be4a, metalness: 0.92, roughness: 0.18 });
  const antenna = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 80, 0.036, 8, false), brassMat);
  antenna.castShadow = true;
  group.add(antenna);

  // 4. U.FL / IPEX Antenna Pad
  const ipex = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16), brassMat);
  ipex.position.set(-1.45, pcbThick + 0.07, -1.35);
  group.add(ipex);

  // 5. Large Decoupling Capacitor (GSM burst current!)
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.65, 22),
    metalMat
  );
  cap.position.set(1.48, pcbThick + 0.325, -1.32);
  cap.castShadow = true;
  addInkOutline(cap, 30, 0x1e293b, 0.82);
  group.add(cap);

  // 6. Instanced 6-pin Header + Anchors
  const pinGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8);
  const pinInst = new THREE.InstancedMesh(pinGeo, brassMat, 6);
  pinInst.castShadow = true;
  const dummy = new THREE.Object3D();
  const hitGeo = new THREE.BoxGeometry(0.28, 0.4, 0.28);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const pinDefs = [
    { id: 'gsm-net', label: 'NET' },
    { id: 'uno-5v', label: 'VCC (4V)' },
    { id: 'gsm-rst', label: 'RST' },
    { id: 'uno-d13', label: 'RXD' },
    { id: 'uno-d2', label: 'TXD' },
    { id: 'uno-gnd-top', label: 'GND' }
  ];
  pinDefs.forEach((def, i) => {
    const px = -1.45 + i * 0.58;
    const pz = pcbDepth / 2 - 0.35;
    dummy.position.set(px, pcbThick + 0.26, pz);
    dummy.updateMatrix();
    pinInst.setMatrixAt(i, dummy.matrix);

    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(px, pcbThick + 0.45, pz);
    const anchor = {
      id: def.id,
      label: def.label,
      type: 'gsm',
      pin: def.label,
      position: new THREE.Vector3(px, pcbThick + 0.5, pz),
      mesh: hit
    };
    hit.userData = anchor;
    group.add(hit);
    anchors.push(anchor);
  });
  pinInst.instanceMatrix.needsUpdate = true;
  group.add(pinInst);

  // 7. HDR NET Status Blink LED
  const netMat = new THREE.MeshStandardMaterial({ color: 0x064e3b, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.2 });
  const netLed = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.08, 0.14), netMat);
  netLed.position.set(1.45, pcbThick + 0.05, 0.55);
  group.add(netLed);

  const netLight = new THREE.PointLight(0x34d399, 0, 2.8);
  netLight.position.set(1.45, pcbThick + 0.3, 0.55);
  group.add(netLight);

  function setLed13State(active) {
    if (active) {
      netMat.emissive.setHex(0x34d399);
      netMat.emissiveIntensity = 3.2;
      netLight.intensity = 2.6;
    } else {
      netMat.emissive.setHex(0x000000);
      netMat.emissiveIntensity = 0;
      netLight.intensity = 0;
    }
  }

  return { group, anchors, setLed13State };
}
