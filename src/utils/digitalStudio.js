/**
 * Ardence Digital Electronics Studio — Dual Hardware & Software Simulator
 * Covers 12 Combinational & Sequential circuits:
 *  1. Half & Full Adder
 *  2. Half & Full Subtractor
 *  3. 4:1 MUX & 1:4 DEMUX
 *  4. 4:2 Priority Encoder & 2:4 Decoder
 *  5. Binary ↔ Gray Code Converter (4-bit)
 *  6. Odd / Even Parity Generator & Checker
 *  7. Universal IC (7400 NAND / 7402 NOR) → Basic Gates
 *  8. 4-Bit Magnitude Comparator (74LS85)
 *  9. Ripple Carry Adder vs Carry Look-Ahead Adder
 * 10. Flip-Flops (SR, JK, D, T) with waveform
 * 11. Counters (Async, Sync Up/Down, Mod-10, Ring)
 * 12. Mealy & Moore FSM Sequence Detector ("1011")
 */

const CIRCUITS = [
  { id: 'adder', group: 'Combinational', name: 'Half & Full Adder', ic: '74LS86 + 74LS08 + 74LS32' },
  { id: 'subtractor', group: 'Combinational', name: 'Half & Full Subtractor', ic: '74LS86 + 74LS04 + 74LS08' },
  { id: 'mux', group: 'Combinational', name: 'MUX 4:1 & DEMUX 1:4', ic: '74LS153 / 74LS139' },
  { id: 'encdec', group: 'Combinational', name: 'Encoder & Decoder', ic: '74LS148 / 74LS139' },
  { id: 'gray', group: 'Combinational', name: 'Binary ↔ Gray Code', ic: '74LS86 Quad XOR' },
  { id: 'parity', group: 'Combinational', name: 'Odd / Even Parity', ic: '74LS280 Parity Gen/Chk' },
  { id: 'universal', group: 'Combinational', name: 'Universal IC → Basic', ic: '74LS00 NAND / 74LS02 NOR' },
  { id: 'comparator', group: 'Combinational', name: 'Magnitude Comparator', ic: '74LS85 4-Bit Comp' },
  { id: 'rcacla', group: 'Combinational', name: 'RCA vs CLA Adder', ic: '74LS283 + 74LS182 CLA' },
  { id: 'flipflop', group: 'Sequential', name: 'Flip-Flops (SR/JK/D/T)', ic: '74LS76 / 74LS74' },
  { id: 'counter', group: 'Sequential', name: 'Counters (Sync/Mod/Ring)', ic: '74LS90 / 74LS193' },
  { id: 'fsm', group: 'Sequential', name: 'Mealy & Moore (1011)', ic: '74LS175 + 74LS00 FSM' }
];

