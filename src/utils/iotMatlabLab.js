/**
 * Simulated ThingSpeak Cloud Channel & MATLAB Analysis Lab
 * Runs entirely client-side using live sensor/pin values from the Ardence workbench.
 */

const MATLAB_PRESETS = {
  movavg: {
    name: 'Moving Average',
    code: `% ThingSpeak Field 1 Smoothing Filter
data = thingSpeakRead(2481092, 'Fields', 1, 'NumPoints', 24);
win = 4;
smooth = movmean(data, win);
avgVal = mean(data);
fprintf('Samples: %d | Mean: %.2f | Filtered Last: %.2f\\n', length(data), avgVal, smooth(end));
plot(data); hold on; plot(smooth, 'LineWidth', 2);`
  },
  fft: {
    name: 'FFT Spectrum',
    code: `% Spectral Analysis of Field 1 Telemetry
y = thingSpeakRead(2481092, 'Fields', 1, 'NumPoints', 24);
y = y - mean(y);
Y = abs(fft(y));
[pk, idx] = max(Y(2:floor(end/2)));
fprintf('Dominant Bin: #%d | Peak Mag: %.2f\\n', idx, pk);
stem(Y(1:floor(end/2)));`
  },
  alerts: {
    name: 'Threshold Alerts',
    code: `% Anomaly & Threshold Check
f1 = thingSpeakRead(2481092, 'Fields', 1, 'NumPoints', 24);
thresh = mean(f1) + 0.8 * std(f1);
hits = sum(f1 > thresh);
fprintf('Mean: %.2f | Std: %.2f | Limit: %.2f | Alerts: %d\\n', mean(f1), std(f1), thresh, hits);
plot(f1); yline(thresh, '--r');`
  },
  step: {
    name: 'Step Response',
    code: `% First-Order RC / Thermal Step Model
t = linspace(0, 10, 24);
tau = 2.2;
y = 1 - exp(-t / tau);
fprintf('tau = %.1f s | 63%% at t=%.1f s | Final: %.3f\\n', tau, tau, y(end));
plot(t, y, 'LineWidth', 2);`
  }
};

const state = {
  channelId: 2481092,
  streaming: true,
  timer: null,
  field1Name: 'Field 1 (Temp / Sig)',
  field2Name: 'Field 2 (Hum / Load)',
  f1Unit: '°C',
  f2Unit: '%',
  samples: [],
  activePreset: 'movavg',
  matlabCode: MATLAB_PRESETS.movavg.code,
  matlabLog: 'MATLAB Engine ready (Simulated R2024b). Click "Run MATLAB" to analyze the live ThingSpeak buffer.',
  matlabSeries: null,
  matlabMode: 'overlay' // 'overlay' | 'stem' | 'threshold' | 'step'
};

function seedSamples() {
  if (state.samples.length > 0) return;
  const now = Date.now();
  for (let i = 19; i >= 0; i--) {
    const t = new Date(now - i * 4000).toTimeString().slice(0, 8);
    const f1 = Number((24.0 + Math.sin(i * 0.45) * 2.2 + (Math.random() - 0.5) * 0.6).toFixed(2));
    const f2 = Number((52.0 + Math.cos(i * 0.35) * 6.0 + (Math.random() - 0.5) * 1.4).toFixed(1));
    state.samples.push({ t, f1, f2 });
  }
}

