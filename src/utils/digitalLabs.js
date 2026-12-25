/**
 * Interactive Digital Electronics Simulators
 * Supports Vivado FPGA behavioral waveforms (Lessons 19 & 20)
 * and 74xx Digital Training Kit switch/LED bench labs (Lessons 21 & 22).
 */

const state = {
  // Lesson 19: 4-bit Ripple Carry Adder
  a: 0b0101,
  b: 0b0011,
  cin: 0,
  adderHistory: [],

  // Lesson 20: 8-bit Up/Down Counter
  counter: 0,
  countUp: true,
  rst: 0,
  counterHistory: [],
  autoClkTimer: null,

  // Lesson 21: 74xx Logic Gates Trainer Kit
  gateType: 'AND',
  swA: 0,
  swB: 1,

  // Lesson 22: JK Flip-Flop & 4-bit Shift Register Trainer Kit
  j: 1,
  k: 0,
  jkQ: 0,
  shiftReg: [0, 0, 0, 0],
  shiftHistory: []
};

function toBin(n, bits) {
  return (n >>> 0).toString(2).padStart(bits, '0');
}

function drawWaveform(canvas, signals) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, w, h);

  const labelW = 62;
  const rowH = Math.max(20, Math.floor((h - 8) / signals.length));

  // Subtle vertical clock grid
  ctx.strokeStyle = 'rgba(148,163,184,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 12; i++) {
    const x = labelW + (i / 12) * (w - labelW - 10);
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }

  signals.forEach((sig, rIdx) => {
    const yBase = 6 + rIdx * rowH;
    const yLow = yBase + rowH - 5;
    const yHigh = yBase + 4;

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(sig.name, 6, yBase + rowH * 0.62);

    ctx.strokeStyle = sig.color || '#22c55e';
    ctx.lineWidth = 2;
    const vals = sig.values;
    if (!vals || vals.length === 0) return;
    const step = (w - labelW - 12) / Math.max(1, vals.length);

    if (sig.bus) {
      ctx.font = '600 9px "JetBrains Mono", monospace';
      vals.forEach((v, i) => {
        const x = labelW + i * step;
        ctx.fillStyle = 'rgba(56,189,248,0.14)';
        ctx.fillRect(x + 1, yHigh, Math.max(2, step - 2), yLow - yHigh);
        ctx.strokeStyle = sig.color || '#38bdf8';
        ctx.strokeRect(x + 1, yHigh, Math.max(2, step - 2), yLow - yHigh);
        if (step >= 20) {
          ctx.fillStyle = '#e0f2fe';
          ctx.fillText(String(v), x + 3, yBase + rowH * 0.64);
        }
      });
    } else {
      ctx.beginPath();
      vals.forEach((v, i) => {
        const x0 = labelW + i * step;
        const x1 = labelW + (i + 1) * step;
        const y = v ? yHigh : yLow;
        if (i === 0) ctx.moveTo(x0, y);
        else ctx.lineTo(x0, y);
        ctx.lineTo(x1, y);
      });
      ctx.stroke();
    }
  });
}

function seedAdderHistory() {
  if (state.adderHistory.length > 0) return;
  [[1, 2, 0], [3, 4, 0], [5, 3, 0], [7, 8, 1], [10, 5, 0], [15, 1, 0]].forEach(([a, b, cin]) => {
    const sum = a + b + cin;
    state.adderHistory.push({ a, b, cin, s: sum & 0xF, cout: sum >> 4 });
  });
}

function seedCounterHistory() {
  if (state.counterHistory.length > 0) return;
  for (let i = 0; i < 8; i++) {
    state.counterHistory.push({ clk: i % 2, rst: 0, up: 1, q: i });
  }
  state.counter = 7;
}

export function stopDigitalAutoClock() {
  if (state.autoClkTimer) {
    clearInterval(state.autoClkTimer);
    state.autoClkTimer = null;
  }
}

