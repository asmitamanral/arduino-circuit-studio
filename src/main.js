import { Workspace3D } from './three/workspace.js';
import { HeroExplodeShowcase } from './three/heroExplode.js';
import { Netlist } from './circuit/netlist.js';
import { ArduinoEngine } from './sim/arduino.js';
import { SoundManager } from './audio/audio.js';
import { LESSONS, TRACKS } from './lessons/lessonData.js';
import { LESSON_THEORY } from './lessons/lessonTheory.js';
import { BOARD_COMPARISON, AmbientSoundscape, exportCircuitSnapshotPng } from './utils/studioExtras.js';
import { renderThemeShowcaseWidget } from './utils/themeWidgets.js';
import { renderTutorialPlayer } from './utils/tutorialPlayer.js';
import { initDigitalElectronicsStudio } from './utils/digitalStudio.js';
// Digital Electronics Section is lazy-loaded on first click (saves ~800 kB & a hidden WebGL2 context on startup!)
import { renderIotMatlabPanel, stopIotStream } from './utils/iotMatlabLab.js';
import {
  renderVivadoAdderLab,
  renderVivadoCounterLab,
  renderTrainerGatesLab,
  renderTrainerJkShiftLab,
  stopDigitalAutoClock
} from './utils/digitalLabs.js';

const ambientSound = new AmbientSoundscape();

// Application State
let currentLessonIndex = 1; // Default to Lesson 2: Blink an LED
let activeTrackFilter = 'all';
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
const pinGuideBtn = document.getElementById('pinGuideBtn');
const rotatePartBtn = document.getElementById('rotatePartBtn');
let pinGuideEnabled = false;
let hintGuideActive = false;

function syncBadgeVisibility() {
  if (!badgesOverlay) return;
  const shouldShow =
    pinGuideEnabled ||
    hintGuideActive ||
    activeTool === 'wire' ||
    activeTool === 'place' ||
    activeTool === 'multimeter';
  badgesOverlay.classList.toggle('guide-hidden', !shouldShow);
  if (pinGuideBtn) {
    pinGuideBtn.classList.toggle('guide-active', pinGuideEnabled);
    pinGuideBtn.setAttribute('aria-pressed', String(pinGuideEnabled));
  }
}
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

// 1. Render Illustrated Lesson Gallery Carousel (with track filter pills)
const trackFilterRow = document.getElementById('trackFilterRow');

function renderTrackFilters() {
  if (!trackFilterRow) return;
  const items = [{ id: 'all', shortName: `All (${LESSONS.length})` }, ...TRACKS.map(t => ({ id: t.id, shortName: t.shortName }))];
  trackFilterRow.innerHTML = items.map(it =>
    `<button class="track-filter-btn ${activeTrackFilter === it.id ? 'active' : ''}" data-track="${it.id}">${it.shortName}</button>`
  ).join('');

  trackFilterRow.querySelectorAll('.track-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      activeTrackFilter = btn.dataset.track;
      renderCarousel();
    });
  });
}