function readBenchFields(getContextFn) {
  const ctx = typeof getContextFn === 'function' ? getContextFn() : {};
  const t = new Date().toTimeString().slice(0, 8);

  if (ctx.type === 'dht22') {
    state.field1Name = 'Temperature';
    state.field2Name = 'Humidity';
    state.f1Unit = '°C';
    state.f2Unit = '%';
    return {
      t,
      f1: Number((ctx.temperature + (Math.random() - 0.5) * 0.4).toFixed(2)),
      f2: Number((ctx.humidity + (Math.random() - 0.5) * 1.2).toFixed(1))
    };
  }
  if (ctx.type === 'ultrasonic') {
    state.field1Name = 'Distance';
    state.field2Name = 'Echo Pulse';
    state.f1Unit = 'cm';
    state.f2Unit = 'µs';
    const cm = Number((ctx.distance + (Math.random() - 0.5) * 0.8).toFixed(1));
    return { t, f1: cm, f2: Math.round(cm * 58) };
  }
  if (ctx.type === 'ldr') {
    state.field1Name = 'Ambient Light';
    state.field2Name = 'Divider V';
    state.f1Unit = '%';
    state.f2Unit = 'V';
    const pct = Number(((ctx.lightLevel ?? 0.75) * 100 + (Math.random() - 0.5) * 2).toFixed(1));
    return { t, f1: Math.max(0, Math.min(100, pct)), f2: Number(((1 - (ctx.lightLevel ?? 0.75)) * 5).toFixed(2)) };
  }
  state.field1Name = 'Pin Signal';
  state.field2Name = 'Bus Load';
  state.f1Unit = 'V';
  state.f2Unit = '%';
  const baseV = ctx.voltage ?? 0;
  return {
    t,
    f1: Number((baseV > 0 ? baseV + (Math.random() - 0.5) * 0.12 : 24 + Math.sin(Date.now() * 0.001) * 1.8).toFixed(2)),
    f2: Number((48 + Math.cos(Date.now() * 0.0008) * 10 + (Math.random() - 0.5) * 1.5).toFixed(1))
  };
}

