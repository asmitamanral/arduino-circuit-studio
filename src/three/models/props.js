import * as THREE from 'three';
import { addInkOutline } from '../utils/edges.js';

/**
 * Cozy Maker Workbench Environment & Props
 * Adds a warm honey-oak tabletop, cream drafting mat with stitched border,
 * ceramic coffee mug with gentle steam, cedar drafting pencil, brass ruler,
 * and a small terracotta succulent planter — placed cleanly outside the
 * active Arduino & breadboard wiring area.
 */

export function createOakDeskAndMat(maxAnisotropy = 8) {
  const group = new THREE.Group();
  group.name = 'CozyWorkbenchSurface';

  // 1. Warm Honey-Oak Tabletop (CanvasTexture with natural woodgrain)
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 512;
  woodCanvas.height = 512;
  const wctx = woodCanvas.getContext('2d');

  wctx.fillStyle = '#e7cfa9';
  wctx.fillRect(0, 0, 512, 512);

  // Subtle horizontal plank tones and warm grain streaks
  for (let p = 0; p < 4; p++) {
    const y0 = p * 128;
    wctx.fillStyle = p % 2 === 0 ? 'rgba(214, 178, 126, 0.24)' : 'rgba(248, 232, 204, 0.22)';
    wctx.fillRect(0, y0, 512, 128);
    wctx.fillStyle = 'rgba(130, 92, 52, 0.22)';
    wctx.fillRect(0, y0, 512, 2);
  }

  for (let i = 0; i < 160; i++) {
    const y = Math.random() * 512;
    const len = 80 + Math.random() * 340;
    const x = Math.random() * (512 - len);
    wctx.strokeStyle = i % 3 === 0 ? 'rgba(150, 104, 58, 0.16)' : 'rgba(255, 244, 224, 0.22)';
    wctx.lineWidth = 1 + Math.random() * 1.6;
    wctx.beginPath();
    wctx.moveTo(x, y);
    wctx.bezierCurveTo(x + len * 0.3, y + (Math.random() - 0.5) * 6, x + len * 0.7, y + (Math.random() - 0.5) * 6, x + len, y);
    wctx.stroke();
  }

  const woodTex = new THREE.CanvasTexture(woodCanvas);
  woodTex.colorSpace = THREE.SRGBColorSpace;
  woodTex.wrapS = THREE.RepeatWrapping;
  woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(6, 6);
  woodTex.anisotropy = maxAnisotropy;

  const deskGeo = new THREE.PlaneGeometry(80, 80);
  const deskMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.82,
    metalness: 0.02
  });
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.rotation.x = -Math.PI / 2;
  desk.position.y = -0.08;
  desk.receiveShadow = true;
  group.add(desk);

  // 2. Warm Cream Drafting & Soldering Mat (underneath Arduino & Breadboard)
  const matCanvas = document.createElement('canvas');
  matCanvas.width = 1024;
  matCanvas.height = 640;
  const mctx = matCanvas.getContext('2d');

  // Warm buttery drafting paper base
  mctx.fillStyle = '#fff9ee';
  mctx.fillRect(0, 0, 1024, 640);

  // Subtle 45-degree diamond grid lines
  mctx.strokeStyle = '#efe4cf';
  mctx.lineWidth = 1.6;
  for (let x = -640; x <= 1664; x += 48) {
    mctx.beginPath();
    mctx.moveTo(x, 0);
    mctx.lineTo(x + 640, 640);
    mctx.stroke();

    mctx.beginPath();
    mctx.moveTo(x, 640);
    mctx.lineTo(x + 640, 0);
    mctx.stroke();
  }

  // Warm stitched craft border
  mctx.strokeStyle = '#d4c3a3';
  mctx.lineWidth = 3;
  mctx.setLineDash([12, 8]);
  mctx.strokeRect(20, 20, 984, 600);
  mctx.setLineDash([]);

  // Outer trim line
  mctx.strokeStyle = '#c4b18f';
  mctx.lineWidth = 4;
  mctx.strokeRect(4, 4, 1016, 632);

  // Subtle corner alignment ticks & workbench title
  mctx.fillStyle = '#9b886b';
  mctx.font = '600 18px monospace';
  mctx.fillText('WORKBENCH MAT · 5V DC', 38, 604);

  const matTex = new THREE.CanvasTexture(matCanvas);
  matTex.colorSpace = THREE.SRGBColorSpace;
  matTex.anisotropy = maxAnisotropy;

  const matGeo = new THREE.BoxGeometry(19.2, 0.06, 11.4);
  const matBody = new THREE.Mesh(
    matGeo,
    [
      new THREE.MeshStandardMaterial({ color: 0xe6d7bc, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0xe6d7bc, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.9, metalness: 0.0 }),
      new THREE.MeshStandardMaterial({ color: 0xdccbb0, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0xe6d7bc, roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ color: 0xe6d7bc, roughness: 0.9 })
    ]
  );
  matBody.position.set(0.1, -0.04, 0);
  matBody.rotation.y = -0.55;
  matBody.receiveShadow = true;
  matBody.castShadow = true;
  addInkOutline(matBody, 25, 0x3b2f24, 0.55);
  group.add(matBody);

  return { group, deskMat };
}

