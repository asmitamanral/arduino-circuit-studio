import { Workspace3D } from './three/workspace.js';
import { Netlist } from './circuit/netlist.js';
import { ArduinoEngine } from './sim/arduino.js';
import { SoundManager } from './audio/audio.js';
import { LESSONS } from './lessons/lessonData.js';

// Application State
let currentLessonIndex = 1; // Default to Lesson 2: Blink an LED
let activeTab = 'overview';
let activeColor = '#e4a966';
let activeTool = 'select';
let soundEnabled = true;

// Multimeter Probe State
let dmmProbeA = null;
let dmmProbeB = null;

// Oscilloscope Buffer
const scopeCanvas = document.getElementById('scopeCanvas');
const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;
const scopeData = new Array(70).fill(0);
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
const runSimulationBtn = document.getElementById('runSimulationBtn');
const playIcon = document.getElementById('playIcon');
const playLabel = document.getElementById('playLabel');
const serialConsole = document.getElementById('serialConsole');
const checksList = document.getElementById('checksList');
const checksCount = document.getElementById('checksCount');
const lessonHeadline = document.getElementById('lessonHeadline');
const lessonDescription = document.getElementById('lessonDescription');
const featuresList = document.getElementById('featuresList');
const clockDisplay = document.getElementById('clockDisplay');
const soundToggleBtn = document.getElementById('soundToggleBtn');
const delaySlider = document.getElementById('delaySlider');
const delayDisplay = document.getElementById('delayDisplay');
const speedSelect = document.getElementById('speedSelect');
const scopeMetrics = document.getElementById('scopeMetrics');

// Initialize Core Subsystems
const soundManager = new SoundManager();
const netlist = new Netlist();
const arduinoEngine = new ArduinoEngine(netlist, soundManager);
const workspace = new Workspace3D(canvasContainer);

// 1. Clock Ticker
function updateClock() {
  const now = new Date();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const month = months[now.getMonth()];
  const day = String(now.getDate()).padStart(2, '0');
  const year = now.getFullYear();
  const timeStr = now.toTimeString().split(' ')[0];
  clockDisplay.innerHTML = `${month} ${day}, ${year} &nbsp; ${timeStr}`;
}
setInterval(updateClock, 1000);
updateClock();

