import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';

/**
 * Ultra-Realistic Procedural 3D Model for Half-Size Solderless Breadboard
 * 400 tie-points, molded interlocking dovetail tabs, metallic recessed leaf contacts,
 * beveled central divider groove, and screen-printed red/blue power rails.
 */
export function createBreadboard() {
  const group = new THREE.Group();
  group.name = 'Breadboard';

  const anchors = [];
  const anchorsMap = new Map();

  const cols = 30; // 1 to 30
  const pitch = 0.254; // Standard 2.54mm pitch
  const totalLength = (cols + 2) * pitch + 0.6;
  const totalWidth = 5.4;
  const boardHeight = 0.88;

  // 1. Molded Plastic Shell with side interlocking tabs
  const baseShape = new THREE.Shape();
  const l2 = totalLength / 2;
  const w2 = totalWidth / 2;
  const r = 0.22;

  // Top edge
  baseShape.moveTo(-l2 + r, -w2);
  baseShape.lineTo(l2 - r, -w2);
  baseShape.quadraticCurveTo(l2, -w2, l2, -w2 + r);

  // Right edge with interlocking male tab
  baseShape.lineTo(l2, -0.4);
  baseShape.lineTo(l2 + 0.18, -0.3);
  baseShape.lineTo(l2 + 0.18, 0.3);
  baseShape.lineTo(l2, 0.4);
  baseShape.lineTo(l2, w2 - r);
  baseShape.quadraticCurveTo(l2, w2, l2 - r, w2);

  // Bottom edge with interlocking female tab
  baseShape.lineTo(0.4, w2);
  baseShape.lineTo(0.3, w2 + 0.18);
  baseShape.lineTo(-0.3, w2 + 0.18);
  baseShape.lineTo(-0.4, w2);
  baseShape.lineTo(-l2 + r, w2);
  baseShape.quadraticCurveTo(-l2, w2, -l2, w2 - r);

  // Left edge
  baseShape.lineTo(-l2, r);
  baseShape.lineTo(-l2, -w2 + r);
  baseShape.quadraticCurveTo(-l2, -w2, -l2 + r, -w2);

  const extrudeSettings = {
    depth: boardHeight,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 4
  };

  const baseGeo = new THREE.ExtrudeGeometry(baseShape, extrudeSettings);
  baseGeo.rotateX(Math.PI / 2); // Lay flat on XZ plane

  // Warm Antique Cream ABS plastic body
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfaf6ee,
    roughness: 0.68,
    metalness: 0.02
  });

  const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  addInkOutline(baseMesh, 20, 0x1b232a, 0.85);
  group.add(baseMesh);

  // Canvas Silkscreen for Breadboard Top Face (High-res 2048x1024)
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Warm buttery antique cream background
  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, 2048, 1024);

  // Rich Red (+) and Blue (-) power rail silkscreen lines
  ctx.lineWidth = 12;

  // Top rails
  ctx.strokeStyle = '#2563eb'; // Blue (-)
  ctx.beginPath();
  ctx.moveTo(140, 95);
  ctx.lineTo(1908, 95);
  ctx.stroke();

  ctx.strokeStyle = '#dc2626'; // Red (+)
  ctx.beginPath();
  ctx.moveTo(140, 165);
  ctx.lineTo(1908, 165);
  ctx.stroke();

  // Bottom rails
  ctx.strokeStyle = '#dc2626'; // Red (+)
  ctx.beginPath();
  ctx.moveTo(140, 858);
  ctx.lineTo(1908, 858);
  ctx.stroke();

  ctx.strokeStyle = '#2563eb'; // Blue (-)
  ctx.beginPath();
  ctx.moveTo(140, 928);
  ctx.lineTo(1908, 928);
  ctx.stroke();

  // Polarity symbols (+ and −)
  ctx.font = 'bold 52px sans-serif';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('+', 70, 182);
  ctx.fillText('+', 1945, 182);
  ctx.fillText('+', 70, 876);
  ctx.fillText('+', 1945, 876);

  ctx.fillStyle = '#2563eb';
  ctx.fillText('−', 70, 112);
  ctx.fillText('−', 1945, 112);
  ctx.fillText('−', 70, 944);
  ctx.fillText('−', 1945, 944);

  // Column numbers (warm bronze charcoal)
  ctx.fillStyle = '#4a3b2c';
  ctx.font = 'bold 34px monospace';
  const xStart = 200;
  const xStep = (1848 - xStart) / 29;
  for (let c = 1; c <= 30; c++) {
    if (c === 1 || c % 5 === 0) {
      const cx = xStart + (c - 1) * xStep;
      ctx.fillText(String(c), cx - 16, 245);
      ctx.fillText(String(c), cx - 16, 800);
    }
  }

  // Row letters (a-e, f-j)
  ctx.font = 'bold 32px monospace';
  const lettersUpper = ['a', 'b', 'c', 'd', 'e'];
  const lettersLower = ['f', 'g', 'h', 'i', 'j'];
  lettersUpper.forEach((l, idx) => {
    ctx.fillText(l, 130, 310 + idx * 44);
    ctx.fillText(l, 1890, 310 + idx * 44);
  });
  lettersLower.forEach((l, idx) => {
    ctx.fillText(l, 130, 560 + idx * 44);
    ctx.fillText(l, 1890, 560 + idx * 44);
  });

  const bbTexture = new THREE.CanvasTexture(canvas);
  bbTexture.anisotropy = 8;

  // Dedicated razor-sharp top surface plate
  const topPlateGeo = new THREE.PlaneGeometry(totalLength - 0.22, totalWidth - 0.22);
  topPlateGeo.rotateX(-Math.PI / 2);
  const topPlateMat = new THREE.MeshStandardMaterial({
    map: bbTexture,
    roughness: 0.72,
    metalness: 0.02
  });
  const topPlateMesh = new THREE.Mesh(topPlateGeo, topPlateMat);
  topPlateMesh.position.y = 0.02;
  topPlateMesh.receiveShadow = true;
  group.add(topPlateMesh);

  // 2. Center Divider Groove (DIP trench)
  const grooveGeo = new THREE.BoxGeometry(totalLength - 0.45, 0.08, 0.36);
  const grooveMat = new THREE.MeshStandardMaterial({ color: 0x3d3934, roughness: 0.9 });
  const groove = new THREE.Mesh(grooveGeo, grooveMat);
  groove.position.set(0, 0.025, 0);
  addInkOutline(groove, 30, 0x1b232a, 0.9);
  group.add(groove);

  // 3. Grid of Holes with Metallic Leaf Spring Contacts inside!
  const holeRimGeo = new THREE.BoxGeometry(0.125, 0.03, 0.125);
  const holeRimMat = new THREE.MeshBasicMaterial({ color: 0x1f2428 });

  // Shiny brass spring contact clip inside each hole
  const contactGeo = new THREE.BoxGeometry(0.065, 0.035, 0.065);
  const contactMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37, // Brass leaf spring
    metalness: 0.88,
    roughness: 0.18
  });

  const hitGeo = new THREE.BoxGeometry(0.2, 0.3, 0.2);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });

  const startX = -((cols - 1) * pitch) / 2;

  const upperRows = [
    { col: 'e', z: -0.45 },
    { col: 'd', z: -0.704 },
    { col: 'c', z: -0.958 },
    { col: 'b', z: -1.212 },
    { col: 'a', z: -1.466 }
  ];

  const lowerRows = [
    { col: 'f', z: 0.45 },
    { col: 'g', z: 0.704 },
    { col: 'h', z: 0.958 },
    { col: 'i', z: 1.212 },
    { col: 'j', z: 1.466 }
  ];

  const topMinusZ = -2.15;
  const topPlusZ = -1.85;
  const botPlusZ = 1.85;
  const botMinusZ = 2.15;

  function registerHole(id, label, x, z, metadata) {
    const pos = new THREE.Vector3(x, 0.026, z);

    // Dark square socket rim
    const rim = new THREE.Mesh(holeRimGeo, holeRimMat);
    rim.position.copy(pos);
    group.add(rim);

    // Inner brass spring contact
    const contact = new THREE.Mesh(contactGeo, contactMat);
    contact.position.set(x, 0.024, z);
    group.add(contact);

    // Hit collider box
    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.set(x, 0.08, z);

    const anchor = {
      id,
      label,
      type: 'breadboard',
      position: pos.clone().setY(0.065),
      mesh: hitBox,
      ...metadata
    };

    hitBox.userData = anchor;
    group.add(hitBox);
    anchors.push(anchor);
    anchorsMap.set(id, anchor);
  }

  for (let c = 1; c <= cols; c++) {
    const x = startX + (c - 1) * pitch;

    upperRows.forEach(({ col, z }) => {
      registerHole(`bb-${col}-${c}`, `${col.toUpperCase()}${c}`, x, z, {
        section: 'upper',
        col,
        row: c,
        netId: `bb_row_${c}_upper`
      });
    });

    lowerRows.forEach(({ col, z }) => {
      registerHole(`bb-${col}-${c}`, `${col.toUpperCase()}${c}`, x, z, {
        section: 'lower',
        col,
        row: c,
        netId: `bb_row_${c}_lower`
      });
    });

    // Top power rails
    registerHole(`bb-top-m-${c}`, `TOP - (${c})`, x, topMinusZ, {
      section: 'rail',
      rail: 'top',
      polarity: 'minus',
      netId: 'bb_top_minus'
    });
    registerHole(`bb-top-p-${c}`, `TOP + (${c})`, x, topPlusZ, {
      section: 'rail',
      rail: 'top',
      polarity: 'plus',
      netId: 'bb_top_plus'
    });

    // Bottom power rails
    registerHole(`bb-bot-p-${c}`, `BOT + (${c})`, x, botPlusZ, {
      section: 'rail',
      rail: 'bot',
      polarity: 'plus',
      netId: 'bb_bot_plus'
    });
    registerHole(`bb-bot-m-${c}`, `BOT - (${c})`, x, botMinusZ, {
      section: 'rail',
      rail: 'bot',
      polarity: 'minus',
      netId: 'bb_bot_minus'
    });
  }

  return {
    group,
    anchors,
    anchorsMap
  };
}
