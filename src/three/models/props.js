import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';
import {
  getBrushedMetalMaps,
  getMicroGrainMap,
  getWoodGrainMaps,
  getFabricWeaveNormalMap,
  getCorkTextures,
  getTerracottaTextures,
  getWalnutWoodMap,
  getBraidedCableNormalMap,
  getSolderCoilNormalMap,
  getLatteArtTexture,
  getLensFlareSpriteTexture
} from '../utils/pbr.js';

/**
 * Studio Maker Workbench Environment & Diorama Props
 * 100% procedural geometry, paired normal/roughness PBR maps, and zero external asset files.
 */

export function createThemedMatTexture(theme = 'paper', maxAnisotropy = 8) {
  const matCanvas = document.createElement('canvas');
  matCanvas.width = 1024;
  matCanvas.height = 640;
  const mctx = matCanvas.getContext('2d');

  const drawBottomRuler = (color) => {
    mctx.strokeStyle = color;
    mctx.lineWidth = 1.5;
    for (let x = 44; x <= 980; x += 12) {
      const isMajor = (x - 44) % 60 === 0;
      const isMid = (x - 44) % 24 === 0;
      const h = isMajor ? 14 : isMid ? 9 : 5;
      mctx.beginPath();
      mctx.moveTo(x, 622);
      mctx.lineTo(x, 622 - h);
      mctx.stroke();
    }
  };

  if (theme === 'midnight') {
    mctx.fillStyle = '#071226';
    mctx.fillRect(0, 0, 1024, 640);

    const glow = mctx.createRadialGradient(512, 320, 40, 512, 320, 560);
    glow.addColorStop(0, 'rgba(0, 240, 255, 0.11)');
    glow.addColorStop(0.6, 'rgba(255, 46, 136, 0.06)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    mctx.fillStyle = glow;
    mctx.fillRect(0, 0, 1024, 640);

    mctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
    mctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 24) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 24) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.strokeStyle = 'rgba(0, 240, 255, 0.34)';
    mctx.lineWidth = 1.4;
    for (let x = 0; x <= 1024; x += 96) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 96) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.strokeStyle = '#ff2e88';
    mctx.lineWidth = 3;
    [[24, 24, 1, 1], [1000, 24, -1, 1], [24, 616, 1, -1], [1000, 616, -1, -1]].forEach(([x, y, dx, dy]) => {
      mctx.beginPath(); mctx.moveTo(x, y + dy * 48); mctx.lineTo(x, y); mctx.lineTo(x + dx * 48, y); mctx.stroke();
    });

    mctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
    mctx.lineWidth = 3;
    mctx.strokeRect(8, 8, 1008, 624);

    drawBottomRuler('rgba(0, 240, 255, 0.45)');
    mctx.fillStyle = '#00f0ff';
    mctx.font = 'bold 17px monospace';
    mctx.fillText('CYBERBENCH // 5V DC MATRIX', 44, 594);
    mctx.fillStyle = '#ff77b7';
    mctx.fillText('NET.01 · HDR', 858, 594);
  } else if (theme === 'sage') {
    mctx.fillStyle = '#112a1c';
    mctx.fillRect(0, 0, 1024, 640);

    const glow = mctx.createRadialGradient(512, 320, 30, 512, 320, 540);
    glow.addColorStop(0, 'rgba(74, 222, 128, 0.10)');
    glow.addColorStop(0.65, 'rgba(224, 185, 96, 0.05)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    mctx.fillStyle = glow;
    mctx.fillRect(0, 0, 1024, 640);

    mctx.strokeStyle = 'rgba(110, 231, 183, 0.11)';
    mctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 24) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 24) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.strokeStyle = 'rgba(224, 185, 96, 0.28)';
    mctx.lineWidth = 1.3;
    for (let x = 0; x <= 1024; x += 96) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 96) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.setLineDash([12, 8]);
    mctx.strokeStyle = 'rgba(110, 231, 183, 0.45)';
    mctx.lineWidth = 2.4;
    mctx.strokeRect(24, 24, 976, 592);
    mctx.setLineDash([]);

    mctx.strokeStyle = '#e0b960';
    mctx.lineWidth = 3.2;
    mctx.strokeRect(8, 8, 1008, 624);

    drawBottomRuler('rgba(224, 185, 96, 0.48)');
    mctx.fillStyle = '#86efac';
    mctx.font = 'bold 17px monospace';
    mctx.fillText('EARTH LAB · CLEAN ENERGY BENCH', 44, 594);
    mctx.fillStyle = '#e0b960';
    mctx.fillText('SOLAR 5V DC', 862, 594);
  } else {
    mctx.fillStyle = '#f8f2e6';
    mctx.fillRect(0, 0, 1024, 640);

    mctx.strokeStyle = 'rgba(154, 122, 68, 0.14)';
    mctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 24) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 24) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.strokeStyle = 'rgba(154, 122, 68, 0.30)';
    mctx.lineWidth = 1.25;
    for (let x = 0; x <= 1024; x += 96) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
    for (let y = 0; y <= 640; y += 96) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

    mctx.strokeStyle = 'rgba(92, 31, 36, 0.28)';
    mctx.lineWidth = 2;
    mctx.strokeRect(22, 22, 980, 596);

    mctx.strokeStyle = '#9a7a44';
    mctx.lineWidth = 3.6;
    mctx.strokeRect(6, 6, 1012, 628);

    drawBottomRuler('rgba(154, 122, 68, 0.45)');
    mctx.fillStyle = '#5c1f24';
    mctx.font = 'bold 17px Georgia, serif';
    mctx.fillText('ATELIER NO. 01  ·  5V DC LAB', 44, 594);
    mctx.fillStyle = '#9a7a44';
    mctx.fillText('ARDENCE', 888, 594);
  }

  const tex = new THREE.CanvasTexture(matCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createOakDeskAndMat(maxAnisotropy = 8) {
  const group = new THREE.Group();
  group.name = 'CozyWorkbenchSurface';

  // 1. High-Resolution Artisanal Honey-Oak Tabletop (1024x1024)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 1024;
  woodCanvas.height = 1024;
  const wctx = woodCanvas.getContext('2d');

  wctx.fillStyle = '#c79256';
  wctx.fillRect(0, 0, 1024, 1024);

  const plankTones = ['#cca870', '#ba8347', '#c59256', '#b37c40'];
  for (let p = 0; p < 4; p++) {
    const y0 = p * 256;
    const grad = wctx.createLinearGradient(0, y0, 0, y0 + 256);
    grad.addColorStop(0, plankTones[p]);
    grad.addColorStop(0.5, plankTones[(p + 1) % 4]);
    grad.addColorStop(1, plankTones[p]);
    wctx.fillStyle = grad;
    wctx.fillRect(0, y0, 1024, 256);

    // Subtle dark bevel seam
    wctx.fillStyle = 'rgba(66, 36, 12, 0.52)';
    wctx.fillRect(0, y0, 1024, 4);
    wctx.fillStyle = 'rgba(255, 228, 178, 0.36)';
    wctx.fillRect(0, y0 + 4, 1024, 2);
  }

  // Flowing organic woodgrain growth rings & medullary rays
  for (let i = 0; i < 300; i++) {
    const y = Math.random() * 1024;
    const len = 140 + Math.random() * 720;
    const x = Math.random() * (1024 - len);
    const wave = (Math.random() - 0.5) * 14;

    wctx.strokeStyle = i % 4 === 0
      ? 'rgba(84, 46, 16, 0.24)'
      : i % 2 === 0
        ? 'rgba(128, 77, 32, 0.16)'
        : 'rgba(255, 238, 198, 0.22)';
    wctx.lineWidth = 1 + Math.random() * 2.1;
    wctx.beginPath();
    wctx.moveTo(x, y);
    wctx.bezierCurveTo(
      x + len * 0.33, y + wave,
      x + len * 0.66, y - wave * 0.8,
      x + len, y + wave * 0.3
    );
    wctx.stroke();
  }

  // Organic wood knots
  for (let k = 0; k < 3; k++) {
    const kx = 180 + k * 320 + Math.random() * 60;
    const ky = 160 + k * 260 + Math.random() * 40;
    for (let r = 10; r <= 34; r += 7) {
      wctx.strokeStyle = 'rgba(85, 44, 14, 0.18)';
      wctx.lineWidth = 2;
      wctx.beginPath();
      wctx.ellipse(kx, ky, r * 1.65, r, 0.12, 0, Math.PI * 2);
      wctx.stroke();
    }
  }

  const woodTex = new THREE.CanvasTexture(woodCanvas);
  woodTex.colorSpace = THREE.SRGBColorSpace;
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(5, 5);
  woodTex.anisotropy = maxAnisotropy;

  const { roughnessMap: woodRoughness, normalMap: woodNormal } = getWoodGrainMaps(maxAnisotropy);
  const deskGeo = new THREE.PlaneGeometry(80, 80);
  const deskMat = new THREE.MeshPhysicalMaterial({
    map: woodTex,
    roughnessMap: woodRoughness,
    normalMap: woodNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.68,
    metalness: 0.02,
    clearcoat: 0.18,
    clearcoatRoughness: 0.52
  });
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.08;
  desk.receiveShadow = true;
  group.add(desk);

  // 2. Warm Antique Cream Drafting & Soldering Mat
  const matCanvas = document.createElement('canvas');
  matCanvas.width = 1024;
  matCanvas.height = 640;
  const mctx = matCanvas.getContext('2d');

  const bgGrad = mctx.createRadialGradient(512, 320, 60, 512, 320, 620);
  bgGrad.addColorStop(0, '#fefcf6');
  bgGrad.addColorStop(1, '#f4ecdc');
  mctx.fillStyle = bgGrad;
  mctx.fillRect(0, 0, 1024, 640);

  // 45-degree diamond isometric grid lines
  mctx.strokeStyle = '#e7d7bd';
  mctx.lineWidth = 1.3;
  for (let x = -640; x <= 1664; x += 44) {
    mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x + 640, 640); mctx.stroke();
    mctx.beginPath(); mctx.moveTo(x, 640); mctx.lineTo(x + 640, 0); mctx.stroke();
  }

  // 1cm fine orthogonal drafting grid
  mctx.strokeStyle = 'rgba(208, 184, 150, 0.45)';
  mctx.lineWidth = 0.9;
  for (let x = 0; x <= 1024; x += 22) { mctx.beginPath(); mctx.moveTo(x, 0); mctx.lineTo(x, 640); mctx.stroke(); }
  for (let y = 0; y <= 640; y += 22) { mctx.beginPath(); mctx.moveTo(0, y); mctx.lineTo(1024, y); mctx.stroke(); }

  mctx.fillStyle = 'rgba(154, 126, 92, 0.48)';
  mctx.font = '600 16px monospace';
  mctx.fillText('OHM LAW : V = I × R', 44, 52);
  mctx.fillText('ATMEGA328P · 16MHz', 810, 52);
  mctx.fillText('5V · GND · DIGITAL PWM · ANALOG IN', 44, 76);

  // Corner protractor guide arc
  mctx.strokeStyle = 'rgba(165, 138, 100, 0.36)';
  mctx.lineWidth = 1.6;
  mctx.beginPath();
  mctx.arc(980, 590, 82, Math.PI, Math.PI * 1.5);
  mctx.stroke();

  // Warm stitched craft border (saddle tan double stitch)
  mctx.strokeStyle = '#c4ab86';
  mctx.lineWidth = 2.4;
  mctx.setLineDash([10, 6]);
  mctx.strokeRect(22, 22, 980, 596);
  mctx.strokeRect(28, 28, 968, 584);
  mctx.setLineDash([]);

  mctx.strokeStyle = '#b0946a';
  mctx.lineWidth = 3.6;
  mctx.strokeRect(6, 6, 1012, 628);

  // Fine millimeter ruler ticks along bottom edge
  mctx.strokeStyle = 'rgba(138, 110, 74, 0.48)';
  mctx.lineWidth = 1.4;
  for (let x = 44; x <= 980; x += 12) {
    const isMajor = (x - 44) % 60 === 0;
    const isMid = (x - 44) % 24 === 0;
    const h = isMajor ? 14 : isMid ? 9 : 5;
    mctx.beginPath(); mctx.moveTo(x, 620); mctx.lineTo(x, 620 - h); mctx.stroke();
  }

  mctx.fillStyle = '#856946';
  mctx.font = 'bold 17px monospace';
  mctx.fillText('WORKBENCH MAT · 5V DC LAB', 44, 594);

  const matTex = new THREE.CanvasTexture(matCanvas);
  matTex.colorSpace = THREE.SRGBColorSpace;
  matTex.anisotropy = maxAnisotropy;

  const weaveNormal = getFabricWeaveNormalMap(16, 10, maxAnisotropy);
  const paperGrain = getMicroGrainMap(8);
  const matGeo = new THREE.BoxGeometry(19.2, 0.065, 11.4);
  const matBody = new THREE.Mesh(
    matGeo,
    [
      new THREE.MeshStandardMaterial({ color: 0xd8c3a6, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: 0xd8c3a6, roughness: 0.92 }),
      new THREE.MeshPhysicalMaterial({
        map: matTex,
        normalMap: weaveNormal,
        normalScale: new THREE.Vector2(0.14, 0.14),
        bumpMap: paperGrain,
        bumpScale: 0.0022,
        roughness: 0.84,
        metalness: 0.0,
        sheen: 0.22,
        sheenRoughness: 0.85,
        sheenColor: new THREE.Color(0xfff8eb)
      }),
      new THREE.MeshStandardMaterial({ color: 0xcab394, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: 0xd8c3a6, roughness: 0.92 }),
      new THREE.MeshStandardMaterial({ color: 0xd8c3a6, roughness: 0.92 })
    ]
  );
  matBody.position.set(0.1, -0.04, 0);
  matBody.rotation.y = -0.55;
  matBody.receiveShadow = true;
  matBody.castShadow = true;
  addInkOutline(matBody, 25, 0x3b2f24, 0.45);
  group.add(matBody);

  return { group, deskMat, matBody };
}