function renderCarousel() {
  lessonsTrack.innerHTML = '';
  renderTrackFilters();

  const trackColorMap = Object.fromEntries(TRACKS.map(t => [t.id, t.accent]));
  const trackNameMap = Object.fromEntries(TRACKS.map(t => [t.id, t.shortName]));

  LESSONS.forEach((lesson, index) => {
    const board = lesson.board || 'uno';
    if (activeTrackFilter !== 'all' && board !== activeTrackFilter) return;

    const card = document.createElement('button');
    card.className = `lesson-card ${index === currentLessonIndex ? 'active' : ''}`;

    const thumbWrap = document.createElement('span');
    thumbWrap.className = 'lesson-thumb-wrap';

    const img = document.createElement('img');
    img.className = 'lesson-thumb-img';
    img.loading = 'lazy';
    img.decoding = 'async';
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
      <span class="card-title">${lesson.codeNumber}. ${lesson.title}<span class="lesson-board-pill" style="background:${trackColorMap[board] || '#0f8b8d'}">${trackNameMap[board] || 'Uno'}</span></span>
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
  stopDigitalAutoClock();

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
    else if (lesson.id === 13) scopeTitle.textContent = 'Oscilloscope · HC-SR04 Echo';
    else if (lesson.id === 14) scopeTitle.textContent = 'Oscilloscope · RGB PWM (D9-11)';
    else if (lesson.id === 15) scopeTitle.textContent = 'Oscilloscope · LDR Divider A0';
    else if (lesson.id === 16) scopeTitle.textContent = 'Oscilloscope · I2C Climate';
    else if (lesson.id === 17) scopeTitle.textContent = 'Oscilloscope · I2C OLED Bus';
    else if (lesson.id === 18) scopeTitle.textContent = 'Oscilloscope · Relay Control';
    else if (lesson.id === 19) scopeTitle.textContent = 'Vivado XSim · 4-Bit Adder';
    else if (lesson.id === 20) scopeTitle.textContent = 'Vivado XSim · 8-Bit Counter';
    else if (lesson.id === 21) scopeTitle.textContent = 'Trainer Kit · 74LS Logic';
    else if (lesson.id === 22) scopeTitle.textContent = 'Trainer Kit · JK Shift Reg';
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
  const activeTheme = document.documentElement.getAttribute('data-theme') || 'paper';
  renderThemeShowcaseWidget(document.getElementById('themeShowcaseWidget'), activeTheme, lesson);
  renderTutorialPlayer(document.getElementById('tutorialPlayerSlot'), lesson, activeTheme);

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
  const rawBoard = lesson.board || 'uno';
  const boardType = ['uno', 'esp32', 'rpi', 'gsm'].includes(rawBoard) ? rawBoard : 'uno';
  workspace.setActiveBoard(boardType);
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
        r: c.r,
        g: c.g,
        b: c.b,
        temperature: c.temperature,
        humidity: c.humidity,
        lightLevel: c.lightLevel,
        distance: c.distance,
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
  } else if (activeTab === 'theory') {
    const t = LESSON_THEORY[lesson.id];
    if (!t) {
      featuresList.innerHTML = `<div class="feature-item-pill"><span class="pill-text">${lesson.overview}</span></div>`;
      return;
    }
    const sectionsHtml = t.sections.map((s) => `
      <div class="theory-section-card">
        <div class="theory-section-title">${s.title}</div>
        <p class="theory-section-body">${s.body}</p>
      </div>
    `).join('');
    const mistakesHtml = t.mistakes.map((m) => `<li>${m}</li>`).join('');
    featuresList.innerHTML = `
      <div class="theory-panel">
        <div class="theory-lead">
          <div class="theory-headline">${t.headline}</div>
          <p class="theory-summary">${t.summary}</p>
        </div>
        <div class="theory-sections-list">${sectionsHtml}</div>
        <div class="theory-formula-card">
          <span class="theory-formula-label">${t.formula.label}</span>
          <code class="theory-formula-expr">${t.formula.expr}</code>
          <span class="theory-formula-ex">${t.formula.example}</span>
        </div>
        <div class="theory-mistakes-card">
          <span class="theory-mistakes-label">Common Bench Pitfalls</span>
          <ul class="theory-mistakes-list">${mistakesHtml}</ul>
        </div>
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
  } else if (activeTab === 'iot') {
    const getBenchTelemetryContext = () => {
      const dht = netlist.components.find(c => c.type === 'dht22');
      if (dht) {
        return {
          type: 'dht22',
          temperature: Number(dht.temperature ?? dht.meshObj?.temperature ?? 24.5),
          humidity: Number(dht.humidity ?? dht.meshObj?.humidity ?? 52)
        };
      }
      const sonar = netlist.components.find(c => c.type === 'ultrasonic');
      if (sonar) {
        return {
          type: 'ultrasonic',
          distance: Number(sonar.meshObj?.distance ?? sonar.distance ?? 25)
        };
      }
      const ldr = netlist.components.find(c => c.type === 'ldr');
      if (ldr) {
        return {
          type: 'ldr',
          lightLevel: Number(ldr.meshObj?.lightLevel ?? ldr.lightLevel ?? 0.75)
        };
      }
      return { type: 'pin', voltage: currentVoltageSample || 0 };
    };
    renderIotMatlabPanel(featuresList, getBenchTelemetryContext);
  }
}

document.querySelectorAll('.sub-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (activeTab === 'iot' && btn.dataset.tab !== 'iot') stopIotStream();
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
    return;
  }

  // Lesson 13: Ultrasonic Radar live readout
  if (lesson.id === 13) {
    const sonar = netlist.components.find(c => c.type === 'ultrasonic');
    const cm = Math.round(sonar?.meshObj?.distance ?? sonar?.distance ?? 25);
    const pct = Math.min(100, Math.max(4, (cm / 80) * 100));
    const alertOn = cm < 20;
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">HC-SR04 Proximity Target</span>
        <span class="concept-lab-metric">${cm} cm${alertOn ? ' · ALERT' : ''}</span>
      </div>
      <div class="slider-container" style="width:100%;">
        <input type="range" class="tweak-slider" id="sonarDistSlider" style="flex:1;" min="5" max="80" value="${cm}" aria-label="Target distance in centimeters">
        <span class="slider-value">${Math.round(cm * 58)} µs</span>
      </div>
      <div class="current-meter-bar" style="margin-top:6px;">
        <div class="current-meter-fill" style="width:${pct}%; background:${alertOn ? '#dc2626' : 'var(--accent-teal)'};"></div>
      </div>
    `;
    const slider = document.getElementById('sonarDistSlider');
    slider?.addEventListener('input', (e) => {
      const dist = parseInt(e.target.value, 10);
      const nc = netlist.components.find(c => c.type === 'ultrasonic');
      if (nc) nc.distance = dist;
      const m3 = workspace.components.get(nc?.id);
      if (m3?.setDistance) m3.setDistance(dist);
      if (workspace.syncUltrasonicPuck) workspace.syncUltrasonicPuck();
      netlist.solve();
      const alert = dist < 20;
      interactiveConceptLab.querySelector('.concept-lab-metric').textContent = `${dist} cm${alert ? ' · ALERT' : ''}`;
      interactiveConceptLab.querySelector('.slider-value').textContent = `${Math.round(dist * 58)} µs`;
      const fill = interactiveConceptLab.querySelector('.current-meter-fill');
      if (fill) {
        fill.style.width = `${Math.min(100, Math.max(4, (dist / 80) * 100))}%`;
        fill.style.background = alert ? '#dc2626' : 'var(--accent-teal)';
      }
    });
    return;
  }

  // Lesson 14: RGB LED Color Mixer
  if (lesson.id === 14) {
    const rgbComp = netlist.components.find(c => c.type === 'rgbLed');
    const r = rgbComp?.r ?? rgbComp?.meshObj?.rgb?.r ?? 255;
    const g = rgbComp?.g ?? rgbComp?.meshObj?.rgb?.g ?? 90;
    const b = rgbComp?.b ?? rgbComp?.meshObj?.rgb?.b ?? 180;
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">RGB Color Mixer (PWM D9/10/11)</span>
        <span class="concept-lab-metric" id="rgbMetric">(${r}, ${g}, ${b})</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
        <span id="rgbSwatch" style="width:28px;height:28px;border-radius:8px;border:1.5px solid rgba(0,0,0,0.2);background:rgb(${r},${g},${b});flex-shrink:0;"></span>
        <div style="flex:1;display:grid;gap:4px;">
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;">R <input type="range" class="tweak-slider" id="rgbR" min="0" max="255" value="${r}" style="flex:1;"></label>
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;">G <input type="range" class="tweak-slider" id="rgbG" min="0" max="255" value="${g}" style="flex:1;"></label>
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;">B <input type="range" class="tweak-slider" id="rgbB" min="0" max="255" value="${b}" style="flex:1;"></label>
        </div>
      </div>
    `;
    const applyRgb = () => {
      const nr = parseInt(document.getElementById('rgbR').value, 10);
      const ng = parseInt(document.getElementById('rgbG').value, 10);
      const nb = parseInt(document.getElementById('rgbB').value, 10);
      const nc = netlist.components.find(c => c.type === 'rgbLed');
      if (nc) { nc.r = nr; nc.g = ng; nc.b = nb; }
      const m3 = workspace.components.get(nc?.id);
      if (m3?.setRGB) { m3.setRGB(nr, ng, nb); m3.setState(true); }
      document.getElementById('rgbMetric').textContent = `(${nr}, ${ng}, ${nb})`;
      document.getElementById('rgbSwatch').style.background = `rgb(${nr},${ng},${nb})`;
      netlist.solve();
    };
    ['rgbR', 'rgbG', 'rgbB'].forEach(id => document.getElementById(id)?.addEventListener('input', applyRgb));
    return;
  }

  // Lesson 15: LDR Ambient Light Lab
  if (lesson.id === 15) {
    const ldr = netlist.components.find(c => c.type === 'ldr');
    const light = ldr?.lightLevel ?? ldr?.meshObj?.lightLevel ?? 0.75;
    const pct = Math.round(light * 100);
    const isDark = light < 0.45;
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Ambient Light Sensor (LDR)</span>
        <span class="concept-lab-metric">${pct}% · ${isDark ? 'DUSK (LED ON)' : 'DAY (LED OFF)'}</span>
      </div>
      <div class="slider-container" style="width:100%;">
        <input type="range" class="tweak-slider" id="ldrLightSlider" style="flex:1;" min="0" max="100" value="${pct}" aria-label="Ambient light percentage">
        <span class="slider-value">${((1 - light) * 5).toFixed(2)} V</span>
      </div>
    `;
    document.getElementById('ldrLightSlider')?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10) / 100;
      const nc = netlist.components.find(c => c.type === 'ldr');
      if (nc) nc.lightLevel = val;
      const m3 = workspace.components.get(nc?.id);
      if (m3?.setLightLevel) m3.setLightLevel(val);
      const dark = val < 0.45;
      netlist.unoState.pins[13].state = dark ? 1 : 0;
      netlist.unoState.pins[13].voltage = dark ? 5 : 0;
      workspace.uno.setLed13State(dark);
      netlist.solve();
      syncComponentsFromNetlist();
      interactiveConceptLab.querySelector('.concept-lab-metric').textContent = `${Math.round(val * 100)}% · ${dark ? 'DUSK (LED ON)' : 'DAY (LED OFF)'}`;
      interactiveConceptLab.querySelector('.slider-value').textContent = `${((1 - val) * 5).toFixed(2)} V`;
      updateCircuitChecks();
    });
    return;
  }

  // Lesson 16: DHT22 + OLED Climate Node
  if (lesson.id === 16) {
    const dht = netlist.components.find(c => c.type === 'dht22');
    const temp = Number(dht?.temperature ?? dht?.meshObj?.temperature ?? 24.5);
    const hum = Number(dht?.humidity ?? dht?.meshObj?.humidity ?? 52);
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">DHT22 Environment Controls</span>
        <span class="concept-lab-metric">${temp.toFixed(1)}°C · ${Math.round(hum)}% RH</span>
      </div>
      <div style="display:grid;gap:6px;">
        <label style="display:flex;align-items:center;gap:8px;font-size:11px;">Temp <input type="range" class="tweak-slider" id="dhtTempSlider" min="10" max="45" step="0.5" value="${temp}" style="flex:1;"><span id="dhtTempVal">${temp.toFixed(1)}°C</span></label>
        <label style="display:flex;align-items:center;gap:8px;font-size:11px;">Hum&nbsp; <input type="range" class="tweak-slider" id="dhtHumSlider" min="20" max="95" step="1" value="${hum}" style="flex:1;"><span id="dhtHumVal">${Math.round(hum)}%</span></label>
      </div>
    `;
    const syncClimate = () => {
      const nt = parseFloat(document.getElementById('dhtTempSlider').value);
      const nh = parseFloat(document.getElementById('dhtHumSlider').value);
      const nd = netlist.components.find(c => c.type === 'dht22');
      if (nd) { nd.temperature = nt; nd.humidity = nh; }
      const dm = workspace.components.get(nd?.id);
      if (dm?.setReadings) { dm.setReadings(nt, nh); dm.setActive(true); }
      const no = netlist.components.find(c => c.type === 'oled');
      const om = workspace.components.get(no?.id);
      if (om?.setText) om.setText('ESP32 CLIMATE', `TEMP: ${nt.toFixed(1)} C`, `HUM : ${Math.round(nh)} %`);
      document.getElementById('dhtTempVal').textContent = `${nt.toFixed(1)}°C`;
      document.getElementById('dhtHumVal').textContent = `${Math.round(nh)}%`;
      interactiveConceptLab.querySelector('.concept-lab-metric').textContent = `${nt.toFixed(1)}°C · ${Math.round(nh)}% RH`;
      netlist.solve();
    };
    document.getElementById('dhtTempSlider')?.addEventListener('input', syncClimate);
    document.getElementById('dhtHumSlider')?.addEventListener('input', syncClimate);
    return;
  }

  // Lesson 17: Raspberry Pi I2C OLED Dashboard
  if (lesson.id === 17) {
    const presets = [
      { label: 'CPU Stats', lines: ['RPI4 I2C 0x3C', 'CPU : 42.6 C', 'RAM : 39% OK'] },
      { label: 'Network', lines: ['ETH0 · 1000M', 'IP: .1.42', 'PING: 8 ms'] },
      { label: 'Welcome', lines: ['ARDENCE OS', 'READY TO BUILD', 'I2C BUS OK'] }
    ];
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">SSD1306 OLED Quick-Send</span>
        <span class="concept-lab-metric">0x3C Active</span>
      </div>
      <div class="note-chips-row">
        ${presets.map((p, i) => `<button class="note-test-btn" data-oled-preset="${i}">${p.label}</button>`).join('')}
      </div>
    `;
    interactiveConceptLab.querySelectorAll('[data-oled-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = presets[parseInt(btn.dataset.oledPreset, 10)];
        const no = netlist.components.find(c => c.type === 'oled');
        const om = workspace.components.get(no?.id);
        if (om?.setText) om.setText(p.lines[0], p.lines[1], p.lines[2]);
        if (soundEnabled) soundManager.playClick();
      });
    });
    return;
  }

  // Lesson 18: GSM Cellular Relay Switch
  if (lesson.id === 18) {
    const relay = netlist.components.find(c => c.type === 'relay');
    const closed = Boolean(relay?.isClosed ?? relay?.meshObj?.isClosed);
    interactiveConceptLab.innerHTML = `
      <div class="concept-lab-head">
        <span class="concept-lab-title">Remote Relay Switch</span>
        <span class="concept-lab-metric">${closed ? 'CLOSED · LOAD ON' : 'OPEN · STANDBY'}</span>
      </div>
      <button class="tactile-test-btn ${closed ? 'pressed' : ''}" id="benchRelayBtn">
        <span>${closed ? 'Send SMS "OFF" (Open Relay)' : 'Send SMS "ON" (Close Relay)'}</span>
      </button>
    `;
    document.getElementById('benchRelayBtn')?.addEventListener('click', () => {
      const nc = netlist.components.find(c => c.type === 'relay');
      const next = !(nc?.isClosed ?? nc?.meshObj?.isClosed);
      if (nc) nc.isClosed = next;
      const m3 = workspace.components.get(nc?.id);
      if (m3?.setClosed) m3.setClosed(next);
      netlist.unoState.pins[13].state = next ? 1 : 0;
      netlist.unoState.pins[13].voltage = next ? 5 : 0;
      workspace.uno.setLed13State(next);
      if (soundEnabled) soundManager.playSnap();
      netlist.solve();
      syncComponentsFromNetlist();
      updateCircuitChecks();
      renderConceptLab();
    });
    return;
  }

  // Lesson 19: Vivado 4-Bit Ripple Carry Adder
  if (lesson.id === 19) {
    renderVivadoAdderLab(interactiveConceptLab);
    return;
  }

  // Lesson 20: Vivado 8-Bit Synchronous Up/Down Counter
  if (lesson.id === 20) {
    renderVivadoCounterLab(interactiveConceptLab);
    return;
  }

  // Lesson 21: Digital Training Kit — Basic 74LS Logic Gates
  if (lesson.id === 21) {
    renderTrainerGatesLab(interactiveConceptLab);
    return;
  }

  // Lesson 22: Digital Training Kit — 74LS76 JK Flip-Flop & 4-Bit Shift Register
  if (lesson.id === 22) {
    renderTrainerJkShiftLab(interactiveConceptLab);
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
    hintGuideActive = false;
    workspace.clearWiringHint();
    syncBadgeVisibility();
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
  if (workspace.schematicEnabled && workspace.updateSchematicOverlay) {
    workspace.updateSchematicOverlay({ isRunning: true, voltage: currentVoltageSample, resistance: activeResistance, currentMa: (currentVoltageSample / Math.max(10, activeResistance)) * 1000 });
  }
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
  if (workspace.setBuzzerTone) workspace.setBuzzerTone(0);
  currentVoltageSample = 0;
  if (workspace.schematicEnabled && workspace.updateSchematicOverlay) {
    workspace.updateSchematicOverlay({ isRunning: false, voltage: 0, resistance: activeResistance, currentMa: 0 });
  }

  for (const [id, comp] of workspace.components) {
    if (comp.type === 'led') comp.setState(false);
    if (comp.type === 'rgbLed' && comp.setState) comp.setState(false);
    if (comp.type === 'relay' && comp.setClosed) comp.setClosed(false);
    if (comp.type === 'dht22' && comp.setActive) comp.setActive(false);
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

  if (workspace.schematicEnabled && workspace.updateSchematicOverlay) {
    const resComp = netlist.components.find(c => c.type === 'resistor');
    const r = resComp?.resistance || activeResistance || 220;
    const v = currentVoltageSample || 0;
    const ma = v > 0.5 ? (Math.max(0, v - 2.0) / Math.max(10, r)) * 1000 : 0;
    workspace.updateSchematicOverlay({ isRunning: arduinoEngine.isRunning, voltage: v, resistance: r, currentMa: ma });
  }
};

arduinoEngine.onToneChange = (freq) => {
  activeToneFreq = freq;
  if (workspace && workspace.setBuzzerTone) workspace.setBuzzerTone(freq);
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
let _scope3DTick = 0;
function drawOscilloscope() {
  requestAnimationFrame(drawOscilloscope);
  if (!scopeCtx) return;

  scopeData.shift();
  scopeData.push(currentVoltageSample);

  _scope3DTick = (_scope3DTick + 1) % 6;
  if (_scope3DTick === 0 && workspace && workspace.updateBenchScope) {
    const extra = activeToneFreq > 0 ? `TONE ${activeToneFreq} Hz` : `R=${activeResistance}Ω  ${arduinoEngine.isRunning ? 'LIVE' : 'IDLE'}`;
    workspace.updateBenchScope(currentVoltageSample, workspace.activeBoardType || 'uno', arduinoEngine.isRunning, extra);
  }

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
    buzzer: 'Piezo Buzzer',
    ultrasonic: 'HC-SR04 Ultrasonic',
    rgbLed: 'RGB LED (Common Cathode)',
    dht22: 'DHT22 Temp/Humidity',
    oled: '0.96" I2C OLED',
    relay: '5V Relay Module',
    ldr: 'LDR Photoresistor'
  };
  selectedCompLabel.textContent = labels[comp.type] || comp.type;
  if (flipCompBtn) {
    flipCompBtn.style.display = ['led', 'resistor', 'buzzer'].includes(comp.type) ? 'inline-flex' : 'none';
  }
  if (cycleCompBtn) {
    cycleCompBtn.style.display = ['led', 'resistor', 'potentiometer', 'rgbLed', 'relay', 'ldr'].includes(comp.type) ? 'inline-flex' : 'none';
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
    r: compObj.rgb?.r,
    g: compObj.rgb?.g,
    b: compObj.rgb?.b,
    temperature: compObj.temperature,
    humidity: compObj.humidity,
    lightLevel: compObj.lightLevel,
    distance: compObj.distance,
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
  } else if (comp.type === 'rgbLed') {
    const presets = [
      { r: 255, g: 50, b: 90, name: 'Coral Red' },
      { r: 20, g: 220, b: 140, name: 'Mint Teal' },
      { r: 70, g: 130, b: 255, name: 'Cobalt Blue' },
      { r: 255, g: 185, b: 30, name: 'Warm Amber' },
      { r: 210, g: 60, b: 255, name: 'Violet' }
    ];
    const cur = comp.rgb || { r: 255, g: 90, b: 180 };
    const idx = presets.findIndex(p => p.r === cur.r && p.g === cur.g && p.b === cur.b);
    const next = presets[(idx + 1) % presets.length];
    comp.setRGB(next.r, next.g, next.b);
    comp.setState(true);
    const nc = netlist.components.find(c => c.id === comp.id);
    if (nc) { nc.r = next.r; nc.g = next.g; nc.b = next.b; }
    netlist.solve();
    renderConceptLab();
    showHoverCard('RGB LED Mixed', `Switched RGB LED to ${next.name} (${next.r}, ${next.g}, ${next.b}).`);
  } else if (comp.type === 'relay') {
    const nc = netlist.components.find(c => c.id === comp.id);
    const next = !(comp.isClosed);
    comp.setClosed(next);
    if (nc) nc.isClosed = next;
    netlist.solve();
    renderConceptLab();
    showHoverCard('Relay Switched', next ? 'Contact CLOSED — connected load energized.' : 'Contact OPEN — load isolated.');
  } else if (comp.type === 'ldr') {
    const nc = netlist.components.find(c => c.id === comp.id);
    const next = comp.lightLevel < 0.45 ? 0.85 : 0.18;
    comp.setLightLevel(next);
    if (nc) nc.lightLevel = next;
    netlist.solve();
    renderConceptLab();
    showHoverCard('Ambient Light', next < 0.45 ? 'Dusk simulation (18% light) — night light ON.' : 'Daylight simulation (85% light) — night light OFF.');
  }
};

// Direct 3D manipulation callbacks (momentary button hold, draggable pot knob, draggable ultrasonic puck)
workspace.onButtonPressChange = (comp, pressed) => {
  const netBtn = netlist.components.find(c => c.id === comp.id);
  if (netBtn) netBtn.isPressed = pressed;
  netlist.solve();
  renderConceptLab();
  if (pressed) {
    if (soundEnabled) soundManager.playClick();
    showHoverCard('Button Pressed', 'Holding momentary tactile contact closed.');
  }
};

workspace.onPotChange = (comp, val) => {
  const netPot = netlist.components.find(c => c.id === comp.id);
  if (netPot) netPot.value = val;
  netlist.solve();
  renderConceptLab();
  showHoverCard('Potentiometer Dial', `Wiper: ${Math.round(val * 100)}% (${(val * 5).toFixed(2)}V on Pin A0).`);
};

workspace.onUltrasonicDistanceChange = (comp, cm) => {
  const netSonar = netlist.components.find(c => c.id === comp.id);
  if (netSonar) netSonar.distance = cm;
  netlist.solve();
  renderConceptLab();
  showHoverCard('HC-SR04 Target', `Target puck distance: ${cm} cm (${Math.round(cm * 58)} µs echo).`);
};

// 10. Multimeter Probe Interaction
document.getElementById('canvas3d-container').addEventListener('click', () => {
  if (activeTool === 'multimeter' && workspace.hoveredAnchor) {
    const anchor = workspace.hoveredAnchor;
    if (!dmmProbeA) {
      dmmProbeA = anchor;
      dmmReadout.textContent = `Probe A: ${anchor.label} · Click Point B`;
      if (workspace.setMultimeterReadout) workspace.setMultimeterReadout('PROBE..', 'volt');
      if (soundEnabled) soundManager.playClick();
    } else {
      dmmProbeB = anchor;
      const res = netlist.measureProbe(dmmProbeA.id, dmmProbeB.id);
      dmmReadout.textContent = `${dmmProbeA.label} ↔ ${dmmProbeB.label}: ${res.text}`;
      if (workspace.setMultimeterReadout) {
        const shortVal = res.continuity ? '0.0Ω' : (res.text.match(/[\d.]+\s*[VAΩkM]+/)?.[0] || res.text.slice(0, 7));
        workspace.setMultimeterReadout(shortVal, res.continuity ? 'cont' : 'volt');
      }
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
    showHoverCard('Wire Mode Active', 'Click a starting pin or hole, then click a destination pin to connect a jumper wire.');
  }
  syncBadgeVisibility();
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
    hintGuideActive = false;
    setActiveTool('select');
    updateCircuitChecks();
    renderConceptLab();
    if (floatingComponentTray) floatingComponentTray.style.display = 'block';
    showHoverCard('Build From Scratch', 'All 7 parts are ready in the tray! Click a part, then click anywhere on the breadboard to snap it in.');
  });
}

if (pinGuideBtn) {
  pinGuideBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    pinGuideEnabled = !pinGuideEnabled;
    syncBadgeVisibility();
  });
}

