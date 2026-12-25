import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import { getBrushedMetalMaps, getMicroGrainMap } from '../utils/pbr.js';

/**
 * Procedural PBR 3D Model: Raspberry Pi 4B
 * Signature forest-green FR4 PCB, brushed Broadcom SoC, instanced 40-pin gold GPIO header,
 * dual USB3/USB2 + Ethernet cages, micro-HDMI & USB-C ports, and HDR PWR/ACT LEDs.
 */
export function createRaspberryPiBoard() {
  const group = new THREE.Group();
  group.name = 'RaspberryPi4B';

  const anchors = [];
  const pcbWidth = 6.8;
  const pcbDepth = 4.6;
  const pcbThick = 0.16;

  const grain = getMicroGrainMap(5);
  const { bumpMap: brushedBump } = getBrushedMetalMaps();

  // 1. High-res Canvas Silkscreen
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1b5e38';
  ctx.fillRect(0, 0, 1024, 680);

  // Subtle green PCB traces
  ctx.strokeStyle = '#257548';
  ctx.lineWidth = 4;
  for (let i = 80; i < 940; i += 52) {
    ctx.beginPath();
    ctx.moveTo(i, 60);
    ctx.lineTo(i + 80, 620);
    ctx.stroke();
  }

  // Gold mounting hole rings
  ctx.fillStyle = '#e5b869';
  [
    [55, 55], [640, 55], [55, 625], [640, 625]
  ].forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b5e38';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e5b869';
  });

  // Silkscreen branding
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('Raspberry Pi 4', 180, 460);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#d1fae5';
  ctx.fillText('MODEL B · 40-PIN GPIO · 1.5 GHz', 180, 496);
  ctx.fillText('GPIO HEADER (BCM)', 160, 165);

  const pcbTex = new THREE.CanvasTexture(canvas);
  pcbTex.colorSpace = THREE.SRGBColorSpace;
  pcbTex.anisotropy = 8;

  const topMat = new THREE.MeshPhysicalMaterial({
    map: pcbTex,
    roughness: 0.54,
    metalness: 0.05,
    clearcoat: 0.3,
    bumpMap: grain,
    bumpScale: 0.004
  });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x134227, roughness: 0.72 });

  const pcbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pcbWidth, pcbThick, pcbDepth),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  pcbMesh.position.y = pcbThick / 2;
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  addInkOutline(pcbMesh, 22, 0x0b2617, 0.9);
  group.add(pcbMesh);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe5ebf2,
    metalness: 0.92,
    roughness: 0.2,
    bumpMap: brushedBump,
    bumpScale: 0.004
  });

  // 2. Ethernet + Dual USB Stack on right edge (mirroring Uno's clear silhouette)
  const ethMesh = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.05, 1.15), metalMat);
  ethMesh.position.set(pcbWidth / 2 - 0.65, pcbThick + 0.52, 1.38);
  ethMesh.castShadow = true;
  addInkOutline(ethMesh, 24, 0x1e293b, 0.85);
  group.add(ethMesh);

  const usb3Mesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 1.05), metalMat);
  usb3Mesh.position.set(pcbWidth / 2 - 0.52, pcbThick + 0.57, 0.02);
  usb3Mesh.castShadow = true;
  addInkOutline(usb3Mesh, 24, 0x1e293b, 0.85);
  group.add(usb3Mesh);

  // Blue USB3 tongue accent
  const usbBlue = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.88, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
  );
  usbBlue.position.set(pcbWidth / 2 + 0.14, pcbThick + 0.57, 0.02);
  group.add(usbBlue);

  const usb2Mesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.15, 1.05), metalMat);
  usb2Mesh.position.set(pcbWidth / 2 - 0.52, pcbThick + 0.57, -1.28);
  usb2Mesh.castShadow = true;
  addInkOutline(usb2Mesh, 24, 0x1e293b, 0.85);
  group.add(usb2Mesh);

  // 3. Broadcom BCM2711 SoC with Brushed Heatspreader
  const soc = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 1.18), metalMat);
  soc.position.set(-0.65, pcbThick + 0.11, -0.05);
  soc.castShadow = true;
  addInkOutline(soc, 24, 0x1e293b, 0.88);
  group.add(soc);

  // 4. LPDDR4 RAM chip
  const ram = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.12, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.65 })
  );
  ram.position.set(0.75, pcbThick + 0.06, -0.05);
  addInkOutline(ram, 24, 0x090b0d, 0.9);
  group.add(ram);

  // 5. USB-C Power + Dual micro-HDMI along bottom edge
  const usbC = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.44), metalMat);
  usbC.position.set(-2.35, pcbThick + 0.12, pcbDepth / 2 - 0.12);
  addInkOutline(usbC, 24, 0x1e293b, 0.85);
  group.add(usbC);

  [-1.35, -0.45].forEach(hx => {
    const hdmi = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.4), metalMat);
    hdmi.position.set(hx, pcbThick + 0.11, pcbDepth / 2 - 0.1);
    addInkOutline(hdmi, 24, 0x1e293b, 0.85);
    group.add(hdmi);
  });

  // 6. Instanced 40-pin Gold GPIO Header (2x20)
  const headerBase = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.22, 0.46),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 })
  );
  headerBase.position.set(-0.95, pcbThick + 0.11, -pcbDepth / 2 + 0.48);
  headerBase.castShadow = true;
  addInkOutline(headerBase, 24, 0x090b0d, 0.9);
  group.add(headerBase);

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3be4a, metalness: 0.92, roughness: 0.18 });
  const pinGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8);
  const gpioInst = new THREE.InstancedMesh(pinGeo, goldMat, 40);
  gpioInst.castShadow = true;
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let c = 0; c < 20; c++) {
    const px = -2.85 + c * 0.2;
    for (let r = 0; r < 2; r++) {
      const pz = -pcbDepth / 2 + 0.37 + r * 0.22;
      dummy.position.set(px, pcbThick + 0.32, pz);
      dummy.updateMatrix();
      gpioInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  gpioInst.instanceMatrix.needsUpdate = true;
  group.add(gpioInst);

  // Register key GPIO anchors
  const hitGeo = new THREE.BoxGeometry(0.24, 0.36, 0.24);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  [
    { id: 'uno-5v', label: '5V PWR', x: -2.65, z: -pcbDepth / 2 + 0.59 },
    { id: 'uno-gnd-top', label: 'GND (PIN 6)', x: -2.45, z: -pcbDepth / 2 + 0.59 },
    { id: 'uno-d13', label: 'GPIO 17', x: -1.85, z: -pcbDepth / 2 + 0.37 },
    { id: 'uno-d2', label: 'GPIO 27', x: -1.65, z: -pcbDepth / 2 + 0.37 },
    { id: 'uno-d9', label: 'GPIO 18 (PWM)', x: -1.85, z: -pcbDepth / 2 + 0.59 },
    { id: 'uno-gnd-bot1', label: 'GND (PIN 14)', x: -1.45, z: -pcbDepth / 2 + 0.37 }
  ].forEach(def => {
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(def.x, pcbThick + 0.52, def.z);
    const anchor = {
      id: def.id,
      label: def.label,
      type: 'rpi',
      pin: def.label,
      position: new THREE.Vector3(def.x, pcbThick + 0.55, def.z),
      mesh: hit
    };
    hit.userData = anchor;
    group.add(hit);
    anchors.push(anchor);
  });

  // 7. HDR PWR (red) & ACT (green) LEDs
  const smdGeo = new THREE.BoxGeometry(0.18, 0.08, 0.12);
  const pwrLed = new THREE.Mesh(
    smdGeo,
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xff3b3b, emissiveIntensity: 2.5, roughness: 0.2 })
  );
  pwrLed.position.set(-3.05, pcbThick + 0.05, 1.05);
  group.add(pwrLed);

  const actMat = new THREE.MeshStandardMaterial({ color: 0x166534, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.2 });
  const actLed = new THREE.Mesh(smdGeo, actMat);
  actLed.position.set(-3.05, pcbThick + 0.05, 0.72);
  group.add(actLed);

  const actLight = new THREE.PointLight(0x4ade80, 0, 2.6);
  actLight.position.set(-3.05, pcbThick + 0.28, 0.72);
  group.add(actLight);

  function setLed13State(active) {
    if (active) {
      actMat.emissive.setHex(0x4ade80);
      actMat.emissiveIntensity = 3.2;
      actLight.intensity = 2.4;
    } else {
      actMat.emissive.setHex(0x000000);
      actMat.emissiveIntensity = 0;
      actLight.intensity = 0;
    }
  }

  return { group, anchors, setLed13State };
}