export function createCoffeeMugProp() {
  const group = new THREE.Group();
  group.name = 'CozyCoffeeMug';

  // Round natural cork coaster with procedural cork texture + normal map
  const cork = getCorkTextures();
  const coasterGeo = new THREE.CylinderGeometry(0.75, 0.77, 0.055, 32);
  const coasterMat = new THREE.MeshStandardMaterial({
    map: cork.map,
    normalMap: cork.normalMap,
    normalScale: new THREE.Vector2(0.6, 0.6),
    roughness: 0.92
  });
  const coaster = new THREE.Mesh(coasterGeo, coasterMat);
  coaster.position.y = 0.028;
  coaster.castShadow = true;
  coaster.receiveShadow = true;
  group.add(coaster);

  // True hollow lathed ceramic mug profile with foot ring & rounded thick rim
  const mugProfile = [
    new THREE.Vector2(0.0, 0.055),
    new THREE.Vector2(0.51, 0.055),
    new THREE.Vector2(0.56, 0.14),
    new THREE.Vector2(0.61, 0.42),
    new THREE.Vector2(0.625, 0.85),
    new THREE.Vector2(0.615, 1.15),
    new THREE.Vector2(0.58, 1.19),
    new THREE.Vector2(0.54, 1.16),
    new THREE.Vector2(0.525, 1.02),
    new THREE.Vector2(0.0, 1.02)
  ];
  const mugGeo = new THREE.LatheGeometry(mugProfile, 36);
  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0xd96b4e,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    bumpMap: getMicroGrainMap(3),
    bumpScale: 0.002
  });
  const mugBody = new THREE.Mesh(mugGeo, mugMat);
  mugBody.castShadow = true;
  mugBody.receiveShadow = true;
  addInkOutline(mugBody, 28, 0x261d17, 0.58);
  group.add(mugBody);

  // Glazed cream upper rim glaze drip accent
  const rimGeo = new THREE.TorusGeometry(0.578, 0.044, 14, 36);
  rimGeo.rotateX(Math.PI / 2);
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff7ea,
    roughness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08
  });
  const rim = new THREE.Mesh(rimGeo, creamMat);
  rim.position.y = 1.165;
  group.add(rim);

  // Glossy rich espresso liquid with detailed procedural rosetta latte art!
  const coffeeGeo = new THREE.CircleGeometry(0.535, 32);
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = new THREE.MeshPhysicalMaterial({
    map: getLatteArtTexture(),
    roughness: 0.12,
    metalness: 0.02,
    clearcoat: 0.72,
    clearcoatRoughness: 0.1
  });
  const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffee.position.y = 1.08;
  group.add(coffee);

  // Contoured curved mug handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.56, 0.98, 0),
    new THREE.Vector3(0.92, 0.92, 0),
    new THREE.Vector3(0.96, 0.58, 0),
    new THREE.Vector3(0.84, 0.34, 0),
    new THREE.Vector3(0.56, 0.30, 0)
  ]);
  const handleGeo = new THREE.TubeGeometry(handleCurve, 24, 0.072, 12, false);
  const handle = new THREE.Mesh(handleGeo, mugMat);
  handle.castShadow = true;
  handle.receiveShadow = true;
  group.add(handle);

  // Soft animated rising steam wisps
  const steamGroup = new THREE.Group();
  const steamWisps = [];
  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xfffcf5,
    transparent: true,
    opacity: 0.25,
    depthWrite: false
  });
  for (let i = 0; i < 3; i++) {
    const wispGeo = new THREE.TorusGeometry(0.14 + i * 0.04, 0.022, 8, 18, Math.PI * 1.2);
    const wisp = new THREE.Mesh(wispGeo, wispMat.clone());
    wisp.position.set((i - 1) * 0.1, 1.38 + i * 0.24, 0);
    wisp.rotation.y = i * 1.1;
    steamGroup.add(wisp);
    steamWisps.push({ mesh: wisp, baseY: 1.36 + i * 0.22, phase: i * 2.1 });
  }
  group.add(steamGroup);

  function update(elapsed) {
    steamWisps.forEach(w => {
      const cycle = (elapsed * 0.52 + w.phase) % (Math.PI * 2);
      w.mesh.position.y = w.baseY + Math.sin(cycle) * 0.12 + (cycle / (Math.PI * 2)) * 0.32;
      w.mesh.position.x = Math.sin(cycle * 1.5) * 0.08;
      w.mesh.material.opacity = 0.2 * (0.5 + 0.5 * Math.sin(cycle));
    });
  }

  return { group, update };
}

