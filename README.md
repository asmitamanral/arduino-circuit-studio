<div align="center">
  <img src="./public/ardence-logo.svg" alt="Ardence Logo" width="76" height="76" />
  <h1>Ardence — 3D Multi-Board Electronics Studio &amp; Digital Lab</h1>
  <p><strong>Live Demo:</strong> <a href="https://ardence-the-build-studio.vercel.app/">ardence-the-build-studio.vercel.app</a></p>
</div>

**Ardence** is an interactive, browser-based 3D electronics studio, microcontroller simulator, and digital logic laboratory built with **Three.js** and **Vite**. It unifies three learning environments in a single zero-backend web app:

1. **Exploded 3D Multi-Board Homepage** — Scroll-driven assembly/disassembly showcase across **Arduino Uno R3**, **ESP32**, **Raspberry Pi 4**, **GSM Module**, and the **DT-7400 Digital Trainer Kit**.
2. **Interactive 3D Workbench & Simulator** — Breadboard wiring, real electrical netlist checks, C++ sketch execution, oscilloscope, virtual multimeter, and guided lessons.
3. **Dedicated Digital Electronics Lab** — **17 combinational & sequential circuits** separated into a photorealistic 3D **Hardware · Trainer Kit (DT-7400)** and a dark-slate **Software · Vivado-Style RTL Simulator** with editable Verilog HDL and auto-generated testbenches.

---

## 📑 Table of Contents

