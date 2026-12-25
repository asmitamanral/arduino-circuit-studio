/**
 * Interactive Animated Tutorial Walkthrough Player (Video-Style)
 * Works across ALL 12 lessons (Arduino Uno, ESP32, Raspberry Pi 4, SIM800L GSM)
 * Pure SVG + CSS animation — zero external video files needed.
 */

let activePlayerTimer = null;

function getLessonStages(lesson) {
  const id = lesson?.id || 1;
  const board = id >= 11 ? 'SIM800L' : id >= 9 ? 'RPi 4B' : id >= 7 ? 'ESP32' : 'Uno R3';
  const pin = id >= 11 ? 'TX/RX' : id >= 9 ? 'GPIO17' : id >= 7 ? 'GPIO2' : id === 3 ? 'D2' : id === 4 ? 'A0' : id === 6 ? 'D9' : 'D13';

  return [
    {
      title: 'Step 1 · Power & Ground Rail',
      caption: `Verify regulated power and a solid GND return path on the ${board} before adding signal wires.`,
      nodeA: board, nodeB: '5V / 3.3V', nodeC: 'GND 0V', phase: 0
    },
    {
      title: `Step 2 · Signal Routing (${pin})`,
      caption: `Route the primary control signal out of ${pin} through the protection resistor or bus line.`,
      nodeA: pin, nodeB: '220Ω / BUS', nodeC: 'LOAD', phase: 1
    },
    {
      title: 'Step 3 · Active Component Response',
      caption: `Run your sketch to energize the circuit and watch the live waveform pulse on the oscilloscope.`,
      nodeA: 'CODE LOOP', nodeB: 'PWM / AT', nodeC: 'LIVE OUT', phase: 2
    },
    {
      title: 'Step 4 · Measure & Verify',
      caption: `Check node voltage with the Multimeter Probe (M) or toggle X-Ray (X) to inspect breadboard rails.`,
      nodeA: 'PROBE (M)', nodeB: 'CHECKLIST', nodeC: 'VERIFIED', phase: 3
    }
  ];
}

export function renderTutorialPlayer(container, lesson, theme = 'paper') {
  if (!container || !lesson) return;
  if (activePlayerTimer) {
    clearInterval(activePlayerTimer);
    activePlayerTimer = null;
  }

  const stages = getLessonStages(lesson);
  let stepIdx = 0;
  let playing = true;

  const isCyber = theme === 'midnight';
  const isEarth = theme === 'sage';
  const accent = isCyber ? '#00f0ff' : isEarth ? '#4ade80' : '#5c1f24';
  const accent2 = isCyber ? '#ff2e88' : isEarth ? '#e0b960' : '#9a7a44';
  const screenBg = isCyber ? '#040b1a' : isEarth ? '#08180f' : '#faf3e4';
  const labelCol = isCyber ? '#e6fbff' : isEarth ? '#f3f8f2' : '#1f1612';

  const drawStage = () => {
    const s = stages[stepIdx];
    const pct = ((stepIdx + 1) / stages.length) * 100;
    const isBoardArt = Boolean(lesson.image);
    const waveLabel = lesson.id >= 11 ? 'AT+CMGS' : lesson.id >= 9 ? 'GPIOZero' : lesson.id >= 7 ? '2.4 GHz' : '5V TTL';

    container.innerHTML = `
      <div class="tut-player">
        <div class="tut-header">
          <div class="tut-title-wrap">
            <span class="tut-badge">${playing ? '● PLAYING' : '❚❚ PAUSED'}</span>
            <span class="tut-head-text">Interactive Walkthrough · ${lesson.codeNumber}. ${lesson.title}</span>
          </div>
          <span class="tut-step-counter">${stepIdx + 1} / ${stages.length}</span>
        </div>

        <div class="tut-screen" style="background:${screenBg};">
          ${isBoardArt ? `<img src="${lesson.image}" alt="" class="tut-bg-art" />` : ''}
          <div class="tut-screen-scrim"></div>
          <svg class="tut-flow-svg" viewBox="0 0 420 128" aria-label="Animated circuit walkthrough diagram">
            <!-- Animated signal path lines -->
            <path d="M84 64 L166 64" stroke="${accent}" stroke-width="2.5" stroke-dasharray="6 5" class="tut-dash-anim"/>
            <path d="M254 64 L336 64" stroke="${accent2}" stroke-width="2.5" stroke-dasharray="6 5" class="tut-dash-anim"/>

            <!-- Glowing moving pulse dot -->
            <circle r="5" fill="${accent}" class="tut-pulse-dot">
              <animateMotion dur="2.1s" repeatCount="indefinite" path="M84 64 L336 64"/>
            </circle>

            <!-- Node A -->
            <rect x="14" y="34" width="76" height="60" rx="10" fill="rgba(10,18,30,0.82)" stroke="${s.phase === 0 ? accent2 : accent}" stroke-width="2"/>
            <text x="52" y="61" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold" font-family="monospace">${s.nodeA}</text>
            <text x="52" y="77" text-anchor="middle" fill="${accent}" font-size="8.5" font-family="monospace">SOURCE</text>

            <!-- Node B -->
            <rect x="166" y="30" width="88" height="68" rx="12" fill="rgba(10,18,30,0.86)" stroke="${s.phase === 1 || s.phase === 2 ? accent2 : accent}" stroke-width="2"/>
            <text x="210" y="60" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold" font-family="monospace">${s.nodeB}</text>
            <text x="210" y="77" text-anchor="middle" fill="${accent2}" font-size="8.5" font-family="monospace">${waveLabel}</text>

            <!-- Node C -->
            <rect x="330" y="34" width="76" height="60" rx="10" fill="rgba(10,18,30,0.82)" stroke="${s.phase === 3 ? accent : accent2}" stroke-width="2"/>
            <text x="368" y="61" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="bold" font-family="monospace">${s.nodeC}</text>
            <text x="368" y="77" text-anchor="middle" fill="#86efac" font-size="8.5" font-family="monospace">OUTPUT</text>
          </svg>
        </div>

        <div class="tut-caption-bar">
          <div class="tut-cap-title" style="color:${labelCol};">${s.title}</div>
          <div class="tut-cap-text">${s.caption}</div>
        </div>

        <div class="tut-progress-track">
          <div class="tut-progress-fill" style="width:${pct}%;"></div>
        </div>

        <div class="tut-controls">
          <button class="tut-btn" id="tutPrevBtn">← Prev</button>
          <button class="tut-btn tut-btn-play" id="tutPlayBtn">${playing ? 'Pause Walkthrough' : 'Play Walkthrough'}</button>
          <button class="tut-btn" id="tutNextBtn">Next →</button>
        </div>
      </div>
    `;

    container.querySelector('#tutPrevBtn')?.addEventListener('click', () => {
      stepIdx = (stepIdx - 1 + stages.length) % stages.length;
      drawStage();
    });
    container.querySelector('#tutNextBtn')?.addEventListener('click', () => {
      stepIdx = (stepIdx + 1) % stages.length;
      drawStage();
    });
    container.querySelector('#tutPlayBtn')?.addEventListener('click', () => {
      playing = !playing;
      drawStage();
    });
  };

  drawStage();

  activePlayerTimer = setInterval(() => {
    if (!playing || !document.body.contains(container)) return;
    stepIdx = (stepIdx + 1) % stages.length;
    drawStage();
  }, 4200);
}