// 2. Render Lesson Carousel matching Dilum Sanjaya Image 2
function renderCarousel() {
  lessonsTrack.innerHTML = '';
  LESSONS.forEach((lesson, index) => {
    const card = document.createElement('button');
    card.className = `lesson-card ${index === currentLessonIndex ? 'active' : ''}`;
    
    let icon = '⚡';
    if (lesson.id === 1) icon = '🖲️';
    if (lesson.id === 2) icon = '🔴';
    if (lesson.id === 3) icon = '🔘';
    if (lesson.id === 4) icon = '🎛️';
    if (lesson.id === 5) icon = '🔔';
    if (lesson.id === 6) icon = '🦾';

    card.innerHTML = `
      <span class="card-icon">${icon}</span>
      <div class="card-info">
        <span class="card-title">${lesson.id}. ${lesson.title.toUpperCase()} ›</span>
        <span class="card-subtitle">${lesson.category}</span>
      </div>
    `;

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

// 3. Select & Load Lesson
function selectLesson(index) {
  if (arduinoEngine.isRunning) {
    stopSimulation();
  }

  currentLessonIndex = index;
  renderCarousel();

  const lesson = LESSONS[index];
  lessonHeadline.textContent = lesson.title.toUpperCase();
  lessonDescription.textContent = lesson.description;
  sketchEditor.value = lesson.sketch;

  renderTabContent();

  workspace.clearAllWires();
  workspace.clearAllComponents();
  netlist.clearWires();
  netlist.clearComponents();
  wireActionCard.style.display = 'none';

  if (lesson.defaultComponents) {
    lesson.defaultComponents.forEach(c => {
      const compObj = workspace.addComponent(c.type, c);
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
      workspace.addWire(w.from, w.to, w.color);
      netlist.addWire(w.from, w.to, w.color);
    });
  }

  if (lesson.recommendedBadges) {
    workspace.setBadges(lesson.recommendedBadges);
  }

  if (lesson.id === 1) {
    showHoverCard('ATMEGA328P', 'The 8-bit microcontroller that runs your code, controls the I/O pins, and executes instructions at 16 MHz.');
  } else if (lesson.id === 2) {
    showHoverCard('LED & 220Ω RESISTOR', 'Current flows from Pin 13 through the current-limiting resistor and forward-biased diode to Ground.');
  } else if (lesson.id === 3) {
    showHoverCard('MOMENTARY PUSHBUTTON', 'Pulls input Pin 2 LOW when pressed; internal pull-up resistor keeps pin HIGH when unpressed.');
  } else {
    showHoverCard(lesson.title.toUpperCase(), lesson.description);
  }

  updateCircuitChecks();
}

// 4. Render Right-Sidebar Tab Contents (matching Image 2)
function renderTabContent() {
  const lesson = LESSONS[currentLessonIndex];

  if (activeTab === 'overview') {
    featuresList.innerHTML = `
      <div class="feature-item-pill">
        <span class="pill-icon-box">⚡</span>
        <span class="pill-text">Digital output with <code>digitalWrite()</code></span>
      </div>
      <div class="feature-item-pill">
        <span class="pill-icon-box">〰️</span>
        <span class="pill-text">${lesson.category === 'Digital output' ? 'Click the resistor to try other values' : 'Interactive circuit resistance tracking'}</span>
      </div>
      <div class="feature-item-pill">
        <span class="pill-icon-box">⏱️</span>
        <span class="pill-text">${lesson.category === 'Digital output' ? 'Click the LED to change its colour and timing' : 'Real-time C++ sketch execution and electric current flow'}</span>
      </div>
    `;
  } else if (activeTab === 'pinout') {
    featuresList.innerHTML = `
      <div class="feature-item-pill">
        <span class="pill-icon-box">📌</span>
        <span class="pill-text">${lesson.pinoutNotes}</span>
      </div>
    `;
  } else if (activeTab === 'example') {
    featuresList.innerHTML = `
      <div class="feature-item-pill">
        <span class="pill-icon-box">💡</span>
        <span class="pill-text">${lesson.overview}</span>
      </div>
    `;
  } else if (activeTab === 'specifications') {
    let specsHtml = '';
    lesson.specifications.forEach(s => {
      specsHtml += `
        <div class="feature-item-pill">
          <span class="pill-icon-box">📋</span>
          <span class="pill-text"><b>${s.key}:</b> &nbsp; ${s.val}</span>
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

// 5. Circuit Checks & Diagnostics Update
function updateCircuitChecks() {
  const checks = netlist.checkLessonRequirements(currentLessonIndex);
  checksList.innerHTML = '';
  let passedCount = 0;

  checks.forEach(chk => {
    if (chk.ok) passedCount++;
    const row = document.createElement('div');
    row.className = `check-item ${chk.ok ? 'passed' : ''}`;
    row.innerHTML = `
      <span class="check-dot-icon">${chk.ok ? '✓' : '·'}</span>
      <span>${chk.label}</span>
    `;
    checksList.appendChild(row);
  });

  checksCount.textContent = `${passedCount} / ${checks.length}`;
}

// 6. Simulation Control
function startSimulation() {
  if (soundEnabled) soundManager.init();
  arduinoEngine.setSketch(sketchEditor.value);
  arduinoEngine.start();

  workspace.setWireCurrentFlow(true);
  runSimulationBtn.classList.add('running');
  playIcon.textContent = '■';
  playLabel.textContent = 'Stop';
  serialConsole.innerHTML = `[${new Date().toLocaleTimeString()}] Simulation running · Electric current active`;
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
  playIcon.textContent = '▶';
  playLabel.textContent = 'Run circuit';
  serialConsole.innerHTML = `[${new Date().toLocaleTimeString()}] Simulation stopped.`;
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
  }

  for (const comp of netlist.components) {
    if (comp.type === 'led') {
      const comp3D = workspace.components.get(comp.id);
      if (comp3D) {
        comp3D.setState(comp.status.active, 1.0);
      }
    }
  }

  updateCircuitChecks();
};

arduinoEngine.onSerialMessage = (msg) => {
  serialConsole.innerHTML = msg;
};

// 7. Live Digital Oscilloscope Rendering Loop
function drawOscilloscope() {
  requestAnimationFrame(drawOscilloscope);
  if (!scopeCtx) return;

  scopeData.shift();
  scopeData.push(currentVoltageSample);

  const w = scopeCanvas.width;
  const h = scopeCanvas.height;

  scopeCtx.fillStyle = '#020617';
  scopeCtx.fillRect(0, 0, w, h);

  // Grid lines
  scopeCtx.strokeStyle = '#1e293b';
  scopeCtx.lineWidth = 1;
  scopeCtx.beginPath();
  scopeCtx.moveTo(0, h / 2);
  scopeCtx.lineTo(w, h / 2);
  scopeCtx.moveTo(0, h / 4);
  scopeCtx.lineTo(w, h / 4);
  scopeCtx.moveTo(0, 3 * h / 4);
  scopeCtx.lineTo(w, 3 * h / 4);
  scopeCtx.stroke();

  // Voltage trace
  scopeCtx.strokeStyle = '#38bdf8';
  scopeCtx.lineWidth = 2.5;
  scopeCtx.beginPath();

  const step = w / (scopeData.length - 1);
  scopeData.forEach((val, idx) => {
    const y = h - (val / 5.0) * (h - 14) - 7;
    const x = idx * step;
    if (idx === 0) scopeCtx.moveTo(x, y);
    else scopeCtx.lineTo(x, y);
  });
  scopeCtx.stroke();

  // Metrics
  if (arduinoEngine.isRunning) {
    const delayVal = parseInt(delaySlider.value, 10) || 500;
    const freq = (1000 / (delayVal * 2)).toFixed(1);
    scopeMetrics.textContent = `${currentVoltageSample.toFixed(1)}V · ${freq} Hz · 50% Duty`;
  } else {
    scopeMetrics.textContent = '0.0V · Stopped';
  }
}
drawOscilloscope();

// 8. Dynamic 3D Screen Badges Update
workspace.onBadgeUpdate = (badges) => {
  badgesOverlay.innerHTML = '';
  badges.forEach(b => {
    const badgeEl = document.createElement('div');
    badgeEl.className = 'screen-badge';
    badgeEl.style.left = `${b.x}px`;
    badgeEl.style.top = `${b.y}px`;
    badgeEl.innerHTML = `
      <span class="badge-dot"></span>
      <span class="badge-text">${b.label}</span>
    `;

    badgeEl.addEventListener('click', () => {
      if (soundEnabled) soundManager.playClick();
      showHoverCard(b.label, `Interactive connection point: ${b.label}`);
    });

    badgesOverlay.appendChild(badgeEl);
  });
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
  workspace.addWire(fromId, toId, color);
  netlist.addWire(fromId, toId, color);
  updateCircuitChecks();
};

workspace.onWireSelected = (wireObj) => {
  if (wireObj) {
    wireActionCard.style.display = 'flex';
  } else {
    wireActionCard.style.display = 'none';
  }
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

// Component click in 3D
workspace.onComponentClick = (comp) => {
  if (soundEnabled) soundManager.playClick();

  if (comp.type === 'led') {
    const colors = [0xef4444, 0x10b981, 0x3b82f6, 0xf59e0b, 0xec4899];
    const nextIdx = (colors.indexOf(comp.color) + 1) % colors.length;
    comp.setColor(colors[nextIdx]);
    showHoverCard('LED COLOR CHANGED', 'Toggled LED color to ' + (nextIdx === 0 ? 'Red' : nextIdx === 1 ? 'Green' : nextIdx === 2 ? 'Blue' : 'Amber'));
  } else if (comp.type === 'resistor') {
    const rVals = [220, 330, 1000, 10000];
    const nextIdx = (rVals.indexOf(comp.resistance) + 1) % rVals.length;
    comp.setResistance(rVals[nextIdx]);
    const netComp = netlist.components.find(c => c.id === comp.id);
    if (netComp) netComp.resistance = rVals[nextIdx];
    netlist.solve();
    showHoverCard('RESISTOR CHANGED', `Updated resistance to ${rVals[nextIdx]}Ω`);
  } else if (comp.type === 'button') {
    comp.press();
    setTimeout(() => comp.release(), 300);
    showHoverCard('BUTTON PRESSED', 'Closed momentary tactile contact.');
  }
};

// 9. Multimeter Probe Interaction
document.getElementById('canvas3d-container').addEventListener('click', () => {
  if (activeTool === 'multimeter' && workspace.hoveredAnchor) {
    const anchor = workspace.hoveredAnchor;
    if (!dmmProbeA) {
      dmmProbeA = anchor;
      dmmReadout.textContent = `Probe A: ${anchor.label}. Now click Point B`;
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

// 10. Interactive Component Tweaks Panel Listeners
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
    for (const [id, comp] of workspace.components) {
      if (comp.type === 'resistor') comp.setResistance(val);
    }
    for (const comp of netlist.components) {
      if (comp.type === 'resistor') comp.resistance = val;
    }
    netlist.solve();
    if (soundEnabled) soundManager.playClick();
  });
});

delaySlider.addEventListener('input', (e) => {
  const val = e.target.value;
  delayDisplay.textContent = `${val}ms`;

  let currentCode = sketchEditor.value;
  currentCode = currentCode.replace(/delay\(\s*\d+\s*\)/g, `delay(${val})`);
  sketchEditor.value = currentCode;
  arduinoEngine.setSketch(currentCode);
});

speedSelect.addEventListener('change', (e) => {
  const speed = parseFloat(e.target.value);
  arduinoEngine.setSpeed(speed);
  if (soundEnabled) soundManager.playClick();
});

// 11. Camera Preset Chips
document.querySelectorAll('.preset-chip-btn[data-preset]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-chip-btn[data-preset]').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const preset = btn.dataset.preset;
    workspace.setCameraPreset(preset);
    if (soundEnabled) soundManager.playClick();
  });
});

// Sound Toggle
soundToggleBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundToggleBtn.textContent = soundEnabled ? '🔊' : '🔇';
  soundToggleBtn.title = soundEnabled ? 'Mute Sounds' : 'Unmute Sounds';
});

// 12. Floating Tool Dock Buttons
document.querySelectorAll('.tool-pill-btn[data-tool]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tool-pill-btn[data-tool]').forEach(b => {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    activeTool = btn.dataset.tool;
    workspace.currentTool = activeTool;
    if (soundEnabled) soundManager.playClick();

    if (activeTool === 'multimeter') {
      dmmStatusBox.style.display = 'flex';
      dmmReadout.textContent = 'Touch any point A, then point B';
      showHoverCard('MULTIMETER PROBE ACTIVE', 'Click any two pins or holes to test voltage or continuity.');
    } else {
      dmmStatusBox.style.display = 'none';
      dmmProbeA = null;
      dmmProbeB = null;
    }

    if (activeTool === 'wire') {
      showHoverCard('WIRE MODE ACTIVE', 'Click any hole or pin to start a wire, then click a second hole to complete the connection.');
    }
  });
});

// Component Tray Drawer Toggle
const floatingComponentTray = document.getElementById('floatingComponentTray');
const trayToggleBtn = document.getElementById('trayToggleBtn');
const trayCloseBtn = document.getElementById('trayCloseBtn');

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
  updateCircuitChecks();
  showHoverCard('WIRES CLEARED', 'All jumper wires have been removed from the workspace.');
});

// Camera controls
document.getElementById('homeCameraBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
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
  } else if (e.key === '1') {
    workspace.setCameraPreset('isometric');
  } else if (e.key === '2') {
    workspace.setCameraPreset('topdown');
  } else if (e.key === '3') {
    workspace.setCameraPreset('uno');
  } else if (e.key === '4') {
    workspace.setCameraPreset('breadboard');
  }
});

// Copy code button
document.getElementById('copyCodeBtn').addEventListener('click', () => {
  if (soundEnabled) soundManager.playClick();
  navigator.clipboard.writeText(sketchEditor.value).then(() => {
    showHoverCard('SKETCH COPIED', 'Arduino sketch copied to clipboard.');
  }).catch(() => {
    showHoverCard('SKETCH', 'Ready to compile and simulate.');
  });
});

// Carousel scroll navigation
document.getElementById('carouselLeft').addEventListener('click', () => {
  lessonsTrack.scrollBy({ left: -220, behavior: 'smooth' });
});
document.getElementById('carouselRight').addEventListener('click', () => {
  lessonsTrack.scrollBy({ left: 220, behavior: 'smooth' });
});

// Bottom Dock Navigation Buttons
const dockHomeBtn = document.getElementById('dockHomeBtn');
const dockLessonsBtn = document.getElementById('dockLessonsBtn');
const dockPartBtn = document.getElementById('dockPartBtn');
const dockRunBtn = document.getElementById('dockRunBtn');

if (dockHomeBtn) {
  dockHomeBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    workspace.setCameraPreset('isometric');
  });
}
if (dockLessonsBtn) {
  dockLessonsBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    document.querySelector('.lessons-track')?.scrollIntoView({ behavior: 'smooth' });
  });
}
if (dockPartBtn) {
  dockPartBtn.addEventListener('click', () => {
    if (soundEnabled) soundManager.playClick();
    const isVisible = floatingComponentTray.style.display === 'block';
    floatingComponentTray.style.display = isVisible ? 'none' : 'block';
  });
}
if (dockRunBtn) {
  dockRunBtn.addEventListener('click', () => {
    runSimulationBtn.click();
  });
}

// Component Tray placement buttons
document.querySelectorAll('.component-card-btn[data-part]').forEach(btn => {
  btn.addEventListener('click', () => {
    const partType = btn.dataset.part;
    if (soundEnabled) soundManager.playClick();

    const existing = netlist.components.find(c => c.type === partType);
    if (!existing) {
      let pinAnchors = ['bb-e-16', 'bb-e-18'];
      if (partType === 'resistor') pinAnchors = ['bb-d-12', 'bb-d-16'];
      if (partType === 'button') pinAnchors = ['bb-e-22', 'bb-e-24', 'bb-f-22', 'bb-f-24'];
      if (partType === 'potentiometer') pinAnchors = ['bb-i-20', 'bb-i-21', 'bb-i-22'];
      if (partType === 'servo') pinAnchors = ['bb-h-6', 'bb-h-7', 'bb-h-8'];
      if (partType === 'buzzer') pinAnchors = ['bb-h-26', 'bb-h-28'];

      const compObj = workspace.addComponent(partType, { pinAnchors });
      netlist.addComponent({
        id: `${partType}_${Date.now()}`,
        type: partType,
        pinAnchors,
        meshObj: compObj
      });
      updateCircuitChecks();
      showHoverCard(`${partType.toUpperCase()} PLACED`, `Added ${partType} to the breadboard.`);
      floatingComponentTray.style.display = 'none';
    } else {
      showHoverCard(`${partType.toUpperCase()}`, `${partType} is already placed on the breadboard.`);
    }
  });
});

// Expose for inspection and debugging
window.__workspace = workspace;
window.__netlist = netlist;

// Initial boot
renderCarousel();
selectLesson(currentLessonIndex);