export function createDraftingPencilProp() {
  const group = new THREE.Group();
  group.name = 'DraftingPencil';
  const { normalMap: brushedNormal } = getBrushedMetalMaps();

  const shaftMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22
  });
  const shaftGeo = new THREE.CylinderGeometry(0.085, 0.085, 2.5, 6);
  shaftGeo.rotateZ(Math.PI / 2);
  const shaft = new THREE.Mesh(shaftGeo, shaftMat);
  shaft.position.y = 0.09;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  addInkOutline(shaft, 22, 0x2a1f16, 0.65);
  group.add(shaft);

  // Brass ferrule with crimped rings
  const ferruleMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    metalness: 0.92,
    roughness: 0.2,
    normalMap: brushedNormal
  });
  const ferruleGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.26, 20);
  ferruleGeo.rotateZ(Math.PI / 2);
  const ferrule = new THREE.Mesh(ferruleGeo, ferruleMat);
  ferrule.position.set(-1.38, 0.09, 0);
  group.add(ferrule);

  const crimpGeo = new THREE.TorusGeometry(0.089, 0.008, 6, 18);
  crimpGeo.rotateY(Math.PI / 2);
  [-1.31, -1.45].forEach(cx => {
    const crimp = new THREE.Mesh(crimpGeo, ferruleMat);
    crimp.position.set(cx, 0.09, 0);
    group.add(crimp);
  });

  // Rounded pink rubber eraser
  const eraserGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.17, 18);
  eraserGeo.rotateZ(Math.PI / 2);
  const eraser = new THREE.Mesh(eraserGeo, new THREE.MeshStandardMaterial({ color: 0xf47285, roughness: 0.78 }));
  eraser.position.set(-1.58, 0.09, 0);
  group.add(eraser);

  // Sharpened natural wood cone
  const coneGeo = new THREE.ConeGeometry(0.085, 0.36, 18);
  coneGeo.rotateZ(-Math.PI / 2);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshStandardMaterial({ color: 0xe6be8a, roughness: 0.74 }));
  cone.position.set(1.43, 0.09, 0);
  group.add(cone);

  // Glossy dark graphite tip
  const tipGeo = new THREE.ConeGeometry(0.028, 0.12, 16);
  tipGeo.rotateZ(-Math.PI / 2);
  const tip = new THREE.Mesh(tipGeo, new THREE.MeshStandardMaterial({ color: 0x1a1f28, roughness: 0.22, metalness: 0.35 }));
  tip.position.set(1.58, 0.09, 0);
  group.add(tip);

  return { group };
}

export function createSucculentPotProp() {
  const group = new THREE.Group();
  group.name = 'CozySucculent';

  const tc = getTerracottaTextures();
  const potMat = new THREE.MeshStandardMaterial({
    map: tc.map,
    normalMap: tc.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.86
  });

  // Lathed terracotta planter with flared rolled rim
  const potProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.45, 0.0),
    new THREE.Vector2(0.61, 0.62),
    new THREE.Vector2(0.68, 0.64),
    new THREE.Vector2(0.69, 0.80),
    new THREE.Vector2(0.63, 0.82),
    new THREE.Vector2(0.57, 0.72),
    new THREE.Vector2(0.0, 0.72)
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 32), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  addInkOutline(pot, 28, 0x261d17, 0.58);
  group.add(pot);

  // Textured soil disc + small decorative river pebbles
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.96, bumpMap: getMicroGrainMap(6), bumpScale: 0.015 })
  );
  soil.position.y = 0.745;
  group.add(soil);

  const pebbleGeo = new THREE.DodecahedronGeometry(0.06, 0);
  const pebbleColors = [0xa89f91, 0x8b8275, 0xc7bfb2];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const rr = 0.36 + (i % 2) * 0.11;
    const peb = new THREE.Mesh(
      pebbleGeo,
      new THREE.MeshStandardMaterial({ color: pebbleColors[i % 3], roughness: 0.72 })
    );
    peb.scale.set(1.2, 0.55, 0.9);
    peb.position.set(Math.cos(a) * rr, 0.775, Math.sin(a) * rr);
    peb.rotation.y = a;
    group.add(peb);
  }

  // Sculpted fleshy curved succulent petals (3 spiraling Fibonacci tiers)
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.16, 0.14, 0.12, 0.36);
  leafShape.quadraticCurveTo(0.0, 0.49, 0.0, 0.50);
  leafShape.quadraticCurveTo(0.0, 0.49, -0.12, 0.36);
  leafShape.quadraticCurveTo(-0.16, 0.14, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 2
  });

  const ringDefs = [
    { count: 9, radius: 0.24, tilt: 1.05, scale: 0.96, y: 0.80, color: 0x4f8d65 },
    { count: 7, radius: 0.15, tilt: 0.68, scale: 0.76, y: 0.86, color: 0x62aa78 },
    { count: 5, radius: 0.07, tilt: 0.35, scale: 0.54, y: 0.92, color: 0x84c994 }
  ];

  ringDefs.forEach((ring, ri) => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: ring.color,
      roughness: 0.44,
      sheen: 0.42,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xd7f3dc)
    });
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + ri * 0.52;
      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(angle) * ring.radius, ring.y, Math.sin(angle) * ring.radius);
      pivot.rotation.y = -angle + Math.PI / 2;

      const leaf = new THREE.Mesh(leafGeo, mat);
      leaf.scale.setScalar(ring.scale);
      leaf.rotation.x = ring.tilt - Math.PI / 2;
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      pivot.add(leaf);
      group.add(pivot);
    }
  });

  return { group };
}