if (autoWireBtn) {
  autoWireBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playSnap();
    if (floatingComponentTray) floatingComponentTray.style.display = 'none';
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

    hintGuideActive = true;
    if (next.partNeeded) {
      if (floatingComponentTray) floatingComponentTray.style.display = 'none';
      workspace.startPlacingComponent(next.partNeeded);
      setActiveTool('place');
      const canRot = next.partNeeded === 'led' || next.partNeeded === 'resistor';
      if (rotatePartBtn) rotatePartBtn.style.display = canRot ? 'inline-flex' : 'none';
      showHoverCard(`Hint: Plug in ${next.partNeeded.toUpperCase()}`, `Move your pointer over the breadboard and click to snap in.${canRot ? ' Press R to rotate.' : ''}`);
    } else if (next.hintFrom || next.hintTo) {
      setActiveTool('wire');
      workspace.showWiringHint(next.hintFrom, next.hintTo);
      showHoverCard('Hint: Connect Highlighted Holes', `Wire between the glowing amber and teal rings (${next.label}).`);
    }
    syncBadgeVisibility();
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
  workspace.camera.position.multiplyScalar(0.88);
  workspace.controls.update();
});
document.getElementById('zoomOutBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  workspace.camera.position.multiplyScalar(1.14);
  workspace.controls.update();
});

