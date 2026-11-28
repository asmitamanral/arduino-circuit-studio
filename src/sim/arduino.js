/**
 * Enhanced Virtual Arduino Execution Engine
 * Supports clock speed multipliers (0.25x to 4x), potentiometer analogRead timing,
 * pushbutton digitalRead input, multi-note tone() playback, and servo motor sweeps.
 */

export class ArduinoEngine {
  constructor(netlist, audioManager = null) {
    this.netlist = netlist;
    this.audio = audioManager;
    this.isRunning = false;
    this.timer = null;
    this.speedMultiplier = 1.0;
    this.serialOutput = [];
    this.onSerialMessage = null;
    this.onPinChange = null;
    this.onOscilloscopeSample = null;
    this.onToneChange = null;
    this.onServoAngle = null;
    this.customSketch = null;
    this.servoAngle = 0;
    this.servoDirection = 1;
    this.toneIndex = 0;
  }

  setSketch(code) {
    this.customSketch = code;
  }

  setSpeed(multiplier) {
    this.speedMultiplier = Math.max(0.2, Math.min(5.0, multiplier));
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.toneIndex = 0;
    this.executeLoop();
  }

  stop() {
    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    for (let i = 0; i <= 13; i++) {
      this.digitalWrite(i, 0);
    }
    if (this.audio) {
      this.audio.stopBuzzer();
    }
    if (this.onToneChange) {
      this.onToneChange(0);
    }
    this.netlist.solve();
    this.netlist.notify();
  }

  digitalWrite(pin, state) {
    const val = (state === 1 || state === 'HIGH' || state === true) ? 1 : 0;
    const pinObj = this.netlist.unoState.pins[pin];
    if (pinObj) {
      pinObj.state = val;
      pinObj.voltage = val ? 5.0 : 0.0;
    }
    this.netlist.solve();
    this.netlist.notify();
    if (this.onPinChange) this.onPinChange(pin, val);
    if (this.onOscilloscopeSample) this.onOscilloscopeSample(pin, pinObj ? pinObj.voltage : 0);
  }

  digitalRead(pin) {
    const pinObj = this.netlist.unoState.pins[pin];
    return pinObj ? (pinObj.voltage > 2.5 ? 1 : 0) : 0;
  }

  analogRead(pin) {
    const pinKey = typeof pin === 'number' ? `A${pin}` : pin;
    const pinObj = this.netlist.unoState.pins[pinKey];
    return pinObj ? (pinObj.value || 0) : 0;
  }

  printSerial(msg) {
    this.serialOutput.push(msg);
    if (this.serialOutput.length > 50) this.serialOutput.shift();
    if (this.onSerialMessage) this.onSerialMessage(msg);
  }

