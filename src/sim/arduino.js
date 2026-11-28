/**
 * Enhanced Virtual Arduino Execution Engine
 * Supports clock speed multipliers (0.25x to 4x), oscilloscope sampling,
 * and servo motor angle interpolation.
 */

export class ArduinoEngine {
  constructor(netlist, audioManager = null) {
    this.netlist = netlist;
    this.audio = audioManager;
    this.isRunning = false;
    this.timer = null;
    this.speedMultiplier = 1.0; // 0.25x, 0.5x, 1.0x, 2.0x, 4.0x
    this.serialOutput = [];
    this.onSerialMessage = null;
    this.onPinChange = null;
    this.onOscilloscopeSample = null;
    this.customSketch = null;
    this.servoAngle = 0;
    this.servoDirection = 1;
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

    let delayMs = 600;
    let targetPin = 13;
    let isBuzzer = false;
    let isServo = false;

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
      }
      if (this.customSketch.includes('Servo') || this.customSketch.includes('myservo.write')) {
        isServo = true;
      }
    }

    // Toggle Pin state
    const currentState = this.netlist.unoState.pins[targetPin]?.state || 0;
    const nextState = currentState ? 0 : 1;

    this.digitalWrite(targetPin, nextState);

    // Servo sweep loop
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
      this.printSerial(`[${new Date().toLocaleTimeString()}] Servo Pin 9 -> ${this.servoAngle}°`);
    }

    if (isBuzzer && this.audio && nextState) {
      this.audio.playBuzzer(440, (delayMs / 1000) / this.speedMultiplier);
    }

    if (nextState) {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> HIGH (5V)`);
    } else {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> LOW (0V)`);
    }

    const adjustedDelay = delayMs / this.speedMultiplier;
    this.timer = setTimeout(() => {
      this.executeLoop();
    }, adjustedDelay);
  }
}
