/**
 * Detailed Exam-Ready Theory Notes for all 17 Digital Electronics Circuits
 * (11 Combinational + 6 Sequential)
 */
export const DE_THEORY = {
  half_adder: {
    title: 'Half Adder',
    overview: 'A half adder is the simplest combinational arithmetic circuit that adds two 1-bit binary numbers (A and B) and produces a 1-bit Sum and a 1-bit Carry. It has no carry-in input, so it is used mainly for the least significant bit (LSB) or as a building block for full adders.',
    equations: ['Sum = A ⊕ B = A′B + AB′', 'Carry = A · B'],
    icsNote: '74LS86 (Quad 2-input XOR) computes Sum; 74LS08 (Quad 2-input AND) computes Carry. Pin 14 = +5V VCC, Pin 7 = GND on both.',
    working: [
      'When A=0, B=0: Sum=0, Carry=0.',
      'When A=0, B=1 or A=1, B=0: Sum=1, Carry=0.',
      'When A=1, B=1: binary 1+1 = 10₂, so Sum=0 and Carry=1.'
    ],
    apps: ['LSB stage of multi-bit binary adders', 'ALU arithmetic blocks', 'Simple incrementers and address generators'],
    mistakes: ['Trying to chain two half adders directly without an OR gate for carry-out', 'Forgetting Pin 7 (GND) or Pin 14 (+5V) on the 74LS86 / 74LS08']
  },
  full_adder: {
    title: 'Full Adder',
    overview: 'A full adder adds three 1-bit binary inputs: A, B, and Carry-in (Cin) from a previous stage. It produces a 1-bit Sum and a 1-bit Carry-out (Cout). Cascading N full adders creates an N-bit binary adder.',
    equations: ['Sum = A ⊕ B ⊕ Cin', 'Cout = (A · B) + (Cin · (A ⊕ B)) = AB + BCin + ACin'],
    icsNote: 'Built using two Half Adders + one OR gate: 74LS86 (XOR), 74LS08 (AND), and 74LS32 (OR). Pin 14 = +5V, Pin 7 = GND.',
    working: [
      'First XOR computes partial sum w1 = A ⊕ B.',
      'Second XOR combines w1 with Cin to produce Sum.',
      'Cout goes HIGH whenever at least two of the three inputs (A, B, Cin) are HIGH.'
    ],
    apps: ['Ripple-carry and multi-bit CPU adders', 'Binary multiplication partial-product reduction', 'Program counters and address ALUs'],
    mistakes: ['Swapping the order of partial sum w1 and Cin into the AND gate', 'Leaving Cout floating instead of connecting both AND outputs through the 74LS32 OR gate']
  },
  half_subtractor: {
    title: 'Half Subtractor',
    overview: 'A half subtractor performs subtraction of two 1-bit binary numbers (A − B), producing a Difference (Diff) and a Borrow output. It cannot accept a borrow-in from a less significant bit.',
    equations: ['Diff = A ⊕ B', 'Borrow = A′ · B'],
    icsNote: '74LS86 (XOR) computes Diff; 74LS04 (NOT) inverts A to A′; 74LS08 (AND) computes A′·B.',
    working: [
      '0−0 = 0 (Diff=0, Borrow=0) and 1−1 = 0 (Diff=0, Borrow=0).',
      '1−0 = 1 (Diff=1, Borrow=0).',
      '0−1 requires borrowing 2 from the next bit: Diff=1, Borrow=1.'
    ],
    apps: ['LSB stage of binary subtractors', 'Simple digital comparators', 'Arithmetic difference units'],
    mistakes: ['Inverting B instead of A (gives B−A borrow instead of A−B borrow)', 'Using an AND gate without the 74LS04 inverter']
  },
  full_subtractor: {
    title: 'Full Subtractor',
    overview: 'A full subtractor subtracts two bits and a borrow-in (A − B − Bin), producing Difference (Diff) and Borrow-out (Bout). It can be constructed from two half subtractors and one OR gate.',
    equations: ['Diff = A ⊕ B ⊕ Bin', 'Bout = (A′ · B) + (Bin · (A ⊕ B)′)'],
    icsNote: 'Uses 74LS86 (XOR), 74LS04 (NOT), 74LS08 (AND), and 74LS32 (OR). Connect Pin 14 = +5V and Pin 7 = GND on every IC.',
    working: [
      'Diff behaves identically to a full adder Sum (parity of A, B, Bin).',
      'Bout is HIGH whenever A − B − Bin is negative (0−0−1, 0−1−0, 0−1−1, 1−1−1).'
    ],
    apps: ['Multi-bit binary subtraction', 'Magnitude comparison circuits', 'DSP error calculation units'],
    mistakes: ['Confusing Bout with full adder Cout (they differ when A=0, B=0, Bin=1 and A=1, B=0, Bin=1)', 'Forgetting to invert (A ⊕ B) before ANDing with Bin']
  },
  mux: {
    title: 'MUX 4:1 & DEMUX 1:4',
    overview: 'A Multiplexer (MUX) is a data selector that routes one of 4 input lines (I0–I3) to a single output Y based on 2 select lines (S1, S0). A Demultiplexer (DEMUX) performs the inverse: routing 1 input line to one of 4 output lines (O0–O3).',
    equations: ['Y = S1′S0′I0 + S1′S0I1 + S1S0′I2 + S1S0I3', 'Ok = Y when (S1, S0) = k, else 0'],
    icsNote: '74LS153 is a dual 4:1 MUX; 74LS139 is a dual 1:4 DEMUX / 2:4 Decoder (active-LOW outputs on real hardware).',
    working: [
      'Select lines S1 S0 choose channel 00→I0, 01→I1, 10→I2, 11→I3.',
      'Only the selected DEMUX output mirrors Y while all other outputs remain 0.'
    ],
    apps: ['Time-division multiplexing (TDM) in telecom', 'Bus sharing in microcontrollers', 'Implementing any 3-variable Boolean function without extra gates'],
    mistakes: ['Forgetting that real 74LS139 enable (G) is active-LOW and must be tied to GND', 'Swapping MSB select S1 with LSB select S0']
  },
  encdec: {
    title: 'Encoder & Decoder',
    overview: 'A 4:2 priority encoder compresses 4 input lines (I0–I3) into a 2-bit binary code, giving priority to the highest active input. A 2:4 decoder expands a 2-bit binary code into a one-hot 4-line output (O0–O3).',
    equations: ['Y1 = I2 + I3', 'Y0 = I3 + I1·I2′', 'Ok = 1 iff binary(Y1, Y0) = k'],
    icsNote: '74LS148 (8:3 Priority Encoder) and 74LS139 (Dual 2:4 Decoder). Real 74LS148 uses active-LOW inputs and outputs.',
    working: [
      'Highest active switch sets the encoded binary output (e.g., I1 and I2 both HIGH → outputs 10₂ = 2).',
      'Decoder lights exactly one output LED matching the 2-bit code.'
    ],
    apps: ['Keyboard matrix scanning', 'Memory address decoding', 'Interrupt priority controllers'],
    mistakes: ['Pressing two inputs without accounting for priority logic', 'Confusing active-LOW IC outputs with active-HIGH truth tables']
  },
  gray: {
    title: 'Binary ↔ Gray Code Converter',
    overview: 'Gray code is a reflected binary code where consecutive numbers differ by only ONE bit. This eliminates intermediate transition glitches in mechanical sensors and asynchronous clock-domain crossings.',
    equations: ['G3 = B3', 'G2 = B3 ⊕ B2', 'G1 = B2 ⊕ B1', 'G0 = B1 ⊕ B0'],
    icsNote: '74LS86 (Quad 2-input XOR) implements the entire 4-bit Binary→Gray converter on a single DIP-14 chip.',
    working: [
      'MSB stays unchanged: G3 = B3.',
      'Each lower Gray bit is the XOR of adjacent binary bits (Bᵢ₊₁ ⊕ Bᵢ).',
      'Reverse conversion (Gray→Binary) uses chained XOR from MSB downward.'
    ],
    apps: ['Rotary shaft encoders', 'Karnaugh map axis labeling', 'Asynchronous FIFO pointers across clock domains'],
    mistakes: ['Using OR instead of XOR between adjacent bits', 'Reversing bit order (MSB vs LSB)']
  },
  parity: {
    title: 'Odd / Even Parity Generator',
    overview: 'A parity generator appends a single check bit to a data word so the total number of 1s becomes either even (even parity) or odd (odd parity). It detects any single-bit transmission error.',
    equations: ['P_even = D3 ⊕ D2 ⊕ D1 ⊕ D0', 'P_odd = (D3 ⊕ D2 ⊕ D1 ⊕ D0)′'],
    icsNote: '74LS280 is a dedicated 9-bit odd/even parity generator/checker IC, or build 4-bit parity with three XOR gates from 74LS86.',
    working: [
      'XOR outputs 1 if the count of HIGH input bits is odd, making total 1s even when appended.',
      'Inverting P_even gives P_odd so total 1s become odd.'
    ],
    apps: ['UART serial communication error detection', 'RAM/cache parity checking', 'Industrial sensor buses'],
    mistakes: ['Parity detects single-bit (odd number) errors only—two simultaneous bit flips go undetected', 'Confusing parity generator bit with EVEN status flag']
  },
  universal: {
    title: 'Universal Gates (NAND / NOR → Basic)',
    overview: 'NAND (74LS00) and NOR (74LS02) are functionally complete "universal" gates: ANY Boolean function—NOT, AND, OR, XOR, XNOR—can be built using only NAND gates or only NOR gates.',
    equations: ['NOT(A) = A NAND A', 'AND(A,B) = (A NAND B) NAND (A NAND B)', 'OR(A,B) = (A NAND A) NAND (B NAND B)', 'XOR needs 4 NAND gates'],
    icsNote: '74LS00 contains 4 independent 2-input NAND gates in one DIP-14 package. Note that 74LS02 (NOR) has a reversed pinout (Pin 1 is output!).',
    working: [
      'Short both inputs of a NAND gate together to form a NOT inverter.',
      'Invert a NAND output to get AND; invert both inputs into a NAND to get OR (De Morgan’s Law).',
      'Four NAND gates compute A ⊕ B without any XOR IC.'
    ],
    apps: ['Minimizing IC chip count on PCBs', 'CMOS standard-cell synthesis', 'Exam derivations using De Morgan’s laws'],
    mistakes: ['Assuming 74LS02 (NOR) has the same pinout as 74LS00 (NAND)', 'Using only 3 NAND gates for XOR instead of 4']
  },
  comparator: {
    title: '4-Bit Magnitude Comparator',
    overview: 'A magnitude comparator compares two unsigned binary numbers A (A3–A0) and B (B3–B0) and activates exactly one mutually exclusive output: A > B, A = B, or A < B.',
    equations: ['A = B iff ∏(Ai ⊙ Bi) = 1 (all bits match via XNOR)', 'A > B evaluated from MSB (A3) down to LSB (A0)'],
    icsNote: '74LS85 is a 4-bit cascadable magnitude comparator with cascading inputs (I_A>B, I_A=B, I_A<B).',
    working: [
      'Compare starting from MSB (bit 3). The first bit position where A and B differ determines whether A > B or A < B.',
      'If all 4 bit pairs are equal, A = B goes HIGH.'
    ],
    apps: ['Sorting hardware & priority queues', 'Threshold detectors and thermostat controllers', 'CPU branch condition units'],
    mistakes: ['Comparing LSB first instead of MSB first', 'Forgetting to tie cascade input I_A=B to +5V on the least significant 74LS85']
  },
  rcacla: {
    title: 'RCA vs CLA 4-Bit Adder',
    overview: 'A Ripple-Carry Adder (RCA) chains 4 full adders sequentially, so carry delay grows linearly with bit width (O(n)). A Carry Look-Ahead (CLA) adder pre-computes all carries in parallel using Generate (G) and Propagate (P) signals, drastically reducing delay.',
    equations: ['Pᵢ = Aᵢ ⊕ Bᵢ', 'Gᵢ = Aᵢ · Bᵢ', 'Cᵢ₊₁ = Gᵢ + Pᵢ·Cᵢ'],
    icsNote: '74LS283 is a 4-bit fast binary adder with internal look-ahead carry; 74LS182 is a dedicated CLA generator unit.',
    working: [
      'Gᵢ = 1 generates a carry regardless of Cin (when both Aᵢ and Bᵢ are 1).',
      'Pᵢ = 1 passes an incoming carry directly to the next stage.',
      'Expanding C1, C2, C3, C4 eliminates waiting for ripple propagation.'
    ],
    apps: ['High-speed CPU ALUs', 'DSP multiply-accumulate units', 'Low-latency FPGA arithmetic pipelines'],
    mistakes: ['Confusing Sum with Carry-out when result exceeds 15 (1111₂)', 'Ignoring fan-in limits of real multi-level CLA logic']
  },
  sr_ff: {
    title: 'SR Flip-Flop',
    overview: 'The Set-Reset (SR) flip-flop is the foundational 1-bit memory element. On a clock edge, S=1 sets Q to 1, R=1 resets Q to 0, S=R=0 holds the previous state, and S=R=1 is forbidden/invalid.',
    equations: ['Q(next) = S + R′·Q', 'Constraint: S · R = 0'],
    icsNote: 'Built from cross-coupled 74LS00 NAND gates or a 74LS279 quad SR latch. Note active-LOW behavior on bare NAND latches.',
    working: [
      'S=0, R=0: Output Q retains its previously latched value.',
      'S=1, R=0: Sets Q = 1 (Q′ = 0).',
      'S=0, R=1: Resets Q = 0 (Q′ = 1).',
      'S=1, R=1: Forbidden state (causes Q = Q′ race condition).'
    ],
    apps: ['Switch debouncing circuits', 'Simple latch/flag registers', 'Alarm set/reset memory'],
    mistakes: ['Applying S=1 and R=1 simultaneously', 'Forgetting to press CLK ↑ to see the next state latch']
  },
  jk_ff: {
    title: 'JK Flip-Flop',
    overview: 'The JK flip-flop eliminates the invalid state of the SR flip-flop by turning J=1, K=1 into a clean Toggle mode (Q flips to Q′ on every active clock edge). It is the most versatile edge-triggered flip-flop.',
    equations: ['Q(next) = J·Q′ + K′·Q'],
    icsNote: '74LS76 is a dual JK master-slave flip-flop with preset (PR′) and clear (CLR′). Negative-edge triggered on real 74LS76.',
    working: [
      'J=0, K=0: Hold previous Q.',
      'J=0, K=1: Reset Q = 0.',
      'J=1, K=0: Set Q = 1.',
      'J=1, K=1: Toggle Q ← Q′ on each clock pulse.'
    ],
    apps: ['Frequency dividers (divide-by-2)', 'Ripple & synchronous counters', 'General-purpose state machines'],
    mistakes: ['Leaving active-LOW PR′ or CLR′ floating', 'Confusing level-triggered latches with edge-triggered flip-flops']
  },
  d_ff: {
    title: 'D Flip-Flop (Data / Delay)',
    overview: 'A D flip-flop captures the value at its single Data input (D) on the active clock edge and holds it steady until the next clock edge. It is the core building block of registers, shift registers, and synchronous logic.',
    equations: ['Q(next) = D'],
    icsNote: '74LS74 is a dual positive-edge-triggered D flip-flop with asynchronous active-LOW preset and clear pins.',
    working: [
      'Changes in D between clock edges are ignored.',
      'On CLK ↑, Q immediately copies D and Q′ copies D′.'
    ],
    apps: ['CPU pipeline & data registers', 'Shift registers (SISO/SIPO/PISO/PIPO)', 'Signal synchronization across clock domains'],
    mistakes: ['Expecting Q to change immediately when flipping D without pulsing CLK ↑', 'Violating setup/hold time on real high-speed chips']
  },
  t_ff: {
    title: 'T Flip-Flop (Toggle)',
    overview: 'A T (Toggle) flip-flop holds its state when T=0 and flips Q to Q′ on every clock edge when T=1. It is easily formed by tying J and K together on a JK flip-flop (74LS76).',
    equations: ['Q(next) = T ⊕ Q = T·Q′ + T′·Q'],
    icsNote: 'Tie J = K = T on a 74LS76 JK flip-flop, or feed (T ⊕ Q) into a 74LS74 D flip-flop using 74LS86.',
    working: [
      'T=0: Output Q stays unchanged on CLK ↑.',
      'T=1: Output Q toggles (0→1→0→1...) at half the input clock frequency.'
    ],
    apps: ['Binary ripple counters', 'Divide-by-2ⁿ frequency prescalers', 'Digital clock generation'],
    mistakes: ['Leaving J and K separate instead of shorting them together', 'Forgetting to toggle CLK ↑ to observe state transitions']
  },
  counter: {
    title: '4-Bit Synchronous Counter (Mod-16)',
    overview: 'A 4-bit binary counter cycles through 16 states (0000₂ to 1111₂, decimal 0–15) on successive clock pulses and automatically wraps back to 0000. Synchronous counters clock all flip-flops simultaneously to avoid ripple skew.',
    equations: ['Q(next) = (Q + 1) mod 16', 'Output frequency f_Q0 = f_clk / 2, f_Q3 = f_clk / 16'],
    icsNote: '74LS193 (4-bit synchronous up/down counter) or 74LS90 (decade BCD Mod-10 counter).',
    working: [
      'Each CLK ↑ increments the binary count displayed on LEDs Q3–Q0 and the red BCD readout.',
      'After reaching 15 (1111₂), the next clock edge wraps back to 0 (0000₂).'
    ],
    apps: ['Digital clocks, timers & stopwatches', 'Frequency division', 'Program counters in CPUs'],
    mistakes: ['Confusing Mod-16 binary counter with Mod-10 BCD decade counter', 'Ignoring propagation skew in asynchronous ripple counters']
  },
  fsm: {
    title: 'Mealy & Moore Sequence Detector (1011)',
    overview: 'A finite state machine (FSM) watches a serial bit stream and asserts DETECT=1 when the pattern 1011 appears. In a Moore machine output depends only on the current state; in a Mealy machine output depends on both state and current input.',
    equations: ['States: S0(init) → S1(1) → S2(10) → S3(101) → Match(1011)', 'Overlapping: after 1011, trailing "1" can start the next match'],
    icsNote: 'Implemented with state flip-flops (74LS175 quad D-FF) plus next-state combinational logic (74LS00 / 74LS08 / 74LS32).',
    working: [
      'Input sequence 1011 drives DETECT = 1 (LED D1 ON, BCD = 11).',
      'Any other 4-bit pattern keeps DETECT = 0 and shows the binary value on the BCD readout.'
    ],
    apps: ['Protocol frame/preamble detection (Ethernet, USB)', 'Digital lock passcodes', 'Vending machine & traffic light controllers'],
    mistakes: ['Forgetting overlapping transitions (1011011 contains two matches)', 'Mixing up Moore (1 extra state) vs Mealy output timing']
  }
};