export function createCoffeeMugProp() {
  const group = new THREE.Group();
  group.name = 'CozyCoffeeMug';

  // Ceramic body (warm terracotta-mustard glaze)
  const mugGeo = new THREE.CylinderGeometry(0.62, 0.56, 1.15, 28);
  const mugMat = new THREE.MeshStandardMaterial({
    color: 0xe07a5f,
    roughness: 0.34,
    metalness: 0.04
  });
  const mugBody = new THREE.Mesh(mugGeo, mugMat);
  mugBody.position.y = 0.58;
  mugBody.castShadow = true;
  mugBody.receiveShadow = true;
  addInkOutline(mugBody, 24, 0x261d17, 0.78);
  group.add(mugBody);

  // Cream ceramic inner rim
  const rimGeo = new THREE.TorusGeometry(0.58, 0.055, 12, 28);
  rimGeo.rotateX(Math.PI / 2);
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.3 });
  const rim = new THREE.Mesh(rimGeo, creamMat);
  rim.position.y = 1.14;
  group.add(rim);

  // Warm coffee liquid surface
  const coffeeGeo = new THREE.CircleGeometry(0.55, 24);
  coffeeGeo.rotateX(-Math.PI / 2);
  const coffeeMat = new THREE.MeshStandardMaterial({
    color: 0x4a2c1d,
    roughness: 0.14,
    metalness: 0.05
  });
  const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffee.position.y = 1.07;
  group.add(coffee);

  // Latte foam heart/swirl disc
  const foamGeo = new THREE.CircleGeometry(0.22, 18);
  foamGeo.rotateX(-Math.PI / 2);
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xe8cfb2 });
  const foam = new THREE.Mesh(foamGeo, foamMat);
  foam.position.set(0.06, 1.075, -0.04);
  group.add(foam);

  // Curved mug handle
  const handleGeo = new THREE.TorusGeometry(0.32, 0.07, 12, 20, Math.PI * 1.1);
  const handle = new THREE.Mesh(handleGeo, mugMat);
  handle.position.set(0.6, 0.62, 0);
  handle.rotation.z = -Math.PI / 2;
  handle.castShadow = true;
  group.add(handle);

  // Gentle rising steam wisps (animated softly in workspace loop)
  const steamGroup = new THREE.Group();
  const steamWisps = [];
  const wispMat = new THREE.MeshBasicMaterial({
    color: 0xfffaf0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false
  });
  for (let i = 0; i < 3; i++) {
    const wispGeo = new THREE.TorusGeometry(0.14 + i * 0.04, 0.024, 8, 18, Math.PI * 1.25);
    const wisp = new THREE.Mesh(wispGeo, wispMat.clone());
    wisp.position.set((i - 1) * 0.12, 1.35 + i * 0.28, 0);
    wisp.rotation.y = i * 1.1;
    steamGroup.add(wisp);
    steamWisps.push({ mesh: wisp, baseY: 1.32 + i * 0.22, phase: i * 2.1 });
  }
  group.add(steamGroup);

  function update(elapsed) {
    steamWisps.forEach(w => {
      const cycle = (elapsed * 0.55 + w.phase) % (Math.PI * 2);
      w.mesh.position.y = w.baseY + Math.sin(cycle) * 0.12 + (cycle / (Math.PI * 2)) * 0.32;
      w.mesh.position.x = Math.sin(cycle * 1.5) * 0.08;
      w.mesh.material.opacity = 0.28 * (0.5 + 0.5 * Math.sin(cycle));
    });
  }

  return { group, update };
}

