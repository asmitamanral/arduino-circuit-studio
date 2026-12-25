import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import { getBrushedMetalMaps, getMicroGrainMap } from '../utils/pbr.js';

/**
 * Procedural PBR 3D Model: ESP32 DevKit V1 (30-pin)
 * Features matte charcoal solder mask, brushed RF shield can, PCB meander Wi-Fi antenna,
 * instanced gold header pins, micro-USB connector, EN/BOOT tactile switches, and HDR LEDs.
 */
export function createEsp32Board() {
  const group = new THREE.Group();
  group.name = 'ESP32DevKit';

  const anchors = [];
  const pcbWidth = 6.2;
  const pcbDepth = 3.2;
  const pcbThick = 0.16;

  const grain = getMicroGrainMap(5);
  const { bumpMap: brushedBump } = getBrushedMetalMaps();

  // 1. High-res Canvas Silkscreen
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1f262e';
  ctx.fillRect(0, 0, 1024, 512);

  // Copper trace highlights
  ctx.strokeStyle = '#2d3744';
  ctx.lineWidth = 3;
  for (let i = 100; i < 920; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 40);
    ctx.lineTo(i + 50, 472);
    ctx.stroke();
  }

  // PCB Meander Wi-Fi Antenna (gold traces on right end)
  ctx.strokeStyle = '#e5b869';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(820, 130);
  for (let s = 0; s < 5; s++) {
    const x = 820 + s * 32;
    ctx.lineTo(x, 380);
    ctx.lineTo(x + 16, 380);
    ctx.lineTo(x + 16, 130);
  }
  ctx.stroke();

  // Silkscreen branding
  ctx.fillStyle = '#fff9ec';
  ctx.font = 'bold 42px monospace';
  ctx.fillText('ESP32', 415, 210);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('DEVKIT V1 · WiFi + BT', 370, 245);
  ctx.fillText('240 MHz DUAL CORE', 385, 275);

  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('EN', 110, 140);
  ctx.fillText('BOOT', 100, 390);
  ctx.fillText('PWR', 250, 140);
  ctx.fillText('IO2', 250, 390);

  const pcbTex = new THREE.CanvasTexture(canvas);
  pcbTex.colorSpace = THREE.SRGBColorSpace;
  pcbTex.anisotropy = 8;

  const topMat = new THREE.MeshPhysicalMaterial({
    map: pcbTex,
    roughness: 0.56,
    metalness: 0.06,
    clearcoat: 0.28,
    bumpMap: grain,
    bumpScale: 0.004
  });
  const sideMat = new THREE.MeshStandardMaterial({ color: 0x161b22, roughness: 0.72 });

  const pcbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(pcbWidth, pcbThick, pcbDepth),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
  );
  pcbMesh.position.y = pcbThick / 2;
  pcbMesh.castShadow = true;
  pcbMesh.receiveShadow = true;
  addInkOutline(pcbMesh, 22, 0x0f1419, 0.9);
  group.add(pcbMesh);

  // 2. Brushed Steel ESP-WROOM-32 RF Shield Can
  const shieldCanvas = document.createElement('canvas');
  shieldCanvas.width = 512;
  shieldCanvas.height = 512;
  const sctx = shieldCanvas.getContext('2d');
  sctx.fillStyle = '#cbd5e1';
  sctx.fillRect(0, 0, 512, 512);
  sctx.fillStyle = '#334155';
  sctx.font = 'bold 46px monospace';
  sctx.fillText('ESP-WROOM-32', 78, 220);
  sctx.font = 'bold 30px monospace';
  sctx.fillText('Wi-Fi · BLE 4.2', 118, 275);
  sctx.font = '24px monospace';
  sctx.fillText('FCC ID: 2AC7Z', 155, 325);
  const shieldTex = new THREE.CanvasTexture(shieldCanvas);
  shieldTex.colorSpace = THREE.SRGBColorSpace;

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.9,
    roughness: 0.22,
    bumpMap: brushedBump,
    bumpScale: 0.004
  });
  const shieldTopMat = new THREE.MeshStandardMaterial({
    map: shieldTex,
    metalness: 0.82,
    roughness: 0.26,
    bumpMap: brushedBump,
    bumpScale: 0.003
  });
  const rfCan = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.42, 2.0),
    [metalMat, metalMat, shieldTopMat, metalMat, metalMat, metalMat]
  );
  rfCan.position.set(0.65, pcbThick + 0.21, 0);
  rfCan.castShadow = true;
  rfCan.receiveShadow = true;
  addInkOutline(rfCan, 24, 0x1e293b, 0.85);
  group.add(rfCan);

  // 3. Micro-USB Connector (left edge)
  const usbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.34, 0.92), metalMat);
  usbMesh.position.set(-pcbWidth / 2 + 0.25, pcbThick + 0.17, 0);
  usbMesh.castShadow = true;
  addInkOutline(usbMesh, 24, 0x1e293b, 0.88);
  group.add(usbMesh);

  // 4. CP2102 USB-UART Bridge & Voltage Regulator
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x181c20, roughness: 0.65 });
  const uart = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), chipMat);
  uart.position.set(-1.35, pcbThick + 0.06, 0);
  addInkOutline(uart, 24, 0x0f1419, 0.9);
  group.add(uart);

  // 5. EN & BOOT Tactile Buttons
  [
    { z: -0.92 },
    { z: 0.92 }
  ].forEach(pos => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.28), metalMat);
    base.position.set(-2.25, pcbThick + 0.08, pos.z);
    addInkOutline(base, 24, 0x1e293b, 0.85);
    group.add(base);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
    );
    cap.position.set(-2.25, pcbThick + 0.2, pos.z);
    group.add(cap);
  });

  // 6. Instanced Dual 15-pin Header Strips (30 gold pins total)
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3be4a, metalness: 0.92, roughness: 0.18 });
  const pinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.52, 8);
  const pinInst = new THREE.InstancedMesh(pinGeo, goldMat, 30);
  pinInst.castShadow = true;

  const stripMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.72 });
  const topStrip = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.24), stripMat);
  topStrip.position.set(0.1, pcbThick + 0.11, -pcbDepth / 2 + 0.22);
  addInkOutline(topStrip, 24, 0x090b0d, 0.9);
  group.add(topStrip);

  const botStrip = topStrip.clone();
  botStrip.position.z = pcbDepth / 2 - 0.22;
  group.add(botStrip);

  const dummy = new THREE.Object3D();
  let pIdx = 0;
  const hitGeo = new THREE.BoxGeometry(0.22, 0.35, 0.22);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const topLabels = ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
  const botLabels = ['D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND', '3V3'];

  const addPinRow = (labels, zPos) => {
    labels.forEach((lbl, i) => {
      const px = -1.9 + i * 0.285;
      dummy.position.set(px, pcbThick + 0.28, zPos);
      dummy.updateMatrix();
      pinInst.setMatrixAt(pIdx++, dummy.matrix);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(px, pcbThick + 0.45, zPos);
      const anchor = {
        id: `uno-${lbl.toLowerCase().replace('d', 'd')}`,
        label: lbl,
        type: 'esp32',
        pin: lbl,
        position: new THREE.Vector3(px, pcbThick + 0.5, zPos),
        mesh: hit
      };
      // Alias common Uno pin IDs for compatibility with shared breadboard hints
      if (lbl === 'D2') anchor.id = 'uno-d2';
      if (lbl === 'D13') anchor.id = 'uno-d13';
      if (lbl === 'GND' && zPos < 0) anchor.id = 'uno-gnd-top';
      if (lbl === 'GND' && zPos > 0) anchor.id = 'uno-gnd-bot1';
      if (lbl === '3V3') anchor.id = 'uno-5v';
      hit.userData = anchor;
      group.add(hit);
      anchors.push(anchor);
    });
  };
  addPinRow(topLabels, -pcbDepth / 2 + 0.22);
  addPinRow(botLabels, pcbDepth / 2 - 0.22);
  pinInst.instanceMatrix.needsUpdate = true;
  group.add(pinInst);

  // 7. HDR Emissive Status LEDs (PWR red + GPIO2 blue)
  const smdGeo = new THREE.BoxGeometry(0.18, 0.08, 0.12);
  const pwrLed = new THREE.Mesh(
    smdGeo,
    new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0xff3b3b, emissiveIntensity: 2.6, roughness: 0.2 })
  );
  pwrLed.position.set(-1.35, pcbThick + 0.05, -0.78);
  group.add(pwrLed);

  const io2Mat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.2 });
  const io2Led = new THREE.Mesh(smdGeo, io2Mat);
  io2Led.position.set(-1.35, pcbThick + 0.05, 0.78);
  group.add(io2Led);

  const io2Light = new THREE.PointLight(0x38bdf8, 0, 2.8);
  io2Light.position.set(-1.35, pcbThick + 0.3, 0.78);
  group.add(io2Light);

  function setLed13State(active) {
    if (active) {
      io2Mat.emissive.setHex(0x38bdf8);
      io2Mat.emissiveIntensity = 3.2;
      io2Light.intensity = 2.6;
    } else {
      io2Mat.emissive.setHex(0x000000);
      io2Mat.emissiveIntensity = 0;
      io2Light.intensity = 0;
    }
  }

  return { group, anchors, setLed13State };
}
