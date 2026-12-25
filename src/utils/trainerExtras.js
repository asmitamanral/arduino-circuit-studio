/**
 * Ardence Digital Trainer Extras (zero external dependencies!)
 * - Synthesized Web Audio tactile SFX (switch click, Dupont snap, relay clunk, buzz, chime)
 * - Interactive 2/3-variable K-Map Simplifier Sidekick
 * - DIP-14 Internal Pinout X-Ray SVG renderer
 * - One-Click Printable Engineering Lab Report generator
 * - Shareable Circuit URL encoder / decoder
 */

let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export const sfx = {
  muted: false,
  tone(freq = 600, dur = 0.04, type = 'triangle', gainVal = 0.07) {
    if (this.muted) return;
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.65), now + dur);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  },
  switchClick(on = true) { this.tone(on ? 920 : 620, 0.032, 'square', 0.035); },
  wireSnap() { this.tone(1350, 0.045, 'triangle', 0.06); },
  powerClunk(on = true) { this.tone(on ? 220 : 120, 0.09, 'sawtooth', 0.055); },
  buzzAlert() { this.tone(150, 0.24, 'sawtooth', 0.08); },
  chime() {
    if (this.muted) return;
    this.tone(587, 0.09, 'sine', 0.06);
    setTimeout(() => this.tone(880, 0.14, 'sine', 0.06), 80);
  }
};

export function renderIcXrayHTML(icStr = '74LS86 (XOR)') {
  const code = icStr.split(' ')[0];
  const label = icStr.includes('(') ? icStr.slice(icStr.indexOf('(') + 1, icStr.indexOf(')')) : 'LOGIC';
  const topPins = ['14·VCC', '13', '12', '11', '10', '9', '8'];
  const botPins = ['1', '2', '3', '4', '5', '6', '7·GND'];
  return `
    <div class="dtk-xray-box">
      <svg viewBox="0 0 320 112" class="dtk-xray-svg" aria-label="${code} DIP-14 pinout">
        <rect x="28" y="22" width="264" height="68" rx="6" fill="rgba(15,23,42,0.88)" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 2"/>
        <path d="M28 46 A10 10 0 0 1 28 66" fill="#0b111b" stroke="#38bdf8" stroke-width="1.4"/>
        ${topPins.map((p, i) => {
          const x = 48 + i * 37;
          const isVcc = i === 0;
          return `<rect x="${x-6}" y="10" width="12" height="12" rx="2" fill="${isVcc ? '#ef4444' : '#94a3b8'}"/>
                  <text x="${x}" y="36" text-anchor="middle" fill="${isVcc ? '#fca5a5' : '#cbd5e1'}" font-family="monospace" font-size="8.5" font-weight="bold">${p}</text>`;
        }).join('')}
        ${botPins.map((p, i) => {
          const x = 48 + i * 37;
          const isGnd = i === 6;
          return `<rect x="${x-6}" y="90" width="12" height="12" rx="2" fill="${isGnd ? '#334155' : '#94a3b8'}" stroke="${isGnd ? '#94a3b8' : 'none'}"/>
                  <text x="${x}" y="82" text-anchor="middle" fill="${isGnd ? '#e2e8f0' : '#cbd5e1'}" font-family="monospace" font-size="8.5" font-weight="bold">${p}</text>`;
        }).join('')}
        <text x="160" y="57" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="13" font-weight="bold">${code} · ${label}</text>
        <text x="160" y="69" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="8">INTERNAL DIP-14 PINOUT X-RAY</text>
      </svg>
    </div>
  `;
}