- [Core Environments](#-core-environments)
  - [1. Multi-Board Exploded Homepage & Themes](#1-multi-board-exploded-homepage--themes)
  - [2. 3D Maker Workbench & Simulator](#2-3d-maker-workbench--simulator)
  - [3. Digital Electronics Lab — Hardware (DT-7400)](#3-digital-electronics-lab--hardware-dt-7400)
  - [4. Digital Electronics Lab — Software (Vivado RTL Sim)](#4-digital-electronics-lab--software-vivado-rtl-sim)
- [Complete Digital Circuits Matrix (17 Circuits)](#-complete-digital-circuits-matrix-17-circuits)
- [3D Rendering & Audio Pipeline](#-3d-rendering--audio-pipeline)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Controls & Keyboard Shortcuts](#-controls--keyboard-shortcuts)
- [Tech Stack](#-tech-stack)
- [License](#-license)

---

## 🧩 Core Environments

### 1. Multi-Board Exploded Homepage & Themes
- **Scroll-Driven Exploded Views**: Smoothly scatters and reassembles layered 3D models (`Arduino Uno R3`, `ESP32`, `Raspberry Pi 4`, `GSM Module`, and `DT-7400 Digital Trainer Kit`) with 3D-projected leader callouts and an interactive Hardware Control Console dock.
- **3 Switchable Visual Worlds**:
  - **Paper** — Warm travertine & brass editorial atelier (`Cormorant Garamond`).
  - **Midnight** — Cyberpunk obsidian & neon cyan studio (`Orbitron`).
  - **Sage** — Modern earth & clean energy conservatory (`Outfit`).
  - Themes automatically synchronize typography, background textures, lighting, and the **3D Digital Trainer Kit chassis finish**.

### 2. 3D Maker Workbench & Simulator
- **3D Hardware Models**: Arduino Uno R3 (ATmega328P, USB-B, barrel jack, crystal, built-in `L` / `ON` / `TX` / `RX` LEDs), modular solderless breadboard, 5mm LEDs, glazed axial resistors with live color bands, pushbuttons, potentiometers, SG90 servo, and piezo buzzer.
- **Snap Wiring & Netlist Solver**: Terminal-strip and power-rail connectivity, polarity checks, Ohm's law current checks, virtual multimeter probe, and animated current flow.
- **Virtual Arduino Runtime**: Editable C++ sketches (`setup()` / `loop()`), live delay slider, oscilloscope waveform, and Serial Monitor output.
- **Studio Utilities**: `⌘K` Command Palette, `X-Ray`, `Thermal`, `Scan`, 4-channel `Logic` analyzer, `Zen` mode, ambient soundscape, PNG snapshot export, interactive walkthrough player, and detailed **Theory** tabs.

### 3. Digital Electronics Lab — Hardware (`DT-7400`)
A persistent, zero-flicker 3D benchtop Digital Trainer Kit modeled for realistic TTL lab practice:

- **Physical Trainer Hardware**:
  - `2048×1200` mathematically aligned silkscreen faceplate with brushed aluminum cheek rails and brass pan-head corner screws.
  - Dual solderless breadboard with **288 instanced tie-point recesses** (`36×8`) and color-coded `+5V` (red) / `GND` (blue) rails.
  - Laser-etched `512×192` DIP-14 IC epoxy tops with **14 instanced metallic gull-wing legs** per chip and clear `14·VCC` / `7·GND` markings.
  - 10 Output LEDs (`D1–D10`) with machined blue banana sockets, 10 Toggle Input Switches (`D1–D10`) with green banana sockets, dual-digit glowing red **`BCD`** 7-segment display, `HI/LO` Logic Probe LEDs, Pulse Generator knob, `P1/P2` pulsers, and `1K/2K/4K` crystal clock buttons.
- **True Connection-Graph Wiring Engine**:
  - Every relevant socket is clickable in **Wire Mode**: `+5V`, `GND`, `RAIL_VCC`, `RAIL_GND`, `IN_D1–D10`, `OUT_D1–D10`, and every IC's `Pin 14 (VCC)`, `Pin 7 (GND)`, `IN`, and `OUT`.
  - **Physical LED Honesty**: Output LEDs can **only** illuminate when power rails, IC Pin 14 (+5V), IC Pin 7 (GND), and the LED's own jumper wire are physically connected. Unwired outputs display `·open`.
  - **Animated Current Pulses**: Glowing cyan and amber signal pulses travel along active jumper wires when `POWER ON`.
  - **Short-Circuit Protection**: Wiring `+5V` directly to `GND` triggers a spark particle burst, buzzer alert, trips the `POWER` breaker, and displays a resettable fuse banner.
- **Tactile Hardware Instrument Console**:
  - Two-row console deck featuring a segmented `Orbit | Wire` toggle, Dupont color spool rack, color-coded tactile 3D keys (`Scratch`, `Diagnose`, `Preset`, `Clear`, `Explain`, `Theory`, `Fault`, `CLK ↑`), illuminated `POWER ON/OFF` hardware rocker, dynamic `IN`/`OUT` port count selectors (`2 / 3 / 4 / 6 / 8 / 10`), live wire-count pill, and recessed `BCD` readout bezel.
  - Camera angle presets inside the viewport corner: **`Iso`**, **`Top`**, **`IC`**, and **`Switches`**.
- **DIP-14 IC Cartridge Sidebar**: Custom dark-scroll rack with mini DIP-14 chip icons and color-coded status dots (`cyan` for Combinational, `violet` for Sequential).
- **Side-by-Side Inspector Panel** (opens beside the 3D board — zero view blocking, auto-expands back to full width when closed):
  - **`Live Explain`**: Pin mapping hint, real-time equations with substituted `0`/`1` values, clickable case quick-jump presets, `Next Case ▸`, `▶ Auto Step` playback, highlighted mini truth table, and live **2/3-variable K-Map Simplifier** with Gray-code ordering.
  - **`What Went Wrong?` (`Diagnose`)**: Live progress bar and real pass/fail checks from the connection graph (`+5V → RAIL_VCC`, `GND → RAIL_GND`, per-IC Pin 14 & Pin 7, input/output wires), **`Show Next Hint`** (pulsing 3D cyan/amber rings + dashed guide arc), **`Wire Next Step`**, **`Undo Wire`**, and **`Auto-Fix All`**.
  - **`Theory Notes`**: Exam-ready overview, Boolean/characteristic equations, IC pinout notes, step-by-step working principle, applications, and common lab/exam mistakes for all 17 circuits.
  - **IC Pinout X-Ray**: Click any DIP-14 IC chip on the 3D breadboard in `Orbit` mode to inspect its internal `1–14` pinout (`14·VCC` / `7·GND`).
  - **Fault Challenge (`Fault`)**: Plants a real missing wire for debugging practice and tracks your streak counter.
  - **Share & Print**: Copyable `#de=...` shareable circuit URLs and one-click printable **Lab Report** (PDF/Print with embedded live 3D Trainer Kit snapshot, equations, applications, and Verilog code).

### 4. Digital Electronics Lab — Software (`Vivado RTL Sim`)
A dark-slate IDE inspired by Xilinx Vivado, kept completely separate from the hardware deck:

- **Flow Navigator**:
  - `◈ Open Elaborated Design` — Auto-generated RTL gate schematic SVG.
  - `▶ Run Simulation` — Interactive nanosecond timing waveform viewer with `Run +20ns ▸`.
  - `{ } Verilog Source` — **Editable** HDL `<textarea>` with **`⟳ Re-Synthesize`** feedback.
  - `{ } Testbench Code` — Auto-generated `${module}_tb.v` complete with `` `timescale 1ns / 1ps ``, signal declarations, `$dumpfile` / `$dumpvars`, `#20` stimulus vectors, `$finish`, **`Copy`**, and **`▶ Run Testbench`**.
  - `📖 Theory Notes` — Full theory reference directly inside the IDE.
- **Two-Way Waveform Sync**: Clicking any waveform timestamp column highlights it with an amber cursor and syncs `D1–D4` back to the 3D Trainer Kit.
- **Tcl Console**: Logs synthesis, simulation runs, testbench execution, and hardware sync commands.

---

## 📋 Complete Digital Circuits Matrix (17 Circuits)

| # | Group | Circuit | Installed IC(s) | Inputs | Outputs | Verilog Module |
|---:|---|---|---|---|---|---|
| 1 | Combinational | Half Adder | `74LS86`, `74LS08` | `A, B` | `Sum, Carry` | `half_adder` |
| 2 | Combinational | Full Adder | `74LS86`, `74LS08`, `74LS32` | `A, B, Cin` | `Sum, Cout` | `full_adder` |
| 3 | Combinational | Half Subtractor | `74LS86`, `74LS04`, `74LS08` | `A, B` | `Diff, Borrow` | `half_subtractor` |
| 4 | Combinational | Full Subtractor | `74LS86`, `74LS04`, `74LS08`, `74LS32` | `A, B, Bin` | `Diff, Bout` | `full_subtractor` |
| 5 | Combinational | MUX 4:1 & DEMUX 1:4 | `74LS153`, `74LS139` | `I0–I3, S1, S0` | `MUX Y, O0–O3` | `mux4x1_demux` |
| 6 | Combinational | Encoder & Decoder | `74LS148`, `74LS139` | `I0–I3` | `Y1, Y0, O0–O3` | `enc4to2_dec2to4` |
| 7 | Combinational | Binary ↔ Gray Code | `74LS86` | `B3–B0` | `G3–G0` | `bin_to_gray` |
| 8 | Combinational | Odd / Even Parity | `74LS280` | `D3–D0` | `P-Even, P-Odd, EVEN` | `parity_gen_4bit` |
| 9 | Combinational | Universal IC → Basic | `74LS00`, `74LS02` | `A, B` | `NOT, AND, OR, XOR, XNOR` | `nand_universal_xor` |
| 10 | Combinational | Magnitude Comparator | `74LS85` | `A3–A0, B3–B0` | `A>B, A=B, A<B` | `mag_comp_4bit` |
| 11 | Combinational | RCA vs CLA Adder | `74LS283`, `74LS182` | `A3–A0, B3–B0` | `S3–S0, Cout` | `cla_adder_4bit` |
| 12 | Sequential | SR Flip-Flop | `74LS00`, `74LS279` | `S, R, CLK` | `Q, Q'` | `sr_flipflop` |
| 13 | Sequential | JK Flip-Flop | `74LS76` | `J, K, CLK` | `Q, Q'` | `jk_flipflop` |
| 14 | Sequential | D Flip-Flop | `74LS74` | `D, CLK` | `Q, Q'` | `d_flipflop` |
| 15 | Sequential | T Flip-Flop | `74LS76`, `74LS86` | `T, CLK` | `Q, Q'` | `t_flipflop` |
| 16 | Sequential | 4-Bit Sync Counter (Mod-16) | `74LS90`, `74LS193` | `EN, CLK` | `Q3–Q0` | `sync_counter_4bit` |
| 17 | Sequential | Mealy & Moore (`1011`) | `74LS175`, `74LS00` | `b3–b0` | `DETECT, b3–b0` | `seq_detect_1011` |

---

## 🎨 3D Rendering & Audio Pipeline

- **Three.js + WebGL2 Post-Processing**: `RoomEnvironment` PMREM lighting, `PCFSoftShadowMap` (`2048×2048`), `ACESFilmicToneMapping`, `EffectComposer` with `UnrealBloomPass` (diode-only selective bloom) and custom `FilmicColorGradingShader`.
- **Procedural PBR & Instancing**: Brushed metal & micro-grain bump maps (`src/three/utils/pbr.js`), `InstancedMesh` breadboard holes & DIP-14 IC legs, animated GLSL benchtop ripple shader, soft radial contact AO shadow, and ambient GPU micro-particles.
- **Persistent Viewport**: `ResizeObserver` keeps `WebGLRenderer`, `EffectComposer`, and `UnrealBloomPass` synchronized with zero clipping or WebGL context teardown when toggling switches, wires, or inspector panels.
- **Zero-Asset Web Audio SFX**: Synthesized toggle-switch clicks, Dupont plug snaps, relay clunks, short-circuit buzzes, and victory chimes via the Web Audio API.

---

## 🗂️ Project Structure

```text
arduino-circuit-studio/
├── index.html                        # App shell & top-level navigation (Home / Workbench / Digital Electronics)
├── package.json                      # Vite scripts & dependencies
├── README.md
└── src/
    ├── main.js                       # App bootstrap, navigation & workbench orchestration
    ├── audio/
    │   └── audio.js                  # Workbench Web Audio synthesizer
    ├── circuit/
    │   └── netlist.js                # Electrical netlist & connectivity solver
    ├── lessons/
    │   ├── lessonData.js             # Curriculum definitions
    │   └── lessonTheory.js           # Detailed lesson theory content
    ├── sim/
    │   └── arduino.js                # Virtual Arduino sketch runtime
    ├── styles/
    │   ├── app.css                   # Core workbench layout & styles
    │   ├── ardence.css               # Exploded homepage & navigation styles
    │   ├── digitalSection.css        # Trainer Kit console, IC rack, Inspector & Vivado IDE
    │   ├── enhance.css               # Studio utilities & modals
    │   └── themes.css                # Paper, Midnight & Sage theme systems
    ├── three/
    │   ├── heroExplode.js            # Scroll-driven 3D exploded-view controller
    │   ├── workspace.js              # Multi-board 3D workbench scene
    │   ├── trainer3d.js              # Persistent 3D DT-7400 Trainer Kit engine
    │   ├── models/                   # Uno, ESP32, RPi 4, GSM, DT-7400, breadboard, components & props
    │   └── utils/                    # Procedural PBR maps & edge outlines
    └── utils/
        ├── digitalSection.js         # Digital Electronics Hardware & Vivado UI controller
        ├── digitalTheory.js          # Exam-ready theory notes for all 17 circuits
        ├── trainerExtras.js          # Web Audio SFX, K-Map, IC X-Ray, Share & Lab Report
        ├── vivadoVerilog.js          # Verilog HDL, RTL gate specs & waveform vectors
        ├── digitalStudio.js          # Dual modal DE Lab helper
        ├── digitalLabs.js            # Supplemental digital lab data
        ├── iotMatlabLab.js           # IoT / MATLAB companion helpers
        ├── studioExtras.js           # Command palette, shortcuts & studio tools
        ├── themeWidgets.js           # Theme-specific interactive widgets
        └── tutorialPlayer.js         # Guided animated walkthrough player
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) **v18+**
- **npm** (or pnpm)

### Local Development

```bash
# Clone the repository
git clone https://github.com/asmitamanral/arduino-circuit-studio.git

# Enter the project directory
cd arduino-circuit-studio

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

Open the local URL printed by Vite (for example, `http://localhost:5173/`).

### Production Build & Preview

```bash
# Build optimized production bundle into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## 🎮 Controls & Keyboard Shortcuts

### Digital Trainer Kit (`DT-7400`)
- **Drag** — Orbit 3D camera around the trainer kit
- **Scroll** — Zoom in / out
- **Click Toggle Switch (`D1–D10`)** in `Orbit` mode — Flip input bit (`0` ↔ `1`)
- **Click DIP-14 IC** in `Orbit` mode — Open internal **IC Pinout X-Ray**
- **Click Two Brass Sockets** in `Wire` mode — Patch a jumper wire (click the same socket again to cancel)
- **`Iso` / `Top` / `IC` / `Switches`** — Smooth camera angle presets
- **`CLK ↑`** — Trigger a rising clock edge for flip-flops and the Mod-16 counter

### Workbench
- **`⌘K` / `Ctrl+K`** — Open Command Palette
- **`V` / `W` / `M`** — Select, Wire, or Multimeter Probe tool
- **`R`** — Rotate selected component
- **`⌫` / `Delete`** — Delete selected wire or component

---

## 🛠️ Tech Stack

- **3D Engine**: [Three.js](https://threejs.org/) (`WebGL2`, `EffectComposer`, `UnrealBloomPass`, `OrbitControls`, `RoomEnvironment`)
- **Build Tool**: [Vite](https://vite.dev/)
- **Languages**: JavaScript (ES Modules), HTML5, CSS3, Verilog HDL (in-app simulation & testbench generation)
- **Audio**: Web Audio API (fully synthesized, zero external assets)
- **Typography**: `JetBrains Mono`, `DM Sans`, `Cormorant Garamond`, `Orbitron`, `Outfit`

---

## 📄 License

MIT License © 2026 Asmita Manral
