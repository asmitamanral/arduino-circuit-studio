/**
 * Lesson Curriculum and Project Definitions
 * Detailed guide, starter sketches, interactive wiring requirements, and hardware setups.
 */

export const LESSONS = [
  {
    id: 1,
    codeNumber: '01',
    title: 'Meet the Uno',
    category: 'Board tour',
    tag: 'BEGINNER',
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
      { id: 'b-uno-d13', anchorId: 'uno-d13', label: 'PIN 13' },
      { id: 'b-uno-gnd', anchorId: 'uno-gnd-top', label: 'GND' },
      { id: 'b-uno-led', anchorId: 'uno-d13', label: 'BUILT-IN LED' }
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
    tag: 'BEGINNER',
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
      { type: 'resistor', id: 'res_1', resistance: 220, pinAnchors: ['bb-d-12', 'bb-d-16'] },
      { type: 'led', id: 'led_1', color: 0xef4444, pinAnchors: ['bb-e-16', 'bb-e-18'] }
    ],
    defaultWires: [
      { from: 'uno-d13', to: 'bb-a-12', color: '#e4a966' },
      { from: 'uno-gnd-top', to: 'bb-a-18', color: '#334155' }
    ],
    recommendedBadges: [
      { id: 'b-gnd', anchorId: 'uno-gnd-top', label: 'GND' },
      { id: 'b-d13', anchorId: 'uno-d13', label: 'PIN 13' },
      { id: 'b-led', anchorId: 'bb-e-18', label: 'LED' },
      { id: 'b-res', anchorId: 'bb-d-12', label: 'RESISTOR' }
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
    tag: 'INTERMEDIATE',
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
      { from: 'uno-d13', to: 'bb-a-12', color: '#e4a966' },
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
    tag: 'INTERMEDIATE',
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
      { from: 'uno-d13', to: 'bb-a-12', color: '#e4a966' },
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
    tag: 'SOUND',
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
    tag: 'ROBOTICS',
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
      { from: 'uno-d9', to: 'bb-j-8', color: '#e4a966' }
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
  }
];