export function renderKMapHTML(circuitId, sw) {
  const [a, b, c] = sw;
  if (circuitId === 'half_adder' || circuitId === 'half_subtractor' || circuitId === 'universal') {
    const fn = circuitId === 'half_adder'
      ? (x, y) => x ^ y
      : circuitId === 'half_subtractor'
      ? (x, y) => x ^ y
      : (x, y) => x ^ y;
    const sop = 'A′B + AB′ (A ⊕ B)';
    return `
      <div class="dtk-kmap-wrap">
        <div class="dtk-kmap-head"><span>K-Map (${circuitId === 'universal' ? 'XOR' : circuitId === 'half_adder' ? 'Sum' : 'Diff'})</span><code>${sop}</code></div>
        <table class="dtk-kmap">
          <thead><tr><th>A\\B</th><th>0</th><th>1</th></tr></thead>
          <tbody>
            ${[0, 1].map((x) => `<tr><th>${x}</th>${[0, 1].map((y) => {
              const v = fn(x, y);
              const act = x === a && y === b;
              return `<td class="${v ? 'one' : ''}${act ? ' cur' : ''}">${v}</td>`;
            }).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }
  if (circuitId === 'full_adder' || circuitId === 'full_subtractor') {
    const grayCols = [[0, 0], [0, 1], [1, 1], [1, 0]];
    const fn = circuitId === 'full_adder'
      ? (x, y, z) => (x & y) | (z & (x ^ y))
      : (x, y, z) => ((!x && y) || (z && !(x ^ y))) ? 1 : 0;
    const sop = circuitId === 'full_adder' ? 'AB + BCin + ACin' : 'A′B + Bin·(A⊕B)′';
    return `
      <div class="dtk-kmap-wrap">
        <div class="dtk-kmap-head"><span>K-Map (${circuitId === 'full_adder' ? 'Cout' : 'Bout'})</span><code>${sop}</code></div>
        <table class="dtk-kmap">
          <thead><tr><th>A\\BC</th>${grayCols.map(([y, z]) => `<th>${y}${z}</th>`).join('')}</tr></thead>
          <tbody>
            ${[0, 1].map((x) => `<tr><th>${x}</th>${grayCols.map(([y, z]) => {
              const v = fn(x, y, z);
              const act = x === a && y === b && z === c;
              return `<td class="${v ? 'one' : ''}${act ? ' cur' : ''}">${v}</td>`;
            }).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }
  return '';
}

export function encodeShareState(payload) {
  try {
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  } catch {
    return '';
  }
}

export function decodeShareState(str) {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(str))));
  } catch {
    return null;
  }
}

export function openPrintableLabReport({ circuit, theory, sw, bcd, snapshotDataUrl }) {
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) return false;
  const eqs = (theory?.equations || []).map((e) => `<li><code>${e}</code></li>`).join('');
  const apps = (theory?.apps || []).map((a) => `<li>${a}</li>`).join('');
  win.document.write(`<!DOCTYPE html><html><head><title>Ardence Lab Report — ${circuit.name}</title>
    <style>
      body{font-family:system-ui,sans-serif;max-width:780px;margin:28px auto;color:#111827;line-height:1.5;padding:0 20px}
      h1{margin:0 0 4px;font-size:24px} .sub{color:#4b5563;font-size:13px;margin-bottom:18px}
      img{width:100%;max-height:360px;object-fit:contain;border-radius:10px;border:1px solid #d1d5db;background:#111827;margin:12px 0}
      pre{background:#f3f4f6;padding:12px;border-radius:8px;font-size:12px;overflow-x:auto}
      code{background:#eef2ff;padding:2px 6px;border-radius:4px}
      .bar{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #111827;padding-bottom:10px;margin-bottom:16px}
      button{padding:8px 14px;border-radius:8px;background:#0f8b8d;color:#fff;border:none;font-weight:700;cursor:pointer}
      @media print{button{display:none}}
    </style></head><body>
    <div class="bar">
      <div><h1>${circuit.name}</h1><div class="sub">Ardence Digital Electronics Lab · ICs: ${circuit.ics.join(' + ')} · Live BCD: ${bcd} · Switches: ${sw.slice(0,4).join('')}</div></div>
      <button onclick="window.print()">Print / Save PDF</button>
    </div>
    ${snapshotDataUrl ? `<img src="${snapshotDataUrl}" alt="3D Trainer Kit snapshot"/>` : ''}
    <h3>Overview</h3><p>${theory?.overview || ''}</p>
    <h3>Boolean / Characteristic Equations</h3><ul>${eqs}</ul>
    <h3>Applications</h3><ul>${apps}</ul>
    <h3>Verilog HDL (${circuit.module}.v)</h3><pre>${circuit.verilog}</pre>
  </body></html>`);
  win.document.close();
  return true;
}