export function createDraftingPencilProp() {
  const group = new THREE.Group();
  group.name = 'DraftingPencil';

  // Cedar/amber hexagonal shaft
  const shaftGeo = new THREE.CylinderGeometry(0.085, 0.085, 2.5, 6);
  shaftGeo.rotateZ(Math.PI / 2);
  const shaftMat = new THREE.MeshStandardMaterial({ color: 0xf4b942, roughness: 0.45 });
  const shaft = new THREE.Mesh(shaftGeo, shaftMat);
  shaft.position.y = 0.09;
  shaft.castShadow = true;
  addInkOutline(shaft, 22, 0x2a1f16, 0.72);
  group.add(shaft);

  // Brass ferrule
  const ferruleGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.24, 16);
  ferruleGeo.rotateZ(Math.PI / 2);
  const ferruleMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.75, roughness: 0.25 });
  const ferrule = new THREE.Mesh(ferruleGeo, ferruleMat);
  ferrule.position.set(-1.37, 0.09, 0);
  group.add(ferrule);

  // Pink eraser
  const eraserGeo = new THREE.CylinderGeometry(0.082, 0.082, 0.18, 16);
  eraserGeo.rotateZ(Math.PI / 2);
  const eraserMat = new THREE.MeshStandardMaterial({ color: 0xf28b82, roughness: 0.68 });
  const eraser = new THREE.Mesh(eraserGeo, eraserMat);
  eraser.position.set(-1.56, 0.09, 0);
  group.add(eraser);

  // Sharpened wood cone
  const coneGeo = new THREE.ConeGeometry(0.085, 0.34, 12);
  coneGeo.rotateZ(-Math.PI / 2);
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xe8c391, roughness: 0.7 });
  const cone = new THREE.Mesh(coneGeo, coneMat);
  cone.position.set(1.42, 0.09, 0);
  group.add(cone);

  // Graphite tip
  const tipGeo = new THREE.ConeGeometry(0.03, 0.12, 12);
  tipGeo.rotateZ(-Math.PI / 2);
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.35 });
  const tip = new THREE.Mesh(tipGeo, tipMat);
  tip.position.set(1.56, 0.09, 0);
  group.add(tip);

  return { group };
}

export function createSucculentPotProp() {
  const group = new THREE.Group();
  group.name = 'CozySucculent';

  // Terracotta pot
  const potGeo = new THREE.CylinderGeometry(0.62, 0.46, 0.72, 24);
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc86d51, roughness: 0.75 });
  const pot = new THREE.Mesh(potGeo, potMat);
  pot.position.y = 0.36;
  pot.castShadow = true;
  pot.receiveShadow = true;
  addInkOutline(pot, 24, 0x261d17, 0.72);
  group.add(pot);

  // Pot lip
  const lipGeo = new THREE.CylinderGeometry(0.67, 0.65, 0.14, 24);
  const lip = new THREE.Mesh(lipGeo, potMat);
  lip.position.y = 0.72;
  lip.castShadow = true;
  group.add(lip);

  // Rich soil disc
  const soilGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.05, 20);
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.95 });
  const soil = new THREE.Mesh(soilGeo, soilMat);
  soil.position.y = 0.74;
  group.add(soil);

  // Layered sage-emerald succulent rosette petals
  const leafMatOuter = new THREE.MeshStandardMaterial({ color: 0x4f9d69, roughness: 0.5 });
  const leafMatInner = new THREE.MeshStandardMaterial({ color: 0x6ec182, roughness: 0.45 });

  for (let ring = 0; ring < 2; ring++) {
    const count = ring === 0 ? 7 : 5;
    const radius = ring === 0 ? 0.28 : 0.14;
    const tilt = ring === 0 ? 0.85 : 0.45;
    const scale = ring === 0 ? 1.0 : 0.72;
    const mat = ring === 0 ? leafMatOuter : leafMatInner;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + ring * 0.4;
      const leafGeo = new THREE.ConeGeometry(0.14 * scale, 0.44 * scale, 8);
      const leaf = new THREE.Mesh(leafGeo, mat);
      leaf.position.set(Math.cos(angle) * radius, 0.84 + ring * 0.08, Math.sin(angle) * radius);
      leaf.rotation.z = -Math.cos(angle) * tilt;
      leaf.rotation.x = Math.sin(angle) * tilt;
      leaf.castShadow = true;
      group.add(leaf);
    }
  }

  return { group };
}

