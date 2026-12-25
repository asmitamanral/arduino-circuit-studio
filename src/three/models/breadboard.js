import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import { getMicroGrainMap, getFabricWeaveNormalMap } from '../utils/pbr.js';

/**
 * Procedural PBR Half-Size Solderless Breadboard with Instanced Tie-Points
 * 420 tie-points rendered via GPU InstancedMesh, molded interlocking dovetail tabs,
 * PBR micro-textured ABS shell with grounded underside skirt, chamfered socket rims,
 * gleaming recessed brass spring contacts, and crisp 2048x1024 silkscreen.
 */
export function createBreadboard(maxAnisotropy = 8) {
  const group = new THREE.Group();
  group.name = 'Breadboard';

  const anchors = [];
  const anchorsMap = new Map();

  const cols = 30; // 1 to 30
  const pitch = 0.254; // Standard 2.54mm pitch
  const totalLength = (cols + 2) * pitch + 0.6;
  const totalWidth = 5.4;
  const boardHeight = 0.88;

  // 1. Molded Plastic Shell with side interlocking dovetail tabs
  const baseShape = new THREE.Shape();
  const l2 = totalLength / 2;
  const w2 = totalWidth / 2;
  const r = 0.22;

  baseShape.moveTo(-l2 + r, -w2);
  baseShape.lineTo(l2 - r, -w2);
  baseShape.quadraticCurveTo(l2, -w2, l2, -w2 + r);

  baseShape.lineTo(l2, -0.4);
  baseShape.lineTo(l2 + 0.18, -0.3);
  baseShape.lineTo(l2 + 0.18, 0.3);
  baseShape.lineTo(l2, 0.4);
  baseShape.lineTo(l2, w2 - r);
  baseShape.quadraticCurveTo(l2, w2, l2 - r, w2);

  baseShape.lineTo(0.4, w2);
  baseShape.lineTo(0.3, w2 + 0.18);
  baseShape.lineTo(-0.3, w2 + 0.18);
  baseShape.lineTo(-0.4, w2);
  baseShape.lineTo(-l2 + r, w2);
  baseShape.quadraticCurveTo(-l2, w2, -l2, w2 - r);

  baseShape.lineTo(-l2, r);
  baseShape.lineTo(-l2, -w2 + r);
  baseShape.quadraticCurveTo(-l2, -w2, -l2 + r, -w2);

  const extrudeSettings = {
    depth: boardHeight,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 5
  };

  const baseGeo = new THREE.ExtrudeGeometry(baseShape, extrudeSettings);
  baseGeo.rotateX(Math.PI / 2);

  const microGrain = getMicroGrainMap(5);
  const absNormal = getFabricWeaveNormalMap(14, 9, maxAnisotropy);

  // PBR ABS plastic shell with realistic satin clearcoat & subtle micro-texture
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8f3e8,
    roughness: 0.46,
    metalness: 0.02,
    clearcoat: 0.24,
    clearcoatRoughness: 0.36,
    bumpMap: microGrain,
    bumpScale: 0.0055
  });

  const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  addInkOutline(baseMesh, 20, 0x1b232a, 0.78);
  group.add(baseMesh);

  // Subtle recessed dark adhesive foam backing pad under breadboard for physical grounding
  const foamGeo = new THREE.BoxGeometry(totalLength - 0.18, 0.06, totalWidth - 0.18);
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0x262421,
    roughness: 0.94,
    metalness: 0.0
  });
  const foamBase = new THREE.Mesh(foamGeo, foamMat);
  foamBase.position.y = -boardHeight + 0.02;
  foamBase.receiveShadow = true;
  group.add(foamBase);

  // Molded side rail divider grooves separating power rails from main terminal strip
  const seamGeo = new THREE.BoxGeometry(totalLength - 0.35, 0.014, 0.05);
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xcfc4b0, roughness: 0.72 });
  [-1.62, 1.62].forEach(z => {
    const seam = new THREE.Mesh(seamGeo, seamMat);
    seam.position.set(0, 0.036, z);
    seam.receiveShadow = true;
    group.add(seam);
  });

  // Canvas Silkscreen for Breadboard Top Face (High-res 2048x1024)
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Subtle warm cream ABS gradient for macro realism
  const bgGrad = ctx.createLinearGradient(0, 0, 2048, 1024);
  bgGrad.addColorStop(0, '#fcf8f0');
  bgGrad.addColorStop(0.5, '#f6efe2');
  bgGrad.addColorStop(1, '#f2e8d8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Faint molded separation channels for power rails
  ctx.fillStyle = 'rgba(130, 114, 92, 0.14)';
  ctx.fillRect(60, 206, 1928, 6);
  ctx.fillRect(60, 812, 1928, 6);

  // Crisp subtle vertical row guide ticks every 5 columns
  const xStart = 200;
  const xStep = (1848 - xStart) / 29;
  ctx.strokeStyle = 'rgba(120, 105, 85, 0.12)';
  ctx.lineWidth = 2;
  for (let c = 1; c <= 30; c++) {
    if (c === 1 || c % 5 === 0) {
      const cx = xStart + (c - 1) * xStep;
      ctx.beginPath();
      ctx.moveTo(cx, 258);
      ctx.lineTo(cx, 510);
      ctx.moveTo(cx, 518);
      ctx.lineTo(cx, 765);
      ctx.stroke();
    }
  }

  // Rich Red (+) and Blue (-) power rail silkscreen lines with crisp white edge glow
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';

  const drawRailLine = (y, color) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(140, y);
    ctx.lineTo(1908, y);
    ctx.stroke();
  };
  drawRailLine(95, '#2563eb');
  drawRailLine(165, '#dc2626');
  drawRailLine(858, '#dc2626');
  drawRailLine(928, '#2563eb');

  ctx.font = 'bold 54px sans-serif';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('+', 68, 184);
  ctx.fillText('+', 1945, 184);
  ctx.fillText('+', 68, 878);
  ctx.fillText('+', 1945, 878);

  ctx.fillStyle = '#2563eb';
  ctx.fillText('−', 68, 114);
  ctx.fillText('−', 1945, 114);
  ctx.fillText('−', 68, 946);
  ctx.fillText('−', 1945, 946);

  ctx.fillStyle = '#3d3124';
  ctx.font = 'bold 34px monospace';
  for (let c = 1; c <= 30; c++) {
    if (c === 1 || c % 5 === 0) {
      const cx = xStart + (c - 1) * xStep;
      const wOff = c >= 10 ? 22 : 12;
      ctx.fillText(String(c), cx - wOff, 245);
      ctx.fillText(String(c), cx - wOff, 800);
    }
  }

  ctx.font = 'bold 32px monospace';
  const lettersUpper = ['a', 'b', 'c', 'd', 'e'];
  const lettersLower = ['f', 'g', 'h', 'i', 'j'];
  lettersUpper.forEach((l, idx) => {
    ctx.fillText(l, 128, 310 + idx * 44);
    ctx.fillText(l, 1892, 310 + idx * 44);
  });
  lettersLower.forEach((l, idx) => {
    ctx.fillText(l, 128, 560 + idx * 44);
    ctx.fillText(l, 1892, 560 + idx * 44);
  });

  // Tiny center trench label
  ctx.fillStyle = 'rgba(130, 116, 98, 0.32)';
  ctx.font = '600 22px monospace';
  ctx.fillText('MB-102 · 400 TIE-POINT', 880, 520);

  const bbTexture = new THREE.CanvasTexture(canvas);
  bbTexture.colorSpace = THREE.SRGBColorSpace;
  bbTexture.anisotropy = maxAnisotropy;

  const topPlateGeo = new THREE.PlaneGeometry(totalLength - 0.18, totalWidth - 0.18);
  topPlateGeo.rotateX(-Math.PI / 2);
  const topPlateMat = new THREE.MeshPhysicalMaterial({
    map: bbTexture,
    normalMap: absNormal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
    bumpMap: microGrain,
    bumpScale: 0.003
  });
  const topPlateMesh = new THREE.Mesh(topPlateGeo, topPlateMat);
  topPlateMesh.position.y = 0.046;
  topPlateMesh.receiveShadow = true;
  group.add(topPlateMesh);

  // Procedural 3D raised power rail accent strips (glossy enamel inlay)
  const railStripGeo = new THREE.BoxGeometry(totalLength - 1.1, 0.012, 0.044);
  const redRailMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2
  });
  const blueRailMat = new THREE.MeshPhysicalMaterial({
    color: 0x2563eb,
    roughness: 0.28,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2
  });
  [-2.32, 1.66].forEach(z => {
    const m = new THREE.Mesh(railStripGeo, z < 0 ? blueRailMat : redRailMat);
    m.position.set(0, 0.052, z);
    m.receiveShadow = true;
    group.add(m);
  });
  [-1.66, 2.32].forEach(z => {
    const m = new THREE.Mesh(railStripGeo, z < 0 ? redRailMat : blueRailMat);
    m.position.set(0, 0.052, z);
    m.receiveShadow = true;
    group.add(m);
  });

  // 2. Center Divider Groove (DIP trench) with dark inner recess floor
  const grooveGeo = new THREE.BoxGeometry(totalLength - 0.45, 0.075, 0.38);
  const grooveMat = new THREE.MeshStandardMaterial({
    color: 0x322d27,
    roughness: 0.82,
    bumpMap: microGrain,
    bumpScale: 0.006
  });
  const groove = new THREE.Mesh(grooveGeo, grooveMat);
  groove.position.set(0, 0.042, 0);
  groove.receiveShadow = true;
  addInkOutline(groove, 30, 0x161c22, 0.82);
  group.add(groove);

  // Subtle recessed inner floor highlight strip inside trench
  const trenchFloor = new THREE.Mesh(
    new THREE.BoxGeometry(totalLength - 0.65, 0.015, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x1f1c18, roughness: 0.9 })
  );
  trenchFloor.position.set(0, 0.082, 0);
  trenchFloor.receiveShadow = true;
  group.add(trenchFloor);

  // 3. Instanced Grid of 420 Tie-Point Holes + Metallic Brass Leaf Spring Contacts
  const totalHoles = cols * 14; // 30 cols * (5 upper + 5 lower + 4 rails)

  // Outer chamfered socket bevel collar (catches warm specular glint!)
  const collarGeo = new THREE.BoxGeometry(0.158, 0.022, 0.158);
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xe8decd,
    roughness: 0.52,
    metalness: 0.02
  });
  const collarInstanced = new THREE.InstancedMesh(collarGeo, collarMat, totalHoles);
  collarInstanced.receiveShadow = true;
  collarInstanced.raycast = () => {};

  const holeRimGeo = new THREE.BoxGeometry(0.118, 0.03, 0.118);
  const holeRimMat = new THREE.MeshStandardMaterial({ color: 0x15191d, roughness: 0.72 });
  const holeRimInstanced = new THREE.InstancedMesh(holeRimGeo, holeRimMat, totalHoles);
  holeRimInstanced.receiveShadow = true;
  holeRimInstanced.raycast = () => {};

  const contactGeo = new THREE.BoxGeometry(0.064, 0.036, 0.064);
  const contactMat = new THREE.MeshPhysicalMaterial({
    color: 0xebc44b, // Bright polished brass leaf spring
    metalness: 0.94,
    roughness: 0.14,
    clearcoat: 0.35
  });
  const contactInstanced = new THREE.InstancedMesh(contactGeo, contactMat, totalHoles);
  contactInstanced.raycast = () => {};

  group.add(collarInstanced);
  group.add(holeRimInstanced);
  group.add(contactInstanced);

  const hitGeo = new THREE.BoxGeometry(0.22, 0.3, 0.22);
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

  let instanceIdx = 0;
  const dummy = new THREE.Object3D();

  function registerHole(id, label, x, z, metadata) {
    const pos = new THREE.Vector3(x, 0.052, z);

    dummy.position.set(x, 0.044, z);
    dummy.updateMatrix();
    collarInstanced.setMatrixAt(instanceIdx, dummy.matrix);

    dummy.position.set(x, 0.050, z);
    dummy.updateMatrix();
    holeRimInstanced.setMatrixAt(instanceIdx, dummy.matrix);

    dummy.position.set(x, 0.048, z);
    dummy.updateMatrix();
    contactInstanced.setMatrixAt(instanceIdx, dummy.matrix);
    instanceIdx++;

    const hitBox = new THREE.Mesh(hitGeo, hitMat);
    hitBox.position.set(x, 0.095, z);

    const anchor = {
      id,
      label,
      type: 'breadboard',
      position: pos.clone().setY(0.08),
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

  collarInstanced.instanceMatrix.needsUpdate = true;
  holeRimInstanced.instanceMatrix.needsUpdate = true;
  contactInstanced.instanceMatrix.needsUpdate = true;
  collarInstanced.computeBoundingSphere();
  holeRimInstanced.computeBoundingSphere();
  contactInstanced.computeBoundingSphere();

  return {
    group,
    anchors,
    anchorsMap
  };
}