export function renderVivadoAdderLab(container) {
  seedAdderHistory();
  const total = state.a + state.b + state.cin;
  const sum = total & 0xF;
  const cout = (total >> 4) & 1;

  container.innerHTML = `
    <div class="concept-lab-head">
      <span class="concept-lab-title">Vivado Behavioral Sim · 4-Bit Adder</span>
      <span class="concept-lab-metric">${state.a} + ${state.b} + ${state.cin} = ${total}</span>
    </div>
    <div style="display:grid;gap:6px;margin-bottom:8px;font-family:'JetBrains Mono',monospace;font-size:11px;">
      <label style="display:flex;align-items:center;gap:8px;">
        A[3:0] <input type="range" class="tweak-slider" id="vivA" min="0" max="15" value="${state.a}" style="flex:1;">
        <span>${toBin(state.a, 4)} (${state.a})</span>
      </label>
      <label style="display:flex;align-items:center;gap:8px;">
        B[3:0] <input type="range" class="tweak-slider" id="vivB" min="0" max="15" value="${state.b}" style="flex:1;">
        <span>${toBin(state.b, 4)} (${state.b})</span>
      </label>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <button class="tweak-btn ${state.cin ? 'active' : ''}" id="vivCinBtn">Cin = ${state.cin}</button>
        <span>Out: <b>Cout=${cout} · Sum=${toBin(sum, 4)} (0x${sum.toString(16).toUpperCase()})</b></span>
        <button class="tweak-btn active" id="vivPushStep">Log Cycle</button>
      </div>
    </div>
    <canvas id="vivAdderWave" width="380" height="96" style="width:100%;height:96px;border-radius:8px;border:1px solid rgba(100,116,139,0.35);"></canvas>
  `;

  drawWaveform(document.getElementById('vivAdderWave'), [
    { name: 'A[3:0]', values: state.adderHistory.map(h => h.a.toString(16).toUpperCase()), bus: true, color: '#38bdf8' },
    { name: 'B[3:0]', values: state.adderHistory.map(h => h.b.toString(16).toUpperCase()), bus: true, color: '#a78bfa' },
    { name: 'Sum[3:0]', values: state.adderHistory.map(h => h.s.toString(16).toUpperCase()), bus: true, color: '#34d399' },
    { name: 'Cout', values: state.adderHistory.map(h => h.cout), color: '#f59e0b' }
  ]);

  document.getElementById('vivA')?.addEventListener('input', (e) => {
    state.a = parseInt(e.target.value, 10);
    renderVivadoAdderLab(container);
  });
  document.getElementById('vivB')?.addEventListener('input', (e) => {
    state.b = parseInt(e.target.value, 10);
    renderVivadoAdderLab(container);
  });
  document.getElementById('vivCinBtn')?.addEventListener('click', () => {
    state.cin = state.cin ? 0 : 1;
    renderVivadoAdderLab(container);
  });
  document.getElementById('vivPushStep')?.addEventListener('click', () => {
    const t = state.a + state.b + state.cin;
    state.adderHistory.push({ a: state.a, b: state.b, cin: state.cin, s: t & 0xF, cout: (t >> 4) & 1 });
    if (state.adderHistory.length > 10) state.adderHistory.shift();
    renderVivadoAdderLab(container);
  });
}

export function renderVivadoCounterLab(container) {
  seedCounterHistory();

  const stepClock = () => {
    if (state.rst) state.counter = 0;
    else state.counter = (state.counter + (state.countUp ? 1 : 255)) & 0xFF;
    state.counterHistory.push({ clk: 1, rst: state.rst, up: state.countUp ? 1 : 0, q: state.counter });
    state.counterHistory.push({ clk: 0, rst: state.rst, up: state.countUp ? 1 : 0, q: state.counter });
    while (state.counterHistory.length > 14) state.counterHistory.shift();
  };

  container.innerHTML = `
    <div class="concept-lab-head">
      <span class="concept-lab-title">Vivado Behavioral Sim · 8-Bit Counter</span>
      <span class="concept-lab-metric">0x${state.counter.toString(16).toUpperCase().padStart(2, '0')} (${state.counter})</span>
    </div>
    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
      <button class="tweak-btn active" id="cntClkBtn">CLK Pulse</button>
      <button class="tweak-btn ${state.autoClkTimer ? 'active' : ''}" id="cntAutoBtn">${state.autoClkTimer ? 'Stop Auto' : 'Auto CLK'}</button>
      <button class="tweak-btn ${state.countUp ? 'active' : ''}" id="cntDirBtn">${state.countUp ? 'DIR: UP' : 'DIR: DOWN'}</button>
      <button class="tweak-btn ${state.rst ? 'active' : ''}" id="cntRstBtn">RST: ${state.rst}</button>
    </div>
    <div style="display:flex;gap:5px;justify-content:center;margin-bottom:8px;font-family:'JetBrains Mono',monospace;font-size:10px;">
      ${toBin(state.counter, 8).split('').map((bit, i) => `
        <span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;">
          <span style="width:16px;height:16px;border-radius:50%;border:1.5px solid #334155;background:${bit === '1' ? '#22c55e' : '#1e293b'};"></span>
          <span>Q${7 - i}</span>
        </span>
      `).join('')}
    </div>
    <canvas id="vivCntWave" width="380" height="96" style="width:100%;height:96px;border-radius:8px;border:1px solid rgba(100,116,139,0.35);"></canvas>
  `;

  drawWaveform(document.getElementById('vivCntWave'), [
    { name: 'CLK', values: state.counterHistory.map(h => h.clk), color: '#22c55e' },
    { name: 'RST', values: state.counterHistory.map(h => h.rst), color: '#ef4444' },
    { name: 'UP', values: state.counterHistory.map(h => h.up), color: '#f59e0b' },
    { name: 'Q[7:0]', values: state.counterHistory.map(h => h.q.toString(16).toUpperCase().padStart(2, '0')), bus: true, color: '#38bdf8' }
  ]);

  document.getElementById('cntClkBtn')?.addEventListener('click', () => {
    stepClock();
    renderVivadoCounterLab(container);
  });
  document.getElementById('cntAutoBtn')?.addEventListener('click', () => {
    if (state.autoClkTimer) {
      stopDigitalAutoClock();
    } else {
      state.autoClkTimer = setInterval(() => {
        if (!document.getElementById('vivCntWave')) { stopDigitalAutoClock(); return; }
        stepClock();
        renderVivadoCounterLab(container);
      }, 650);
    }
    renderVivadoCounterLab(container);
  });
  document.getElementById('cntDirBtn')?.addEventListener('click', () => {
    state.countUp = !state.countUp;
    renderVivadoCounterLab(container);
  });
  document.getElementById('cntRstBtn')?.addEventListener('click', () => {
    state.rst = state.rst ? 0 : 1;
    if (state.rst) state.counter = 0;
    renderVivadoCounterLab(container);
  });
}

