import { Workspace3D } from './three/workspace.js';
import { Netlist } from './circuit/netlist.js';
import { ArduinoEngine } from './sim/arduino.js';
import { SoundManager } from './audio/audio.js';
import { LESSONS } from './lessons/lessonData.js';

// Application State
let currentLessonIndex = 1; // Default to Lesson 2: Blink an LED
let activeTab = 'overview';
let activeColor = '#f59e0b';
let activeTool = 'select';
let soundEnabled = true;
let activeResistance = 220;
let activeToneFreq = 0;
let activeServoAngle = 0;

// Multimeter Probe State
let dmmProbeA = null;
let dmmProbeB = null;

// Oscilloscope Buffer
const scopeCanvas = document.getElementById('scopeCanvas');
const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;
const scopeData = new Array(80).fill(0);
let currentVoltageSample = 0;

// DOM Elements
const canvasContainer = document.getElementById('canvas3d-container');
const badgesOverlay = document.getElementById('badges-overlay');
const hoverCard = document.getElementById('hoverCard');
const hoverTitle = document.getElementById('hoverTitle');
const hoverDescription = document.getElementById('hoverDescription');
const wireActionCard = document.getElementById('wireActionCard');
const deleteSelectedWireBtn = document.getElementById('deleteSelectedWireBtn');
const dmmStatusBox = document.getElementById('dmmStatusBox');
const dmmReadout = document.getElementById('dmmReadout');
const lessonsTrack = document.getElementById('lessonsTrack');
const sketchEditor = document.getElementById('sketchEditor');
const lineNumbersEl = document.getElementById('lineNumbers');
const runSimulationBtn = document.getElementById('runSimulationBtn');
const playIcon = document.getElementById('playIcon');
const playLabel = document.getElementById('playLabel');
const serialConsole = document.getElementById('serialConsole');
const checksList = document.getElementById('checksList');
const checksCount = document.getElementById('checksCount');
const lessonHeroImg = document.getElementById('lessonHeroImg');
const lessonHeroFallback = document.getElementById('lessonHeroFallback');
const lessonMetaLine = document.getElementById('lessonMetaLine');
const lessonHeadline = document.getElementById('lessonHeadline');
const lessonRealWorld = document.getElementById('lessonRealWorld');
const lessonDescription = document.getElementById('lessonDescription');
const featuresList = document.getElementById('featuresList');
const interactiveConceptLab = document.getElementById('interactiveConceptLab');
const interactiveTweaksCard = document.getElementById('interactiveTweaksCard');
const soundToggleBtn = document.getElementById('soundToggleBtn');
const delaySlider = document.getElementById('delaySlider');
const delayDisplay = document.getElementById('delayDisplay');
const speedSelect = document.getElementById('speedSelect');
const scopeTitle = document.getElementById('scopeTitle');
const scopeMetrics = document.getElementById('scopeMetrics');
const copyCodeBtn = document.getElementById('copyCodeBtn');
const buildCoachBar = document.getElementById('buildCoachBar');
const buildCoachStatus = document.getElementById('buildCoachStatus');
const buildCoachText = document.getElementById('buildCoachText');
const hintStepBtn = document.getElementById('hintStepBtn');
const blankBenchBtn = document.getElementById('blankBenchBtn');
const autoWireBtn = document.getElementById('autoWireBtn');
const rotatePartBtn = document.getElementById('rotatePartBtn');
const componentActionCard = document.getElementById('componentActionCard');
const selectedCompLabel = document.getElementById('selectedCompLabel');
const flipCompBtn = document.getElementById('flipCompBtn');
const cycleCompBtn = document.getElementById('cycleCompBtn');
const deleteSelectedCompBtn = document.getElementById('deleteSelectedCompBtn');

// Crisp SVG Icon Helpers
const ICONS = {
  board: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="2"/><rect x="8" y="9" width="8" height="6" rx="1"/><path d="M9 5V3M15 5V3M9 21v-2M15 21v-2"/></svg>`,
  led: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14v5M15 14v5"/><path d="M7 14h10v-3a5 5 0 0 0-10 0v3z"/><path d="M6 14h12"/></svg>`,
  button: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="12" cy="12" r="3.2"/></svg>`,
  knob: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11" r="6"/><path d="M12 11l2.8-3.2"/><path d="M8 20v-2M12 20v-2M16 20v-2"/></svg>`,
  buzzer: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/></svg>`,
  servo: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="12" height="11" rx="2"/><circle cx="13" cy="6" r="2.2"/><path d="M13 6h7"/></svg>`,
  bolt: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 10-12h-7z"/></svg>`,
  resistor: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-4 3 8 3-8 3 8 2-4h4"/></svg>`,
  clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  spec: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>`,
  play: `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
  stop: `<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>`,
  soundOn: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
};

const LESSON_ICON_MAP = {
  1: ICONS.board,
  2: ICONS.led,
  3: ICONS.button,
  4: ICONS.knob,
  5: ICONS.buzzer,
  6: ICONS.servo
};

// Initialize Core Subsystems
const soundManager = new SoundManager();
const netlist = new Netlist();
const arduinoEngine = new ArduinoEngine(netlist, soundManager);
const workspace = new Workspace3D(canvasContainer);

// Dynamic Line Numbers for Code Editor
function updateLineNumbers() {
  if (!lineNumbersEl || !sketchEditor) return;
  const lineCount = Math.max(1, sketchEditor.value.split('\n').length);
  let html = '';
  for (let i = 1; i <= lineCount; i++) {
    html += `<div>${i}</div>`;
  }
  lineNumbersEl.innerHTML = html;
}

if (sketchEditor) {
  sketchEditor.addEventListener('input', () => {
    updateLineNumbers();
    if (arduinoEngine.isRunning) {
      arduinoEngine.setSketch(sketchEditor.value);
    }
  });
  sketchEditor.addEventListener('scroll', () => {
    if (lineNumbersEl) {
      lineNumbersEl.scrollTop = sketchEditor.scrollTop;
    }
  });
}

const clockDateEl = document.getElementById('clockDate');
const clockTimeEl = document.getElementById('clockTime');

function updateClock() {
  const now = new Date();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = months[now.getMonth()];
  const day = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();
  const timeStr = now.toTimeString().split(' ')[0];
  if (clockDateEl) clockDateEl.textContent = `${month} ${day}, ${year}`;
  if (clockTimeEl) clockTimeEl.textContent = timeStr;
}
setInterval(updateClock, 1000);
updateClock();

// 1. Render Illustrated Lesson Gallery Carousel
function renderCarousel() {
  lessonsTrack.innerHTML = '';

  LESSONS.forEach((lesson, index) => {
    const card = document.createElement('button');
    card.className = `lesson-card ${index === currentLessonIndex ? 'active' : ''}`;

    const thumbWrap = document.createElement('span');
    thumbWrap.className = 'lesson-thumb-wrap';

    const img = document.createElement('img');
    img.className = 'lesson-thumb-img';
    img.src = lesson.image;
    img.alt = lesson.imageAlt;
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => {
      thumbWrap.innerHTML = LESSON_ICON_MAP[lesson.id] || ICONS.bolt;
    };
    thumbWrap.appendChild(img);

    const info = document.createElement('div');
    info.className = 'card-info';
    info.innerHTML = `
      <span class="card-title">${lesson.codeNumber}. ${lesson.title}</span>
      <span class="card-subtitle">${lesson.category}</span>
    `;

    card.appendChild(thumbWrap);
    card.appendChild(info);

    card.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      selectLesson(index);
    });

    lessonsTrack.appendChild(card);
  });

  const progressPercent = Math.round(((currentLessonIndex + 1) / LESSONS.length) * 100);
  document.getElementById('curriculumProgressFill').style.width = `${progressPercent}%`;
  document.getElementById('curriculumProgressText').textContent = `${currentLessonIndex + 1} / ${LESSONS.length}`;
}

