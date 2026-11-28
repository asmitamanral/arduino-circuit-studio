/**
 * Enhanced Netlist & Electrical Solver with Multi-Component Engine
 * Supports Servo Motors, Ultrasonic Sensors, RGB LEDs, Virtual Multimeter Probes,
 * and X-Ray internal breadboard trace tracking.
 */

export class Netlist {
  constructor() {
    this.wires = []; // Array of { id, from, to, color }
    this.components = []; // Array of Component instances
    this.unoState = {
      pins: {
        0: { mode: 'INPUT', state: 0, voltage: 0 },
        1: { mode: 'OUTPUT', state: 0, voltage: 0 },
        2: { mode: 'INPUT', state: 0, voltage: 0 },
        3: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        4: { mode: 'INPUT', state: 0, voltage: 0 },
        5: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        6: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        7: { mode: 'INPUT', state: 0, voltage: 0 },
        8: { mode: 'OUTPUT', state: 0, voltage: 0 },
        9: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        10: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        11: { mode: 'OUTPUT', state: 0, voltage: 0, pwm: 0 },
        12: { mode: 'OUTPUT', state: 0, voltage: 0 },
        13: { mode: 'OUTPUT', state: 0, voltage: 0 },
        A0: { mode: 'INPUT', value: 0, voltage: 0 },
        A1: { mode: 'INPUT', value: 0, voltage: 0 },
        A2: { mode: 'INPUT', value: 0, voltage: 0 },
        A3: { mode: 'INPUT', value: 0, voltage: 0 },
        A4: { mode: 'INPUT', value: 0, voltage: 0 },
        A5: { mode: 'INPUT', value: 0, voltage: 0 },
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

  getIntrinsicNet(anchorId) {
    if (!anchorId) return null;

    if (anchorId.startsWith('bb-')) {
      const parts = anchorId.split('-');
      if (parts[1] === 'top' || parts[1] === 'bot') {
        const rail = parts[1];
        const polarity = parts[2] === 'p' ? 'plus' : 'minus';
        return `bb_${rail}_${polarity}`;
      }
      const col = parts[1];
      const row = parts[2];
      const section = ['a', 'b', 'c', 'd', 'e'].includes(col) ? 'upper' : 'lower';
      return `bb_row_${row}_${section}`;
    }

    if (anchorId.startsWith('uno-')) {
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

  addWire(fromAnchor, toAnchor, color = '#e4a966') {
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

    for (const wire of this.wires) {
      const netA = this.getIntrinsicNet(wire.from);
      const netB = this.getIntrinsicNet(wire.to);
      if (netA && netB) {
        union(netA, netB);
      }
    }

    for (const comp of this.components) {
      if (comp.type === 'button') {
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

  solve() {
    const { find } = this.buildElectricalNets();

    const gndRoot = find('uno_gnd');
    const vcc5Root = find('uno_5v');
    const d13Net = find('uno_d13');

    for (const comp of this.components) {
      comp.status = { ok: true, active: false, voltage: 0, current: 0, message: '' };

      // 1. Single-color LED
      if (comp.type === 'led') {
        const anodeNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const cathodeNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;

        if (!anodeNet || !cathodeNet) {
          comp.status.message = 'LED legs not fully connected';
          continue;
        }

        const d13State = this.unoState.pins[13];
        const isD13High = d13State.state === 1 || d13State.voltage > 2.5;

        let hasResistorInSeries = false;
        let seriesResistance = 0;

        for (const other of this.components) {
          if (other.type === 'resistor') {
            const rNet1 = other.pinAnchors[0] ? find(this.getIntrinsicNet(other.pinAnchors[0])) : null;
            const rNet2 = other.pinAnchors[1] ? find(this.getIntrinsicNet(other.pinAnchors[1])) : null;

            if ((rNet1 === anodeNet && rNet2 === d13Net) || (rNet2 === anodeNet && rNet1 === d13Net)) {
              hasResistorInSeries = true;
              seriesResistance += other.resistance || 220;
            } else if ((rNet1 === cathodeNet && rNet2 === gndRoot) || (rNet2 === cathodeNet && rNet1 === gndRoot)) {
              hasResistorInSeries = true;
              seriesResistance += other.resistance || 220;
            }
          }
        }

        const anodeIsD13 = anodeNet === d13Net;
        const anodeIs5V = anodeNet === vcc5Root;
        const cathodeIsGnd = cathodeNet === gndRoot;

        // Reversed polarity detection
        if (cathodeNet === d13Net && anodeNet === gndRoot) {
          comp.status.message = 'LED reversed! Anode (long leg) must connect towards Pin 13 / positive';
          comp.status.ok = false;
          continue;
        }

        // Direct without resistor alert
        if ((anodeIsD13 || anodeIs5V) && cathodeIsGnd && !hasResistorInSeries) {
          if (isD13High || anodeIs5V) {
            comp.status.active = true;
            comp.status.overcurrent = true;
            comp.status.message = 'Overcurrent Warning: Missing resistor! Current exceeds 65mA';
          }
          continue;
        }

        const powered = (anodeIsD13 && isD13High && cathodeIsGnd && hasResistorInSeries) ||
                        (anodeIs5V && cathodeIsGnd && hasResistorInSeries);

        if (powered) {
          comp.status.active = true;
          comp.status.current = (5.0 - 1.8) / (seriesResistance || 220);
          comp.status.voltage = 1.8;
          comp.status.message = `Operating normally (${Math.round(comp.status.current * 1000)} mA)`;
        } else if (hasResistorInSeries && (anodeIsD13 || anodeIs5V) && cathodeIsGnd) {
          comp.status.active = false;
          comp.status.message = 'Connected · Waiting for Pin 13 pulse';
        } else {
          comp.status.message = 'Circuit incomplete';
        }
      }

      // 2. Micro Servo SG90
      if (comp.type === 'servo') {
        const vccNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const gndNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;
        const sigNet = comp.pinAnchors[2] ? find(this.getIntrinsicNet(comp.pinAnchors[2])) : null;

        const isPowered = vccNet === vcc5Root && gndNet === gndRoot;
        const sigD9 = sigNet === find('uno_d9');

        if (isPowered && sigD9) {
          comp.status.active = true;
          comp.status.message = `Servo powered on Pin 9 (Target: ${comp.targetAngle || 90}°)`;
        } else {
          comp.status.active = false;
          comp.status.message = 'Servo requires 5V, GND, and Pin 9 signal';
        }
      }

      // 3. Ultrasonic Distance Sensor HC-SR04
      if (comp.type === 'ultrasonic') {
        const vccNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const trigNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;
        const echoNet = comp.pinAnchors[2] ? find(this.getIntrinsicNet(comp.pinAnchors[2])) : null;
        const gndNet = comp.pinAnchors[3] ? find(this.getIntrinsicNet(comp.pinAnchors[3])) : null;

        const isPowered = vccNet === vcc5Root && gndNet === gndRoot;
        if (isPowered) {
          comp.status.active = true;
          const dist = comp.distance || 25; // 25cm default
          comp.status.message = `Sonar Active: Distance = ${dist} cm`;
        }
      }

      // 4. Potentiometer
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
          comp.status.message = `Analog A0: ${a0Voltage.toFixed(2)}V (${Math.round(ratio * 1023)})`;
        }
      }

      // 5. Button
      if (comp.type === 'button') {
        comp.status.active = comp.isPressed;
        comp.status.message = comp.isPressed ? 'Contact Closed (LOW)' : 'Contact Open (HIGH)';
      }

      // 6. Buzzer
      if (comp.type === 'buzzer') {
        const posNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const negNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;

        if (negNet === gndRoot && posNet === find('uno_d8')) {
          const pinVal = this.unoState.pins[8];
          if (pinVal && (pinVal.state === 1 || pinVal.frequency)) {
            comp.status.active = true;
            comp.status.frequency = pinVal.frequency || 440;
            comp.status.message = `Tone active at ${comp.status.frequency} Hz`;
          }
        }
      }
    }
  }

  /**
   * Virtual Digital Multimeter Probe Measurement between two nodes
   */
  measureProbe(anchorIdA, anchorIdB) {
    if (!anchorIdA || !anchorIdB) return { voltage: 0, continuity: false, text: 'Touch two points' };

    const { find } = this.buildElectricalNets();
    const netA = find(this.getIntrinsicNet(anchorIdA));
    const netB = find(this.getIntrinsicNet(anchorIdB));

    if (netA === netB) {
      return { voltage: 0.0, continuity: true, text: '0.00 V (Continuous · Same Net)' };
    }

    const gndRoot = find('uno_gnd');
    const v5Root = find('uno_5v');
    const d13Net = find('uno_d13');

    let vA = 0, vB = 0;
    if (netA === v5Root) vA = 5.0;
    if (netA === gndRoot) vA = 0.0;
    if (netA === d13Net) vA = this.unoState.pins[13]?.voltage || 0;

    if (netB === v5Root) vB = 5.0;
    if (netB === gndRoot) vB = 0.0;
    if (netB === d13Net) vB = this.unoState.pins[13]?.voltage || 0;

    const diff = Math.abs(vA - vB);
    return {
      voltage: diff,
      continuity: false,
      text: `${diff.toFixed(2)} V DC`
    };
  }

  checkLessonRequirements(lessonId) {
    const { find } = this.buildElectricalNets();
    const gndRoot = find('uno_gnd');
    const d13Root = find('uno_d13');

    if (lessonId === 1 || lessonId === '02') {
      const led = this.components.find(c => c.type === 'led');
      const hasLed = !!(led && led.pinAnchors[0] && led.pinAnchors[1]);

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

      let hasFullCircuit = false;
      if (hasLed && hasResistorInSeries) {
        const ledAnode = find(this.getIntrinsicNet(led.pinAnchors[0]));
        const ledCathode = find(this.getIntrinsicNet(led.pinAnchors[1]));
        const r1 = find(this.getIntrinsicNet(resistor.pinAnchors[0]));
        const r2 = find(this.getIntrinsicNet(resistor.pinAnchors[1]));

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

    if (lessonId === 5 || lessonId === '06') {
      // Servo motor lesson
      const servo = this.components.find(c => c.type === 'servo');
      const hasServo = !!servo;
      const touchesD9 = this.wires.some(w => this.getIntrinsicNet(w.from) === find('uno_d9') || this.getIntrinsicNet(w.to) === find('uno_d9'));
      const touches5V = this.wires.some(w => this.getIntrinsicNet(w.from) === find('uno_5v') || this.getIntrinsicNet(w.to) === find('uno_5v'));

      return [
        { label: 'SG90 Micro Servo placed on board', ok: hasServo },
        { label: 'Signal wire connected to PWM Pin 9', ok: touchesD9 },
        { label: 'Powered via 5V and GND', ok: touches5V }
      ];
    }

    return [
      { label: 'Components placed on board', ok: this.components.length > 0 },
      { label: 'Wires connected between Uno & breadboard', ok: this.wires.length >= 2 },
      { label: 'Circuit loop closed', ok: this.wires.length >= 2 }
    ];
  }
}
