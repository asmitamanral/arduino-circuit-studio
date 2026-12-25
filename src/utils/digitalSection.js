/**
 * Dedicated Digital Electronics Section — Hardware & Software SEPARATED
 * - Hardware Tab: Persistent Photorealistic 3D Digital Trainer Kit (DT-7400)
 *   Never destroys/recreates WebGL on switch flips, wire placement, or floating card updates!
 *   Real connection-graph diagnostics ("What Went Wrong?"), 3D Hint Guide rings,
 *   "Build From Scratch" step-by-step builder, and rich "Live Explain" for ALL 12 circuits
 *   with mini truth-table highlight, Auto Step, and Next Case controls.
 * - Software Tab: Xilinx Vivado-style RTL Simulator
 */
import { DE_CIRCUITS } from './vivadoVerilog.js';
import { DE_THEORY } from './digitalTheory.js';
import {
  sfx,
  renderIcXrayHTML,
  renderKMapHTML,
  encodeShareState,
  decodeShareState,
  openPrintableLabReport
} from './trainerExtras.js';
import { Trainer3DWorkspace, CIRCUIT_OUT_PORTS } from '../three/trainer3d.js';

const INPUT_LABELS = {
  half_adder:      ['A', 'B'],
  full_adder:      ['A', 'B', 'Cin'],
  half_subtractor: ['A', 'B'],
  full_subtractor: ['A', 'B', 'Bin'],
  mux:             ['I0', 'I1', 'I2', 'I3', 'S1', 'S0'],
  encdec:     ['I0', 'I1', 'I2', 'I3'],
  gray:       ['B3', 'B2', 'B1', 'B0'],
  parity:     ['D3', 'D2', 'D1', 'D0'],
  universal:  ['A', 'B'],
  comparator:      ['A3', 'A2', 'A1', 'A0', 'B3', 'B2', 'B1', 'B0'],
  rcacla:          ['A3', 'A2', 'A1', 'A0', 'B3', 'B2', 'B1', 'B0'],
  sr_ff:           ['S', 'R'],
  jk_ff:           ['J', 'K'],
  d_ff:            ['D'],
  t_ff:            ['T'],
  counter:         ['EN'],
  fsm:        ['b3', 'b2', 'b1', 'b0']
};

const OUTPUT_LABELS = {
  half_adder:      ['Sum', 'Carry'],
  full_adder:      ['Sum', 'Cout'],
  half_subtractor: ['Diff', 'Borrow'],
  full_subtractor: ['Diff', 'Bout'],
  mux:             ['MUX Y', '—', '—', '—', 'O0', 'O1', 'O2', 'O3'],
  encdec:     ['ENC Y1', 'ENC Y0', '—', '—', 'DEC O0', 'DEC O1', 'DEC O2', 'DEC O3'],
  gray:       ['G3', 'G2', 'G1', 'G0'],
  parity:     ['P-Even', 'P-Odd', 'EVEN Flag'],
  universal:  ['NOT', 'AND', 'OR', 'XOR', 'XNOR'],
  comparator:      ['A > B', 'A = B', 'A < B'],
  rcacla:          ['S3', 'S2', 'S1', 'S0', 'Cout'],
  sr_ff:           ['Q', "Q'"],
  jk_ff:           ['Q', "Q'"],
  d_ff:            ['Q', "Q'"],
  t_ff:            ['Q', "Q'"],
  counter:         ['Q3', 'Q2', 'Q1', 'Q0'],
  fsm:        ['DETECT', '—', '—', '—', 'b3', 'b2', 'b1', 'b0']
};

function evalCircuit(id, sw, connectedOutPorts = null, seqState = null, requireWires = false) {
  const [a, b, c, d, e, f, g, h] = sw;
  const out = new Array(10).fill(0);
  let num = 0;

  switch (id) {
    case 'half_adder': {
      out[0] = a ^ b;
      out[1] = a & b;
      num = out[0] + out[1] * 2;
      break;
    }
    case 'full_adder': {
      out[0] = a ^ b ^ c;
      out[1] = (a & b) | (c & (a ^ b));
      num = out[0] + out[1] * 2;
      break;
    }
    case 'half_subtractor': {
      out[0] = a ^ b;
      out[1] = (!a && b) ? 1 : 0;
      num = out[0] + out[1] * 2;
      break;
    }
    case 'full_subtractor': {
      out[0] = a ^ b ^ c;
      out[1] = ((!a && b) || (c && !(a ^ b))) ? 1 : 0;
      num = out[0] + out[1] * 2;
      break;
    }
    case 'mux': {
      const sel = (e << 1) | f;
      const y = [a, b, c, d][sel];
      out[0] = y;
      out[4 + sel] = y;
      num = sel * 10 + y;
      break;
    }
    case 'encdec': {
      const idx = [a, b, c, d].findLastIndex((v) => v === 1);
      const code = idx >= 0 ? idx : 0;
      out[0] = (code >> 1) & 1;
      out[1] = code & 1;
      out[4 + code] = 1;
      num = code;
      break;
    }
    case 'gray': {
      const bin = (a << 3) | (b << 2) | (c << 1) | d;
      const gray = bin ^ (bin >> 1);
      out[0] = (gray >> 3) & 1; out[1] = (gray >> 2) & 1; out[2] = (gray >> 1) & 1; out[3] = gray & 1;
      num = gray;
      break;
    }
    case 'parity': {
      const ones = a + b + c + d;
      out[0] = ones % 2;
      out[1] = (ones + 1) % 2;
      out[2] = ones % 2 === 0 ? 1 : 0;
      num = ones;
      break;
    }
    case 'universal': {
      out[0] = a ? 0 : 1;
      out[1] = a & b;
      out[2] = a | b;
      out[3] = a ^ b;
      out[4] = (a ^ b) ? 0 : 1;
      num = (out[0] << 3) | (out[1] << 2) | (out[2] << 1) | out[3];
      break;
    }
    case 'comparator': {
      const av = (a << 3) | (b << 2) | (c << 1) | d;
      const bv = (e << 3) | (f << 2) | (g << 1) | h;
      out[0] = av > bv ? 1 : 0;
      out[1] = av === bv ? 1 : 0;
      out[2] = av < bv ? 1 : 0;
      num = av;
      break;
    }
    case 'rcacla': {
      const av = (a << 3) | (b << 2) | (c << 1) | d;
      const bv = (e << 3) | (f << 2) | (g << 1) | h;
      const s = av + bv;
      out[0] = (s >> 3) & 1; out[1] = (s >> 2) & 1; out[2] = (s >> 1) & 1; out[3] = s & 1;
      out[4] = s > 15 ? 1 : 0;
      num = s % 100;
      break;
    }
    case 'sr_ff':
    case 'jk_ff':
    case 'd_ff':
    case 't_ff': {
      const q = seqState ? seqState.ffQ : a;
      out[0] = q;
      out[1] = q ? 0 : 1;
      num = q;
      break;
    }
    case 'counter': {
      const v = seqState ? (seqState.cntVal % 16) : ((a << 3) | (b << 2) | (c << 1) | d);
      out[0] = (v >> 3) & 1; out[1] = (v >> 2) & 1; out[2] = (v >> 1) & 1; out[3] = v & 1;
      num = v;
      break;
    }
    case 'fsm': {
      const match = a === 1 && b === 0 && c === 1 && d === 1;
      out[0] = match ? 1 : 0;
      out[4] = a; out[5] = b; out[6] = c; out[7] = d;
      num = match ? 11 : (a * 8 + b * 4 + c * 2 + d) % 100;
      break;
    }
  }

  // Raw theoretical outputs are always returned for Live Explain,
  // while physical LEDs/BCD reflect real wired connections!
  const rawOut = [...out];
  const rawBcd = String(num % 100).padStart(2, '0');
  if (requireWires && connectedOutPorts) {
    const anyConnected = connectedOutPorts.length > 0;
    const maskedOut = out.map((v, i) => (connectedOutPorts.includes(i) ? v : 0));
    return {
      out: maskedOut,
      bcd: anyConnected ? rawBcd : '00',
      rawOut,
      rawBcd
    };
  }
  return { out, bcd: rawBcd, rawOut, rawBcd };
}