// 2. Select & Load Lesson
function selectLesson(index) {
  if (arduinoEngine.isRunning) {
    stopSimulation();
  }

  currentLessonIndex = index;
  activeToneFreq = 0;
  activeServoAngle = 0;
  renderCarousel();

  const lesson = LESSONS[index];

  // Update Hero Illustrated Card (with safe fallback)
  if (lessonHeroImg && lessonHeroFallback) {
    lessonHeroImg.style.display = 'block';
    lessonHeroFallback.style.display = 'none';
    lessonHeroFallback.innerHTML = LESSON_ICON_MAP[lesson.id] || ICONS.board;
    lessonHeroImg.onerror = () => {
      lessonHeroImg.style.display = 'none';
      lessonHeroFallback.style.display = 'flex';
    };
    lessonHeroImg.src = lesson.image;
    lessonHeroImg.alt = lesson.imageAlt;
  }

  lessonMetaLine.textContent = `Lesson ${lesson.codeNumber} · ${lesson.category} · ${lesson.tag}`;
  lessonHeadline.textContent = lesson.title;
  lessonRealWorld.textContent = lesson.realWorldIdea;
  lessonDescription.textContent = lesson.description;

  // Update Oscilloscope label per lesson
  if (scopeTitle) {
    if (lesson.id === 5) scopeTitle.textContent = 'Oscilloscope · Pin 8 Tone';
    else if (lesson.id === 6) scopeTitle.textContent = 'Oscilloscope · Pin 9 PWM';
    else scopeTitle.textContent = 'Oscilloscope · Pin 13';
  }

  // Show tweaks section primarily for LED / Resistor / Blink lessons
  if (interactiveTweaksCard) {
    interactiveTweaksCard.style.display = [1, 2, 3, 4].includes(lesson.id) ? 'flex' : 'none';
  }

  sketchEditor.value = lesson.sketch;
  updateLineNumbers();

  loadLessonHardware(lesson);

  if (lesson.recommendedBadges) {
    workspace.setBadges(lesson.recommendedBadges);
  }

  renderTabContent();
  renderConceptLab();

  if (lesson.id === 1) {
    showHoverCard('ATmega328P', 'The 8-bit microcontroller that runs your code, controls the I/O pins, and executes instructions at 16 MHz.');
  } else if (lesson.id === 2) {
    showHoverCard('LED & 220Ω Resistor', 'Current flows from Pin 13 through the current-limiting resistor and forward-biased diode to Ground.');
  } else if (lesson.id === 3) {
    showHoverCard('Momentary Pushbutton', 'Pulls input Pin 2 LOW when pressed; internal pull-up resistor keeps pin HIGH when unpressed.');
  } else {
    showHoverCard(lesson.title, lesson.description);
  }

  updateCircuitChecks();
}

function loadLessonHardware(lesson) {
  workspace.cancelPlacement(false);
  workspace.clearWiringHint();
  workspace.clearAllWires();
  workspace.clearAllComponents();
  netlist.clearWires();
  netlist.clearComponents();
  wireActionCard.style.display = 'none';
  if (componentActionCard) componentActionCard.style.display = 'none';
  if (blankBenchBtn) blankBenchBtn.classList.remove('active-mode');
  if (rotatePartBtn) rotatePartBtn.style.display = 'none';

  if (lesson.defaultComponents) {
    lesson.defaultComponents.forEach(c => {
      const compObj = workspace.addComponent(c.type, c);
      if (c.type === 'resistor' && c.resistance) {
        activeResistance = c.resistance;
      }
      netlist.addComponent({
        id: c.id,
        type: c.type,
        resistance: c.resistance,
        pinAnchors: c.pinAnchors,
        meshObj: compObj
      });
    });
  }

  if (lesson.defaultWires) {
    lesson.defaultWires.forEach(w => {
      const wireObj = workspace.addWire(w.from, w.to, w.color);
      netlist.addWire(w.from, w.to, w.color, wireObj?.id);
    });
  }
}

// 3. Interactive SVG Circuit Schematic Builder
function buildLessonSchematicSvg(lesson) {
  const activeStroke = arduinoEngine.isRunning ? '#0f8b8d' : '#7d6d5f';

  if (lesson.id === 1) {
    return `
      <svg class="diagram-svg" viewBox="0 0 340 112" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="12" y="14" width="124" height="84" rx="10" fill="#2e5ec4" stroke="#2a211b" stroke-width="1.6"/>
        <text x="26" y="42" fill="#fff" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">Arduino Uno</text>
        <text x="26" y="58" fill="#dbeafe" font-family="JetBrains Mono, monospace" font-size="9.5">ATmega328P · 16MHz</text>
        <circle cx="114" cy="72" r="6" fill="#f59e0b" stroke="#fff" stroke-width="1.4"/>
        <text x="26" y="76" fill="#fde68a" font-family="JetBrains Mono, monospace" font-size="9">Pin 13 → L LED</text>
        <path d="M136 42 H214" stroke="#0f8b8d" stroke-width="2.4" stroke-dasharray="5 4"/>
        <rect x="214" y="20" width="114" height="72" rx="10" fill="#fff" stroke="#dfd1b8" stroke-width="1.5"/>
        <text x="226" y="44" fill="#2a211b" font-family="Plus Jakarta Sans, sans-serif" font-size="10.5" font-weight="700">Internal Path</text>
        <text x="226" y="61" fill="#5c4d42" font-family="DM Sans, sans-serif" font-size="9.5">D13 → 1kΩ → Amber LED</text>
        <text x="226" y="76" fill="#5c4d42" font-family="DM Sans, sans-serif" font-size="9.5">Returns to GND (0V)</text>
      </svg>
    `;
  }

  if (lesson.id === 2 || lesson.id === 4) {
    const srcLabel = lesson.id === 4 ? 'A0 Knob + D13' : 'Pin 13 (5V)';
    return `
      <svg class="diagram-svg" viewBox="0 0 340 108" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="30" width="76" height="44" rx="8" fill="#2e5ec4" stroke="#2a211b" stroke-width="1.5"/>
        <text x="19" y="50" fill="#fff" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700">${srcLabel}</text>
        <text x="19" y="63" fill="#dbeafe" font-family="JetBrains Mono, monospace" font-size="8.5">Output</text>
        <path d="M86 52 H112" stroke="#f59e0b" stroke-width="2.5"/>
        <path d="M112 52 l5 -8 l7 16 l7 -16 l7 16 l7 -16 l5 8" stroke="#92400e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="115" y="84" fill="#5c4d42" font-family="JetBrains Mono, monospace" font-size="9">${activeResistance >= 1000 ? `${activeResistance / 1000}kΩ` : `${activeResistance}Ω`}</text>
        <path d="M150 52 H186" stroke="#0f8b8d" stroke-width="2.5"/>
        <polygon points="186,39 186,65 210,52" fill="#ef4444" fill-opacity="0.22" stroke="#dc2626" stroke-width="2"/>
        <line x1="212" y1="39" x2="212" y2="65" stroke="#dc2626" stroke-width="2.2"/>
        <text x="187" y="84" fill="#5c4d42" font-family="JetBrains Mono, monospace" font-size="9">LED</text>
        <path d="M212 52 H260" stroke="#334155" stroke-width="2.5"/>
        <rect x="260" y="34" width="68" height="36" rx="8" fill="#334155"/>
        <text x="275" y="56" fill="#fff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">GND 0V</text>
      </svg>
    `;
  }

  if (lesson.id === 3) {
    return `
      <svg class="diagram-svg" viewBox="0 0 340 108" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="28" width="84" height="48" rx="8" fill="#2e5ec4" stroke="#2a211b" stroke-width="1.5"/>
        <text x="20" y="49" fill="#fff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Pin 2</text>
        <text x="20" y="63" fill="#dbeafe" font-family="JetBrains Mono, monospace" font-size="8.5">INPUT_PULLUP</text>
        <path d="M94 52 H144" stroke="#3b82f6" stroke-width="2.5"/>
        <circle cx="148" cy="52" r="4" fill="#2a211b"/>
        <line x1="152" y1="50" x2="184" y2="36" stroke="#dc2626" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="188" cy="52" r="4" fill="#2a211b"/>
        <text x="142" y="84" fill="#5c4d42" font-family="JetBrains Mono, monospace" font-size="9">Pushbutton</text>
        <path d="M192 52 H256" stroke="#334155" stroke-width="2.5"/>
        <rect x="256" y="34" width="72" height="36" rx="8" fill="#334155"/>
        <text x="272" y="56" fill="#fff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">GND 0V</text>
      </svg>
    `;
  }

  if (lesson.id === 5) {
    return `
      <svg class="diagram-svg" viewBox="0 0 340 108" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="10" y="30" width="84" height="44" rx="8" fill="#2e5ec4" stroke="#2a211b" stroke-width="1.5"/>
        <text x="21" y="50" fill="#fff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">Pin 8</text>
        <text x="21" y="63" fill="#dbeafe" font-family="JetBrains Mono, monospace" font-size="8.5">tone() Wave</text>
        <path d="M94 52 H146" stroke="#8b5cf6" stroke-width="2.5"/>
        <circle cx="176" cy="52" r="24" fill="#fff" stroke="#2a211b" stroke-width="2"/>
        <circle cx="176" cy="52" r="7" fill="#2a211b"/>
        <path d="M176 22 Q186 14 196 22" stroke="${activeStroke}" stroke-width="1.8" fill="none"/>
        <path d="M170 15 Q186 4 202 15" stroke="${activeStroke}" stroke-width="1.5" fill="none"/>
        <path d="M200 52 H258" stroke="#334155" stroke-width="2.5"/>
        <rect x="258" y="34" width="70" height="36" rx="8" fill="#334155"/>
        <text x="273" y="56" fill="#fff" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700">GND 0V</text>
      </svg>
    `;
  }

  return `
    <svg class="diagram-svg" viewBox="0 0 340 108" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="24" width="90" height="60" rx="8" fill="#2e5ec4" stroke="#2a211b" stroke-width="1.5"/>
      <text x="20" y="42" fill="#fde68a" font-family="JetBrains Mono, monospace" font-size="9.5">5V Power</text>
      <text x="20" y="57" fill="#fff" font-family="JetBrains Mono, monospace" font-size="9.5">~Pin 9 PWM</text>
      <text x="20" y="72" fill="#cbd5e1" font-family="JetBrains Mono, monospace" font-size="9.5">GND 0V</text>
      <path d="M100 38 H206" stroke="#ef4444" stroke-width="2.2"/>
      <path d="M100 53 H206" stroke="#f59e0b" stroke-width="2.4"/>
      <path d="M100 68 H206" stroke="#334155" stroke-width="2.2"/>
      <rect x="206" y="24" width="122" height="60" rx="10" fill="#0ea5e9" stroke="#2a211b" stroke-width="1.6"/>
      <text x="220" y="49" fill="#fff" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700">SG90 Servo</text>
      <text x="220" y="66" fill="#e0f2fe" font-family="JetBrains Mono, monospace" font-size="9.5">0° to 180° Sweep</text>
    </svg>
  `;
}