export function createMultimeterProp() {
  const group = new THREE.Group();
  group.name = 'CozyMultimeter';

  // 1. Molded yellow protective rubber boot (beveled)
  const holsterShape = new THREE.Shape();
  const hw = 0.92, hd = 1.32, r = 0.16;
  holsterShape.moveTo(-hw + r, -hd);
  holsterShape.lineTo(hw - r, -hd);
  holsterShape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  holsterShape.lineTo(hw, hd - r);
  holsterShape.quadraticCurveTo(hw, hd, hw - r, hd);
  holsterShape.lineTo(-hw + r, hd);
  holsterShape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  holsterShape.lineTo(-hw, -hd + r);
  holsterShape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const caseGeo = new THREE.ExtrudeGeometry(holsterShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 4
  });
  caseGeo.rotateX(Math.PI / 2);
  const caseMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    roughness: 0.42,
    clearcoat: 0.16,
    bumpMap: getMicroGrainMap(6),
    bumpScale: 0.004
  });
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  caseMesh.position.y = 0.46;
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  addInkOutline(caseMesh, 25, 0x27272a, 0.7);
  group.add(caseMesh);

  // 2. Dark charcoal printed faceplate with rotary range markings
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512;
  faceCanvas.height = 768;
  const fctx = faceCanvas.getContext('2d');
  fctx.fillStyle = '#1b2128';
  fctx.fillRect(0, 0, 512, 768);

  // Dial scale ring
  const cx = 256, cy = 420;
  fctx.strokeStyle = '#64748b';
  fctx.lineWidth = 3;
  fctx.beginPath();
  fctx.arc(cx, cy, 146, 0, Math.PI * 2);
  fctx.stroke();

  const ticks = [
    { a: -2.4, lbl: 'V⎓', c: '#facc15' },
    { a: -1.8, lbl: 'mV', c: '#facc15' },
    { a: -1.2, lbl: 'OFF', c: '#ef4444' },
    { a: -0.6, lbl: 'Ω', c: '#38bdf8' },
    { a: 0.0, lbl: ')))', c: '#4ade80' },
    { a: 0.6, lbl: 'V~', c: '#f8fafc' },
    { a: 1.2, lbl: 'A⎓', c: '#f8fafc' },
    { a: 1.8, lbl: 'mA', c: '#f8fafc' },
    { a: 2.4, lbl: 'Hz', c: '#cbd5e1' }
  ];
  fctx.font = 'bold 20px monospace';
  fctx.textAlign = 'center';
  ticks.forEach(t => {
    const tx = cx + Math.sin(t.a) * 168;
    const ty = cy - Math.cos(t.a) * 168;
    fctx.fillStyle = t.c;
    fctx.fillText(t.lbl, tx, ty + 7);
    fctx.strokeStyle = t.c;
    fctx.lineWidth = 3;
    fctx.beginPath();
    fctx.moveTo(cx + Math.sin(t.a) * 128, cy - Math.cos(t.a) * 128);
    fctx.lineTo(cx + Math.sin(t.a) * 142, cy - Math.cos(t.a) * 142);
    fctx.stroke();
  });

  fctx.fillStyle = '#f59e0b';
  fctx.font = 'bold 22px sans-serif';
  fctx.fillText('ARDENCE DMM-900', cx, 38);

  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.56 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.64, 2.44), faceMat);
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.51;
  group.add(face);

  // 3. Backlit LCD screen with crisp 5.00V reading & subtle glass sheen
  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 256;
  lcdCanvas.height = 128;
  const lctx = lcdCanvas.getContext('2d');
  const lg = lctx.createLinearGradient(0, 0, 256, 128);
  lg.addColorStop(0, '#c8f8d0');
  lg.addColorStop(1, '#a9e6b8');
  lctx.fillStyle = lg;
  lctx.fillRect(0, 0, 256, 128);
  lctx.strokeStyle = '#1f4e37';
  lctx.lineWidth = 4;
  lctx.strokeRect(4, 4, 248, 120);
  lctx.fillStyle = '#18402e';
  lctx.font = 'bold 18px monospace';
  lctx.fillText('DC AUTO   HOLD', 18, 28);
  lctx.font = 'bold 58px monospace';
  lctx.fillText('5.00V', 36, 90);
  // Mini analog bargraph
  for (let i = 0; i < 16; i++) {
    lctx.fillStyle = i < 10 ? '#18402e' : 'rgba(24,64,46,0.22)';
    lctx.fillRect(18 + i * 13.5, 102, 9, 12);
  }

  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  lcdTex.colorSpace = THREE.SRGBColorSpace;
  const lcdMat = new THREE.MeshPhysicalMaterial({
    map: lcdTex,
    emissive: 0xa7f3d0,
    emissiveMap: lcdTex,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04
  });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.68), lcdMat);
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 0.518, -0.62);
  group.add(lcd);

  // 4. Sculpted central rotary selector dial
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.55, 0.14);
  const dialMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.36 });
  dialGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.11, 28), dialMat));
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.17, 0.66), dialMat);
  ridge.position.y = 0.04;
  ridge.castShadow = true;
  dialGroup.add(ridge);
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.24), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  notch.position.set(0, 0.045, -0.17);
  dialGroup.add(notch);
  group.add(dialGroup);

  // 5. Shrouded metallic banana jacks + silicone probe leads ending in pointed test styluses
  const jackRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 });
  const jackBlackMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.4 });
  const jackGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.12, 16);
  const metalPinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.14 });

  const jackRed = new THREE.Mesh(jackGeo, jackRedMat);
  jackRed.position.set(-0.36, 0.54, 0.9);
  const jackBlack = new THREE.Mesh(jackGeo, jackBlackMat);
  jackBlack.position.set(0.36, 0.54, 0.9);
  group.add(jackRed, jackBlack);

  const addProbeCable = (pts, mat) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.038, 10, false), mat);
    tube.castShadow = true;
    group.add(tube);

    const end = pts[pts.length - 1];
    const stylus = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.52, 12), mat);
    stylus.rotation.z = Math.PI / 2;
    stylus.position.set(end.x + 0.24, end.y + 0.015, end.z);
    stylus.castShadow = true;
    group.add(stylus);

    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.22, 10), metalPinMat);
    needle.rotation.z = -Math.PI / 2;
    needle.position.set(end.x + 0.58, end.y + 0.015, end.z);
    group.add(needle);
  };

  addProbeCable([
    new THREE.Vector3(-0.36, 0.54, 0.9),
    new THREE.Vector3(-0.56, 0.30, 1.32),
    new THREE.Vector3(-0.88, 0.06, 1.72),
    new THREE.Vector3(-0.50, 0.03, 2.22),
    new THREE.Vector3(-0.18, 0.03, 2.45)
  ], jackRedMat);

  addProbeCable([
    new THREE.Vector3(0.36, 0.54, 0.9),
    new THREE.Vector3(0.68, 0.30, 1.32),
    new THREE.Vector3(1.06, 0.06, 1.80),
    new THREE.Vector3(0.75, 0.03, 2.30),
    new THREE.Vector3(0.28, 0.03, 2.60)
  ], jackBlackMat);

  let currentMode = 'volt';
  let currentReading = '5.00V';

  function redrawLcd(text, mode = 'volt') {
    const safeText = String(text || '0.00V').slice(0, 8);
    const isCont = mode === 'cont';
    const isErr = mode === 'err';
    const lg = lctx.createLinearGradient(0, 0, 256, 128);
    if (isErr) {
      lg.addColorStop(0, '#fed7aa');
      lg.addColorStop(1, '#fdba74');
    } else if (isCont) {
      lg.addColorStop(0, '#bae6fd');
      lg.addColorStop(1, '#7dd3fc');
    } else {
      lg.addColorStop(0, '#c8f8d0');
      lg.addColorStop(1, '#a9e6b8');
    }
    lctx.fillStyle = lg;
    lctx.fillRect(0, 0, 256, 128);
    lctx.strokeStyle = isErr ? '#7c2d12' : '#1f4e37';
    lctx.lineWidth = 4;
    lctx.strokeRect(4, 4, 248, 120);
    lctx.fillStyle = isErr ? '#7c2d12' : '#18402e';
    lctx.font = 'bold 18px monospace';
    lctx.textAlign = 'left';
    const header = isCont ? 'CONT )))   BEEP' : (isErr ? 'OVERLOAD   WARN' : 'DC AUTO   HOLD');
    lctx.fillText(header, 18, 28);
    lctx.font = safeText.length > 6 ? 'bold 42px monospace' : 'bold 54px monospace';
    lctx.fillText(safeText, 20, 86);

    const numVal = parseFloat(safeText.replace(/[^0-9.-]/g, ''));
    const barRatio = isCont ? 1 : (isNaN(numVal) ? 0.5 : Math.max(0.05, Math.min(1, Math.abs(numVal) / 5.5)));
    const activeBars = Math.round(barRatio * 16);
    for (let i = 0; i < 16; i++) {
      lctx.fillStyle = i < activeBars ? (isErr ? '#7c2d12' : '#18402e') : 'rgba(24,64,46,0.22)';
      lctx.fillRect(18 + i * 13.5, 102, 9, 12);
    }
    lcdTex.needsUpdate = true;
    lcdMat.emissive.setHex(isErr ? 0xfb923c : (isCont ? 0x7dd3fc : 0xa7f3d0));
  }

  function setReadout(text, mode = 'volt') {
    currentReading = text;
    currentMode = mode;
    redrawLcd(text, mode);
    if (mode === 'cont') dialGroup.rotation.y = 0.0;
    else if (mode === 'ohm') dialGroup.rotation.y = 0.6;
    else if (mode === 'err') dialGroup.rotation.y = -1.2;
    else dialGroup.rotation.y = 2.4;
  }

  setReadout('5.00V', 'volt');

  return { group, setReadout, get reading() { return currentReading; }, get mode() { return currentMode; } };
}

export function createMagnifyingGlassProp() {
  const group = new THREE.Group();
  group.name = 'CozyMagnifyingGlass';

  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9b343,
    metalness: 0.94,
    roughness: 0.16,
    normalMap: brushedNormal,
    roughnessMap: brushedRough,
    clearcoat: 0.35
  });

  // Polished brass outer bezel ring
  const rimGeo = new THREE.TorusGeometry(0.78, 0.072, 18, 40);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, brassMat);
  rim.position.y = 0.08;
  rim.castShadow = true;
  addInkOutline(rim, 26, 0x4a3b1a, 0.6);
  group.add(rim);

  // Subtle inner chamfered gold retaining ring
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.022, 10, 36), brassMat);
  innerRim.rotation.x = Math.PI / 2;
  innerRim.position.y = 0.08;
  group.add(innerRim);

  // Biconvex optical glass lens with subtle blue-white edge glint
  const lensGeo = new THREE.SphereGeometry(0.75, 28, 16);
  lensGeo.scale(1, 0.14, 1);
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.38,
    roughness: 0.03,
    metalness: 0.02,
    ior: 1.52,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    depthWrite: false
  });
  const lens = new THREE.Mesh(lensGeo, lensMat);
  lens.position.y = 0.08;
  lens.renderOrder = 2;
  group.add(lens);

  // Brass ferrule collar
  const neckGeo = new THREE.CylinderGeometry(0.088, 0.078, 0.34, 20);
  neckGeo.rotateZ(Math.PI / 2);
  const neck = new THREE.Mesh(neckGeo, brassMat);
  neck.position.set(0.92, 0.08, 0);
  group.add(neck);

  // Turned contoured dark walnut wood handle with walnut grain texture + normal map
  const walnut = getWalnutWoodMap();
  const handleProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.078, 0.0),
    new THREE.Vector2(0.095, 0.25),
    new THREE.Vector2(0.118, 0.72),
    new THREE.Vector2(0.112, 1.15),
    new THREE.Vector2(0.088, 1.42),
    new THREE.Vector2(0.0, 1.44)
  ];
  const handleGeo = new THREE.LatheGeometry(handleProfile, 24);
  handleGeo.rotateZ(-Math.PI / 2);
  const handleMat = new THREE.MeshPhysicalMaterial({
    map: walnut.map,
    normalMap: walnut.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughness: 0.34,
    clearcoat: 0.48,
    clearcoatRoughness: 0.25
  });
  const handle = new THREE.Mesh(handleGeo, handleMat);
  handle.position.set(1.06, 0.08, 0);
  handle.castShadow = true;
  addInkOutline(handle, 26, 0x27190f, 0.6);
  group.add(handle);

  const endCap = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), brassMat);
  endCap.position.set(2.50, 0.08, 0);
  group.add(endCap);

  return { group };
}