function drawChart(canvas, seriesA, seriesB, labelA, labelB, colorA, colorB, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const isDark = ['midnight', 'sage'].includes(document.documentElement.getAttribute('data-theme'));

  ctx.fillStyle = isDark ? '#0f172a' : '#fbf8f3';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid lines
  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(92,77,66,0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const drawLine = (vals, color, dashed = false) => {
    if (!vals || vals.length < 2) return;
    const min = Math.min(...vals, ...(opts.minRef !== undefined ? [opts.minRef] : []));
    const max = Math.max(...vals, ...(opts.maxRef !== undefined ? [opts.maxRef] : []));
    const span = Math.max(0.5, max - min);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    vals.forEach((v, i) => {
      const x = 10 + (i / (vals.length - 1)) * (w - 20);
      const y = h - 18 - ((v - min) / span) * (h - 34);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  };

  if (opts.mode === 'stem' && seriesA?.length) {
    const max = Math.max(0.1, ...seriesA);
    ctx.strokeStyle = colorA;
    ctx.fillStyle = colorA;
    ctx.lineWidth = 2;
    seriesA.forEach((v, i) => {
      const x = 16 + (i / Math.max(1, seriesA.length - 1)) * (w - 32);
      const y = h - 18 - (v / max) * (h - 36);
      ctx.beginPath(); ctx.moveTo(x, h - 18); ctx.lineTo(x, y); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    drawLine(seriesA, colorA, false);
    if (seriesB) drawLine(seriesB, colorB, opts.dashedB);
  }

  // Legend
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillStyle = colorA;
  ctx.fillText(labelA, 10, 12);
  if (labelB) {
    ctx.fillStyle = colorB;
    ctx.fillText(labelB, 130, 12);
  }
}

function runMatlabAnalysis(codeText) {
  state.matlabCode = codeText;
  const f1 = state.samples.map(s => s.f1);
  if (f1.length < 4) return;
  const mean = f1.reduce((a, b) => a + b, 0) / f1.length;
  const std = Math.sqrt(f1.reduce((a, b) => a + (b - mean) ** 2, 0) / f1.length);

  if (codeText.includes('fft')) {
    const centered = f1.map(v => v - mean);
    const half = Math.floor(centered.length / 2);
    const mags = [];
    let peakMag = 0;
    let peakBin = 1;
    for (let k = 0; k < half; k++) {
      let re = 0; let im = 0;
      for (let n = 0; n < centered.length; n++) {
        const ang = (2 * Math.PI * k * n) / centered.length;
        re += centered[n] * Math.cos(ang);
        im -= centered[n] * Math.sin(ang);
      }
      const m = Math.hypot(re, im);
      mags.push(m);
      if (k > 0 && m > peakMag) { peakMag = m; peakBin = k; }
    }
    state.matlabSeries = { a: mags, b: null, labelA: '|FFT(Field 1)|', labelB: '' };
    state.matlabMode = 'stem';
    state.matlabLog = `>> run('analysis.m')\nSamples: ${f1.length} | Dominant Bin: #${peakBin} | Peak Mag: ${peakMag.toFixed(2)}\nDC Offset removed: ${mean.toFixed(2)} ${state.f1Unit}`;
  } else if (codeText.includes('thresh') || codeText.includes('yline')) {
    const limit = mean + 0.8 * std;
    const hits = f1.filter(v => v > limit).length;
    state.matlabSeries = { a: f1, b: f1.map(() => limit), labelA: 'Field 1', labelB: `Limit ${limit.toFixed(2)}`, dashedB: true };
    state.matlabMode = 'threshold';
    state.matlabLog = `>> run('alerts.m')\nMean: ${mean.toFixed(2)} | Std: ${std.toFixed(2)} | Limit: ${limit.toFixed(2)} | Alerts: ${hits}`;
  } else if (codeText.includes('exp(') || codeText.includes('linspace')) {
    const tau = 2.2;
    const y = Array.from({ length: 24 }, (_, i) => {
      const t = (i / 23) * 10;
      return 1 - Math.exp(-t / tau);
    });
    state.matlabSeries = { a: y, b: null, labelA: 'Step y(t)=1-e^(-t/τ)', labelB: '' };
    state.matlabMode = 'step';
    state.matlabLog = `>> run('step_response.m')\ntau = ${tau.toFixed(1)} s | 63.2% rise at t=${tau.toFixed(1)} s | Final: ${y[y.length - 1].toFixed(3)}`;
  } else {
    const win = 4;
    const smooth = f1.map((_, i) => {
      const slice = f1.slice(Math.max(0, i - win + 1), i + 1);
      return slice.reduce((a, b) => a + b, 0) / slice.length;
    });
    state.matlabSeries = { a: f1, b: smooth, labelA: 'Raw Field 1', labelB: 'MovMean(4)' };
    state.matlabMode = 'overlay';
    state.matlabLog = `>> run('movavg.m')\nSamples: ${f1.length} | Mean: ${mean.toFixed(2)} | Min: ${Math.min(...f1).toFixed(2)} | Max: ${Math.max(...f1).toFixed(2)} | Filtered Last: ${smooth[smooth.length - 1].toFixed(2)}`;
  }
}

export function renderIotMatlabPanel(container, getContextFn) {
  if (!container) return;
  seedSamples();
  if (!state.matlabSeries) runMatlabAnalysis(state.matlabCode);

  const latest = state.samples[state.samples.length - 1] || { t: '--', f1: 0, f2: 0 };
  const apiUrl = `https://api.thingspeak.com/update?api_key=DEMO_WRITE_KEY&field1=${latest.f1}&field2=${latest.f2}`;

  container.innerHTML = `
    <div style="display:grid; gap:10px;">
      <div class="diagram-card" style="padding:10px 12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <div>
            <strong style="font-size:12.5px;">ThingSpeak Channel #${state.channelId}</strong>
            <span style="font-size:10px;opacity:0.75;margin-left:6px;">(Simulated Cloud Feed)</span>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="tweak-btn" id="tsToggleBtn" style="padding:3px 9px;font-size:11px;">${state.streaming ? 'Pause Feed' : 'Stream Feed'}</button>
            <button class="tweak-btn" id="tsPushBtn" style="padding:3px 9px;font-size:11px;">+ Log Sample</button>
          </div>
        </div>
        <canvas id="tsLiveCanvas" width="380" height="118" style="width:100%;height:112px;border-radius:8px;border:1px solid rgba(120,110,100,0.25);"></canvas>
        <div style="display:flex;justify-content:space-between;font-family:'JetBrains Mono',monospace;font-size:10.5px;margin-top:6px;gap:8px;flex-wrap:wrap;">
          <span>F1 (${state.field1Name}): <b>${latest.f1} ${state.f1Unit}</b></span>
          <span>F2 (${state.field2Name}): <b>${latest.f2} ${state.f2Unit}</b></span>
          <span style="opacity:0.75;">Last: ${latest.t}</span>
        </div>
        <div style="margin-top:6px;padding:5px 8px;border-radius:6px;background:rgba(15,23,42,0.06);font-family:'JetBrains Mono',monospace;font-size:9.5px;word-break:break-all;opacity:0.85;">
          GET ${apiUrl}
        </div>
      </div>

      <div class="diagram-card" style="padding:10px 12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="font-size:12.5px;">MATLAB Analysis Script</strong>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            ${Object.entries(MATLAB_PRESETS).map(([k, p]) =>
              `<button class="tweak-btn ${state.activePreset === k ? 'active' : ''}" data-ml-preset="${k}" style="padding:2px 7px;font-size:10px;">${p.name}</button>`
            ).join('')}
          </div>
        </div>
        <textarea id="mlScriptBox" spellcheck="false" style="width:100%;height:90px;font-family:'JetBrains Mono',monospace;font-size:10.5px;line-height:1.4;border-radius:8px;border:1px solid rgba(120,110,100,0.3);padding:6px 8px;resize:vertical;background:#1e293b;color:#e2e8f0;">${state.matlabCode}</textarea>
        <div style="display:flex;justify-content:flex-end;margin:6px 0;">
          <button class="tweak-btn active" id="mlRunBtn" style="padding:4px 12px;font-size:11px;">Run MATLAB</button>
        </div>
        <canvas id="mlPlotCanvas" width="380" height="106" style="width:100%;height:100px;border-radius:8px;border:1px solid rgba(120,110,100,0.25);"></canvas>
        <pre id="mlOutputPre" style="margin:6px 0 0;padding:6px 8px;border-radius:6px;background:#0f172a;color:#cbd5e1;font-family:'JetBrains Mono',monospace;font-size:10px;white-space:pre-wrap;line-height:1.35;">${state.matlabLog}</pre>
      </div>
    </div>
  `;

  drawChart(
    document.getElementById('tsLiveCanvas'),
    state.samples.map(s => s.f1),
    state.samples.map(s => s.f2),
    `F1 ${state.field1Name}`,
    `F2 ${state.field2Name}`,
    '#0f8b8d',
    '#d97706'
  );
  if (state.matlabSeries) {
    drawChart(
      document.getElementById('mlPlotCanvas'),
      state.matlabSeries.a,
      state.matlabSeries.b,
      state.matlabSeries.labelA,
      state.matlabSeries.labelB,
      '#2563eb',
      '#dc2626',
      { mode: state.matlabMode, dashedB: state.matlabSeries.dashedB }
    );
  }

  document.getElementById('tsToggleBtn')?.addEventListener('click', () => {
    state.streaming = !state.streaming;
    if (state.streaming) startIotStream(getContextFn, container);
    else stopIotStream();
    renderIotMatlabPanel(container, getContextFn);
  });

  document.getElementById('tsPushBtn')?.addEventListener('click', () => {
    state.samples.push(readBenchFields(getContextFn));
    if (state.samples.length > 24) state.samples.shift();
    runMatlabAnalysis(document.getElementById('mlScriptBox')?.value || state.matlabCode);
    renderIotMatlabPanel(container, getContextFn);
  });

  container.querySelectorAll('[data-ml-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.mlPreset;
      state.activePreset = k;
      state.matlabCode = MATLAB_PRESETS[k].code;
      runMatlabAnalysis(state.matlabCode);
      renderIotMatlabPanel(container, getContextFn);
    });
  });

  document.getElementById('mlRunBtn')?.addEventListener('click', () => {
    const code = document.getElementById('mlScriptBox')?.value || state.matlabCode;
    runMatlabAnalysis(code);
    renderIotMatlabPanel(container, getContextFn);
  });

  if (state.streaming && !state.timer) {
    startIotStream(getContextFn, container);
  }
}

export function startIotStream(getContextFn, container) {
  stopIotStream();
  state.timer = setInterval(() => {
    if (!state.streaming) return;
    const canvas = document.getElementById('tsLiveCanvas');
    if (!canvas) { stopIotStream(); return; }
    state.samples.push(readBenchFields(getContextFn));
    if (state.samples.length > 24) state.samples.shift();
    renderIotMatlabPanel(container, getContextFn);
  }, 2800);
}

export function stopIotStream() {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
}