// 4. Render Right-Sidebar Tab Contents
function renderTabContent() {
  const lesson = LESSONS[currentLessonIndex];

  if (activeTab === 'overview') {
    featuresList.innerHTML = `
      <div class="feature-item-pill">
        <span class="pill-icon-box">${ICONS.bolt}</span>
        <span class="pill-text">${lesson.overview}</span>
      </div>
      <div class="feature-item-pill">
        <span class="pill-icon-box">${ICONS.resistor}</span>
        <span class="pill-text">${lesson.category === 'Digital output' ? 'Click the resistor or LED directly in 3D to cycle values and colors.' : 'Live netlist traces every jumper wire, rail, and voltage node.'}</span>
      </div>
      <div class="feature-item-pill">
        <span class="pill-icon-box">${ICONS.clock}</span>
        <span class="pill-text">Control signals with <code>pinMode()</code>, <code>digitalWrite()</code>, and real-time simulation speed.</span>
      </div>
    `;
  } else if (activeTab === 'diagram') {
    featuresList.innerHTML = `
      <div class="diagram-card">
        ${buildLessonSchematicSvg(lesson)}
        <p class="diagram-caption">${lesson.pinoutNotes}</p>
      </div>
    `;
  } else if (activeTab === 'steps') {
    const stepsHtml = (lesson.steps || []).map((st, idx) => `
      <div class="step-row">
        <span class="step-num">0${idx + 1}</span>
        <span>${st}</span>
      </div>
    `).join('');
    featuresList.innerHTML = `
      <div>${stepsHtml}</div>
      <div class="experiment-callout">
        <strong>Try this experiment</strong>
        <span>${lesson.experimentPrompt || ''}</span>
      </div>
    `;
  } else if (activeTab === 'specifications') {
    let specsHtml = '';
    lesson.specifications.forEach(s => {
      specsHtml += `
        <div class="feature-item-pill">
          <span class="pill-icon-box">${ICONS.spec}</span>
          <span class="pill-text"><b>${s.key}:</b> <span style="font-variant-numeric: tabular-nums;">${s.val}</span></span>
        </div>
      `;
    });
    featuresList.innerHTML = specsHtml;
  }
}

document.querySelectorAll('.sub-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeTab = btn.dataset.tab;
    if (soundEnabled) soundManager.playClick();
    renderTabContent();
  });
});

// 5. Render Interactive Concept Lab (Visual & Tactile Widgets per Lesson!)
function getResistorBands(ohms) {
  if (ohms === 330) return { b1: '#f97316', b2: '#f97316', b3: '#8b4513', names: 'Orange · Orange · Brown · Gold' };
  if (ohms === 1000) return { b1: '#8b4513', b2: '#111111', b3: '#ef4444', names: 'Brown · Black · Red · Gold' };
  if (ohms === 10000) return { b1: '#8b4513', b2: '#111111', b3: '#f97316', names: 'Brown · Black · Orange · Gold' };
  return { b1: '#ef4444', b2: '#ef4444', b3: '#8b4513', names: 'Red · Red · Brown · Gold' };
}