export function createMultimeterProp() {
  const group = new THREE.Group();
  group.name = 'CozyMultimeter';

  // 1. Yellow protective rubber holster
  const caseGeo = new THREE.BoxGeometry(1.8, 0.48, 2.6);
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.38,
    metalness: 0.05
  });
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  caseMesh.position.y = 0.24;
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  addInkOutline(caseMesh, 24, 0x27272a, 0.78);
  group.add(caseMesh);

  // 2. Dark charcoal faceplate
  const faceGeo = new THREE.BoxGeometry(1.62, 0.02, 2.42);
  const faceMat = new THREE.MeshStandardMaterial({
    color: 0x22262a,
    roughness: 0.65
  });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.y = 0.48;
  group.add(face);

  // 3. LCD screen with 5.00V readout
  const lcdCanvas = document.createElement('canvas');
  lcdCanvas.width = 256;
  lcdCanvas.height = 128;
  const lctx = lcdCanvas.getContext('2d');
  lctx.fillStyle = '#b9dfc4';
  lctx.fillRect(0, 0, 256, 128);
  lctx.strokeStyle = '#2d5a3c';
  lctx.lineWidth = 4;
  lctx.strokeRect(4, 4, 248, 120);

  lctx.fillStyle = '#1e3a29';
  lctx.font = 'bold 20px monospace';
  lctx.fillText('DC AUTO', 18, 32);

  lctx.font = 'bold 54px monospace';
  lctx.fillText('5.00V', 44, 94);

  const lcdTex = new THREE.CanvasTexture(lcdCanvas);
  lcdTex.colorSpace = THREE.SRGBColorSpace;

  const lcdGeo = new THREE.PlaneGeometry(1.35, 0.68);
  const lcdMat = new THREE.MeshBasicMaterial({ map: lcdTex });
  const lcd = new THREE.Mesh(lcdGeo, lcdMat);
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.set(0, 0.495, 0.72);
  group.add(lcd);

  // 4. Central rotary selector dial
  const dialGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.16, 24);
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.4
  });
  const dial = new THREE.Mesh(dialGeo, dialMat);
  dial.position.set(0, 0.54, -0.15);
  addInkOutline(dial, 20, 0x0f172a, 0.8);
  group.add(dial);

  // Pointer indicator notch on dial
  const notchGeo = new THREE.BoxGeometry(0.08, 0.17, 0.22);
  const notchMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const notch = new THREE.Mesh(notchGeo, notchMat);
  notch.position.set(0, 0.55, -0.26);
  group.add(notch);

  // 5. Banana jacks & probe leads (red & black)
  const jackRedGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12);
  const jackRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
  const jackRed = new THREE.Mesh(jackRedGeo, jackRedMat);
  jackRed.position.set(-0.35, 0.52, -0.85);
  group.add(jackRed);

  const jackBlackMat = new THREE.MeshStandardMaterial({ color: 0x18181b });
  const jackBlack = new THREE.Mesh(jackRedGeo, jackBlackMat);
  jackBlack.position.set(0.35, 0.52, -0.85);
  group.add(jackBlack);

  // Probe cables curving out gracefully onto the mat
  const redCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.52, -0.85),
    new THREE.Vector3(-0.6, 0.35, -1.3),
    new THREE.Vector3(-0.9, 0.12, -1.8),
    new THREE.Vector3(-0.4, 0.08, -2.4),
    new THREE.Vector3(0.1, 0.08, -2.8)
  ]);
  const redWireGeo = new THREE.TubeGeometry(redCurve, 28, 0.038, 8, false);
  const redWire = new THREE.Mesh(redWireGeo, jackRedMat);
  redWire.castShadow = true;
  group.add(redWire);

  const blackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.35, 0.52, -0.85),
    new THREE.Vector3(0.7, 0.35, -1.3),
    new THREE.Vector3(1.1, 0.12, -1.9),
    new THREE.Vector3(0.8, 0.08, -2.5),
    new THREE.Vector3(0.3, 0.08, -2.9)
  ]);
  const blackWireGeo = new THREE.TubeGeometry(blackCurve, 28, 0.038, 8, false);
  const blackWire = new THREE.Mesh(blackWireGeo, jackBlackMat);
  blackWire.castShadow = true;
  group.add(blackWire);

  return { group };
}