function buildExplainData(id, sw, rawOut, rawBcd, seqState) {
  const [a, b, c, d, e, f, g, h] = sw;
  switch (id) {
    case 'half_adder': {
      const s = a ^ b, ca = a & b;
      const cases = [[0,0],[0,1],[1,0],[1,1]];
      return {
        pinHint: 'D1=A · D2=B',
        math: `Sum = ${a}⊕${b} = <b>${s}</b><br/>Carry = ${a}·${b} = <b>${ca}</b> (decimal ${a+b})`,
        cases,
        caseKey: `${a}${b}`,
        cols: ['A','B','Sum','Carry'],
        rows: cases.map(([x,y]) => [x,y, x^y, x&y]),
        activeRow: (a<<1)|b
      };
    }
    case 'full_adder': {
      const s = a ^ b ^ c, co = (a & b) | (c & (a ^ b));
      const cases = [[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
      return {
        pinHint: 'D1=A · D2=B · D3=Cin',
        math: `Sum = ${a}⊕${b}⊕${c} = <b>${s}</b><br/>Cout = (${a}·${b}) + (${c}·(${a}⊕${b})) = <b>${co}</b> (decimal ${a+b+c})`,
        cases,
        caseKey: `${a}${b}${c}`,
        cols: ['A','B','Cin','Sum','Cout'],
        rows: cases.map(([x,y,z]) => [x,y,z, x^y^z, (x&y)|(z&(x^y))]),
        activeRow: (a<<2)|(b<<1)|c
      };
    }
    case 'half_subtractor': {
      const df = a ^ b, bo = (!a && b) ? 1 : 0;
      const cases = [[0,0],[0,1],[1,0],[1,1]];
      return {
        pinHint: 'D1=A · D2=B',
        math: `Diff = ${a}⊕${b} = <b>${df}</b><br/>Borrow = A'·B = <b>${bo}</b>`,
        cases,
        caseKey: `${a}${b}`,
        cols: ['A','B','Diff','Borrow'],
        rows: cases.map(([x,y]) => [x,y, x^y, (!x&&y)?1:0]),
        activeRow: (a<<1)|b
      };
    }
    case 'full_subtractor': {
      const df = a ^ b ^ c, bo = ((!a && b) || (c && !(a ^ b))) ? 1 : 0;
      const cases = [[0,0,0],[0,0,1],[0,1,0],[0,1,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]];
      return {
        pinHint: 'D1=A · D2=B · D3=Bin',
        math: `Diff = ${a}⊕${b}⊕${c} = <b>${df}</b><br/>Bout = (A'·B) + (Bin·(A⊕B)') = <b>${bo}</b>`,
        cases,
        caseKey: `${a}${b}${c}`,
        cols: ['A','B','Bin','Diff','Bout'],
        rows: cases.map(([x,y,z]) => [x,y,z, x^y^z, ((!x&&y)||(z&&!(x^y)))?1:0]),
        activeRow: (a<<2)|(b<<1)|c
      };
    }
    case 'mux': {
      const sel = (e << 1) | f;
      const vals = [a, b, c, d];
      const cases = [[1,0,0,0,0,0],[0,1,0,0,0,1],[0,0,1,0,1,0],[0,0,0,1,1,1],[1,0,1,0,0,1],[1,0,1,0,1,0]];
      return {
        pinHint: 'D1..D4=I0..I3 · D5=S1 · D6=S0',
        math: `Sel = <b>${e}${f}</b> (${sel}) → routes <b>I${sel} = ${vals[sel]}</b> to MUX Y and DEMUX O${sel}`,
        cases,
        caseKey: sw.slice(0, 6).join(''),
        cols: ['S1','S0','Ch','Y'],
        rows: [[0,0,'I0',a],[0,1,'I1',b],[1,0,'I2',c],[1,1,'I3',d]],
        activeRow: sel
      };
    }
    case 'encdec': {
      const idx = [a, b, c, d].findLastIndex((v) => v === 1);
      const code = idx >= 0 ? idx : 0;
      const cases = [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1],[0,1,1,0]];
      return {
        pinHint: 'D1..D4=I0..I3 (highest active wins)',
        math: `Highest active input = <b>${idx >= 0 ? `I${idx}` : 'none'}</b> → Binary <b>${(code>>1)&1}${code&1}</b> → Decoder lights <b>O${code}</b>`,
        cases,
        caseKey: sw.slice(0, 4).join(''),
        cols: ['Active','Y1','Y0','DEC'],
        rows: [['I0',0,0,'O0'],['I1',0,1,'O1'],['I2',1,0,'O2'],['I3',1,1,'O3']],
        activeRow: code
      };
    }
    case 'gray': {
      const bin = (a << 3) | (b << 2) | (c << 1) | d;
      const gray = bin ^ (bin >> 1);
      const gStr = gray.toString(2).padStart(4, '0');
      const cases = [[0,0,0,0],[0,0,1,1],[0,1,0,1],[0,1,1,1],[1,0,0,0],[1,1,1,1]];
      return {
        pinHint: 'D1..D4 = Binary B3..B0',
        math: `B = <code>${a}${b}${c}${d}</code> (${bin})<br/>G = B ⊕ (B >> 1) = <b>${gStr}</b> (dec ${gray})`,
        cases,
        caseKey: `${a}${b}${c}${d}`,
        cols: ['B3..0','G3..0'],
        rows: [[0,0,0,0],[0,0,1,1],[0,1,0,1],[0,1,1,1],[1,0,0,0],[1,1,1,1]].map(r => {
          const v = (r[0]<<3)|(r[1]<<2)|(r[2]<<1)|r[3];
          return [r.join(''), (v^(v>>1)).toString(2).padStart(4,'0')];
        }),
        activeRow: cases.findIndex(r => r.join('') === `${a}${b}${c}${d}`)
      };
    }
    case 'parity': {
      const ones = a + b + c + d;
      const cases = [[0,0,0,0],[0,0,0,1],[0,0,1,1],[0,1,1,1],[1,1,1,1]];
      return {
        pinHint: 'D1..D4 = 4-bit Data Word',
        math: `Count of 1s in <code>${a}${b}${c}${d}</code> = <b>${ones}</b> (${ones%2===0?'EVEN':'ODD'})<br/>P-Even = <b>${ones%2}</b> · P-Odd = <b>${(ones+1)%2}</b>`,
        cases,
        caseKey: `${a}${b}${c}${d}`,
        cols: ['Data','1s','Pe','Po'],
        rows: cases.map(r => { const s = r.reduce((x,y)=>x+y,0); return [r.join(''), s, s%2, (s+1)%2]; }),
        activeRow: cases.findIndex(r => r.join('') === `${a}${b}${c}${d}`)
      };
    }
    case 'universal': {
      const cases = [[0,0],[0,1],[1,0],[1,1]];
      return {
        pinHint: 'D1=A · D2=B (All built from 74LS00 NAND)',
        math: `NOT(${a}) = <b>${a?0:1}</b> · AND = <b>${a&b}</b> · OR = <b>${a|b}</b><br/>XOR = <b>${a^b}</b> · XNOR = <b>${(a^b)?0:1}</b>`,
        cases,
        caseKey: `${a}${b}`,
        cols: ['A','B','AND','OR','XOR'],
        rows: cases.map(([x,y]) => [x,y, x&y, x|y, x^y]),
        activeRow: (a<<1)|b
      };
    }
    case 'comparator': {
      const av = (a<<3)|(b<<2)|(c<<1)|d;
      const bv = (e<<3)|(f<<2)|(g<<1)|h;
      const rel = av > bv ? 'A > B' : av === bv ? 'A = B' : 'A < B';
      const cases = [[0,1,0,1,0,0,1,1],[0,1,0,1,0,1,0,1],[0,0,1,0,0,1,1,0],[1,1,0,0,0,1,1,0]];
      return {
        pinHint: 'D1..D4=A · D5..D8=B',
        math: `A = <b>${av}</b> (<code>${a}${b}${c}${d}</code>) vs B = <b>${bv}</b> (<code>${e}${f}${g}${h}</code>)<br/>Result: <b>${rel}</b>`,
        cases,
        caseKey: sw.slice(0, 8).join(''),
        cols: ['A','B','>','=','<'],
        rows: cases.map(r => {
          const x=(r[0]<<3)|(r[1]<<2)|(r[2]<<1)|r[3], y=(r[4]<<3)|(r[5]<<2)|(r[6]<<1)|r[7];
          return [x,y, x>y?1:0, x===y?1:0, x<y?1:0];
        }),
        activeRow: cases.findIndex(r => r.join('') === sw.slice(0,8).join(''))
      };
    }
    case 'rcacla': {
      const av = (a<<3)|(b<<2)|(c<<1)|d;
      const bv = (e<<3)|(f<<2)|(g<<1)|h;
      const s = av + bv;
      const cases = [[0,0,1,1,0,1,0,0],[0,1,1,1,0,0,1,1],[1,0,1,0,0,1,1,0],[1,1,1,1,0,0,0,1]];
      return {
        pinHint: 'D1..D4=A · D5..D8=B (4-bit Adder)',
        math: `${av} + ${bv} = <b>${s}</b> → Sum = <code>${(s&15).toString(2).padStart(4,'0')}</code>, Cout = <b>${s>15?1:0}</b>`,
        cases,
        caseKey: sw.slice(0, 8).join(''),
        cols: ['A','B','Sum','Cout'],
        rows: cases.map(r => {
          const x=(r[0]<<3)|(r[1]<<2)|(r[2]<<1)|r[3], y=(r[4]<<3)|(r[5]<<2)|(r[6]<<1)|r[7];
          const sm = x+y;
          return [x,y, sm&15, sm>15?1:0];
        }),
        activeRow: cases.findIndex(r => r.join('') === sw.slice(0,8).join(''))
      };
    }
    case 'sr_ff': {
      const q = seqState ? seqState.ffQ : 0;
      const mode = (!a && !b) ? 'HOLD' : (!a && b) ? 'RESET (0)' : (a && !b) ? 'SET (1)' : 'INVALID (S=R=1)';
      return {
        pinHint: 'D1=S · D2=R · Press CLK ↑ to latch!',
        math: `S=${a}, R=${b} → Next mode: <b>${mode}</b><br/>Latched Q = <b>${q}</b>, Q' = <b>${q?0:1}</b>`,
        cases: [[0,0],[0,1],[1,0],[1,1]],
        caseKey: `${a}${b}`,
        cols: ['S','R','Q(next)'],
        rows: [[0,0,'Hold'],[0,1,'Reset 0'],[1,0,'Set 1'],[1,1,'Invalid']],
        activeRow: (a<<1)|b
      };
    }
    case 'jk_ff': {
      const q = seqState ? seqState.ffQ : 0;
      const mode = (!a && !b) ? 'HOLD' : (!a && b) ? 'RESET (0)' : (a && !b) ? 'SET (1)' : 'TOGGLE';
      return {
        pinHint: 'D1=J · D2=K · Press CLK ↑ to latch!',
        math: `J=${a}, K=${b} → Next mode: <b>${mode}</b><br/>Latched Q = <b>${q}</b>, Q' = <b>${q?0:1}</b>`,
        cases: [[0,0],[0,1],[1,0],[1,1]],
        caseKey: `${a}${b}`,
        cols: ['J','K','Q(next)'],
        rows: [[0,0,'Hold'],[0,1,'Reset 0'],[1,0,'Set 1'],[1,1,'Toggle']],
        activeRow: (a<<1)|b
      };
    }
    case 'd_ff': {
      const q = seqState ? seqState.ffQ : 0;
      return {
        pinHint: 'D1=D · Press CLK ↑ to capture D!',
        math: `D=${a} → Next Q = <b>${a}</b> (follows D on ↑CLK)<br/>Latched Q = <b>${q}</b>, Q' = <b>${q?0:1}</b>`,
        cases: [[0],[1]],
        caseKey: `${a}`,
        cols: ['D','Q(next)'],
        rows: [[0,'0'],[1,'1']],
        activeRow: a
      };
    }
    case 't_ff': {
      const q = seqState ? seqState.ffQ : 0;
      return {
        pinHint: 'D1=T · Press CLK ↑ to clock!',
        math: `T=${a} → ${a ? 'TOGGLE (Q becomes ' + (q?0:1) + ')' : 'HOLD (Q stays ' + q + ')'}<br/>Latched Q = <b>${q}</b>, Q' = <b>${q?0:1}</b>`,
        cases: [[0],[1]],
        caseKey: `${a}`,
        cols: ['T','Q(next)'],
        rows: [[0,'Hold (Q)'],[1,"Toggle (Q')"]],
        activeRow: a
      };
    }
    case 'counter': {
      const v = seqState ? seqState.cntVal % 16 : 0;
      return {
        pinHint: 'Press CLK ↑ to increment 4-bit counter',
        math: `Count = <b>${v}</b> (<code>${v.toString(2).padStart(4,'0')}</code>) · BCD <b>${rawBcd}</b><br/>Mod-16 wraps 15 → 0 automatically`,
        cases: [[1],[0]],
        caseKey: `${a}`,
        cols: ['Dec','Q3..Q0'],
        rows: [[v, v.toString(2).padStart(4,'0')], [(v+1)%16, ((v+1)%16).toString(2).padStart(4,'0')]],
        activeRow: 0
      };
    }
    case 'fsm': {
      const match = a===1 && b===0 && c===1 && d===1;
      const cases = [[0,0,0,0],[1,0,0,1],[1,0,1,0],[1,0,1,1]];
      return {
        pinHint: 'Target sequence: 1011 on D1..D4',
        math: `Pattern <code>${a}${b}${c}${d}</code> vs target <code>1011</code><br/>DETECT = <b>${match ? '1 (MATCH!)' : '0'}</b>`,
        cases,
        caseKey: `${a}${b}${c}${d}`,
        cols: ['Seq','State','Out'],
        rows: [['0000','S0',0],['1001','S1',0],['1010','S3',0],['1011','MATCH',1]],
        activeRow: cases.findIndex(r => r.join('') === `${a}${b}${c}${d}`)
      };
    }
    default:
      return {
        pinHint: 'D1..D4 active inputs',
        math: `Inputs <code>${sw.slice(0,4).join('')}</code> → BCD <b>${rawBcd}</b>`,
        cases: [[0,0],[0,1],[1,0],[1,1]],
        caseKey: `${a}${b}`,
        cols: ['A','B'],
        rows: [[0,0],[0,1],[1,0],[1,1]],
        activeRow: (a<<1)|b
      };
  }
}

export function initDigitalElectronicsSection() {
  const container = document.getElementById('ardenceDigitalView');
  if (!container) return null;

  const st = {
    mode: 'hardware',
    circuitId: 'half_adder',
    powerOn: true,
    numIn: 10,
    numOut: 10,
    wireMode: false,
    wireColor: '#ef4444',
    showPresetWires: true,
    explainOpen: false,
    diagOpen: false,
    theoryOpen: false,
    selectedIcXray: null,
    shortTrip: false,
    challengeStreak: 0,
    challengeActive: false,
    camPreset: 'iso',
    autoStep: false,
    muted: false,
    waveCursorCol: -1,
    customVerilog: {},
    customWave: {},
    sw: [1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    seqState: { ffQ: 0, cntVal: 0 },
    vivadoPane: 'elaborated',
    simTimeNs: 80,
    statusMsg: 'Orbit by dragging · Click 3D toggle switches (D1–D10) · Or enable Live Wire Mode to patch sockets.',
    tclLogs: [
      'Vivado v2024.2 (64-bit) — Ardence RTL Engine',
      'INFO: [Project 1-19] Loading digital_electronics.xpr ...',
      'INFO: [Synth 8-6157] Ready. Click "Open Elaborated Design" or "Run Simulation".'
    ]
  };

  let trainer3d = null;
  let hwShellMounted = false;
  let autoStepTimer = null;

  function stopAutoStep() {
    if (autoStepTimer) {
      clearInterval(autoStepTimer);
      autoStepTimer = null;
    }
    st.autoStep = false;
  }

  function startAutoStep() {
    stopAutoStep();
    st.autoStep = true;
    autoStepTimer = setInterval(() => {
      if (st.mode !== 'hardware' || !st.explainOpen) { stopAutoStep(); updateHardwareUI(); return; }
      const cur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
      if (cur.id === 'counter') {
        st.seqState.cntVal = (st.seqState.cntVal + 1) % 16;
        updateHardwareUI();
        return;
      }
      const ev = evalCircuit(cur.id, st.sw, null, st.seqState, false);
      const ex = buildExplainData(cur.id, st.sw, ev.rawOut, ev.rawBcd, st.seqState);
      if (!ex.cases.length) return;
      const idx = ex.cases.findIndex((cs) => cs.join('') === ex.caseKey);
      const next = ex.cases[(idx + 1) % ex.cases.length];
      st.sw.fill(0);
      next.forEach((v, i) => { st.sw[i] = v; });
      if (cur.id === 'jk_ff' || cur.id === 'sr_ff') {
        const x = st.sw[0], y = st.sw[1];
        if (x && y && cur.id === 'jk_ff') st.seqState.ffQ = st.seqState.ffQ ? 0 : 1;
        else if (x && !y) st.seqState.ffQ = 1;
        else if (!x && y) st.seqState.ffQ = 0;
      } else if (cur.id === 'd_ff') {
        st.seqState.ffQ = st.sw[0] ? 1 : 0;
      } else if (cur.id === 't_ff') {
        if (st.sw[0]) st.seqState.ffQ = st.seqState.ffQ ? 0 : 1;
      }
      updateHardwareUI();
    }, 1250);
  }

  function setStatus(msg) {
    st.statusMsg = msg;
    const el = container.querySelector('#dtk3dStatus');
    if (el) el.textContent = msg;
  }

  function renderExplainCard(cur, rawOut, rawBcd) {
    if (!st.explainOpen) return '';
    const ex = buildExplainData(cur.id, st.sw, rawOut, rawBcd, st.seqState);
    return `
      <div class="dtk-float-card dtk-explain-card">
        <div class="dtk-fc-head">
          <strong>Live Explain · ${cur.name}</strong>
          <button id="dtkCloseExplain" title="Close">✕</button>
        </div>
        <div class="dtk-fc-body">
          <div class="dtk-exp-hint">${ex.pinHint}</div>
          <div class="dtk-exp-math">${ex.math}</div>
          <div class="dtk-exp-cases">
            <span>Case:</span>
            ${ex.cases.map((cs) => `<button class="dtk-case-btn${cs.join('') === ex.caseKey ? ' active' : ''}" data-exp-case="${cs.join('')}">${cs.join('')}</button>`).join('')}
          </div>
          <div class="dtk-exp-controls">
            <button class="dtk-mini-act${st.autoStep ? ' active' : ''}" id="dtkAutoStepBtn">${st.autoStep ? '⏸ Pause' : '▶ Auto Step'}</button>
            <button class="dtk-mini-act" id="dtkNextCaseBtn">Next Case ▸</button>
          </div>
          ${ex.cols && ex.rows ? `
            <table class="dtk-tt">
              <thead><tr>${ex.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
              <tbody>
                ${ex.rows.map((row, ri) => `<tr class="${ri === ex.activeRow ? 'active' : ''}">${row.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('')}
              </tbody>
            </table>` : ''}
          ${renderKMapHTML(cur.id, st.sw)}
        </div>
      </div>`;
  }

  function renderIcXrayCard() {
    if (!st.selectedIcXray) return '';
    return `
      <div class="dtk-float-card dtk-xray-card">
        <div class="dtk-fc-head">
          <strong>IC X-Ray · ${st.selectedIcXray}</strong>
          <button id="dtkCloseXray" title="Close">✕</button>
        </div>
        <div class="dtk-fc-body">
          ${renderIcXrayHTML(st.selectedIcXray)}
          <div class="dtk-exp-hint">Pin 14 = +5V VCC (red) · Pin 7 = GND (slate). Click any other IC on the board to inspect!</div>
        </div>
      </div>`;
  }

  function renderDiagCard(report, cur, rawBcd) {
    if (!st.diagOpen) return '';
    const pct = report.totalCount ? Math.round((report.doneCount / report.totalCount) * 100) : 0;
    const verified = st.powerOn && report.complete;
    return `
      <div class="dtk-float-card dtk-diag-card${verified ? ' verified' : ''}">
        <div class="dtk-fc-head">
          <strong>${verified ? '✓ Circuit Verified' : 'Wiring Diagnostic'} · ${report.doneCount}/${report.totalCount}</strong>
          <button id="dtkCloseDiag" title="Close">✕</button>
        </div>
        <div class="dtk-fc-body">
          <div class="dtk-progress-track"><div class="dtk-progress-fill" style="width:${pct}%"></div></div>
          <div class="dtk-diag-list">
            ${!st.powerOn ? `<div class="dtk-diag-row err"><span>✕</span>POWER rocker is OFF — click POWER ON.</div>` : ''}
            ${report.allChecks.map((it) => `<div class="dtk-diag-row ${it.ok ? 'ok' : 'err'}"><span>${it.ok ? '✓' : '✕'}</span><span>${it.label}</span></div>`).join('')}
            ${verified ? `<div class="dtk-diag-row ok"><span>★</span><span>All connections live! Truth table matches (BCD: ${rawBcd}).</span></div>` : ''}
          </div>
          <div class="dtk-diag-actions">
            ${!report.complete ? `
              <button class="dtk-mini-act accent" id="dtkHintWireBtn">Show Next Hint</button>
              <button class="dtk-mini-act" id="dtkStepWireBtn">Wire Next Step</button>
              <button class="dtk-mini-act" id="dtkUndoWireBtn">Undo Wire</button>
            ` : ''}
            <button class="dtk-mini-act success" id="dtkAutoFixBtn">${report.complete ? 'Reset Preset' : 'Auto-Fix All'}</button>
          </div>
          <div class="dtk-exp-hint">Tip: In Wire Mode click any two brass sockets (+5V, GND, RAIL_VCC, RAIL_GND, IC Pin 14/7, IN/OUT).</div>
        </div>
      </div>`;
  }

  function renderTheoryCard(cur) {
    const th = DE_THEORY[cur.id];
    if (!th) return '';
    return `
      <div class="dtk-float-card dtk-theory-card">
        <div class="dtk-fc-head">
          <strong>Theory Notes · ${th.title}</strong>
          <button id="dtkCloseTheory" title="Close">✕</button>
        </div>
        <div class="dtk-fc-body dtk-theory-body">
          <p class="dtk-th-p">${th.overview}</p>
          <div class="dtk-th-block">
            <span class="dtk-th-lbl">Equations</span>
            <div class="dtk-th-eqs">${th.equations.map((e) => `<code>${e}</code>`).join('')}</div>
          </div>
          <div class="dtk-th-block">
            <span class="dtk-th-lbl">ICs &amp; Pinout</span>
            <p class="dtk-th-p">${th.icsNote}</p>
          </div>
          <div class="dtk-th-grid">
            <div class="dtk-th-block">
              <span class="dtk-th-lbl">Working Principle</span>
              <ul>${th.working.map((w) => `<li>${w}</li>`).join('')}</ul>
            </div>
            <div class="dtk-th-block">
              <span class="dtk-th-lbl">Applications</span>
              <ul>${th.apps.map((a) => `<li>${a}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="dtk-th-block dtk-th-warn">
            <span class="dtk-th-lbl">Common Lab / Exam Mistakes</span>
            <ul>${th.mistakes.map((m) => `<li>${m}</li>`).join('')}</ul>
          </div>
        </div>
      </div>`;
  }

  function bindFloatingCardEvents(cur) {
    container.querySelector('#dtkCloseXray')?.addEventListener('click', () => {
      st.selectedIcXray = null;
      updateHardwareUI();
    });
    container.querySelector('#dtkCloseTheory')?.addEventListener('click', () => {
      st.theoryOpen = false;
      updateHardwareUI();
    });
    container.querySelector('#dtkCloseExplain')?.addEventListener('click', () => {
      st.explainOpen = false;
      stopAutoStep();
      updateHardwareUI();
    });
    container.querySelector('#dtkAutoStepBtn')?.addEventListener('click', () => {
      if (st.autoStep) stopAutoStep();
      else startAutoStep();
      updateHardwareUI();
    });
    container.querySelector('#dtkNextCaseBtn')?.addEventListener('click', () => {
      if (cur.id === 'counter') {
        st.seqState.cntVal = (st.seqState.cntVal + 1) % 16;
        updateHardwareUI();
        return;
      }
      const ev = evalCircuit(cur.id, st.sw, null, st.seqState, false);
      const ex = buildExplainData(cur.id, st.sw, ev.rawOut, ev.rawBcd, st.seqState);
      const idx = ex.cases.findIndex((cs) => cs.join('') === ex.caseKey);
      const next = ex.cases[(idx + 1) % ex.cases.length];
      st.sw.fill(0);
      next.forEach((v, i) => { st.sw[i] = v; });
      updateHardwareUI();
    });
    container.querySelectorAll('[data-exp-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bits = btn.dataset.expCase.split('').map(Number);
        st.sw.fill(0);
        bits.forEach((v, i) => { st.sw[i] = v; });
        updateHardwareUI();
      });
    });

    container.querySelector('#dtkCloseDiag')?.addEventListener('click', () => {
      st.diagOpen = false;
      trainer3d?.clearHint();
      updateHardwareUI();
    });
    container.querySelector('#dtkHintWireBtn')?.addEventListener('click', () => {
      if (!trainer3d) return;
      const rep = trainer3d.getConnectionReport();
      if (rep.missingEdges.length) {
        const e = rep.missingEdges[0];
        st.wireMode = true;
        trainer3d.wireMode = true;
        trainer3d.highlightStep(e.from, e.to);
        setStatus(`Hint highlighted in 3D: connect ${e.from} → ${e.to}`);
        updateHardwareUI();
      }
    });
    container.querySelector('#dtkStepWireBtn')?.addEventListener('click', () => {
      if (!trainer3d) return;
      const wired = trainer3d.wireNextMissingStep();
      if (wired) setStatus(`Auto-wired step: ${wired.reason}`);
      updateHardwareUI();
    });
    container.querySelector('#dtkUndoWireBtn')?.addEventListener('click', () => {
      if (!trainer3d) return;
      const u = trainer3d.undoLastWire();
      setStatus(u ? `Removed wire ${u.aLabel} ↔ ${u.bLabel}` : 'No custom wires to undo.');
      updateHardwareUI();
    });
    container.querySelector('#dtkAutoFixBtn')?.addEventListener('click', () => {
      st.showPresetWires = true;
      st.powerOn = true;
      st.wireMode = false;
      if (trainer3d) {
        trainer3d.wireMode = false;
        trainer3d.restorePresetWires();
      }
      setStatus('All IC power, input & output wires verified and restored.');
      updateHardwareUI();
    });
  }

  function updateHardwareUI() {
    if (st.mode !== 'hardware' || !hwShellMounted) return;
    const cur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
    const isSeq = ['sr_ff', 'jk_ff', 'd_ff', 't_ff', 'counter'].includes(cur.id);
    const inLabels = INPUT_LABELS[cur.id] || [];
    const outLabels = OUTPUT_LABELS[cur.id] || [];

    const report = trainer3d ? trainer3d.getConnectionReport() : {
      isPreset: st.showPresetWires, complete: st.showPresetWires, doneCount: 0, totalCount: 0, totalWires: 0,
      connectedOutPorts: st.showPresetWires ? (CIRCUIT_OUT_PORTS[cur.id] || []) : [],
      missingEdges: [], allChecks: []
    };

    const { out, bcd, rawOut, rawBcd } = st.powerOn
      ? evalCircuit(cur.id, st.sw, report.connectedOutPorts, st.seqState, !report.isPreset)
      : { out: new Array(10).fill(0), bcd: '--', rawOut: new Array(10).fill(0), rawBcd: '--' };

    // Sync 3D hardware WITHOUT recreating the scene
    if (trainer3d) {
      trainer3d.wireMode = st.wireMode;
      trainer3d.wireColor = st.wireColor;
      trainer3d.setIoCount(st.numIn, st.numOut);
      trainer3d.updateState({ powerOn: st.powerOn, sw: st.sw, out, bcd });
    }

    // Sidebar active class
    container.querySelectorAll('[data-de-sel]').forEach((b) => {
      b.classList.toggle('active', b.dataset.deSel === st.circuitId);
    });

    // Meta bar
    const titleEl = container.querySelector('#dtkCircuitTitle');
    if (titleEl) titleEl.innerHTML = `<strong>${cur.name}</strong> · ICs: <code>${cur.ics.join(' + ')}</code>`;
    const statusEl = container.querySelector('#dtk3dStatus');
    if (statusEl) statusEl.textContent = st.statusMsg;

    // Toolbar states
    container.querySelector('#dtkOrbitModeBtn')?.classList.toggle('active', !st.wireMode);
    container.querySelector('#dtkWireModeBtn')?.classList.toggle('active', st.wireMode);
    container.querySelector('#dtkExplainBtn')?.classList.toggle('active', st.explainOpen);
    container.querySelector('#dtkDiagBtn')?.classList.toggle('active', st.diagOpen);
    container.querySelector('#dtkTheoryBtn')?.classList.toggle('active', st.theoryOpen);
    container.querySelector('#dtkPresetWiresBtn')?.classList.toggle('active', report.isPreset);
    const clkBtn = container.querySelector('#dtkClkPulseBtn');
    if (clkBtn) clkBtn.style.display = isSeq ? '' : 'none';
    const pwrBtn = container.querySelector('#dtkPowerBtn');
    if (pwrBtn) {
      const lbl = pwrBtn.querySelector('span');
      if (lbl) lbl.textContent = st.powerOn ? 'POWER ON' : 'POWER OFF';
      else pwrBtn.textContent = st.powerOn ? 'POWER ON' : 'POWER OFF';
      pwrBtn.classList.toggle('on-red', st.powerOn);
    }
    const bcdEl = container.querySelector('#dtkBcdVal');
    if (bcdEl) bcdEl.textContent = bcd;
    const wireCntEl = container.querySelector('#dtkWireCountChip');
    if (wireCntEl) {
      wireCntEl.textContent = report.isPreset ? `PRESET · ${report.totalCount}w` : `${report.doneCount}/${report.totalCount}w`;
      wireCntEl.classList.toggle('ok', report.complete);
    }

    container.querySelectorAll('[data-wcol]').forEach((b) => {
      b.classList.toggle('active', b.dataset.wcol === st.wireColor);
    });

    // Side-by-side inspector panel (zero overlap, zero scrolling away from board!)
    const overlay = container.querySelector('#dtkFloatOverlay');
    const splitEl = container.querySelector('#dtkSplitStage');
    const anyOpen = st.explainOpen || st.diagOpen || st.theoryOpen || Boolean(st.selectedIcXray);
    if (splitEl) splitEl.classList.toggle('has-panel', anyOpen);
    if (overlay) {
      overlay.innerHTML =
        renderIcXrayCard() +
        renderExplainCard(cur, rawOut, rawBcd) +
        renderDiagCard(report, cur, rawBcd) +
        (st.theoryOpen ? renderTheoryCard(cur) : '');
      bindFloatingCardEvents(cur);
    }

    const shortBanner = container.querySelector('#dtkShortBanner');
    if (shortBanner) shortBanner.style.display = st.shortTrip ? 'flex' : 'none';
    const sndBtn = container.querySelector('#dtkSoundBtn');
    if (sndBtn) sndBtn.textContent = st.muted ? '🔇' : '🔊';
    container.querySelectorAll('[data-cam-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.camPreset === st.camPreset);
    });
    if (st.challengeActive && report.complete && trainer3d && !report.isPreset) {
      st.challengeActive = false;
      st.challengeStreak += 1;
      sfx.chime();
      setStatus(`🎉 Fault fixed! Debug streak: ${st.challengeStreak}`);
    }
    const chBtn = container.querySelector('#dtkChallengeBtn');
    if (chBtn) {
      chBtn.classList.toggle('active', st.challengeActive);
      const lbl = chBtn.querySelector('span');
      if (lbl) lbl.textContent = st.challengeStreak ? `Fault (${st.challengeStreak})` : 'Fault';
    }

    // Input mirror strip
    const inStrip = container.querySelector('#dtkInStrip');
    if (inStrip) {
      inStrip.innerHTML = `
        <span>Inputs (D1–D${st.numIn}):</span>
        ${st.sw.slice(0, st.numIn).map((v, i) => `
          <button class="dtk-qbtn${v && st.powerOn ? ' on' : ''}" data-dtk-sw="${i}">
            D${i + 1}${inLabels[i] ? ` (${inLabels[i]})` : ''}:${v}
          </button>`).join('')}
        <button class="dtk-qbtn" id="dtkResetInBtn" title="Set all inputs to 0">Reset 0</button>
      `;
      inStrip.querySelectorAll('[data-dtk-sw]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = +btn.dataset.dtkSw;
          st.sw[i] = st.sw[i] ? 0 : 1;
          updateHardwareUI();
        });
      });
      inStrip.querySelector('#dtkResetInBtn')?.addEventListener('click', () => {
        st.sw.fill(0);
        updateHardwareUI();
      });
    }

    // Output mirror strip
    const outStrip = container.querySelector('#dtkOutLegend');
    if (outStrip) {
      outStrip.innerHTML = `
        <span>Outputs:</span>
        ${outLabels.map((lbl, i) => {
          if (lbl === '—') return '';
          const wired = report.connectedOutPorts.includes(i);
          const val = st.powerOn && wired ? out[i] : 0;
          return `<span class="dtk-qbtn${val ? ' on' : ''}${!wired ? ' unwired' : ''}" title="${wired ? 'Output wired' : 'Not wired — connect IC output to OUT_D' + (i+1)}">D${i + 1} ${lbl}: <b>${val}</b>${!wired ? ' ·open' : ''}</span>`;
        }).join('')}
      `;
    }
  }

  function mountHardwareShell() {
    const cur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
    container.innerHTML = `
      <div class="de-section-shell">
        <div class="de-section-header">
          <div>
            <h2>Digital Electronics Lab</h2>
            <p>Dedicated Hardware Trainer Kit &amp; Vivado RTL Simulation Environment — all 17 Combinational &amp; Sequential Circuits.</p>
          </div>
          <div class="de-section-tabs" role="tablist">
            <button class="de-sec-tab active" id="deTabHardware">Hardware · Trainer Kit</button>
            <button class="de-sec-tab" id="deTabVivado">Software · Vivado Sim</button>
          </div>
        </div>

        <div class="de-hw-layout">
          <aside class="de-sec-sidebar">
            <div class="de-sec-cat"><span>Combinational</span><b>11</b></div>
            ${DE_CIRCUITS.filter((c) => c.group === 'Combinational').map((c) => `
              <button class="de-sec-item${st.circuitId === c.id ? ' active' : ''}" data-de-sel="${c.id}">
                <span class="de-ic-chip" aria-hidden="true"><i></i></span>
                <span class="de-item-copy">
                  <strong>${c.name}</strong>
                  <small>${c.ics[0]}</small>
                </span>
              </button>`).join('')}
            <div class="de-sec-cat"><span>Sequential</span><b>6</b></div>
            ${DE_CIRCUITS.filter((c) => c.group === 'Sequential').map((c) => `
              <button class="de-sec-item${st.circuitId === c.id ? ' active' : ''}" data-de-sel="${c.id}">
                <span class="de-ic-chip seq" aria-hidden="true"><i></i></span>
                <span class="de-item-copy">
                  <strong>${c.name}</strong>
                  <small>${c.ics[0]}</small>
                </span>
              </button>`).join('')}
          </aside>

          <div class="dtk-stage">
            <div class="dtk-meta-bar">
              <div id="dtkCircuitTitle"><strong>${cur.name}</strong> · ICs: <code>${cur.ics.join(' + ')}</code></div>
              <span id="dtk3dStatus">${st.statusMsg}</span>
            </div>

            <div class="dtk-console-deck">
              <div class="dtk-deck-row dtk-deck-top">
                <div class="dtk-seg-switch" role="group" aria-label="Interaction mode">
                  <button class="dtk-seg-btn active" id="dtkOrbitModeBtn" title="Orbit camera & flip switches">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l7.07 17 2.51-7.39L21 11.07z"/></svg>
                    <span>Orbit</span>
                  </button>
                  <button class="dtk-seg-btn" id="dtkWireModeBtn" title="Click any two sockets to patch a wire">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="6" r="2.4"/><path d="M7.5 16.5C12 14 12 10 16.5 7.5"/></svg>
                    <span>Wire</span>
                  </button>
                </div>

                <div class="dtk-wire-rack" title="Jump-wire spool color">
                  ${['#ef4444','#f59e0b','#22c55e','#38bdf8','#a78bfa'].map((col) => `<button class="dtk-wdot${st.wireColor === col ? ' active' : ''}" data-wcol="${col}" style="--wc:${col};background:${col}" title="Wire color ${col}"></button>`).join('')}
                </div>

                <div class="dtk-key-cluster">
                  <button class="dtk-key key-amber" id="dtkScratchBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                    <span>Scratch</span>
                  </button>
                  <button class="dtk-key key-rose" id="dtkDiagBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4m0 4h.01"/></svg>
                    <span>Diagnose</span>
                  </button>
                  <button class="dtk-key key-mint" id="dtkPresetWiresBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
                    <span>Preset</span>
                  </button>
                  <button class="dtk-key key-muted" id="dtkClearWiresBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>
                    <span>Clear</span>
                  </button>
                </div>

                <div class="dtk-key-cluster">
                  <button class="dtk-key key-cyan" id="dtkExplainBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>
                    <span>Explain</span>
                  </button>
                  <button class="dtk-key key-violet" id="dtkTheoryBtn">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                    <span>Theory</span>
                  </button>
                  <button class="dtk-key key-amber" id="dtkChallengeBtn" title="Debug the Broken Board challenge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                    <span>Fault</span>
                  </button>
                  <button class="dtk-key key-clk" id="dtkClkPulseBtn" style="display:none;">
                    <span>CLK ↑</span>
                  </button>
                </div>
              </div>

              <div class="dtk-deck-row dtk-deck-bot">
                <div class="dtk-io-group">
                  <label class="dtk-io-sel"><span>IN</span><select id="dtkNumIn">${[2,3,4,6,8,10].map((n) => `<option value="${n}"${st.numIn === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
                  <label class="dtk-io-sel"><span>OUT</span><select id="dtkNumOut">${[2,3,4,6,8,10].map((n) => `<option value="${n}"${st.numOut === n ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
                </div>

                <button class="dtk-rocker on-red" id="dtkPowerBtn">
                  <i class="dtk-rocker-led" aria-hidden="true"></i>
                  <span>POWER ON</span>
                </button>

                <span class="dtk-wire-chip ok" id="dtkWireCountChip">PRESET</span>

                <button class="dtk-mini-pill" id="dtkSoundBtn" title="Toggle tactile sound effects">🔊</button>
                <button class="dtk-mini-pill" id="dtkShareBtn" title="Copy shareable circuit link">Share</button>
                <button class="dtk-mini-pill" id="dtkReportBtn" title="Open printable Lab Report">Lab Report</button>

                <span class="dtk-bcd-chip">
                  <small>BCD</small>
                  <b id="dtkBcdVal">00</b>
                </span>
              </div>
              <div class="dtk-short-banner" id="dtkShortBanner" style="display:none;">
                <span>⚡ SHORT CIRCUIT DETECTED (+5V shorted to GND) — Breaker tripped!</span>
                <button class="dtk-mini-act active" id="dtkResetFuseBtn">Reset Fuse</button>
              </div>
            </div>

            <div class="dtk-split-stage" id="dtkSplitStage">
              <div class="dtk-vp-wrap">
                <div class="dtk-cam-pills" role="group" aria-label="Camera angles">
                  <button class="dtk-cam-btn active" data-cam-preset="iso">Iso</button>
                  <button class="dtk-cam-btn" data-cam-preset="top">Top</button>
                  <button class="dtk-cam-btn" data-cam-preset="ic">IC</button>
                  <button class="dtk-cam-btn" data-cam-preset="switches">Switches</button>
                </div>
                <div class="dtk-3d-viewport" id="dtk3dViewport"></div>
              </div>
              <aside class="dtk-side-panel" id="dtkFloatOverlay"></aside>
            </div>

            <div class="dtk-quick-sw" id="dtkInStrip"></div>
            <div class="dtk-quick-sw" id="dtkOutLegend"></div>
          </div>
        </div>
      </div>
    `;
    hwShellMounted = true;

    const vp = container.querySelector('#dtk3dViewport');
    if (trainer3d) { trainer3d.dispose(); trainer3d = null; }
    trainer3d = new Trainer3DWorkspace(vp, {
      onToggleSwitch: (idx) => {
        st.sw[idx] = st.sw[idx] ? 0 : 1;
        sfx.switchClick(st.sw[idx] === 1);
        updateHardwareUI();
      },
      onStatus: (msg) => setStatus(msg),
      onWiresChanged: () => {
        sfx.wireSnap();
        updateHardwareUI();
      },
      onSelectIc: (icStr) => {
        st.selectedIcXray = icStr;
        sfx.switchClick(true);
        setStatus(`Inspecting internal DIP-14 pinout: ${icStr}`);
        updateHardwareUI();
      },
      onShortCircuit: () => {
        st.shortTrip = true;
        st.powerOn = false;
        sfx.buzzAlert();
        setStatus('⚡ Short circuit! Breaker tripped to protect ICs.');
        updateHardwareUI();
      }
    });
    trainer3d.setIoCount(st.numIn, st.numOut);
    trainer3d.loadCircuit(cur, st.showPresetWires);

    // Bind persistent shell controls ONCE
    container.querySelector('#deTabVivado')?.addEventListener('click', () => {
      stopAutoStep();
      st.mode = 'vivado';
      hwShellMounted = false;
      if (trainer3d) { trainer3d.dispose(); trainer3d = null; }
      renderVivado();
    });

    container.querySelectorAll('[data-de-sel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoStep();
        st.circuitId = btn.dataset.deSel;
        st.seqState = { ffQ: 0, cntVal: 0 };
        const nextCur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
        trainer3d?.loadCircuit(nextCur, st.showPresetWires, false);
        setStatus(`Loaded ${nextCur.name} — ${st.showPresetWires ? 'preset wiring active.' : 'build mode: wire all pins!'}`);
        updateHardwareUI();
      });
    });

    container.querySelector('#dtkOrbitModeBtn')?.addEventListener('click', () => {
      st.wireMode = false;
      if (trainer3d) { trainer3d.wireMode = false; trainer3d.pendingPin = null; }
      setStatus('Orbit / Switch mode: drag to rotate, click toggle switches.');
      updateHardwareUI();
    });
    container.querySelector('#dtkWireModeBtn')?.addEventListener('click', () => {
      st.wireMode = true;
      setStatus('Wire Mode active: click any two brass sockets (+5V, GND, rails, IC pins, IN/OUT).');
      updateHardwareUI();
    });
    container.querySelectorAll('[data-wcol]').forEach((b) => {
      b.addEventListener('click', () => {
        st.wireColor = b.dataset.wcol;
        updateHardwareUI();
      });
    });
    container.querySelector('#dtkPresetWiresBtn')?.addEventListener('click', () => {
      st.showPresetWires = true;
      trainer3d?.restorePresetWires();
      setStatus('Predefined working IC wiring restored.');
      updateHardwareUI();
    });
    container.querySelector('#dtkClearWiresBtn')?.addEventListener('click', () => {
      st.showPresetWires = false;
      trainer3d?.clearAllWires();
      setStatus('All wires cleared — enable Wire Mode or click Build From Scratch.');
      updateHardwareUI();
    });
    container.querySelector('#dtkScratchBtn')?.addEventListener('click', () => {
      st.showPresetWires = false;
      st.wireMode = true;
      st.diagOpen = true;
      trainer3d?.clearAllWires();
      setStatus('Build From Scratch: connect +5V/GND rails, IC power pins, inputs & outputs!');
      updateHardwareUI();
    });
    container.querySelector('#dtkDiagBtn')?.addEventListener('click', () => {
      st.diagOpen = !st.diagOpen;
      if (!st.diagOpen) trainer3d?.clearHint();
      updateHardwareUI();
    });
    container.querySelector('#dtkExplainBtn')?.addEventListener('click', () => {
      st.explainOpen = !st.explainOpen;
      if (!st.explainOpen) stopAutoStep();
      updateHardwareUI();
    });
    container.querySelector('#dtkTheoryBtn')?.addEventListener('click', () => {
      st.theoryOpen = !st.theoryOpen;
      updateHardwareUI();
    });
    container.querySelector('#dtkClkPulseBtn')?.addEventListener('click', () => {
      const activeCur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
      if (activeCur.id === 'sr_ff') {
        const s = st.sw[0], r = st.sw[1];
        if (s && r) { setStatus('Invalid state: S=1, R=1 is forbidden!'); }
        else if (s) { st.seqState.ffQ = 1; setStatus('CLK ↑ SET: Q=1'); }
        else if (r) { st.seqState.ffQ = 0; setStatus('CLK ↑ RESET: Q=0'); }
        else { setStatus(`CLK ↑ HOLD: Q=${st.seqState.ffQ}`); }
      } else if (activeCur.id === 'jk_ff') {
        const j = st.sw[0], k = st.sw[1];
        if (j && k) st.seqState.ffQ = st.seqState.ffQ ? 0 : 1;
        else if (j) st.seqState.ffQ = 1;
        else if (k) st.seqState.ffQ = 0;
        setStatus(`CLK ↑ latched: Q=${st.seqState.ffQ}`);
      } else if (activeCur.id === 'd_ff') {
        st.seqState.ffQ = st.sw[0] ? 1 : 0;
        setStatus(`CLK ↑ captured D=${st.sw[0]} → Q=${st.seqState.ffQ}`);
      } else if (activeCur.id === 't_ff') {
        if (st.sw[0]) st.seqState.ffQ = st.seqState.ffQ ? 0 : 1;
        setStatus(`CLK ↑ T=${st.sw[0]} → Q=${st.seqState.ffQ}`);
      } else if (activeCur.id === 'counter') {
        st.seqState.cntVal = (st.seqState.cntVal + 1) % 16;
        setStatus(`CLK ↑ count = ${st.seqState.cntVal}`);
      }
      updateHardwareUI();
    });
    container.querySelector('#dtkNumIn')?.addEventListener('change', (e) => {
      st.numIn = +e.target.value;
      updateHardwareUI();
    });
    container.querySelector('#dtkNumOut')?.addEventListener('change', (e) => {
      st.numOut = +e.target.value;
      updateHardwareUI();
    });
    container.querySelector('#dtkPowerBtn')?.addEventListener('click', () => {
      st.powerOn = !st.powerOn;
      sfx.powerClunk(st.powerOn);
      setStatus(st.powerOn ? 'Power supply ON (+5V DC regulated).' : 'Power supply OFF.');
      updateHardwareUI();
    });
    container.querySelector('#dtkChallengeBtn')?.addEventListener('click', () => {
      const fault = trainer3d?.plantFault();
      st.showPresetWires = false;
      st.wireMode = true;
      st.diagOpen = true;
      st.challengeActive = true;
      sfx.buzzAlert();
      setStatus(fault ? 'Fault planted! Find & re-wire the broken connection using Diagnose.' : 'Challenge started!');
      updateHardwareUI();
    });
    container.querySelector('#dtkResetFuseBtn')?.addEventListener('click', () => {
      const removed = trainer3d?.removeShortWires ? trainer3d.removeShortWires() : 0;
      if (!removed) trainer3d?.undoLastWire();
      st.shortTrip = false;
      st.powerOn = true;
      sfx.powerClunk(true);
      setStatus('Short wire removed & fuse reset!');
      updateHardwareUI();
    });
    container.querySelector('#dtkSoundBtn')?.addEventListener('click', () => {
      st.muted = !st.muted;
      sfx.muted = st.muted;
      if (!st.muted) sfx.switchClick(true);
      updateHardwareUI();
    });
    container.querySelector('#dtkShareBtn')?.addEventListener('click', () => {
      const code = encodeShareState({ c: st.circuitId, sw: st.sw });
      const url = `${location.origin}${location.pathname}#de=${code}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      sfx.chime();
      setStatus('Shareable circuit link copied to clipboard!');
    });
    container.querySelector('#dtkReportBtn')?.addEventListener('click', () => {
      const activeCur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
      const th = DE_THEORY[activeCur.id];
      const ev = evalCircuit(activeCur.id, st.sw, null, st.seqState, false);
      const snap = trainer3d?.getSnapshotDataUrl() || '';
      openPrintableLabReport({ circuit: activeCur, theory: th, sw: st.sw, bcd: ev.rawBcd, snapshotDataUrl: snap });
      sfx.switchClick(true);
      setStatus('Opened printable Lab Report (PDF / Print ready).');
    });
    container.querySelectorAll('[data-cam-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.camPreset = btn.dataset.camPreset;
        trainer3d?.setCameraPreset(st.camPreset);
        sfx.switchClick(true);
        updateHardwareUI();
      });
    });

    updateHardwareUI();
  }

  function sanitizeSig(name) {
    return String(name).replace(/\[(\d+)\]/g, '_$1').replace(/[^a-zA-Z0-9_]/g, '_');
  }

  function buildTestbenchCode(cur) {
    const waveNames = [...new Set((cur.wave || []).map((w) => sanitizeSig(w.name)))];
    const sigDecl = waveNames.map((n) => `  reg  ${n};`).join('\n');
    const header = [
      `\`timescale 1ns / 1ps`,
      `// Auto-generated Ardence Testbench for ${cur.name}`,
      `module ${cur.module}_tb;`,
      sigDecl || '  reg clk, rst;',
      '',
      `  // Device Under Test (DUT)`,
      `  // ${cur.module} dut ( ... );`,
      '',
      `  initial begin`,
      `    $display("=== Starting simulation: ${cur.module}_tb ===");`,
      `    $dumpfile("${cur.module}.vcd");`,
      `    $dumpvars(0, ${cur.module}_tb);`
    ];
    const steps = [];
    const nSteps = cur.wave?.[0]?.bits?.length || 4;
    for (let t = 0; t < nSteps; t++) {
      const assigns = (cur.wave || []).map((r) => `${sanitizeSig(r.name)} = 1'b${r.bits[t]};`).join(' ');
      steps.push(`    #20; ${assigns}`);
    }
    const footer = [
      `    #20;`,
      `    $display("=== Simulation finished (${nSteps * 20} ns) ===");`,
      `    $finish;`,
      `  end`,
      `endmodule`
    ];
    return [...header, ...steps, ...footer].join('\n');
  }

  function renderVivado() {
    const cur = DE_CIRCUITS.find((c) => c.id === st.circuitId) || DE_CIRCUITS[0];
    let centerContent = '';
    if (st.vivadoPane === 'elaborated') {
      centerContent = `
        <div class="viv-rtl-wrap">
          <div class="viv-pane-bar">ELABORATED DESIGN — RTL Schematic · <code>${cur.module}.v</code></div>
          <svg class="viv-rtl-svg" viewBox="0 0 640 240" aria-label="Vivado RTL Elaborated Schematic">
            <rect x="12" y="12" width="616" height="216" rx="6" fill="#0d1420" stroke="#2c3e55" stroke-width="1.5"/>
            ${cur.gates.map((g, i) => {
              const cols = Math.min(3, cur.gates.length);
              const col = i % cols;
              const row = Math.floor(i / cols);
              const x = 68 + col * 195;
              const y = 46 + row * 88;
              return `
                <rect x="${x}" y="${y}" width="128" height="58" rx="4" fill="#162235" stroke="#38bdf8" stroke-width="1.8"/>
                <text x="${x+64}" y="${y+24}" text-anchor="middle" fill="#38bdf8" font-family="monospace" font-size="12" font-weight="bold">${g.type}</text>
                <text x="${x+64}" y="${y+42}" text-anchor="middle" fill="#cbd5e1" font-family="monospace" font-size="9">${g.id} · ${g.out}</text>
                <line x1="${x-28}" y1="${y+20}" x2="${x}" y2="${y+20}" stroke="#4ade80" stroke-width="1.6"/>
                <text x="${x-32}" y="${y+23}" text-anchor="end" fill="#86efac" font-family="monospace" font-size="8.5">${g.in[0] || ''}</text>
                ${g.in[1] ? `<line x1="${x-28}" y1="${y+40}" x2="${x}" y2="${y+40}" stroke="#4ade80" stroke-width="1.6"/><text x="${x-32}" y="${y+43}" text-anchor="end" fill="#86efac" font-family="monospace" font-size="8.5">${g.in[1]}</text>` : ''}
                <line x1="${x+128}" y1="${y+30}" x2="${x+158}" y2="${y+30}" stroke="#fbbf24" stroke-width="1.8"/>
              `;
            }).join('')}
          </svg>
        </div>`;
    } else if (st.vivadoPane === 'sim') {
      const times = [0, 20, 40, 60, 80, 100, 120, 140];
      const activeWave = st.customWave[cur.id] || cur.wave;
      centerContent = `
        <div class="viv-wave-wrap">
          <div class="viv-pane-bar">
            <span>BEHAVIORAL SIMULATION — <code>${cur.module}_tb.v</code> (${st.simTimeNs} ns)${st.customWave[cur.id] ? ' · <b>custom HDL</b>' : ''}</span>
            <button class="viv-mini-btn" id="vivRunMoreBtn">Run +20ns ▸</button>
          </div>
          <div class="viv-wave-grid">
            <div class="viv-wave-axis">
              <span>Signal</span>
              <div>${times.map((t) => `<small>${t}ns</small>`).join('')}</div>
            </div>
            ${activeWave.map((row) => `
              <div class="viv-wave-row">
                <span class="viv-sig-name">${row.name}</span>
                <div class="viv-sig-trace">
                  ${row.bits.map((v, colIdx) => `<i class="${v ? 'hi' : 'lo'}${colIdx === st.waveCursorCol ? ' cur' : ''}" data-wave-col="${colIdx}" title="Click to sync timestamp ${colIdx * 20}ns to 3D hardware">${v}</i>`).join('')}
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    } else if (st.vivadoPane === 'theory') {
      centerContent = `<div class="viv-theory-wrap">${renderTheoryCard(cur)}</div>`;
    } else if (st.vivadoPane === 'testbench') {
      const tbVal = buildTestbenchCode(cur);
      centerContent = `
        <div class="viv-code-wrap">
          <div class="viv-pane-bar">
            <span>TESTBENCH SOURCE — <code>${cur.module}_tb.v</code></span>
            <div style="display:flex;gap:6px;">
              <button class="viv-mini-btn" id="vivCopyTbBtn" style="background:#38bdf8;color:#04131d;">Copy</button>
              <button class="viv-mini-btn" id="vivRunFromTbBtn">▶ Run Testbench</button>
            </div>
          </div>
          <textarea class="viv-verilog viv-edit" id="vivTbEditor" spellcheck="false" readonly>${tbVal}</textarea>
        </div>`;
    } else {
      const srcVal = st.customVerilog[cur.id] ?? cur.verilog;
      centerContent = `
        <div class="viv-code-wrap">
          <div class="viv-pane-bar">
            <span>DESIGN SOURCE — <code>${cur.module}.v</code> (editable)</span>
            <button class="viv-mini-btn" id="vivResynthBtn">⟳ Re-Synthesize</button>
          </div>
          <textarea class="viv-verilog viv-edit" id="vivVerilogEditor" spellcheck="false">${srcVal}</textarea>
        </div>`;
    }

    container.innerHTML = `
      <div class="de-section-shell">
        <div class="de-section-header">
          <div>
            <h2>Digital Electronics Lab</h2>
            <p>Dedicated Hardware Trainer Kit &amp; Vivado RTL Simulation Environment — all 17 Combinational &amp; Sequential Circuits.</p>
          </div>
          <div class="de-section-tabs" role="tablist">
            <button class="de-sec-tab" id="deTabHardware">Hardware · Trainer Kit</button>
            <button class="de-sec-tab active" id="deTabVivado">Software · Vivado Sim</button>
          </div>
        </div>
        <div class="viv-ide">
          <aside class="viv-flow">
            <div class="viv-flow-head">FLOW NAVIGATOR</div>
            <div class="viv-flow-sec">Project Circuits</div>
            <select class="viv-select" id="vivCircuitSel">
              ${DE_CIRCUITS.map((c) => `<option value="${c.id}"${c.id === st.circuitId ? ' selected' : ''}>${c.name}</option>`).join('')}
            </select>
            <div class="viv-flow-sec">RTL ANALYSIS</div>
            <button class="viv-flow-btn${st.vivadoPane === 'elaborated' ? ' active' : ''}" id="vivOpenElabBtn">◈ Open Elaborated Design</button>
            <div class="viv-flow-sec">SIMULATION</div>
            <button class="viv-flow-btn${st.vivadoPane === 'sim' ? ' active' : ''}" id="vivRunSimBtn">▶ Run Simulation</button>
            <div class="viv-flow-sec">SOURCES</div>
            <button class="viv-flow-btn${st.vivadoPane === 'source' ? ' active' : ''}" id="vivViewSrcBtn">{ } Verilog Source</button>
            <button class="viv-flow-btn${st.vivadoPane === 'testbench' ? ' active' : ''}" id="vivViewTbBtn">{ } Testbench Code</button>
            <button class="viv-flow-btn${st.vivadoPane === 'theory' ? ' active' : ''}" id="vivViewTheoryBtn">📖 Theory Notes</button>
          </aside>
          <div class="viv-main">
            ${centerContent}
            <div class="viv-tcl">
              <div class="viv-tcl-head">Tcl Console — Vivado Dummy Simulator</div>
              <div class="viv-tcl-logs">${st.tclLogs.slice(-5).map((l) => `<div>&gt; ${l}</div>`).join('')}</div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#deTabHardware')?.addEventListener('click', () => {
      st.mode = 'hardware';
      mountHardwareShell();
    });
    container.querySelector('#vivCircuitSel')?.addEventListener('change', (e) => {
      st.circuitId = e.target.value;
      const c = DE_CIRCUITS.find((x) => x.id === st.circuitId);
      st.tclLogs.push(`open_module ${c.module}.v`);
      renderVivado();
    });
    container.querySelector('#vivOpenElabBtn')?.addEventListener('click', () => {
      const c = DE_CIRCUITS.find((x) => x.id === st.circuitId);
      st.vivadoPane = 'elaborated';
      st.tclLogs.push(`synth_design -rtl -name rtl_1 -top ${c.module}`);
      renderVivado();
    });
    container.querySelector('#vivRunSimBtn')?.addEventListener('click', () => {
      const c = DE_CIRCUITS.find((x) => x.id === st.circuitId);
      st.vivadoPane = 'sim';
      st.simTimeNs = 80;
      st.tclLogs.push(`launch_simulation — Running behavioral sim for ${c.module}_tb.v (80 ns)`);
      renderVivado();
    });
    container.querySelector('#vivViewSrcBtn')?.addEventListener('click', () => {
      st.vivadoPane = 'source';
      renderVivado();
    });
    container.querySelector('#vivViewTbBtn')?.addEventListener('click', () => {
      st.vivadoPane = 'testbench';
      const c = DE_CIRCUITS.find((x) => x.id === st.circuitId);
      st.tclLogs.push(`open_testbench ${c.module}_tb.v`);
      renderVivado();
    });
    container.querySelector('#vivCopyTbBtn')?.addEventListener('click', () => {
      const tb = container.querySelector('#vivTbEditor')?.value || '';
      navigator.clipboard?.writeText(tb).catch(() => {});
      sfx.chime();
      st.tclLogs.push('Copied testbench Verilog to clipboard.');
      renderVivado();
    });
    container.querySelector('#vivRunFromTbBtn')?.addEventListener('click', () => {
      const c = DE_CIRCUITS.find((x) => x.id === st.circuitId);
      st.vivadoPane = 'sim';
      st.simTimeNs = (c.wave?.[0]?.bits?.length || 8) * 20;
      st.tclLogs.push(`xsim ${c.module}_tb — finished at ${st.simTimeNs} ns (0 errors)`);
      sfx.chime();
      renderVivado();
    });
    container.querySelector('#vivViewTheoryBtn')?.addEventListener('click', () => {
      st.vivadoPane = 'theory';
      renderVivado();
    });
    container.querySelector('#dtkCloseXray')?.addEventListener('click', () => {
      st.selectedIcXray = null;
      updateHardwareUI();
    });
    container.querySelector('#dtkCloseTheory')?.addEventListener('click', () => {
      st.vivadoPane = 'elaborated';
      renderVivado();
    });
    container.querySelector('#vivRunMoreBtn')?.addEventListener('click', () => {
      st.simTimeNs += 20;
      st.tclLogs.push(`run 20ns  # total ${st.simTimeNs} ns`);
      renderVivado();
    });
    container.querySelectorAll('[data-wave-col]').forEach((el) => {
      el.addEventListener('click', () => {
        const col = +el.dataset.waveCol;
        st.waveCursorCol = col;
        const c = DE_CIRCUITS.find((x) => x.id === st.circuitId) || DE_CIRCUITS[0];
        c.wave.forEach((row, ri) => { if (ri < 4) st.sw[ri] = row.bits[col] ? 1 : 0; });
        st.tclLogs.push(`sync_hw_time ${col * 20}ns  # synced D1..D4 → [${st.sw.slice(0,4).join('')}]`);
        sfx.switchClick(true);
        renderVivado();
      });
    });
    container.querySelector('#vivResynthBtn')?.addEventListener('click', () => {
      const ed = container.querySelector('#vivVerilogEditor');
      const src = ed?.value || '';
      st.customVerilog[st.circuitId] = src;
      const cur = DE_CIRCUITS.find((x) => x.id === st.circuitId) || DE_CIRCUITS[0];
      // Safe mini boolean evaluator for `assign <sig> = <expr>;` statements
      const cloned = cur.wave.map((r) => ({ name: r.name, bits: [...r.bits] }));
      const evalExpr = (expr, env) => {
        const clean = expr.replace(/[^a-zA-Z0-9_~&|^()!\s]/g, '').replace(/!/g, '~');
        const tokens = clean.match(/~|\&|\||\^|\(|\)|[a-zA-Z_][a-zA-Z0-9_]*|[01]/g) || [];
        let p = 0;
        const peek = () => tokens[p];
        const next = () => tokens[p++];
        const parsePrimary = () => {
          const t = next();
          if (t === '~') return parsePrimary() ? 0 : 1;
          if (t === '(') { const v = parseOr(); if (peek() === ')') next(); return v; }
          if (t === '0' || t === '1') return Number(t);
          if (t && t in env) return env[t] ? 1 : 0;
          return 0;
        };
        const parseAnd = () => { let v = parsePrimary(); while (peek() === '&') { next(); v = v & parsePrimary(); } return v; };
        const parseXor = () => { let v = parseAnd(); while (peek() === '^') { next(); v = v ^ parseAnd(); } return v; };
        const parseOr  = () => { let v = parseXor(); while (peek() === '|') { next(); v = v | parseXor(); } return v; };
        return parseOr() ? 1 : 0;
      };
      const assigns = [...src.matchAll(/assign\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([^;]+);/g)];
      let updatedCount = 0;
      assigns.forEach(([, target, expr]) => {
        const row = cloned.find((r) => r.name.replace(/\[(\d+)\]/g, '_$1') === target || r.name === target);
        if (!row) return;
        const nCols = row.bits.length;
        for (let col = 0; col < nCols; col++) {
          const env = {};
          cloned.forEach((r) => {
            env[r.name] = r.bits[col];
            env[r.name.replace(/\[(\d+)\]/g, '_$1')] = r.bits[col];
          });
          row.bits[col] = evalExpr(expr, env);
        }
        updatedCount++;
      });
      if (updatedCount > 0) {
        st.customWave[st.circuitId] = cloned;
        st.tclLogs.push(`synth_design -recompile  # Evaluated ${updatedCount} assign equation(s) → waveform updated live!`);
      } else {
        delete st.customWave[st.circuitId];
        st.tclLogs.push(`synth_design -recompile  # ${src.split('\n').length} HDL lines parsed (tip: edit an 'assign' line to update waveform!)`);
      }
      sfx.chime();
      renderVivado();
    });
  }

  function render() {
    if (st.mode === 'hardware') {
      if (!hwShellMounted) mountHardwareShell();
      else updateHardwareUI();
    } else {
      renderVivado();
    }
  }

  // Load shared circuit state from URL hash if present & jump straight into Digital Electronics
  if (typeof location !== 'undefined' && location.hash.startsWith('#de=')) {
    const decoded = decodeShareState(location.hash.slice(4));
    if (decoded?.c && DE_CIRCUITS.some((x) => x.id === decoded.c)) {
      st.circuitId = decoded.c;
      if (Array.isArray(decoded.sw)) decoded.sw.slice(0, 10).forEach((v, i) => { st.sw[i] = v ? 1 : 0; });
      setTimeout(() => document.getElementById('navDigitalBtn')?.click(), 0);
    }
  }

  render();
  return { render };
}