function renderConceptLab() {
  if (!interactiveConceptLab) return;
  const lesson = LESSONS[currentLessonIndex];

  if (lesson.id === 1) {
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Board Anatomy Explorer</span>
        <span class="concept-lab-metric">Click to inspect</span>
      </div>
      <div class="board-parts-grid">
        <button class="board-part-chip" data-inspect="mcu">
          <span class="board-part-name">ATmega328P Chip</span>
          <span class="board-part-sub">16 MHz 8-bit brain</span>
        </button>
        <button class="board-part-chip" data-inspect="led13">
          <span class="board-part-name">Built-in "L" LED</span>
          <span class="board-part-sub">Hardwired to Pin 13</span>
        </button>
        <button class="board-part-chip" data-inspect="usb">
          <span class="board-part-name">USB-B Port</span>
          <span class="board-part-sub">5V power &amp; sketch upload</span>
        </button>
        <button class="board-part-chip" data-inspect="power">
          <span class="board-part-name">Power Header</span>
          <span class="board-part-sub">5V, 3.3V &amp; GND rails</span>
        </button>
      </div>
    `;
    interactiveConceptLab.querySelectorAll('.board-part-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (soundEnabled) soundManager.playClick();
        const part = btn.dataset.inspect;
        if (part === 'mcu') showHoverCard('ATmega328P Microcontroller', 'Executes your C++ loop thousands of times per second with 32 KB flash memory.');
        if (part === 'led13') showHoverCard('Onboard Amber "L" LED', 'Connected internally to Digital Pin 13 through a 1 kΩ resistor so you can test code immediately.');
        if (part === 'usb') showHoverCard('USB Type-B Connector', 'Supplies regulated 5V DC from your computer and carries serial messages at 9600 baud.');
        if (part === 'power') showHoverCard('5V & GND Power Pins', 'Provides steady 5V and 3.3V power to external breadboard sensors, LEDs, and servo motors.');
      });
    });
    return;
  }

  if (lesson.id === 2) {
    const bands = getResistorBands(activeResistance);
    const currentMa = ((5.0 - 2.0) / activeResistance) * 1000;
    const meterPct = Math.min(100, Math.max(6, (currentMa / 20) * 100));
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Resistor Color Code &amp; Current</span>
        <span class="concept-lab-metric">${currentMa.toFixed(1)} mA</span>
      </div>
      <div class="resistor-visual-row">
        <div class="resistor-svg-wrap">
          <svg viewBox="0 0 180 42" width="100%" height="36" aria-label="4-band resistor color illustration">
            <line x1="6" y1="21" x2="36" y2="21" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="144" y1="21" x2="174" y2="21" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
            <rect x="34" y="9" width="112" height="24" rx="11" fill="#f5deb3" stroke="#2a211b" stroke-width="1.5"/>
            <rect x="52" y="9" width="9" height="24" fill="${bands.b1}"/>
            <rect x="70" y="9" width="9" height="24" fill="${bands.b2}"/>
            <rect x="88" y="9" width="9" height="24" fill="${bands.b3}"/>
            <rect x="118" y="9" width="8" height="24" fill="#fbbf24"/>
          </svg>
        </div>
      </div>
      <div class="current-meter-wrap">
        <div class="concept-lab-head">
          <span style="font-size:11px; color: var(--ink-secondary);">${bands.names}</span>
          <span style="font-size:11px; font-weight:600; color: var(--ink-espresso);">${currentMa > 8 ? 'Bright Glow' : currentMa > 2 ? 'Gentle Glow' : 'Very Dim'}</span>
        </div>
        <div class="current-meter-bar">
          <div class="current-meter-fill" style="width:${meterPct}%"></div>
        </div>
      </div>
    `;
    return;
  }

  if (lesson.id === 3) {
    const btnComp = netlist.components.find(c => c.type === 'button');
    const isPressed = !!(btnComp && btnComp.isPressed);
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Interactive Switch Lab</span>
        <span class="concept-lab-metric">${isPressed ? 'LOW · 0.0 V (Closed)' : 'HIGH · 5.0 V (Pull-Up)'}</span>
      </div>
      <button class="tactile-test-btn ${isPressed ? 'pressed' : ''}" id="benchPushBtn">
        <span>${isPressed ? 'Contact Closed — Releasing lights off' : 'Hold to Press Tactile Switch'}</span>
      </button>
    `;
    const benchBtn = document.getElementById('benchPushBtn');
    const setBtnState = (down) => {
      const nc = netlist.components.find(c => c.type === 'button');
      const m3 = workspace.components.get(nc?.id);
      if (nc) nc.isPressed = down;
      if (m3) down ? m3.press() : m3.release();
      netlist.solve();
      if (down && soundEnabled) soundManager.playClick();
      renderConceptLab();
    };
    benchBtn.addEventListener('pointerdown', () => setBtnState(true));
    benchBtn.addEventListener('pointerup', () => setBtnState(false));
    benchBtn.addEventListener('pointerleave', () => {
      const nc = netlist.components.find(c => c.type === 'button');
      if (nc && nc.isPressed) setBtnState(false);
    });
    return;
  }

  if (lesson.id === 4) {
    const potComp = netlist.components.find(c => c.type === 'potentiometer');
    const ratio = potComp && potComp.value !== undefined ? potComp.value : 0.5;
    const adc = Math.round(ratio * 1023);
    const volts = (ratio * 5.0).toFixed(2);
    const tempo = Math.round(70 + ratio * 730);
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Potentiometer Dial (Pin A0)</span>
        <span class="concept-lab-metric">ADC ${adc} · ${volts} V</span>
      </div>
      <div class="slider-container" style="width:100%;">
        <input type="range" class="tweak-slider" id="potKnobSlider" style="flex:1;" min="0" max="100" value="${Math.round(ratio * 100)}" aria-label="Potentiometer rotation">
        <span class="slider-value">${tempo} ms</span>
      </div>
    `;
    const potSlider = document.getElementById('potKnobSlider');
    potSlider.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10) / 100;
      const nc = netlist.components.find(c => c.type === 'potentiometer');
      const m3 = workspace.components.get(nc?.id);
      if (nc) nc.value = v;
      if (m3 && m3.setValue) m3.setValue(v);
      netlist.solve();
      const newAdc = Math.round(v * 1023);
      const newVolts = (v * 5.0).toFixed(2);
      const newTempo = Math.round(70 + v * 730);
      interactiveConceptLab.querySelector('.concept-lab-metric').textContent = `ADC ${newAdc} · ${newVolts} V`;
      interactiveConceptLab.querySelector('.slider-value').textContent = `${newTempo} ms`;
    });
    return;
  }

  if (lesson.id === 5) {
    const notes = [
      { label: 'A4 · 440Hz', freq: 440 },
      { label: 'C5 · 523Hz', freq: 523 },
      { label: 'E5 · 659Hz', freq: 659 }
    ];
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Acoustic Tone Synth</span>
        <span class="concept-lab-metric">${activeToneFreq ? `${activeToneFreq} Hz Active` : 'Click note to test'}</span>
      </div>
      <div class="note-chips-row">
        ${notes.map(n => `<button class="note-test-btn ${activeToneFreq === n.freq ? 'active' : ''}" data-freq="${n.freq}">${n.label}</button>`).join('')}
      </div>
    `;
    interactiveConceptLab.querySelectorAll('.note-test-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const f = parseInt(btn.dataset.freq, 10);
        activeToneFreq = f;
        if (soundEnabled) soundManager.playBuzzer(f, 0.28);
        renderConceptLab();
      });
    });
    return;
  }

  if (lesson.id === 6) {
    const rad = (activeServoAngle * Math.PI) / 180;
    const nx = 90 - Math.cos(rad) * 46;
    const ny = 64 - Math.sin(rad) * 46;
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">SG90 Servo Angle Protractor</span>
        <span class="concept-lab-metric">${activeServoAngle}°</span>
      </div>
      <svg viewBox="0 0 180 72" width="100%" height="64" aria-label="Servo angle protractor dial">
        <path d="M 34 64 A 56 56 0 0 1 146 64" fill="none" stroke="#dfd1b8" stroke-width="6" stroke-linecap="round"/>
        <line x1="90" y1="64" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#0f8b8d" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="90" cy="64" r="5" fill="#2a211b"/>
        <text x="16" y="68" fill="#7d6d5f" font-family="JetBrains Mono, monospace" font-size="9">0°</text>
        <text x="84" y="10" fill="#7d6d5f" font-family="JetBrains Mono, monospace" font-size="9">90°</text>
        <text x="150" y="68" fill="#7d6d5f" font-family="JetBrains Mono, monospace" font-size="9">180°</text>
      </svg>
      <div class="angle-chips-row">
        ${[0, 45, 90, 135, 180].map(a => `<button class="angle-test-btn ${activeServoAngle === a ? 'active' : ''}" data-angle="${a}">${a}°</button>`).join('')}
      </div>
    `;
    interactiveConceptLab.querySelectorAll('.angle-test-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const deg = parseInt(btn.dataset.angle, 10);
        activeServoAngle = deg;
        const servoComp = netlist.components.find(c => c.type === 'servo');
        const m3 = workspace.components.get(servoComp?.id);
        if (m3 && m3.setAngle) m3.setAngle(deg);
        if (soundEnabled) soundManager.playClick();
        renderConceptLab();
      });
    });
  }
}

// 6. Circuit Checks, Interactive Build Coach & Diagnostics Update
function syncComponentsFromNetlist() {
  for (const comp of netlist.components) {
    if (comp.type === 'led') {
      const comp3D = workspace.components.get(comp.id);
      if (comp3D) {
        const resComp = netlist.components.find(c => c.type === 'resistor');
        const r = resComp?.resistance || 220;
        const brightness = r >= 10000 ? 0.35 : r >= 1000 ? 0.65 : 1.0;
        comp3D.setState(arduinoEngine.isRunning && comp.status.active, brightness);
      }
    }
  }
}