export function createNotebookAndRulerProp() {
  const group = new THREE.Group();
  group.name = 'CozyNotebookAndRuler';

  // 1. Grid-paper drafting notebook with schematic sketches
  const nbCanvas = document.createElement('canvas');
  nbCanvas.width = 512;
  nbCanvas.height = 640;
  const nctx = nbCanvas.getContext('2d');

  nctx.fillStyle = '#fffdf7';
  nctx.fillRect(0, 0, 512, 640);

  nctx.strokeStyle = '#e2e8f0';
  nctx.lineWidth = 1.2;
  for (let x = 0; x <= 512; x += 32) { nctx.beginPath(); nctx.moveTo(x, 0); nctx.lineTo(x, 640); nctx.stroke(); }
  for (let y = 0; y <= 640; y += 32) { nctx.beginPath(); nctx.moveTo(0, y); nctx.lineTo(512, y); nctx.stroke(); }

  nctx.strokeStyle = '#fca5a5';
  nctx.lineWidth = 2;
  nctx.beginPath(); nctx.moveTo(56, 0); nctx.lineTo(56, 640); nctx.stroke();

  // Hand-drawn circuit schematic
  nctx.strokeStyle = '#334155';
  nctx.lineWidth = 4;
  nctx.lineCap = 'round';
  nctx.lineJoin = 'round';

  nctx.beginPath();
  nctx.moveTo(140, 160); nctx.lineTo(200, 160);
  nctx.lineTo(215, 130); nctx.lineTo(245, 190);
  nctx.lineTo(275, 130); nctx.lineTo(305, 190);
  nctx.lineTo(320, 160); nctx.lineTo(380, 160);
  nctx.stroke();

  nctx.beginPath();
  nctx.moveTo(260, 260); nctx.lineTo(260, 340);
  nctx.stroke();
  nctx.beginPath();
  nctx.moveTo(220, 300); nctx.lineTo(260, 275); nctx.lineTo(260, 325); nctx.closePath();
  nctx.fillStyle = '#ef4444';
  nctx.fill();
  nctx.stroke();

  nctx.beginPath();
  nctx.moveTo(275, 265); nctx.lineTo(305, 235);
  nctx.moveTo(290, 275); nctx.lineTo(320, 245);
  nctx.stroke();

  nctx.beginPath();
  nctx.moveTo(260, 340); nctx.lineTo(260, 380);
  nctx.moveTo(230, 380); nctx.lineTo(290, 380);
  nctx.moveTo(240, 395); nctx.lineTo(280, 395);
  nctx.moveTo(250, 410); nctx.lineTo(270, 410);
  nctx.stroke();

  nctx.fillStyle = '#0f766e';
  nctx.font = 'bold 20px monospace';
  nctx.fillText('LAB NOTES · REV 2', 110, 88);
  nctx.fillStyle = '#475569';
  nctx.font = '600 24px monospace';
  nctx.fillText('OHM LAW: V = I × R', 110, 470);
  nctx.font = '500 18px monospace';
  nctx.fillText('5V · 220Ω -> 14mA LED', 120, 510);

  const nbTex = new THREE.CanvasTexture(nbCanvas);
  nbTex.colorSpace = THREE.SRGBColorSpace;

  const pageEdgeColor = 0xe8dcc2;
  const nbGeo = new THREE.BoxGeometry(2.8, 0.14, 3.5);
  const nbMat = [
    new THREE.MeshStandardMaterial({ color: pageEdgeColor, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: pageEdgeColor, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ map: nbTex, roughness: 0.86 }),
    new THREE.MeshStandardMaterial({ color: 0xb5976b, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: pageEdgeColor, roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: pageEdgeColor, roughness: 0.9 })
  ];
  const notebook = new THREE.Mesh(nbGeo, nbMat);
  notebook.position.y = 0.07;
  notebook.castShadow = true;
  notebook.receiveShadow = true;
  addInkOutline(notebook, 22, 0x3b2d1f, 0.6);
  group.add(notebook);

  // Wire spiral binding coils along the left edge
  const coilGeo = new THREE.TorusGeometry(0.11, 0.015, 8, 16);
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.88, roughness: 0.25 });
  const coilInst = new THREE.InstancedMesh(coilGeo, coilMat, 14);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 14; i++) {
    dummy.position.set(-1.42, 0.08, -1.52 + i * 0.235);
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.updateMatrix();
    coilInst.setMatrixAt(i, dummy.matrix);
  }
  coilInst.instanceMatrix.needsUpdate = true;
  coilInst.computeBoundingSphere();
  group.add(coilInst);

  // Mechanical pencil resting on notebook
  const pen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.35 })
  );
  pen.rotation.z = Math.PI / 2.3;
  pen.position.set(0.25, 0.175, -0.2);
  pen.castShadow = true;
  group.add(pen);

  // 2. Brushed Engraved Brass Ruler with millimeter markings
  const { normalMap: brushedNormal } = getBrushedMetalMaps();
  const rulerCanvas = document.createElement('canvas');
  rulerCanvas.width = 512;
  rulerCanvas.height = 64;
  const rctx = rulerCanvas.getContext('2d');
  rctx.fillStyle = '#dbb64a';
  rctx.fillRect(0, 0, 512, 64);
  rctx.strokeStyle = '#4a380c';
  rctx.lineWidth = 2;
  for (let x = 16; x < 480; x += 14) {
    const isMajor = (x - 16) % 70 === 0;
    const h = isMajor ? 28 : 14;
    rctx.beginPath(); rctx.moveTo(x, 0); rctx.lineTo(x, h); rctx.stroke();
  }
  rctx.fillStyle = '#4a380c';
  rctx.beginPath();
  rctx.arc(492, 32, 8, 0, Math.PI * 2);
  rctx.fill();

  const rulerTex = new THREE.CanvasTexture(rulerCanvas);
  rulerTex.colorSpace = THREE.SRGBColorSpace;
  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.028, 0.52),
    new THREE.MeshPhysicalMaterial({
      map: rulerTex,
      normalMap: brushedNormal,
      normalScale: new THREE.Vector2(0.25, 0.25),
      metalness: 0.9,
      roughness: 0.22,
      clearcoat: 0.25
    })
  );
  ruler.position.set(-1.8, 0.02, 1.4);
  ruler.rotation.y = 0.22;
  ruler.castShadow = true;
  ruler.receiveShadow = true;
  addInkOutline(ruler, 22, 0x47360e, 0.65);
  group.add(ruler);

  return { group };
}

export function createPliersAndSolderProp() {
  const group = new THREE.Group();
  group.name = 'CozyPliersAndSolder';
  const { normalMap: brushedNormal } = getBrushedMetalMaps();

  // 1. Wire Stripper / Pliers
  const pliersGroup = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d9e2,
    metalness: 0.94,
    roughness: 0.2,
    normalMap: brushedNormal
  });
  const redGripMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.48,
    clearcoat: 0.14,
    bumpMap: getMicroGrainMap(5),
    bumpScale: 0.004
  });

  const jaw1Geo = new THREE.ConeGeometry(0.15, 0.84, 4);
  jaw1Geo.rotateZ(Math.PI / 1.85);
  const jaw1 = new THREE.Mesh(jaw1Geo, steelMat);
  jaw1.position.set(0.36, 0.06, 0.075);
  jaw1.castShadow = true;
  const jaw2Geo = new THREE.ConeGeometry(0.15, 0.84, 4);
  jaw2Geo.rotateZ(Math.PI / 2.15);
  const jaw2 = new THREE.Mesh(jaw2Geo, steelMat);
  jaw2.position.set(0.36, 0.06, -0.075);
  jaw2.castShadow = true;
  pliersGroup.add(jaw1, jaw2);

  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 16), steelMat);
  screw.position.set(0, 0.07, 0);
  pliersGroup.add(screw);

  // Curved ergonomic dual-handle grips
  const h1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.07, 0.08),
    new THREE.Vector3(-0.62, 0.07, 0.28),
    new THREE.Vector3(-1.26, 0.07, 0.46)
  ]);
  const h2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0.07, -0.08),
    new THREE.Vector3(-0.62, 0.07, -0.28),
    new THREE.Vector3(-1.26, 0.07, -0.46)
  ]);
  const h1 = new THREE.Mesh(new THREE.TubeGeometry(h1Curve, 18, 0.078, 10, false), redGripMat);
  h1.castShadow = true;
  const h2 = new THREE.Mesh(new THREE.TubeGeometry(h2Curve, 18, 0.078, 10, false), redGripMat);
  h2.castShadow = true;
  pliersGroup.add(h1, h2);

  pliersGroup.rotation.y = -0.35;
  group.add(pliersGroup);

  // 2. Brass Solder Spool with ribbed wound silver solder wire normal map
  const spoolGroup = new THREE.Group();
  const brassFlangeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9a441,
    metalness: 0.9,
    roughness: 0.22,
    normalMap: brushedNormal
  });
  const solderWireMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.96,
    roughness: 0.16,
    normalMap: getSolderCoilNormalMap(),
    normalScale: new THREE.Vector2(1.4, 1.4)
  });

  const flangeGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.06, 32);
  const bFlange = new THREE.Mesh(flangeGeo, brassFlangeMat);
  bFlange.position.y = 0.03;
  bFlange.castShadow = true;
  const tFlange = new THREE.Mesh(flangeGeo, brassFlangeMat);
  tFlange.position.y = 0.68;
  tFlange.castShadow = true;
  spoolGroup.add(bFlange, tFlange);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.6, 32), solderWireMat);
  core.position.y = 0.36;
  core.castShadow = true;
  addInkOutline(core, 24, 0x475569, 0.55);
  spoolGroup.add(core);

  const solderLeadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, 0.36, 0),
    new THREE.Vector3(0.85, 0.22, 0.2),
    new THREE.Vector3(1.15, 0.05, 0.1),
    new THREE.Vector3(1.45, 0.02, 0.35)
  ]);
  const solderLead = new THREE.Mesh(new THREE.TubeGeometry(solderLeadCurve, 22, 0.028, 8, false), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.14 }));
  solderLead.castShadow = true;
  spoolGroup.add(solderLead);

  spoolGroup.position.set(1.4, 0, 2.6);
  group.add(spoolGroup);

  return { group };
}

