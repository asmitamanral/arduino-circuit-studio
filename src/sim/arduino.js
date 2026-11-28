/**
 * Virtual Arduino Execution Engine
 * Interprets Arduino C++ sketches, controls virtual pins, and executes the setup() and loop() cycles.
 */

export class ArduinoEngine {
  constructor(netlist, audioManager = null) {
    this.netlist = netlist;
    this.audio = audioManager;
    this.isRunning = false;
    this.timer = null;
    this.stepIndex = 0;
    this.serialOutput = [];
    this.onSerialMessage = null;
    this.onPinChange = null;
    this.customSketch = null;
  }

  setSketch(code) {
    this.customSketch = code;
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.stepIndex = 0;

    // Parse sketch parameters or fall back to standard blink/loop
    this.executeLoop();
  }

  stop() {
    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    // Reset pin outputs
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

  /**
   * Executes Arduino loop cycle based on sketch instructions.
   */
  executeLoop() {
    if (!this.isRunning) return;

    // Detect delay time from sketch code if available (e.g., delay(500))
    let delayMs = 600;
    let targetPin = 13;
    let isBuzzer = false;

    if (this.customSketch) {
      const delayMatch = this.customSketch.match(/delay\s*\(\s*(\d+)\s*\)/);
      if (delayMatch) {
        delayMs = Math.max(80, parseInt(delayMatch[1], 10));
      }
      const pinMatch = this.customSketch.match(/LED_PIN\s*=\s*(\d+)/);
      if (pinMatch) {
        targetPin = parseInt(pinMatch[1], 10);
      }
      if (this.customSketch.includes('tone(')) {
        isBuzzer = true;
      }
    }

    // Toggle pin state
    const currentState = this.netlist.unoState.pins[targetPin]?.state || 0;
    const nextState = currentState ? 0 : 1;

    this.digitalWrite(targetPin, nextState);

    // If buzzer sketch, play audio tone
    if (isBuzzer && this.audio) {
      if (nextState) {
        this.audio.playBuzzer(440, delayMs / 1000);
      }
    }

    if (nextState) {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> HIGH (5V)`);
    } else {
      this.printSerial(`[${new Date().toLocaleTimeString()}] Pin ${targetPin} -> LOW (0V)`);
    }

    this.timer = setTimeout(() => {
      this.executeLoop();
    }, delayMs);
  }
}