function updateBuildCoach(checks, passedCount) {
  if (!buildCoachBar || !buildCoachStatus || !buildCoachText) return;

  const reversedLed = netlist.components.find(c => c.type === 'led' && c.status && c.status.ok === false);
  const firstPending = checks.find(c => !c.ok);

  if (reversedLed) {
    buildCoachBar.classList.remove('coach-ready');
    buildCoachBar.classList.add('coach-needs-work');
    buildCoachStatus.textContent = 'Check Polarity';
    buildCoachText.textContent = 'LED is backwards — select it and click Flip.';
    if (hintStepBtn) hintStepBtn.style.display = 'none';
    return;
  }

  if (firstPending) {
    buildCoachBar.classList.remove('coach-ready');
    buildCoachBar.classList.add('coach-needs-work');
    buildCoachStatus.textContent = `Next Step (${passedCount}/${checks.length})`;
    buildCoachText.textContent = firstPending.label;
    if (hintStepBtn) {
      hintStepBtn.style.display = (firstPending.partNeeded || firstPending.hintFrom || firstPending.hintTo) ? 'inline-flex' : 'none';
    }
  } else {
    buildCoachBar.classList.remove('coach-needs-work');
    buildCoachBar.classList.add('coach-ready');
    buildCoachStatus.textContent = 'Circuit Ready';
    buildCoachText.textContent = 'All connections verified. Run or customize!';
    if (hintStepBtn) hintStepBtn.style.display = 'none';
    workspace.clearWiringHint();
  }
}

function updateCircuitChecks() {
  netlist.solve();
  syncComponentsFromNetlist();

  const checks = netlist.checkLessonRequirements(currentLessonIndex);
  checksList.innerHTML = '';
  let passedCount = 0;

  checks.forEach(chk => {
    if (chk.ok) passedCount++;
    const row = document.createElement('div');
    row.className = `check-item ${chk.ok ? 'passed' : ''}`;
    row.innerHTML = `
      <span class="check-dot-icon">${chk.ok ? ICONS.check : ''}</span>
      <span>${chk.label}</span>
    `;
    checksList.appendChild(row);
  });

  checksCount.textContent = `${passedCount} / ${checks.length}`;
  updateBuildCoach(checks, passedCount);
}

// 7. Simulation Control
function startSimulation() {
  if (soundEnabled) soundManager.init();
  arduinoEngine.setSketch(sketchEditor.value);
  arduinoEngine.start();

  workspace.setWireCurrentFlow(true);
  runSimulationBtn.classList.add('running');
  playIcon.innerHTML = ICONS.stop;
  playLabel.textContent = 'Stop';
  serialConsole.textContent = `[${new Date().toLocaleTimeString()}] Simulation running · Electric current active`;
  if (activeTab === 'diagram') renderTabContent();
}

function stopSimulation() {
  arduinoEngine.stop();
  workspace.uno.setLed13State(false);
  workspace.setWireCurrentFlow(false);
  currentVoltageSample = 0;

  for (const [id, comp] of workspace.components) {
    if (comp.type === 'led') comp.setState(false);
  }

  runSimulationBtn.classList.remove('running');
  playIcon.innerHTML = ICONS.play;
  playLabel.textContent = 'Run Circuit';
  serialConsole.textContent = `[${new Date().toLocaleTimeString()}] Simulation stopped.`;
  if (activeTab === 'diagram') renderTabContent();
}

runSimulationBtn.addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  if (arduinoEngine.isRunning) {
    stopSimulation();
  } else {
    startSimulation();
  }
});

arduinoEngine.onPinChange = (pin, state) => {
  if (pin === 13) {
    workspace.uno.setLed13State(state === 1);
    currentVoltageSample = state ? 5.0 : 0.0;
  } else if (pin === 8 || pin === 9) {
    currentVoltageSample = state ? 5.0 : 0.0;
  }

  for (const comp of netlist.components) {
    if (comp.type === 'led') {
      const comp3D = workspace.components.get(comp.id);
      if (comp3D) {
        const resComp = netlist.components.find(c => c.type === 'resistor');
        const r = resComp?.resistance || 220;
        const brightness = r >= 10000 ? 0.35 : r >= 1000 ? 0.65 : 1.0;
        comp3D.setState(comp.status.active, brightness);
      }
    }
  }

  updateCircuitChecks();
};

arduinoEngine.onToneChange = (freq) => {
  activeToneFreq = freq;
  if (LESSONS[currentLessonIndex].id === 5) {
    renderConceptLab();
  }
};

arduinoEngine.onServoAngle = (deg) => {
  activeServoAngle = deg;
  if (LESSONS[currentLessonIndex].id === 6) {
    renderConceptLab();
  }
};

arduinoEngine.onSerialMessage = (msg) => {
  serialConsole.textContent = msg;
};

// 8. Live Digital Oscilloscope Rendering Loop
function drawOscilloscope() {
  requestAnimationFrame(drawOscilloscope);
  if (!scopeCtx) return;

  scopeData.shift();
  scopeData.push(currentVoltageSample);

  const w = scopeCanvas.width;
  const h = scopeCanvas.height;

  scopeCtx.fillStyle = '#161310';
  scopeCtx.fillRect(0, 0, w, h);

  scopeCtx.strokeStyle = 'rgba(214, 198, 174, 0.12)';
  scopeCtx.lineWidth = 1;
  scopeCtx.beginPath();
  for (let y = h / 4; y < h; y += h / 4) {
    scopeCtx.moveTo(0, y);
    scopeCtx.lineTo(w, y);
  }
  for (let x = w / 8; x < w; x += w / 8) {
    scopeCtx.moveTo(x, 0);
    scopeCtx.lineTo(x, h);
  }
  scopeCtx.stroke();

  const step = w / (scopeData.length - 1);

  const grad = scopeCtx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, 'rgba(45, 212, 191, 0.3)');
  grad.addColorStop(1, 'rgba(45, 212, 191, 0.0)');

  scopeCtx.beginPath();
  scopeData.forEach((val, idx) => {
    const y = h - (val / 5.0) * (h - 14) - 7;
    const x = idx * step;
    if (idx === 0) scopeCtx.moveTo(x, y);
    else scopeCtx.lineTo(x, y);
  });
  scopeCtx.lineTo(w, h);
  scopeCtx.lineTo(0, h);
  scopeCtx.closePath();
  scopeCtx.fillStyle = grad;
  scopeCtx.fill();

  scopeCtx.strokeStyle = '#2dd4bf';
  scopeCtx.lineWidth = 2;
  scopeCtx.lineJoin = 'round';
  scopeCtx.beginPath();
  scopeData.forEach((val, idx) => {
    const y = h - (val / 5.0) * (h - 14) - 7;
    const x = idx * step;
    if (idx === 0) scopeCtx.moveTo(x, y);
    else scopeCtx.lineTo(x, y);
  });
  scopeCtx.stroke();

  if (arduinoEngine.isRunning) {
    const delayVal = parseInt(delaySlider.value, 10) || 500;
    const freq = (1000 / (delayVal * 2)).toFixed(1);
    scopeMetrics.textContent = `${currentVoltageSample.toFixed(1)} V · ${freq} Hz`;
  } else {
    scopeMetrics.textContent = '0.0 V · Stopped';
  }
}
drawOscilloscope();

// 9. Dynamic 3D Screen Badges Update
const activeBadgeEls = new Map();

