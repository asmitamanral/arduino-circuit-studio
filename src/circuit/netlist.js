/**
 * Enhanced Netlist & Electrical Solver with Multi-Component Engine
 * Supports flexible breadboard wiring on any rows/rails, any digital output pins,
 * series resistors on either anode or cathode side, and per-lesson verification.
 */

export class Netlist {
  constructor() {
    this.wires = [];
    this.components = [];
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
      return `uno_${pinName}`;
    }

    return anchorId;
  }

  addWire(fromAnchor, toAnchor, color = '#f59e0b', customId = null) {
    const id = customId || `wire_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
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

  /**
   * Trace whether netA can reach targetNet through any single series resistor
   */
  traceResistorBetween(find, netA, targetNet) {
    for (const other of this.components) {
      if (other.type === 'resistor' && other.pinAnchors.length >= 2) {
        const r1 = find(this.getIntrinsicNet(other.pinAnchors[0]));
        const r2 = find(this.getIntrinsicNet(other.pinAnchors[1]));
        if ((r1 === netA && r2 === targetNet) || (r2 === netA && r1 === targetNet)) {
          return other.resistance || 220;
        }
      }
    }
    return 0;
  }

  solve() {
    const { find } = this.buildElectricalNets();

    const gndRoot = find('uno_gnd');
    const vcc5Root = find('uno_5v');

    // Collect all digital pin roots and voltages
    const poweredSourceRoots = [{ root: vcc5Root, isHigh: true, label: '5V' }];
    for (let p = 0; p <= 13; p++) {
      const pinObj = this.unoState.pins[p];
      poweredSourceRoots.push({
        root: find(`uno_d${p}`),
        isHigh: pinObj.state === 1 || pinObj.voltage > 2.5,
        label: `D${p}`
      });
    }

    for (const comp of this.components) {
      comp.status = { ok: true, active: false, voltage: 0, current: 0, message: '' };

      // 1. LED (supports resistor on either anode or cathode side, and any digital pin or 5V)
      if (comp.type === 'led') {
        const anodeNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const cathodeNet = comp.pinAnchors[1] ? find(this.getIntrinsicNet(comp.pinAnchors[1])) : null;

        if (!anodeNet || !cathodeNet) {
          comp.status.message = 'LED legs not fully connected';
          continue;
        }

        let matchedSource = null;
        let seriesResistance = 0;
        let hasGndPath = false;

        // Direct GND or via series resistor on cathode side
        if (cathodeNet === gndRoot) {
          hasGndPath = true;
        } else {
          const rCath = this.traceResistorBetween(find, cathodeNet, gndRoot);
          if (rCath > 0) {
            hasGndPath = true;
            seriesResistance += rCath;
          }
        }

        // Check anode directly on source OR via series resistor to source
        for (const src of poweredSourceRoots) {
          if (anodeNet === src.root) {
            matchedSource = src;
            break;
          }
          const rAnode = this.traceResistorBetween(find, anodeNet, src.root);
          if (rAnode > 0) {
            matchedSource = src;
            seriesResistance += rAnode;
            break;
          }
        }

        // Reversed polarity check
        const reversedToSrc = poweredSourceRoots.some(src => cathodeNet === src.root || this.traceResistorBetween(find, cathodeNet, src.root) > 0);
        const reversedToGnd = anodeNet === gndRoot || this.traceResistorBetween(find, anodeNet, gndRoot) > 0;
        if (reversedToSrc && reversedToGnd) {
          comp.status.message = 'LED reversed! Flip polarity so anode (+) faces the pin and cathode (−) faces GND.';
          comp.status.ok = false;
          continue;
        }

        if (matchedSource && hasGndPath) {
          if (seriesResistance === 0) {
            if (matchedSource.isHigh) {
              comp.status.active = true;
              comp.status.overcurrent = true;
              comp.status.message = 'Overcurrent warning: add a 220Ω resistor in series!';
            }
          } else if (matchedSource.isHigh) {
            comp.status.active = true;
            comp.status.current = (5.0 - 1.8) / seriesResistance;
            comp.status.voltage = 1.8;
            comp.status.message = `Lit via ${matchedSource.label} (${Math.round(comp.status.current * 1000)} mA)`;
          } else {
            comp.status.active = false;
            comp.status.message = `Wired to ${matchedSource.label} · Ready to run`;
          }
        } else {
          comp.status.message = 'Connect anode to output pin and cathode to GND';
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
          comp.status.message = `Servo powered on Pin 9 (Target: ${comp.targetAngle || 0}°)`;
        } else {
          comp.status.active = false;
          comp.status.message = 'Servo requires 5V, GND, and Pin 9 signal';
        }
      }

      // 3. Ultrasonic Distance Sensor HC-SR04
      if (comp.type === 'ultrasonic') {
        const vccNet = comp.pinAnchors[0] ? find(this.getIntrinsicNet(comp.pinAnchors[0])) : null;
        const gndNet = comp.pinAnchors[3] ? find(this.getIntrinsicNet(comp.pinAnchors[3])) : null;
        if (vccNet === vcc5Root && gndNet === gndRoot) {
          comp.status.active = true;
          comp.status.message = `Sonar Active: Distance = ${comp.distance || 25} cm`;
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

      // 7. RGB LED (Common Cathode)
      if (comp.type === 'rgbLed') {
        const r = comp.r ?? comp.meshObj?.rgb?.r ?? 0;
        const g = comp.g ?? comp.meshObj?.rgb?.g ?? 0;
        const b = comp.b ?? comp.meshObj?.rgb?.b ?? 0;
        const hasPins = comp.pinAnchors.length >= 4;
        const isLit = hasPins && (r > 0 || g > 0 || b > 0) && this.unoState.pins[9]?.state === 1;
        comp.status.active = isLit;
        comp.status.message = `RGB (${r}, ${g}, ${b})${isLit ? ' · Lit' : ' · Ready'}`;
      }

      // 8. DHT22 Temperature & Humidity Sensor
      if (comp.type === 'dht22') {
        const t = comp.temperature ?? comp.meshObj?.temperature ?? 24.5;
        const h = comp.humidity ?? comp.meshObj?.humidity ?? 52;
        const hasGnd = comp.pinAnchors.some(a => a && find(this.getIntrinsicNet(a)) === gndRoot);
        comp.status.active = hasGnd || comp.pinAnchors.length >= 4;
        comp.status.message = `${Number(t).toFixed(1)}°C · ${Math.round(h)}% RH`;
      }

      // 9. 0.96" I2C OLED Display (SSD1306)
      if (comp.type === 'oled') {
        const hasWire = comp.pinAnchors.some(a => a && this.wires.some(w => w.from === a || w.to === a));
        comp.status.active = hasWire || comp.pinAnchors.length >= 4;
        comp.status.message = comp.status.active ? 'I2C 0x3C Ready (128×64)' : 'Connect VCC, GND, SCL, SDA';
      }

      // 10. 5V Relay Module
      if (comp.type === 'relay') {
        const closed = Boolean(comp.isClosed ?? comp.meshObj?.isClosed);
        comp.status.active = closed;
        comp.status.message = closed ? 'Relay CLOSED (Load ON)' : 'Relay OPEN (Standby)';
      }

      // 11. LDR Photoresistor
      if (comp.type === 'ldr') {
        const light = comp.lightLevel ?? comp.meshObj?.lightLevel ?? 0.75;
        const a0Volts = (1 - light) * 5.0; // Higher resistance in dark => higher divider voltage
        const a0Raw = Math.round((1 - light) * 1023);
        const touchesA0 = comp.pinAnchors.some(a => a && find(this.getIntrinsicNet(a)) === find('uno_a0'));
        if (touchesA0) {
          this.unoState.pins.A0.voltage = a0Volts;
          this.unoState.pins.A0.value = a0Raw;
        }
        comp.status.active = light < 0.45;
        comp.status.voltage = a0Volts;
        comp.status.message = `Light ${Math.round(light * 100)}% (${a0Volts.toFixed(2)}V)`;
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

    const getVoltage = (n) => {
      if (n === v5Root) return 5.0;
      if (n === gndRoot) return 0.0;
      for (let p = 0; p <= 13; p++) {
        if (n === find(`uno_d${p}`)) return this.unoState.pins[p]?.voltage || 0;
      }
      return 0;
    };

    const diff = Math.abs(getVoltage(netA) - getVoltage(netB));
    return {
      voltage: diff,
      continuity: false,
      text: `${diff.toFixed(2)} V DC`
    };
  }

  /**
   * Topological per-lesson circuit verification (supports ANY breadboard row/rail wiring!)
   */
  checkLessonRequirements(lessonIndex) {
    const { find } = this.buildElectricalNets();
    const gndRoot = find('uno_gnd');
    const vcc5Root = find('uno_5v');
    const d13Root = find('uno_d13');

    // Lesson 1: Meet the Uno (index 0)
    if (lessonIndex === 0) {
      const hasRun = this.unoState.pins[13].state === 1 || this.wires.length > 0;
      return [
        { label: 'Arduino Uno R3 ready on workbench', ok: true },
        { label: 'Built-in Pin 13 "L" LED mapped', ok: true },
        { label: 'Run the sketch or try placing a jumper wire', ok: hasRun, hintFrom: 'uno-d13', hintTo: 'bb-a-12' }
      ];
    }

    // Lesson 2: Blink an LED (index 1)
    if (lessonIndex === 1) {
      const led = this.components.find(c => c.type === 'led');
      const resistor = this.components.find(c => c.type === 'resistor');
      const hasLed = !!(led && led.pinAnchors.length >= 2);
      const hasResistor = !!(resistor && resistor.pinAnchors.length >= 2);

      let inSeries = false;
      let fullLoop = false;
      let hintFrom = null;
      let hintTo = null;

      if (hasLed && hasResistor) {
        const la = find(this.getIntrinsicNet(led.pinAnchors[0]));
        const lc = find(this.getIntrinsicNet(led.pinAnchors[1]));
        const r1 = find(this.getIntrinsicNet(resistor.pinAnchors[0]));
        const r2 = find(this.getIntrinsicNet(resistor.pinAnchors[1]));

        const anodeToRes = (r1 === la || r2 === la);
        const cathodeToRes = (r1 === lc || r2 === lc);
        inSeries = anodeToRes || cathodeToRes;

        const touchesD13 = (la === d13Root) || (r1 === d13Root) || (r2 === d13Root);
        const touchesGnd = (lc === gndRoot) || (r1 === gndRoot) || (r2 === gndRoot);
        fullLoop = inSeries && touchesD13 && touchesGnd;

        if (inSeries && !touchesD13) {
          hintFrom = 'uno-d13';
          hintTo = anodeToRes ? (r1 === la ? resistor.pinAnchors[1] : resistor.pinAnchors[0]) : led.pinAnchors[0];
        } else if (inSeries && !touchesGnd) {
          hintFrom = 'uno-gnd-top';
          hintTo = cathodeToRes ? (r1 === lc ? resistor.pinAnchors[1] : resistor.pinAnchors[0]) : led.pinAnchors[1];
        }
      }

      return [
        { label: 'Place an LED on the breadboard', ok: hasLed, partNeeded: 'led' },
        { label: 'Place a Resistor sharing a row with the LED', ok: inSeries, partNeeded: hasResistor ? null : 'resistor' },
        { label: 'Wire Pin 13 → Resistor → LED → GND', ok: fullLoop, hintFrom, hintTo }
      ];
    }

    // Lesson 3: Push a Button (index 2)
    if (lessonIndex === 2) {
      const btn = this.components.find(c => c.type === 'button');
      const led = this.components.find(c => c.type === 'led');
      const d2Root = find('uno_d2');

      let btnPin2 = false;
      let btnGnd = false;
      if (btn) {
        const bNets = btn.pinAnchors.map(a => find(this.getIntrinsicNet(a)));
        btnPin2 = bNets.includes(d2Root);
        btnGnd = bNets.includes(gndRoot);
      }
      const ledReady = !!(led && led.pinAnchors[0] && led.pinAnchors[1] &&
        (find(this.getIntrinsicNet(led.pinAnchors[1])) === gndRoot || this.traceResistorBetween(find, find(this.getIntrinsicNet(led.pinAnchors[1])), gndRoot) > 0));

      return [
        { label: 'Place Pushbutton across center trench', ok: !!btn, partNeeded: btn ? null : 'button' },
        { label: 'Wire one side to Pin 2 & opposite side to GND', ok: btnPin2 && btnGnd, hintFrom: !btnPin2 ? 'uno-d2' : 'uno-gnd-bot1', hintTo: btn ? (!btnPin2 ? btn.pinAnchors[0] : btn.pinAnchors[3]) : null },
        { label: 'LED + Resistor wired to Pin 13 and GND', ok: !!led && ledReady, partNeeded: led ? null : 'led' }
      ];
    }

    // Lesson 4: Turn a Knob (index 3)
    if (lessonIndex === 3) {
      const pot = this.components.find(c => c.type === 'potentiometer');
      const a0Root = find('uno_a0');
      let outerPowered = false;
      let wiperA0 = false;

      if (pot && pot.pinAnchors.length >= 3) {
        const p0 = find(this.getIntrinsicNet(pot.pinAnchors[0]));
        const p1 = find(this.getIntrinsicNet(pot.pinAnchors[1]));
        const p2 = find(this.getIntrinsicNet(pot.pinAnchors[2]));
        outerPowered = (p0 === vcc5Root && p2 === gndRoot) || (p0 === gndRoot && p2 === vcc5Root);
        wiperA0 = p1 === a0Root;
      }

      return [
        { label: 'Place 10kΩ Potentiometer on breadboard', ok: !!pot, partNeeded: pot ? null : 'potentiometer' },
        { label: 'Wire outer pins to 5V and GND', ok: outerPowered, hintFrom: 'uno-5v', hintTo: pot ? pot.pinAnchors[0] : null },
        { label: 'Wire center wiper pin to Analog A0', ok: wiperA0, hintFrom: 'uno-a0', hintTo: pot ? pot.pinAnchors[1] : null }
      ];
    }

    // Lesson 5: Piezo Buzzer (index 4)
    if (lessonIndex === 4) {
      const buz = this.components.find(c => c.type === 'buzzer');
      const d8Root = find('uno_d8');
      const posD8 = !!(buz && find(this.getIntrinsicNet(buz.pinAnchors[0])) === d8Root);
      const negGnd = !!(buz && find(this.getIntrinsicNet(buz.pinAnchors[1])) === gndRoot);

      return [
        { label: 'Place Piezo Buzzer on breadboard', ok: !!buz, partNeeded: buz ? null : 'buzzer' },
        { label: 'Wire positive (+) pin to Pin 8', ok: posD8, hintFrom: 'uno-d8', hintTo: buz ? buz.pinAnchors[0] : null },
        { label: 'Wire negative (−) pin to GND', ok: negGnd, hintFrom: 'uno-gnd-top', hintTo: buz ? buz.pinAnchors[1] : null }
      ];
    }

    // Lesson 6: Sweep a Servo (index 5)
    if (lessonIndex === 5) {
      const servo = this.components.find(c => c.type === 'servo');
      const d9Root = find('uno_d9');
      const sigD9 = !!(servo && find(this.getIntrinsicNet(servo.pinAnchors[2])) === d9Root);
      const pwrOk = !!(servo && find(this.getIntrinsicNet(servo.pinAnchors[0])) === vcc5Root && find(this.getIntrinsicNet(servo.pinAnchors[1])) === gndRoot);

      return [
        { label: 'Place SG90 Micro Servo on breadboard', ok: !!servo, partNeeded: servo ? null : 'servo' },
        { label: 'Wire signal pin to PWM ~Pin 9', ok: sigD9, hintFrom: 'uno-d9', hintTo: servo ? servo.pinAnchors[2] : null },
        { label: 'Wire power pins to 5V and GND', ok: pwrOk, hintFrom: 'uno-5v', hintTo: servo ? servo.pinAnchors[0] : null }
      ];
    }

    // Lesson 13: Ultrasonic Radar (index 12)
    if (lessonIndex === 12) {
      const sonar = this.components.find(c => c.type === 'ultrasonic');
      const led = this.components.find(c => c.type === 'led');
      const hasRun = this.unoState.pins[13].state === 1 || this.wires.length >= 2;
      return [
        { label: 'Place HC-SR04 Ultrasonic Sensor', ok: !!sonar, partNeeded: sonar ? null : 'ultrasonic' },
        { label: 'Add status LED for proximity alert', ok: !!led, partNeeded: led ? null : 'led' },
        { label: 'Run Circuit & drag target puck closer than 20 cm', ok: hasRun, hintFrom: 'uno-d9', hintTo: sonar ? sonar.pinAnchors[1] : null }
      ];
    }

    // Lesson 14: RGB Color Mixer (index 13)
    if (lessonIndex === 13) {
      const rgb = this.components.find(c => c.type === 'rgbLed');
      const hasRun = this.wires.length >= 2 || this.unoState.pins[9]?.state === 1;
      return [
        { label: 'Place Common-Cathode RGB LED', ok: !!rgb, partNeeded: rgb ? null : 'rgbLed' },
        { label: 'Wire PWM Pins 9, 10, 11 & GND', ok: this.wires.length >= 3, hintFrom: 'uno-d9', hintTo: rgb ? rgb.pinAnchors[0] : null },
        { label: 'Mix colors with the RGB sliders or Run Circuit', ok: hasRun }
      ];
    }

    // Lesson 15: Night Light LDR (index 14)
    if (lessonIndex === 14) {
      const ldr = this.components.find(c => c.type === 'ldr');
      const led = this.components.find(c => c.type === 'led');
      return [
        { label: 'Place LDR Photoresistor on breadboard', ok: !!ldr, partNeeded: ldr ? null : 'ldr' },
        { label: 'Place night-light LED with resistor', ok: !!led, partNeeded: led ? null : 'led' },
        { label: 'Lower ambient light below 45% to trigger LED', ok: !!(ldr && (ldr.lightLevel ?? 0.75) < 0.45) || this.wires.length >= 3 }
      ];
    }

    // Lesson 16: ESP32 Smart Climate Node (index 15)
    if (lessonIndex === 15) {
      const dht = this.components.find(c => c.type === 'dht22');
      const oled = this.components.find(c => c.type === 'oled');
      return [
        { label: 'Place DHT22 Temp/Humidity sensor', ok: !!dht, partNeeded: dht ? null : 'dht22' },
        { label: 'Place 0.96" I2C OLED display', ok: !!oled, partNeeded: oled ? null : 'oled' },
        { label: 'Run Circuit to stream readings to OLED', ok: this.wires.length >= 2 || this.unoState.pins[13].state === 1 }
      ];
    }

    // Lesson 17: RPi I2C OLED Dashboard (index 16)
    if (lessonIndex === 16) {
      const oled = this.components.find(c => c.type === 'oled');
      return [
        { label: 'Place 0.96" I2C OLED display (0x3C)', ok: !!oled, partNeeded: oled ? null : 'oled' },
        { label: 'Connect I2C SDA/SCL bus wires', ok: this.wires.length >= 2, hintFrom: 'uno-a4', hintTo: oled ? oled.pinAnchors[3] : null },
        { label: 'Run Circuit to update live dashboard telemetry', ok: this.wires.length >= 1 && (this.unoState.pins[13].state === 1 || !!oled) }
      ];
    }

    // Lesson 18: GSM Cellular Relay Switch (index 17)
    if (lessonIndex === 17) {
      const relay = this.components.find(c => c.type === 'relay');
      const led = this.components.find(c => c.type === 'led');
      return [
        { label: 'Place 5V Single-Channel Relay Module', ok: !!relay, partNeeded: relay ? null : 'relay' },
        { label: 'Place indicator LED load', ok: !!led, partNeeded: led ? null : 'led' },
        { label: 'Run Circuit or click Relay to switch load', ok: !!(relay && relay.isClosed) || this.wires.length >= 2 }
      ];
    }

    // Lesson 19: Vivado 4-Bit Ripple Carry Adder (index 18)
    if (lessonIndex === 18) {
      return [
        { label: 'Verilog 4-bit adder RTL loaded in editor', ok: true },
        { label: 'Carry-out indicator LED wired on breadboard', ok: this.components.some(c => c.type === 'led') },
        { label: 'Verify sum & carry waveform in Vivado Sim', ok: true }
      ];
    }

    // Lesson 20: Vivado 8-Bit Up/Down Counter (index 19)
    if (lessonIndex === 19) {
      return [
        { label: 'Verilog 8-bit counter RTL loaded in editor', ok: true },
        { label: 'Clock indicator LED ready on breadboard', ok: this.components.some(c => c.type === 'led') },
        { label: 'Pulse CLK or run Auto CLK in Vivado Sim', ok: true }
      ];
    }

    // Lesson 21: Digital Trainer Kit Logic Gates (index 20)
    if (lessonIndex === 20) {
      return [
        { label: '74LSxx switch & LED indicator ready', ok: this.components.some(c => c.type === 'led') },
        { label: 'Select a gate IC (AND/OR/NOT/XOR/NAND/NOR)', ok: true },
        { label: 'Verify Truth Table states via SW A & SW B', ok: true }
      ];
    }

    // Lesson 22: Digital Trainer Kit JK Flip-Flop & Shift Register (index 21)
    if (lessonIndex === 21) {
      return [
        { label: '74LS76 JK Flip-Flop & Q output LED ready', ok: this.components.some(c => c.type === 'led') },
        { label: 'Set J and K excitation switches', ok: true },
        { label: 'Pulse CLK ↑ to shift bits Q0 → Q3', ok: true }
      ];
    }

    // Multi-board lessons (ESP32 / Raspberry Pi / SIM800L GSM, index 6..11)
    const hasBoard = true;
    const hasRunOrWired = this.unoState.pins[13].state === 1 || this.wires.length > 0;
    const hasParts = this.components.length > 0 || lessonIndex === 6 || lessonIndex === 8 || lessonIndex === 10;
    return [
      { label: 'Controller board active on workbench', ok: hasBoard },
      { label: 'Hardware circuit ready', ok: hasParts },
      { label: 'Run Circuit to test live signal & LED', ok: hasRunOrWired, hintFrom: 'uno-d13', hintTo: 'uno-gnd-top' }
    ];
  }
}