// Keyboard Navigation & Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;

  if (e.code === 'Space') {
    e.preventDefault();
    runSimulationBtn.click();
  } else if (e.key === 'g' || e.key === 'G') {
    pinGuideEnabled = !pinGuideEnabled;
    syncBadgeVisibility();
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

// Expose for inspection and debugging
window.__workspace = workspace;
window.__netlist = netlist;

// Initial boot & Ardence Homepage wiring
const navHomeBtn = document.getElementById('navHomeBtn');
const navWorkbenchBtn = document.getElementById('navWorkbenchBtn');
const brandHomeTrigger = document.getElementById('brandHomeTrigger');
const heroOpenWorkbenchBtn = document.getElementById('heroOpenWorkbenchBtn');
const heroStartScratchBtn = document.getElementById('heroStartScratchBtn');
const homeTracksGrid = document.getElementById('homeTracksGrid');
const heroBoardMosaic = document.getElementById('heroBoardMosaic');

let heroExplode = null;
let explodeManualOverride = false;

function setAppView(mode) {
  const isHome = mode === 'home';
  document.body.classList.toggle('view-home', isHome);
  if (navHomeBtn) navHomeBtn.classList.toggle('active', isHome);
  if (navWorkbenchBtn) navWorkbenchBtn.classList.toggle('active', !isHome);
  if (heroExplode) heroExplode.setActive(isHome);
  if (!isHome) {
    setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
  } else {
    setTimeout(() => { if (heroExplode) heroExplode.resize(); }, 40);
  }
}

function openTrackInWorkbench(trackId) {
  activeTrackFilter = trackId;
  const firstIdx = LESSONS.findIndex(l => (l.board || 'uno') === trackId);
  setAppView('workbench');
  if (firstIdx >= 0) {
    selectLesson(firstIdx);
  } else {
    renderCarousel();
  }
}

function renderArdenceHome() {
  if (heroBoardMosaic) {
    heroBoardMosaic.innerHTML = TRACKS.map(t => `
      <button class="mosaic-chip" data-track="${t.id}">
        <span class="mosaic-dot" style="background:${t.accent}"></span>
        <span class="mosaic-title">${t.shortName}</span>
        <span class="mosaic-meta">${t.chip}</span>
      </button>
    `).join('');
    heroBoardMosaic.querySelectorAll('.mosaic-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        if (soundEnabled) soundManager.playClick();
        const tid = btn.dataset.track;
        if (heroExplode) heroExplode.setBoard(tid);
        document.querySelectorAll('.explode-pill').forEach(p => {
          p.classList.toggle('active', p.dataset.explodeBoard === tid);
        });
      });
    });
  }

  const leftCol = document.getElementById('homeTracksLeft');
  const rightCol = document.getElementById('homeTracksRight');
  const buildTrackCard = (t) => `
    <button class="track-card" data-track="${t.id}">
      <div class="track-card-top">
        <span class="track-badge" style="background:${t.accent}">${t.level}</span>
        <span class="track-count">${t.count} lessons</span>
      </div>
      <div class="track-name">${t.name}</div>
      <p class="track-desc">${t.description}</p>
      <div class="track-footer">
        <span>${t.lang}</span>
        <span class="track-cta">Open →</span>
      </div>
    </button>
  `;
  const bindTrackCards = (container) => {
    if (!container) return;
    container.querySelectorAll('.track-card').forEach(btn => {
      btn.addEventListener('click', () => {
        if (soundEnabled) soundManager.playClick();
        openTrackInWorkbench(btn.dataset.track);
      });
    });
  };
  if (leftCol && rightCol) {
    leftCol.innerHTML = TRACKS.slice(0, 2).map(buildTrackCard).join('');
    rightCol.innerHTML = TRACKS.slice(2, 4).map(buildTrackCard).join('');
    bindTrackCards(leftCol);
    bindTrackCards(rightCol);
  }
  const finaleOpenBtn = document.getElementById('finaleOpenBtn');
  if (finaleOpenBtn) {
    finaleOpenBtn.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      setAppView('workbench');
    });
  }
}

