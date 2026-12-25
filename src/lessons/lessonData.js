import imgUno from '../assets/images/lesson_meet_uno_1795851820723.jpg';
import imgBlink from '../assets/images/lesson_blink_led_1795851820937.jpg';
import imgButton from '../assets/images/lesson_push_button_1795851821406.jpg';
import imgPot from '../assets/images/lesson_turn_knob_1795851821258.jpg';
import imgBuzzer from '../assets/images/lesson_piezo_buzzer_1795851822018.jpg';
import imgServo from '../assets/images/lesson_sweep_servo_1795851822705.jpg';

/**
 * Lesson Curriculum and Project Definitions
 * Includes curated studio illustrations, interactive guide steps,
 * real-world maker ideas, and hardware setups.
 */

export const TRACKS = [
  {
    id: 'uno',
    name: 'Arduino Uno',
    shortName: 'Uno',
    tagline: 'Digital & analog I/O foundations',
    description: 'Master LEDs, resistors, buttons, knobs, buzzers, and servo motors on the classic ATmega328P board.',
    accent: '#0f8b8d',
    chip: 'ATmega328P · 5V',
    lang: 'C++ (.ino)',
    level: 'Beginner',
    count: 10
  },
  {
    id: 'esp32',
    name: 'ESP32 DevKit',
    shortName: 'ESP32',
    tagline: 'Wi-Fi, Bluetooth & smart IoT nodes',
    description: 'Step into connected electronics with dual-core 240 MHz processing, BLE, and onboard Wi-Fi.',
    accent: '#3b82f6',
    chip: 'ESP-WROOM-32 · 3.3V',
    lang: 'C++ / MicroPython',
    level: 'Intermediate',
    count: 10
  },
  {
    id: 'rpi',
    name: 'Raspberry Pi 4B',
    shortName: 'RPi',
    tagline: 'Linux SBC & 40-pin Python GPIO',
    description: 'Control real hardware using Python gpiozero, PWM actuators, and full-stack edge computing.',
    accent: '#16a34a',
    chip: 'BCM2711 · 40-pin',
    lang: 'Python (gpiozero)',
    level: 'Intermediate',
    count: 10
  },
  {
    id: 'gsm',
    name: 'SIM800L GSM',
    shortName: 'GSM',
    tagline: 'Cellular SMS, telemetry & AT commands',
    description: 'Send remote alerts and connect off-grid sensors over quad-band cellular networks with AT commands.',
    accent: '#dc2626',
    chip: 'SIM800L · Quad-Band',
    lang: 'AT Commands',
    level: 'Maker Pro',
    count: 10
  },
  {
    id: 'vivado',
    name: 'Vivado FPGA',
    shortName: 'Vivado',
    tagline: 'Verilog RTL design & waveform simulation',
    description: 'Design, simulate, and verify combinational and sequential FPGA circuits in Xilinx Vivado style with live behavioral waveforms.',
    accent: '#7c3aed',
    chip: 'Artix-7 · Verilog',
    lang: 'Verilog HDL',
    level: 'Intermediate',
    count: 2
  },
  {
    id: 'trainer',
    name: 'Digital Trainer Kit',
    shortName: 'Trainer Kit',
    tagline: '74xx TTL ICs, switches & LED banks',
    description: 'Hands-on digital electronics labs using classic 74LS logic gates, JK flip-flops, truth tables, and shift registers.',
    accent: '#d97706',
    chip: '74LSxx TTL · 5V',
    lang: 'Boolean / HDL',
    level: 'Beginner',
    count: 2
  }
];