export function createMagnifyingGlassProp() {
  const group = new THREE.Group();
  group.name = 'CozyMagnifyingGlass';

  // Brass outer bezel ring
  const rimGeo = new THREE.TorusGeometry(0.78, 0.068, 14, 32);
  rimGeo.rotateX(Math.PI / 2);
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    metalness: 0.85,
    roughness: 0.22
  });
  const rim = new THREE.Mesh(rimGeo, brassMat);
  rim.position.y = 0.07;
  rim.castShadow = true;
  addInkOutline(rim, 24, 0x4a3b1a, 0.7);
  group.add(rim);

  // Clear glass lens with subtle reflection
  const lensGeo = new THREE.CylinderGeometry(0.74, 0.74, 0.02, 32);
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.05,
    metalness: 0.1
  });
  const lens = new THREE.Mesh(lensGeo, lensMat);
  lens.position.y = 0.07;
  group.add(lens);

  // Brass ferrule neck
  const neckGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.32, 16);
  neckGeo.rotateZ(Math.PI / 2);
  const neck = new THREE.Mesh(neckGeo, brassMat);
  neck.position.set(0.92, 0.07, 0);
  group.add(neck);

  // Polished wood handle with brass end-cap
  const handleGeo = new THREE.CylinderGeometry(0.095, 0.08, 1.45, 16);
  handleGeo.rotateZ(Math.PI / 2);
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.4
  });
  const handle = new THREE.Mesh(handleGeo, woodMat);
  handle.position.set(1.78, 0.07, 0);
  handle.castShadow = true;
  addInkOutline(handle, 22, 0x27190f, 0.7);
  group.add(handle);

  const endCapGeo = new THREE.SphereGeometry(0.1, 16, 12);
  const endCap = new THREE.Mesh(endCapGeo, brassMat);
  endCap.position.set(2.52, 0.07, 0);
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

  // Buttery grid paper
  nctx.fillStyle = '#fffdf5';
  nctx.fillRect(0, 0, 512, 640);

  // Light blue-gray 5mm grid
  nctx.strokeStyle = '#e2e8f0';
  nctx.lineWidth = 1.2;
  for (let x = 0; x <= 512; x += 32) {
    nctx.beginPath();
    nctx.moveTo(x, 0);
    nctx.lineTo(x, 640);
    nctx.stroke();
  }
  for (let y = 0; y <= 640; y += 32) {
    nctx.beginPath();
    nctx.moveTo(0, y);
    nctx.lineTo(512, y);
    nctx.stroke();
  }

  // Margin line
  nctx.strokeStyle = '#fca5a5';
  nctx.lineWidth = 2;
  nctx.beginPath();
  nctx.moveTo(56, 0);
  nctx.lineTo(56, 640);
  nctx.stroke();

  // Hand-drawn circuit schematic in pencil ink
  nctx.strokeStyle = '#334155';
  nctx.lineWidth = 4;
  nctx.lineCap = 'round';
  nctx.lineJoin = 'round';

  // Draw Resistor zigzag
  nctx.beginPath();
  nctx.moveTo(140, 160);
  nctx.lineTo(200, 160);
  nctx.lineTo(215, 130);
  nctx.lineTo(245, 190);
  nctx.lineTo(275, 130);
  nctx.lineTo(305, 190);
  nctx.lineTo(320, 160);
  nctx.lineTo(380, 160);
  nctx.stroke();

  // Draw LED diode symbol
  nctx.beginPath();
  nctx.moveTo(260, 260);
  nctx.lineTo(260, 340);
  nctx.stroke();
  nctx.beginPath();
  nctx.moveTo(220, 300);
  nctx.lineTo(260, 275);
  nctx.lineTo(260, 325);
  nctx.closePath();
  nctx.fillStyle = '#ef4444';
  nctx.fill();
  nctx.stroke();

  // LED photon arrows
  nctx.beginPath();
  nctx.moveTo(275, 265);
  nctx.lineTo(305, 235);
  nctx.moveTo(290, 275);
  nctx.lineTo(320, 245);
  nctx.stroke();

  // Ground symbol
  nctx.beginPath();
  nctx.moveTo(260, 340);
  nctx.lineTo(260, 380);
  nctx.moveTo(230, 380);
  nctx.lineTo(290, 380);
  nctx.moveTo(240, 395);
  nctx.lineTo(280, 395);
  nctx.moveTo(250, 410);
  nctx.lineTo(270, 410);
  nctx.stroke();

  // Handwritten notes
  nctx.fillStyle = '#475569';
  nctx.font = '600 24px monospace';
  nctx.fillText('OHM LAW: V = I × R', 110, 470);
  nctx.font = '500 18px monospace';
  nctx.fillText('5V · 220Ω -> 14mA LED', 120, 510);

  const nbTex = new THREE.CanvasTexture(nbCanvas);
  nbTex.colorSpace = THREE.SRGBColorSpace;

  const nbGeo = new THREE.BoxGeometry(2.8, 0.06, 3.5);
  const nbMat = [
    new THREE.MeshStandardMaterial({ color: 0xd8c29d }),
    new THREE.MeshStandardMaterial({ color: 0xd8c29d }),
    new THREE.MeshStandardMaterial({ map: nbTex, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0xb5976b }),
    new THREE.MeshStandardMaterial({ color: 0xd8c29d }),
    new THREE.MeshStandardMaterial({ color: 0xd8c29d })
  ];
  const notebook = new THREE.Mesh(nbGeo, nbMat);
  notebook.position.y = 0.03;
  notebook.castShadow = true;
  notebook.receiveShadow = true;
  addInkOutline(notebook, 22, 0x3b2d1f, 0.65);
  group.add(notebook);

  // Pencil resting on notebook
  const pencilGeo = new THREE.CylinderGeometry(0.045, 0.045, 2.2, 6);
  pencilGeo.rotateZ(Math.PI / 2.3);
  const pencilMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35 });
  const pen = new THREE.Mesh(pencilGeo, pencilMat);
  pen.position.set(0.25, 0.1, -0.2);
  pen.castShadow = true;
  group.add(pen);

  // 2. Brass Ruler
  const rulerCanvas = document.createElement('canvas');
  rulerCanvas.width = 512;
  rulerCanvas.height = 64;
  const rctx = rulerCanvas.getContext('2d');
  rctx.fillStyle = '#d4af37';
  rctx.fillRect(0, 0, 512, 64);
  rctx.strokeStyle = '#5a4610';
  rctx.lineWidth = 2;
  for (let x = 8; x < 504; x += 16) {
    const isMajor = x % 64 === 8;
    const h = isMajor ? 28 : 14;
    rctx.beginPath();
    rctx.moveTo(x, 0);
    rctx.lineTo(x, h);
    rctx.stroke();
  }
  const rulerTex = new THREE.CanvasTexture(rulerCanvas);
  rulerTex.colorSpace = THREE.SRGBColorSpace;

  const rulerGeo = new THREE.BoxGeometry(4.2, 0.025, 0.52);
  const rulerMat = new THREE.MeshStandardMaterial({
    map: rulerTex,
    metalness: 0.8,
    roughness: 0.28
  });
  const ruler = new THREE.Mesh(rulerGeo, rulerMat);
  ruler.position.set(-1.8, 0.02, 1.4);
  ruler.rotation.y = 0.22;
  ruler.castShadow = true;
  addInkOutline(ruler, 22, 0x47360e, 0.7);
  group.add(ruler);

  return { group };
}