if (navHomeBtn) navHomeBtn.addEventListener('click', () => { if (soundEnabled) soundManager.playClick(); setAppView('home'); });
if (navWorkbenchBtn) navWorkbenchBtn.addEventListener('click', () => { if (soundEnabled) soundManager.playClick(); setAppView('workbench'); });
if (brandHomeTrigger) brandHomeTrigger.addEventListener('click', () => { if (soundEnabled) soundManager.playClick(); setAppView('home'); });
if (heroOpenWorkbenchBtn) heroOpenWorkbenchBtn.addEventListener('click', () => { if (soundEnabled) soundManager.playClick(); setAppView('workbench'); });
if (heroStartScratchBtn) {
  heroStartScratchBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    setAppView('workbench');
    setTimeout(() => { if (blankBenchBtn) blankBenchBtn.click(); }, 80);
  });
}

renderArdenceHome();
renderCarousel();
selectLesson(currentLessonIndex);
syncBadgeVisibility();

// Scroll-driven 3D Exploded-View Showcase on Ardence Homepage
const heroExplodeCanvas = document.getElementById('heroExplodeCanvas');
const explodeScrollSection = document.getElementById('explodeScrollSection');
const explodeSlider = document.getElementById('explodeSlider');
const explodePct = document.getElementById('explodePct');
const explodeBeat1 = document.getElementById('explodeBeat1');
const explodeBeat2 = document.getElementById('explodeBeat2');
const explodeBeat3 = document.getElementById('explodeBeat3');
const explodeOpenBoardBtn = document.getElementById('explodeOpenBoardBtn');
const dockSpecPill = document.getElementById('dockSpecPill');
const heroCalloutOverlay = document.getElementById('heroCalloutOverlay');
const elevFill = document.getElementById('elevFill');
const elevKnob = document.getElementById('elevKnob');
const elevReadout = document.getElementById('elevReadout');
const autoExplodeBtn = document.getElementById('autoExplodeBtn');
let autoExplodeActive = false;
let autoExplodeRaf = null;
let autoExplodeStart = 0;

const BOARD_SPECS_LABEL = {
  uno: '5V · 16 MHz · 14 I/O',
  esp32: '3.3V · 240 MHz · Wi-Fi',
  rpi: '5.1V · 4-Core · 40-Pin',
  gsm: '3.7–4.2V · Quad-Band',
  trainer: '5V TTL · 7× 74xx ICs'
};

function updateExplodeUI(progress) {
  const pct = Math.round(progress * 100);
  if (explodePct) explodePct.textContent = `${pct}%`;
  if (explodeSlider && document.activeElement !== explodeSlider) {
    explodeSlider.value = String(pct);
  }
  if (explodeSlider) {
    explodeSlider.style.setProperty('--explode-pct', `${pct}%`);
  }
  if (elevFill) elevFill.style.height = `${pct}%`;
  if (elevKnob) elevKnob.style.top = `${pct}%`;
  if (elevReadout) elevReadout.textContent = `+${(progress * 42).toFixed(1)} mm`;
  if (explodeBeat1) explodeBeat1.classList.toggle('active', progress < 0.34);
  if (explodeBeat2) explodeBeat2.classList.toggle('active', progress >= 0.28 && progress < 0.78);
  if (explodeBeat3) explodeBeat3.classList.toggle('active', progress >= 0.68);
}

if (heroExplodeCanvas) {
  heroExplode = new HeroExplodeShowcase(heroExplodeCanvas);
  heroExplode.onProgressChange = (p) => updateExplodeUI(p);
  heroExplode.onCalloutsUpdate = (items, alpha) => {
    if (!heroCalloutOverlay) return;
    if (!items.length || alpha <= 0.01) {
      heroCalloutOverlay.style.opacity = '0';
      return;
    }
    heroCalloutOverlay.style.opacity = String(alpha.toFixed(3));
    heroCalloutOverlay.innerHTML = items.map((it) => `
      <div class="hx-callout hx-${it.side}" style="left:${it.x.toFixed(1)}px;top:${it.y.toFixed(1)}px;">
        <span class="hx-dot"></span>
        <span class="hx-stem"></span>
        <span class="hx-tag">${it.label}</span>
      </div>
    `).join('');
  };

  const handleExplodeScroll = () => {
    if (!document.body.classList.contains('view-home') || explodeManualOverride) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const clamped = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    heroExplode.setTargetProgress(clamped);
    updateExplodeUI(clamped);
  };

  window.addEventListener('scroll', handleExplodeScroll, { passive: true });
  handleExplodeScroll();

  if (explodeSlider) {
    explodeSlider.addEventListener('input', (e) => {
      explodeManualOverride = true;
      const val = parseInt(e.target.value, 10) / 100;
      heroExplode.setTargetProgress(val);
      updateExplodeUI(val);
    });
    explodeSlider.addEventListener('change', () => {
      setTimeout(() => { explodeManualOverride = false; }, 1200);
    });
  }

  document.querySelectorAll('.explode-pill[data-explode-board]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      document.querySelectorAll('.explode-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      heroExplode.setBoard(btn.dataset.explodeBoard);
      if (dockSpecPill) dockSpecPill.textContent = BOARD_SPECS_LABEL[btn.dataset.explodeBoard] || '';
      syncRotaryDial(btn.dataset.explodeBoard);
    });
  });

  // Physical 4-Position Rotary Selector Switch + Secret Overclock Shockwave Easter Egg
  const BOARD_ORDER = ['uno', 'esp32', 'rpi', 'gsm', 'trainer'];
  const BOARD_GLYPHS = { uno: 'U', esp32: 'E', rpi: 'P', gsm: 'G', trainer: 'D' };
  const dockRotaryDial = document.getElementById('dockRotaryDial');
  const rotaryNotch = document.getElementById('rotaryNotch');
  const rotaryCore = document.getElementById('rotaryCore');
  const shockwaveRing = document.getElementById('shockwaveRing');
  const easterEggToast = document.getElementById('easterEggToast');

  function syncRotaryDial(boardId) {
    const idx = Math.max(0, BOARD_ORDER.indexOf(boardId));
    if (rotaryNotch) rotaryNotch.style.transform = `rotate(${idx * 90 - 45}deg)`;
    if (rotaryCore) rotaryCore.textContent = BOARD_GLYPHS[boardId] || 'U';
    const launchNames = { uno: 'Uno', esp32: 'ESP32', rpi: 'RPi 4', gsm: 'GSM', trainer: 'DE Kit' };
    if (explodeOpenBoardBtn) {
      explodeOpenBoardBtn.innerHTML = `<span class="launch-core-dot" aria-hidden="true"></span><span class="launch-text">Boot ${launchNames[boardId] || 'Board'}</span><span class="launch-arrow" aria-hidden="true">↗</span>`;
    }
  }
  syncRotaryDial('uno');

  if (dockRotaryDial) {
    dockRotaryDial.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      const curIdx = Math.max(0, BOARD_ORDER.indexOf(heroExplode.activeBoardType));
      const nextBoard = BOARD_ORDER[(curIdx + 1) % BOARD_ORDER.length];
      document.querySelectorAll('.explode-pill').forEach(b => b.classList.toggle('active', b.dataset.explodeBoard === nextBoard));
      heroExplode.setBoard(nextBoard);
      if (dockSpecPill) dockSpecPill.textContent = BOARD_SPECS_LABEL[nextBoard] || '';
      syncRotaryDial(nextBoard);
      dockRotaryDial.classList.remove('detent-pop');
      void dockRotaryDial.offsetWidth;
      dockRotaryDial.classList.add('detent-pop');
    });
  }

  function triggerOverclockSurprise() {
    if (soundEnabled) soundManager.playClick();
    if (shockwaveRing) {
      shockwaveRing.classList.remove('firing');
      void shockwaveRing.offsetWidth;
      shockwaveRing.classList.add('firing');
    }
    const theme = document.documentElement.getAttribute('data-theme') || 'paper';
    const msg = theme === 'midnight'
      ? '⚡ OVERCLOCK ENGAGED — 240% NEON TELEMETRY BURST'
      : theme === 'sage'
        ? '☀ SOLAR SURGE — CLEAN ENERGY MAX HARVEST'
        : '✦ ATELIER CALIBRATION — FULL HOROLOGY EXPLODE';
    if (easterEggToast) {
      easterEggToast.textContent = msg;
      easterEggToast.classList.add('show');
      setTimeout(() => easterEggToast.classList.remove('show'), 2600);
    }
    explodeManualOverride = true;
    heroExplode.setTargetProgress(1);
    updateExplodeUI(1);
    setTimeout(() => { explodeManualOverride = false; }, 1800);
  }

  if (dockSpecPill) {
    dockSpecPill.addEventListener('dblclick', triggerOverclockSurprise);
    dockSpecPill.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      triggerOverclockSurprise();
    });
  }

  if (explodeOpenBoardBtn) {
    explodeOpenBoardBtn.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      explodeOpenBoardBtn.classList.remove('igniting');
      void explodeOpenBoardBtn.offsetWidth;
      explodeOpenBoardBtn.classList.add('igniting');
      setTimeout(() => {
        explodeOpenBoardBtn.classList.remove('igniting');
        openTrackInWorkbench(heroExplode.activeBoardType);
      }, 210);
    });
  }

  if (autoExplodeBtn) {
    const stepAuto = (ts) => {
      if (!autoExplodeActive) return;
      const elapsed = (ts - autoExplodeStart) / 1000;
      const val = (Math.sin(elapsed * 0.9 - Math.PI / 2) + 1) * 0.5;
      heroExplode.setTargetProgress(val);
      updateExplodeUI(val);
      autoExplodeRaf = requestAnimationFrame(stepAuto);
    };
    autoExplodeBtn.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      autoExplodeActive = !autoExplodeActive;
      explodeManualOverride = autoExplodeActive;
      autoExplodeBtn.classList.toggle('active', autoExplodeActive);
      autoExplodeBtn.textContent = autoExplodeActive ? 'Pause' : 'Auto';
      if (autoExplodeActive) {
        autoExplodeStart = performance.now();
        autoExplodeRaf = requestAnimationFrame(stepAuto);
      } else if (autoExplodeRaf) {
        cancelAnimationFrame(autoExplodeRaf);
      }
    });
  }
}