export const LESSONS = [
  {
    id: 1,
    codeNumber: '01',
    title: 'Meet the Uno',
    category: 'Board tour',
    tag: 'Beginner',
    image: imgUno,
    imageAlt: 'Illustrated cozy oak workbench featuring an Arduino Uno, notebook, calipers, and coffee mug',
    realWorldIdea: 'The brain inside weather stations, automated plant waterers, and bedside clocks.',
    experimentPrompt: 'Change delay(500) to delay(120) in the sketch to create a rapid heartbeat flash on the built-in orange L LED.',
    steps: [
      'Orbit the 3D Arduino Uno and click the ATmega328P chip or pin headers to inspect them.',
      'Spot the Built-In LED label near digital Pin 13 — it blinks without extra wiring.',
      'Press Run Circuit to watch Pin 13 pulse on both the 3D board and the live oscilloscope.'
    ],
    description: 'Explore the core anatomy of your Arduino Uno R3: the ATmega328P microcontroller, power pins, USB interface, and built-in Pin 13 LED.',
    overview: 'Before wiring a breadboard, get familiar with the Uno board itself. It features 14 digital I/O pins, 6 analog input pins, and dedicated 5V/3.3V/GND power headers.',
    pinoutNotes: 'Pin 13 is directly connected to the onboard amber "L" LED. Pins labeled with a tilde (~) support PWM analog output.',
    specifications: [
      { key: 'Microcontroller', val: 'ATmega328P (8-bit AVR)' },
      { key: 'Operating Voltage', val: '5V DC' },
      { key: 'Digital I/O Pins', val: '14 (of which 6 provide PWM)' },
      { key: 'Analog Input Pins', val: '6 (A0 - A5, 10-bit ADC)' },
      { key: 'DC Current per I/O', val: '20 mA recommended (40 mA max)' },
      { key: 'Clock Speed', val: '16 MHz Crystal' }
    ],
    sketch: `// Lesson 1: Meet the Uno & Built-in Pin 13 LED
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,
    defaultWires: [],
    defaultComponents: [],
    recommendedBadges: [
      { id: 'b-uno-gnd', anchorId: 'uno-gnd-top', label: 'GND', align: 'left', yOffset: 0.12 },
      { id: 'b-uno-d13', anchorId: 'uno-d13', label: 'PIN 13', align: 'right', yOffset: 0.12 },
      { id: 'b-uno-led', anchorId: 'uno-led-l', label: 'BUILT-IN LED', align: 'right', yOffset: 0.05 }
    ],
    checks: [
      { id: 'chk-tour', label: 'Inspect the ATmega328P microcontroller' },
      { id: 'chk-pwr', label: 'Locate 5V and GND power pins' },
      { id: 'chk-run', label: 'Run the sketch to test built-in Pin 13 LED' }
    ]
  },
  {
    id: 2,
    codeNumber: '02',
    title: 'Blink an LED',
    category: 'Digital output',
    tag: 'Beginner',
    image: imgBlink,
    imageAlt: 'Illustrated glowing red LED and ceramic resistor plugged into a warm cream breadboard',
    realWorldIdea: 'Status indicators, cozy desk beacon lights, and Morse code signal flashers.',
    experimentPrompt: 'Switch the resistor from 220 Ω to 10 kΩ below and observe how Ohm’s Law lowers the current flowing into the LED.',
    steps: [
      'Pin 13 sends 5V along the amber jumper wire into breadboard row 12.',
      'Current passes safely through the 220 Ω resistor to limit milliamps before entering the LED.',
      'Return current exits the cathode leg via the charcoal jumper wire back to GND.'
    ],
    description: 'Your first circuit: an LED and a resistor on a breadboard, driven by pin 13. Switching the pin on and off with a pause in between makes it blink.',
    overview: 'A resistor limits current to protect your LED from burning out. Connect its long leg (anode) toward the output pin and the short leg (cathode) toward GND.',
    pinoutNotes: 'D13 supplies 5V when HIGH and 0V when LOW. The breadboard ties each 5-hole column together so current passes smoothly through components.',
    specifications: [
      { key: 'Forward Voltage (Vf)', val: '1.8V - 2.2V (Red LED)' },
      { key: 'Max Forward Current', val: '20 mA - 30 mA' },
      { key: 'Resistor Value', val: '220 Ω (Red-Red-Brown-Gold)' },
      { key: 'Operating Voltage', val: '5V from Pin 13' }
    ],
    sketch: `const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
    defaultComponents: [
      { type: 'button', id: 'btn_1', pinAnchors: ['bb-e-8', 'bb-e-10', 'bb-f-8', 'bb-f-10'] },
      { type: 'resistor', id: 'res_1', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] },
      { type: 'led', id: 'led_1', color: 0xef4444, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-gnd', anchorId: 'uno-gnd-top', label: 'GND', align: 'left', yOffset: 0.12 },
      { id: 'b-uno-led', anchorId: 'uno-led-l', label: 'BUILT-IN LED', align: 'right', yOffset: 0.22 },
      { id: 'b-d13', anchorId: 'uno-d13', label: 'PIN 13', align: 'right', yOffset: 0.04 },
      { id: 'b-led', anchorId: 'bb-e-17', label: 'LED', align: 'right', yOffset: 0.95 },
      { id: 'b-res', anchorId: 'bb-d-14', label: 'RESISTOR', align: 'left', yOffset: 0.35 }
    ],
    checks: [
      { id: 'c1', label: 'LED placed on the breadboard' },
      { id: 'c2', label: '220Ω resistor in series with LED' },
      { id: 'c3', label: 'Connected to Pin 13 and GND' }
    ]
  },
  {
    id: 3,
    codeNumber: '03',
    title: 'Push a Button',
    category: 'Digital input',
    tag: 'Intermediate',
    image: imgButton,
    imageAlt: 'Illustrated tactile red-cap pushbutton wired on a breadboard beside circuit sketch notes',
    realWorldIdea: 'Desk doorbell triggers, custom macro keypads, and interactive camera shutters.',
    experimentPrompt: 'Run the circuit, then hold down the Test Pushbutton pad in the card (or click the 3D red button) to close the circuit!',
    steps: [
      'Notice how the tactile button straddles the breadboard center trench so top and bottom pins stay isolated until pressed.',
      'Pin 2 enables INPUT_PULLUP, holding the wire gently at 5V (HIGH) while unpressed.',
      'Pressing the red cap bridges Pin 2 straight to GND (LOW), signaling the LED to light.'
    ],
    description: 'Use a momentary push button as a digital input to turn on the LED when pressed.',
    overview: 'The Arduino reads the digital state of pin 2 using INPUT_PULLUP. When the button is unpressed, pin 2 is pulled HIGH. Pressing it connects to GND, reading LOW.',
    pinoutNotes: 'The tactile switch straddles the center divider groove of the breadboard so opposite pins connect cleanly.',
    specifications: [
      { key: 'Switch Type', val: 'Tactile Momentary SPST' },
      { key: 'Input Mode', val: 'INPUT_PULLUP (Internal ~20kΩ)' },
      { key: 'Active State', val: 'LOW when pressed' }
    ],
    sketch: `const int BUTTON_PIN = 2;
const int LED_PIN = 13;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int buttonState = digitalRead(BUTTON_PIN);
  
  if (buttonState == LOW) {
    digitalWrite(LED_PIN, HIGH);
  } else {
    digitalWrite(LED_PIN, LOW);
  }
}`,
    defaultComponents: [
      { type: 'button', id: 'btn_1', pinAnchors: ['bb-e-22', 'bb-e-24', 'bb-f-22', 'bb-f-24'] },
      { type: 'led', id: 'led_1', color: 0xef4444, pinAnchors: ['bb-e-16', 'bb-e-18'] },
      { type: 'resistor', id: 'res_1', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' },
      { from: 'uno-d2', to: 'bb-b-22', color: '#3b82f6' },
      { from: 'bb-g-24', to: 'bb-bot-m-24', color: '#334155' },
      { from: 'uno-gnd-bot1', to: 'bb-bot-m-10', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-btn', anchorId: 'bb-e-22', label: 'PUSH BUTTON' },
      { id: 'b-d2', anchorId: 'uno-d2', label: 'PIN 2' }
    ],
    checks: [
      { id: 'c1', label: 'Pushbutton placed across breadboard groove' },
      { id: 'c2', label: 'Connected to digital Pin 2' },
      { id: 'c3', label: 'Connected to Arduino GND' }
    ]
  },
  {
    id: 4,
    codeNumber: '04',
    title: 'Turn a Knob',
    category: 'Analog input',
    tag: 'Intermediate',
    image: imgPot,
    imageAlt: 'Illustrated blue rotary potentiometer knob controlling an amber LED on a warm wood workbench',
    realWorldIdea: 'Warm reading-lamp dimmers, analog synth tone knobs, and coffee-grinder timers.',
    experimentPrompt: 'Turn the live Potentiometer Dial in the sidebar while running the simulation to speed up or slow down the LED blink rate!',
    steps: [
      'Red and charcoal wires feed 5V and GND across the outer legs of the 10 kΩ resistive track.',
      'The center wiper slides along the track, sending a smooth 0V–5V signal down the green wire to Pin A0.',
      'The 10-bit ADC converts that voltage into 0–1023 so the sketch maps dial position to blink tempo.'
    ],
    description: 'Read smooth analog voltage from a 10kΩ potentiometer on pin A0 to control LED blink speed in real time.',
    overview: 'The potentiometer acts as an adjustable voltage divider. Turning the knob changes the voltage from 0V to 5V, converted by the 10-bit ADC into numbers from 0 to 1023.',
    pinoutNotes: 'Terminal 1 connects to 5V, Terminal 3 to GND, and the center wiper pin connects to Analog In A0.',
    specifications: [
      { key: 'Resistance', val: '10k Ω Linear Taper' },
      { key: 'ADC Resolution', val: '10-bit (0 - 1023 steps)' },
      { key: 'Voltage Range', val: '0V to 5.0V DC' }
    ],
    sketch: `const int POT_PIN = A0;
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
}

void loop() {
  int sensorValue = analogRead(POT_PIN);
  int delayTime = map(sensorValue, 0, 1023, 50, 800);

  digitalWrite(LED_PIN, HIGH);
  delay(delayTime);
  digitalWrite(LED_PIN, LOW);
  delay(delayTime);
}`,
    defaultComponents: [
      { type: 'potentiometer', id: 'pot_1', pinAnchors: ['bb-i-20', 'bb-i-21', 'bb-i-22'] },
      { type: 'led', id: 'led_1', color: 0xef4444, pinAnchors: ['bb-e-16', 'bb-e-18'] },
      { type: 'resistor', id: 'res_1', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-bot-p-10', color: '#ef4444' },
      { from: 'uno-gnd-bot1', to: 'bb-bot-m-10', color: '#334155' },
      { from: 'bb-bot-p-20', to: 'bb-j-20', color: '#ef4444' },
      { from: 'bb-bot-m-22', to: 'bb-j-22', color: '#334155' },
      { from: 'bb-j-21', to: 'uno-a0', color: '#10b981' },
      { from: 'uno-d13', to: 'bb-a-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-pot', anchorId: 'bb-i-21', label: 'POTENTIOMETER' },
      { id: 'b-a0', anchorId: 'uno-a0', label: 'ANALOG A0' }
    ],
    checks: [
      { id: 'c1', label: 'Potentiometer placed on breadboard' },
      { id: 'c2', label: 'Outer pins connected to 5V and GND' },
      { id: 'c3', label: 'Center wiper pin connected to A0' }
    ]
  },
  {
    id: 5,
    codeNumber: '05',
    title: 'Piezo Buzzer',
    category: 'Tone & frequency',
    tag: 'Sound',
    image: imgBuzzer,
    imageAlt: 'Illustrated piezo buzzer emitting warm musical notes and sound ripples on a breadboard',
    realWorldIdea: 'Kitchen baking timers, retro chiptune synthesizers, and door chime melodies.',
    experimentPrompt: 'Make sure sound is unmuted in the header, then edit the Hz frequencies (440, 523, 659) to compose your own chime!',
    steps: [
      'Pin 8 drives a rapid 5V square wave into the positive piezo terminal along the violet jumper wire.',
      'Each electrical pulse flexes a tiny piezoelectric ceramic disc inside the housing, vibrating the air.',
      'Changing the frequency in tone() steps smoothly from A4 (440 Hz) to C5 (523 Hz) and E5 (659 Hz).'
    ],
    description: 'Generate sound frequencies and play simple tunes using the Arduino tone() command and a piezo buzzer.',
    overview: 'A piezo buzzer vibrates a tiny ceramic disc when driven by square wave pulses, producing audible frequencies corresponding to musical notes.',
    pinoutNotes: 'Connect the positive (+) pin of the buzzer to digital pin 8 and the negative pin to GND.',
    specifications: [
      { key: 'Sound Pressure', val: '≥ 85 dB' },
      { key: 'Resonant Frequency', val: '2.5 kHz ± 500 Hz' },
      { key: 'Drive Type', val: 'Square Wave via tone()' }
    ],
    sketch: `const int BUZZER_PIN = 8;

void setup() {
  // Buzzer ready on pin 8
}

void loop() {
  tone(BUZZER_PIN, 440); // 440 Hz (Note A4)
  delay(400);
  tone(BUZZER_PIN, 523); // 523 Hz (Note C5)
  delay(400);
  tone(BUZZER_PIN, 659); // 659 Hz (Note E5)
  delay(400);
  noTone(BUZZER_PIN);
  delay(800);
}`,
    defaultComponents: [
      { type: 'buzzer', id: 'buz_1', pinAnchors: ['bb-h-26', 'bb-h-28'] }
    ],
    defaultWires: [
      { from: 'uno-d8', to: 'bb-j-26', color: '#8b5cf6' },
      { from: 'uno-gnd-top', to: 'bb-j-28', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-buz', anchorId: 'bb-h-26', label: 'PIEZO BUZZER' },
      { id: 'b-d8', anchorId: 'uno-d8', label: 'PIN 8' }
    ],
    checks: [
      { id: 'c1', label: 'Piezo buzzer inserted into breadboard' },
      { id: 'c2', label: 'Positive (+) terminal wired to Pin 8' },
      { id: 'c3', label: 'Negative terminal wired to GND' }
    ]
  },
  {
    id: 6,
    codeNumber: '06',
    title: 'Sweep a Servo',
    category: 'Motors & Actuators',
    tag: 'Robotics',
    image: imgServo,
    imageAlt: 'Illustrated azure SG90 micro servo motor with sweeping horn arm over a drafting protractor',
    realWorldIdea: 'Robotic grippers, analog weather dials, pan-tilt camera mounts, and smart latches.',
    experimentPrompt: 'Run the sweep loop or click the preset angles on the Servo Angle Gauge to watch the 3D horn arm snap into position.',
    steps: [
      'Power rails supply steady 5V and GND to drive the servo’s internal DC motor and gearbox.',
      'PWM Pin ~9 sends timed control pulses every 20 ms to command an exact shaft angle.',
      'An internal potentiometer reads horn position so the motor stops cleanly at 0°, 90°, and 180°.'
    ],
    description: 'Control an SG90 micro servo motor to sweep its horn arm smoothly between 0° and 180° using PWM signals.',
    overview: 'Servos position their output shaft precisely based on the width of pulses sent every 20ms (PWM 1ms to 2ms corresponding to 0° to 180°).',
    pinoutNotes: 'Connect Brown/Black wire to GND, Red wire to 5V, and Orange wire to PWM digital pin 9.',
    specifications: [
      { key: 'Operating Angle', val: '0° to 180° sweep' },
      { key: 'Control Signal', val: 'PWM pulse on Pin 9' },
      { key: 'Torque', val: '1.8 kg-cm at 4.8V' }
    ],
    sketch: `#include <Servo.h>

Servo myservo;
int pos = 0;

void setup() {
  myservo.attach(9); // attaches the servo on pin 9
}

void loop() {
  myservo.write(0);   // rotate to 0 degrees
  delay(600);
  myservo.write(90);  // rotate to 90 degrees
  delay(600);
  myservo.write(180); // rotate to 180 degrees
  delay(600);
}`,
    defaultComponents: [
      { type: 'servo', id: 'servo_1', pinAnchors: ['bb-h-6', 'bb-h-7', 'bb-h-8'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-bot-p-5', color: '#ef4444' },
      { from: 'uno-gnd-bot1', to: 'bb-bot-m-5', color: '#334155' },
      { from: 'bb-bot-p-6', to: 'bb-j-6', color: '#ef4444' },
      { from: 'bb-bot-m-7', to: 'bb-j-7', color: '#334155' },
      { from: 'uno-d9', to: 'bb-j-8', color: '#f59e0b' }
    ],
    recommendedBadges: [
      { id: 'b-servo', anchorId: 'bb-h-6', label: 'SG90 SERVO' },
      { id: 'b-d9', anchorId: 'uno-d9', label: '~PIN 9 (PWM)' }
    ],
    checks: [
      { id: 'c1', label: 'SG90 Micro Servo placed on board' },
      { id: 'c2', label: 'Signal wire connected to PWM Pin 9' },
      { id: 'c3', label: 'Powered via 5V and GND' }
    ]
  },
  {
    id: 7,
    board: 'esp32',
    codeNumber: '01',
    title: 'Meet the ESP32',
    category: 'Wi-Fi & IoT',
    tag: 'ESP32',
    image: imgUno,
    imageAlt: 'ESP32 DevKit V1 dual-core Wi-Fi microcontroller on the Ardence workbench',
    realWorldIdea: 'Smart home switches, wireless weather stations, and Bluetooth beacons.',
    experimentPrompt: 'Switch to Pin Guide to inspect the 3.3V power rail and GPIO2 built-in blue LED.',
    steps: [
      'Explore the brushed ESP-WROOM-32 RF shield can and gold meander Wi-Fi antenna.',
      'Locate the EN (reset) and BOOT tactile buttons on the USB side.',
      'Run the sketch to flash the onboard blue GPIO2 status LED.'
    ],
    description: 'Meet the dual-core ESP32 DevKit V1 — a 240 MHz powerhouse with built-in Wi-Fi, Bluetooth LE, and 30 breadboard-ready pins.',
    overview: 'Unlike the 5V Arduino Uno, the ESP32 runs on 3.3V logic and includes built-in wireless radios, capacitive touch pins, and faster 12-bit ADCs.',
    pinoutNotes: 'Always verify sensor voltage compatibility: ESP32 GPIOs are 3.3V-only and not 5V tolerant.',
    specifications: [
      { key: 'SoC', val: 'ESP-WROOM-32 (Dual-core Xtensa LX6)' },
      { key: 'Clock Speed', val: 'Up to 240 MHz' },
      { key: 'Logic Voltage', val: '3.3V DC' },
      { key: 'Wireless', val: '802.11 b/g/n Wi-Fi + BLE 4.2' }
    ],
    sketch: `// Lesson 7: ESP32 Built-in Blue LED (GPIO 2)
const int LED_PIN = 2;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("ESP32 Ready - WiFi + BLE");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  delay(500);
  digitalWrite(LED_PIN, LOW);
  delay(500);
}`,
    defaultWires: [],
    defaultComponents: [],
    recommendedBadges: [
      { id: 'b-esp-led', anchorId: 'uno-led-l', label: 'IO2 LED', align: 'right', yOffset: 0.14 },
      { id: 'b-esp-gnd', anchorId: 'uno-gnd-top', label: 'GND', align: 'left', yOffset: 0.14 },
      { id: 'b-esp-3v3', anchorId: 'uno-5v', label: '3V3', align: 'right', yOffset: 0.14 }
    ],
    checks: [
      { id: 'c1', label: 'ESP32 DevKit active on workbench' },
      { id: 'c2', label: 'Identify 3.3V and GND pins' },
      { id: 'c3', label: 'Run Circuit to pulse blue GPIO2 LED' }
    ]
  },
  {
    id: 8,
    board: 'esp32',
    codeNumber: '02',
    title: 'ESP32 Beacon LED',
    category: 'IoT Output',
    tag: 'ESP32',
    image: imgBlink,
    imageAlt: 'External LED wired to ESP32 DevKit on a breadboard',
    realWorldIdea: 'Wi-Fi connection status beacons and connected desk alert lamps.',
    experimentPrompt: 'Try changing the LED color or resistor value to see how brightness adapts at 3.3V.',
    steps: [
      'Signal leaves GPIO13 on the ESP32 into the 220 Ω resistor on row 12.',
      'Current lights the breadboard LED before returning to GND.',
      'Press Run Circuit to watch both the blue onboard LED and red beacon blink.'
    ],
    description: 'Drive an external breadboard LED from an ESP32 digital GPIO pin — the first step toward building Wi-Fi-controlled lights.',
    overview: 'Combining ESP32 Wi-Fi with simple GPIO output lets you toggle physical desk lamps, alerts, or relays directly from your phone or browser.',
    pinoutNotes: 'GPIO13 drives the amber signal jumper; GPIO2 pulses in sync as a heartbeat indicator.',
    specifications: [
      { key: 'Output Pin', val: 'GPIO 13 (3.3V logic)' },
      { key: 'Current Limit', val: '220 Ω series resistor' },
      { key: 'Typical Current', val: '~6 mA (Red LED at 3.3V)' }
    ],
    sketch: `// Lesson 8: ESP32 External Beacon LED
const int BEACON_PIN = 13;

void setup() {
  pinMode(BEACON_PIN, OUTPUT);
}

void loop() {
  digitalWrite(BEACON_PIN, HIGH);
  delay(400);
  digitalWrite(BEACON_PIN, LOW);
  delay(400);
}`,
    defaultComponents: [
      { type: 'resistor', id: 'res_esp', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] },
      { type: 'led', id: 'led_esp', color: 0x3b82f6, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-esp-b1', anchorId: 'uno-d13', label: 'GPIO 13', align: 'right', yOffset: 0.14 },
      { id: 'b-esp-b2', anchorId: 'bb-e-17', label: 'BEACON LED', align: 'right', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: 'LED and resistor placed on breadboard' },
      { id: 'c2', label: 'Wired to GPIO13 and GND' },
      { id: 'c3', label: 'Run Circuit to pulse beacon' }
    ]
  },
  {
    id: 9,
    board: 'rpi',
    codeNumber: '01',
    title: 'Meet Raspberry Pi 4',
    category: 'Linux SBC',
    tag: 'Raspberry Pi',
    image: imgButton,
    imageAlt: 'Raspberry Pi 4B green PCB with 40-pin GPIO header on oak desk',
    realWorldIdea: 'Home servers, smart mirrors, robotics brains, and edge AI cameras.',
    experimentPrompt: 'Orbit to inspect the blue USB 3.0 port, Ethernet cage, dual micro-HDMI, and 40-pin gold GPIO header.',
    steps: [
      'Spot the Broadcom SoC heatspreader and LPDDR4 memory package.',
      'Locate the 40-pin gold GPIO header along the board edge.',
      'Press Run Circuit to simulate Python gpiozero pulsing the green ACT LED.'
    ],
    description: 'Explore the Raspberry Pi 4B single-board computer: quad-core ARM CPU, 40-pin GPIO header, Gigabit Ethernet, and dual 4K display ports.',
    overview: 'A Raspberry Pi runs a full Linux OS and lets you control electronics directly with Python scripts while running web servers or dashboards.',
    pinoutNotes: 'GPIO pins use 3.3V BCM numbering (e.g., GPIO17 is physical pin 11).',
    specifications: [
      { key: 'Processor', val: 'Broadcom BCM2711 Quad-Core ARM A72' },
      { key: 'GPIO Header', val: '40 pins (3.3V logic, I2C/SPI/UART/PWM)' },
      { key: 'Ports', val: 'USB-C, 2x micro-HDMI, 2x USB3, Ethernet' },
      { key: 'Language', val: 'Python 3 (gpiozero)' }
    ],
    sketch: `# Lesson 9: Raspberry Pi 4B — Python GPIO Blink
from gpiozero import LED
from time import sleep

led = LED(17)  # BCM GPIO 17 (Physical Pin 11)

while True:
    led.on()
    sleep(0.5)
    led.off()
    sleep(0.5)`,
    defaultWires: [],
    defaultComponents: [],
    recommendedBadges: [
      { id: 'b-rpi-act', anchorId: 'uno-led-l', label: 'ACT LED', align: 'right', yOffset: 0.14 },
      { id: 'b-rpi-g17', anchorId: 'uno-d13', label: 'GPIO 17', align: 'right', yOffset: 0.14 },
      { id: 'b-rpi-gnd', anchorId: 'uno-gnd-top', label: 'GND (6)', align: 'left', yOffset: 0.14 }
    ],
    checks: [
      { id: 'c1', label: 'Raspberry Pi 4B active on workbench' },
      { id: 'c2', label: 'Locate 40-pin GPIO header' },
      { id: 'c3', label: 'Run Circuit to test Python GPIO pulse' }
    ]
  },
  {
    id: 10,
    board: 'rpi',
    codeNumber: '02',
    title: 'Python GPIO LED',
    category: 'Python Control',
    tag: 'Raspberry Pi',
    image: imgPot,
    imageAlt: 'Green LED wired to Raspberry Pi GPIO 17 on a breadboard',
    realWorldIdea: 'Build status lamps, server health indicators, and automated smart alerts.',
    experimentPrompt: 'Switch to Pin Guide to trace BCM GPIO 17 → Resistor → Green LED → Ground.',
    steps: [
      'Physical Pin 11 (BCM GPIO 17) drives the green jumper wire to row 12.',
      'The 220 Ω resistor limits current for the 3.3V GPIO output.',
      'Return current flows back to GND (Pin 6) on the 40-pin header.'
    ],
    description: 'Wire a real LED to Raspberry Pi BCM GPIO 17 and toggle it cleanly from Python using the beginner-friendly gpiozero library.',
    overview: 'gpiozero abstracts low-level registers into clean readable Python so you can focus on building ideas quickly.',
    pinoutNotes: 'Never connect 5V directly to a Raspberry Pi GPIO input pin.',
    specifications: [
      { key: 'BCM Pin', val: 'GPIO 17 (Physical Pin 11)' },
      { key: 'Ground', val: 'Physical Pin 6 (GND)' },
      { key: 'Library', val: 'gpiozero' }
    ],
    sketch: `# Lesson 10: Raspberry Pi External LED
from gpiozero import LED
from time import sleep

status_led = LED(17)

while True:
    status_led.on()
    print("GPIO 17 HIGH")
    sleep(0.5)
    status_led.off()
    print("GPIO 17 LOW")
    sleep(0.5)`,
    defaultComponents: [
      { type: 'resistor', id: 'res_rpi', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] },
      { type: 'led', id: 'led_rpi', color: 0x10b981, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-rpi-p1', anchorId: 'uno-d13', label: 'GPIO 17', align: 'right', yOffset: 0.14 },
      { id: 'b-rpi-led', anchorId: 'bb-e-17', label: 'STATUS LED', align: 'right', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: 'Green LED & resistor placed' },
      { id: 'c2', label: 'Wired to GPIO 17 and GND' },
      { id: 'c3', label: 'Run Circuit to blink LED' }
    ]
  },
  {
    id: 11,
    board: 'gsm',
    codeNumber: '01',
    title: 'Meet SIM800L GSM',
    category: 'Cellular IoT',
    tag: 'GSM',
    image: imgBuzzer,
    imageAlt: 'Crimson SIM800L GSM cellular module with coiled brass antenna on workbench',
    realWorldIdea: 'Remote SMS alarm systems, GPS vehicle trackers, and farm telemetry.',
    experimentPrompt: 'Inspect the coiled brass helical antenna and large decoupling capacitor that handles 2A cellular bursts.',
    steps: [
      'Spot the brushed SIM800L RF module can and quad-band helical antenna.',
      'Check the NET status LED — it blinks every 1s searching, and every 3s once registered.',
      'Run Circuit to simulate cellular AT command handshake and NET LED pulses.'
    ],
    description: 'Discover the SIM800L GSM/GPRS cellular module: quad-band SMS, voice, and data connectivity controlled with simple AT text commands.',
    overview: 'Even where Wi-Fi cannot reach, GSM modules let your electronics send text messages and telemetry over standard mobile networks.',
    pinoutNotes: 'Supply a stable 3.7V–4.2V (2A peak) to VCC. Never feed 5V directly into SIM800L VCC.',
    specifications: [
      { key: 'Module', val: 'SIM800L Quad-Band GSM/GPRS' },
      { key: 'Frequencies', val: '850 / 900 / 1800 / 1900 MHz' },
      { key: 'Supply Voltage', val: '3.7V – 4.2V DC (2A burst)' },
      { key: 'Interface', val: 'UART Serial (AT Commands)' }
    ],
    sketch: `// Lesson 11: SIM800L AT Command Handshake
// Send these commands over 9600 baud serial:

AT              // Check module response -> OK
AT+CSQ          // Check signal quality -> +CSQ: 22,0
AT+CREG?        // Network registration -> +CREG: 0,1
AT+CMGF=1       // Set SMS text mode -> OK`,
    defaultWires: [],
    defaultComponents: [],
    recommendedBadges: [
      { id: 'b-gsm-net', anchorId: 'uno-led-l', label: 'NET LED', align: 'right', yOffset: 0.14 },
      { id: 'b-gsm-rxd', anchorId: 'uno-d13', label: 'RXD', align: 'right', yOffset: 0.14 },
      { id: 'b-gsm-gnd', anchorId: 'uno-gnd-top', label: 'GND', align: 'left', yOffset: 0.14 }
    ],
    checks: [
      { id: 'c1', label: 'SIM800L GSM module active' },
      { id: 'c2', label: 'Identify RXD, TXD, VCC & GND' },
      { id: 'c3', label: 'Run Circuit to simulate NET LED pulse' }
    ]
  },
  {
    id: 12,
    board: 'gsm',
    codeNumber: '02',
    title: 'SMS Alert Trigger',
    category: 'AT Commands',
    tag: 'GSM',
    image: imgServo,
    imageAlt: 'SIM800L GSM alert buzzer circuit wired on breadboard',
    realWorldIdea: 'Power-outage text notifiers, water-leak SMS alarms, and remote relay triggers.',
    experimentPrompt: 'Switch to Pin Guide to verify the UART signal lines and alert indicator buzzer.',
    steps: [
      'RXD/TXD carry serial AT commands between the controller and SIM800L.',
      'The buzzer triggers locally while the GSM module sends an SMS alert.',
      'Press Run Circuit to watch the cellular alert loop animate.'
    ],
    description: 'Pair the SIM800L GSM module with a breadboard alert buzzer to send instant SMS notifications whenever a sensor event triggers.',
    overview: 'Sending an SMS with SIM800L takes only 3 AT commands: switch to text mode, specify a recipient, and terminate the message with Ctrl+Z.',
    pinoutNotes: 'Use a resistor divider on TX → RXD when interfacing a 5V Arduino with the 2.8V/3.3V SIM800L.',
    specifications: [
      { key: 'Command Set', val: 'AT+CMGF=1, AT+CMGS="+..."' },
      { key: 'Baud Rate', val: '9600 bps default' },
      { key: 'Local Alert', val: 'Piezo Buzzer on breadboard' }
    ],
    sketch: `// Lesson 12: Send SMS Alert with SIM800L
AT+CMGF=1
AT+CMGS="+15550102030"
> Alert: Sensor threshold reached!
<Ctrl+Z>

// Module replies:
// +CMGS: 42
// OK`,
    defaultComponents: [
      { type: 'buzzer', id: 'buz_gsm', pinAnchors: ['bb-h-14', 'bb-h-16'] },
      { type: 'led', id: 'led_gsm', color: 0xef4444, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-e-16', color: '#dc2626' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-gsm-tx', anchorId: 'uno-d13', label: 'RXD', align: 'right', yOffset: 0.14 },
      { id: 'b-gsm-buz', anchorId: 'bb-h-15', label: 'ALERT BUZZER', align: 'right', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: 'Alert buzzer & LED placed' },
      { id: 'c2', label: 'Wired to SIM800L header' },
      { id: 'c3', label: 'Run Circuit to simulate SMS alert' }
    ]
  },
  {
    id: 13,
    codeNumber: '07',
    title: 'Ultrasonic Radar',
    category: 'Distance Sensing',
    tag: 'Sensors',
    image: imgServo,
    imageAlt: 'HC-SR04 ultrasonic distance sensor measuring an interactive target puck on the breadboard',
    realWorldIdea: 'Car parking sensors, obstacle-avoiding robots, and automatic soap dispensers.',
    experimentPrompt: 'Press Run Circuit, then drag the terracotta target puck in 3D space closer to or farther from the HC-SR04 to watch the ping distance update live!',
    steps: [
      'VCC (5V) and GND power the HC-SR04 dual-transducer acoustic module.',
      'Trigger sends a 10 µs ultrasonic pulse at 40 kHz; Echo stays HIGH for the round-trip flight time.',
      'Drag the 3D target puck between 5 cm and 80 cm and observe the warning LED turn on under 20 cm.'
    ],
    description: 'Measure real-world distance with an HC-SR04 ultrasonic sensor using time-of-flight sound waves and an interactive draggable target puck.',
    overview: 'Sound travels at ~343 m/s (0.0343 cm/µs). Dividing the round-trip echo time by two gives the exact distance to any nearby object.',
    pinoutNotes: 'VCC → 5V, GND → GND, TRIG → Pin 9, ECHO → Pin 10.',
    specifications: [
      { key: 'Sensor', val: 'HC-SR04 (40 kHz Acoustic)' },
      { key: 'Range', val: '2 cm – 400 cm (±3 mm)' },
      { key: 'Formula', val: 'distance = duration × 0.0343 / 2' }
    ],
    sketch: `// Lesson 13: HC-SR04 Ultrasonic Distance Radar
const int TRIG_PIN = 9;
const int ECHO_PIN = 10;
const int LED_PIN = 13;

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // Drag the 3D target puck in front of the sensor!
  long distanceCm = ultrasonicRead();
  Serial.println(distanceCm);
  digitalWrite(LED_PIN, distanceCm < 20 ? HIGH : LOW);
  delay(200);
}`,
    defaultComponents: [
      { type: 'ultrasonic', id: 'sonar_13', pinAnchors: ['bb-a-18', 'bb-a-19', 'bb-a-20', 'bb-a-21'] },
      { type: 'resistor', id: 'res_13', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] },
      { type: 'led', id: 'led_13', color: 0x0ea5e9, pinAnchors: ['bb-e-14', 'bb-e-16'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-top-p-18', color: '#ef4444' },
      { from: 'bb-top-p-18', to: 'bb-b-18', color: '#ef4444' },
      { from: 'uno-d9', to: 'bb-b-19', color: '#0ea5e9' },
      { from: 'uno-d10', to: 'bb-b-20', color: '#8b5cf6' },
      { from: 'uno-gnd-top', to: 'bb-b-21', color: '#334155' },
      { from: 'uno-d13', to: 'bb-a-10', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-sonar', anchorId: 'bb-a-19', label: 'HC-SR04', align: 'right', yOffset: 1.0 },
      { id: 'b-sonar-led', anchorId: 'bb-e-15', label: 'ALERT LED', align: 'left', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: 'HC-SR04 ultrasonic sensor placed' },
      { id: 'c2', label: 'Powered via 5V and GND rails' },
      { id: 'c3', label: 'Drag the 3D puck or run sonar ping' }
    ]
  },
  {
    id: 14,
    codeNumber: '08',
    title: 'RGB Color Mixer',
    category: 'PWM Output',
    tag: 'Optics',
    image: imgBlink,
    imageAlt: 'Clear 4-leg common-cathode RGB LED glowing with blended PWM colors on a breadboard',
    realWorldIdea: 'Smart mood lamps, notification color rings, and stage lighting fixtures.',
    experimentPrompt: 'Use the live R/G/B sliders in the Concept Lab card (or click the 3D RGB LED) to blend any color across the spectrum!',
    steps: [
      'A common-cathode RGB LED houses Red, Green, and Blue semiconductor dies under one clear dome.',
      'PWM pins ~9, ~10, and ~11 blend brightness from 0 to 255 on each color channel.',
      'Combining Red + Green yields Yellow; Green + Blue yields Cyan; all three yield White!'
    ],
    description: 'Mix millions of vibrant colors inside a single 4-leg common-cathode RGB LED using three PWM output channels.',
    overview: 'Pulse-Width Modulation (PWM) switches each color channel rapidly on and off so your eye perceives smooth additive color mixing.',
    pinoutNotes: 'Pinout: Red → ~9, Common Cathode (−) → GND, Green → ~10, Blue → ~11.',
    specifications: [
      { key: 'LED Type', val: '5mm Common-Cathode RGB' },
      { key: 'PWM Channels', val: 'Pins ~9 (R), ~10 (G), ~11 (B)' },
      { key: 'Color Depth', val: '24-bit (16.7 million colors)' }
    ],
    sketch: `// Lesson 14: RGB LED Color Mixer (PWM)
const int R_PIN = 9;
const int G_PIN = 10;
const int B_PIN = 11;

void setColor(int r, int g, int b) {
  analogWrite(R_PIN, r);
  analogWrite(G_PIN, g);
  analogWrite(B_PIN, b);
}

void setup() {
  pinMode(R_PIN, OUTPUT);
  pinMode(G_PIN, OUTPUT);
  pinMode(B_PIN, OUTPUT);
}

void loop() {
  setColor(255, 90, 180); // Neon Rose
  delay(500);
}`,
    defaultComponents: [
      { type: 'rgbLed', id: 'rgb_14', r: 255, g: 90, b: 180, pinAnchors: ['bb-e-14', 'bb-e-15', 'bb-e-16', 'bb-e-17'] },
      { type: 'resistor', id: 'res_14', resistance: 220, pinAnchors: ['bb-d-11', 'bb-d-15'] }
    ],
    defaultWires: [
      { from: 'uno-d9', to: 'bb-a-14', color: '#ef4444' },
      { from: 'uno-gnd-top', to: 'bb-a-11', color: '#334155' },
      { from: 'uno-d10', to: 'bb-a-16', color: '#22c55e' },
      { from: 'uno-d11', to: 'bb-a-17', color: '#3b82f6' }
    ],
    recommendedBadges: [
      { id: 'b-rgb', anchorId: 'bb-e-15', label: 'RGB LED', align: 'right', yOffset: 1.0 },
      { id: 'b-rgb-p9', anchorId: 'uno-d9', label: 'PWM R/G/B', align: 'right', yOffset: 0.14 }
    ],
    checks: [
      { id: 'c1', label: 'Common-cathode RGB LED placed' },
      { id: 'c2', label: 'Common cathode wired to GND' },
      { id: 'c3', label: 'Run Circuit or mix R/G/B channels' }
    ]
  },
  {
    id: 15,
    codeNumber: '09',
    title: 'Night Light (LDR)',
    category: 'Analog Sensors',
    tag: 'Automation',
    image: imgPot,
    imageAlt: 'Cadmium-sulfide LDR photoresistor wired as an automatic dusk-to-dawn night light',
    realWorldIdea: 'Automatic street lamps, phone auto-brightness, and garden solar lights.',
    experimentPrompt: 'Drag the Ambient Light slider in the Concept Lab from bright sun down to dusk — watch the night light switch on automatically!',
    steps: [
      'A photoresistor (LDR) lowers its resistance in bright light and rises dramatically in darkness.',
      'Paired with a 10 kΩ fixed resistor, it forms a light-sensitive voltage divider feeding Pin A0.',
      'When light drops below the threshold, Pin 13 automatically lights the warm amber LED.'
    ],
    description: 'Build a smart dusk-to-dawn night light using a CdS photoresistor (LDR) voltage divider and an automatic LED threshold trigger.',
    overview: 'Analog sensing lets circuits react to their environment. As ambient photons fade, voltage at A0 shifts past the trigger threshold.',
    pinoutNotes: 'LDR between 5V and A0; 10 kΩ pull-down resistor between A0 and GND.',
    specifications: [
      { key: 'Sensor', val: 'GL5528 CdS Photoresistor' },
      { key: 'Light Resistance', val: '~5 kΩ – 10 kΩ (daylight)' },
      { key: 'Dark Resistance', val: '> 500 kΩ (night)' }
    ],
    sketch: `// Lesson 15: Automatic LDR Night Light
const int LDR_PIN = A0;
const int LED_PIN = 13;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int lightVal = analogRead(LDR_PIN);
  // Dark room -> turn on night light
  digitalWrite(LED_PIN, lightVal < 400 ? HIGH : LOW);
  delay(150);
}`,
    defaultComponents: [
      { type: 'ldr', id: 'ldr_15', lightLevel: 0.72, pinAnchors: ['bb-d-20', 'bb-d-22'] },
      { type: 'resistor', id: 'res_15_pd', resistance: 10000, pinAnchors: ['bb-c-22', 'bb-c-26'] },
      { type: 'resistor', id: 'res_15_led', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] },
      { type: 'led', id: 'led_15', color: 0xf59e0b, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-a-20', color: '#ef4444' },
      { from: 'uno-a0', to: 'bb-a-22', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-26', color: '#334155' },
      { from: 'uno-d13', to: 'bb-a-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-ldr', anchorId: 'bb-d-21', label: 'LDR SENSOR', align: 'right', yOffset: 0.9 },
      { id: 'b-ldr-led', anchorId: 'bb-e-17', label: 'NIGHT LED', align: 'left', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: 'LDR photoresistor placed on breadboard' },
      { id: 'c2', label: 'Voltage divider wired to 5V, A0 & GND' },
      { id: 'c3', label: 'Lower ambient light to trigger night LED' }
    ]
  },
  {
    id: 16,
    board: 'esp32',
    codeNumber: '03',
    title: 'Smart Climate Node',
    category: 'Sensors & I2C',
    tag: 'ESP32',
    image: imgUno,
    imageAlt: 'ESP32 reading a white DHT22 climate sensor and displaying live telemetry on a 0.96 inch OLED screen',
    realWorldIdea: 'Connected room air monitors, greenhouse trackers, and smart thermostat displays.',
    experimentPrompt: 'Adjust Temperature & Humidity sliders in the Concept Lab while running — watch the 3D OLED screen update in real time!',
    steps: [
      'The DHT22 transmits calibrated temperature and humidity over a single digital data wire.',
      'The 0.96" SSD1306 OLED renders live readings over two I2C wires (SCL + SDA).',
      'Press Run Circuit and tweak the room environment sliders to see live telemetry updates.'
    ],
    description: 'Pair a calibrated DHT22 temperature/humidity sensor with a crisp 0.96" I2C OLED display powered by the ESP32 DevKit.',
    overview: 'I2C lets multiple displays and sensors share just two signal lines (SDA and SCL) using unique 7-bit addresses like 0x3C for the SSD1306 OLED.',
    pinoutNotes: 'OLED I2C: 3.3V, GND, SCL (GPIO22), SDA (GPIO21). DHT22: 3.3V, DATA (GPIO4), GND.',
    specifications: [
      { key: 'Climate Sensor', val: 'DHT22 / AM2302 (±0.5°C, ±2% RH)' },
      { key: 'Display', val: 'SSD1306 128×64 I2C OLED (0x3C)' },
      { key: 'Logic Rail', val: '3.3V DC' }
    ],
    sketch: `// Lesson 16: ESP32 DHT22 + I2C OLED Climate Station
#include <DHT.h>
#include <Adafruit_SSD1306.h>

DHT dht(4, DHT22);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  // Displays live readings on the 3D OLED screen!
  delay(800);
}`,
    defaultComponents: [
      { type: 'dht22', id: 'dht_16', temperature: 24.5, humidity: 52, pinAnchors: ['bb-h-12', 'bb-h-13', 'bb-h-14', 'bb-h-15'] },
      { type: 'oled', id: 'oled_16', pinAnchors: ['bb-a-20', 'bb-a-21', 'bb-a-22', 'bb-a-23'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-j-12', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-j-13', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-j-15', color: '#334155' },
      { from: 'uno-gnd-top', to: 'bb-b-20', color: '#334155' },
      { from: 'uno-5v', to: 'bb-b-21', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-b-22', color: '#f59e0b' },
      { from: 'uno-d12', to: 'bb-b-23', color: '#10b981' }
    ],
    recommendedBadges: [
      { id: 'b-dht', anchorId: 'bb-h-13', label: 'DHT22', align: 'left', yOffset: 1.4 },
      { id: 'b-oled', anchorId: 'bb-a-21', label: 'OLED 0x3C', align: 'right', yOffset: 1.5 }
    ],
    checks: [
      { id: 'c1', label: 'DHT22 & 0.96" OLED placed on breadboard' },
      { id: 'c2', label: 'I2C & power wires connected' },
      { id: 'c3', label: 'Run Circuit to stream live readings' }
    ]
  },
  {
    id: 17,
    board: 'rpi',
    codeNumber: '03',
    title: 'I2C OLED Dashboard',
    category: 'Edge Display',
    tag: 'Raspberry Pi',
    image: imgButton,
    imageAlt: 'Raspberry Pi 4B driving a live SSD1306 I2C OLED status monitor on a breadboard',
    realWorldIdea: 'Mini server IP/CPU displays, network status monitors, and NAS status panels.',
    experimentPrompt: 'Press Run Circuit to watch live Python telemetry cycle across the 3D SSD1306 OLED glass display!',
    steps: [
      'Enable I2C on Raspberry Pi via raspi-config to expose GPIO2 (SDA) and GPIO3 (SCL).',
      'Verify address 0x3C responds using i2cdetect -y 1.',
      'Run the Python loop to render live CPU temp and status metrics on the OLED.'
    ],
    description: 'Drive a 0.96" SSD1306 I2C OLED screen straight from Raspberry Pi Python code to display live system telemetry.',
    overview: 'Headless Raspberry Pi projects become dramatically friendlier when a tiny OLED reports IP address, CPU load, and uptime at a glance.',
    pinoutNotes: 'Physical Pin 1 (3.3V), Pin 6 (GND), Pin 3 (SDA), Pin 5 (SCL).',
    specifications: [
      { key: 'Bus', val: 'I2C-1 (Address 0x3C)' },
      { key: 'Resolution', val: '128 × 64 pixels (Yellow/Cyan)' },
      { key: 'Library', val: 'luma.oled / adafruit-circuitpython-ssd1306' }
    ],
    sketch: `# Lesson 17: Raspberry Pi I2C OLED Dashboard
import time
# I2C addr: 0x3C (SDA=GPIO2, SCL=GPIO3)

while True:
    print("OLED: RPI4 ONLINE · 44.2C")
    time.sleep(0.8)`,
    defaultComponents: [
      { type: 'oled', id: 'oled_17', pinAnchors: ['bb-a-18', 'bb-a-19', 'bb-a-20', 'bb-a-21'] }
    ],
    defaultWires: [
      { from: 'uno-gnd-top', to: 'bb-b-18', color: '#334155' },
      { from: 'uno-5v', to: 'bb-b-19', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-b-20', color: '#f59e0b' },
      { from: 'uno-d12', to: 'bb-b-21', color: '#10b981' }
    ],
    recommendedBadges: [
      { id: 'b-rpi-oled', anchorId: 'bb-a-19', label: 'OLED 0x3C', align: 'right', yOffset: 1.5 }
    ],
    checks: [
      { id: 'c1', label: 'SSD1306 I2C OLED placed' },
      { id: 'c2', label: 'Wired to I2C header pins' },
      { id: 'c3', label: 'Run Circuit to refresh OLED dashboard' }
    ]
  },
  {
    id: 18,
    board: 'gsm',
    codeNumber: '03',
    title: 'Cellular Relay Switch',
    category: 'Power Control',
    tag: 'GSM',
    image: imgBuzzer,
    imageAlt: 'SIM800L GSM module toggling a blue 5V Songle relay module remotely via SMS',
    realWorldIdea: 'Remote farm water pumps, off-grid cabin heaters, and SMS-controlled gate openers.',
    experimentPrompt: 'Press Run Circuit or click the Toggle Relay button to hear the relay click and watch its green trigger LED illuminate!',
    steps: [
      'A low-power microcontroller signal energizes an internal copper coil inside the blue Songle relay.',
      'The magnetic field physically pulls a metallic contact arm closed — isolating heavy AC/DC loads from your logic board.',
      'Triggering via SIM800L SMS lets you switch remote equipment from anywhere with cell service.'
    ],
    description: 'Use a 5V single-channel relay module paired with the SIM800L GSM modem to safely switch high-current loads from an SMS command.',
    overview: 'Relays provide galvanic isolation between fragile 3.3V/5V logic pins and high-voltage lamps, pumps, or motors rated up to 10A.',
    pinoutNotes: 'Control header: VCC → 5V, GND → GND, IN → Signal Pin. Load terminals: COM, NO, NC.',
    specifications: [
      { key: 'Relay Coil', val: '5V DC (SRD-05VDC-SL-C)' },
      { key: 'Contact Rating', val: '10A @ 250VAC / 30VDC' },
      { key: 'Trigger', val: 'SMS "ON" / "OFF" over UART' }
    ],
    sketch: `// Lesson 18: SMS-Controlled 5V Relay Switch
const int RELAY_PIN = 13;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // SMS "ON" -> Energize coil & close NO contact
  digitalWrite(RELAY_PIN, HIGH);
  delay(800);
  digitalWrite(RELAY_PIN, LOW);
  delay(800);
}`,
    defaultComponents: [
      { type: 'relay', id: 'relay_18', pinAnchors: ['bb-i-14', 'bb-i-15', 'bb-i-16'] },
      { type: 'led', id: 'led_18', color: 0x22c55e, pinAnchors: ['bb-e-18', 'bb-e-20'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-j-14', color: '#ef4444' },
      { from: 'uno-gnd-top', to: 'bb-j-15', color: '#334155' },
      { from: 'uno-d13', to: 'bb-j-16', color: '#f59e0b' },
      { from: 'uno-d13', to: 'bb-a-18', color: '#22c55e' },
      { from: 'uno-gnd-top', to: 'bb-a-20', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-relay', anchorId: 'bb-i-15', label: '5V RELAY', align: 'right', yOffset: 1.2 },
      { id: 'b-relay-led', anchorId: 'bb-e-19', label: 'LOAD LED', align: 'left', yOffset: 0.9 }
    ],
    checks: [
      { id: 'c1', label: '5V Relay module placed on breadboard' },
      { id: 'c2', label: 'Wired VCC, GND & signal trigger' },
      { id: 'c3', label: 'Run Circuit to click relay ON/OFF' }
    ]
  },
  {
    id: 19,
    board: 'vivado',
    codeNumber: '01',
    title: '4-Bit Ripple Carry Adder',
    category: 'Vivado RTL Lab',
    tag: 'Vivado',
    image: imgUno,
    imageAlt: 'Vivado 4-bit ripple carry adder Verilog design and behavioral timing waveform',
    realWorldIdea: 'CPU arithmetic logic units (ALUs), hardware address calculators, and DSP accumulators.',
    experimentPrompt: 'Adjust A[3:0], B[3:0], and Cin in the Vivado Behavioral Simulator, then click Log Cycle to record each step on the timing waveform!',
    steps: [
      'Model a 1-bit Full Adder using XOR, AND, and OR gates: Sum = A ^ B ^ Cin.',
      'Cascade four Full Adders so each carry-out feeds the next stage carry-in.',
      'Run the behavioral simulator and verify boundary overflow (15 + 1 = Cout 1, Sum 0000).'
    ],
    description: 'Build and simulate a synthesizable 4-bit Ripple Carry Adder in Verilog HDL with a live Vivado-style behavioral waveform viewer.',
    overview: 'Ripple carry adders connect N full adders in series. Carry bits propagate from LSB to MSB, illustrating the fundamental trade-off between logic area and propagation delay.',
    pinoutNotes: 'Inputs: A[3:0], B[3:0], Cin · Outputs: Sum[3:0], Cout (5-bit unsigned sum).',
    specifications: [
      { key: 'Toolchain', val: 'Xilinx Vivado (Behavioral Sim)' },
      { key: 'HDL Standard', val: 'Verilog-2001 / SystemVerilog' },
      { key: 'Max Sum', val: '15 + 15 + 1 = 31 (5 bits)' }
    ],
    sketch: `// Lesson 19: Vivado Verilog — 4-Bit Ripple Carry Adder + Testbench
module full_adder(input a, b, cin, output sum, cout);
  assign sum  = a ^ b ^ cin;
  assign cout = (a & b) | (cin & (a ^ b));
endmodule

module ripple_adder_4bit(
  input  [3:0] a, b,
  input        cin,
  output [3:0] sum,
  output       cout
);
  wire c1, c2, c3;
  full_adder fa0(a[0], b[0], cin, sum[0], c1);
  full_adder fa1(a[1], b[1], c1,  sum[1], c2);
  full_adder fa2(a[2], b[2], c2,  sum[2], c3);
  full_adder fa3(a[3], b[3], c3,  sum[3], cout);
endmodule

// Testbench:
// initial begin a=4'd5; b=4'd3; cin=0; #10; $display("%d", {cout,sum}); end`,
    defaultComponents: [
      { type: 'led', id: 'led_19_s0', color: 0x22c55e, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_19', resistance: 220, pinAnchors: ['bb-d-14', 'bb-d-10'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#7c3aed' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-viv-add', anchorId: 'bb-e-15', label: 'COUT LED', align: 'left', yOffset: 1.0 }
    ],
    checks: [
      { id: 'c1', label: 'Verilog RTL module loaded' },
      { id: 'c2', label: 'Test inputs A, B & Cin ready' },
      { id: 'c3', label: 'Verify timing waveform in Vivado Sim' }
    ]
  },
  {
    id: 20,
    board: 'vivado',
    codeNumber: '02',
    title: '8-Bit Up/Down Counter',
    category: 'Vivado Sequential',
    tag: 'Vivado',
    image: imgBlink,
    imageAlt: 'Vivado 8-bit synchronous up/down counter with live clock waveform and Q[7:0] LEDs',
    realWorldIdea: 'Rotary encoder position trackers, PWM timers, frequency dividers, and digital clocks.',
    experimentPrompt: 'Click Auto CLK in the Vivado simulator and flip DIR between UP and DOWN to watch Q[7:0] count synchronously on the waveform!',
    steps: [
      'Write a clocked always @(posedge clk) block for synchronous state updates.',
      'Add active-high synchronous reset (rst) to initialize q <= 8\'h00.',
      'Drive Auto CLK and watch the 8 LED bits & bus waveform update every rising edge.'
    ],
    description: 'Synthesize and simulate a synchronous 8-bit Up/Down binary counter in Verilog HDL with reset, direction control, and live bus waveforms.',
    overview: 'Synchronous counters share a single global clock so all flip-flops transition together cleanly without ripple glitches.',
    pinoutNotes: 'Inputs: clk, rst, up_down · Outputs: q[7:0] (0x00 to 0xFF).',
    specifications: [
      { key: 'Toolchain', val: 'Xilinx Vivado (XSim)' },
      { key: 'Reset Type', val: 'Synchronous Active-High' },
      { key: 'Count Range', val: '0 – 255 (8-bit modulo-256)' }
    ],
    sketch: `// Lesson 20: Vivado Verilog — 8-Bit Synchronous Up/Down Counter
module up_down_counter_8bit(
  input            clk,
  input            rst,
  input            up,
  output reg [7:0] q
);
  always @(posedge clk) begin
    if (rst)
      q <= 8'd0;
    else if (up)
      q <= q + 8'd1;
    else
      q <= q - 8'd1;
  end
endmodule

// Testbench snippet:
// always #5 clk = ~clk;
// initial begin rst=1; up=1; #12 rst=0; #100 up=0; #50 $finish; end`,
    defaultComponents: [
      { type: 'led', id: 'led_20_q', color: 0x3b82f6, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_20', resistance: 220, pinAnchors: ['bb-d-14', 'bb-d-10'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-viv-cnt', anchorId: 'bb-e-15', label: 'CLK LED', align: 'left', yOffset: 1.0 }
    ],
    checks: [
      { id: 'c1', label: '8-bit counter RTL ready' },
      { id: 'c2', label: 'Clock & Reset signals mapped' },
      { id: 'c3', label: 'Pulse CLK or enable Auto CLK in sim' }
    ]
  },
  {
    id: 21,
    board: 'trainer',
    codeNumber: '01',
    title: 'Basic Logic Gates Lab',
    category: 'Trainer Kit · 74xx',
    tag: 'Trainer Kit',
    image: imgButton,
    imageAlt: '74LS series digital logic gates trainer kit with toggle switches, LEDs, and truth table',
    realWorldIdea: 'Interlock safety circuits, keypad decoders, alarm voting logic, and CPU control paths.',
    experimentPrompt: 'Pick any 74LS IC (AND, OR, NOT, XOR, NAND, NOR), flip SW A & SW B, and watch the live LED and Truth Table row light up!',
    steps: [
      'Power the 74LSxx DIP chip: Pin 14 to +5V VCC and Pin 7 to GND.',
      'Patch input toggle switches SW A & SW B to gate inputs (e.g., Pins 1 & 2 on 74LS08).',
      'Patch gate output (Pin 3) to an indicator LED and verify all 4 Truth Table rows.'
    ],
    description: 'Interactive 74LS TTL Digital Electronics Training Kit covering AND (7408), OR (7432), NOT (7404), XOR (7486), NAND (7400), and NOR (7402) gates.',
    overview: 'Standard 74LS00-series DIP ICs pack multiple logic gates into one 14-pin chip. Every complex processor starts from these simple Boolean building blocks.',
    pinoutNotes: 'Standard 14-pin DIP: Pin 14 = +5V VCC, Pin 7 = GND. On 74LS08: 1A=1, 1B=2, 1Y=3.',
    specifications: [
      { key: 'IC Family', val: '74LS00/02/04/08/32/86 (5V TTL)' },
      { key: 'Input High (VIH)', val: '≥ 2.0 V' },
      { key: 'Input Low (VIL)', val: '≤ 0.8 V' }
    ],
    sketch: `// Lesson 21: Digital Trainer Kit — 74LSxx Logic Gate Equations & HDL
// 74LS08 (AND):  Y = A & B
// 74LS32 (OR):   Y = A | B
// 74LS04 (NOT):  Y = ~A
// 74LS86 (XOR):  Y = A ^ B
// 74LS00 (NAND): Y = ~(A & B)
// 74LS02 (NOR):  Y = ~(A | B)

module basic_gates(input a, b, output y_and, y_or, y_not, y_xor, y_nand, y_nor);
  assign y_and  = a & b;
  assign y_or   = a | b;
  assign y_not  = ~a;
  assign y_xor  = a ^ b;
  assign y_nand = ~(a & b);
  assign y_nor  = ~(a | b);
endmodule`,
    defaultComponents: [
      { type: 'button', id: 'btn_21_a', pinAnchors: ['bb-e-14', 'bb-e-16', 'bb-f-14', 'bb-f-16'] },
      { type: 'led', id: 'led_21_y', color: 0x22c55e, pinAnchors: ['bb-e-20', 'bb-e-22'] },
      { type: 'resistor', id: 'res_21', resistance: 220, pinAnchors: ['bb-d-20', 'bb-d-18'] }
    ],
    defaultWires: [
      { from: 'uno-d2', to: 'bb-a-14', color: '#3b82f6' },
      { from: 'uno-gnd-bot1', to: 'bb-i-16', color: '#334155' },
      { from: 'uno-d13', to: 'bb-a-18', color: '#22c55e' },
      { from: 'uno-gnd-top', to: 'bb-a-22', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-kit-sw', anchorId: 'bb-e-15', label: 'SW A', align: 'left', yOffset: 1.0 },
      { id: 'b-kit-y', anchorId: 'bb-e-21', label: 'LED Y', align: 'right', yOffset: 1.0 }
    ],
    checks: [
      { id: 'c1', label: 'Trainer switch & output LED wired' },
      { id: 'c2', label: 'Select a 74LS gate IC in the lab' },
      { id: 'c3', label: 'Test all input combinations on Truth Table' }
    ]
  },
  {
    id: 22,
    board: 'trainer',
    codeNumber: '02',
    title: 'JK Flip-Flop & Shift Reg',
    category: 'Trainer Kit · Sequential',
    tag: 'Trainer Kit',
    image: imgPot,
    imageAlt: '74LS76 JK flip-flop and 4-bit shift register digital electronics training kit lab',
    realWorldIdea: 'Serial-to-parallel LED drivers (74HC595), keyboard scanners, counters, and hardware memory latches.',
    experimentPrompt: 'Set J=1, K=1 (Toggle mode) and click Pulse CLK ↑ repeatedly — watch bits shift across Q0 → Q1 → Q2 → Q3 on the LED bank!',
    steps: [
      'Wire 74LS76 J and K inputs to toggle switches and tie CLK to the debounced manual pulse button.',
      'Check the 4 operating modes: 00 Hold, 01 Reset, 10 Set, and 11 Toggle.',
      'Cascade Q outputs into D inputs to observe bits shifting right every clock edge.'
    ],
    description: 'Master sequential memory elements on the Digital Training Kit using the 74LS76 JK Flip-Flop feeding a 4-bit Serial-In Parallel-Out (SIPO) shift register.',
    overview: 'Unlike combinational gates, flip-flops remember their last state until the next clock edge. Cascading them creates shift registers and binary counters.',
    pinoutNotes: 'J/K inputs sampled on CLK edge · CLR resets all Q0–Q3 outputs to 0.',
    specifications: [
      { key: 'Flip-Flop IC', val: '74LS76 Dual JK Flip-Flop' },
      { key: 'Shift Chain', val: '4-bit SIPO (Q0 → Q1 → Q2 → Q3)' },
      { key: 'Excitation Modes', val: 'Hold / Reset / Set / Toggle' }
    ],
    sketch: `// Lesson 22: Digital Trainer Kit — JK Flip-Flop + 4-Bit Shift Register
module jk_shift_reg(
  input            clk,
  input            clr,
  input            j, k,
  output reg [3:0] q
);
  reg q_jk;
  always @(posedge clk or posedge clr) begin
    if (clr) begin
      q_jk <= 1'b0;
      q    <= 4'b0000;
    end else begin
      case ({j, k})
        2'b00: q_jk <= q_jk;   // Hold
        2'b01: q_jk <= 1'b0;   // Reset
        2'b10: q_jk <= 1'b1;   // Set
        2'b11: q_jk <= ~q_jk;  // Toggle
      endcase
      q <= {q[2:0], q_jk};     // Shift right Q0 -> Q3
    end
  end
endmodule`,
    defaultComponents: [
      { type: 'button', id: 'btn_22_clk', pinAnchors: ['bb-e-14', 'bb-e-16', 'bb-f-14', 'bb-f-16'] },
      { type: 'led', id: 'led_22_q', color: 0xf59e0b, pinAnchors: ['bb-e-20', 'bb-e-22'] },
      { type: 'resistor', id: 'res_22', resistance: 220, pinAnchors: ['bb-d-20', 'bb-d-18'] }
    ],
    defaultWires: [
      { from: 'uno-d2', to: 'bb-a-14', color: '#f59e0b' },
      { from: 'uno-gnd-bot1', to: 'bb-i-16', color: '#334155' },
      { from: 'uno-d13', to: 'bb-a-18', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-22', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-jk-clk', anchorId: 'bb-e-15', label: 'CLK SW', align: 'left', yOffset: 1.0 },
      { id: 'b-jk-q', anchorId: 'bb-e-21', label: 'Q OUT', align: 'right', yOffset: 1.0 }
    ],
    checks: [
      { id: 'c1', label: 'Manual CLK switch & Q LED wired' },
      { id: 'c2', label: 'Set J and K excitation switches' },
      { id: 'c3', label: 'Pulse CLK ↑ to shift bits Q0 → Q3' }
    ]
  },
  // ======================== UNO (+1 → 10) ========================
  {
    id: 23,
    codeNumber: '10',
    title: 'Traffic Light Sequencer',
    category: 'State machine',
    tag: 'Beginner',
    image: imgBlink,
    imageAlt: 'Three-color LED traffic light sequencer on Arduino Uno breadboard',
    realWorldIdea: 'Real intersection controllers, pedestrian crossings, and industrial tower status lights.',
    experimentPrompt: 'Add a short yellow transition blink or shorten the green phase to test timing.',
    steps: [
      'Wire Red (D11), Yellow (D12), and Green (D13) LEDs each through its own 220 Ω resistor.',
      'Use a finite state machine enum (GREEN, YELLOW, RED) to avoid messy nested delays.',
      'Press Run Circuit to watch the intersection cycle safely on the 3D board.'
    ],
    description: 'Build a timed three-LED intersection controller using a clean finite state machine on Arduino Uno.',
    overview: 'Sequencing multiple outputs with explicit states prepares you for robotics, traffic systems, and protocol controllers.',
    pinoutNotes: 'D11, D12, and D13 drive the three color channels independently; always use one resistor per LED.',
    specifications: [
      { key: 'Outputs', val: 'D11 (Red), D12 (Yellow), D13 (Green)' },
      { key: 'Current Limit', val: '220 Ω per LED (~13 mA)' },
      { key: 'Cycle Period', val: '9 s total (4s G / 1.5s Y / 3.5s R)' }
    ],
    sketch: `// Lesson 10 (Uno): Traffic Light State Machine
enum LightState { GREEN, YELLOW, RED };
LightState state = GREEN;

void setup() {
  pinMode(11, OUTPUT); pinMode(12, OUTPUT); pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(11, state == RED);
  digitalWrite(12, state == YELLOW);
  digitalWrite(13, state == GREEN);
  if (state == GREEN)  { delay(4000); state = YELLOW; }
  else if (state == YELLOW) { delay(1500); state = RED; }
  else { delay(3500); state = GREEN; }
}`,
    defaultComponents: [
      { type: 'led', id: 'led_23_g', color: 0x10b981, pinAnchors: ['bb-e-10', 'bb-e-12'] },
      { type: 'resistor', id: 'res_23_g', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-8'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-8', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-12', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-tl-g', anchorId: 'uno-d13', label: 'GREEN D13', align: 'right', yOffset: 0.2 },
      { id: 'b-tl-gnd', anchorId: 'uno-gnd-top', label: 'GND', align: 'left', yOffset: 0.2 }
    ],
    checks: [
      { id: 'c1', label: 'Wire LED channels with 220 Ω resistors' },
      { id: 'c2', label: 'Define GREEN / YELLOW / RED states' },
      { id: 'c3', label: 'Run the state machine cycle' }
    ]
  },
  // ======================== ESP32 (+7 → 10) ========================
  {
    id: 24, board: 'esp32', codeNumber: '04', title: 'Wi-Fi Web Server', category: 'Networking', tag: 'Intermediate',
    image: imgUno, imageAlt: 'ESP32 hosting a local Wi-Fi web server to toggle an LED',
    realWorldIdea: 'Smart desk lamps, local router dashboards, and browser-controlled appliances.',
    experimentPrompt: 'Add a second route (/status) returning JSON uptime and GPIO state.',
    steps: ['Connect ESP32 to your 2.4 GHz Wi-Fi network.', 'Start WebServer on port 80 and register /on and /off handlers.', 'Open the printed IP address to toggle GPIO2 from any phone or laptop.'],
    description: 'Host a lightweight HTTP dashboard right inside your ESP32 to control LEDs from a browser.',
    overview: 'The ESP32 integrates a full TCP/IP stack and HTTP server library with zero extra Wi-Fi shields.',
    pinoutNotes: 'Onboard status LED is mapped to GPIO2 (3.3V logic).',
    specifications: [{ key: 'Radio', val: '2.4 GHz 802.11 b/g/n' }, { key: 'Port', val: 'HTTP 80' }, { key: 'Logic Level', val: '3.3V DC' }],
    sketch: `#include <WiFi.h>\n#include <WebServer.h>\nWebServer server(80);\nvoid setup() {\n  pinMode(2, OUTPUT);\n  WiFi.begin("SSID", "PASS");\n  while (WiFi.status() != WL_CONNECTED) delay(250);\n  server.on("/on", [](){ digitalWrite(2, HIGH); server.send(200, "text/plain", "ON"); });\n  server.on("/off", [](){ digitalWrite(2, LOW); server.send(200, "text/plain", "OFF"); });\n  server.begin();\n}\nvoid loop() { server.handleClient(); }`,
    defaultComponents: [
      { type: 'led', id: 'led_24', color: 0x3b82f6, pinAnchors: ['bb-e-16', 'bb-e-18'] },
      { type: 'resistor', id: 'res_24', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e24', anchorId: 'uno-d13', label: 'GPIO2 LED', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Configure Wi-Fi credentials' }, { id: 'c2', label: 'Register /on and /off HTTP routes' }, { id: 'c3', label: 'Run server loop()' }]
  },
  {
    id: 25, board: 'esp32', codeNumber: '05', title: 'Bluetooth BLE Beacon', category: 'Wireless', tag: 'Intermediate',
    image: imgBlink, imageAlt: 'ESP32 broadcasting Bluetooth Low Energy advertisements',
    realWorldIdea: 'Indoor asset trackers, proximity museum guides, and smart key finders.',
    experimentPrompt: 'Customize the advertised device name and inspect signal RSSI from your phone.',
    steps: ['Initialize BLEDevice with a unique beacon name.', 'Create a GATT service and read/notify characteristic.', 'Start advertising at low transmit power to conserve battery.'],
    description: 'Broadcast a Bluetooth Low Energy (BLE) service from ESP32 for ultra-low-power proximity sensing.',
    overview: 'BLE uses short advertising packets instead of continuous streaming, allowing months of coin-cell life.',
    pinoutNotes: 'Internal 2.4 GHz PCB trace antenna handles both Wi-Fi and BLE.',
    specifications: [{ key: 'Protocol', val: 'Bluetooth 4.2 BLE' }, { key: 'Band', val: '2.4 GHz ISM' }, { key: 'TX Power', val: 'Up to +9 dBm' }],
    sketch: `#include <BLEDevice.h>\nvoid setup() {\n  BLEDevice::init("Ardence-Beacon");\n  BLEAdvertising *adv = BLEDevice::getAdvertising();\n  adv->start();\n}\nvoid loop() { delay(1000); }`,
    defaultComponents: [
      { type: 'led', id: 'led_25', color: 0x06b6d4, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_25', resistance: 330, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#06b6d4' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e25', anchorId: 'uno-d13', label: 'BLE ANTENNA', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Init BLEDevice stack' }, { id: 'c2', label: 'Start GATT advertising' }, { id: 'c3', label: 'Verify beacon visibility' }]
  },
  {
    id: 26, board: 'esp32', codeNumber: '06', title: 'Capacitive Touch Lamp', category: 'Sensors', tag: 'Beginner',
    image: imgButton, imageAlt: 'ESP32 capacitive touch pin driving a warm indicator LED',
    realWorldIdea: 'Touch bedside lamps, hidden furniture switches, and splash-proof kiosks.',
    experimentPrompt: 'Adjust the touch threshold below 40 to tune sensitivity for a foil pad.',
    steps: ['Attach a short jumper wire or copper foil strip to touch pin T0 (GPIO4).', 'Read baseline touchRead(T0) value via Serial Monitor.', 'Toggle GPIO2 LED whenever capacitance spikes below threshold.'],
    description: 'Turn any foil pad or bare wire into a button with the ESP32’s built-in capacitive touch pins.',
    overview: 'Human skin adds picofarads of capacitance to a touch pin, dropping the oscillator frequency measured by touchRead().',
    pinoutNotes: 'ESP32 provides 10 capacitive touch pins (T0–T9).',
    specifications: [{ key: 'Touch Pin', val: 'T0 (GPIO4)' }, { key: 'Threshold', val: '< 40 raw counts' }, { key: 'External Parts', val: 'Zero required' }],
    sketch: `void setup() { pinMode(2, OUTPUT); Serial.begin(115200); }\nvoid loop() {\n  int val = touchRead(T0);\n  digitalWrite(2, val < 40);\n  Serial.println(val);\n  delay(80);\n}`,
    defaultComponents: [
      { type: 'button', id: 'btn_26', pinAnchors: ['bb-e-20', 'bb-e-22', 'bb-f-20', 'bb-f-22'] },
      { type: 'led', id: 'led_26', color: 0xf59e0b, pinAnchors: ['bb-e-12', 'bb-e-14'] },
      { type: 'resistor', id: 'res_26', resistance: 220, pinAnchors: ['bb-d-8', 'bb-d-12'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-8', color: '#f59e0b' },
      { from: 'uno-d2', to: 'bb-a-20', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-a-14', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e26', anchorId: 'uno-d13', label: 'T0 / GPIO4', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Attach wire pad to T0' }, { id: 'c2', label: 'Calibrate baseline threshold' }, { id: 'c3', label: 'Trigger LED on touch' }]
  },
  {
    id: 27, board: 'esp32', codeNumber: '07', title: 'MQTT IoT Publisher', category: 'Cloud IoT', tag: 'Intermediate',
    image: imgPot, imageAlt: 'ESP32 publishing telemetry packets over MQTT broker',
    realWorldIdea: 'Smart farm soil nodes, factory telemetry fleets, and Home Assistant sensors.',
    experimentPrompt: 'Change the publish topic to ardence/lab/node1/telemetry and send JSON.',
    steps: ['Connect to Wi-Fi and point PubSubClient to your MQTT broker.', 'Reconnect automatically if the TCP socket drops.', 'Publish sensor JSON payloads every 2 seconds.'],
    description: 'Stream lightweight pub/sub telemetry messages from ESP32 to any cloud or local MQTT broker.',
    overview: 'MQTT uses a tiny 2-byte fixed header, making it far lighter and faster than polling REST endpoints.',
    pinoutNotes: 'Uses onboard Wi-Fi stack; analog sensor connects to ADC1 (GPIO34).',
    specifications: [{ key: 'Broker Port', val: '1883 (TCP) / 8883 (TLS)' }, { key: 'QoS', val: '0 / 1' }, { key: 'Payload', val: 'JSON telemetry' }],
    sketch: `// Publish JSON telemetry to MQTT broker\n// Topic: ardence/esp32/temp\nvoid publishTelemetry(float tempC) {\n  String payload = String("{\\"t\\":") + tempC + "}";\n  Serial.println("PUB " + payload);\n}\nvoid setup() { Serial.begin(115200); }\nvoid loop() { publishTelemetry(26.4); delay(2000); }`,
    defaultComponents: [
      { type: 'potentiometer', id: 'pot_27', pinAnchors: ['bb-i-20', 'bb-i-21', 'bb-i-22'] },
      { type: 'led', id: 'led_27', color: 0x10b981, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_27', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-i-20', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-a-10', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e27', anchorId: 'uno-d13', label: 'MQTT TX', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Define broker host & topic' }, { id: 'c2', label: 'Format JSON payload' }, { id: 'c3', label: 'Run periodic publish' }]
  },
  {
    id: 28, board: 'esp32', codeNumber: '08', title: 'Deep Sleep Telemetry', category: 'Power Mgmt', tag: 'Intermediate',
    image: imgUno, imageAlt: 'ESP32 ultra-low-power deep sleep cycle on LiPo battery',
    realWorldIdea: 'Solar rooftop weather stations and year-long battery mailbox sensors.',
    experimentPrompt: 'Test changing the wake timer from 10 s to 60 s and estimate battery life.',
    steps: ['Store boot counter in RTC_DATA_ATTR memory so it survives sleep.', 'Read sensors and transmit a quick packet.', 'Call esp_deep_sleep_start() to drop draw down to ~10 µA.'],
    description: 'Cut ESP32 power draw by over 99% using RTC timer wake-ups and deep sleep cycles.',
    overview: 'In deep sleep, the CPU and Wi-Fi radio power down while only the ultra-low-power RTC timer keeps running.',
    pinoutNotes: 'GPIO33 / RTC pins can also wake the chip via an external button.',
    specifications: [{ key: 'Active Current', val: '~160 mA (Wi-Fi TX)' }, { key: 'Deep Sleep', val: '~10 µA' }, { key: 'Wake Source', val: 'RTC Timer / Ext0' }],
    sketch: `RTC_DATA_ATTR int bootCount = 0;\nvoid setup() {\n  Serial.begin(115200);\n  Serial.printf("Boot #%d\\n", ++bootCount);\n  esp_sleep_enable_timer_wakeup(10ULL * 1000000ULL);\n  esp_deep_sleep_start();\n}\nvoid loop() {}`,
    defaultComponents: [
      { type: 'led', id: 'led_28', color: 0x10b981, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_28', resistance: 1000, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e28', anchorId: 'uno-gnd-top', label: 'RTC SLEEP', align: 'left', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Persist state with RTC_DATA_ATTR' }, { id: 'c2', label: 'Configure timer wake source' }, { id: 'c3', label: 'Enter deep sleep cleanly' }]
  },
  {
    id: 29, board: 'esp32', codeNumber: '09', title: 'OTA Firmware Update', category: 'DevOps', tag: 'Maker Pro',
    image: imgServo, imageAlt: 'ESP32 receiving wireless Over-The-Air firmware updates',
    realWorldIdea: 'Ceiling-mounted smart lights and sealed outdoor enclosures updated without USB cables.',
    experimentPrompt: 'Add an OTA password hash and LED blink progress indicator.',
    steps: ['Enable dual OTA partitions in your ESP32 board configuration.', 'Start ArduinoOTA service after Wi-Fi connects.', 'Keep ArduinoOTA.handle() running inside loop().'],
    description: 'Flash new firmware to your ESP32 wirelessly over Wi-Fi without ever plugging in a USB cable.',
    overview: 'OTA writes incoming binaries to an inactive flash partition and flips the boot flag only after checksum verification.',
    pinoutNotes: 'Requires at least 4 MB flash with dual OTA app partition table.',
    specifications: [{ key: 'Transport', val: 'mDNS + TCP' }, { key: 'Fallback', val: 'Dual partition safe swap' }, { key: 'Auth', val: 'MD5 password optional' }],
    sketch: `#include <ArduinoOTA.h>\nvoid setup() {\n  ArduinoOTA.setHostname("ardence-esp32");\n  ArduinoOTA.begin();\n}\nvoid loop() { ArduinoOTA.handle(); }`,
    defaultComponents: [
      { type: 'led', id: 'led_29', color: 0x8b5cf6, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_29', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#8b5cf6' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e29', anchorId: 'uno-d13', label: 'OTA FLASH', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Set mDNS hostname' }, { id: 'c2', label: 'Start ArduinoOTA listener' }, { id: 'c3', label: 'Poll ArduinoOTA.handle()' }]
  },
  {
    id: 30, board: 'esp32', codeNumber: '10', title: 'ESP-NOW Mesh Link', category: 'Peer-to-Peer', tag: 'Maker Pro',
    image: imgBuzzer, imageAlt: 'Two ESP32 nodes exchanging sub-millisecond ESP-NOW packets',
    realWorldIdea: 'Remote robot controllers, drone telemetry links, and router-free sensor meshes.',
    experimentPrompt: 'Broadcast a button press struct from Node A to Node B with <3 ms latency.',
    steps: ['Switch Wi-Fi mode to WIFI_STA and initialize esp_now_init().', 'Register the peer MAC address and a send/receive callback.', 'Transmit compact structs up to 250 bytes directly chip-to-chip.'],
    description: 'Send ultra-low-latency peer-to-peer packets between ESP32 boards with no Wi-Fi router needed.',
    overview: 'ESP-NOW bypasses TCP/IP handshakes entirely, achieving sub-5 ms wireless control over 100+ meters.',
    pinoutNotes: 'Works alongside Wi-Fi or completely offline in pure station mode.',
    specifications: [{ key: 'Latency', val: '< 5 ms' }, { key: 'Max Payload', val: '250 bytes / frame' }, { key: 'Router Required', val: 'No' }],
    sketch: `#include <esp_now.h>\n#include <WiFi.h>\ntypedef struct { uint8_t btn; int adc; } Packet;\nPacket pkt = {1, 2048};\nvoid setup() {\n  WiFi.mode(WIFI_STA);\n  esp_now_init();\n}\nvoid loop() { delay(500); }`,
    defaultComponents: [
      { type: 'button', id: 'btn_30', pinAnchors: ['bb-e-20', 'bb-e-22', 'bb-f-20', 'bb-f-22'] },
      { type: 'buzzer', id: 'buz_30', pinAnchors: ['bb-h-12', 'bb-h-14'] }
    ],
    defaultWires: [
      { from: 'uno-d2', to: 'bb-a-20', color: '#38bdf8' },
      { from: 'uno-d13', to: 'bb-h-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-h-14', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-e30', anchorId: 'uno-d13', label: 'ESP-NOW TX', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Enable WIFI_STA mode' }, { id: 'c2', label: 'Initialize esp_now_init()' }, { id: 'c3', label: 'Define <=250B struct payload' }]
  },
  // ======================== RASPBERRY PI 4B (+7 → 10) ========================
  {
    id: 31, board: 'rpi', codeNumber: '04', title: 'Pi Camera Motion Alert', category: 'Vision', tag: 'Intermediate',
    image: imgUno, imageAlt: 'Raspberry Pi 4 monitoring a PIR motion sensor and camera feed',
    realWorldIdea: 'Smart doorbell snapshots, wildlife trail cameras, and lab security monitors.',
    experimentPrompt: 'Add a 5-second cooldown timer so duplicate snapshots aren’t saved back-to-back.',
    steps: ['Connect PIR OUT to BCM GPIO17 and LED indicator to GPIO27.', 'Trigger a camera frame capture on MotionSensor.when_motion.', 'Log timestamped filenames to /home/pi/captures.'],
    description: 'Pair a PIR motion sensor with Python gpiozero to trigger automated Raspberry Pi camera snapshots.',
    overview: 'Combining hardware interrupts with Linux filesystem tools makes the Pi ideal for event-driven vision.',
    pinoutNotes: 'BCM17 (physical pin 11) is 3.3V logic — never feed 5V directly to a Pi GPIO.',
    specifications: [{ key: 'Input Pin', val: 'GPIO17 (PIR)' }, { key: 'Logic Level', val: '3.3V ONLY' }, { key: 'Library', val: 'gpiozero + picamera2' }],
    sketch: `from gpiozero import MotionSensor, LED\nfrom signal import pause\npir = MotionSensor(17)\nled = LED(27)\npir.when_motion = led.on\npir.when_no_motion = led.off\npause()`,
    defaultComponents: [
      { type: 'button', id: 'btn_31', pinAnchors: ['bb-e-20', 'bb-e-22', 'bb-f-20', 'bb-f-22'] },
      { type: 'led', id: 'led_31', color: 0xef4444, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_31', resistance: 330, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#ef4444' },
      { from: 'uno-d2', to: 'bb-a-20', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r31', anchorId: 'uno-d13', label: 'GPIO17 PIR', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Wire PIR output to 3.3V-safe GPIO17' }, { id: 'c2', label: 'Bind when_motion callback' }, { id: 'c3', label: 'Verify LED alert trigger' }]
  },
  {
    id: 32, board: 'rpi', codeNumber: '05', title: 'PWM Cooling Fan', category: 'Thermal Control', tag: 'Intermediate',
    image: imgServo, imageAlt: 'Raspberry Pi 4 regulating a cooling fan with PWM speed control',
    realWorldIdea: 'Silent smart PC fans, server rack cooling, and automated enclosure ventilation.',
    experimentPrompt: 'Swap fixed duty cycle for a linear curve between 45 °C and 75 °C.',
    steps: ['Read CPU die temperature from /sys/class/thermal/thermal_zone0/temp.', 'Drive an NPN transistor or MOSFET gate from hardware PWM pin GPIO18.', 'Map temperature cleanly into 0.0–1.0 duty cycle.'],
    description: 'Control a quiet cooling fan automatically based on real Raspberry Pi 4 CPU temperature.',
    overview: 'Never drive a motor or fan directly from a Pi GPIO pin — always use a transistor + flyback diode.',
    pinoutNotes: 'GPIO18 (physical pin 12) supports hardware PWM.',
    specifications: [{ key: 'PWM Pin', val: 'GPIO18 (Pin 12)' }, { key: 'Driver', val: 'NPN 2N2222 / MOSFET' }, { key: 'Temp Source', val: 'thermal_zone0' }],
    sketch: `from gpiozero import PWMOutputDevice\nimport time\nfan = PWMOutputDevice(18)\nwhile True:\n    temp = int(open("/sys/class/thermal/thermal_zone0/temp").read()) / 1000\n    fan.value = min(1.0, max(0.0, (temp - 45) / 30))\n    time.sleep(2)`,
    defaultComponents: [
      { type: 'servo', id: 'srv_32', pinAnchors: ['bb-e-18', 'bb-e-20', 'bb-e-22'] },
      { type: 'resistor', id: 'res_32', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-a-20', color: '#ef4444' },
      { from: 'uno-d9', to: 'bb-a-18', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-22', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r32', anchorId: 'uno-d9', label: 'GPIO18 PWM', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Use transistor driver stage' }, { id: 'c2', label: 'Read thermal_zone0 temp' }, { id: 'c3', label: 'Ramp PWM duty smoothly' }]
  },
  {
    id: 33, board: 'rpi', codeNumber: '06', title: 'SPI Sensor Bridge', category: 'Buses', tag: 'Intermediate',
    image: imgPot, imageAlt: 'Raspberry Pi 4 reading analog sensors over SPI MCP3008 ADC',
    realWorldIdea: 'Reading potentiometers, gas sensors, and light meters on a Raspberry Pi.',
    experimentPrompt: 'Enable SPI via raspi-config and log channel 0 voltage every 250 ms.',
    steps: ['Wire MCP3008 CLK, MISO, MOSI, and CE0 to Pi hardware SPI0 pins.', 'Supply Vref with clean 3.3V from physical pin 1.', 'Read normalized 10-bit values using gpiozero.MCP3008.'],
    description: 'Give Raspberry Pi analog input superpowers by bridging an MCP3008 10-bit ADC over SPI.',
    overview: 'Unlike Arduino, Raspberry Pi has no built-in ADC; an external SPI chip bridges real-world analog voltages.',
    pinoutNotes: 'SPI0: MOSI=GPIO10, MISO=GPIO9, SCLK=GPIO11, CE0=GPIO8.',
    specifications: [{ key: 'Bus', val: 'SPI0 @ 1 MHz' }, { key: 'Resolution', val: '10-bit (0–1023)' }, { key: 'Channels', val: '8 single-ended' }],
    sketch: `from gpiozero import MCP3008\nimport time\npot = MCP3008(channel=0)\nwhile True:\n    print(f"V = {pot.value * 3.3:.2f} V")\n    time.sleep(0.25)`,
    defaultComponents: [
      { type: 'potentiometer', id: 'pot_33', pinAnchors: ['bb-i-18', 'bb-i-19', 'bb-i-20'] },
      { type: 'led', id: 'led_33', color: 0x10b981, pinAnchors: ['bb-e-12', 'bb-e-14'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-i-18', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-a-12', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-14', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r33', anchorId: 'uno-d13', label: 'SPI0 ADC', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Enable SPI0 interface' }, { id: 'c2', label: 'Power MCP3008 at 3.3V' }, { id: 'c3', label: 'Read channel 0 voltage' }]
  },
  {
    id: 34, board: 'rpi', codeNumber: '07', title: 'Flask GPIO Web App', category: 'Full-Stack', tag: 'Intermediate',
    image: imgBlink, imageAlt: 'Raspberry Pi hosting a Python Flask GPIO control dashboard',
    realWorldIdea: 'Home automation panels, lab equipment portals, and remote bench switches.',
    experimentPrompt: 'Add a JSON /api/status endpoint that updates the webpage without reloading.',
    steps: ['Install flask and gpiozero in a Python virtual environment.', 'Bind /led/on and /led/off routes to LED(17).', 'Access http://<pi-ip>:5000 from any browser on your LAN.'],
    description: 'Build a sleek Python Flask web server on Raspberry Pi to control physical GPIO pins over Wi-Fi.',
    overview: 'Running a full Linux Python stack lets you combine GPIO control, databases, auth, and REST APIs on one board.',
    pinoutNotes: 'GPIO17 drives the LED via a 330 Ω resistor to GND.',
    specifications: [{ key: 'Framework', val: 'Python Flask' }, { key: 'Port', val: '5000 (HTTP)' }, { key: 'GPIO Pin', val: 'BCM17' }],
    sketch: `from flask import Flask\nfrom gpiozero import LED\napp = Flask(__name__)\nled = LED(17)\n@app.route("/on")\ndef on(): led.on(); return "LED ON"\n@app.route("/off")\ndef off(): led.off(); return "LED OFF"\napp.run(host="0.0.0.0", port=5000)`,
    defaultComponents: [
      { type: 'led', id: 'led_34', color: 0x10b981, pinAnchors: ['bb-e-16', 'bb-e-18'] },
      { type: 'resistor', id: 'res_34', resistance: 330, pinAnchors: ['bb-d-12', 'bb-d-16'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r34', anchorId: 'uno-d13', label: 'FLASK :5000', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Define /on and /off endpoints' }, { id: 'c2', label: 'Bind host=0.0.0.0' }, { id: 'c3', label: 'Toggle LED from browser' }]
  },
  {
    id: 35, board: 'rpi', codeNumber: '08', title: 'SQLite Data Logger', category: 'Storage', tag: 'Intermediate',
    image: imgPot, imageAlt: 'Raspberry Pi logging sensor readings into a local SQLite database',
    realWorldIdea: 'Long-term greenhouse logs, energy meters, and laboratory experiment archives.',
    experimentPrompt: 'Query the last 10 rows and compute the rolling average reading.',
    steps: ['Create a readings table with timestamp and value columns.', 'Insert parameterized rows every interval and commit safely.', 'Export CSV reports anytime with sqlite3 CLI.'],
    description: 'Record timestamped hardware sensor data locally into a crash-safe SQLite database on Raspberry Pi.',
    overview: 'SQLite requires zero server setup and handles millions of embedded sensor rows reliably.',
    pinoutNotes: 'Writes directly to the SD card or attached USB SSD.',
    specifications: [{ key: 'Database', val: 'SQLite 3' }, { key: 'Schema', val: 'ts, sensor, val' }, { key: 'Export', val: 'CSV / JSON' }],
    sketch: `import sqlite3, time\nconn = sqlite3.connect("lab.db")\nconn.execute("CREATE TABLE IF NOT EXISTS logs (ts REAL, val REAL)")\nconn.execute("INSERT INTO logs VALUES (?, ?)", (time.time(), 24.8))\nconn.commit()\nprint(conn.execute("SELECT COUNT(*) FROM logs").fetchone())`,
    defaultComponents: [
      { type: 'led', id: 'led_35', color: 0x3b82f6, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_35', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#3b82f6' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r35', anchorId: 'uno-gnd-top', label: 'SQLITE DB', align: 'left', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Create logs table schema' }, { id: 'c2', label: 'Insert parameterized row' }, { id: 'c3', label: 'Commit & query count' }]
  },
  {
    id: 36, board: 'rpi', codeNumber: '09', title: 'Cron Task Automation', category: 'Linux Ops', tag: 'Beginner',
    image: imgButton, imageAlt: 'Raspberry Pi scheduling automated Python scripts with cron',
    realWorldIdea: 'Nightly backups, sunrise grow-light schedules, and daily weather summaries.',
    experimentPrompt: 'Schedule a script every 5 minutes and redirect stdout to a log file.',
    steps: ['Write an executable Python script with #!/usr/bin/env python3.', 'Open crontab -e and add the 5-field schedule expression.', 'Verify runs in /var/log/syslog or your custom log file.'],
    description: 'Automate recurring hardware scripts on Raspberry Pi reliably with Linux cron jobs.',
    overview: 'Cron runs tasks cleanly in the background at exact wall-clock intervals without leaving a terminal open.',
    pinoutNotes: 'Use absolute paths for Python binaries and log files inside crontab.',
    specifications: [{ key: 'Scheduler', val: 'crontab (5-field)' }, { key: 'Format', val: 'min hr dom mon dow' }, { key: 'Boot Hook', val: '@reboot' }],
    sketch: `# Run Ardence logger every 5 minutes\n# Edit with: crontab -e\n*/5 * * * * /usr/bin/python3 /home/pi/log_sensor.py >> /home/pi/lab.log 2>&1\n@reboot /usr/bin/python3 /home/pi/boot_led.py`,
    defaultComponents: [
      { type: 'led', id: 'led_36', color: 0xf59e0b, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_36', resistance: 330, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r36', anchorId: 'uno-d13', label: 'CRON JOB', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Use absolute binary path' }, { id: 'c2', label: 'Add 5-field schedule' }, { id: 'c3', label: 'Redirect output to log' }]
  },
  {
    id: 37, board: 'rpi', codeNumber: '10', title: 'Edge OpenCV Detector', category: 'Edge AI', tag: 'Maker Pro',
    image: imgBuzzer, imageAlt: 'Raspberry Pi 4 running real-time OpenCV contour detection',
    realWorldIdea: 'Smart sorting conveyors, lane-following robots, and touchless object counters.',
    experimentPrompt: 'Tune HSV color thresholds to isolate a bright red or teal marker object.',
    steps: ['Capture a frame using OpenCV VideoCapture(0).', 'Convert BGR to HSV and apply cv2.inRange color masking.', 'Highlight the largest contour and trigger GPIO when detected.'],
    description: 'Run real-time computer vision directly at the edge on Raspberry Pi 4 using Python and OpenCV.',
    overview: 'HSV color space separates hue from lighting brightness, making object tracking far more robust than raw RGB.',
    pinoutNotes: 'Pi 4 quad-core Cortex-A72 handles 640×480 HSV contour tracking smoothly.',
    specifications: [{ key: 'Library', val: 'OpenCV (cv2)' }, { key: 'Resolution', val: '640×480 @ 20+ FPS' }, { key: 'Pipeline', val: 'BGR → HSV → Mask' }],
    sketch: `import cv2\ncap = cv2.VideoCapture(0)\nret, frame = cap.read()\nhsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)\nmask = cv2.inRange(hsv, (85, 100, 80), (105, 255, 255))\nprint("Matched pixels:", cv2.countNonZero(mask))`,
    defaultComponents: [
      { type: 'led', id: 'led_37', color: 0x10b981, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'buzzer', id: 'buz_37', pinAnchors: ['bb-h-22', 'bb-h-24'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-14', color: '#10b981' },
      { from: 'uno-d2', to: 'bb-h-22', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-r37', anchorId: 'uno-d13', label: 'OPENCV AI', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Capture camera frame' }, { id: 'c2', label: 'Convert BGR to HSV' }, { id: 'c3', label: 'Count masked pixels' }]
  },
  // ======================== SIM800L GSM (+7 → 10) ========================
  {
    id: 38, board: 'gsm', codeNumber: '04', title: 'AT Command Diagnostics', category: 'Modem Basics', tag: 'Beginner',
    image: imgUno, imageAlt: 'SIM800L GSM modem answering AT diagnostic commands',
    realWorldIdea: 'Verifying cellular registration, SIM readiness, and signal bars before deployment.',
    experimentPrompt: 'Check AT+CSQ signal quality — values above 15 indicate solid coverage.',
    steps: ['Connect UART TX/RX at 9600 baud (with a 3.3V divider on SIM800L RX).', 'Send AT and confirm OK response.', 'Query AT+CSQ (signal), AT+CREG? (network), and AT+CPIN? (SIM).'],
    description: 'Run a full health diagnostic checklist on the SIM800L modem using standard AT commands.',
    overview: 'Every cellular project starts by confirming power stability, SIM lock status, signal strength, and registration.',
    pinoutNotes: 'SIM800L runs at 3.7–4.2 V (NOT 5 V!) and draws up to 2 A TX bursts.',
    specifications: [{ key: 'Baud Rate', val: '9600 bps (8N1)' }, { key: 'Supply', val: '4.0V @ 2A peak' }, { key: 'Bands', val: 'Quad-band GSM' }],
    sketch: `// Send diagnostic AT sequence over Serial1\nvoid setup() {\n  Serial.begin(9600); Serial1.begin(9600);\n  Serial1.println("AT");\n  Serial1.println("AT+CPIN?");\n  Serial1.println("AT+CSQ");\n  Serial1.println("AT+CREG?");\n}\nvoid loop() { while (Serial1.available()) Serial.write(Serial1.read()); }`,
    defaultComponents: [
      { type: 'led', id: 'led_38', color: 0x10b981, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_38', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#ef4444' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g38', anchorId: 'uno-d13', label: 'UART TX/RX', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Verify AT → OK response' }, { id: 'c2', label: 'Read AT+CSQ signal quality' }, { id: 'c3', label: 'Confirm AT+CREG? home net' }]
  },
  {
    id: 39, board: 'gsm', codeNumber: '05', title: 'GPRS HTTP Telemetry', category: 'Data Link', tag: 'Intermediate',
    image: imgPot, imageAlt: 'SIM800L uploading off-grid sensor data over GPRS HTTP',
    realWorldIdea: 'Remote river-level stations, rural solar farms, and shipping container trackers.',
    experimentPrompt: 'Replace the demo URL with your webhook and verify HTTP 200 status.',
    steps: ['Configure APN settings with AT+SAPBR.', 'Initialize HTTP engine (AT+HTTPINIT) and set target URL.', 'Fire GET request (AT+HTTPACTION=0) and read payload.'],
    description: 'Push off-grid sensor readings to any cloud HTTP endpoint over GSM/GPRS with zero Wi-Fi.',
    overview: 'Even in remote fields far from routers, cellular GPRS lets small sensors report telemetry reliably.',
    pinoutNotes: 'Always close the HTTP session (AT+HTTPTERM) to prevent modem memory leaks.',
    specifications: [{ key: 'Mode', val: 'GPRS Class 12' }, { key: 'Command', val: 'AT+HTTPACTION=0' }, { key: 'Max Data', val: '85.6 kbps' }],
    sketch: `// Minimal GPRS HTTP GET sequence\n// AT+SAPBR=3,1,"APN","internet"\n// AT+SAPBR=1,1\n// AT+HTTPINIT\n// AT+HTTPPARA="URL","http://example.com/api?t=26"\n// AT+HTTPACTION=0\nvoid setup() { Serial.begin(9600); }\nvoid loop() {}`,
    defaultComponents: [
      { type: 'potentiometer', id: 'pot_39', pinAnchors: ['bb-i-18', 'bb-i-19', 'bb-i-20'] },
      { type: 'led', id: 'led_39', color: 0xf59e0b, pinAnchors: ['bb-e-14', 'bb-e-16'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-i-18', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-a-14', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g39', anchorId: 'uno-d13', label: 'GPRS HTTP', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Set carrier APN' }, { id: 'c2', label: 'Open SAPBR bearer' }, { id: 'c3', label: 'Send HTTPACTION=0' }]
  },
  {
    id: 40, board: 'gsm', codeNumber: '06', title: 'Emergency Voice Call', category: 'Alerts', tag: 'Intermediate',
    image: imgBuzzer, imageAlt: 'SIM800L dialing an emergency voice alert number',
    realWorldIdea: 'Medical panic buttons, cold-storage alarms, and rural pump failure callers.',
    experimentPrompt: 'Auto-hang up after 15 seconds using ATH to avoid voicemail charges.',
    steps: ['Debounce the emergency trigger button.', 'Issue ATD+91XXXXXXXXXX; (note the trailing semicolon for voice!).', 'Hang up cleanly with ATH after the alert ring window.'],
    description: 'Trigger an instant cellular voice ring alert when a critical sensor or panic button trips.',
    overview: 'Unlike SMS messages that can go unnoticed in silent pockets, a ringing voice call gets immediate attention.',
    pinoutNotes: 'Trailing semicolon `;` in ATD selects voice call mode instead of data call.',
    specifications: [{ key: 'Dial Command', val: 'ATD<num>;' }, { key: 'Hangup', val: 'ATH' }, { key: 'Speaker Out', val: 'SPKP / SPKN' }],
    sketch: `void placeAlertCall() {\n  Serial1.println("ATD+911234567890;");\n  delay(15000);\n  Serial1.println("ATH");\n}\nvoid setup() { Serial1.begin(9600); }\nvoid loop() {}`,
    defaultComponents: [
      { type: 'button', id: 'btn_40', pinAnchors: ['bb-e-20', 'bb-e-22', 'bb-f-20', 'bb-f-22'] },
      { type: 'buzzer', id: 'buz_40', pinAnchors: ['bb-h-12', 'bb-h-14'] }
    ],
    defaultWires: [
      { from: 'uno-d2', to: 'bb-a-20', color: '#ef4444' },
      { from: 'uno-d13', to: 'bb-h-12', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-h-14', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g40', anchorId: 'uno-d13', label: 'ATD CALL', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Format E.164 phone number' }, { id: 'c2', label: 'Keep trailing semicolon' }, { id: 'c3', label: 'Hang up safely with ATH' }]
  },
  {
    id: 41, board: 'gsm', codeNumber: '07', title: 'GPS + GSM Tracker', category: 'Telemetry', tag: 'Maker Pro',
    image: imgServo, imageAlt: 'Combined GPS receiver and SIM800L cellular asset tracker',
    realWorldIdea: 'Bicycle anti-theft trackers, school bus locators, and drone recovery beacons.',
    experimentPrompt: 'Format the coordinates into a clickable Google Maps URL inside the SMS body.',
    steps: ['Parse $GPRMC NMEA sentences from the GPS module for lat/lon.', 'Format a compact https://maps.google.com/?q=lat,lon string.', 'Transmit the link over SMS on request or geofence breach.'],
    description: 'Combine live GPS coordinates with SIM800L SMS to build a real-world cellular asset tracker.',
    overview: 'Two lightweight serial streams (GPS RX + GSM TX/RX) turn any microcontroller into a standalone tracker.',
    pinoutNotes: 'Keep GPS patch antenna facing upward away from the GSM helical coil.',
    specifications: [{ key: 'GPS Format', val: 'NMEA 0183 ($GPRMC)' }, { key: 'Alert Link', val: 'Maps URL via SMS' }, { key: 'Update Rate', val: '1 Hz fix' }],
    sketch: `void sendLocationSms(float lat, float lon) {\n  Serial1.println("AT+CMGF=1");\n  Serial1.println("AT+CMGS=\\"+911234567890\\"");\n  Serial1.print("https://maps.google.com/?q=");\n  Serial1.print(lat, 5); Serial1.print(","); Serial1.println(lon, 5);\n  Serial1.write(26); // Ctrl+Z to send\n}\nvoid setup() { Serial1.begin(9600); }\nvoid loop() {}`,
    defaultComponents: [
      { type: 'led', id: 'led_41', color: 0x3b82f6, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_41', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#3b82f6' },
      { from: 'uno-d2', to: 'bb-a-14', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g41', anchorId: 'uno-d13', label: 'GPS + GSM', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Parse lat/lon coordinates' }, { id: 'c2', label: 'Build Maps URL string' }, { id: 'c3', label: 'Terminate SMS with Ctrl+Z (26)' }]
  },
  {
    id: 42, board: 'gsm', codeNumber: '08', title: 'SMS Command Parser', category: 'Remote Control', tag: 'Intermediate',
    image: imgButton, imageAlt: 'SIM800L parsing incoming SMS commands to control a relay',
    realWorldIdea: 'Turning on farm irrigation pumps or rebooting remote gateways with a text message.',
    experimentPrompt: 'Add a sender-number whitelist check before executing any command.',
    steps: ['Switch SMS to text mode (AT+CMGF=1) and enable live notifications (AT+CNMI=2,2).', 'Read incoming lines into a String buffer.', 'Match keywords like "PUMP ON" or "STATUS" to control GPIO pins.'],
    description: 'Control real hardware anywhere in the world simply by texting commands to your SIM800L.',
    overview: 'Incoming SMS commands require zero mobile apps, zero cloud bills, and work even on 2G rural towers.',
    pinoutNotes: 'Always verify the sender phone number before driving high-power relays.',
    specifications: [{ key: 'Mode', val: 'AT+CMGF=1 (Text)' }, { key: 'Push Mode', val: 'AT+CNMI=2,2' }, { key: 'Security', val: 'Whitelist sender' }],
    sketch: `void setup() {\n  Serial1.begin(9600); pinMode(13, OUTPUT);\n  Serial1.println("AT+CMGF=1");\n  Serial1.println("AT+CNMI=2,2,0,0,0");\n}\nvoid loop() {\n  if (Serial1.available()) {\n    String msg = Serial1.readString();\n    if (msg.indexOf("ON") >= 0) digitalWrite(13, HIGH);\n    if (msg.indexOf("OFF") >= 0) digitalWrite(13, LOW);\n  }\n}`,
    defaultComponents: [
      { type: 'led', id: 'led_42', color: 0x10b981, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_42', resistance: 220, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-10', color: '#10b981' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g42', anchorId: 'uno-d13', label: 'SMS CMD', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Enable AT+CMGF=1 text mode' }, { id: 'c2', label: 'Enable live CNMI push' }, { id: 'c3', label: 'Parse ON / OFF keywords' }]
  },
  {
    id: 43, board: 'gsm', codeNumber: '09', title: 'Power Rail Buffering', category: 'Hardware Design', tag: 'Maker Pro',
    image: imgBlink, imageAlt: 'Bulk decoupling capacitor stabilizing SIM800L 2A transmit spikes',
    realWorldIdea: 'Eliminating random SIM800L brownout resets in every field-deployed cellular PCB.',
    experimentPrompt: 'Check VCC with an oscilloscope during registration to spot voltage sag.',
    steps: ['Place a 1000 µF low-ESR electrolytic capacitor right across VCC and GND.', 'Add a 100 nF ceramic bypass capacitor in parallel for high-frequency spikes.', 'Use a dedicated 2A buck converter (LM2596) set to 4.0 V — never the Arduino 5V pin.'],
    description: 'Stop mysterious SIM800L reboot loops by mastering bulk capacitance and 2 A burst power rails.',
    overview: 'GSM TDMA transmission bursts pull up to 2 A for 577 µs. Thin breadboard wires drop voltage enough to reset the modem.',
    pinoutNotes: 'Target 4.0 V nominal (operating window 3.4 V – 4.4 V).',
    specifications: [{ key: 'Burst Current', val: '2.0 A / 577 µs' }, { key: 'Bulk Cap', val: '1000 µF low-ESR' }, { key: 'Bypass Cap', val: '100 nF ceramic' }],
    sketch: `// Hardware lab: monitor modem uptime after adding 1000uF cap\nunsigned long startMs;\nvoid setup() { Serial.begin(9600); startMs = millis(); }\nvoid loop() {\n  Serial.print("Uptime (s): ");\n  Serial.println((millis() - startMs) / 1000);\n  delay(5000);\n}`,
    defaultComponents: [
      { type: 'led', id: 'led_43', color: 0xef4444, pinAnchors: ['bb-e-14', 'bb-e-16'] },
      { type: 'resistor', id: 'res_43', resistance: 330, pinAnchors: ['bb-d-10', 'bb-d-14'] }
    ],
    defaultWires: [
      { from: 'uno-5v', to: 'bb-a-10', color: '#ef4444' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g43', anchorId: 'uno-gnd-top', label: '1000µF CAP', align: 'left', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Use dedicated 4.0V 2A rail' }, { id: 'c2', label: 'Add 1000 µF bulk capacitor' }, { id: 'c3', label: 'Verify zero brownout resets' }]
  },
  {
    id: 44, board: 'gsm', codeNumber: '10', title: 'Low-Signal Watchdog', category: 'Reliability', tag: 'Maker Pro',
    image: imgUno, imageAlt: 'SIM800L watchdog resetting modem automatically after signal drop',
    realWorldIdea: 'Unattended mountain stations and solar buoys that self-heal after tower outages.',
    experimentPrompt: 'Pulse the RST pin LOW for 200 ms after 3 consecutive failed AT checks.',
    steps: ['Track consecutive AT / CREG? failures in a counter.', 'When failures exceed 3, toggle the modem RST pin LOW for 200 ms.', 'Re-initialize SMS/GPRS state cleanly after reboot.'],
    description: 'Make off-grid cellular nodes self-healing with a smart AT heartbeat and hardware reset watchdog.',
    overview: 'Remote hardware must recover without human intervention when cell towers cycle or weather degrades RF links.',
    pinoutNotes: 'Drive SIM800L RST pin through a transistor or open-drain output.',
    specifications: [{ key: 'Timeout', val: '3 failed heartbeats' }, { key: 'Reset Pulse', val: '200 ms active-LOW' }, { key: 'Recovery', val: 'Automatic re-reg' }],
    sketch: `int failCount = 0;\nconst int RST_PIN = 7;\nvoid resetModem() {\n  digitalWrite(RST_PIN, LOW); delay(200);\n  digitalWrite(RST_PIN, HIGH); failCount = 0;\n}\nvoid setup() { pinMode(RST_PIN, OUTPUT); digitalWrite(RST_PIN, HIGH); }\nvoid loop() { if (failCount >= 3) resetModem(); delay(5000); }`,
    defaultComponents: [
      { type: 'button', id: 'btn_44', pinAnchors: ['bb-e-20', 'bb-e-22', 'bb-f-20', 'bb-f-22'] },
      { type: 'led', id: 'led_44', color: 0xf59e0b, pinAnchors: ['bb-e-14', 'bb-e-16'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-14', color: '#f59e0b' },
      { from: 'uno-gnd-top', to: 'bb-a-16', color: '#334155' }
    ],
    recommendedBadges: [{ id: 'b-g44', anchorId: 'uno-d13', label: 'RST WATCHDOG', align: 'right', yOffset: 0.1 }],
    checks: [{ id: 'c1', label: 'Track AT heartbeat failures' }, { id: 'c2', label: 'Pulse RST LOW 200 ms' }, { id: 'c3', label: 'Re-register after recovery' }]
  }
];