export function createPliersAndSolderProp() {
  const group = new THREE.Group();
  group.name = 'CozyPliersAndSolder';

  // 1. Wire Stripper / Pliers
  const pliersGroup = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc8d3de,
    metalness: 0.88,
    roughness: 0.22
  });
  const redGripMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.52
  });

  // Jaws
  const jaw1Geo = new THREE.ConeGeometry(0.16, 0.82, 4);
  jaw1Geo.rotateZ(Math.PI / 1.85);
  const jaw1 = new THREE.Mesh(jaw1Geo, steelMat);
  jaw1.position.set(0.35, 0.06, 0.08);
  jaw1.castShadow = true;
  pliersGroup.add(jaw1);

  const jaw2Geo = new THREE.ConeGeometry(0.16, 0.82, 4);
  jaw2Geo.rotateZ(Math.PI / 2.15);
  const jaw2 = new THREE.Mesh(jaw2Geo, steelMat);
  jaw2.position.set(0.35, 0.06, -0.08);
  jaw2.castShadow = true;
  pliersGroup.add(jaw2);

  // Pivot screw
  const screwGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12);
  const screw = new THREE.Mesh(screwGeo, steelMat);
  screw.position.set(0, 0.07, 0);
  pliersGroup.add(screw);

  // Red rubber-coated handles
  const handle1Geo = new THREE.CylinderGeometry(0.09, 0.06, 1.4, 12);
  handle1Geo.rotateZ(-Math.PI / 2.4);
  const h1 = new THREE.Mesh(handle1Geo, redGripMat);
  h1.position.set(-0.7, 0.07, 0.28);
  h1.castShadow = true;
  pliersGroup.add(h1);

  const handle2Geo = new THREE.CylinderGeometry(0.09, 0.06, 1.4, 12);
  handle2Geo.rotateZ(-Math.PI / 1.6);
  const h2 = new THREE.Mesh(handle2Geo, redGripMat);
  h2.position.set(-0.7, 0.07, -0.28);
  h2.castShadow = true;
  pliersGroup.add(h2);

  pliersGroup.position.set(0, 0, 0);
  pliersGroup.rotation.y = -0.35;
  group.add(pliersGroup);

  // 2. Brass Solder Spool with coiled silver wire
  const spoolGroup = new THREE.Group();
  const brassFlangeMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    metalness: 0.78,
    roughness: 0.28
  });
  const solderWireMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.18
  });

  // Top and bottom flanges
  const flangeGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24);
  const bFlange = new THREE.Mesh(flangeGeo, brassFlangeMat);
  bFlange.position.y = 0.03;
  bFlange.castShadow = true;
  spoolGroup.add(bFlange);

  const tFlange = new THREE.Mesh(flangeGeo, brassFlangeMat);
  tFlange.position.y = 0.68;
  tFlange.castShadow = true;
  spoolGroup.add(tFlange);

  // Wound solder core
  const coreGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.6, 24);
  const core = new THREE.Mesh(coreGeo, solderWireMat);
  core.position.y = 0.36;
  core.castShadow = true;
  addInkOutline(core, 22, 0x475569, 0.65);
  spoolGroup.add(core);

  // Loose solder strand peeling off
  const solderLeadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.52, 0.36, 0),
    new THREE.Vector3(0.85, 0.22, 0.2),
    new THREE.Vector3(1.15, 0.05, 0.1),
    new THREE.Vector3(1.45, 0.02, 0.35)
  ]);
  const leadGeo = new THREE.TubeGeometry(solderLeadCurve, 20, 0.028, 8, false);
  const solderLead = new THREE.Mesh(leadGeo, solderWireMat);
  solderLead.castShadow = true;
  spoolGroup.add(solderLead);

  spoolGroup.position.set(-2.2, 0, 1.6);
  group.add(spoolGroup);

  return { group };
}