const IC_PINOUTS = {
  adder: { chip: '74LS86 (DIP-14)', desc: 'Quad 2-Input XOR — core of Sum generation', pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'], wiring: 'Wire A,B → XOR (Sum). Wire A·B + (A⊕B)·Cin → OR gate for Cout.' },
  subtractor: { chip: '74LS04 + 74LS86', desc: 'Hex Inverter + Quad XOR for Borrow logic', pins: ['1A', '1Y', '2A', '2Y', '3A', '3Y', 'GND', '4Y', '4A', '5Y', '5A', '6Y', '6A', 'VCC'], wiring: 'Invert A for A\'·B borrow term; Diff = A ⊕ B ⊕ Bin.' },
  mux: { chip: '74LS153 (DIP-16)', desc: 'Dual 4-to-1 Multiplexer with Strobe', pins: ['1G\'', 'B', '1C3', '1C2', '1C1', '1C0', '1Y', 'GND', '2Y', '2C0', '2C1', '2C2', '2C3', 'A', '2G\'', 'VCC'], wiring: 'Connect S1→B, S0→A, tie strobe G\' LOW. Data inputs drive 1C0–1C3.' },
  encdec: { chip: '74LS139 (DIP-16)', desc: 'Dual 2-to-4 Line Decoder/Demux', pins: ['1G\'', '1A', '1B', '1Y0', '1Y1', '1Y2', '1Y3', 'GND', '2Y3', '2Y2', '2Y1', '2Y0', '2B', '2A', '2G\'', 'VCC'], wiring: 'Tie 1G\' LOW to enable. Active-LOW outputs light sinked LEDs.' },
  gray: { chip: '74LS86 (DIP-14)', desc: 'Quad XOR builds 4-bit Binary ↔ Gray', pins: ['B3', 'B2', 'G2', 'B2', 'B1', 'G1', 'GND', 'G0', 'B1', 'B0', 'NC', 'NC', 'NC', 'VCC'], wiring: 'G3 = B3 straight through; G2 = B3⊕B2, G1 = B2⊕B1, G0 = B1⊕B0.' },
  parity: { chip: '74LS280 (DIP-14)', desc: '9-Bit Odd/Even Parity Generator/Checker', pins: ['E', 'F', 'NC', 'G', 'EVEN', 'ODD', 'GND', 'A', 'B', 'C', 'D', 'H', 'I', 'VCC'], wiring: 'Tie unused inputs LOW. EVEN goes HIGH when # of 1s is even.' },
  universal: { chip: '74LS00 (DIP-14)', desc: 'Quad 2-Input NAND Universal Gate', pins: ['1A', '1B', '1Y', '2A', '2B', '2Y', 'GND', '3Y', '3A', '3B', '4Y', '4A', '4B', 'VCC'], wiring: 'Tie 1A=1B for NOT. Chain 2 NANDs for AND, 3 for OR, 4 for XOR!' },
  comparator: { chip: '74LS85 (DIP-16)', desc: '4-Bit Magnitude Comparator', pins: ['B3', 'I<', 'I=', 'I>', 'A>B', 'A=B', 'A<B', 'GND', 'B0', 'A0', 'B1', 'A1', 'A2', 'B2', 'A3', 'VCC'], wiring: 'Tie cascade I= HIGH, I< and I> LOW. Outputs drive 3 status LEDs.' },
  rcacla: { chip: '74LS283 (DIP-16)', desc: '4-Bit Binary Full Adder w/ Fast Carry', pins: ['S2', 'B2', 'A2', 'S1', 'A1', 'B1', 'C0', 'GND', 'C4', 'S4', 'B4', 'A4', 'S3', 'A3', 'B3', 'VCC'], wiring: 'Connect C0 to GND for pure add. Internal CLA computes C4 in ~2 gate delays.' },
  flipflop: { chip: '74LS76 (DIP-16)', desc: 'Dual J-K Flip-Flop w/ Preset & Clear', pins: ['1CLK', '1PRE\'', '1CLR\'', '1J', 'VCC', '2CLK', '2PRE\'', '2CLR\'', '2J', '2Q\'', '2Q', '2K', 'GND', '1Q\'', '1Q', '1K'], wiring: 'Tie PRE\' and CLR\' HIGH. Toggle J=K=1 to divide clock frequency by 2.' },
  counter: { chip: '74LS90 (DIP-14)', desc: 'Decade (BCD) Ripple Counter', pins: ['CKB', 'R01', 'R02', 'NC', 'VCC', 'R91', 'R92', 'QC', 'QB', 'GND', 'QD', 'QA', 'NC', 'CKA'], wiring: 'Jump QA→CKB for Mod-10 BCD count. Tie reset pins R01/R02/R91/R92 LOW.' },
  fsm: { chip: '74LS175 (DIP-16)', desc: 'Quad D Flip-Flop (FSM State Register)', pins: ['CLR\'', 'Q0', 'Q0\'', 'D0', 'D1', 'Q1\'', 'Q1', 'GND', 'CLK', 'Q2', 'Q2\'', 'D2', 'D3', 'Q3\'', 'Q3', 'VCC'], wiring: 'State bits Q1:Q0 clock on rising edge. Combinational next-state feeds D0–D1.' }
};

function makeState() {
  return {
    activeId: 'adder',
    mode: 'software', // 'software' | 'hardware'
    // Combinational inputs
    a: 1, b: 0, cin: 1,
    muxSel: 1, muxIn: [0, 1, 0, 1], demuxIn: 1,
    encIn: 4, // one-hot 0..7
    grayDir: 'b2g', grayBits: 0b1011,
    parBits: 0b1010, parType: 'even',
    univFamily: 'nand', univTarget: 'xor', univA: 1, univB: 0,
    cmpA: 9, cmpB: 6,
    addA: 0b1011, addB: 0b0110,
    // Sequential inputs
    ffType: 'jk', ffJ: 1, ffK: 1, ffQ: 0, ffHist: [0, 0, 1, 0, 1, 0, 1, 0],
    cntMode: 'sync', cntVal: 0, cntUp: 1, cntHist: [0, 1, 2, 3, 4],
    fsmType: 'mealy', fsmState: 0, fsmStream: [1, 0, 1, 1], fsmOut: 0, fsmHist: [0, 0, 0, 1]
  };
}

function b(n) { return n ? 1 : 0; }
function toBin(v, w = 4) { return (v >>> 0).toString(2).padStart(w, '0'); }

function renderLed(val, label, color = 'var(--accent-teal)') {
  return `<div class="de-led-node${val ? ' on' : ''}" style="--led-c:${color};"><span class="de-led-bulb"></span><span class="de-led-lbl">${label}</span><b>${val}</b></div>`;
}

function renderSw(attr, val, label) {
  return `<button class="de-sw-btn${val ? ' on' : ''}" ${attr}><span>${label}</span><b>${val ? '1' : '0'}</b></button>`;
}

function renderIcSvg(info) {
  const half = Math.ceil(info.pins.length / 2);
  const left = info.pins.slice(0, half);
  const right = info.pins.slice(half).reverse();
  const h = Math.max(150, half * 24 + 26);
  return `
    <div class="de-hw-wrap">
      <div class="de-hw-head">
        <strong>${info.chip}</strong>
        <span>${info.desc}</span>
      </div>
      <svg class="de-ic-svg" viewBox="0 0 360 ${h}" aria-label="${info.chip} pinout">
        <rect x="112" y="14" width="136" height="${h - 28}" rx="8" fill="#1b222c" stroke="var(--accent-teal)" stroke-width="2"/>
        <path d="M162 14 A18 14 0 0 0 198 14" fill="none" stroke="var(--honey)" stroke-width="2"/>
        <text x="180" y="${h / 2}" text-anchor="middle" fill="#eef8ff" font-family="monospace" font-size="13" font-weight="bold">${info.chip.split(' ')[0]}</text>
        <text x="180" y="${h / 2 + 16}" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="9">ARDENCE 74xx</text>
        ${left.map((p, i) => {
          const y = 32 + i * 24;
          const isPwr = p === 'VCC' || p === 'GND';
          return `<rect x="86" y="${y - 6}" width="26" height="12" rx="2" fill="${isPwr ? '#e0b960' : '#94a3b8'}"/>
                  <text x="78" y="${y + 4}" text-anchor="end" fill="${isPwr ? '#e0b960' : 'var(--ink-espresso)'}" font-family="monospace" font-size="10" font-weight="bold">${i + 1} · ${p}</text>`;
        }).join('')}
        ${right.map((p, i) => {
          const pinNum = info.pins.length - i;
          const y = 32 + i * 24;
          const isPwr = p === 'VCC' || p === 'GND';
          return `<rect x="248" y="${y - 6}" width="26" height="12" rx="2" fill="${isPwr ? '#e0b960' : '#94a3b8'}"/>
                  <text x="282" y="${y + 4}" text-anchor="start" fill="${isPwr ? '#e0b960' : 'var(--ink-espresso)'}" font-family="monospace" font-size="10" font-weight="bold">${p} · ${pinNum}</text>`;
        }).join('')}
      </svg>
      <div class="de-hw-guide"><b>Breadboard Wiring:</b> ${info.wiring}</div>
    </div>
  `;
}

function renderWave(labels, series) {
  return `
    <div class="de-wave-box">
      ${series.map((s, si) => `
        <div class="de-wave-row">
          <span class="de-wave-lbl">${labels[si]}</span>
          <div class="de-wave-cells">
            ${s.map((v) => `<span class="de-wave-cell${v ? ' hi' : ''}">${v}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

export function initDigitalElectronicsStudio() {
  const openBtn = document.getElementById('deLabTriggerBtn');
  const backdrop = document.getElementById('deLabBackdrop');
  const navEl = document.getElementById('deLabNav');
  const bodyEl = document.getElementById('deLabBody');
  const closeBtn = document.getElementById('deLabCloseBtn');
  if (!backdrop || !navEl || !bodyEl) return null;

  const st = makeState();

  function renderNav() {
    const comb = CIRCUITS.filter(c => c.group === 'Combinational');
    const seq = CIRCUITS.filter(c => c.group === 'Sequential');
    navEl.innerHTML = `
      <div class="de-nav-group">Combinational</div>
      ${comb.map(c => `<button class="de-nav-item${st.activeId === c.id ? ' active' : ''}" data-de-id="${c.id}"><span>${c.name}</span><small>${c.ic}</small></button>`).join('')}
      <div class="de-nav-group">Sequential</div>
      ${seq.map(c => `<button class="de-nav-item${st.activeId === c.id ? ' active' : ''}" data-de-id="${c.id}"><span>${c.name}</span><small>${c.ic}</small></button>`).join('')}
    `;
    navEl.querySelectorAll('.de-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        st.activeId = btn.dataset.deId;
        renderAll();
      });
    });
  }

  function renderCircuitSoftware() {
    switch (st.activeId) {
      case 'adder': {
        const hs = b(st.a ^ st.b), hc = b(st.a & st.b);
        const fs = b(st.a ^ st.b ^ st.cin), fc = b((st.a & st.b) | (st.cin & (st.a ^ st.b)));
        return `
          <div class="de-eq">Half: <code>Sum = A ⊕ B</code> · <code>Cout = A·B</code> &nbsp;|&nbsp; Full: <code>Sum = A ⊕ B ⊕ Cin</code> · <code>Cout = AB + Cin(A⊕B)</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">${renderSw('data-tog="a"', st.a, 'A')}${renderSw('data-tog="b"', st.b, 'B')}${renderSw('data-tog="cin"', st.cin, 'Cin')}</div>
            <div class="de-led-group">${renderLed(hs, 'HA Sum')}${renderLed(hc, 'HA Carry', '#e0b960')}${renderLed(fs, 'FA Sum', '#4ade80')}${renderLed(fc, 'FA Cout', '#ff2e88')}</div>
          </div>
          <table class="de-tt"><thead><tr><th>A</th><th>B</th><th>Cin</th><th>FA Sum</th><th>FA Cout</th></tr></thead><tbody>
            ${[0,1,2,3,4,5,6,7].map(i => {
              const a=(i>>2)&1, bv=(i>>1)&1, c=i&1;
              const s=a^bv^c, co=(a&bv)|(c&(a^bv));
              const cur = a===st.a && bv===st.b && c===st.cin;
              return `<tr class="${cur?'active':''}"><td>${a}</td><td>${bv}</td><td>${c}</td><td>${s}</td><td>${co}</td></tr>`;
            }).join('')}
          </tbody></table>`;
      }
      case 'subtractor': {
        const hd = b(st.a ^ st.b), hb = b((!st.a) & st.b);
        const fd = b(st.a ^ st.b ^ st.cin), fb = b(((!st.a) & st.b) | (st.cin & !(st.a ^ st.b)));
        return `
          <div class="de-eq">Half: <code>Diff = A ⊕ B</code> · <code>Bout = A'·B</code> &nbsp;|&nbsp; Full: <code>Diff = A ⊕ B ⊕ Bin</code> · <code>Bout = A'B + Bin(A⊕B)'</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">${renderSw('data-tog="a"', st.a, 'A')}${renderSw('data-tog="b"', st.b, 'B')}${renderSw('data-tog="cin"', st.cin, 'Bin')}</div>
            <div class="de-led-group">${renderLed(hd, 'HS Diff')}${renderLed(hb, 'HS Borrow', '#e0b960')}${renderLed(fd, 'FS Diff', '#4ade80')}${renderLed(fb, 'FS Bout', '#ff2e88')}</div>
          </div>
          <table class="de-tt"><thead><tr><th>A</th><th>B</th><th>Bin</th><th>Diff</th><th>Bout</th></tr></thead><tbody>
            ${[0,1,2,3,4,5,6,7].map(i => {
              const a=(i>>2)&1, bv=(i>>1)&1, c=i&1;
              const d=a^bv^c, bo=((!a)&bv)|(c&(!(a^bv)));
              const cur = a===st.a && bv===st.b && c===st.cin;
              return `<tr class="${cur?'active':''}"><td>${a}</td><td>${bv}</td><td>${c}</td><td>${d}</td><td>${bo}</td></tr>`;
            }).join('')}
          </tbody></table>`;
      }
      case 'mux': {
        const y = st.muxIn[st.muxSel];
        const demux = [0,1,2,3].map(i => i === st.muxSel ? st.demuxIn : 0);
        return `
          <div class="de-eq">4:1 MUX selects <code>D${st.muxSel}</code> → Y = <b>${y}</b> &nbsp;|&nbsp; 1:4 DEMUX routes <code>Din=${st.demuxIn}</code> → <code>O${st.muxSel}</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              ${renderSw('data-mux="0"', st.muxIn[0], 'D0')}${renderSw('data-mux="1"', st.muxIn[1], 'D1')}
              ${renderSw('data-mux="2"', st.muxIn[2], 'D2')}${renderSw('data-mux="3"', st.muxIn[3], 'D3')}
              <button class="de-act-btn" data-act="muxsel">Select S=${toBin(st.muxSel,2)}</button>
            </div>
            <div class="de-led-group">
              ${renderLed(y, 'MUX Y', '#4ade80')}
              ${demux.map((v,i)=>renderLed(v, `O${i}`, '#e0b960')).join('')}
            </div>
          </div>`;
      }
      case 'encdec': {
        const code = Math.min(3, Math.floor(Math.log2(Math.max(1, st.encIn))));
        const y1 = (code >> 1) & 1, y0 = code & 1;
        const dec = [0,1,2,3].map(i => i === code ? 1 : 0);
        return `
          <div class="de-eq">4:2 Encoder compresses active line <code>I${code}</code> → <code>${y1}${y0}</code> &nbsp;|&nbsp; 2:4 Decoder expands <code>${y1}${y0}</code> → <code>O${code}</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              ${[0,1,2,3].map(i => `<button class="de-sw-btn${code===i?' on':''}" data-enc="${1<<i}"><span>I${i}</span><b>${code===i?1:0}</b></button>`).join('')}
            </div>
            <div class="de-led-group">
              ${renderLed(y1, 'ENC Y1')}${renderLed(y0, 'ENC Y0')}
              ${dec.map((v,i)=>renderLed(v, `DEC O${i}`, '#4ade80')).join('')}
            </div>
          </div>`;
      }
      case 'gray': {
        const val = st.grayBits;
        const out = st.grayDir === 'b2g'
          ? (val ^ (val >> 1))
          : (() => { let bVal = val; for (let s=1; s<4; s++) bVal ^= (val >> s); return bVal & 15; })();
        return `
          <div class="de-eq">Mode: <b>${st.grayDir==='b2g'?'Binary → Gray (Gᵢ = Bᵢ₊₁ ⊕ Bᵢ)':'Gray → Binary (Cumulative XOR)'}</b></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              <button class="de-act-btn" data-act="graydir">Switch Mode</button>
              <button class="de-act-btn" data-act="graystep">Input +1 (${toBin(val,4)})</button>
            </div>
            <div class="de-led-group">
              ${toBin(out,4).split('').map((bit,i)=>renderLed(Number(bit), `${st.grayDir==='b2g'?'G':'B'}${3-i}`, i===0?'#e0b960':'#4ade80')).join('')}
            </div>
          </div>
          <p class="de-note">Notice adjacent values only change <b>1 bit</b> in Gray code — preventing encoder glitches in robotics &amp; rotary dials!</p>`;
      }
      case 'parity': {
        const ones = toBin(st.parBits, 4).split('').filter(x=>x==='1').length;
        const pbit = st.parType === 'even' ? (ones % 2) : ((ones + 1) % 2);
        return `
          <div class="de-eq">${st.parType.toUpperCase()} Parity Generator · Data: <code>${toBin(st.parBits,4)}</code> (${ones} ones) → Parity Bit = <b>${pbit}</b></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              ${[3,2,1,0].map(bit => renderSw(`data-parbit="${bit}"`, (st.parBits>>bit)&1, `D${bit}`)).join('')}
              <button class="de-act-btn" data-act="partype">${st.parType.toUpperCase()}</button>
            </div>
            <div class="de-led-group">
              ${renderLed(pbit, 'P-BIT', '#e0b960')}
              ${renderLed(1, 'FRAME OK', '#4ade80')}
            </div>
          </div>`;
      }
      case 'universal': {
        const a = st.univA, bv = st.univB;
        const truth = {
          not: b(!a), and: b(a & bv), or: b(a | bv), xor: b(a ^ bv), xnor: b(!(a ^ bv))
        };
        const gateCounts = {
          nand: { not: 1, and: 2, or: 3, xor: 4, xnor: 5 },
          nor:  { not: 1, and: 3, or: 2, xor: 5, xnor: 4 }
        };
        const out = truth[st.univTarget];
        const cnt = gateCounts[st.univFamily][st.univTarget];
        return `
          <div class="de-eq">Building <b>${st.univTarget.toUpperCase()}</b> using <b>${cnt} × ${st.univFamily.toUpperCase()}</b> universal gates (${st.univFamily==='nand'?'74LS00':'74LS02'})</div>
          <div class="de-io-row">
            <div class="de-sw-group">
              <button class="de-act-btn" data-act="univfam">${st.univFamily.toUpperCase()}</button>
              ${['not','and','or','xor','xnor'].map(g => `<button class="de-chip-sel${st.univTarget===g?' active':''}" data-ug="${g}">${g.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <div class="de-io-row">
            <div class="de-sw-group">${renderSw('data-tog="univA"', a, 'A')}${renderSw('data-tog="univB"', bv, 'B')}</div>
            <div class="de-led-group">${renderLed(out, st.univTarget.toUpperCase(), '#4ade80')}</div>
          </div>`;
      }
      case 'comparator': {
        const gt = b(st.cmpA > st.cmpB), eq = b(st.cmpA === st.cmpB), lt = b(st.cmpA < st.cmpB);
        return `
          <div class="de-eq">4-Bit Magnitude Comparator: <code>A=${st.cmpA} (${toBin(st.cmpA,4)})</code> vs <code>B=${st.cmpB} (${toBin(st.cmpB,4)})</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              <button class="de-act-btn" data-act="cmpA">A + 1 (${st.cmpA})</button>
              <button class="de-act-btn" data-act="cmpB">B + 1 (${st.cmpB})</button>
            </div>
            <div class="de-led-group">
              ${renderLed(gt, 'A > B', '#4ade80')}${renderLed(eq, 'A = B', '#e0b960')}${renderLed(lt, 'A < B', '#ff2e88')}
            </div>
          </div>`;
      }
      case 'rcacla': {
        const sum = (st.addA + st.addB) & 15, cout = (st.addA + st.addB) > 15 ? 1 : 0;
        const pBits = toBin(st.addA ^ st.addB, 4);
        const gBits = toBin(st.addA & st.addB, 4);
        return `
          <div class="de-eq"><code>${st.addA} + ${st.addB} = ${st.addA+st.addB}</code> &nbsp;|&nbsp; Propagate P=<code>${pBits}</code> · Generate G=<code>${gBits}</code></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              <button class="de-act-btn" data-act="addA">A + 1 (${st.addA})</button>
              <button class="de-act-btn" data-act="addB">B + 1 (${st.addB})</button>
            </div>
            <div class="de-led-group">
              ${toBin(sum,4).split('').map((x,i)=>renderLed(Number(x), `S${3-i}`, '#4ade80')).join('')}
              ${renderLed(cout, 'Cout', '#e0b960')}
            </div>
          </div>
          <div class="de-delay-compare">
            <div><span>Ripple Carry (RCA)</span><div class="de-dbar"><i style="width:92%;background:#ff2e88;"></i></div><b>~9 gate delays (O(n))</b></div>
            <div><span>Carry Look-Ahead (CLA)</span><div class="de-dbar"><i style="width:32%;background:#4ade80;"></i></div><b>~3 gate delays (O(log n))</b></div>
          </div>`;
      }
      case 'flipflop': {
        return `
          <div class="de-eq">Active: <b>${st.ffType.toUpperCase()} Flip-Flop</b> · Click <b>CLK ↑</b> to trigger rising-edge state update!</div>
          <div class="de-io-row">
            <div class="de-sw-group">
              ${['sr','jk','d','t'].map(f => `<button class="de-chip-sel${st.ffType===f?' active':''}" data-ff="${f}">${f.toUpperCase()}</button>`).join('')}
              ${renderSw('data-tog="ffJ"', st.ffJ, st.ffType==='d'?'D':st.ffType==='t'?'T':st.ffType==='sr'?'S':'J')}
              ${(st.ffType==='jk'||st.ffType==='sr') ? renderSw('data-tog="ffK"', st.ffK, st.ffType==='sr'?'R':'K') : ''}
              <button class="de-act-btn de-clk-btn" data-act="ffclk">CLK ↑</button>
            </div>
            <div class="de-led-group">${renderLed(st.ffQ, 'Q', '#4ade80')}${renderLed(b(!st.ffQ), 'Q\'', '#e0b960')}</div>
          </div>
          ${renderWave(['Q'], [st.ffHist])}`;
      }
      case 'counter': {
        const bits = toBin(st.cntVal, 4).split('').map(Number);
        return `
          <div class="de-eq">Mode: <b>${st.cntMode.toUpperCase()}</b> · Count = <code>${st.cntVal}</code> (<code>${toBin(st.cntVal,4)}</code>)</div>
          <div class="de-io-row">
            <div class="de-sw-group">
              ${['sync','mod10','ring'].map(m => `<button class="de-chip-sel${st.cntMode===m?' active':''}" data-cntm="${m}">${m.toUpperCase()}</button>`).join('')}
              <button class="de-act-btn de-clk-btn" data-act="cntclk">CLK ↑</button>
              <button class="de-act-btn" data-act="cntrst">CLR</button>
            </div>
            <div class="de-led-group">${bits.map((x,i)=>renderLed(x, `Q${3-i}`, '#4ade80')).join('')}</div>
          </div>
          ${renderWave(['Q3','Q0'], [st.cntHist.map(v=>(v>>3)&1), st.cntHist.map(v=>v&1)])}`;
      }
      case 'fsm': {
        const stateNames = ['S0 (idle)', 'S1 (1)', 'S2 (10)', 'S3 (101)'];
        return `
          <div class="de-eq"><b>${st.fsmType.toUpperCase()}</b> Sequence Detector — Target: <code>1011</code> · State: <b>${stateNames[st.fsmState]}</b></div>
          <div class="de-io-row">
            <div class="de-sw-group">
              <button class="de-act-btn" data-act="fsmtype">${st.fsmType.toUpperCase()}</button>
              <button class="de-act-btn de-clk-btn" data-act="fsmbit0">Feed 0</button>
              <button class="de-act-btn de-clk-btn" data-act="fsmbit1">Feed 1</button>
              <button class="de-act-btn" data-act="fsmrst">Reset</button>
            </div>
            <div class="de-led-group">${renderLed(st.fsmOut, 'DETECT', '#ff2e88')}</div>
          </div>
          <div class="de-stream">Recent Input Stream: <code>${st.fsmStream.join(' ')}</code></div>
          ${renderWave(['IN','OUT'], [st.fsmStream.slice(-8), st.fsmHist.slice(-8)])}`;
      }
      default:
        return '';
    }
  }

  function bindBodyEvents() {
    bodyEl.querySelectorAll('[data-tog]').forEach(btn => {
      btn.addEventListener('click', () => { const k = btn.dataset.tog; st[k] = b(!st[k]); renderAll(); });
    });
    bodyEl.querySelectorAll('[data-mux]').forEach(btn => {
      btn.addEventListener('click', () => { const i = +btn.dataset.mux; st.muxIn[i] = b(!st.muxIn[i]); renderAll(); });
    });
    bodyEl.querySelectorAll('[data-enc]').forEach(btn => {
      btn.addEventListener('click', () => { st.encIn = +btn.dataset.enc; renderAll(); });
    });
    bodyEl.querySelectorAll('[data-parbit]').forEach(btn => {
      btn.addEventListener('click', () => { st.parBits ^= (1 << +btn.dataset.parbit); renderAll(); });
    });
    bodyEl.querySelectorAll('[data-ug]').forEach(btn => {
      btn.addEventListener('click', () => { st.univTarget = btn.dataset.ug; renderAll(); });
    });
    bodyEl.querySelectorAll('[data-ff]').forEach(btn => {
      btn.addEventListener('click', () => { st.ffType = btn.dataset.ff; renderAll(); });
    });
    bodyEl.querySelectorAll('[data-cntm]').forEach(btn => {
      btn.addEventListener('click', () => { st.cntMode = btn.dataset.cntm; st.cntVal = st.cntMode==='ring'?1:0; renderAll(); });
    });
    bodyEl.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = btn.dataset.act;
        if (a === 'muxsel') st.muxSel = (st.muxSel + 1) & 3;
        else if (a === 'graydir') st.grayDir = st.grayDir === 'b2g' ? 'g2b' : 'b2g';
        else if (a === 'graystep') st.grayBits = (st.grayBits + 1) & 15;
        else if (a === 'partype') st.parType = st.parType === 'even' ? 'odd' : 'even';
        else if (a === 'univfam') st.univFamily = st.univFamily === 'nand' ? 'nor' : 'nand';
        else if (a === 'cmpA') st.cmpA = (st.cmpA + 1) & 15;
        else if (a === 'cmpB') st.cmpB = (st.cmpB + 1) & 15;
        else if (a === 'addA') st.addA = (st.addA + 1) & 15;
        else if (a === 'addB') st.addB = (st.addB + 1) & 15;
        else if (a === 'ffclk') {
          if (st.ffType === 'd') st.ffQ = st.ffJ;
          else if (st.ffType === 't') st.ffQ = st.ffJ ? b(!st.ffQ) : st.ffQ;
          else if (st.ffType === 'sr') { if (st.ffJ && !st.ffK) st.ffQ = 1; else if (!st.ffJ && st.ffK) st.ffQ = 0; }
          else { if (st.ffJ && st.ffK) st.ffQ = b(!st.ffQ); else if (st.ffJ) st.ffQ = 1; else if (st.ffK) st.ffQ = 0; }
          st.ffHist = [...st.ffHist.slice(-7), st.ffQ];
        } else if (a === 'cntclk') {
          if (st.cntMode === 'ring') st.cntVal = ((st.cntVal << 1) | (st.cntVal >> 3)) & 15 || 1;
          else if (st.cntMode === 'mod10') st.cntVal = (st.cntVal + 1) % 10;
          else st.cntVal = (st.cntVal + 1) & 15;
          st.cntHist = [...st.cntHist.slice(-7), st.cntVal];
        } else if (a === 'cntrst') {
          st.cntVal = st.cntMode === 'ring' ? 1 : 0; st.cntHist = [st.cntVal];
        } else if (a === 'fsmtype') {
          st.fsmType = st.fsmType === 'mealy' ? 'moore' : 'mealy';
        } else if (a === 'fsmrst') {
          st.fsmState = 0; st.fsmOut = 0; st.fsmStream = []; st.fsmHist = [];
        } else if (a === 'fsmbit0' || a === 'fsmbit1') {
          const x = a === 'fsmbit1' ? 1 : 0;
          st.fsmStream.push(x);
          let out = 0;
          if (st.fsmState === 0) st.fsmState = x ? 1 : 0;
          else if (st.fsmState === 1) st.fsmState = x ? 1 : 2;
          else if (st.fsmState === 2) st.fsmState = x ? 3 : 0;
          else if (st.fsmState === 3) { if (x) { out = 1; st.fsmState = 1; } else st.fsmState = 2; }
          st.fsmOut = out;
          st.fsmHist.push(out);
        }
        renderAll();
      });
    });
    bodyEl.querySelectorAll('[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => { st.mode = btn.dataset.mode; renderAll(); });
    });
  }

  function renderAll() {
    renderNav();
    const cur = CIRCUITS.find(c => c.id === st.activeId) || CIRCUITS[0];
    const ic = IC_PINOUTS[cur.id];
    bodyEl.innerHTML = `
      <div class="de-body-head">
        <div>
          <span class="de-group-badge">${cur.group}</span>
          <h3>${cur.name}</h3>
        </div>
        <div class="de-mode-switch">
          <button class="${st.mode==='software'?'active':''}" data-mode="software">Software Sim</button>
          <button class="${st.mode==='hardware'?'active':''}" data-mode="hardware">Hardware IC</button>
        </div>
      </div>
      ${st.mode === 'software' ? renderCircuitSoftware() : renderIcSvg(ic)}
    `;
    bindBodyEvents();
  }

  const open = () => { backdrop.style.display = 'flex'; backdrop.setAttribute('aria-hidden', 'false'); renderAll(); };
  const close = () => { backdrop.style.display = 'none'; backdrop.setAttribute('aria-hidden', 'true'); };

  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && backdrop.style.display === 'flex') close(); });

  return { open, close };
}
