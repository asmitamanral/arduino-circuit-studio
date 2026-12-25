/**
 * Synthesizable Verilog HDL, RTL Elaborated Schematic specs & Testbench Waveforms
 * for all 12 Combinational & Sequential Digital Electronics circuits.
 */

export const DE_CIRCUITS = [
  {
    id: 'half_adder', group: 'Combinational', name: 'Half Adder', module: 'half_adder',
    ics: ['74LS86 (XOR)', '74LS08 (AND)'],
    verilog: `module half_adder (
  input  wire a, b,
  output wire sum, carry
);
  xor u1 (sum, a, b);
  and u2 (carry, a, b);
endmodule`,
    gates: [
      { id: 'u1', type: 'XOR', in: ['A', 'B'], out: 'Sum' },
      { id: 'u2', type: 'AND', in: ['A', 'B'], out: 'Carry' }
    ],
    wave: [
      { name: 'a',     bits: [0,0,1,1,0,0,1,1] },
      { name: 'b',     bits: [0,1,0,1,0,1,0,1] },
      { name: 'sum',   bits: [0,1,1,0,0,1,1,0] },
      { name: 'carry', bits: [0,0,0,1,0,0,0,1] }
    ]
  },
  {
    id: 'full_adder', group: 'Combinational', name: 'Full Adder', module: 'full_adder',
    ics: ['74LS86 (XOR)', '74LS08 (AND)', '74LS32 (OR)'],
    verilog: `module full_adder (
  input  wire a, b, cin,
  output wire sum, cout
);
  wire w1, w2, w3;
  xor u1 (w1, a, b);
  xor u2 (sum, w1, cin);
  and u3 (w2, a, b);
  and u4 (w3, w1, cin);
  or  u5 (cout, w2, w3);
endmodule`,
    gates: [
      { id: 'u1', type: 'XOR', in: ['A', 'B'], out: 'w1' },
      { id: 'u2', type: 'XOR', in: ['w1', 'Cin'], out: 'Sum' },
      { id: 'u3', type: 'AND', in: ['A', 'B'], out: 'w2' },
      { id: 'u4', type: 'AND', in: ['w1', 'Cin'], out: 'w3' },
      { id: 'u5', type: 'OR',  in: ['w2', 'w3'], out: 'Cout' }
    ],
    wave: [
      { name: 'a',    bits: [0,0,0,0,1,1,1,1] },
      { name: 'b',    bits: [0,0,1,1,0,0,1,1] },
      { name: 'cin',  bits: [0,1,0,1,0,1,0,1] },
      { name: 'sum',  bits: [0,1,1,0,1,0,0,1] },
      { name: 'cout', bits: [0,0,0,1,0,1,1,1] }
    ]
  },
  {
    id: 'half_subtractor', group: 'Combinational', name: 'Half Subtractor', module: 'half_subtractor',
    ics: ['74LS86 (XOR)', '74LS04 (NOT)', '74LS08 (AND)'],
    verilog: `module half_subtractor (
  input  wire a, b,
  output wire diff, borrow
);
  assign diff   = a ^ b;
  assign borrow = ~a & b;
endmodule`,
    gates: [
      { id: 'u1', type: 'XOR', in: ['A', 'B'], out: 'Diff' },
      { id: 'u2', type: 'NOT', in: ['A'], out: 'A\'' },
      { id: 'u3', type: 'AND', in: ['A\'', 'B'], out: 'Borrow' }
    ],
    wave: [
      { name: 'a',      bits: [0,0,1,1,0,0,1,1] },
      { name: 'b',      bits: [0,1,0,1,0,1,0,1] },
      { name: 'diff',   bits: [0,1,1,0,0,1,1,0] },
      { name: 'borrow', bits: [0,1,0,0,0,1,0,0] }
    ]
  },
  {
    id: 'full_subtractor', group: 'Combinational', name: 'Full Subtractor', module: 'full_subtractor',
    ics: ['74LS86 (XOR)', '74LS04 (NOT)', '74LS08 (AND)', '74LS32 (OR)'],
    verilog: `module full_subtractor (
  input  wire a, b, bin,
  output wire diff, bout
);
  assign diff = a ^ b ^ bin;
  assign bout = (~a & b) | (bin & ~(a ^ b));
endmodule`,
    gates: [
      { id: 'u1', type: 'XOR', in: ['A', 'B'], out: 'w1' },
      { id: 'u2', type: 'XOR', in: ['w1', 'Bin'], out: 'Diff' },
      { id: 'u3', type: 'NOT', in: ['A'], out: 'A\'' },
      { id: 'u4', type: 'AND', in: ['A\'', 'B'], out: 'w2' },
      { id: 'u5', type: 'OR',  in: ['w2', 'Bin·w1\''], out: 'Bout' }
    ],
    wave: [
      { name: 'a',    bits: [0,0,0,0,1,1,1,1] },
      { name: 'b',    bits: [0,0,1,1,0,0,1,1] },
      { name: 'bin',  bits: [0,1,0,1,0,1,0,1] },
      { name: 'diff', bits: [0,1,1,0,1,0,0,1] },
      { name: 'bout', bits: [0,1,1,1,0,0,0,1] }
    ]
  },
  {
    id: 'mux', group: 'Combinational', name: 'MUX 4:1 & DEMUX 1:4', module: 'mux4x1_demux',
    ics: ['74LS153 (MUX)', '74LS139 (DEMUX)'],
    verilog: `module mux4x1 (
  input  wire [3:0] d,
  input  wire [1:0] sel,
  output reg        y
);
  always @(*) begin
    case (sel)
      2'b00: y = d[0];
      2'b01: y = d[1];
      2'b10: y = d[2];
      2'b11: y = d[3];
    endcase
  end
endmodule`,
    gates: [
      { id: 'm0', type: 'MUX4', in: ['D[3:0]', 'Sel[1:0]'], out: 'Y' },
      { id: 'd0', type: 'DMUX', in: ['Y', 'Sel[1:0]'], out: 'O[3:0]' }
    ],
    wave: [
      { name: 'sel[1]', bits: [0,0,1,1,0,0,1,1] },
      { name: 'sel[0]', bits: [0,1,0,1,0,1,0,1] },
      { name: 'd_bus',  bits: [0,1,0,1,1,0,1,0] },
      { name: 'y_out',  bits: [0,1,0,1,1,0,1,0] }
    ]
  },
  {
    id: 'encdec', group: 'Combinational', name: 'Encoder & Decoder', module: 'enc4to2_dec2to4',
    ics: ['74LS148 (ENC)', '74LS139 (DEC)'],
    verilog: `module dec2to4 (
  input  wire [1:0] a,
  output reg  [3:0] y
);
  always @(*) begin
    y = 4'b0001 << a;
  end
endmodule`,
    gates: [
      { id: 'e1', type: 'ENC', in: ['I[3:0]'], out: 'A[1:0]' },
      { id: 'd1', type: 'DEC', in: ['A[1:0]'], out: 'Y[3:0]' }
    ],
    wave: [
      { name: 'a[1]', bits: [0,0,1,1,0,0,1,1] },
      { name: 'a[0]', bits: [0,1,0,1,0,1,0,1] },
      { name: 'y[0]', bits: [1,0,0,0,1,0,0,0] },
      { name: 'y[3]', bits: [0,0,0,1,0,0,0,1] }
    ]
  },
  {
    id: 'gray', group: 'Combinational', name: 'Binary ↔ Gray Code', module: 'bin_to_gray',
    ics: ['74LS86 (Quad XOR)'],
    verilog: `module bin_to_gray (
  input  wire [3:0] b,
  output wire [3:0] g
);
  assign g[3] = b[3];
  assign g[2] = b[3] ^ b[2];
  assign g[1] = b[2] ^ b[1];
  assign g[0] = b[1] ^ b[0];
endmodule`,
    gates: [
      { id: 'g3', type: 'BUF', in: ['B3'], out: 'G3' },
      { id: 'g2', type: 'XOR', in: ['B3', 'B2'], out: 'G2' },
      { id: 'g1', type: 'XOR', in: ['B2', 'B1'], out: 'G1' },
      { id: 'g0', type: 'XOR', in: ['B1', 'B0'], out: 'G0' }
    ],
    wave: [
      { name: 'b[1]', bits: [0,0,1,1,0,0,1,1] },
      { name: 'b[0]', bits: [0,1,0,1,0,1,0,1] },
      { name: 'g[1]', bits: [0,0,1,1,1,1,0,0] },
      { name: 'g[0]', bits: [0,1,1,0,0,1,1,0] }
    ]
  },
  {
    id: 'parity', group: 'Combinational', name: 'Odd / Even Parity', module: 'parity_gen_4bit',
    ics: ['74LS280 (Parity)'],
    verilog: `module parity_gen_4bit (
  input  wire [3:0] d,
  output wire p_even, p_odd
);
  assign p_even = ^d;
  assign p_odd  = ~(^d);
endmodule`,
    gates: [
      { id: 'x1', type: 'XOR', in: ['D3', 'D2'], out: 't0' },
      { id: 'x2', type: 'XOR', in: ['D1', 'D0'], out: 't1' },
      { id: 'x3', type: 'XOR', in: ['t0', 't1'], out: 'P_EVEN' },
      { id: 'n1', type: 'NOT', in: ['P_EVEN'], out: 'P_ODD' }
    ],
    wave: [
      { name: 'd[0]',   bits: [0,1,0,1,0,1,0,1] },
      { name: 'd[1]',   bits: [0,0,1,1,0,0,1,1] },
      { name: 'p_even', bits: [0,1,1,0,1,0,0,1] },
      { name: 'p_odd',  bits: [1,0,0,1,0,1,1,0] }
    ]
  },
  {
    id: 'universal', group: 'Combinational', name: 'Universal IC → Basic', module: 'nand_universal_xor',
    ics: ['74LS00 (NAND)', '74LS02 (NOR)'],
    verilog: `module nand_universal_xor (
  input  wire a, b,
  output wire y_xor
);
  wire n1, n2, n3;
  nand g1 (n1, a, b);
  nand g2 (n2, a, n1);
  nand g3 (n3, b, n1);
  nand g4 (y_xor, n2, n3);
endmodule`,
    gates: [
      { id: 'g1', type: 'NAND', in: ['A', 'B'], out: 'n1' },
      { id: 'g2', type: 'NAND', in: ['A', 'n1'], out: 'n2' },
      { id: 'g3', type: 'NAND', in: ['B', 'n1'], out: 'n3' },
      { id: 'g4', type: 'NAND', in: ['n2', 'n3'], out: 'XOR' }
    ],
    wave: [
      { name: 'a',     bits: [0,0,1,1,0,0,1,1] },
      { name: 'b',     bits: [0,1,0,1,0,1,0,1] },
      { name: 'n1',    bits: [1,1,1,0,1,1,1,0] },
      { name: 'y_xor', bits: [0,1,1,0,0,1,1,0] }
    ]
  },
  {
    id: 'comparator', group: 'Combinational', name: 'Magnitude Comparator', module: 'mag_comp_4bit',
    ics: ['74LS85 (4-Bit Comp)'],
    verilog: `module mag_comp_4bit (
  input  wire [3:0] a, b,
  output wire gt, eq, lt
);
  assign gt = (a > b);
  assign eq = (a == b);
  assign lt = (a < b);
endmodule`,
    gates: [
      { id: 'c1', type: 'CMP', in: ['A[3:0]', 'B[3:0]'], out: 'GT/EQ/LT' }
    ],
    wave: [
      { name: 'gt', bits: [0,1,0,0,1,1,0,0] },
      { name: 'eq', bits: [1,0,0,1,0,0,0,1] },
      { name: 'lt', bits: [0,0,1,0,0,0,1,0] }
    ]
  },
  {
    id: 'rcacla', group: 'Combinational', name: 'RCA vs CLA Adder', module: 'cla_adder_4bit',
    ics: ['74LS283 (Adder)', '74LS182 (CLA)'],
    verilog: `module cla_adder_4bit (
  input  wire [3:0] a, b,
  input  wire       cin,
  output wire [3:0] sum,
  output wire       cout
);
  wire [3:0] p = a ^ b;
  wire [3:0] g = a & b;
  wire c1 = g[0] | (p[0] & cin);
  wire c2 = g[1] | (p[1] & c1);
  wire c3 = g[2] | (p[2] & c2);
  assign cout = g[3] | (p[3] & c3);
  assign sum  = p ^ {c3, c2, c1, cin};
endmodule`,
    gates: [
      { id: 'pg',  type: 'XOR', in: ['A[3:0]', 'B[3:0]'], out: 'P[3:0]' },
      { id: 'gen', type: 'AND', in: ['A[3:0]', 'B[3:0]'], out: 'G[3:0]' },
      { id: 'cla', type: 'CLA', in: ['P', 'G', 'Cin'], out: 'C[4:1]' },
      { id: 'sm',  type: 'XOR', in: ['P', 'C[3:0]'], out: 'Sum[3:0]' }
    ],
    wave: [
      { name: 'p[0]', bits: [0,1,1,0,1,0,1,1] },
      { name: 'g[0]', bits: [0,0,0,1,0,1,0,1] },
      { name: 'cout', bits: [0,0,0,1,0,1,1,1] }
    ]
  },
  {
    id: 'sr_ff', group: 'Sequential', name: 'SR Flip-Flop', module: 'sr_flipflop',
    ics: ['74LS00 (NAND)', '74LS279 (SR Latch)'],
    verilog: `module sr_flipflop (
  input  wire clk, rst, s, r,
  output reg  q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 1'b0;
    else case ({s, r})
      2'b01: q <= 1'b0;   // Reset
      2'b10: q <= 1'b1;   // Set
      2'b00: q <= q;      // Hold
      default: q <= 1'bx; // Invalid
    endcase
  end
endmodule`,
    gates: [
      { id: 'ff1', type: 'SR-FF', in: ['S', 'R', 'CLK'], out: 'Q / Q\'' }
    ],
    wave: [
      { name: 'clk', bits: [0,1,0,1,0,1,0,1] },
      { name: 's',   bits: [1,1,0,0,0,0,1,1] },
      { name: 'r',   bits: [0,0,0,0,1,1,0,0] },
      { name: 'q',   bits: [0,1,1,1,1,0,0,1] }
    ]
  },
  {
    id: 'jk_ff', group: 'Sequential', name: 'JK Flip-Flop', module: 'jk_flipflop',
    ics: ['74LS76 (JK FF)'],
    verilog: `module jk_flipflop (
  input  wire clk, rst, j, k,
  output reg  q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 1'b0;
    else case ({j, k})
      2'b01: q <= 1'b0;
      2'b10: q <= 1'b1;
      2'b11: q <= ~q;
      default: q <= q;
    endcase
  end
endmodule`,
    gates: [
      { id: 'ff1', type: 'JK-FF', in: ['J', 'K', 'CLK'], out: 'Q / Q\'' }
    ],
    wave: [
      { name: 'clk', bits: [0,1,0,1,0,1,0,1] },
      { name: 'j',   bits: [1,1,0,0,1,1,1,1] },
      { name: 'k',   bits: [0,0,1,1,1,1,0,0] },
      { name: 'q',   bits: [0,1,1,0,0,1,0,1] }
    ]
  },
  {
    id: 'd_ff', group: 'Sequential', name: 'D Flip-Flop', module: 'd_flipflop',
    ics: ['74LS74 (D FF)'],
    verilog: `module d_flipflop (
  input  wire clk, rst, d,
  output reg  q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 1'b0;
    else     q <= d;
  end
endmodule`,
    gates: [
      { id: 'ff1', type: 'D-FF', in: ['D', 'CLK'], out: 'Q / Q\'' }
    ],
    wave: [
      { name: 'clk', bits: [0,1,0,1,0,1,0,1] },
      { name: 'd',   bits: [1,1,0,0,1,1,0,0] },
      { name: 'q',   bits: [0,1,1,0,0,1,1,0] }
    ]
  },
  {
    id: 't_ff', group: 'Sequential', name: 'T Flip-Flop', module: 't_flipflop',
    ics: ['74LS76 (JK as T)', '74LS86 (XOR)'],
    verilog: `module t_flipflop (
  input  wire clk, rst, t,
  output reg  q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 1'b0;
    else if (t) q <= ~q;
  end
endmodule`,
    gates: [
      { id: 'ff1', type: 'T-FF', in: ['T', 'CLK'], out: 'Q / Q\'' }
    ],
    wave: [
      { name: 'clk', bits: [0,1,0,1,0,1,0,1] },
      { name: 't',   bits: [1,1,1,1,0,0,1,1] },
      { name: 'q',   bits: [0,1,1,0,0,0,0,1] }
    ]
  },
  {
    id: 'counter', group: 'Sequential', name: 'Counters (Sync/Mod/Ring)', module: 'sync_counter_4bit',
    ics: ['74LS90 (BCD)', '74LS193 (Sync)'],
    verilog: `module sync_counter_4bit (
  input  wire       clk, rst,
  output reg  [3:0] q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 4'b0000;
    else     q <= q + 4'b0001;
  end
endmodule`,
    gates: [
      { id: 'c0', type: 'DFF', in: ['Q0\'', 'CLK'], out: 'Q0' },
      { id: 'c1', type: 'DFF', in: ['D1', 'CLK'], out: 'Q1' },
      { id: 'c2', type: 'DFF', in: ['D2', 'CLK'], out: 'Q2' },
      { id: 'c3', type: 'DFF', in: ['D3', 'CLK'], out: 'Q3' }
    ],
    wave: [
      { name: 'clk',  bits: [0,1,0,1,0,1,0,1] },
      { name: 'q[0]', bits: [0,1,1,0,0,1,1,0] },
      { name: 'q[1]', bits: [0,0,0,1,1,1,1,0] },
      { name: 'q[2]', bits: [0,0,0,0,0,0,0,1] }
    ]
  },
  {
    id: 'fsm', group: 'Sequential', name: 'Mealy & Moore (1011)', module: 'seq_detect_1011',
    ics: ['74LS175 (State FF)', '74LS00 (Next State)'],
    verilog: `module seq_detect_1011 (
  input  wire clk, rst, din,
  output reg  dout
);
  reg [1:0] state;
  localparam S0=0, S1=1, S2=2, S3=3;
  always @(posedge clk or posedge rst) begin
    if (rst) begin state <= S0; dout <= 0; end
    else case (state)
      S0: begin state <= din ? S1 : S0; dout <= 0; end
      S1: begin state <= din ? S1 : S2; dout <= 0; end
      S2: begin state <= din ? S3 : S0; dout <= 0; end
      S3: begin state <= din ? S1 : S2; dout <= din; end
    endcase
  end
endmodule`,
    gates: [
      { id: 'ns', type: 'COMB', in: ['din', 'state'], out: 'next_st' },
      { id: 'sr', type: 'REG',  in: ['next_st', 'CLK'], out: 'state[1:0]' },
      { id: 'ol', type: 'OUT',  in: ['state', 'din'], out: 'dout' }
    ],
    wave: [
      { name: 'clk',  bits: [0,1,0,1,0,1,0,1] },
      { name: 'din',  bits: [1,1,0,0,1,1,1,1] },
      { name: 'dout', bits: [0,0,0,0,0,0,1,1] }
    ]
  }
];