export function createLooseComponentsAndRibbonProp() {
  const group = new THREE.Group();
  group.name = 'CozyLooseComponents';

  // 1. Resistor pack card (kraft paper card with 5 axial resistors)
  const cardGeo = new THREE.BoxGeometry(1.6, 0.015, 1.1);
  const cardMat = new THREE.MeshStandardMaterial({ color: 0xebd5b3, roughness: 0.85 });
  const card = new THREE.Mesh(cardGeo, cardMat);
  card.position.set(0, 0.01, 0);
  card.castShadow = true;
  group.add(card);

  const resBodyGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.32, 10);
  resBodyGeo.rotateZ(Math.PI / 2);
  const resMat = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const res = new THREE.Mesh(resBodyGeo, resMat);
    res.position.set(-0.6 + i * 0.3, 0.035, 0);
    group.add(res);
  }

  // 2. Loose LEDs card (red and green)
  const ledCardGeo = new THREE.BoxGeometry(0.9, 0.015, 0.8);
  const ledCard = new THREE.Mesh(ledCardGeo, cardMat);
  ledCard.position.set(-1.8, 0.01, 0.8);
  ledCard.rotation.y = 0.32;
  group.add(ledCard);

  const redLedGeo = new THREE.SphereGeometry(0.09, 12, 12);
  const redLedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.2 });
  const rLed = new THREE.Mesh(redLedGeo, redLedMat);
  rLed.position.set(-1.95, 0.06, 0.8);
  group.add(rLed);

  const greenLedMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2 });
  const gLed = new THREE.Mesh(redLedGeo, greenLedMat);
  gLed.position.set(-1.65, 0.06, 0.8);
  group.add(gLed);

  // 3. Jumper wire ribbon fan (red, cyan, green wires)
  const ribbonCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.8, 0.02, -0.4),
    new THREE.Vector3(1.3, 0.06, -0.1),
    new THREE.Vector3(1.8, 0.02, 0.2)
  ]);
  const ribbon1 = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve1, 16, 0.032, 6, false),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  ribbon1.castShadow = true;
  group.add(ribbon1);

  const ribbonCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.8, 0.02, -0.32),
    new THREE.Vector3(1.3, 0.06, -0.02),
    new THREE.Vector3(1.8, 0.02, 0.28)
  ]);
  const ribbon2 = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve2, 16, 0.032, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4 })
  );
  ribbon2.castShadow = true;
  group.add(ribbon2);

  const ribbonCurve3 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.8, 0.02, -0.24),
    new THREE.Vector3(1.3, 0.06, 0.06),
    new THREE.Vector3(1.8, 0.02, 0.36)
  ]);
  const ribbon3 = new THREE.Mesh(
    new THREE.TubeGeometry(ribbonCurve3, 16, 0.032, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 })
  );
  ribbon3.castShadow = true;
  group.add(ribbon3);

  return { group };
}