// Live Theme / Palette Switcher (paper | midnight | sage)
function applyArdenceTheme(theme = 'paper') {
  if (!['paper', 'midnight', 'sage'].includes(theme)) theme = 'paper';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ardence_theme', theme);

  document.querySelectorAll('.theme-swatch-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === theme);
  });

  if (heroExplode && heroExplode.setTheme) {
    heroExplode.setTheme(theme);
  }
  if (typeof ambientSound !== 'undefined' && ambientSound.setTheme) {
    ambientSound.setTheme(theme);
  }
  const twContainer = document.getElementById('themeShowcaseWidget');
  if (twContainer) {
    renderThemeShowcaseWidget(twContainer, theme, LESSONS[currentLessonIndex]);
  }
  const tpContainer = document.getElementById('tutorialPlayerSlot');
  if (tpContainer) {
    renderTutorialPlayer(tpContainer, LESSONS[currentLessonIndex], theme);
  }

  // Sync 3D Workbench mat, desk tint, lighting & ambience to the active theme
  const targetAmb = (theme === 'midnight' || theme === 'sage') ? 'evening' : 'sunlit';
  if (workspace && workspace.setTheme) {
    workspace.setTheme(theme);
    document.querySelectorAll('.ambience-btn[data-ambience]').forEach(b => {
      b.classList.toggle('active', b.dataset.ambience === targetAmb);
    });
  } else if (workspace && workspace.setBenchAmbience) {
    workspace.setBenchAmbience(targetAmb);
    document.querySelectorAll('.ambience-btn[data-ambience]').forEach(b => {
      b.classList.toggle('active', b.dataset.ambience === targetAmb);
    });
  }
}

document.querySelectorAll('.theme-swatch-btn[data-theme]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    applyArdenceTheme(btn.dataset.theme);
  });
});

applyArdenceTheme(localStorage.getItem('ardence_theme') || 'paper');
const digitalStudio = initDigitalElectronicsStudio();
let digitalSection = null;
let digitalSectionLoading = false;

const navDigitalBtn = document.getElementById('navDigitalBtn');
async function openDigitalSection() {
  document.body.classList.remove('view-home', 'view-workbench');
  document.body.classList.add('view-digital');
  document.querySelectorAll('.view-nav-btn').forEach(b => b.classList.remove('active'));
  if (navDigitalBtn) navDigitalBtn.classList.add('active');
  if (heroExplode && heroExplode.setActive) heroExplode.setActive(false);
  if (!digitalSection && !digitalSectionLoading) {
    digitalSectionLoading = true;
    const mod = await import('./utils/digitalSection.js');
    digitalSection = mod.initDigitalElectronicsSection();
    digitalSectionLoading = false;
  }
}
if (navDigitalBtn) navDigitalBtn.addEventListener('click', openDigitalSection);
if (location.hash.startsWith('#de=')) openDigitalSection();
document.getElementById('navHomeBtn')?.addEventListener('click', () => {
  document.body.classList.remove('view-digital');
  if (navDigitalBtn) navDigitalBtn.classList.remove('active');
});
document.getElementById('navWorkbenchBtn')?.addEventListener('click', () => {
  document.body.classList.remove('view-digital');
  if (navDigitalBtn) navDigitalBtn.classList.remove('active');
});

// =====================================================
// COMMAND PALETTE (Ctrl+K / Cmd+K)
// =====================================================
const cmdkBackdrop = document.getElementById('cmdkBackdrop');
const cmdkInput = document.getElementById('cmdkInput');
const cmdkList = document.getElementById('cmdkList');
const cmdkTriggerBtn = document.getElementById('cmdkTriggerBtn');

function getCommandItems() {
  const items = [
    { group: 'Navigation', label: 'Open Homepage (3D Exploded View)', hint: 'Home', run: () => setAppView('home') },
    { group: 'Navigation', label: 'Open 3D Workbench Simulator', hint: 'Workbench', run: () => setAppView('workbench') },
    { group: 'Themes', label: 'Old Money Gallery Atelier (Cream)', hint: 'Theme', run: () => applyArdenceTheme('paper') },
    { group: 'Themes', label: 'Cyberpunk Neon Studio (Blue)', hint: 'Theme', run: () => applyArdenceTheme('midnight') },
    { group: 'Themes', label: 'Modern Earth & Clean Energy (Green)', hint: 'Theme', run: () => applyArdenceTheme('sage') },
    { group: '3D Boards', label: 'Inspect Arduino Uno', hint: '5V · 16 MHz', run: () => openTrackInWorkbench('uno') },
    { group: '3D Boards', label: 'Inspect ESP32 DevKit', hint: '3.3V · Wi-Fi', run: () => openTrackInWorkbench('esp32') },
    { group: '3D Boards', label: 'Inspect Raspberry Pi 4B', hint: '40-Pin GPIO', run: () => openTrackInWorkbench('rpi') },
    { group: '3D Boards', label: 'Inspect SIM800L GSM', hint: 'Cellular AT', run: () => openTrackInWorkbench('gsm') }
  ];
  LESSONS.forEach((l, idx) => {
    items.push({
      group: 'Lessons',
      label: `${l.codeNumber}. ${l.title}`,
      hint: l.category,
      run: () => {
        setAppView('workbench');
        loadLesson(idx);
      }
    });
  });
  return items;
}

let cmdkFiltered = [];
let cmdkSelected = 0;

function renderCmdkList() {
  if (!cmdkList) return;
  const q = (cmdkInput ? cmdkInput.value : '').trim().toLowerCase();
  cmdkFiltered = getCommandItems().filter(
    (it) => !q || it.label.toLowerCase().includes(q) || it.group.toLowerCase().includes(q) || it.hint.toLowerCase().includes(q)
  );
  if (cmdkSelected >= cmdkFiltered.length) cmdkSelected = 0;
  cmdkList.innerHTML = cmdkFiltered.length
    ? cmdkFiltered.map((it, i) => `
      <button class="cmdk-item${i === cmdkSelected ? ' selected' : ''}" data-cmd-idx="${i}">
        <span class="cmdk-item-group">${it.group}</span>
        <span class="cmdk-item-label">${it.label}</span>
        <span class="cmdk-item-hint">${it.hint}</span>
      </button>
    `).join('')
    : `<div class="cmdk-empty">No matching commands for “${q}”</div>`;
  cmdkList.querySelectorAll('.cmdk-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.cmdIdx, 10);
      const item = cmdkFiltered[idx];
      closeCmdk();
      if (item) {
        if (soundEnabled) soundManager.playClick();
        item.run();
      }
    });
  });
}