export function createLooseComponentsAndRibbonProp() {
  const group = new THREE.Group();
  group.name = 'CozyLooseComponents';

  const cardMat = new THREE.MeshStandardMaterial({ color: 0xe8cfa9, roughness: 0.88, bumpMap: getMicroGrainMap(6), bumpScale: 0.003 });
  const card = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.018, 1.1), cardMat);
  card.position.set(0, 0.01, 0);
  card.castShadow = true;
  card.receiveShadow = true;
  group.add(card);

  // Taped resistor strip with tiny color bands & silver leads
  const resBodyGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.28, 12);
  resBodyGeo.rotateZ(Math.PI / 2);
  const resMat = new THREE.MeshPhysicalMaterial({ color: 0xe6c893, roughness: 0.3, clearcoat: 0.55 });
  const leadMat = new THREE.MeshStandardMaterial({ color: 0xdbe2ea, metalness: 0.95, roughness: 0.18 });
  const bandMatRed = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  for (let i = 0; i < 5; i++) {
    const rx = -0.58 + i * 0.29;
    const res = new THREE.Mesh(resBodyGeo, resMat);
    res.position.set(rx, 0.048, 0);
    group.add(res);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.032, 12), bandMatRed);
    band.rotation.z = Math.PI / 2;
    band.position.set(rx - 0.06, 0.048, 0);
    group.add(band);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.62, 6), leadMat);
    wire.rotation.z = Math.PI / 2;
    wire.position.set(rx, 0.038, 0);
    group.add(wire);
  }

  // Loose glossy LEDs on side kraft card
  const ledCard = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.018, 0.8), cardMat);
  ledCard.position.set(-1.6, 0.01, 0.8);
  ledCard.rotation.y = 0.32;
  ledCard.castShadow = true;
  group.add(ledCard);

  const ledGeo = new THREE.SphereGeometry(0.09, 16, 12);
  const rLed = new THREE.Mesh(ledGeo, new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.08, clearcoat: 1.0 }));
  rLed.position.set(-1.75, 0.075, 0.8);
  const gLed = new THREE.Mesh(ledGeo, new THREE.MeshPhysicalMaterial({ color: 0x10b981, roughness: 0.08, clearcoat: 1.0 }));
  gLed.position.set(-1.45, 0.075, 0.8);
  group.add(rLed, gLed);

  // Rainbow jumper wire ribbon fan
  [
    { off: 0, color: 0xef4444 },
    { off: 0.08, color: 0x06b6d4 },
    { off: 0.16, color: 0x10b981 }
  ].forEach(({ off, color }) => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.8, 0.025, -0.4 + off),
      new THREE.Vector3(1.3, 0.068, -0.1 + off),
      new THREE.Vector3(1.8, 0.025, 0.2 + off)
    ]);
    const r = new THREE.Mesh(
      new THREE.TubeGeometry(c, 18, 0.032, 8, false),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.32 })
    );
    r.castShadow = true;
    group.add(r);
  });

  return { group };
}

/**
 * Braided Orange Silicone/Nylon USB Type-B Cable
 */
export function createOrangeUsbCableProp() {
  const group = new THREE.Group();
  group.name = 'CozyUsbCable';

  const plugMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.96,
    roughness: 0.12
  });
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.65), plugMat);
  plug.position.set(0.12, 0, 0);
  group.add(plug);

  const bootMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c222a,
    roughness: 0.58,
    bumpMap: getMicroGrainMap(4),
    bumpScale: 0.004
  });
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.68, 0.78), bootMat);
  boot.position.set(-0.48, 0, 0);
  boot.castShadow = true;
  addInkOutline(boot, 22, 0x0f172a, 0.78);
  group.add(boot);

  for (let r = 0; r < 3; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.60 - r * 0.06, 0.70 - r * 0.06), bootMat);
    rib.position.set(-0.85 - r * 0.12, 0, 0);
    group.add(rib);
  }

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.1, 0, 0),
    new THREE.Vector3(-1.9, -0.22, 0.6),
    new THREE.Vector3(-3.0, -0.52, 1.6),
    new THREE.Vector3(-4.2, -0.70, 2.8),
    new THREE.Vector3(-5.8, -0.70, 4.4),
    new THREE.Vector3(-7.6, -0.70, 5.9),
    new THREE.Vector3(-9.6, -0.70, 7.2)
  ]);

  const cableGeo = new THREE.TubeGeometry(cableCurve, 56, 0.132, 14, false);
  const cableMat = new THREE.MeshPhysicalMaterial({
    color: 0xf97316,
    normalMap: getBraidedCableNormalMap(22, 2),
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.52,
    metalness: 0.02,
    sheen: 0.55,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(0xffd6a5)
  });
  const cable = new THREE.Mesh(cableGeo, cableMat);
  cable.castShadow = true;
  cable.receiveShadow = true;
  group.add(cable);

  return { group };
}

/**
 * Articulated Architect Studio Desk Lamp (Brass & Matte Enamel)
 * Sits off the upper-left corner of the drafting mat and responds dynamically
 * to Sunlit / Lamp / Evening / Midnight / Sage lighting moods.
 */