const GATES = {
  AND: { ic: '74LS08', expr: 'Y = A · B', fn: (a, b) => a & b },
  OR: { ic: '74LS32', expr: 'Y = A + B', fn: (a, b) => a | b },
  NOT: { ic: '74LS04', expr: 'Y = ¬A', fn: (a) => a ? 0 : 1 },
  XOR: { ic: '74LS86', expr: 'Y = A ⊕ B', fn: (a, b) => a ^ b },
  NAND: { ic: '74LS00', expr: 'Y = ¬(A · B)', fn: (a, b) => (a & b) ? 0 : 1 },
  NOR: { ic: '74LS02', expr: 'Y = ¬(A + B)', fn: (a, b) => (a | b) ? 0 : 1 }
};

export function renderTrainerGatesLab(container) {
  const g = GATES[state.gateType] || GATES.AND;
  const out = g.fn(state.swA, state.swB);
  const rows = state.gateType === 'NOT'
    ? [[0, 0], [1, 0]]
    : [[0, 0], [0, 1], [1, 0], [1, 1]];

  container.innerHTML = `
    <div class="concept-lab-head">
      <span class="concept-lab-title">Digital Trainer Kit · ${g.ic} (${state.gateType})</span>
      <span class="concept-lab-metric">${g.expr} → ${out}</span>
    </div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
      ${Object.keys(GATES).map(k => `<button class="tweak-btn ${state.gateType === k ? 'active' : ''}" data-gate="${k}" style="padding:2px 8px;font-size:10.5px;">${k}</button>`).join('')}
    </div>
    <div style="display:flex;align-items:center;justify-content:space-around;padding:8px;border-radius:10px;background:rgba(15,23,42,0.06);border:1px solid rgba(100,116,139,0.25);margin-bottom:8px;">
      <button class="tweak-btn ${state.swA ? 'active' : ''}" id="kitSwA">SW A: ${state.swA ? 'HIGH (1)' : 'LOW (0)'}</button>
      ${state.gateType !== 'NOT' ? `<button class="tweak-btn ${state.swB ? 'active' : ''}" id="kitSwB">SW B: ${state.swB ? 'HIGH (1)' : 'LOW (0)'}</button>` : ''}
      <span style="display:inline-flex;align-items:center;gap:6px;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;">
        <span style="width:18px;height:18px;border-radius:50%;border:2px solid #334155;background:${out ? '#22c55e' : '#334155'};display:inline-block;"></span>
        LED Y = ${out}
      </span>
    </div>
    <table style="width:100%;border-collapse:collapse;font-family:'JetBrains Mono',monospace;font-size:10.5px;text-align:center;">
      <thead><tr style="border-bottom:1px solid rgba(100,116,139,0.35);"><th>A</th>${state.gateType !== 'NOT' ? '<th>B</th>' : ''}<th>Y</th></tr></thead>
      <tbody>
        ${rows.map(([a, b]) => {
          const active = a === state.swA && (state.gateType === 'NOT' || b === state.swB);
          return `<tr style="background:${active ? 'rgba(15,139,141,0.18)' : 'transparent'};font-weight:${active ? '700' : '400'};">
            <td style="padding:2px;">${a}</td>${state.gateType !== 'NOT' ? `<td>${b}</td>` : ''}<td>${g.fn(a, b)}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>
  `;

  container.querySelectorAll('[data-gate]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.gateType = btn.dataset.gate;
      renderTrainerGatesLab(container);
    });
  });
  document.getElementById('kitSwA')?.addEventListener('click', () => {
    state.swA = state.swA ? 0 : 1;
    renderTrainerGatesLab(container);
  });
  document.getElementById('kitSwB')?.addEventListener('click', () => {
    state.swB = state.swB ? 0 : 1;
    renderTrainerGatesLab(container);
  });
}

export function renderTrainerJkShiftLab(container) {
  const modeLabel = (state.j === 0 && state.k === 0) ? 'HOLD'
    : (state.j === 0 && state.k === 1) ? 'RESET'
    : (state.j === 1 && state.k === 0) ? 'SET'
    : 'TOGGLE';

  const pulseClock = () => {
    if (state.j === 0 && state.k === 1) state.jkQ = 0;
    else if (state.j === 1 && state.k === 0) state.jkQ = 1;
    else if (state.j === 1 && state.k === 1) state.jkQ = state.jkQ ? 0 : 1;
    state.shiftReg = [state.jkQ, ...state.shiftReg.slice(0, 3)];
    state.shiftHistory.push({ clk: 1, d: state.jkQ, q: [...state.shiftReg] });
    state.shiftHistory.push({ clk: 0, d: state.jkQ, q: [...state.shiftReg] });
    while (state.shiftHistory.length > 12) state.shiftHistory.shift();
  };

  container.innerHTML = `
    <div class="concept-lab-head">
      <span class="concept-lab-title">Trainer Kit · 74LS76 JK + 4-Bit Shift</span>
      <span class="concept-lab-metric">Next: ${modeLabel} · Q=${state.jkQ}</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
      <button class="tweak-btn ${state.j ? 'active' : ''}" id="jkJBtn">J: ${state.j}</button>
      <button class="tweak-btn ${state.k ? 'active' : ''}" id="jkKBtn">K: ${state.k}</button>
      <button class="tweak-btn active" id="jkClkBtn">Pulse CLK ↑</button>
      <button class="tweak-btn" id="jkClrBtn">CLR (Reset)</button>
    </div>
    <div style="display:flex;gap:12px;justify-content:center;padding:6px;margin-bottom:8px;font-family:'JetBrains Mono',monospace;font-size:10.5px;">
      ${state.shiftReg.map((bit, i) => `
        <span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;">
          <span style="width:18px;height:18px;border-radius:50%;border:1.5px solid #334155;background:${bit ? '#f59e0b' : '#1e293b'};"></span>
          <span>Q${i}</span>
        </span>
      `).join('')}
    </div>
    <canvas id="jkShiftWave" width="380" height="72" style="width:100%;height:72px;border-radius:8px;border:1px solid rgba(100,116,139,0.35);"></canvas>
  `;

  if (state.shiftHistory.length === 0) {
    state.shiftHistory.push({ clk: 0, d: 0, q: [0, 0, 0, 0] });
    state.shiftHistory.push({ clk: 1, d: 0, q: [0, 0, 0, 0] });
  }
  drawWaveform(document.getElementById('jkShiftWave'), [
    { name: 'CLK', values: state.shiftHistory.map(h => h.clk), color: '#22c55e' },
    { name: 'JK Q', values: state.shiftHistory.map(h => h.d), color: '#f59e0b' },
    { name: 'Q3', values: state.shiftHistory.map(h => h.q[3]), color: '#38bdf8' }
  ]);

  document.getElementById('jkJBtn')?.addEventListener('click', () => {
    state.j = state.j ? 0 : 1;
    renderTrainerJkShiftLab(container);
  });
  document.getElementById('jkKBtn')?.addEventListener('click', () => {
    state.k = state.k ? 0 : 1;
    renderTrainerJkShiftLab(container);
  });
  document.getElementById('jkClkBtn')?.addEventListener('click', () => {
    pulseClock();
    renderTrainerJkShiftLab(container);
  });
  document.getElementById('jkClrBtn')?.addEventListener('click', () => {
    state.jkQ = 0;
    state.shiftReg = [0, 0, 0, 0];
    state.shiftHistory.push({ clk: 0, d: 0, q: [0, 0, 0, 0] });
    if (state.shiftHistory.length > 12) state.shiftHistory.shift();
    renderTrainerJkShiftLab(container);
  });
}
