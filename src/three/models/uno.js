import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';

/**
 * Ultra-Detailed 3D Model for Arduino Uno R3 with Technical Ink Outlines
 * Matching the signature isometric illustration aesthetic.
 */
export function createArduinoUno() {
  const group = new THREE.Group();
  group.name = 'ArduinoUno';

  const anchors = [];

  const pcbWidth = 6.86;
  const pcbDepth = 5.34;
  const pcbThick = 0.16;

  // 1. Authentic Uno PCB Shape with edge notches & rounded corners
  const pcbShape = new THREE.Shape();
  const w2 = pcbWidth / 2;
  const d2 = pcbDepth / 2;

  pcbShape.moveTo(-w2 + 0.3, -d2);
  pcbShape.lineTo(w2 - 0.25, -d2);
  pcbShape.quadraticCurveTo(w2, -d2, w2, -d2 + 0.25);
  pcbShape.lineTo(w2, d2 - 0.25);
  pcbShape.quadraticCurveTo(w2, d2, w2 - 0.25, d2);
  pcbShape.lineTo(-w2 + 1.2, d2);
  pcbShape.lineTo(-w2 + 1.2, d2 - 0.15);
  pcbShape.lineTo(-w2 + 0.25, d2 - 0.15);
  pcbShape.quadraticCurveTo(-w2, d2 - 0.15, -w2, d2 - 0.4);
  pcbShape.lineTo(-w2, -d2 + 0.3);
  pcbShape.quadraticCurveTo(-w2, -d2, -w2 + 0.3, -d2);

  const holeOffsets = [
    { x: -w2 + 1.4, z: -d2 + 0.25 },
    { x: w2 - 0.6, z: -d2 + 0.7 },
    { x: w2 - 0.6, z: d2 - 0.6 },
    { x: -w2 + 1.5, z: d2 - 0.4 }
  ];

  holeOffsets.forEach(h => {
    const holePath = new THREE.Path();
    holePath.absarc(h.x, -h.z, 0.16, 0, Math.PI * 2, true);
    pcbShape.holes.push(holePath);
  });

  const extrudeSettings = {
    steps: 1,
    depth: pcbThick,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3
  };

  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, extrudeSettings);
  pcbGeo.rotateX(Math.PI / 2);

  // High-Resolution 2048x2048 Canvas Silkscreen
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  // Rich Italian Arduino Slate-Cobalt / Navy Solder Mask (Dilum Sanjaya aesthetic)
  ctx.fillStyle = '#24456c';
  ctx.fillRect(0, 0, 2048, 2048);

  // Subtle copper trace grid
  ctx.strokeStyle = '#1d3a58';
  ctx.lineWidth = 5;
  for (let i = 120; i < 1920; i += 60) {
    ctx.beginPath();
    ctx.moveTo(i, 80);
    ctx.lineTo(i + 160, 1960);
    ctx.stroke();
  }

  // Gold annular pads for mounting holes
  ctx.fillStyle = '#d4af37';
  ctx.strokeStyle = '#997a20';
  ctx.lineWidth = 10;
  const mapCoord = (x, z) => ({
    cx: ((x + w2) / pcbWidth) * 2048,
    cy: ((z + d2) / pcbDepth) * 2048
  });

  holeOffsets.forEach(h => {
    const pt = mapCoord(h.x, h.z);
    ctx.beginPath();
    ctx.arc(pt.cx, pt.cy, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#24456c';
    ctx.beginPath();
    ctx.arc(pt.cx, pt.cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4af37';
  });

  // Silkscreen Graphics (High-Contrast Crisp White & Cream)
  ctx.fillStyle = '#ffffff';

  // Arduino Infinity Logo
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(1030, 940, 60, 0, Math.PI * 2);
  ctx.arc(1150, 940, 60, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('-', 1016, 954);
  ctx.fillText('+', 1136, 954);

  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('ARDUINO', 1240, 955);
  ctx.font = 'bold 58px monospace';
  ctx.fillText('UNO', 1240, 1025);
  ctx.font = 'bold 30px monospace';
  ctx.fillText('MADE IN ITALY', 1240, 1075);
  ctx.fillText('DIGITAL (PWM ~)', 840, 260);
  ctx.fillText('POWER', 540, 1780);
  ctx.fillText('ANALOG IN', 1240, 1780);

  // Pin Labels
  ctx.font = 'bold 34px monospace';
  const topLabels = ['AREF', 'GND', '13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', 'TX>1', 'RX<0'];
  topLabels.forEach((lbl, idx) => {
    ctx.fillText(lbl, 410 + idx * 95, 330);
  });

  const botLabels = ['IOREF', 'RESET', '3.3V', '5V', 'GND', 'GND', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5'];
  botLabels.forEach((lbl, idx) => {
    ctx.fillText(lbl, 460 + idx * 105, 1710);
  });

  ctx.font = 'bold 30px monospace';
  ctx.fillText('L', 910, 520);
  ctx.fillText('TX', 880, 680);
  ctx.fillText('RX', 880, 770);
  ctx.fillText('ON', 1130, 520);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeRect(1020, 1220, 720, 220);
  ctx.beginPath();
  ctx.arc(1020, 1330, 26, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  const pcbTexture = new THREE.CanvasTexture(canvas);
  pcbTexture.anisotropy = 8;

  const topMat = new THREE.MeshStandardMaterial({
    map: pcbTexture,
    roughness: 0.72,
    metalness: 0.04,
    color: 0xffffff
  });

  const sideMat = new THREE.MeshStandardMaterial({
    color: 0x24456c,
    roughness: 0.75,
    metalness: 0.04
  });

  const pcbMesh = new THREE.Mesh(pcbGeo, [topMat, sideMat]);
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  addInkOutline(pcbMesh, 20, 0x142024, 0.9);
  group.add(pcbMesh);

  // 2. USB-B Connector with ink outlines
  const usbGroup = new THREE.Group();
  const usbBodyGeo = new THREE.BoxGeometry(1.6, 1.15, 1.25);
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd8dde4,
    metalness: 0.9,
    roughness: 0.22
  });
  const usbBody = new THREE.Mesh(usbBodyGeo, metalMat);
  usbBody.position.y = 0.58;
  usbBody.castShadow = true;
  addInkOutline(usbBody, 25, 0x222a30, 0.85);
  usbGroup.add(usbBody);

  const usbCavityGeo = new THREE.BoxGeometry(0.2, 0.75, 0.85);
  const darkCavityMat = new THREE.MeshBasicMaterial({ color: 0x181c20 });
  const usbCavity = new THREE.Mesh(usbCavityGeo, darkCavityMat);
  usbCavity.position.set(-0.75, 0.58, 0);
  usbGroup.add(usbCavity);

  const tongueGeo = new THREE.BoxGeometry(0.15, 0.16, 0.55);
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.3 });
  const tongue = new THREE.Mesh(tongueGeo, tongueMat);
  tongue.position.set(-0.72, 0.48, 0);
  usbGroup.add(tongue);

  usbGroup.position.set(-pcbWidth / 2 + 0.68, pcbThick, -pcbDepth / 2 + 1.25);
  group.add(usbGroup);

  // 3. DC Power Barrel Jack with ink outlines
  const jackGroup = new THREE.Group();
  const jackBodyGeo = new THREE.BoxGeometry(1.4, 1.1, 0.92);
  const jackMat = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.65 });
  const jackBody = new THREE.Mesh(jackBodyGeo, jackMat);
  jackBody.position.y = 0.55;
  jackBody.castShadow = true;
  addInkOutline(jackBody, 25, 0x111618, 0.95);
  jackGroup.add(jackBody);

  const barrelHoleGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 24);
  barrelHoleGeo.rotateZ(Math.PI / 2);
  const barrelHole = new THREE.Mesh(barrelHoleGeo, darkCavityMat);
  barrelHole.position.set(-0.65, 0.55, 0);
  jackGroup.add(barrelHole);

  const pinCenterGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.25, 16);
  pinCenterGeo.rotateZ(Math.PI / 2);
  const pinCenter = new THREE.Mesh(pinCenterGeo, metalMat);
  pinCenter.position.set(-0.62, 0.55, 0);
  jackGroup.add(pinCenter);

  jackGroup.position.set(-pcbWidth / 2 + 0.6, pcbThick, pcbDepth / 2 - 1.25);
  group.add(jackGroup);

  // 4. ATmega328P DIP-28 Microcontroller with socket & silver leads
  const chipGroup = new THREE.Group();

  const socketGeo = new THREE.BoxGeometry(3.5, 0.18, 1.05);
  const socketMat = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.8 });
  const socketMesh = new THREE.Mesh(socketGeo, socketMat);
  socketMesh.position.y = 0.09;
  addInkOutline(socketMesh, 25, 0x111518, 0.9);
  chipGroup.add(socketMesh);

  // ATmega328P DIP Package with laser silkscreen
  const chipCanvas = document.createElement('canvas');
  chipCanvas.width = 512;
  chipCanvas.height = 128;
  const chipCtx = chipCanvas.getContext('2d');
  chipCtx.fillStyle = '#1c2126';
  chipCtx.fillRect(0, 0, 512, 128);
  // Pin 1 dot
  chipCtx.fillStyle = '#4b5563';
  chipCtx.beginPath();
  chipCtx.arc(36, 64, 12, 0, Math.PI * 2);
  chipCtx.fill();
  // Silkscreen text
  chipCtx.fillStyle = '#e2e8f0';
  chipCtx.font = 'bold 36px monospace';
  chipCtx.fillText('ATMEGA328P-PU', 70, 76);

  const chipTex = new THREE.CanvasTexture(chipCanvas);
  chipTex.anisotropy = 4;

  const chipBodyGeo = new THREE.BoxGeometry(3.4, 0.32, 0.9);
  const chipTopMat = new THREE.MeshStandardMaterial({
    map: chipTex,
    roughness: 0.7,
    metalness: 0.1
  });
  const chipSideMat = new THREE.MeshStandardMaterial({
    color: 0x181c20,
    roughness: 0.75,
    metalness: 0.1
  });
  const chipMat = chipSideMat;

  const chipMesh = new THREE.Mesh(chipBodyGeo, [
    chipSideMat, chipSideMat, chipTopMat, chipSideMat, chipSideMat, chipSideMat
  ]);
  chipMesh.position.y = 0.28;
  chipMesh.castShadow = true;
  addInkOutline(chipMesh, 25, 0x0d1012, 0.95);
  chipGroup.add(chipMesh);

  const notchGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16);
  const notchMat = new THREE.MeshStandardMaterial({ color: 0x090b0d });
  const notch = new THREE.Mesh(notchGeo, notchMat);
  notch.position.set(-1.6, 0.44, 0);
  chipGroup.add(notch);

  // 28 Metallic Pins
  const chipPinGeo = new THREE.BoxGeometry(0.06, 0.28, 0.12);
  for (let p = 0; p < 14; p++) {
    const px = -1.45 + p * 0.224;
    const legTop = new THREE.Mesh(chipPinGeo, metalMat);
    legTop.position.set(px, 0.18, -0.48);
    chipGroup.add(legTop);
    const legBot = new THREE.Mesh(chipPinGeo, metalMat);
    legBot.position.set(px, 0.18, 0.48);
    chipGroup.add(legBot);
  }

  chipGroup.position.set(0.65, pcbThick, 0.72);
  group.add(chipGroup);

  // 5. ATmega16U2 (QFP-32)
  const ic16u2Geo = new THREE.BoxGeometry(0.7, 0.14, 0.7);
  const ic16u2 = new THREE.Mesh(ic16u2Geo, chipMat);
  ic16u2.position.set(-1.5, pcbThick + 0.07, -0.4);
  ic16u2.castShadow = true;
  addInkOutline(ic16u2, 25, 0x0d1012, 0.9);
  group.add(ic16u2);

  // 6. Crystal Oscillator
  const crystalGeo = new THREE.BoxGeometry(0.95, 0.32, 0.38);
  const crystal = new THREE.Mesh(crystalGeo, metalMat);
  crystal.position.set(-0.85, pcbThick + 0.16, -0.4);
  crystal.castShadow = true;
  addInkOutline(crystal, 25, 0x222a30, 0.85);
  group.add(crystal);

  // 7. SOT-223 Voltage Regulator
  const regGroup = new THREE.Group();
  const regBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.18, 0.38), chipMat);
  regBody.position.y = 0.09;
  addInkOutline(regBody, 25, 0x0d1012, 0.9);
  regGroup.add(regBody);
  const regTab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.25), metalMat);
  regTab.position.set(0, 0.03, -0.25);
  regGroup.add(regTab);
  regGroup.position.set(-1.2, pcbThick, 1.4);
  group.add(regGroup);

  // 8. Capacitors
  function createCapacitor(x, z, r = 0.32, h = 0.75) {
    const capGroup = new THREE.Group();
    const canGeo = new THREE.CylinderGeometry(r, r, h, 24);
    const can = new THREE.Mesh(canGeo, metalMat);
    can.position.y = h / 2;
    can.castShadow = true;
    addInkOutline(can, 35, 0x222a30, 0.8);
    capGroup.add(can);

    const stripeGeo = new THREE.CylinderGeometry(r + 0.005, r + 0.005, h * 0.9, 16, 1, false, -0.4, 0.8);
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0x1f2326 });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.y = h / 2;
    capGroup.add(stripe);

    capGroup.position.set(x, pcbThick, z);
    group.add(capGroup);
  }
  createCapacitor(-0.55, 1.4, 0.32, 0.75);
  createCapacitor(-0.55, 0.5, 0.32, 0.75);

  // 9. Reset Button
  const resetGroup = new THREE.Group();
  const resetBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 0.55), metalMat);
  resetBase.position.y = 0.125;
  addInkOutline(resetBase, 25, 0x222a30, 0.85);
  resetGroup.add(resetBase);
  const resetBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0xd93838, roughness: 0.3 }));
  resetBtn.position.y = 0.28;
  resetGroup.add(resetBtn);
  resetGroup.position.set(-pcbWidth / 2 + 1.15, pcbThick, -pcbDepth / 2 + 2.5);
  group.add(resetGroup);

  // 10. ICSP Headers
  function createICSP(x, z) {
    const icspGroup = new THREE.Group();
    const pinGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.45, 8);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const pin = new THREE.Mesh(pinGeo, goldMat);
        pin.position.set((c - 0.5) * 0.254, 0.22, (r - 1) * 0.254);
        icspGroup.add(pin);
      }
    }
    icspGroup.position.set(x, pcbThick, z);
    group.add(icspGroup);
  }
  createICSP(2.7, 0.7);
  createICSP(-1.8, -1.8);

  // 11. Built-in LEDs
  const smdGeo = new THREE.BoxGeometry(0.18, 0.08, 0.12);

  // L (Pin 13 LED)
  const ledLMat = new THREE.MeshStandardMaterial({
    color: 0x442a08,
    emissive: 0x000000,
    emissiveIntensity: 0,
    roughness: 0.2
  });
  const ledL = new THREE.Mesh(smdGeo, ledLMat);
  ledL.position.set(-0.35, pcbThick + 0.05, -1.05);
  group.add(ledL);

  const ledLLight = new THREE.PointLight(0xffa500, 0, 2.0);
  ledLLight.position.set(-0.35, pcbThick + 0.25, -1.05);
  group.add(ledLLight);

  // ON (Power LED)
  const ledOnMat = new THREE.MeshStandardMaterial({
    color: 0x145214,
    emissive: 0x22ee22,
    emissiveIntensity: 0.85,
    roughness: 0.2
  });
  const ledOn = new THREE.Mesh(smdGeo, ledOnMat);
  ledOn.position.set(0.65, pcbThick + 0.05, -1.05);
  group.add(ledOn);

  // TX & RX LEDs
  const ledTxMat = new THREE.MeshStandardMaterial({ color: 0x332505, emissive: 0x000000, roughness: 0.2 });
  const ledTx = new THREE.Mesh(smdGeo, ledTxMat);
  ledTx.position.set(-0.35, pcbThick + 0.05, -0.65);
  group.add(ledTx);

  const ledRxMat = new THREE.MeshStandardMaterial({ color: 0x332505, emissive: 0x000000, roughness: 0.2 });
  const ledRx = new THREE.Mesh(smdGeo, ledRxMat);
  ledRx.position.set(-0.35, pcbThick + 0.05, -0.45);
  group.add(ledRx);

  // 12. Female Header Blocks with ink outlines
  const headerMat = new THREE.MeshStandardMaterial({
    color: 0x1c2126,
    roughness: 0.7,
    metalness: 0.15
  });

  const socketContactGeo = new THREE.BoxGeometry(0.11, 0.08, 0.11);
  const socketContactMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.25 });

  function createHeaderStrip(pinDefinitions, startX, zPos) {
    const count = pinDefinitions.length;
    const pitch = 0.254;
    const stripWidth = count * pitch;
    const stripGeo = new THREE.BoxGeometry(stripWidth, 0.85, 0.28);
    const stripMesh = new THREE.Mesh(stripGeo, headerMat);
    stripMesh.position.set(startX + stripWidth / 2 - pitch / 2, pcbThick + 0.42, zPos);
    stripMesh.castShadow = true;
    addInkOutline(stripMesh, 25, 0x0f1316, 0.95);
    group.add(stripMesh);

    pinDefinitions.forEach((def, i) => {
      const pinX = startX + i * pitch;
      const contact = new THREE.Mesh(socketContactGeo, socketContactMat);
      contact.position.set(pinX, pcbThick + 0.84, zPos);
      group.add(contact);

      const hitBoxGeo = new THREE.BoxGeometry(0.24, 0.4, 0.24);
      const hitBoxMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitBox = new THREE.Mesh(hitBoxGeo, hitBoxMat);
      hitBox.position.set(pinX, pcbThick + 0.88, zPos);

      const anchor = {
        id: `uno-${def.id.toLowerCase()}`,
        label: def.label,
        type: 'uno',
        pin: def.pin,
        position: new THREE.Vector3(pinX, pcbThick + 0.86, zPos),
        mesh: hitBox
      };
      hitBox.userData = anchor;
      group.add(hitBox);
      anchors.push(anchor);
    });
  }

  const top1Pins = [
    { id: 'aref', label: 'AREF', pin: 'AREF' },
    { id: 'gnd-top', label: 'GND', pin: 'GND' },
    { id: 'd13', label: 'PIN 13', pin: 13 },
    { id: 'd12', label: 'PIN 12', pin: 12 },
    { id: 'd11', label: '~PIN 11', pin: 11 },
    { id: 'd10', label: '~PIN 10', pin: 10 },
    { id: 'd9', label: '~PIN 9', pin: 9 },
    { id: 'd8', label: 'PIN 8', pin: 8 }
  ];
  createHeaderStrip(top1Pins, -1.8, -pcbDepth / 2 + 0.32);

  const top2Pins = [
    { id: 'd7', label: 'PIN 7', pin: 7 },
    { id: 'd6', label: '~PIN 6', pin: 6 },
    { id: 'd5', label: '~PIN 5', pin: 5 },
    { id: 'd4', label: 'PIN 4', pin: 4 },
    { id: 'd3', label: '~PIN 3', pin: 3 },
    { id: 'd2', label: 'PIN 2', pin: 2 },
    { id: 'd1', label: 'TX (1)', pin: 1 },
    { id: 'd0', label: 'RX (0)', pin: 0 }
  ];
  createHeaderStrip(top2Pins, 0.45, -pcbDepth / 2 + 0.32);

  const botPowerPins = [
    { id: 'ioref', label: 'IOREF', pin: 'IOREF' },
    { id: 'reset', label: 'RESET', pin: 'RESET' },
    { id: '3v3', label: '3.3V', pin: '3.3V' },
    { id: '5v', label: '5V', pin: '5V' },
    { id: 'gnd-bot1', label: 'GND', pin: 'GND' },
    { id: 'gnd-bot2', label: 'GND', pin: 'GND' },
    { id: 'vin', label: 'VIN', pin: 'VIN' },
    { id: 'nc', label: 'NC', pin: 'NC' }
  ];
  createHeaderStrip(botPowerPins, -1.8, pcbDepth / 2 - 0.32);

  const botAnalogPins = [
    { id: 'a0', label: 'A0', pin: 'A0' },
    { id: 'a1', label: 'A1', pin: 'A1' },
    { id: 'a2', label: 'A2', pin: 'A2' },
    { id: 'a3', label: 'A3', pin: 'A3' },
    { id: 'a4', label: 'A4', pin: 'A4' },
    { id: 'a5', label: 'A5', pin: 'A5' }
  ];
  createHeaderStrip(botAnalogPins, 0.8, pcbDepth / 2 - 0.32);

  function setLed13State(active) {
    if (active) {
      ledLMat.emissive.setHex(0xffaa22);
      ledLMat.emissiveIntensity = 1.3;
      ledLLight.intensity = 2.0;
      ledTxMat.emissive.setHex(0xffaa22);
      ledTxMat.emissiveIntensity = 0.9;
    } else {
      ledLMat.emissive.setHex(0x000000);
      ledLMat.emissiveIntensity = 0;
      ledLLight.intensity = 0;
      ledTxMat.emissive.setHex(0x000000);
      ledTxMat.emissiveIntensity = 0;
    }
  }

  return {
    group,
    anchors,
    setLed13State
  };
}
