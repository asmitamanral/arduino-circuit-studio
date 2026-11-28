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
  matBody.rotation.y = 0.52;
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
