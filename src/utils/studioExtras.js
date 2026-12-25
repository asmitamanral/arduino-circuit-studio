/**
 * Ardence Studio Extras:
 * - Board Spec Comparison Matrix (Uno vs ESP32 vs RPi 4 vs SIM800L GSM)
 * - Pure Web Audio Per-Theme Ambient Soundscape Synth (zero audio assets)
 * - Exportable 3D Circuit Wiring Sheet PNG Poster Generator
 */

export const BOARD_COMPARISON = [
  {
    id: 'uno',
    name: 'Arduino Uno R3',
    chip: 'ATmega328P',
    voltage: '5.0 V',
    clock: '16 MHz',
    clockPct: 12,
    wireless: 'None (USB-B)',
    io: '14 Digital · 6 Analog',
    ioPct: 35,
    lang: 'C++ (.ino)',
    bestFor: 'Learning electronics, servos, sensors & reliable 5V logic.'
  },
  {
    id: 'esp32',
    name: 'ESP32 DevKit V1',
    chip: 'ESP-WROOM-32',
    voltage: '3.3 V',
    clock: '240 MHz Dual-Core',
    clockPct: 55,
    wireless: 'Wi-Fi + BLE 4.2',
    io: '30 GPIOs · Touch · ADC',
    ioPct: 68,
    lang: 'C++ / MicroPython',
    bestFor: 'Smart home IoT, web dashboards, MQTT & wireless nodes.'
  },
  {
    id: 'rpi',
    name: 'Raspberry Pi 4B',
    chip: 'BCM2711 Quad A72',
    voltage: '5.1 V (3.3V GPIO)',
    clock: '1.5 GHz Quad-Core',
    clockPct: 100,
    wireless: 'Wi-Fi + BT 5 + GbE',
    io: '40-Pin Header · HDMI',
    ioPct: 100,
    lang: 'Python / Linux',
    bestFor: 'Edge AI, cameras, full web servers & desktop robotics.'
  },
  {
    id: 'gsm',
    name: 'SIM800L GSM',
    chip: 'Quad-Band Modem',
    voltage: '3.7–4.2 V (2A peak)',
    clock: 'UART AT Commands',
    clockPct: 24,
    wireless: '2G Cellular SMS/GPRS',
    io: 'TX · RX · RST · NET',
    ioPct: 18,
    lang: 'AT Serial',
    bestFor: 'Off-grid SMS alerts, GPS trackers & remote farm sensors.'
  }
];

export class AmbientSoundscape {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.nodes = [];
    this.enabled = false;
    this.theme = 'paper';
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  stopNodes() {
    this.nodes.forEach((n) => {
      try { n.stop?.(); } catch {}
      try { n.disconnect?.(); } catch {}
    });
    this.nodes = [];
  }

  buildThemeSound(theme) {
    this.stopNodes();
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;

    if (theme === 'midnight') {
      // Quiet cyberpunk deep-space harmonic drone
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      osc1.type = 'sawtooth'; osc1.frequency.value = 55;
      osc2.type = 'triangle'; osc2.frequency.value = 110.4;
      filt.type = 'lowpass'; filt.frequency.value = 240; filt.Q.value = 4;
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.14; lfoGain.gain.value = 95;
      lfo.connect(lfoGain); lfoGain.connect(filt.frequency);
      osc1.connect(filt); osc2.connect(filt); filt.connect(this.master);
      osc1.start(now); osc2.start(now); lfo.start(now);
      this.nodes.push(osc1, osc2, lfo, filt, lfoGain);
    } else if (theme === 'sage') {
      // Gentle clean-energy sunlit harmonic fifth chord
      [196, 293.66, 392].forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.value = idx === 0 ? 0.35 : 0.18;
        osc.connect(g); g.connect(this.master);
        osc.start(now);
        this.nodes.push(osc, g);
      });
    } else {
      // Warm museum-room soft velvet tone (Old Money)
      [146.83, 220].forEach((f) => {
        const osc = this.ctx.createOscillator();
        const filt = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        filt.type = 'lowpass'; filt.frequency.value = 320;
        g.gain.value = 0.28;
        osc.connect(filt); filt.connect(g); g.connect(this.master);
        osc.start(now);
        this.nodes.push(osc, filt, g);
      });
    }
  }

  toggle(theme = this.theme) {
    this.theme = theme;
    if (!this.enabled) {
      if (!this.ensureCtx()) return false;
      this.buildThemeSound(theme);
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(0.055, this.ctx.currentTime + 0.55);
      this.enabled = true;
    } else {
      if (this.master && this.ctx) {
        this.master.gain.cancelScheduledValues(this.ctx.currentTime);
        this.master.gain.linearRampToValueAtTime(0.0, this.ctx.currentTime + 0.35);
      }
      this.enabled = false;
      setTimeout(() => { if (!this.enabled) this.stopNodes(); }, 400);
    }
    return this.enabled;
  }

  setTheme(theme) {
    this.theme = theme;
    if (this.enabled && this.ctx) this.buildThemeSound(theme);
  }
}

export function exportCircuitSnapshotPng(canvasEl, lesson, theme = 'paper') {
  if (!canvasEl) return false;
  const W = 1280;
  const H = 820;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  const palettes = {
    paper:    { bg: '#f6efe2', card: '#fffcf5', border: '#9a7a44', text: '#1f1612', accent: '#5c1f24', sub: '#6f5427' },
    midnight: { bg: '#061024', card: '#0b1832', border: '#00f0ff', text: '#eef8ff', accent: '#00f0ff', sub: '#ff77b7' },
    sage:     { bg: '#0e2417', card: '#143221', border: '#e0b960', text: '#f3f8f2', accent: '#4ade80', sub: '#e0b960' }
  };
  const p = palettes[theme] || palettes.paper;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Header
  ctx.fillStyle = p.accent;
  ctx.font = 'bold 20px monospace';
  ctx.fillText('ARDENCE · 3D CIRCUIT WIRING SHEET', 52, 68);
  ctx.fillStyle = p.text;
  ctx.font = 'bold 34px Georgia, sans-serif';
  ctx.fillText(`${lesson.codeNumber}. ${lesson.title}`, 52, 114);
  ctx.fillStyle = p.sub;
  ctx.font = '18px sans-serif';
  ctx.fillText(`${lesson.category} · ${lesson.tag} · Theme: ${theme.toUpperCase()}`, 52, 146);

  // 3D Viewport Snapshot
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(52, 174, W - 104, 520, 14);
  ctx.clip();
  try {
    ctx.drawImage(canvasEl, 52, 174, W - 104, 520);
  } catch {
    ctx.fillStyle = p.card;
    ctx.fillRect(52, 174, W - 104, 520);
  }
  ctx.restore();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 174, W - 104, 520);

  // Footer Bill of Materials
  ctx.fillStyle = p.card;
  ctx.fillRect(52, 714, W - 104, 62);
  ctx.strokeStyle = p.border;
  ctx.strokeRect(52, 714, W - 104, 62);
  ctx.fillStyle = p.text;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('SPECS: ' + (lesson.specifications || []).slice(0, 3).map((s) => `${s.key}: ${s.val}`).join('   |   '), 72, 751);

  const link = document.createElement('a');
  link.download = `ardence-${lesson.codeNumber}-${lesson.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
  return true;
}