function openCmdk() {
  if (!cmdkBackdrop) return;
  cmdkBackdrop.style.display = 'flex';
  cmdkBackdrop.setAttribute('aria-hidden', 'false');
  cmdkSelected = 0;
  if (cmdkInput) {
    cmdkInput.value = '';
    setTimeout(() => cmdkInput.focus(), 10);
  }
  renderCmdkList();
}

function closeCmdk() {
  if (!cmdkBackdrop) return;
  cmdkBackdrop.style.display = 'none';
  cmdkBackdrop.setAttribute('aria-hidden', 'true');
}

if (cmdkTriggerBtn) cmdkTriggerBtn.addEventListener('click', openCmdk);
if (cmdkBackdrop) {
  cmdkBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdkBackdrop) closeCmdk();
  });
}
if (cmdkInput) {
  cmdkInput.addEventListener('input', () => { cmdkSelected = 0; renderCmdkList(); });
  cmdkInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdkSelected = (cmdkSelected + 1) % Math.max(1, cmdkFiltered.length); renderCmdkList(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdkSelected = (cmdkSelected - 1 + Math.max(1, cmdkFiltered.length)) % Math.max(1, cmdkFiltered.length); renderCmdkList(); }
    else if (e.key === 'Enter' && cmdkFiltered[cmdkSelected]) { e.preventDefault(); const it = cmdkFiltered[cmdkSelected]; closeCmdk(); it.run(); }
    else if (e.key === 'Escape') closeCmdk();
  });
}
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdkBackdrop && cmdkBackdrop.style.display === 'flex') closeCmdk();
    else openCmdk();
  } else if (e.key === 'Escape' && cmdkBackdrop && cmdkBackdrop.style.display === 'flex') {
    closeCmdk();
  }
});

// =====================================================
// KEYBOARD SHORTCUTS OVERLAY (?)
// =====================================================
const shortcutsBackdrop = document.getElementById('shortcutsBackdrop');
const shortcutsTriggerBtn = document.getElementById('shortcutsTriggerBtn');
const toggleShortcuts = (force) => {
  if (!shortcutsBackdrop) return;
  const open = typeof force === 'boolean' ? force : shortcutsBackdrop.style.display !== 'flex';
  shortcutsBackdrop.style.display = open ? 'flex' : 'none';
  shortcutsBackdrop.setAttribute('aria-hidden', String(!open));
};
if (shortcutsTriggerBtn) shortcutsTriggerBtn.addEventListener('click', () => toggleShortcuts());
if (shortcutsBackdrop) {
  shortcutsBackdrop.addEventListener('click', (e) => {
    if (e.target === shortcutsBackdrop) toggleShortcuts(false);
  });
}
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (e.key === '?') { e.preventDefault(); toggleShortcuts(); }
  else if (e.key === 'Escape' && shortcutsBackdrop && shortcutsBackdrop.style.display === 'flex') toggleShortcuts(false);
});

// Live Power & Current Telemetry Strip (synced gently with simulation state)
const ptRailVal = document.getElementById('ptRailVal');
const ptCurrVal = document.getElementById('ptCurrVal');
const ptPwrVal = document.getElementById('ptPwrVal');
setInterval(() => {
  if (!ptRailVal || !ptCurrVal || !ptPwrVal) return;
  const lesson = LESSONS[currentLessonIndex];
  const boardId = lesson ? (lesson.board || 'uno') : 'uno';
  const railV = boardId === 'esp32' ? 3.3 : boardId === 'gsm' ? 3.9 : boardId === 'rpi' ? 5.1 : 5.0;
  const active = arduinoEngine && arduinoEngine.isRunning;
  const baseMa = boardId === 'rpi' ? 420 : boardId === 'gsm' ? 185 : boardId === 'esp32' ? 68 : 22;
  const loadMa = active ? baseMa + (currentVoltageSample > 0.5 ? 14.2 : 1.5) : 0.0;
  const pwrMw = railV * loadMa;
  ptRailVal.textContent = `${railV.toFixed(1)} V`;
  ptCurrVal.textContent = `${loadMa.toFixed(1)} mA`;
  ptPwrVal.textContent = `${pwrMw.toFixed(0)} mW`;
}, 320);

// =====================================================
// STUDIO EXTRAS: X-RAY (X), COMPARE (VS), AMBIENT AUDIO, PNG EXPORT
// =====================================================
const ambientAudioBtn = document.getElementById('ambientAudioBtn');
if (ambientAudioBtn) {
  ambientAudioBtn.addEventListener('click', () => {
    const theme = document.documentElement.getAttribute('data-theme') || 'paper';
    const on = ambientSound.toggle(theme);
    ambientAudioBtn.classList.toggle('active', on);
  });
}

// Breadboard X-Ray Toggle (X key + button)
const xrayBtn = document.getElementById('xrayBtn');
let xrayOn = false;
function toggleXRay() {
  xrayOn = !xrayOn;
  if (workspace && workspace.setXRayMode) workspace.setXRayMode(xrayOn);
  if (xrayBtn) xrayBtn.classList.toggle('active-mode', xrayOn);
  if (soundEnabled) soundManager.playClick();
}
if (xrayBtn) xrayBtn.addEventListener('click', toggleXRay);
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (e.key.toLowerCase() === 'x' && document.body.classList.contains('view-workbench')) {
    toggleXRay();
  }
});

// Export 3D Circuit Wiring Sheet PNG
const exportPngBtn = document.getElementById('exportPngBtn');
if (exportPngBtn) {
  exportPngBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    const glCanvas = canvasContainer ? canvasContainer.querySelector('canvas') : null;
    const lesson = LESSONS[currentLessonIndex];
    const theme = document.documentElement.getAttribute('data-theme') || 'paper';
    if (glCanvas && lesson) exportCircuitSnapshotPng(glCanvas, lesson, theme);
  });
}

// Board Spec Comparison Matrix (VS button)
const compareBoardsBtn = document.getElementById('compareBoardsBtn');
const compareBackdrop = document.getElementById('compareBackdrop');
const compareGrid = document.getElementById('compareGrid');
if (compareGrid) {
  compareGrid.innerHTML = BOARD_COMPARISON.map((b) => `
    <div class="cmp-card">
      <div class="cmp-head">
        <span class="cmp-name">${b.name}</span>
        <span class="cmp-chip">${b.chip}</span>
      </div>
      <div class="cmp-stat"><span>Voltage</span><b>${b.voltage}</b></div>
      <div class="cmp-stat"><span>Clock</span><b>${b.clock}</b></div>
      <div class="cmp-bar"><div class="cmp-bar-fill" style="width:${b.clockPct}%"></div></div>
      <div class="cmp-stat"><span>I/O</span><b>${b.io}</b></div>
      <div class="cmp-bar"><div class="cmp-bar-fill" style="width:${b.ioPct}%"></div></div>
      <div class="cmp-stat"><span>Wireless</span><b>${b.wireless}</b></div>
      <div class="cmp-stat"><span>Language</span><b>${b.lang}</b></div>
      <p class="cmp-best">${b.bestFor}</p>
      <button class="cmp-launch-btn" data-cmp-board="${b.id}">Open ${b.name.split(' ')[0]} →</button>
    </div>
  `).join('');
  compareGrid.querySelectorAll('.cmp-launch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (compareBackdrop) { compareBackdrop.style.display = 'none'; compareBackdrop.setAttribute('aria-hidden', 'true'); }
      openTrackInWorkbench(btn.dataset.cmpBoard);
    });
  });
}
const toggleCompare = (force) => {
  if (!compareBackdrop) return;
  const open = typeof force === 'boolean' ? force : compareBackdrop.style.display !== 'flex';
  compareBackdrop.style.display = open ? 'flex' : 'none';
  compareBackdrop.setAttribute('aria-hidden', String(!open));
};
if (compareBoardsBtn) compareBoardsBtn.addEventListener('click', () => toggleCompare());
if (compareBackdrop) {
  compareBackdrop.addEventListener('click', (e) => {
    if (e.target === compareBackdrop) toggleCompare(false);
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && compareBackdrop && compareBackdrop.style.display === 'flex') toggleCompare(false);
});

