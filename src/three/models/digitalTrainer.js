import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';

/**
 * 3D Digital Electronics Trainer Kit (DT-7400)
 * Includes 7 real 74xx DIP-14 Logic Gate ICs:
 *   AND (74LS08), OR (74LS32), NOT (74LS04), NAND (74LS00),
 *   NOR (74LS02), XOR (74LS86), XNOR (74LS266)
 * Plus 8 toggle input switches, 8 glowing status LEDs, banana binding posts (+5V / GND),
 * integrated breadboard strip, and brushed aluminum faceplate.
 */

const IC_LIST = [
  { code: '74LS08', gate: 'AND',  color: 0x38bdf8 },
  { code: '74LS32', gate: 'OR',   color: 0x4ade80 },
  { code: '74LS04', gate: 'NOT',  color: 0xf59e0b },
  { code: '74LS00', gate: 'NAND', color: 0xff2e88 },
  { code: '74LS02', gate: 'NOR',  color: 0xa78bfa },
  { code: '74LS86', gate: 'XOR',  color: 0x2dd4bf },
  { code: '74LS266', gate: 'XNOR', color: 0xf97316 }
];

function createIcTopTexture(code, gate) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, 256, 128);
  // Pin-1 notch semicircle
  ctx.fillStyle = '#0d1014';
  ctx.beginPath();
  ctx.arc(0, 64, 18, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(code, 134, 58);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(gate, 134, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFaceplateTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1d2735';
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle brushed texture lines
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < 640; y += 3) ctx.fillRect(0, y, 1024, 1);

  // Outer brass/teal border
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 988, 604);

  // Title banner
  ctx.fillStyle = '#eef8ff';
  ctx.font = 'bold 32px monospace';
  ctx.fillText('ARDENCE · DIGITAL TRAINER DT-7400', 44, 68);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('AND · OR · NOT · NAND · NOR · XOR · XNOR  |  TTL +5V DC', 44, 100);

  // Labels for LEDs & Switches
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('LOGIC OUTPUT LEDs (L0–L7)', 44, 148);
  ctx.fillText('DATA INPUT SWITCHES (SW0–SW7)', 44, 520);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('+5V DC', 875, 148);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('GND', 892, 240);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDigitalTrainerBoard() {
  const group = new THREE.Group();
  group.name = 'DigitalTrainerDT7400';

  const anchors = {};
  const statusLeds = [];

  // 1. Main Steel Enclosure Base
  const baseGeo = new THREE.BoxGeometry(6.8, 0.55, 4.4);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.55
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.275;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  addInkOutline(baseMesh, 25, 0x0f172a, 0.7);
  group.add(baseMesh);

  // 2. Brushed Faceplate Top Sheet
  const faceMat = new THREE.MeshStandardMaterial({
    map: createFaceplateTexture(),
    roughness: 0.58,
    metalness: 0.25
  });
  const faceMesh = new THREE.Mesh(new THREE.BoxGeometry(6.48, 0.04, 4.08), faceMat);
  faceMesh.position.y = 0.56;
  faceMesh.receiveShadow = true;
  group.add(faceMesh);

  // 3. Central Cream Prototyping Strip
  const bbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.14, 1.85),
    new THREE.MeshStandardMaterial({ color: 0xf4eee1, roughness: 0.78 })
  );
  bbMesh.position.set(-0.25, 0.65, 0.08);
  bbMesh.receiveShadow = true;
  bbMesh.castShadow = true;
  addInkOutline(bbMesh, 26, 0x334155, 0.55);
  group.add(bbMesh);

  // 4. All 7 Real DIP-14 Logic Gate ICs (AND, OR, NOT, NAND, NOR, XOR, XNOR)
  const pinGeo = new THREE.BoxGeometry(0.032, 0.11, 0.055);
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, metalness: 0.9, roughness: 0.2 });

  IC_LIST.forEach((ic, idx) => {
    const icGroup = new THREE.Group();
    const xPos = -2.35 + idx * 0.69;
    icGroup.position.set(xPos, 0.74, 0.08);

    // IC plastic body with top silkscreen
    const bodyMats = [
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ map: createIcTopTexture(ic.code, ic.gate), roughness: 0.45 }),
      new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.55 })
    ];
    const icBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.13, 0.95), bodyMats);
    icBody.castShadow = true;
    icBody.userData.label = `${ic.code} (${ic.gate} Gate)`;
    icGroup.add(icBody);

    // Tiny color-coded accent stripe at bottom edge
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.025, 0.06),
      new THREE.MeshStandardMaterial({ color: ic.color, emissive: ic.color, emissiveIntensity: 0.25 })
    );
    stripe.position.set(0, 0.065, 0.44);
    icGroup.add(stripe);

    // 14 DIP Metallic Legs (7 per side)
    for (let p = 0; p < 7; p++) {
      const zOff = -0.36 + p * 0.12;
      const legL = new THREE.Mesh(pinGeo, pinMat);
      legL.position.set(-0.295, -0.02, zOff);
      const legR = new THREE.Mesh(pinGeo, pinMat);
      legR.position.set(0.295, -0.02, zOff);
      icGroup.add(legL, legR);
    }

    group.add(icGroup);
    anchors[`dt-ic-${ic.gate.toLowerCase()}`] = new THREE.Vector3(xPos, 0.85, 0.08);
  });

  // 5. 8 Glowing HDR Logic Status LEDs (L0–L7)
  const ledGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.18, 16);
  for (let i = 0; i < 8; i++) {
    const x = -2.35 + i * 0.62;
    const isOn = i % 2 === 0;
    const ledMat = new THREE.MeshStandardMaterial({
      color: isOn ? 0x22c55e : 0x334155,
      emissive: isOn ? 0x4ade80 : 0x000000,
      emissiveIntensity: isOn ? 1.8 : 0.0,
      roughness: 0.25
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(x, 0.66, -1.18);
    group.add(led);
    statusLeds.push(ledMat);
  }

  // 6. 8 Toggle Input Switches (SW0–SW7)
  const swBaseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4 });
  const swBatMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.22 });
  for (let i = 0; i < 8; i++) {
    const x = -2.35 + i * 0.62;
    const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.34), swBaseMat);
    swBase.position.set(x, 0.64, 1.48);
    const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.32, 10), swBatMat);
    bat.position.set(x, 0.82, 1.48 + (i % 2 === 0 ? -0.05 : 0.05));
    bat.rotation.x = i % 2 === 0 ? -0.28 : 0.28;
    group.add(swBase, bat);
  }

  // 7. +5V DC (Red) & GND (Black) Banana Binding Posts
  const postRed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.36, 18),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
  );
  postRed.position.set(2.78, 0.74, -0.78);
  const postBlk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, 0.36, 18),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 })
  );
  postBlk.position.set(2.78, 0.74, -0.14);
  const capGold = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.39, 12),
    new THREE.MeshStandardMaterial({ color: 0xe0b960, metalness: 0.9, roughness: 0.2 })
  );
  capGold.position.set(2.78, 0.75, -0.78);
  const capGold2 = capGold.clone();
  capGold2.position.z = -0.14;
  group.add(postRed, postBlk, capGold, capGold2);

  // Clock Pulser Pushbutton (Yellow)
  const clkBtn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, 0.22, 18),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 })
  );
  clkBtn.position.set(2.78, 0.68, 0.92);
  group.add(clkBtn);

  function setLed13State(on) {
    statusLeds.forEach((mat, i) => {
      const lit = on ? i % 2 === 0 : i % 2 === 1;
      mat.emissive.setHex(lit ? 0x4ade80 : 0x000000);
      mat.emissiveIntensity = lit ? 1.85 : 0.0;
    });
  }

  return { group, anchors, setLed13State };
}