export function createOrangeUsbCableProp() {
  const group = new THREE.Group();
  group.name = 'CozyUsbCable';

  // Shiny metal connector plug entering Uno USB port cavity
  const plugGeo = new THREE.BoxGeometry(0.5, 0.52, 0.65);
  const plugMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, metalness: 0.9, roughness: 0.15 });
  const plug = new THREE.Mesh(plugGeo, plugMat);
  plug.position.set(0.15, 0.58, 0);
  group.add(plug);

  // Molded black connector boot right outside the USB port
  const bootGeo = new THREE.BoxGeometry(0.85, 0.68, 0.78);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const boot = new THREE.Mesh(bootGeo, bootMat);
  boot.position.set(-0.5, 0.58, 0);
  boot.castShadow = true;
  addInkOutline(boot, 20, 0x0f172a, 0.8);
  group.add(boot);

  // Thick orange silicone cable curving smoothly off to the right desk edge
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.95, 0.58, 0),
    new THREE.Vector3(-1.8, 0.52, 0.25),
    new THREE.Vector3(-3.2, 0.32, 0.9),
    new THREE.Vector3(-4.8, 0.15, 1.8),
    new THREE.Vector3(-6.8, 0.08, 2.8)
  ]);
  const cableGeo = new THREE.TubeGeometry(cableCurve, 32, 0.11, 10, false);
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.42
  });
  const cable = new THREE.Mesh(cableGeo, cableMat);
  cable.castShadow = true;
  group.add(cable);

  return { group };
}