workspace.onBadgeUpdate = (badges) => {
  const seenIds = new Set();

  badges.forEach(b => {
    seenIds.add(b.id);
    let badgeEl = activeBadgeEls.get(b.id);
    if (!badgeEl) {
      badgeEl = document.createElement('div');
      badgeEl.className = `screen-badge ${b.align === 'left' ? 'align-left' : ''}`;
      badgeEl.innerHTML = `
        <span class="badge-dot"></span>
        <span class="badge-chip"><span class="badge-text">${b.label}</span></span>
      `;
      badgeEl.addEventListener('click', () => {
        if (soundEnabled) soundManager.playClick();
        showHoverCard(b.label, `Interactive connection point: ${b.label}`);
      });
      badgesOverlay.appendChild(badgeEl);
      activeBadgeEls.set(b.id, badgeEl);
    }

    badgeEl.style.left = `${b.x}px`;
    badgeEl.style.top = `${b.y}px`;
  });

  for (const [id, el] of activeBadgeEls) {
    if (!seenIds.has(id)) {
      el.remove();
      activeBadgeEls.delete(id);
    }
  }
};

function showHoverCard(title, text) {
  hoverTitle.textContent = title;
  hoverDescription.textContent = text;
  hoverCard.style.display = 'block';
}

workspace.onHoverInfo = (info) => {
  if (info) {
    let desc = `Connection point on ${info.source === 'uno' ? 'Arduino Uno' : 'Breadboard'}.`;
    if (info.id.includes('d13')) desc = 'Digital pin 13 with built-in LED connection and PWM support.';
    if (info.id.includes('gnd')) desc = 'Common Ground (0V reference potential).';
    if (info.id.includes('5v')) desc = '5 Volt regulated DC power rail from onboard regulator.';
    if (info.id.includes('a0')) desc = 'Analog input A0 (reads 0V to 5V with 10-bit resolution).';
    if (info.actionMessage) desc = info.actionMessage;

    showHoverCard(info.label || info.id, desc);
  } else {
    hoverCard.style.display = 'none';
  }
};

workspace.onWireCreated = (fromId, toId, color) => {
  if (soundEnabled) soundManager.playSnap();
  workspace.clearWiringHint();
  const wireObj = workspace.addWire(fromId, toId, color);
  netlist.addWire(fromId, toId, color, wireObj?.id);
  updateCircuitChecks();
};

workspace.onWireSelected = (wireObj) => {
  wireActionCard.style.display = wireObj ? 'flex' : 'none';
};

workspace.onWireRemoved = (wireId) => {
  netlist.removeWire(wireId);
  updateCircuitChecks();
};

deleteSelectedWireBtn.addEventListener('click', () => {
  if (workspace.selectedWire) {
    if (soundEnabled) soundManager.playClick();
    const id = workspace.selectedWire.id;
    workspace.removeWire(id);
    netlist.removeWire(id);
    wireActionCard.style.display = 'none';
    updateCircuitChecks();
  }
});

function refreshSelectedCompUI(comp) {
  if (!componentActionCard) return;
  if (!comp) {
    componentActionCard.style.display = 'none';
    return;
  }
  const labels = {
    led: '5mm LED',
    resistor: `Resistor (${comp.resistance || 220}Ω)`,
    button: 'Pushbutton',
    potentiometer: '10k Potentiometer',
    servo: 'Servo SG90',
    buzzer: 'Piezo Buzzer'
  };
  selectedCompLabel.textContent = labels[comp.type] || comp.type;
  if (flipCompBtn) {
    flipCompBtn.style.display = ['led', 'resistor', 'buzzer'].includes(comp.type) ? 'inline-flex' : 'none';
  }
  if (cycleCompBtn) {
    cycleCompBtn.style.display = ['led', 'resistor', 'potentiometer'].includes(comp.type) ? 'inline-flex' : 'none';
  }
  componentActionCard.style.display = 'flex';
}

workspace.onComponentSelected = (comp) => {
  refreshSelectedCompUI(comp);
};

workspace.onComponentPlaced = (compObj) => {
  if (soundEnabled) soundManager.playSnap();
  workspace.clearWiringHint();
  if (compObj.type === 'resistor' && activeResistance) {
    compObj.setResistance(activeResistance);
  }
  netlist.addComponent({
    id: compObj.id,
    type: compObj.type,
    resistance: compObj.type === 'resistor' ? (compObj.resistance || activeResistance || 220) : undefined,
    pinAnchors: compObj.pinAnchors,
    meshObj: compObj
  });
  setActiveTool('select');
  updateCircuitChecks();
  renderConceptLab();
  showHoverCard('Component Plugged In', `Connected ${compObj.userData?.label || compObj.type} to ${compObj.pinAnchors.slice(0, 2).join(' & ')}. Select Wire to connect pins.`);
};

workspace.onPlacementCancelled = () => {
  setActiveTool('select');
};

if (flipCompBtn) {
  flipCompBtn.addEventListener('click', () => {
    const comp = workspace.selectedComponent;
    if (!comp) return;
    if (workspace.flipComponentPolarity(comp.id)) {
      if (soundEnabled) soundManager.playSnap();
      const netComp = netlist.components.find(c => c.id === comp.id);
      if (netComp) netComp.pinAnchors = [...comp.pinAnchors];
      updateCircuitChecks();
      showHoverCard('Polarity Flipped', `Swapped leads on ${comp.userData?.label || comp.type}.`);
    }
  });
}

if (cycleCompBtn) {
  cycleCompBtn.addEventListener('click', () => {
    const comp = workspace.selectedComponent;
    if (comp && workspace.onComponentClick) {
      workspace.onComponentClick(comp);
      refreshSelectedCompUI(comp);
    }
  });
}

if (deleteSelectedCompBtn) {
  deleteSelectedCompBtn.addEventListener('click', () => {
    const comp = workspace.selectedComponent;
    if (!comp) return;
    if (soundEnabled) soundManager.playClick();
    const id = comp.id;
    workspace.removeComponent(id);
    netlist.removeComponent(id);
    refreshSelectedCompUI(null);
    updateCircuitChecks();
    renderConceptLab();
    showHoverCard('Component Removed', 'Removed component from the breadboard.');
  });
}

// Component click in 3D
workspace.onComponentClick = (comp) => {
  if (soundEnabled) soundManager.playClick();

  if (comp.type === 'led') {
    const colors = [
      { hex: 0xef4444, name: 'Red', data: '0xef4444' },
      { hex: 0x10b981, name: 'Green', data: '0x10b981' },
      { hex: 0x3b82f6, name: 'Blue', data: '0x3b82f6' },
      { hex: 0xf59e0b, name: 'Amber', data: '0xf59e0b' }
    ];
    const currentIdx = colors.findIndex(c => c.hex === comp.color);
    const next = colors[(currentIdx + 1) % colors.length];
    comp.setColor(next.hex);

    document.querySelectorAll('.tweak-btn[data-led-color]').forEach(b => {
      b.classList.toggle('active', b.dataset.ledColor === next.data);
    });

    showHoverCard('LED Color Updated', `Switched LED diode wavelength to ${next.name}.`);
  } else if (comp.type === 'resistor') {
    const rVals = [220, 330, 1000, 10000];
    const nextIdx = (rVals.indexOf(comp.resistance) + 1) % rVals.length;
    const nextVal = rVals[nextIdx];
    activeResistance = nextVal;
    comp.setResistance(nextVal);
    const netComp = netlist.components.find(c => c.id === comp.id);
    if (netComp) netComp.resistance = nextVal;
    netlist.solve();

    document.querySelectorAll('.tweak-btn[data-res-val]').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.resVal, 10) === nextVal);
    });

    if (activeTab === 'diagram') renderTabContent();
    renderConceptLab();
    showHoverCard('Resistor Updated', `Updated series resistance to ${nextVal >= 1000 ? `${nextVal / 1000} kΩ` : `${nextVal} Ω`}.`);
  } else if (comp.type === 'button') {
    const netBtn = netlist.components.find(c => c.id === comp.id);
    comp.press();
    if (netBtn) netBtn.isPressed = true;
    netlist.solve();
    renderConceptLab();
    setTimeout(() => {
      comp.release();
      if (netBtn) netBtn.isPressed = false;
      netlist.solve();
      renderConceptLab();
    }, 350);
    showHoverCard('Button Pressed', 'Closed momentary tactile contact.');
  } else if (comp.type === 'potentiometer') {
    const netPot = netlist.components.find(c => c.id === comp.id);
    const currentVal = comp.value !== undefined ? comp.value : 0.5;
    const nextVal = currentVal >= 0.9 ? 0.1 : Math.round((currentVal + 0.2) * 10) / 10;
    comp.setValue(nextVal);
    if (netPot) netPot.value = nextVal;
    netlist.solve();
    renderConceptLab();
    showHoverCard('Potentiometer Turned', `Wiper position set to ${Math.round(nextVal * 100)}% (${(nextVal * 5).toFixed(2)}V on Pin A0).`);
  }
};

