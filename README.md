# ⌁ Learn Arduino — 3D Circuit Studio & Simulator

A polished, fully interactive 3D Arduino learning environment and circuit simulator built with **Three.js** and **Vite**. Build circuits the way you would on a real breadboard: place components, connect wires with authentic catenary physics, run the circuit, and observe real-time electrical behavior.

Inspired by the editorial technical design concept by [@DilumSanjaya](https://x.com/DilumSanjaya).

---

## 🌟 Highlights & Features

- **Detailed 3D Workspace**:
  - **Arduino Uno R3**: Stepped PCB silhouette, gold mounting rings, ATmega328P DIP-28 with silver lead pins, USB-B port, DC barrel jack, electrolytic capacitors, crystal oscillator, and built-in LEDs (Pin 13 Amber `L`, Green `ON`, and flashing `TX`/`RX`).
  - **Solderless Breadboard**: Modular interlocking dovetail tabs, central DIP groove, silk-printed power rails, and recessed brass/nickel spring clips inside every tie-point.
  - **Realistic Components**: 5mm optical translucent LED with internal leadframe, glazed axial dumbbell resistor with dynamic color bands, tactile pushbutton, knurled potentiometer, and piezo buzzer.
- **Hands-On Snap Wiring**:
  - Wires snap directly to breadboard holes and Arduino pin headers with natural catenary gravity drape and molded ribbed strain-relief boots.
  - Two-tone striped ribbon wire aesthetic.
  - Click to select and delete wires (`⌫`).
- **Real Electrical Netlist Solver**:
  - Internal terminal strip & power rail connectivity.
  - Forward voltage drops, Ohm's law current checks, and reverse polarity detection (e.g. alerts if an LED is plugged backwards or lacks a current-limiting resistor).
  - **Animated Electric Current Flow**: Visual cyan sparks travel through the circuit in real time when energized.
- **Virtual Arduino Runtime**:
  - Executes C++ Arduino sketches (`setup()` and `loop()`).
  - Interactive **Serial Monitor** outputting pin logic levels.
  - Live delay slider to change blink rate dynamically without recompiling.
- **Interactive Camera Presets**:
  - `3D Orbit`: Perspective hero angle.
  - `Blueprint`: Top-down orthographic view for precise hole alignment.
  - `Uno`: Microcontroller close-up inspection.
  - `Board`: Breadboard circuit inspection.
- **Guided Curriculum**:
  1. *Meet the Uno* (Onboard hardware tour)
  2. *Blink an LED* (Digital output with 220Ω series resistor)
  3. *Push a Button* (Digital input with `INPUT_PULLUP`)
  4. *Turn a Knob* (Analog input with 10kΩ potentiometer on A0)
  5. *Piezo Buzzer* (Square wave frequencies via `tone()`)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/asmitamanral/arduino-circuit-studio.git

# Enter project directory
cd arduino-circuit-studio

# Install dependencies
npm install

# Start local development server
npm run dev
```

Open your browser at `http://localhost:5173/` (or port indicated in the terminal) to explore the 3D studio.

### Production Build

```bash
npm run build
npm run preview
```

---

## 🛠️ Tech Stack

- **3D Graphics**: [Three.js](https://threejs.org/) (WebGL, PCFSoftShadowMap, ACESFilmicToneMapping)
- **Bundler & Tooling**: [Vite](https://vite.dev/)
- **Audio Synthesis**: Web Audio API (tactile clicks, wire snaps, square-wave piezo buzzer tones)
- **Styling & Fonts**: CSS3, DM Sans, DM Mono

---

## 🎨 Design Attribution

UI and 3D visual concept inspired by the technical illustration artwork of **[Dilum Sanjaya](https://x.com/DilumSanjaya)**.

---

## 📄 License

MIT License © 2026 Asmita Manral