export function createStudioDeskLampProp() {
  const group = new THREE.Group();
  group.name = 'StudioArchitectLamp';

  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();

  const enamelMat = new THREE.MeshPhysicalMaterial({
    color: 0x243038,
    roughness: 0.34,
    metalness: 0.18,
    clearcoat: 0.62,
    clearcoatRoughness: 0.24
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9b343,
    metalness: 0.94,
    roughness: 0.18,
    normalMap: brushedNormal,
    roughnessMap: brushedRough,
    clearcoat: 0.3
  });

  // Weighted chamfered circular base
  const baseProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.18, 0.0),
    new THREE.Vector2(1.14, 0.14),
    new THREE.Vector2(0.95, 0.28),
    new THREE.Vector2(0.32, 0.34),
    new THREE.Vector2(0.0, 0.34)
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 32), enamelMat);
  base.castShadow = true;
  base.receiveShadow = true;
  addInkOutline(base, 26, 0x10161a, 0.65);
  group.add(base);

  // Brass toggle switch on base
  const sw = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 14), brassMat);
  sw.position.set(0.58, 0.28, 0.38);
  group.add(sw);

  // Articulated lower dual-bar arm
  const armCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.34, 0),
    new THREE.Vector3(-0.35, 1.9, -0.25),
    new THREE.Vector3(0.45, 3.6, 0.15)
  ]);
  const arm1 = new THREE.Mesh(new THREE.TubeGeometry(armCurve1, 18, 0.075, 10, false), brassMat);
  arm1.castShadow = true;
  group.add(arm1);

  // Mid elbow hinge joint
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), brassMat);
  elbow.position.set(0.45, 3.6, 0.15);
  group.add(elbow);

  // Upper cantilevered arm reaching gently over the left-rear edge
  const armCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 3.6, 0.15),
    new THREE.Vector3(1.8, 4.9, 1.15),
    new THREE.Vector3(2.8, 5.1, 1.9)
  ]);
  const arm2 = new THREE.Mesh(new THREE.TubeGeometry(armCurve2, 18, 0.068, 10, false), brassMat);
  arm2.castShadow = true;
  group.add(arm2);

  // Shade head assembly aimed down toward workbench center
  const shadePivot = new THREE.Group();
  shadePivot.position.set(2.8, 5.1, 1.9);
  shadePivot.rotation.set(0.42, -0.68, 0.32);

  const shadeProfile = [
    new THREE.Vector2(0.24, 0.45),
    new THREE.Vector2(0.32, 0.25),
    new THREE.Vector2(0.75, -0.35),
    new THREE.Vector2(1.06, -0.78),
    new THREE.Vector2(1.02, -0.80),
    new THREE.Vector2(0.22, 0.36)
  ];
  const shade = new THREE.Mesh(new THREE.LatheGeometry(shadeProfile, 32), enamelMat);
  shade.castShadow = true;
  addInkOutline(shade, 28, 0x10161a, 0.65);
  shadePivot.add(shade);

  const shadeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.28, 20), brassMat);
  shadeCap.position.y = 0.48;
  shadePivot.add(shadeCap);

  // Warm glowing filament bulb inside shade
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7dc,
    emissive: 0xffc66d,
    emissiveIntensity: 0.35,
    roughness: 0.2
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), bulbMat);
  bulb.position.y = -0.25;
  shadePivot.add(bulb);

  // Soft optical flare sprite on bulb
  const bulbFlareMat = new THREE.SpriteMaterial({
    map: getLensFlareSpriteTexture(),
    color: 0xffd58a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const bulbFlare = new THREE.Sprite(bulbFlareMat);
  bulbFlare.position.y = -0.32;
  bulbFlare.scale.set(2.4, 2.4, 1);
  shadePivot.add(bulbFlare);

  // Subtle volumetric light cone shader descending toward workbench
  const coneGeo = new THREE.ConeGeometry(4.2, 6.8, 28, 1, true);
  const coneMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(0xffcc77) },
      uOpacity: { value: 0.0 }
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float verticalFade = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float edge = pow(abs(dot(vNormal, vViewDir)), 1.6);
        float alpha = verticalFade * edge * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.y = -3.9;
  cone.raycast = () => {};
  shadePivot.add(cone);

  // Actual warm desk lamp SpotLight (no shadow map overhead, just warm bounce pool!)
  const spotLight = new THREE.SpotLight(0xffcb77, 0.0, 22, Math.PI / 3.4, 0.72, 1.5);
  spotLight.position.set(0, -0.35, 0);
  const targetObj = new THREE.Object3D();
  targetObj.position.set(0, -5.0, 0);
  shadePivot.add(targetObj);
  spotLight.target = targetObj;
  shadePivot.add(spotLight);

  group.add(shadePivot);

  function setMode(mode, theme = 'paper') {
    if (theme === 'midnight') {
      bulbMat.emissive.setHex(0x38bdf8);
      bulbMat.emissiveIntensity = 1.3;
      bulbFlareMat.color.setHex(0x38bdf8);
      bulbFlareMat.opacity = 0.22;
      coneMat.uniforms.uColor.value.setHex(0x0ea5e9);
      coneMat.uniforms.uOpacity.value = 0.08;
      spotLight.color.setHex(0x38bdf8);
      spotLight.intensity = 12;
    } else if (theme === 'sage') {
      bulbMat.emissive.setHex(0xfde68a);
      bulbMat.emissiveIntensity = 1.2;
      bulbFlareMat.color.setHex(0xe0b960);
      bulbFlareMat.opacity = 0.2;
      coneMat.uniforms.uColor.value.setHex(0xf5d482);
      coneMat.uniforms.uOpacity.value = 0.07;
      spotLight.color.setHex(0xffd27a);
      spotLight.intensity = 11;
    } else if (mode === 'evening') {
      bulbMat.emissive.setHex(0xffbe63);
      bulbMat.emissiveIntensity = 1.4;
      bulbFlareMat.color.setHex(0xffcb77);
      bulbFlareMat.opacity = 0.26;
      coneMat.uniforms.uColor.value.setHex(0xffb85c);
      coneMat.uniforms.uOpacity.value = 0.1;
      spotLight.color.setHex(0xffbd66);
      spotLight.intensity = 16;
    } else if (mode === 'lamp') {
      bulbMat.emissive.setHex(0xffcb70);
      bulbMat.emissiveIntensity = 1.25;
      bulbFlareMat.color.setHex(0xffd280);
      bulbFlareMat.opacity = 0.18;
      coneMat.uniforms.uColor.value.setHex(0xffc970);
      coneMat.uniforms.uOpacity.value = 0.06;
      spotLight.color.setHex(0xffc566);
      spotLight.intensity = 12;
    } else {
      bulbMat.emissive.setHex(0xffd58a);
      bulbMat.emissiveIntensity = 0.35;
      bulbFlareMat.opacity = 0.0;
      coneMat.uniforms.uOpacity.value = 0.0;
      spotLight.intensity = 0;
    }
  }

  return { group, setMode };
}

/**
 * Vintage-Modern Mini Bench Oscilloscope with live dynamic CanvasTexture waveform
 */