// 10. Multimeter Probe Interaction
document.getElementById('canvas3d-container').addEventListener('click', () => {
  if (activeTool === 'multimeter' && workspace.hoveredAnchor) {
    const anchor = workspace.hoveredAnchor;
    if (!dmmProbeA) {
      dmmProbeA = anchor;
      dmmReadout.textContent = `Probe A: ${anchor.label} · Click Point B`;
      if (soundEnabled) soundManager.playClick();
    } else {
      dmmProbeB = anchor;
      const res = netlist.measureProbe(dmmProbeA.id, dmmProbeB.id);
      dmmReadout.textContent = `${dmmProbeA.label} ↔ ${dmmProbeB.label}: ${res.text}`;
      dmmProbeA = null;
      dmmProbeB = null;
      if (soundEnabled) {
        if (res.continuity) soundManager.playBuzzer(880, 0.15);
        else soundManager.playClick();
      }
    }
  }
});

// 11. Interactive Component Tweaks Panel Listeners
document.querySelectorAll('.tweak-btn[data-led-color]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tweak-btn[data-led-color]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const colorHex = parseInt(btn.dataset.ledColor, 16);
    for (const [id, comp] of workspace.components) {
      if (comp.type === 'led') comp.setColor(colorHex);
    }
    if (soundEnabled) soundManager.playClick();
  });
});

document.querySelectorAll('.tweak-btn[data-res-val]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tweak-btn[data-res-val]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const val = parseInt(btn.dataset.resVal, 10);
    activeResistance = val;
    for (const [id, comp] of workspace.components) {
      if (comp.type === 'resistor') comp.setResistance(val);
    }
    for (const comp of netlist.components) {
      if (comp.type === 'resistor') comp.resistance = val;
    }
    netlist.solve();
    if (activeTab === 'diagram') renderTabContent();
    renderConceptLab();
    if (soundEnabled) soundManager.playClick();
  });
});

delaySlider.addEventListener('input', (e) => {
  const val = e.target.value;
  delayDisplay.textContent = `${val} ms`;

  let currentCode = sketchEditor.value;
  currentCode = currentCode.replace(/delay\(\s*\d+\s*\)/g, `delay(${val})`);
  sketchEditor.value = currentCode;
  updateLineNumbers();
  arduinoEngine.setSketch(currentCode);
});

speedSelect.addEventListener('change', (e) => {
  const speed = parseFloat(e.target.value);
  arduinoEngine.setSpeed(speed);
  if (soundEnabled) soundManager.playClick();
});

// 12. Desk Ambience Lighting Switcher
document.querySelectorAll('.ambience-btn[data-ambience]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.ambience-btn[data-ambience]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.dataset.ambience;
    workspace.setBenchAmbience(mode);
    if (soundEnabled) soundManager.playClick();
  });
});

// Camera Preset Chips
document.querySelectorAll('.preset-chip-btn[data-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-chip-btn[data-preset]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const preset = btn.dataset.preset;
    workspace.setCameraPreset(preset);
    if (soundEnabled) soundManager.playClick();
  });
});

// Layout View Toggle (Default: Stacked Diorama Story View matching AI Studio)
const layoutStackedBtn = document.getElementById('layoutStackedBtn');
const layoutSplitBtn = document.getElementById('layoutSplitBtn');

function setStudioLayout(mode) {
  if (mode === 'split') {
    document.body.classList.add('layout-split');
    if (layoutSplitBtn) layoutSplitBtn.classList.add('active');
    if (layoutStackedBtn) layoutStackedBtn.classList.remove('active');
  } else {
    document.body.classList.remove('layout-split');
    if (layoutStackedBtn) layoutStackedBtn.classList.add('active');
    if (layoutSplitBtn) layoutSplitBtn.classList.remove('active');
  }
  localStorage.setItem('arduino_studio_layout', mode);
  setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
}

if (layoutStackedBtn && layoutSplitBtn) {
  layoutStackedBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    setStudioLayout('story');
  });
  layoutSplitBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    setStudioLayout('split');
  });
  const savedLayout = localStorage.getItem('arduino_studio_layout') || 'story';
  setStudioLayout(savedLayout);
}

// Sound Toggle
soundToggleBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.innerHTML = soundEnabled ? ICONS.soundOn : ICONS.soundOff;
  soundToggleBtn.classList.toggle('muted', !soundEnabled);
  soundToggleBtn.title = soundEnabled ? 'Mute Sounds' : 'Unmute Sounds';
});

// Floating Tool Dock Buttons & Active Tool Synchronization
const floatingComponentTray = document.getElementById('floatingComponentTray');
const trayToggleBtn = document.getElementById('trayToggleBtn');
const trayCloseBtn = document.getElementById('trayCloseBtn');

function setActiveTool(toolName) {
  activeTool = toolName;
  if (toolName !== 'place') {
    workspace.cancelPlacement(false);
  }
  workspace.currentTool = toolName;

  document.querySelectorAll('.tool-pill-btn[data-tool]').forEach(b => {
    b.classList.toggle('active', b.dataset.tool === toolName);
  });

  if (rotatePartBtn) {
    const showRot = toolName === 'place' && (workspace.pendingPlaceType === 'led' || workspace.pendingPlaceType === 'resistor');
    rotatePartBtn.style.display = showRot ? 'inline-flex' : 'none';
  }

  if (toolName === 'multimeter') {
    dmmStatusBox.style.display = 'flex';
    dmmReadout.textContent = 'Touch Point A, then Point B';
    showHoverCard('Multimeter Probe Active', 'Click any two pins or breadboard holes to test voltage or continuity.');
  } else {
    dmmStatusBox.style.display = 'none';
    dmmProbeA = null;
    dmmProbeB = null;
  }

  if (toolName === 'wire') {
    showHoverCard('Wire Mode Active', 'Click a starting pin or hole, then drag to a destination pin to connect a jumper wire.');
  }
}

document.querySelectorAll('.tool-pill-btn[data-tool]').forEach(btn => {
  btn.addEventListener('click', () => {
    setActiveTool(btn.dataset.tool);
    if (soundEnabled) soundManager.playClick();
  });
});

if (trayToggleBtn) {
  trayToggleBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    const isVisible = floatingComponentTray.style.display === 'block';
    floatingComponentTray.style.display = isVisible ? 'none' : 'block';
  });
}
if (trayCloseBtn) {
  trayCloseBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    floatingComponentTray.style.display = 'none';
  });
}

if (rotatePartBtn) {
  rotatePartBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    workspace.rotatePlacement();
  });
}

if (blankBenchBtn) {
  blankBenchBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    if (arduinoEngine.isRunning) stopSimulation();
    workspace.cancelPlacement(false);
    workspace.clearWiringHint();
    workspace.clearAllWires();
    workspace.clearAllComponents();
    netlist.clearWires();
    netlist.clearComponents();
    wireActionCard.style.display = 'none';
    refreshSelectedCompUI(null);
    blankBenchBtn.classList.add('active-mode');
    setActiveTool('select');
    updateCircuitChecks();
    renderConceptLab();
    if (floatingComponentTray) floatingComponentTray.style.display = 'block';
    showHoverCard('Build From Scratch', 'Breadboard cleared! Pick a component from the tray to plug it in, then switch to Wire.');
  });
}

