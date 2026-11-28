/**
 * Netlist & Electrical Connectivity Graph for Arduino Breadboard Studio
 * Tracks pin connections, breadboard rows, power rails, components, and resolves circuit states.
 */

export class Netlist {
  constructor() {
    this.wires = []; // Array of { id, from, to, color }
    this.components = []; // Array of Component instances
    this.unoState = {
      pins: {
        // Digital pins 0-13: { mode: 'OUTPUT'|'INPUT'|'INPUT_PULLUP', state: 'LOW'|'HIGH'|0..255 (PWM), voltage: 0 }
        0: { mode: 'INPUT', state: 0, voltage: 0 },
        1: { mode: 'OUTPUT', state: 0, voltage: 0 },
        2: { mode: 'INPUT', state: 0, voltage: 0 },
        3: { mode: 'OUTPUT', state: 0, voltage: 0 },
        4: { mode: 'INPUT', state: 0, voltage: 0 },
        5: { mode: 'OUTPUT', state: 0, voltage: 0 },
        6: { mode: 'OUTPUT', state: 0, voltage: 0 },
        7: { mode: 'INPUT', state: 0, voltage: 0 },
        8: { mode: 'OUTPUT', state: 0, voltage: 0 },
        9: { mode: 'OUTPUT', state: 0, voltage: 0 },
        10: { mode: 'OUTPUT', state: 0, voltage: 0 },
        11: { mode: 'OUTPUT', state: 0, voltage: 0 },
        12: { mode: 'OUTPUT', state: 0, voltage: 0 },
        13: { mode: 'OUTPUT', state: 0, voltage: 0 }, // Built-in LED pin
        // Analog pins A0-A5
        A0: { mode: 'INPUT', value: 0, voltage: 0 },
        A1: { mode: 'INPUT', value: 0, voltage: 0 },
        A2: { mode: 'INPUT', value: 0, voltage: 0 },
        A3: { mode: 'INPUT', value: 0, voltage: 0 },
        A4: { mode: 'INPUT', value: 0, voltage: 0 },
        A5: { mode: 'INPUT', value: 0, voltage: 0 },
        // Power pins
        '5V': { mode: 'POWER', voltage: 5.0 },
        '3.3V': { mode: 'POWER', voltage: 3.3 },
        'GND': { mode: 'POWER', voltage: 0.0 },
        'VIN': { mode: 'POWER', voltage: 9.0 }
      }
    };
    this.listeners = new Set();
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this);
    }
  }

  /**
   * Translates a physical hole or pin identifier into its intrinsic electrical Net ID.
   * e.g.,
   * - 'bb-a-12', 'bb-b-12', 'bb-c-12', 'bb-d-12', 'bb-e-12' all share Net ID 'bb_row_12_upper'
   * - 'bb-f-12' through 'bb-j-12' share Net ID 'bb_row_12_lower'
   * - 'bb-top-p-1' through 'bb-top-p-30' share Net ID 'bb_top_plus'
   * - 'bb-top-m-1' through 'bb-top-m-30' share Net ID 'bb_top_minus'
   * - 'bb-bot-p-1' through 'bb-bot-p-30' share Net ID 'bb_bot_plus'
   * - 'bb-bot-m-1' through 'bb-bot-m-30' share Net ID 'bb_bot_minus'
   * - 'uno-gnd-1', 'uno-gnd-2', 'uno-gnd-3' all share Net ID 'uno_gnd'
   * - 'uno-d13' -> 'uno_d13'
   */
  getIntrinsicNet(anchorId) {
    if (!anchorId) return null;

    if (anchorId.startsWith('bb-')) {
      // Breadboard hole
      const parts = anchorId.split('-');
      // Power rails
      if (parts[1] === 'top' || parts[1] === 'bot') {
        const rail = parts[1]; // 'top' | 'bot'
        const polarity = parts[2] === 'p' ? 'plus' : 'minus';
        return `bb_${rail}_${polarity}`;
      }
      // Main terminal strip: 'bb-col-row' e.g. 'bb-b-13'
      const col = parts[1];
      const row = parts[2];
      const section = ['a', 'b', 'c', 'd', 'e'].includes(col) ? 'upper' : 'lower';
      return `bb_row_${row}_${section}`;
    }

    if (anchorId.startsWith('uno-')) {
      // Arduino Uno pin
      const pinName = anchorId.replace('uno-', '').toLowerCase();
      if (pinName.startsWith('gnd')) return 'uno_gnd';
      if (pinName === '5v') return 'uno_5v';
      if (pinName === '3v3' || pinName === '3.3v') return 'uno_3v3';
      if (pinName === 'vin') return 'uno_vin';
      if (pinName.startsWith('d')) return `uno_${pinName}`;
      if (pinName.startsWith('a')) return `uno_${pinName}`;
      return `uno_${pinName}`;
    }

    return anchorId;
  }

  addWire(fromAnchor, toAnchor, color = '#e66c5d') {
    const id = `wire_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const wire = { id, from: fromAnchor, to: toAnchor, color };
    this.wires.push(wire);
    this.solve();
    this.notify();
    return wire;
  }

  removeWire(wireId) {
    this.wires = this.wires.filter(w => w.id !== wireId);
    this.solve();
    this.notify();
  }

  clearWires() {
    this.wires = [];
    this.solve();
    this.notify();
  }

  addComponent(component) {
    this.components.push(component);
    this.solve();
    this.notify();
    return component;
  }

  removeComponent(componentId) {
    this.components = this.components.filter(c => c.id !== componentId);
    this.solve();
    this.notify();
  }

  clearComponents() {
    this.components = [];
    this.solve();
    this.notify();
  }

  /**
   * Builds connected nets using Disjoint Set Union (DSU) / Union-Find algorithm.
   */
  buildElectricalNets() {
    const parent = new Map();

    const find = (i) => {
      if (!parent.has(i)) parent.set(i, i);
      if (parent.get(i) === i) return i;
      const root = find(parent.get(i));
      parent.set(i, root);
      return root;
    };

    const union = (i, j) => {
      const rootI = find(i);
      const rootJ = find(j);
      if (rootI !== rootJ) {
        parent.set(rootI, rootJ);
      }
    };

    // Union pins connected by jumper wires
    for (const wire of this.wires) {
      const netA = this.getIntrinsicNet(wire.from);
      const netB = this.getIntrinsicNet(wire.to);
      if (netA && netB) {
        union(netA, netB);
      }
    }

    // Also internal component connections (e.g. pushbutton legs when pressed)
    for (const comp of this.components) {
      if (comp.type === 'button') {
        // A pushbutton has 4 pins: (pin1, pin2) are internally connected, (pin3, pin4) are internally connected.
        // When pressed, all 4 pins connect together!
        const net1 = this.getIntrinsicNet(comp.pinAnchors[0]);
        const net2 = this.getIntrinsicNet(comp.pinAnchors[1]);
        const net3 = this.getIntrinsicNet(comp.pinAnchors[2]);
        const net4 = this.getIntrinsicNet(comp.pinAnchors[3]);
        if (net1 && net2) union(net1, net2);
        if (net3 && net4) union(net3, net4);
        if (comp.isPressed && net1 && net3) {
          union(net1, net3);
        }
      }
    }

    return { find };
  }

  /**
   * Evaluates the circuit behavior based on Uno pin voltages and component states.
   */
  solve() {
    const { find } = this.buildElectricalNets();

    const gndRoot = find('uno_gnd');
    const vcc5Root = find('uno_5v');
    const d13Net = find('uno_d13');

    // Solve for each component
    for (const comp of this.components) {
      comp.status = { ok: true, active: false, voltage: 0, current: 0, message: '' };

      if (comp.type === 'led') {
        // LED has anode (positive) and cathode (negative)
        const anodeNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const cathodeNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;

        if (!anodeNet || !cathodeNet) {
          comp.status.message = 'LED legs not fully connected';
          continue;
        }

        // Trace paths to power sources and GND
        // Check if Cathode connects to GND (directly or through resistor)
        // and Anode connects to a positive source (Pin 13 or 5V)
        const d13State = this.unoState.pins[13];
        const isD13High = d13State.state === 'HIGH' || d13State.state === 1 || d13State.voltage > 2.5;

        // Find series resistors between D13 and GND
        let hasResistorInSeries = false;
        let seriesResistance = 0;

        for (const other of this.components) {
          if (other.type === 'resistor') {
            const rNet1 = other.pinAnchors[0] ? find(this.getIntrinsicNet(other.pinAnchors[0])) : null;
            const rNet2 = other.pinAnchors[1] ? find(this.getIntrinsicNet(other.pinAnchors[1])) : null;

            // Check if resistor connects to LED anode
            if ((rNet1 === anodeNet && rNet2 === d13Net) || (rNet2 === anodeNet && rNet1 === d13Net)) {
              hasResistorInSeries = true;
              seriesResistance += other.resistance || 220;
            }
            // Or resistor connects between cathode and GND
            else if ((rNet1 === cathodeNet && rNet2 === gndRoot) || (rNet2 === cathodeNet && rNet1 === gndRoot)) {
              hasResistorInSeries = true;
              seriesResistance += other.resistance || 220;
            }
          }
        }

        const anodeIsD13 = anodeNet === d13Net;
        const anodeIs5V = anodeNet === vcc5Root;
        const cathodeIsGnd = cathodeNet === gndRoot;

        // Reverse connection check
        const reversedD13 = (cathodeNet === d13Net && anodeNet === gndRoot);
        if (reversedD13) {
          comp.status.message = 'LED reversed! Long leg (anode) should face Pin 13 / positive';
          comp.status.ok = false;
          continue;
        }

        // Direct connection without resistor
        if ((anodeIsD13 || anodeIs5V) && cathodeIsGnd && !hasResistorInSeries) {
          if (isD13High || anodeIs5V) {
            comp.status.active = true;
            comp.status.overcurrent = true;
            comp.status.message = 'Warning: Overcurrent! Add a resistor to protect the LED';
          }
          continue;
        }

        // Correct series circuit
        const powered = (anodeIsD13 && isD13High && cathodeIsGnd && hasResistorInSeries) ||
                        (anodeIs5V && cathodeIsGnd && hasResistorInSeries) ||
                        (anodeNet === d13Net && isD13High && hasResistorInSeries && cathodeNet === gndRoot);

        if (powered) {
          comp.status.active = true;
          comp.status.current = (5.0 - 1.8) / (seriesResistance || 220); // I = (V - Vf) / R
          comp.status.voltage = 1.8; // Forward voltage
          comp.status.message = 'Operating normally (bright)';
        } else if (hasResistorInSeries && (anodeIsD13 || anodeIs5V) && cathodeIsGnd) {
          comp.status.active = false;
          comp.status.message = 'Circuit connected · Pin 13 is LOW (waiting for sketch pulse)';
        } else {
          comp.status.message = 'Circuit incomplete';
        }
      }

      if (comp.type === 'button') {
        // Button connected between pin and GND, or pin and 5V
        const net1 = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const net3 = comp.pinAnchors[2] ? find(this.getIntrinsicNet(comp.pinAnchors[2])) : null;

        if (comp.isPressed) {
          comp.status.active = true;
          comp.status.message = 'Button pressed (closed circuit)';
        } else {
          comp.status.active = false;
          comp.status.message = 'Button open';
        }
      }

      if (comp.type === 'potentiometer') {
        const pin1Net = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const wiperNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;
        const pin2Net = comp.pinAnchors[2] ? find(this.getIntrinsicNet(comp.pinAnchors[2])) : null;

        const isPowered = (pin1Net === vcc5Root && pin2Net === gndRoot) || (pin1Net === gndRoot && pin2Net === vcc5Root);
        const wiperToA0 = wiperNet === find('uno_a0');

        if (isPowered && wiperToA0) {
          const ratio = comp.value !== undefined ? comp.value : 0.5;
          const a0Voltage = ratio * 5.0;
          this.unoState.pins.A0.voltage = a0Voltage;
          this.unoState.pins.A0.value = Math.round(ratio * 1023);
          comp.status.active = true;
          comp.status.voltage = a0Voltage;
          comp.status.message = `Knob set to ${Math.round(ratio * 100)}% (${Math.round(ratio * 1023)} on A0)`;
        }
      }

      if (comp.type === 'buzzer') {
        const posNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const negNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;

        const gndConnected = negNet === gndRoot;
        // Check which digital pin drives positive
        for (let p = 0; p <= 13; p++) {
          const pNet = find(`uno_d${p}`);
          if (posNet === pNet && gndConnected) {
            const pinVal = this.unoState.pins[p];
            if (pinVal && (pinVal.state === 'HIGH' || pinVal.state === 1 || pinVal.frequency)) {
              comp.status.active = true;
              comp.status.frequency = pinVal.frequency || 440;
              comp.status.message = `Playing tone at ${comp.status.frequency} Hz on Pin ${p}`;
            }
          }
        }
      }
    }
  }

  /**
   * Diagnostic summary of circuit connectivity against lesson goals
   */
  checkLessonRequirements(lessonId) {
    const { find } = this.buildElectricalNets();
    const gndRoot = find('uno_gnd');
    const d13Root = find('uno_d13');

    if (lessonId === 1 || lessonId === '02') {
      // Lesson 2: Blink an LED
      // 1. LED placed on breadboard
      const led = this.components.find(c => c.type === 'led');
      const hasLed = !!(led && led.pinAnchors[0] && led.pinAnchors[1]);

      // 2. Resistor placed in series
      const resistor = this.components.find(c => c.type === 'resistor');
      let hasResistorInSeries = false;

      if (hasLed && resistor && resistor.pinAnchors[0] && resistor.pinAnchors[1]) {
        const ledAnode = find(this.getIntrinsicNet(led.pinAnchors[0]));
        const ledCathode = find(this.getIntrinsicNet(led.pinAnchors[1]));
        const r1 = find(this.getIntrinsicNet(resistor.pinAnchors[0]));
        const r2 = find(this.getIntrinsicNet(resistor.pinAnchors[1]));

        if (r1 === ledAnode || r2 === ledAnode || r1 === ledCathode || r2 === ledCathode) {
          hasResistorInSeries = true;
        }
      }

      // 3. Complete circuit path from D13 to GND
      let hasFullCircuit = false;
      if (hasLed && hasResistorInSeries) {
        const ledAnode = find(this.getIntrinsicNet(led.pinAnchors[0]));
        const ledCathode = find(this.getIntrinsicNet(led.pinAnchors[1]));
        const r1 = find(this.getIntrinsicNet(resistor.pinAnchors[0]));
        const r2 = find(this.getIntrinsicNet(resistor.pinAnchors[1]));

        // Check if path reaches D13 at one end and GND at the other
        const touchesD13 = (ledAnode === d13Root) || (r1 === d13Root) || (r2 === d13Root);
        const touchesGnd = (ledCathode === gndRoot) || (r1 === gndRoot) || (r2 === gndRoot);

        hasFullCircuit = touchesD13 && touchesGnd;
      }

      return [
        { label: 'LED placed on the breadboard', ok: hasLed },
        { label: '220Ω resistor in series with LED', ok: hasResistorInSeries },
        { label: 'Complete path: D13 → Resistor → LED → GND', ok: hasFullCircuit }
      ];
    }

    if (lessonId === 2 || lessonId === '03') {
      // Button lesson
      const button = this.components.find(c => c.type === 'button');
      const hasButton = !!(button && button.pinAnchors.length >= 2);
      const touchesD2 = this.wires.some(w => this.getIntrinsicNet(w.from) === find('uno_d2') || this.getIntrinsicNet(w.to) === find('uno_d2'));
      const touchesGnd = this.wires.some(w => this.getIntrinsicNet(w.from) === gndRoot || this.getIntrinsicNet(w.to) === gndRoot);

      return [
        { label: 'Pushbutton placed across breadboard groove', ok: hasButton },
        { label: 'Connected to digital Pin 2', ok: touchesD2 },
        { label: 'Connected to Arduino GND', ok: touchesGnd }
      ];
    }

    if (lessonId === 3 || lessonId === '04') {
      // Knob (Potentiometer) lesson
      const pot = this.components.find(c => c.type === 'potentiometer');
      const hasPot = !!(pot && pot.pinAnchors.length === 3);
      const touchesA0 = this.wires.some(w => this.getIntrinsicNet(w.from) === find('uno_a0') || this.getIntrinsicNet(w.to) === find('uno_a0'));
      const touches5V = this.wires.some(w => this.getIntrinsicNet(w.from) === find('uno_5v') || this.getIntrinsicNet(w.to) === find('uno_5v'));

      return [
        { label: 'Potentiometer placed on breadboard', ok: hasPot },
        { label: 'Outer pins connected to 5V and GND', ok: touches5V },
        { label: 'Center wiper pin connected to A0', ok: touchesA0 }
      ];
    }

    // Default checklist
    return [
      { label: 'Components placed on board', ok: this.components.length > 0 },
      { label: 'Wires connected between Uno & breadboard', ok: this.wires.length >= 2 },
      { label: 'Circuit loop closed', ok: this.wires.length >= 2 }
    ];
  }
}