export function createBenchOscilloscopeProp() {
  const group = new THREE.Group();
  group.name = 'BenchOscilloscope';
  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d3c8,
    roughness: 0.42,
    metalness: 0.05,
    clearcoat: 0.25,
    bumpMap: getMicroGrainMap(4),
    bumpScale: 0.003
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x1e252d,
    roughness: 0.48,
    metalness: 0.14
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc8d2dc,
    metalness: 0.9,
    roughness: 0.24,
    normalMap: brushedNormal,
    roughnessMap: brushedRough
  });

  // Main angled chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.95, 1.65), bodyMat);
  chassis.position.set(0, 1.0, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  addInkOutline(chassis, 24, 0x262019, 0.55);
  group.add(chassis);

  // Dark rubber feet
  const footGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12);
  const footMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.85 });
  [[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].forEach(([fx, fz]) => {
    const f = new THREE.Mesh(footGeo, footMat);
    f.position.set(fx, 0.04, fz);
    group.add(f);
  });

  // Recessed dark front faceplate
  const front = new THREE.Mesh(new THREE.BoxGeometry(2.96, 1.7, 0.08), bezelMat);
  front.position.set(0, 1.0, 0.83);
  group.add(front);

  // Folding brushed aluminum top carry handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, 1.98, 0.0),
    new THREE.Vector3(-1.05, 2.32, -0.1),
    new THREE.Vector3(1.05, 2.32, -0.1),
    new THREE.Vector3(1.05, 1.98, 0.0)
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 24, 0.055, 10, false), steelMat);
  handle.castShadow = true;
  group.add(handle);

  // Live CRT/OLED Waveform Screen Canvas
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;

  const screenMat = new THREE.MeshPhysicalMaterial({
    map: screenTex,
    emissive: 0x22d3ee,
    emissiveMap: screenTex,
    emissiveIntensity: 0.34,
    roughness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.06
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 1.24), screenMat);
  screen.position.set(-0.46, 1.08, 0.88);
  group.add(screen);

  // Control knobs on right panel
  const knobColors = [0xf59e0b, 0x0ea5e9, 0x64748b, 0x64748b];
  knobColors.forEach((col, i) => {
    const colIdx = i % 2;
    const rowIdx = Math.floor(i / 2);
    const k = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.18, 20),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.36, metalness: 0.15 })
    );
    k.rotation.x = Math.PI / 2;
    k.position.set(0.84 + colIdx * 0.42, 1.38 - rowIdx * 0.48, 0.92);
    group.add(k);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12),
      steelMat
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0.84 + colIdx * 0.42, 1.38 - rowIdx * 0.48, 1.015);
    group.add(cap);
  });

  // Glowing power indicator LED
  const pwrLedMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 0.92
  });
  const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), pwrLedMat);
  pwrLed.position.set(1.26, 0.46, 0.88);
  group.add(pwrLed);

  // BNC coaxial port jack
  const bnc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 16), steelMat);
  bnc.rotation.x = Math.PI / 2;
  bnc.position.set(0.84, 0.46, 0.91);
  group.add(bnc);

  const history = new Float32Array(72).fill(0);
  let writeIdx = 0;

  function drawScope(voltage = 0, boardName = 'UNO', isRunning = false, extraText = '') {
    ctx.fillStyle = '#071419';
    ctx.fillRect(0, 0, 384, 240);

    // Subtle phosphor graticule
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.16)';
    ctx.lineWidth = 1;
    for (let x = 32; x < 384; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 206); ctx.stroke();
    }
    for (let y = 32; y < 210; y += 34) {
      ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(370, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
    ctx.beginPath(); ctx.moveTo(14, 180); ctx.lineTo(370, 180); ctx.stroke();

    // Header telemetry bar
    ctx.fillStyle = '#0d262f';
    ctx.fillRect(0, 0, 384, 28);
    ctx.fillStyle = isRunning ? '#4ade80' : '#facc15';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(isRunning ? '● TRIG RUN' : '● STANDBY', 12, 19);
    ctx.fillStyle = '#67e8f9';
    ctx.textAlign = 'right';
    ctx.fillText(`${String(boardName || 'UNO').toUpperCase()}  CH1: ${voltage.toFixed(2)}V`, 372, 19);
    ctx.textAlign = 'left';

    // Glow pass + crisp trace
    const drawTrace = () => {
      ctx.beginPath();
      for (let i = 0; i < history.length; i++) {
        const idx = (writeIdx + i) % history.length;
        const v = Math.max(0, Math.min(5.5, history[idx]));
        const px = 14 + (i / (history.length - 1)) * 356;
        const py = 182 - (v / 5.5) * 134;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.lineWidth = 7;
    drawTrace();
    ctx.strokeStyle = isRunning ? '#5eead4' : '#38bdf8';
    ctx.lineWidth = 2.6;
    drawTrace();

    // Footer bar
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(extraText || 'TIME 20ms/div   1.0V/div   ACQ LIVE', 12, 228);

    screenTex.needsUpdate = true;
  }

  function pushSample(voltage = 0, boardName = 'UNO', isRunning = false, extraText = '') {
    history[writeIdx] = Number(voltage) || 0;
    writeIdx = (writeIdx + 1) % history.length;
    drawScope(Number(voltage) || 0, boardName, isRunning, extraText);
    pwrLedMat.emissive.setHex(isRunning ? 0x22c55e : 0xf59e0b);
    pwrLedMat.color.setHex(isRunning ? 0x4ade80 : 0xfacc15);
  }

  drawScope(0, 'UNO', false, 'READY · PROBE CH1');

  return { group, pushSample };
}

/**
 * Brushed Stainless Magnetic Parts & Screw Tray with Brass Standoffs & Spare LEDs
 */
export function createMagneticScrewTrayProp() {
  const group = new THREE.Group();
  group.name = 'MagneticScrewTray';
  const { normalMap: brushedNormal, roughnessMap: brushedRough } = getBrushedMetalMaps();

  const dishMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d8e2,
    metalness: 0.94,
    roughness: 0.22,
    normalMap: brushedNormal,
    roughnessMap: brushedRough,
    clearcoat: 0.25
  });

  // Lathed stainless magnetic bowl
  const bowlProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.72, 0.0),
    new THREE.Vector2(0.84, 0.06),
    new THREE.Vector2(0.95, 0.22),
    new THREE.Vector2(0.90, 0.24),
    new THREE.Vector2(0.76, 0.09),
    new THREE.Vector2(0.0, 0.08)
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlProfile, 36), dishMat);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  addInkOutline(bowl, 28, 0x334155, 0.45);
  group.add(bowl);

  // Dark rubber magnetic base ring
  const rubber = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.04, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.88 })
  );
  rubber.rotation.x = Math.PI / 2;
  rubber.position.y = 0.025;
  group.add(rubber);

  // Brass M3 hex standoffs
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.94, roughness: 0.22 });
  const standoffGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.26, 6);
  standoffGeo.rotateZ(Math.PI / 2);
  const standoffInst = new THREE.InstancedMesh(standoffGeo, brassMat, 4);
  const dummy = new THREE.Object3D();
  [[-0.3, 0.14, -0.22, 0.4], [-0.08, 0.14, 0.12, 1.3], [0.22, 0.14, -0.18, -0.6], [0.32, 0.14, 0.24, 0.9]].forEach(([x, y, z, ry], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, ry, 0);
    dummy.updateMatrix();
    standoffInst.setMatrixAt(i, dummy.matrix);
  });
  standoffInst.instanceMatrix.needsUpdate = true;
  standoffInst.computeBoundingSphere();
  group.add(standoffInst);

  // Tiny steel hex nuts
  const nutGeo = new THREE.TorusGeometry(0.06, 0.024, 6, 6);
  nutGeo.rotateX(Math.PI / 2);
  const nutInst = new THREE.InstancedMesh(nutGeo, dishMat, 6);
  [[-0.42, 0.11, 0.14], [-0.26, 0.11, 0.36], [0.06, 0.11, -0.38], [0.38, 0.11, -0.02], [0.02, 0.11, 0.42], [-0.06, 0.11, -0.08]].forEach(([x, y, z], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, i * 0.6, 0);
    dummy.updateMatrix();
    nutInst.setMatrixAt(i, dummy.matrix);
  });
  nutInst.instanceMatrix.needsUpdate = true;
  nutInst.computeBoundingSphere();
  group.add(nutInst);

  // Two spare optical LEDs resting inside dish
  const spareRed = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.08, clearcoat: 1.0 })
  );
  spareRed.position.set(-0.32, 0.14, 0.02);
  const spareAmber = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 16, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.08, clearcoat: 1.0 })
  );
  spareAmber.position.set(0.24, 0.14, 0.08);
  group.add(spareRed, spareAmber);

  return { group };
}

/**
 * Board-Specific Power & Data Accessories
 */
export function createMicroUsbCableProp() {
  const group = new THREE.Group();
  group.name = 'Esp32MicroUsbCable';

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.14 });
  const bootMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.55 });
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.36), metalMat);
  plug.position.set(0.1, 0, 0);
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.44), bootMat);
  boot.position.set(-0.32, 0, 0);
  boot.castShadow = true;
  group.add(plug, boot);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.6, 0, 0),
    new THREE.Vector3(-1.6, -0.18, 0.6),
    new THREE.Vector3(-3.0, -0.35, 1.5),
    new THREE.Vector3(-5.0, -0.38, 2.8),
    new THREE.Vector3(-7.6, -0.38, 4.4)
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 44, 0.095, 12, false),
    new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      normalMap: getBraidedCableNormalMap(20, 2),
      normalScale: new THREE.Vector2(0.5, 0.5),
      roughness: 0.48,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xcffafe)
    })
  );
  cable.castShadow = true;
  cable.receiveShadow = true;
  group.add(cable);
  return { group };
}

export function createUsbCCableProp() {
  const group = new THREE.Group();
  group.name = 'RpiUsbCCable';

  const metalMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.14 });
  const bootMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1e24, roughness: 0.48 });
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.42), metalMat);
  plug.position.set(0.1, 0, 0);
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.52), bootMat);
  boot.position.set(-0.36, 0, 0);
  boot.castShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.54), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
  band.position.set(-0.52, 0, 0);
  group.add(plug, boot, band);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.7, 0, 0),
    new THREE.Vector3(-1.8, -0.22, 0.8),
    new THREE.Vector3(-3.3, -0.4, 2.0),
    new THREE.Vector3(-5.5, -0.4, 3.6),
    new THREE.Vector3(-8.2, -0.4, 5.2)
  ]);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 44, 0.115, 12, false),
    new THREE.MeshPhysicalMaterial({
      color: 0x991b1b,
      normalMap: getBraidedCableNormalMap(22, 2),
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.52,
      sheen: 0.45,
      sheenColor: new THREE.Color(0xfca5a5)
    })
  );
  cable.castShadow = true;
  cable.receiveShadow = true;
  group.add(cable);
  return { group };
}

export function createLipoBatteryProp() {
  const group = new THREE.Group();
  group.name = 'GsmLipoBattery';

  const foilMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8dee6,
    metalness: 0.88,
    roughness: 0.24,
    clearcoat: 0.35
  });
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 1.32), foilMat);
  pouch.position.set(-2.3, 0.14, 1.2);
  pouch.castShadow = true;
  pouch.receiveShadow = true;
  addInkOutline(pouch, 24, 0x334155, 0.45);
  group.add(pouch);

  // Amber Kapton insulating tape strip on terminal edge
  const tape = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.30, 1.34),
    new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.22, transparent: true, opacity: 0.82 })
  );
  tape.position.set(-1.32, 0.15, 1.2);
  group.add(tape);

  // Printed LiPo rating label
  const lbl = document.createElement('canvas');
  lbl.width = 256; lbl.height = 128;
  const ctx = lbl.getContext('2d');
  ctx.fillStyle = '#dce2e8'; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 30px monospace';
  ctx.fillText('LiPo 3.7V', 20, 48);
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = '#dc2626';
  ctx.fillText('1000mAh · 3.7Wh', 20, 86);
  ctx.fillStyle = '#475569'; ctx.font = '16px monospace';
  ctx.fillText('+ RED   - BLK  JST-PH', 20, 114);
  const tex = new THREE.CanvasTexture(lbl);
  tex.colorSpace = THREE.SRGBColorSpace;
  const labelMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.92), new THREE.MeshBasicMaterial({ map: tex }));
  labelMesh.rotation.x = -Math.PI / 2;
  labelMesh.position.set(-2.45, 0.286, 1.2);
  group.add(labelMesh);

  // White JST-PH connector plug
  const jst = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.2, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 })
  );
  jst.position.set(0, 0.24, 0.1);
  group.add(jst);

  // Red & Black twisted silicone leads
  [
    { off: -0.06, color: 0xef4444 },
    { off: 0.06, color: 0x1e293b }
  ].forEach(({ off, color }) => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.22, 0.16, 1.2 + off),
      new THREE.Vector3(-0.75, 0.26, 0.8 + off * 1.4),
      new THREE.Vector3(-0.32, 0.22, 0.35 + off),
      new THREE.Vector3(0, 0.24, 0.1 + off)
    ]);
    const lead = new THREE.Mesh(
      new THREE.TubeGeometry(c, 22, 0.036, 8, false),
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.3 })
    );
    lead.castShadow = true;
    group.add(lead);
  });

  return { group };
}