if (autoWireBtn) {
  autoWireBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playSnap();
    loadLessonHardware(LESSONS[currentLessonIndex]);
    setActiveTool('select');
    updateCircuitChecks();
    renderConceptLab();
    showHoverCard('Example Circuit Loaded', 'Reference components and jumper wires restored. Feel free to modify or probe!');
  });
}

if (hintStepBtn) {
  hintStepBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    const checks = netlist.checkLessonRequirements(currentLessonIndex);
    const next = checks.find(c => !c.ok);
    if (!next) return;

    if (next.partNeeded) {
      if (floatingComponentTray) floatingComponentTray.style.display = 'none';
      workspace.startPlacingComponent(next.partNeeded);
      setActiveTool('place');
      const canRot = next.partNeeded === 'led' || next.partNeeded === 'resistor';
      if (rotatePartBtn) rotatePartBtn.style.display = canRot ? 'inline-flex' : 'none';
      showHoverCard(`Hint: Plug in ${next.partNeeded.toUpperCase()}`, `Move your pointer over a breadboard row (a–e or f–j) and click to plug in.${canRot ? ' Press R to rotate.' : ''}`);
    } else if (next.hintFrom || next.hintTo) {
      setActiveTool('wire');
      workspace.showWiringHint(next.hintFrom, next.hintTo);
      showHoverCard('Hint: Connect Highlighted Holes', `Wire between the glowing amber and teal rings (${next.label}).`);
    }
  });
}

// Color picker dots
document.querySelectorAll('.wire-dot').forEach(dot => {
  dot.addEventListener('click', () => {
    document.querySelectorAll('.wire-dot').forEach(d => d.classList.remove('active'));
    dot.classList.add('active');
    activeColor = dot.dataset.color;
    workspace.wireColor = activeColor;
    if (soundEnabled) soundManager.playClick();
  });
});

// Clear wires button
document.getElementById('clearWiresBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  workspace.clearAllWires();
  netlist.clearWires();
  wireActionCard.style.display = 'none';
  updateCircuitChecks();
  showHoverCard('Wires Cleared', 'All jumper wires have been removed from the workbench.');
});

// Camera controls
document.getElementById('homeCameraBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  document.querySelectorAll('.preset-chip-btn[data-preset]').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === 'isometric');
  });
  workspace.setCameraPreset('isometric');
});
document.getElementById('zoomInBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  if (workspace.camera && workspace.camera.isOrthographicCamera) {
    workspace.camera.zoom = Math.min(workspace.camera.zoom * 1.2, 4.0);
    workspace.camera.updateProjectionMatrix();
  } else {
    workspace.camera.position.multiplyScalar(0.88);
    workspace.controls.update();
  }
});
document.getElementById('zoomOutBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  if (workspace.camera && workspace.camera.isOrthographicCamera) {
    workspace.camera.zoom = Math.max(workspace.camera.zoom / 1.2, 0.6);
    workspace.camera.updateProjectionMatrix();
  } else {
    workspace.camera.position.multiplyScalar(1.14);
    workspace.controls.update();
  }
});

// Keyboard Navigation & Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

  if (e.code === 'Space') {
    e.preventDefault();
    runSimulationBtn.click();
  } else if (e.key === '1') {
    workspace.setCameraPreset('isometric');
  } else if (e.key === '2') {
    workspace.setCameraPreset('topdown');
  } else if (e.key === '3') {
    workspace.setCameraPreset('uno');
  } else if (e.key === '4') {
    workspace.setCameraPreset('breadboard');
  } else if (e.key === 'r' || e.key === 'R') {
    if (workspace.currentTool === 'place') {
      if (soundEnabled) soundManager.playClick();
      workspace.rotatePlacement();
    } else if (workspace.selectedComponent && flipCompBtn && flipCompBtn.style.display !== 'none') {
      flipCompBtn.click();
    }
  } else if (e.key === 'w' || e.key === 'W') {
    setActiveTool('wire');
    if (soundEnabled) soundManager.playClick();
  } else if (e.key === 'v' || e.key === 'V') {
    setActiveTool('select');
    if (soundEnabled) soundManager.playClick();
  } else if (e.key === 'm' || e.key === 'M') {
    setActiveTool('multimeter');
    if (soundEnabled) soundManager.playClick();
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    if (workspace.selectedComponent) {
      deleteSelectedCompBtn?.click();
    }
  }
});

// Copy code button
copyCodeBtn.addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  navigator.clipboard.writeText(sketchEditor.value).then(() => {
    copyCodeBtn.innerHTML = ICONS.check;
    copyCodeBtn.classList.add('copied');
    showHoverCard('Sketch Copied', 'Arduino sketch copied to clipboard.');
    setTimeout(() => {
      copyCodeBtn.innerHTML = ICONS.copy;
      copyCodeBtn.classList.remove('copied');
    }, 1500);
  }).catch(() => {
    showHoverCard('Sketch Ready', 'Ready to simulate in the workbench.');
  });
});

// Carousel scroll navigation
document.getElementById('carouselLeft').addEventListener('click', () => {
  lessonsTrack.scrollBy({ left: -240, behavior: 'smooth' });
});
document.getElementById('carouselRight').addEventListener('click', () => {
  lessonsTrack.scrollBy({ left: 240, behavior: 'smooth' });
});

// Interactive Component Tray Placement (user picks exact breadboard holes!)
document.querySelectorAll('.component-card-btn[data-part]').forEach(btn => {
  btn.addEventListener('click', () => {
    const partType = btn.dataset.part;
    if (soundEnabled) soundManager.playClick();

    floatingComponentTray.style.display = 'none';
    workspace.startPlacingComponent(partType);
    setActiveTool('place');
    const canRot = partType === 'led' || partType === 'resistor';
    if (rotatePartBtn) rotatePartBtn.style.display = canRot ? 'inline-flex' : 'none';

    showHoverCard(
      `Placing ${partType.toUpperCase()}`,
      `Hover over a breadboard row (a–e or f–j) and click to plug in.${canRot ? ' Press R to rotate.' : ''} Press Esc to cancel.`
    );
  });
});

// Circuit Guide & Inspector Slide-out Drawer
const editorialSidebar = document.getElementById('editorialSidebar');
const toggleInspectorBtn = document.getElementById('toggleInspectorBtn');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');

function toggleGuideDrawer(forceState) {
  if (!editorialSidebar) return;
  const shouldOpen = forceState !== undefined ? forceState : !editorialSidebar.classList.contains('drawer-open');
  if (shouldOpen) {
    editorialSidebar.classList.add('drawer-open');
    if (toggleInspectorBtn) toggleInspectorBtn.classList.add('active');
  } else {
    editorialSidebar.classList.remove('drawer-open');
    if (toggleInspectorBtn) toggleInspectorBtn.classList.remove('active');
  }
}

if (toggleInspectorBtn) {
  toggleInspectorBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    toggleGuideDrawer();
  });
}

if (closeDrawerBtn) {
  closeDrawerBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    toggleGuideDrawer(false);
  });
}

// Left Icon Navigation Actions
document.querySelectorAll('.left-icon-nav .nav-icon-btn[data-nav]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    document.querySelectorAll('.left-icon-nav .nav-icon-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const target = btn.dataset.nav;
    if (target === 'lessons') {
      toggleGuideDrawer(true);
      const el = document.querySelector('.lessons-section-header');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (target === 'parts') {
      if (floatingComponentTray) {
        floatingComponentTray.style.display = floatingComponentTray.style.display === 'block' ? 'none' : 'block';
      }
    } else if (target === 'simulate') {
      if (runSimulationBtn) runSimulationBtn.click();
    } else if (target === 'scope') {
      toggleGuideDrawer(true);
      const el = document.querySelector('.oscilloscope-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

const settingsNavBtn = document.querySelector('.left-icon-nav .nav-settings');
if (settingsNavBtn) {
  settingsNavBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    toggleGuideDrawer(true);
  });
}

// Expose for inspection and debugging
window.__workspace = workspace;
window.__netlist = netlist;

// Initial boot
renderCarousel();
selectLesson(currentLessonIndex);