// =====================================================
// OUT-OF-THE-BOX WORKSPACE FEATURES (ALL 7)
// =====================================================
const thermalBtn = document.getElementById('thermalBtn');
let thermalOn = false;
function toggleThermal() {
  thermalOn = !thermalOn;
  if (workspace && workspace.setThermalMode) workspace.setThermalMode(thermalOn);
  if (thermalBtn) thermalBtn.classList.toggle('active-mode', thermalOn);
  if (soundEnabled) soundManager.playClick();
}
if (thermalBtn) thermalBtn.addEventListener('click', toggleThermal);

const scanBtn = document.getElementById('scanBtn');
if (scanBtn) {
  scanBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    const theme = document.documentElement.getAttribute('data-theme') || 'paper';
    const col = theme === 'midnight' ? 0x00f0ff : (theme === 'sage' ? 0x4ade80 : 0xd9a05b);
    if (workspace && workspace.triggerContinuityScan) workspace.triggerContinuityScan(col);
    if (buildCoachStatus && buildCoachText) {
      buildCoachStatus.textContent = 'Continuity Scan Complete';
      buildCoachText.textContent = 'All active pins, rails & components swept cleanly.';
    }
  });
}

const zenBtn = document.getElementById('zenBtn');
function toggleZen() {
  const on = document.body.classList.toggle('zen-desk');
  if (zenBtn) zenBtn.classList.toggle('active-mode', on);
  if (soundEnabled) soundManager.playClick();
  setTimeout(() => { if (workspace && workspace.onResize) workspace.onResize(); }, 180);
}
if (zenBtn) zenBtn.addEventListener('click', toggleZen);

const benchExplodeSlider = document.getElementById('benchExplodeSlider');
if (benchExplodeSlider) {
  benchExplodeSlider.addEventListener('input', (e) => {
    const val = parseInt(e.target.value, 10) / 100;
    if (workspace && workspace.setBenchExplode) workspace.setBenchExplode(val);
  });
}

const solarArcSlider = document.getElementById('solarArcSlider');
const solarTimeLabel = document.getElementById('solarTimeLabel');
if (solarArcSlider) {
  solarArcSlider.addEventListener('input', (e) => {
    const h = parseFloat(e.target.value);
    const hrs = Math.floor(h);
    const mins = (h % 1) >= 0.5 ? '30' : '00';
    if (solarTimeLabel) solarTimeLabel.textContent = `${String(hrs).padStart(2, '0')}:${mins}`;
    if (workspace && workspace.setSunTime) workspace.setSunTime(h);
  });
}

// 4-Channel Logic Analyzer Drawer
const logicBtn = document.getElementById('logicBtn');
const logicAnalyzerDrawer = document.getElementById('logicAnalyzerDrawer');
const logicCanvas = document.getElementById('logicCanvas');
const logicCtx = logicCanvas ? logicCanvas.getContext('2d') : null;
let logicOpen = false;
let logicTick = 0;
if (logicBtn && logicAnalyzerDrawer) {
  logicBtn.addEventListener('click', () => {
    logicOpen = !logicOpen;
    logicAnalyzerDrawer.style.display = logicOpen ? 'flex' : 'none';
    logicBtn.classList.toggle('active-mode', logicOpen);
    if (soundEnabled) soundManager.playClick();
  });
}
setInterval(() => {
  if (!logicOpen || !logicCtx || !logicCanvas) return;
  const W = logicCanvas.width;
  const H = logicCanvas.height;
  logicCtx.fillStyle = 'rgba(6, 12, 22, 0.92)';
  logicCtx.fillRect(0, 0, W, H);
  // Subtle grid
  logicCtx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  logicCtx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { logicCtx.beginPath(); logicCtx.moveTo(x, 0); logicCtx.lineTo(x, H); logicCtx.stroke(); }

  const active = arduinoEngine && arduinoEngine.isRunning;
  const channels = [
    { color: '#00f0ff', y: 12, freq: 0.14, duty: active ? 0.5 : 0 },
    { color: '#4ade80', y: 30, freq: 0.28, duty: active ? 0.35 : 0 },
    { color: '#f59e0b', y: 48, freq: 0.09, duty: active ? 0.65 : 0 },
    { color: '#ff2e88', y: 64, analog: true }
  ];
  channels.forEach((ch) => {
    logicCtx.strokeStyle = ch.color;
    logicCtx.lineWidth = 1.6;
    logicCtx.beginPath();
    for (let x = 0; x < W; x += 3) {
      let vy = ch.y;
      if (ch.analog) {
        vy = ch.y - (active ? (Math.sin((x + logicTick) * 0.04) * 5 + 5) : 1);
      } else {
        const hi = ch.duty > 0 && (((x + logicTick) * ch.freq) % (Math.PI * 2)) < Math.PI * 2 * ch.duty;
        vy = ch.y - (hi ? 9 : 0);
      }
      if (x === 0) logicCtx.moveTo(x, vy);
      else logicCtx.lineTo(x, vy);
    }
    logicCtx.stroke();
  });
  if (active) logicTick += 5;
}, 90);

// Live 3D Multimeter Probe Lead follows hovered anchor in Probe (M) mode
if (canvasContainer) {
  canvasContainer.addEventListener('pointermove', () => {
    if (!workspace || !workspace.updateProbeLead) return;
    if (activeTool === 'multimeter' && workspace.hoveredAnchor && workspace.hoveredAnchor.worldPos) {
      workspace.updateProbeLead(workspace.hoveredAnchor.worldPos);
    } else if (activeTool !== 'multimeter') {
      workspace.updateProbeLead(null);
    }
  });
}

// Enhanced Workbench Feature Toggles: Schematic, Tidy Loom, Macro DoF, Fault Test
const schematicBtn = document.getElementById('schematicBtn');
let schematicOn = false;
function toggleSchematic() {
  schematicOn = !schematicOn;
  if (workspace && workspace.setSchematicOverlay) workspace.setSchematicOverlay(schematicOn);
  if (schematicBtn) schematicBtn.classList.toggle('active-mode', schematicOn);
  if (soundEnabled) soundManager.playClick();
}
if (schematicBtn) schematicBtn.addEventListener('click', toggleSchematic);

const tidyLoomBtn = document.getElementById('tidyLoomBtn');
let tidyLoomOn = false;
if (tidyLoomBtn) {
  tidyLoomBtn.addEventListener('click', () => {
    tidyLoomOn = !tidyLoomOn;
    if (workspace && workspace.setTidyLoom) workspace.setTidyLoom(tidyLoomOn);
    tidyLoomBtn.classList.toggle('active-mode', tidyLoomOn);
    if (soundEnabled) soundManager.playClick();
  });
}

const macroDofBtn = document.getElementById('macroDofBtn');
let macroDofOn = false;
if (macroDofBtn) {
  macroDofBtn.addEventListener('click', () => {
    macroDofOn = !macroDofOn;
    if (workspace && workspace.setMacroDoF) workspace.setMacroDoF(macroDofOn);
    macroDofBtn.classList.toggle('active-mode', macroDofOn);
    if (soundEnabled) soundManager.playClick();
  });
}

const faultTestBtn = document.getElementById('faultTestBtn');
let faultActive = false;
if (faultTestBtn) {
  faultTestBtn.addEventListener('click', () => {
    faultActive = !faultActive;
    if (faultActive) {
      if (workspace && workspace.triggerFaultSmoke) workspace.triggerFaultSmoke(null, 5.5, true);
      if (workspace && workspace.setMultimeterReadout) workspace.setMultimeterReadout('OVERLD', 'err');
      if (soundEnabled) soundManager.playBuzzer(140, 0.22);
      if (buildCoachStatus && buildCoachText) {
        buildCoachStatus.textContent = 'Overcurrent Fault Detected!';
        buildCoachText.textContent = 'Magic smoke emitted! Click Fault Test again to replace LED & clear fault.';
      }
      faultTestBtn.classList.add('active-mode');
    } else {
      if (workspace && workspace.clearFault) workspace.clearFault();
      if (workspace && workspace.setMultimeterReadout) workspace.setMultimeterReadout('5.00V', 'volt');
      if (soundEnabled) soundManager.playClick();
      if (buildCoachStatus && buildCoachText) {
        buildCoachStatus.textContent = 'Fault Cleared';
        buildCoachText.textContent = 'Component replaced and circuit reset to safe operation.';
      }
      faultTestBtn.classList.remove('active-mode');
    }
  });
}

// Workspace hotkeys: T (Thermal), F (Zen Desk), C (Schematic Overlay)
window.addEventListener('keydown', (e) => {
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (!document.body.classList.contains('view-workbench')) return;
  const k = e.key.toLowerCase();
  if (k === 't') toggleThermal();
  else if (k === 'f') toggleZen();
  else if (k === 'c') toggleSchematic();
});
