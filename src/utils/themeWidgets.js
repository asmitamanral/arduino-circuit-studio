/**
 * Theme-Unique Interactive Diagrams & Visual Filler Widgets
 * Renders a completely different interactive SVG diagram / telemetry element
 * depending on the active theme:
 * - paper    : Old Money Archival Horology & Ohm's Law Brass Folio
 * - midnight : Cyberpunk Interactive 14-Pin Bus Matrix & Neon Signal Radar
 * - sage     : Modern Earth Solar Energy Flow & Clean-Power Efficiency Lab
 */

export function renderThemeShowcaseWidget(container, theme = 'paper', lesson = null) {
  if (!container) return;

  if (theme === 'midnight') {
    const pins = ['D0·RX', 'D1·TX', 'D2', 'D3~', 'D4', 'D5~', 'D6~', 'D7', 'D8', 'D9~', 'D10~', 'D11~', 'D12', 'D13'];
    const pinHints = {
      'D0·RX': 'Serial Receive (UART)',
      'D1·TX': 'Serial Transmit (UART)',
      'D2': 'External Interrupt INT0',
      'D3~': 'Hardware PWM · 490 Hz',
      'D4': 'General Digital I/O',
      'D5~': 'Hardware PWM · 980 Hz',
      'D6~': 'Hardware PWM · 980 Hz',
      'D7': 'General Digital I/O',
      'D8': 'General Digital I/O',
      'D9~': 'Servo / Timer1 PWM',
      'D10~': 'SPI CS / PWM',
      'D11~': 'SPI MOSI / PWM',
      'D12': 'SPI MISO',
      'D13': 'Built-in LED / SPI SCK'
    };
    container.innerHTML = `
      <div class="tw-card tw-cyber">
        <div class="tw-head">
          <span class="tw-kicker">CYBERNET // PIN BUS MATRIX</span>
          <span class="tw-live-dot">LIVE</span>
        </div>
        <div class="tw-cyber-grid">
          <svg class="tw-cyber-radar" viewBox="0 0 110 110" aria-hidden="true">
            <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(0,240,255,0.22)" stroke-width="1"/>
            <circle cx="55" cy="55" r="31" fill="none" stroke="rgba(0,240,255,0.32)" stroke-dasharray="4 4" stroke-width="1"/>
            <circle cx="55" cy="55" r="16" fill="none" stroke="rgba(255,46,136,0.45)" stroke-width="1.2"/>
            <line x1="9" y1="55" x2="101" y2="55" stroke="rgba(0,240,255,0.18)"/>
            <line x1="55" y1="9" x2="55" y2="101" stroke="rgba(0,240,255,0.18)"/>
            <path d="M55 55 L88 26 A46 46 0 0 1 99 55 Z" fill="rgba(0,240,255,0.18)"/>
            <circle cx="72" cy="39" r="3.2" fill="#00f0ff"/>
            <circle cx="38" cy="68" r="2.8" fill="#ff2e88"/>
            <circle cx="55" cy="55" r="3" fill="#fff"/>
          </svg>
          <div class="tw-pin-bank">
            ${pins.map((p, i) => `<button class="tw-pin-btn${i === 13 ? ' active' : ''}" data-pin="${p}" data-hint="${pinHints[p]}">${p}</button>`).join('')}
          </div>
        </div>
        <div class="tw-cyber-status" id="twCyberStatus">D13 · Built-in LED / SPI SCK — Click any pin node to inspect</div>
      </div>
    `;
    const statusEl = container.querySelector('#twCyberStatus');
    container.querySelectorAll('.tw-pin-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.tw-pin-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (statusEl) statusEl.textContent = `${btn.dataset.pin} · ${btn.dataset.hint}`;
      });
    });
  } else if (theme === 'sage') {
    const basePct = lesson && lesson.id >= 7 ? 74 : 91;
    container.innerHTML = `
      <div class="tw-card tw-earth">
        <div class="tw-head">
          <span class="tw-kicker">SOLAR FLOW · CLEAN ENERGY BUDGET</span>
          <span class="tw-eco-badge" id="twEcoEff">${basePct}% EFF</span>
        </div>
        <svg class="tw-earth-svg" viewBox="0 0 360 92" aria-label="Solar panel energy flow diagram">
          <rect x="8" y="18" width="76" height="54" rx="10" fill="rgba(74,222,128,0.12)" stroke="#4ade80" stroke-width="1.5"/>
          <line x1="28" y1="18" x2="28" y2="72" stroke="rgba(74,222,128,0.35)"/>
          <line x1="48" y1="18" x2="48" y2="72" stroke="rgba(74,222,128,0.35)"/>
          <line x1="68" y1="18" x2="68" y2="72" stroke="rgba(74,222,128,0.35)"/>
          <line x1="8" y1="45" x2="84" y2="45" stroke="rgba(74,222,128,0.35)"/>
          <text x="46" y="86" text-anchor="middle" fill="#a7f3d0" font-size="9" font-family="monospace">SOLAR CELL</text>

          <path d="M86 45 L138 45" stroke="#e0b960" stroke-width="2" stroke-dasharray="5 4"/>
          <circle cx="112" cy="45" r="3.5" fill="#e0b960"/>

          <rect x="140" y="18" width="80" height="54" rx="10" fill="rgba(224,185,96,0.12)" stroke="#e0b960" stroke-width="1.5"/>
          <text x="180" y="42" text-anchor="middle" fill="#fef3c7" font-size="11" font-weight="bold" font-family="monospace">5V REG</text>
          <text x="180" y="56" text-anchor="middle" fill="#c5dcc9" font-size="9" font-family="monospace">LiFePO₄</text>
          <text x="180" y="86" text-anchor="middle" fill="#e0b960" font-size="9" font-family="monospace">STORAGE</text>

          <path d="M222 45 L274 45" stroke="#4ade80" stroke-width="2" stroke-dasharray="5 4"/>
          <circle cx="248" cy="45" r="3.5" fill="#4ade80"/>

          <rect x="276" y="18" width="76" height="54" rx="10" fill="rgba(110,231,183,0.12)" stroke="#6ee7b7" stroke-width="1.5"/>
          <text x="314" y="42" text-anchor="middle" fill="#f3f8f2" font-size="10.5" font-weight="bold" font-family="monospace">BOARD</text>
          <text x="314" y="56" text-anchor="middle" fill="#86efac" font-size="9" font-family="monospace" id="twEcoRuntime">~28 hrs</text>
          <text x="314" y="86" text-anchor="middle" fill="#a7f3d0" font-size="9" font-family="monospace">LOAD</text>
        </svg>
        <div class="tw-earth-controls">
          <button class="tw-eco-mode active" data-sun="100" data-hrs="34 hrs" data-eff="94%">Direct Sun</button>
          <button class="tw-eco-mode" data-sun="60" data-hrs="19 hrs" data-eff="82%">Partly Cloudy</button>
          <button class="tw-eco-mode" data-sun="25" data-hrs="11 hrs" data-eff="68%">Dusk Reserve</button>
        </div>
      </div>
    `;
    const effEl = container.querySelector('#twEcoEff');
    const rtEl = container.querySelector('#twEcoRuntime');
    container.querySelectorAll('.tw-eco-mode').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.tw-eco-mode').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (effEl) effEl.textContent = `${btn.dataset.eff} EFF`;
        if (rtEl) rtEl.textContent = `~${btn.dataset.hrs}`;
      });
    });
  } else {
    // PAPER — Old Money Archival Folio & Interactive Ohm's Law Dial
    container.innerHTML = `
      <div class="tw-card tw-atelier">
        <div class="tw-head">
          <span class="tw-kicker">FOLIO PLATE · OHM'S LAW INSTRUMENT</span>
          <span class="tw-folio-no">NO. ${lesson ? lesson.codeNumber : '01'}</span>
        </div>
        <div class="tw-atelier-body">
          <svg class="tw-brass-dial" viewBox="0 0 120 120" aria-label="Ohm's Law Triangle">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#9a7a44" stroke-width="1.4"/>
            <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(154,122,68,0.4)" stroke-dasharray="2 4" stroke-width="1"/>
            <polygon points="60,18 98,88 22,88" fill="rgba(154,122,68,0.08)" stroke="#5c1f24" stroke-width="1.6"/>
            <line x1="39" y1="56" x2="81" y2="56" stroke="#9a7a44" stroke-width="1.2"/>
            <line x1="60" y1="56" x2="60" y2="88" stroke="#9a7a44" stroke-width="1.2"/>
            <text x="60" y="47" text-anchor="middle" fill="#5c1f24" font-family="Georgia, serif" font-size="18" font-weight="bold">V</text>
            <text x="45" y="79" text-anchor="middle" fill="#1f1612" font-family="Georgia, serif" font-size="15" font-weight="bold">I</text>
            <text x="75" y="79" text-anchor="middle" fill="#1f1612" font-family="Georgia, serif" font-size="15" font-weight="bold">R</text>
          </svg>
          <div class="tw-atelier-controls">
            <div class="tw-ohm-eq" id="twOhmEq">V = I × R &nbsp;→&nbsp; 5.0 V</div>
            <p class="tw-atelier-note">Select a quantity below to isolate its classical relation:</p>
            <div class="tw-ohm-btns">
              <button class="tw-ohm-btn active" data-eq="V = I × R  →  5.0 V">Solve V</button>
              <button class="tw-ohm-btn" data-eq="I = V / R  →  22.7 mA">Solve I</button>
              <button class="tw-ohm-btn" data-eq="R = V / I  →  220 Ω">Solve R</button>
            </div>
          </div>
        </div>
      </div>
    `;
    const eqEl = container.querySelector('#twOhmEq');
    container.querySelectorAll('.tw-ohm-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.tw-ohm-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (eqEl) eqEl.textContent = btn.dataset.eq;
      });
    });
  }
}