  executeLoop() {
    if (!this.isRunning) return;

    let delayMs = 550;
    let targetPin = 13;
    let isBuzzer = false;
    let isServo = false;
    let usesButton = false;
    let usesPot = false;
    let parsedTones = [440, 523, 659];

    if (this.customSketch) {
      const delayMatch = this.customSketch.match(/delay\s*\(\s*(\d+)\s*\)/);
      if (delayMatch) {
        delayMs = Math.max(60, parseInt(delayMatch[1], 10));
      }
      const pinMatch = this.customSketch.match(/LED_PIN\s*=\s*(\d+)/);
      if (pinMatch) {
        targetPin = parseInt(pinMatch[1], 10);
      }
      if (this.customSketch.includes('tone(')) {
        isBuzzer = true;
        const toneMatches = [...this.customSketch.matchAll(/tone\s*\([^,]+,\s*(\d+)\s*\)/g)];
        if (toneMatches.length > 0) {
          parsedTones = toneMatches.map(m => parseInt(m[1], 10));
        }
      }
      if (this.customSketch.includes('Servo') || this.customSketch.includes('myservo.write')) {
        isServo = true;
      }
      if (this.customSketch.includes('digitalRead(')) {
        usesButton = true;
      }
      if (this.customSketch.includes('analogRead(')) {
        usesPot = true;
      }
    }

    // 1. Button input interactive loop (Lesson 3)
    if (usesButton) {
      const btnComp = this.netlist.components.find(c => c.type === 'button');
      const pressed = !!(btnComp && btnComp.isPressed);
      this.digitalWrite(targetPin, pressed ? 1 : 0);
      this.digitalWrite(2, pressed ? 0 : 1);
      if (pressed) {
        this.printSerial(`[${new Date().toLocaleTimeString()}] Pin 2 -> LOW (Button Pressed) · LED ON`);
      }
      const pollDelay = 90 / this.speedMultiplier;
      this.timer = setTimeout(() => this.executeLoop(), pollDelay);
      return;
    }

    // 2. Potentiometer analogRead tempo (Lesson 4)
    if (usesPot) {
      const potComp = this.netlist.components.find(c => c.type === 'potentiometer');
      const ratio = potComp && potComp.value !== undefined ? potComp.value : 0.5;
      delayMs = Math.round(70 + ratio * 730);
    }

    // 3. Servo sweep loop (Lesson 6)
    if (isServo) {
      this.servoAngle += this.servoDirection * 30;
      if (this.servoAngle >= 180) { this.servoAngle = 180; this.servoDirection = -1; }
      if (this.servoAngle <= 0) { this.servoAngle = 0; this.servoDirection = 1; }

      const servoComp = this.netlist.components.find(c => c.type === 'servo');
      if (servoComp) {
        servoComp.targetAngle = this.servoAngle;
        if (servoComp.meshObj && servoComp.meshObj.setAngle) {
          servoComp.meshObj.setAngle(this.servoAngle);
        }
      }
      if (this.onServoAngle) this.onServoAngle(this.servoAngle);
      this.digitalWrite(9, 1);
      this.printSerial(`[${new Date().toLocaleTimeString()}] Servo Pin 9 -> ${this.servoAngle}°`);

      const adjustedDelay = Math.max(180, delayMs * 0.6) / this.speedMultiplier;
      this.timer = setTimeout(() => this.executeLoop(), adjustedDelay);
      return;
    }

    // 4. Buzzer melody loop (Lesson 5)
    if (isBuzzer) {
      const cyclePos = this.toneIndex % (parsedTones.length + 1);
      if (cyclePos < parsedTones.length) {
        const freq = parsedTones[cyclePos];
        this.digitalWrite(8, 1);
        if (this.netlist.unoState.pins[8]) {
          this.netlist.unoState.pins[8].frequency = freq;
        }
        if (this.audio) {
          this.audio.playBuzzer(freq, Math.min(0.45, (delayMs / 1000) / this.speedMultiplier));
        }
        if (this.onToneChange) this.onToneChange(freq);
        this.printSerial(`[${new Date().toLocaleTimeString()}] tone(8, ${freq} Hz)`);
      } else {
        this.digitalWrite(8, 0);
        if (this.audio) this.audio.stopBuzzer();
        if (this.onToneChange) this.onToneChange(0);
        this.printSerial(`[${new Date().toLocaleTimeString()}] noTone(8)`);
      }
      this.toneIndex++;
      const adjustedDelay = delayMs / this.speedMultiplier;
      this.timer = setTimeout(() => this.executeLoop(), adjustedDelay);
      return;
    }

    // 5. Standard Blink toggle (Lesson 1, 2, 4)
    const currentState = this.netlist.unoState.pins[targetPin]?.state || 0;
    const nextState = currentState ? 0 : 1;

    this.digitalWrite(targetPin, nextState);

    if (nextState) {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> HIGH (5V)${usesPot ? ` · ${delayMs} ms` : ''}`);
    } else {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> LOW (0V)`);
    }

    const adjustedDelay = delayMs / this.speedMultiplier;
    this.timer = setTimeout(() => {
      this.executeLoop();
    }, adjustedDelay);
  }
}
