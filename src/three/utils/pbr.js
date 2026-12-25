import * as THREE from 'three';

/**
 * Procedural PBR Texture, Normal Map, Sprite & Filmic Colour Grading Utilities
 * All textures are generated 100% procedurally with zero external asset requests.
 */

const cache = new Map();

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Converts a grayscale heightmap canvas into a tangent-space normal map DataTexture.
 * Uses Sobel gradients with wrapping so tiled textures remain completely seamless.
 */
export function heightCanvasToNormalMap(canvas, strength = 2.0, repeatX = 1, repeatY = 1, maxAnisotropy = 8) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  const src = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br) - (tl + 2 * l + bl);
      const dY = (bl + 2 * b + br) - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const idx = (y * w + x) * 4;
      out[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      out[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      out[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      out[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial Gaussian glow sprite texture for GPU particle systems
 */
export function getSoftGlowSpriteTexture() {
  if (cache.has('glowSprite')) return cache.get('glowSprite');

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.22, 'rgba(255, 248, 232, 0.82)');
  grad.addColorStop(0.55, 'rgba(255, 235, 195, 0.28)');
  grad.addColorStop(1.0, 'rgba(255, 235, 195, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set('glowSprite', tex);
  return tex;
}

/**
 * Crisp optical star/halo flare sprite for lit LEDs and desk lamp bulb
 */
export function getLensFlareSpriteTexture() {
  if (cache.has('lensFlare')) return cache.get('lensFlare');

  const size = 192;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const core = ctx.createRadialGradient(c, c, 0, c, c, c);
  core.addColorStop(0.0, 'rgba(255,255,255,0.95)');
  core.addColorStop(0.14, 'rgba(255,252,240,0.68)');
  core.addColorStop(0.42, 'rgba(255,244,218,0.18)');
  core.addColorStop(1.0, 'rgba(255,244,218,0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal & vertical optical streaks
  ctx.save();
  ctx.translate(c, c);
  for (let i = 0; i < 2; i++) {
    const g = ctx.createLinearGradient(-c, 0, c, 0);
    g.addColorStop(0.0, 'rgba(255,255,255,0)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.18)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.52)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.18)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-c, -2.5, size, 5);
    ctx.rotate(Math.PI / 2);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set('lensFlare', tex);
  return tex;
}

/**
 * Procedural brushed metal bump + normal + roughness maps
 */
export function getBrushedMetalMaps(maxAnisotropy = 8) {
  if (cache.has('brushedMetal')) return cache.get('brushedMetal');

  const rand = seededRandom(4207);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    const shade = 108 + Math.floor(rand() * 48);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 420; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 28 + rand() * 110;
    const alpha = 0.08 + rand() * 0.16;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(32,32,32,${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(canvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAnisotropy;

  const normalMap = heightCanvasToNormalMap(canvas, 1.35, 2, 2, maxAnisotropy);

  // Roughness map biased smooth-brushed (0.14..0.34)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');
  rctx.drawImage(canvas, 0, 0);
  const rImg = rctx.getImageData(0, 0, size, size);
  for (let i = 0; i < rImg.data.length; i += 4) {
    const v = 42 + Math.floor((rImg.data[i] / 255) * 48);
    rImg.data[i] = v;
    rImg.data[i + 1] = v;
    rImg.data[i + 2] = v;
  }
  rctx.putImageData(rImg, 0, 0);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = maxAnisotropy;

  const result = { bumpMap, normalMap, roughnessMap };
  cache.set('brushedMetal', result);
  return result;
}

/**
 * Procedural matte micro-grain bump map (ABS plastic / fiberglass FR4 / ceramic)
 */
export function getMicroGrainMap(repeat = 4) {
  const key = `microGrain_${repeat}`;
  if (cache.has(key)) return cache.get(key);

  const rand = seededRandom(1337 + repeat * 31);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = 114 + Math.floor(rand() * 30);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  cache.set(key, tex);
  return tex;
}

/**
 * Subtle woven rubber/cardstock normal map for the drafting mat surface
 */
export function getFabricWeaveNormalMap(repeatX = 10, repeatY = 6, maxAnisotropy = 8) {
  const key = `fabricWeave_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const step = 8;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const even = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = even ? '#9b9b9b' : '#686868';
      ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      ctx.fillStyle = even ? '#b5b5b5' : '#585858';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
    }
  }

  const normalMap = heightCanvasToNormalMap(canvas, 0.85, repeatX, repeatY, maxAnisotropy);
  cache.set(key, normalMap);
  return normalMap;
}

/**
 * Procedural oak wood grain roughness + normal map matching the 4-plank layout
 */
export function getWoodGrainMaps(maxAnisotropy = 8) {
  if (cache.has('woodMaps')) return cache.get('woodMaps');

  const rand = seededRandom(8842);
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#a4a4a4';
  ctx.fillRect(0, 0, size, size);

  // Deep recessed plank bevel seams (darker height = recessed, rougher)
  for (let p = 0; p < 4; p++) {
    const y0 = p * 128;
    ctx.fillStyle = '#222222';
    ctx.fillRect(0, y0, size, 3);
    ctx.fillStyle = '#686868';
    ctx.fillRect(0, y0 + 3, size, 2);
    ctx.fillStyle = '#d4d4d4';
    ctx.fillRect(0, y0 + 5, size, 2);
  }

  // Organic wood fibers & pores
  for (let i = 0; i < 320; i++) {
    const y = rand() * size;
    const len = 70 + rand() * 360;
    const x = rand() * (size - len);
    const wave = (rand() - 0.5) * 9;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(65,65,65,0.42)' : i % 2 === 0 ? 'rgba(218,218,218,0.34)' : 'rgba(115,115,115,0.28)';
    ctx.lineWidth = 0.9 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + len * 0.33, y + wave, x + len * 0.66, y - wave, x + len, y + wave * 0.25);
    ctx.stroke();
  }

  const normalMap = heightCanvasToNormalMap(canvas, 2.2, 5, 5, maxAnisotropy);

  // Roughness: plank seams are matte (235), varnished ridges are satin-smooth (110..165)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d');
  rctx.drawImage(canvas, 0, 0);
  const rImg = rctx.getImageData(0, 0, size, size);
  for (let i = 0; i < rImg.data.length; i += 4) {
    const h = rImg.data[i] / 255;
    const r = h < 0.22 ? 236 : Math.round(182 - h * 68);
    rImg.data[i] = r;
    rImg.data[i + 1] = r;
    rImg.data[i + 2] = r;
  }
  rctx.putImageData(rImg, 0, 0);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(5, 5);
  roughnessMap.anisotropy = maxAnisotropy;

  const result = { roughnessMap, normalMap };
  cache.set('woodMaps', result);
  return result;
}

export function getWoodGrainRoughnessMap(maxAnisotropy = 8) {
  return getWoodGrainMaps(maxAnisotropy).roughnessMap;
}

/**
 * Procedural natural cork albedo + normal map for coffee mug coaster
 */
export function getCorkTextures(maxAnisotropy = 8) {
  if (cache.has('corkTex')) return cache.get('corkTex');

  const rand = seededRandom(5519);
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c49154';
  ctx.fillRect(0, 0, size, size);

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hctx = hCanvas.getContext('2d');
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  const tones = ['#a67139', '#b88246', '#d4a369', '#8e5c2b', '#c9975a'];
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rw = 4 + rand() * 14;
    const rh = 3 + rand() * 10;
    const ang = rand() * Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const g = Math.floor(65 + rand() * 130);
    hctx.save();
    hctx.translate(x, y);
    hctx.rotate(ang);
    hctx.fillStyle = `rgb(${g},${g},${g})`;
    hctx.beginPath();
    hctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
    hctx.fill();
    hctx.restore();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormalMap(hCanvas, 1.8, 1, 1, maxAnisotropy);

  const res = { map, normalMap };
  cache.set('corkTex', res);
  return res;
}

/**
 * Procedural porous terracotta clay albedo + normal map
 */
export function getTerracottaTextures(maxAnisotropy = 8) {
  if (cache.has('terracottaTex')) return cache.get('terracottaTex');

  const rand = seededRandom(7321);
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#cf6b49');
  grad.addColorStop(0.55, '#bf5c3d');
  grad.addColorStop(1, '#a64d32');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hctx = hCanvas.getContext('2d');
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 2.2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,210,185,0.09)' : 'rgba(92,36,20,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    const g = i % 2 === 0 ? 155 : 96;
    hctx.fillStyle = `rgb(${g},${g},${g})`;
    hctx.fillRect(x, y, r * 1.4, r * 1.4);
  }
  // Subtle mineral salt ring near bottom rim
  ctx.fillStyle = 'rgba(245,230,210,0.12)';
  ctx.fillRect(0, size * 0.78, size, 18);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormalMap(hCanvas, 1.5, 2, 1, maxAnisotropy);

  const res = { map, normalMap };
  cache.set('terracottaTex', res);
  return res;
}

/**
 * Rich turned walnut wood grain for magnifying glass handle
 */
export function getWalnutWoodMap(maxAnisotropy = 8) {
  if (cache.has('walnutTex')) return cache.get('walnutTex');

  const rand = seededRandom(9921);
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#533019';
  ctx.fillRect(0, 0, size, size);

  const hCanvas = document.createElement('canvas');
  hCanvas.width = size;
  hCanvas.height = size;
  const hctx = hCanvas.getContext('2d');
  hctx.fillStyle = '#808080';
  hctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 120; i++) {
    const x = rand() * size;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(30,15,6,0.45)' : 'rgba(128,80,44,0.32)';
    ctx.lineWidth = 1 + rand() * 3.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (rand() - 0.5) * 18, size * 0.33, x + (rand() - 0.5) * 18, size * 0.66, x, size);
    ctx.stroke();

    const g = i % 3 === 0 ? 92 : 162;
    hctx.strokeStyle = `rgb(${g},${g},${g})`;
    hctx.lineWidth = 2;
    hctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;
  const normalMap = heightCanvasToNormalMap(hCanvas, 1.4, 1, 1, maxAnisotropy);

  const res = { map, normalMap };
  cache.set('walnutTex', res);
  return res;
}

/**
 * Diamond-weave braided nylon sleeve normal map for USB cable
 */
export function getBraidedCableNormalMap(repeatX = 18, repeatY = 2, maxAnisotropy = 8) {
  const key = `braided_${repeatX}_${repeatY}`;
  if (cache.has(key)) return cache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#404040';
  ctx.fillRect(0, 0, size, size);

  ctx.lineWidth = 7;
  for (let i = -size; i < size * 2; i += 20) {
    ctx.strokeStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.strokeStyle = '#b4b4b4';
    ctx.beginPath();
    ctx.moveTo(i, size);
    ctx.lineTo(i + size, 0);
    ctx.stroke();
  }

  const normalMap = heightCanvasToNormalMap(canvas, 2.2, repeatX, repeatY, maxAnisotropy);
  cache.set(key, normalMap);
  return normalMap;
}

/**
 * Horizontal wound wire normal map for solder spool core
 */
export function getSolderCoilNormalMap(repeatX = 2, repeatY = 1, maxAnisotropy = 8) {
  if (cache.has('solderCoil')) return cache.get('solderCoil');

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rows = 28;
  const rowH = size / rows;

  for (let i = 0; i < rows; i++) {
    const y = i * rowH;
    const g = ctx.createLinearGradient(0, y, 0, y + rowH);
    g.addColorStop(0.0, '#181818');
    g.addColorStop(0.2, '#b0b0b0');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.8, '#b0b0b0');
    g.addColorStop(1.0, '#181818');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, size, rowH + 0.5);
  }

  const normalMap = heightCanvasToNormalMap(canvas, 2.8, repeatX, repeatY, maxAnisotropy);
  cache.set('solderCoil', normalMap);
  return normalMap;
}

/**
 * Cross-hatched acoustic steel wire mesh texture for HC-SR04 ultrasonic sensors
 */
export function getUltrasonicMeshTexture(maxAnisotropy = 8) {
  if (cache.has('sonarMesh')) return cache.get('sonarMesh');

  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 3;
  for (let i = 0; i <= size; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(226,232,240,0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= size; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i - 1, 0);
    ctx.lineTo(i - 1, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  cache.set('sonarMesh', tex);
  return tex;
}

/**
 * Espresso crema & latte art rosetta heart texture
 */
export function getLatteArtTexture(maxAnisotropy = 8) {
  if (cache.has('latteArt')) return cache.get('latteArt');

  const size = 256;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Rich radial espresso crema
  const bg = ctx.createRadialGradient(c, c, 12, c, c, c);
  bg.addColorStop(0.0, '#7c4828');
  bg.addColorStop(0.55, '#593018');
  bg.addColorStop(0.88, '#3b1c0c');
  bg.addColorStop(1.0, '#291207');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Outer creamy microfoam halo
  ctx.strokeStyle = 'rgba(244, 224, 198, 0.32)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(c, c, c * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Tulip / rosetta latte foam hearts
  const drawTulipLayer = (cy, rx, ry, alpha) => {
    ctx.fillStyle = `rgba(252, 243, 230, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(c, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(110, 62, 32, 0.55)';
    ctx.beginPath();
    ctx.ellipse(c, cy - ry * 0.55, rx * 0.52, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawTulipLayer(c + 24, 62, 34, 0.88);
  drawTulipLayer(c + 2, 48, 28, 0.92);
  drawTulipLayer(c - 22, 34, 22, 0.95);

  // Delicate center pour stem
  ctx.strokeStyle = 'rgba(255, 248, 238, 0.92)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(c, c - 46);
  ctx.lineTo(c, c + 64);
  ctx.stroke();

  // Small heart top
  ctx.fillStyle = 'rgba(255, 249, 240, 0.96)';
  ctx.beginPath();
  ctx.arc(c - 11, c - 44, 12, 0, Math.PI * 2);
  ctx.arc(c + 11, c - 44, 12, 0, Math.PI * 2);
  ctx.moveTo(c - 22, c - 39);
  ctx.lineTo(c, c - 14);
  ctx.lineTo(c + 22, c - 39);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  cache.set('latteArt', tex);
  return tex;
}

/**
 * Custom Filmic Colour Grading Post-Processing Shader
 * Provides warm split-toning, contrast S-curve, saturation polish, subtle micro-clarity,
 * and gentle photographic vignette.
 */
export const FilmicColorGradingShader = {
  uniforms: {
    tDiffuse: { value: null },
    uContrast: { value: 1.06 },
    uSaturation: { value: 1.09 },
    uWarmth: { value: 0.042 },
    uShadowLift: { value: new THREE.Vector3(0.012, 0.007, 0.002) },
    uHighlightTint: { value: new THREE.Vector3(1.03, 1.00, 0.95) },
    uVignette: { value: 0.16 },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uClarity: { value: 0.18 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uWarmth;
    uniform vec3 uShadowLift;
    uniform vec3 uHighlightTint;
    uniform float uVignette;
    uniform vec2 uResolution;
    uniform float uClarity;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = texel.rgb;

      // Subtle micro-contrast sharpening for crisp silkscreen, pins & ink edges
      if (uClarity > 0.001) {
        vec2 px = 1.0 / max(uResolution, vec2(1.0));
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, px.y)).rgb;
        vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, px.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(px.x, 0.0)).rgb;
        vec3 w = texture2D(tDiffuse, vUv - vec2(px.x, 0.0)).rgb;
        vec3 blur = (n + s + e + w) * 0.25;
        col += (col - blur) * uClarity;
      }

      // Subtle warm highlight/shadow balance
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col += uShadowLift * (1.0 - smoothstep(0.0, 0.45, luma));
      col *= mix(vec3(1.0), uHighlightTint, smoothstep(0.35, 1.0, luma));

      // Warm temperature shift
      col.r += uWarmth * 0.45;
      col.g += uWarmth * 0.15;
      col.b -= uWarmth * 0.35;

      // Contrast around mid-gray
      col = (col - 0.5) * uContrast + 0.5;

      // Saturation adjustment
      float newLuma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(newLuma), col, uSaturation);

      // Gentle photographic vignette
      vec2 centered = vUv - 0.5;
      float dist = dot(centered, centered);
      col *= 1.0 - dist * uVignette;

      gl_FragColor = vec4(max(col, 0.0), texel.a);
    }
  `
};

/**
 * Soft billowing smoke puff sprite texture for short-circuit / magic-smoke effects
 */
export function getSmokePuffSpriteTexture() {
  if (cache.has('smokePuff')) return cache.get('smokePuff');

  const rand = seededRandom(31415);
  const size = 128;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < 6; i++) {
    const ox = (rand() - 0.5) * 28;
    const oy = (rand() - 0.5) * 28;
    const r = 34 + rand() * 18;
    const g = ctx.createRadialGradient(c + ox, c + oy, 4, c + ox, c + oy, r);
    g.addColorStop(0.0, 'rgba(180, 184, 192, 0.55)');
    g.addColorStop(0.55, 'rgba(128, 132, 140, 0.24)');
    g.addColorStop(1.0, 'rgba(90, 94, 102, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c + ox, c + oy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set('smokePuff', tex);
  return tex;
}

/**
 * Soft angled sunlit window-pane & venetian blind shadow gobo texture
 */
export function getWindowGoboTexture() {
  if (cache.has('windowGobo')) return cache.get('windowGobo');

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = 'rgba(42, 28, 14, 0.16)';

  // Outer soft window frame shadow
  ctx.fillRect(0, 0, size, 48);
  ctx.fillRect(0, size - 48, size, 48);
  ctx.fillRect(0, 0, 56, size);
  ctx.fillRect(size - 56, 0, 56, size);

  // Mullion crossbars
  ctx.fillRect(size / 2 - 14, 0, 28, size);
  ctx.fillRect(0, size / 2 - 12, size, 24);

  // Soft venetian slat stripes inside window panes
  ctx.fillStyle = 'rgba(54, 34, 16, 0.08)';
  for (let y = 56; y < size - 56; y += 26) {
    ctx.fillRect(56, y, size - 112, 8);
  }

  // Soften edges with radial blur feel using a second feathered pass
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = size;
  blurCanvas.height = size;
  const bctx = blurCanvas.getContext('2d');
  bctx.filter = 'blur(8px)';
  bctx.drawImage(canvas, 0, 0);

  const tex = new THREE.CanvasTexture(blurCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  cache.set('windowGobo', tex);
  return tex;
}

/**
 * Lightweight Macro Tilt-Shift Depth-of-Field ShaderPass
 * Keeps the central workbench subject razor sharp while softly blurring the
 * foreground and distant oak desk edges for editorial macro photography.
 */
export const MacroTiltShiftShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1280, 720) },
    uFocusY: { value: 0.48 },
    uFocusBand: { value: 0.24 },
    uStrength: { value: 0.0 }
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uFocusY;
    uniform float uFocusBand;
    uniform float uStrength;
    varying vec2 vUv;

    void main() {
      if (uStrength <= 0.001) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }

      float dy = abs(vUv.y - uFocusY);
      float blurAmt = smoothstep(uFocusBand, uFocusBand + 0.34, dy) * uStrength;
      if (blurAmt <= 0.001) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        return;
      }

      vec2 texel = (1.0 / max(uResolution, vec2(1.0))) * (blurAmt * 3.8);
      vec4 sum = texture2D(tDiffuse, vUv) * 0.22;
      sum += texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)) * 0.12;
      sum += texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)) * 0.12;
      sum += texture2D(tDiffuse, vUv + vec2(0.0, texel.y)) * 0.12;
      sum += texture2D(tDiffuse, vUv - vec2(0.0, texel.y)) * 0.12;
      sum += texture2D(tDiffuse, vUv + vec2(texel.x, texel.y) * 0.72) * 0.075;
      sum += texture2D(tDiffuse, vUv + vec2(-texel.x, texel.y) * 0.72) * 0.075;
      sum += texture2D(tDiffuse, vUv + vec2(texel.x, -texel.y) * 0.72) * 0.075;
      sum += texture2D(tDiffuse, vUv + vec2(-texel.x, -texel.y) * 0.72) * 0.075;

      gl_FragColor = sum;
    }
  `
};

