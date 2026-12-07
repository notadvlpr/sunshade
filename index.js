const DISPLAY_BANDS = 128;
const HISTORY_COLS = 180;

// 6 primary spectrum-shaping faders matching the rainbow fader bank
const SPECTRUM_FADERS = [
  {
    id: "retuneAmount",
    label: "Map",
    min: 0.0,
    max: 1.0,
    init: 0.85,
    topColor: "#ffb17a",
    bottomColor: "#ff0d00",
    fmt: (v) => `${(v * 100).toFixed(0)}%`
  },
  {
    id: "purify",
    label: "Purify",
    min: 0.0,
    max: 1.0,
    init: 0.65,
    topColor: "#fff26e",
    bottomColor: "#ff7300",
    fmt: (v) => `${(v * 100).toFixed(0)}%`
  },
  {
    id: "hfProtect",
    label: "HF Shade",
    min: 1000.0,
    max: 16000.0,
    init: 3800.0,
    topColor: "#78ff9b",
    bottomColor: "#3ee800",
    fmt: (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v.toFixed(0)}Hz`)
  },
  {
    id: "subClean",
    label: "Sub Shade",
    min: 0.0,
    max: 1.0,
    init: 0.0,
    topColor: "#66fff2",
    bottomColor: "#00e676",
    fmt: (v) => `${(v * 100).toFixed(0)}%`
  },
  {
    id: "spectralTilt",
    label: "Tilt",
    min: -1.0,
    max: 1.0,
    init: 0.0,
    topColor: "#66e0ff",
    bottomColor: "#006eff",
    fmt: (v) => `${v >= 0 ? "+" : ""}${(v * 100).toFixed(0)}%`
  },
  {
    id: "stereoWidth",
    label: "Width",
    min: 0.0,
    max: 2.0,
    init: 1.0,
    topColor: "#f266ff",
    bottomColor: "#4c00ff",
    fmt: (v) => `${(v * 100).toFixed(0)}%`
  }
];

// Secondary utility parameters in the minimalist bottom strip
const UTILITY_PARAMS = [
  {
    id: "dryWet",
    label: "Mix",
    min: 0.0,
    max: 1.0,
    init: 1.0,
    fmt: (v) => `${(v * 100).toFixed(0)}%`
  },
  {
    id: "masterGain",
    label: "Output",
    min: -24.0,
    max: 12.0,
    init: 0.0,
    fmt: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(1)} dB`
  }
];

const ALL_PARAMS = [...SPECTRUM_FADERS, ...UTILITY_PARAMS];

const QUANT_MODES = [
  { value: 0, label: "Bypass" },
  { value: 1, label: "Snap" },
  { value: 2, label: "Shade" }
];

const ROOT_KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

const SCALE_OPTIONS = [
  { value: 0, label: "Chromatic", mask: 4095 },
  { value: 1, label: "Major",     mask: 2741 },
  { value: 2, label: "Minor",     mask: 1453 },
  { value: 3, label: "Dorian",    mask: 1709 },
  { value: 4, label: "Phrygian",  mask: 1451 },
  { value: 5, label: "Min Pent",  mask: 1193 },
  { value: 6, label: "Maj Pent",  mask: 661  },
  { value: 7, label: "Sus4/5ths", mask: 161  }
];

const KEYBOARD_NOTES = [
  { note: 48, name: "C3", black: false }, { note: 49, name: "C#", black: true },
  { note: 50, name: "D3", black: false }, { note: 51, name: "D#", black: true },
  { note: 52, name: "E3", black: false }, { note: 53, name: "F3", black: false },
  { note: 54, name: "F#", black: true },  { note: 55, name: "G3", black: false },
  { note: 56, name: "G#", black: true },  { note: 57, name: "A3", black: false },
  { note: 58, name: "A#", black: true },  { note: 59, name: "B3", black: false },
  { note: 60, name: "C4", black: false }, { note: 61, name: "C#", black: true },
  { note: 62, name: "D4", black: false }, { note: 63, name: "D#", black: true },
  { note: 64, name: "E4", black: false }, { note: 65, name: "F4", black: false },
  { note: 66, name: "F#", black: true },  { note: 67, name: "G4", black: false },
  { note: 68, name: "G#", black: true },  { note: 69, name: "A4", black: false },
  { note: 70, name: "A#", black: true },  { note: 71, name: "B4", black: false },
  { note: 72, name: "C5", black: false }
];

const STYLES = `
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #dadbdc;
    overflow: hidden;
  }

  .sunshade-root {
    --bg-canvas: #dadbdc;
    --bg-surface: #e6e7e8;
    --bg-surface-hover: #f0f1f2;
    --border-subtle: rgba(17, 24, 39, 0.09);
    --text-primary: #1e242b;
    --text-muted: #687380;
    --accent-teal: #1d9a78;

    position: fixed;
    inset: 0;
    box-sizing: border-box;
    user-select: none;
    -webkit-user-select: none;
    padding: 18px 26px 14px;
    width: 100%;
    height: 100%;
    background: var(--bg-canvas);
    color: var(--text-primary);
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 14px;
    overflow: hidden;
  }

  .sunshade-root *,
  .sunshade-root *::before,
  .sunshade-root *::after {
    box-sizing: border-box;
  }

  /* Top Header: Louvered Logo + Minimal Spectrum Strip + Harmony Controls */
  .ss-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-shrink: 0;
  }

  .ss-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }

  .ss-logo-svg {
    height: 24px;
    width: auto;
    display: block;
  }

  .ss-spectrum-pill {
    position: relative;
    flex: 1 1 160px;
    max-width: 240px;
    height: 26px;
    border-radius: 7px;
    background: #cfd1d3;
    border: 1px solid var(--border-subtle);
    overflow: hidden;
  }

  .ss-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  .ss-harmony-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .ss-seg-group {
    display: inline-flex;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    padding: 2px;
    gap: 2px;
  }

  .ss-seg-btn {
    appearance: none;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.02em;
    padding: 4px 9px;
    border-radius: 5px;
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
  }

  .ss-seg-btn:hover {
    color: var(--text-primary);
  }

  .ss-seg-btn.active {
    background: #ffffff;
    color: var(--text-primary);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .ss-select {
    appearance: none;
    background: var(--bg-surface);
    color: var(--text-primary);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    padding: 5px 10px;
    font-size: 10.5px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
    transition: background 0.14s ease, border-color 0.14s ease;
  }

  .ss-select:hover,
  .ss-select:focus {
    background: #ffffff;
    border-color: rgba(17, 24, 39, 0.2);
  }

  .ss-pill-btn {
    appearance: none;
    background: var(--bg-surface);
    color: var(--text-muted);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    padding: 5px 9px;
    font-size: 10.5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.14s ease;
  }

  .ss-pill-btn:hover {
    background: #ffffff;
    color: var(--text-primary);
  }

  .ss-pill-btn.active {
    background: #ffffff;
    color: var(--accent-teal);
    border-color: rgba(29, 154, 120, 0.35);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.07);
  }

  /* Center Hero: 6 Vertical Rainbow Spectrum Sunshade Faders */
  .ss-fader-bank {
    flex: 1 1 0;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 18px;
    align-items: stretch;
    padding: 4px 8px;
  }

  .ss-fader-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 0;
  }

  .ss-fader-track-wrap {
    position: relative;
    flex: 1 1 0;
    width: 100%;
    max-width: 66px;
    min-height: 110px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: ns-resize;
    touch-action: none;
  }

  .ss-fader-track {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 11px;
    overflow: hidden;
    box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.35), 0 2px 6px rgba(0, 0, 0, 0.05);
  }

  /* Subtle translucent sunshade blind overlay above the slider thumb */
  .ss-fader-shade {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 50%;
    background: repeating-linear-gradient(
      to bottom,
      rgba(255, 255, 255, 0.22) 0px,
      rgba(255, 255, 255, 0.22) 4px,
      rgba(255, 255, 255, 0.06) 4px,
      rgba(255, 255, 255, 0.06) 8px
    );
    pointer-events: none;
    transition: opacity 0.15s ease;
  }

  /* Signature white pill handle protruding slightly past the colored bar */
  .ss-fader-thumb {
    position: absolute;
    left: -6px;
    right: -6px;
    height: 13px;
    top: 50%;
    transform: translateY(-50%);
    background: #ffffff;
    border-radius: 999px;
    box-shadow:
      0 2px 5px rgba(0, 0, 0, 0.16),
      0 0 0 1px rgba(0, 0, 0, 0.04);
    pointer-events: none;
    transition: transform 0.08s ease, box-shadow 0.12s ease;
  }

  .ss-fader-track-wrap:hover .ss-fader-thumb,
  .ss-fader-track-wrap.dragging .ss-fader-thumb {
    transform: translateY(-50%) scaleX(1.03);
    box-shadow:
      0 3px 8px rgba(0, 0, 0, 0.22),
      0 0 0 1px rgba(0, 0, 0, 0.06);
  }

  .ss-fader-meta {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
    text-align: center;
  }

  .ss-fader-label {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .ss-fader-val {
    font-size: 10.5px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text-primary);
  }

  /* Bottom Bar: Compact Keyboard + Utility Sliders (Mix & Output) */
  .ss-footer {
    display: flex;
    align-items: center;
    gap: 14px;
    flex-shrink: 0;
  }

  .ss-keyboard {
    flex: 1 1 0;
    display: flex;
    height: 26px;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    padding: 3px;
    gap: 2px;
    transition: opacity 0.15s ease;
  }

  .ss-keyboard.disabled {
    opacity: 0.4;
    pointer-events: none;
  }

  .ss-key {
    flex: 1;
    border-radius: 4px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    padding-bottom: 2px;
    font-size: 7.5px;
    font-weight: 700;
    cursor: pointer;
    transition: background 0.1s ease, color 0.1s ease;
  }

  .ss-key.white {
    background: #ffffff;
    color: #687380;
  }

  .ss-key.white.in-scale {
    box-shadow: inset 0 -2px 0 var(--accent-teal);
    color: var(--text-primary);
  }

  .ss-key.white.active {
    background: var(--accent-teal);
    color: #ffffff;
  }

  .ss-key.black {
    background: #b8bcc0;
    color: #464e57;
  }

  .ss-key.black.in-scale {
    background: #8fd3be;
    color: #103b2f;
  }

  .ss-key.black.active {
    background: var(--accent-teal);
    color: #ffffff;
  }

  .ss-utilities {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    padding: 4px 12px;
  }

  .ss-util-item {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .ss-util-label {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
  }

  .ss-util-slider {
    -webkit-appearance: none;
    appearance: none;
    width: 64px;
    height: 5px;
    border-radius: 999px;
    background: #c5c8cc;
    outline: none;
    cursor: pointer;
  }

  .ss-util-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    cursor: pointer;
  }

  .ss-util-val {
    font-size: 10px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text-primary);
    min-width: 38px;
    text-align: right;
  }
`;

function injectStyles() {
  if (document.getElementById("sunshade-synth-styles")) return;
  const styleEl = document.createElement("style");
  styleEl.id = "sunshade-synth-styles";
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);
}

// Professional louvered SVG wordmark inspired by the Figma sketch
function createLogoMarkup() {
  return `
    <svg class="ss-logo-svg" viewBox="0 0 218 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="SUNSHADE">
      <defs>
        <linearGradient id="sunshadeWordGrad" x1="0" y1="2" x2="0" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#28668c" />
          <stop offset="52%" stop-color="#48b868" />
          <stop offset="100%" stop-color="#b5a642" />
        </linearGradient>
        <mask id="sunshadeLouvers">
          <rect x="0" y="0" width="218" height="32" fill="white" />
          <!-- Progressive horizontal sunshade slats cutting across the wordmark -->
          <rect x="0" y="9.5"  width="218" height="1.4" fill="black" />
          <rect x="0" y="14.2" width="218" height="1.7" fill="black" />
          <rect x="0" y="19.2" width="218" height="2.0" fill="black" />
          <rect x="0" y="24.5" width="218" height="2.3" fill="black" />
        </mask>
      </defs>
      <text
        x="0"
        y="26"
        fill="url(#sunshadeWordGrad)"
        mask="url(#sunshadeLouvers)"
        font-family="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        font-weight="800"
        font-size="27"
        letter-spacing="0.14em"
      >SUNSHADE</text>
    </svg>
  `;
}

export default function createPatchView(patchConnection) {
  injectStyles();

  const root = document.createElement("div");
  root.className = "sunshade-root";
  root.innerHTML = `
    <header class="ss-header">
      <div class="ss-brand">
        ${createLogoMarkup()}
      </div>

      <div class="ss-spectrum-pill" title="Live outgoing spectrum">
        <canvas class="ss-canvas"></canvas>
      </div>

      <div class="ss-harmony-bar">
        <div class="ss-seg-group" role="group" aria-label="Sunshade Mode">
          ${QUANT_MODES.map(
            (m) =>
              `<button type="button" class="ss-seg-btn${m.value === 1 ? " active" : ""}" data-mode="${m.value}">${m.label}</button>`
          ).join("")}
        </div>

        <select class="ss-select ss-root-select" aria-label="Root Key">
          ${ROOT_KEYS.map((k, idx) => `<option value="${idx}">${k}</option>`).join("")}
        </select>

        <select class="ss-select ss-scale-select" aria-label="Scale Type">
          ${SCALE_OPTIONS.map(
            (s) => `<option value="${s.value}"${s.value === 2 ? " selected" : ""}>${s.label}</option>`
          ).join("")}
        </select>

        <button type="button" class="ss-pill-btn ss-midi-toggle active" title="Enable MIDI note filtering">MIDI</button>
        <button type="button" class="ss-pill-btn ss-latch-btn" title="Latch clicked notes">Latch</button>
        <button type="button" class="ss-pill-btn ss-clear-btn" title="Clear latched notes">Clear</button>
      </div>
    </header>

    <main class="ss-fader-bank"></main>

    <footer class="ss-footer">
      <div class="ss-keyboard" title="Click or latch notes to filter incoming audio into a chord"></div>
      <div class="ss-utilities"></div>
    </footer>
  `;

  const spectrumPill = root.querySelector(".ss-spectrum-pill");
  const canvas = root.querySelector(".ss-canvas");
  const ctx = canvas.getContext("2d");
  const modeButtons = Array.from(root.querySelectorAll(".ss-seg-btn"));
  const rootSelect = root.querySelector(".ss-root-select");
  const scaleSelect = root.querySelector(".ss-scale-select");
  const midiToggleBtn = root.querySelector(".ss-midi-toggle");
  const latchBtn = root.querySelector(".ss-latch-btn");
  const clearBtn = root.querySelector(".ss-clear-btn");
  const faderBank = root.querySelector(".ss-fader-bank");
  const keyboardBar = root.querySelector(".ss-keyboard");
  const utilitiesBar = root.querySelector(".ss-utilities");

  const state = {
    ...Object.fromEntries(ALL_PARAMS.map((p) => [p.id, p.init])),
    midiEnable: 1,
    quantMode: 1,
    rootKey: 0,
    scaleType: 2,
    chordLatch: false,
    latchedNotes: new Set(),
    liveMask: 1453,
    midiOverride: false
  };

  const latestBands = new Float32Array(DISPLAY_BANDS);
  const faderElements = {};
  const utilityElements = {};
  const keyElements = new Map();

  function computeLocalScaleMask() {
    const scaleObj = SCALE_OPTIONS.find((s) => s.value === state.scaleType) || SCALE_OPTIONS[2];
    const rot = state.rootKey % 12;
    return ((scaleObj.mask << rot) | (scaleObj.mask >> (12 - rot))) & 4095;
  }

  function getActiveMask() {
    if (state.midiEnable === 1) {
      if (state.latchedNotes.size > 0) {
        let m = 0;
        state.latchedNotes.forEach((note) => {
          m |= 1 << (note % 12);
        });
        return m;
      }
      if (state.midiOverride) {
        return state.liveMask;
      }
    }
    return computeLocalScaleMask();
  }

  function updateKeyboardHighlights() {
    const midiOn = state.midiEnable === 1;
    midiToggleBtn.classList.toggle("active", midiOn);
    keyboardBar.classList.toggle("disabled", !midiOn);

    const mask = getActiveMask();
    keyElements.forEach((el, note) => {
      const pc = note % 12;
      el.classList.toggle("in-scale", (mask & (1 << pc)) !== 0);
      el.classList.toggle("active", midiOn && state.latchedNotes.has(note));
    });
  }

  function renderSpectrumPill() {
    const cssW = spectrumPill.clientWidth;
    const cssH = spectrumPill.clientHeight;
    if (cssW <= 0 || cssH <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(cssW * dpr);
    const h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);

    // Rainbow gradient across the mini real-time spectrum analyzer
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.0, "#ff2a1a");
    grad.addColorStop(0.2, "#ff9900");
    grad.addColorStop(0.4, "#3ee800");
    grad.addColorStop(0.6, "#00e676");
    grad.addColorStop(0.8, "#0088ff");
    grad.addColorStop(1.0, "#8c2bff");

    ctx.fillStyle = grad;
    const barW = w / DISPLAY_BANDS;
    for (let b = 0; b < DISPLAY_BANDS; b++) {
      const mag = Math.min(1.0, Math.pow(latestBands[b], 0.5) * 1.35);
      const barH = Math.max(1.5 * dpr, mag * (h - 4 * dpr));
      ctx.fillRect(b * barW, h - barH, Math.ceil(barW), barH);
    }
  }

  function updateControlVisual(id, value) {
    if (faderElements[id]) {
      const { param, thumb, shade, valDisplay } = faderElements[id];
      const norm = (value - param.min) / (param.max - param.min);
      const topPct = (1 - norm) * 100;
      thumb.style.top = `${topPct}%`;
      shade.style.height = `${topPct}%`;
      valDisplay.textContent = param.fmt(value);
      return;
    }

    if (utilityElements[id]) {
      const { param, slider, valDisplay } = utilityElements[id];
      slider.value = String(value);
      valDisplay.textContent = param.fmt(value);
    }
  }

  function setParameter(id, value, sendToDSP = true) {
    const def = ALL_PARAMS.find((p) => p.id === id);
    if (!def) return;

    const clamped = Math.min(def.max, Math.max(def.min, value));
    state[id] = clamped;

    if (sendToDSP && patchConnection?.sendEventOrValue) {
      patchConnection.sendEventOrValue(id, clamped);
    }

    updateControlVisual(id, clamped);
  }

  function setDiscreteParameter(id, value, sendToDSP = true) {
    let val = Math.round(Number(value));
    if (id === "midiEnable") val = Math.min(1, Math.max(0, val));
    if (id === "quantMode")  val = Math.min(2, Math.max(0, val));
    if (id === "rootKey")    val = Math.min(11, Math.max(0, val));
    if (id === "scaleType")  val = Math.min(7, Math.max(0, val));

    state[id] = val;
    if (sendToDSP && patchConnection?.sendEventOrValue) {
      patchConnection.sendEventOrValue(id, val);
    }

    modeButtons.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.mode) === state.quantMode);
    });
    rootSelect.value = String(state.rootKey);
    scaleSelect.value = String(state.scaleType);
    updateKeyboardHighlights();
  }

  // Build the 6 Hero Rainbow Sunshade Faders
  SPECTRUM_FADERS.forEach((param) => {
    const col = document.createElement("div");
    col.className = "ss-fader-col";

    const trackWrap = document.createElement("div");
    trackWrap.className = "ss-fader-track-wrap";

    const track = document.createElement("div");
    track.className = "ss-fader-track";
    track.style.background = `linear-gradient(180deg, ${param.topColor} 0%, ${param.bottomColor} 100%)`;

    const shade = document.createElement("div");
    shade.className = "ss-fader-shade";
    track.appendChild(shade);

    const thumb = document.createElement("div");
    thumb.className = "ss-fader-thumb";

    trackWrap.append(track, thumb);

    const meta = document.createElement("div");
    meta.className = "ss-fader-meta";

    const label = document.createElement("div");
    label.className = "ss-fader-label";
    label.textContent = param.label;

    const valDisplay = document.createElement("div");
    valDisplay.className = "ss-fader-val";
    valDisplay.textContent = param.fmt(param.init);

    meta.append(label, valDisplay);
    col.append(trackWrap, meta);
    faderBank.appendChild(col);

    faderElements[param.id] = { param, thumb, shade, valDisplay };

    const updateFromPointer = (clientY) => {
      const rect = trackWrap.getBoundingClientRect();
      if (rect.height <= 0) return;
      const ratio = 1 - Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      setParameter(param.id, param.min + ratio * (param.max - param.min), true);
    };

    trackWrap.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      trackWrap.setPointerCapture(e.pointerId);
      trackWrap.classList.add("dragging");
      updateFromPointer(e.clientY);

      const onMove = (ev) => updateFromPointer(ev.clientY);
      const onUp = () => {
        trackWrap.classList.remove("dragging");
        trackWrap.removeEventListener("pointermove", onMove);
        trackWrap.removeEventListener("pointerup", onUp);
      };

      trackWrap.addEventListener("pointermove", onMove);
      trackWrap.addEventListener("pointerup", onUp);
    });

    trackWrap.addEventListener("dblclick", () => setParameter(param.id, param.init, true));
    updateControlVisual(param.id, param.init);
  });

  // Build Bottom Utility Sliders (Mix & Output)
  UTILITY_PARAMS.forEach((param) => {
    const item = document.createElement("div");
    item.className = "ss-util-item";

    const label = document.createElement("span");
    label.className = "ss-util-label";
    label.textContent = param.label;

    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "ss-util-slider";
    slider.min = String(param.min);
    slider.max = String(param.max);
    slider.step = String((param.max - param.min) / 200);
    slider.value = String(param.init);

    const valDisplay = document.createElement("span");
    valDisplay.className = "ss-util-val";
    valDisplay.textContent = param.fmt(param.init);

    slider.addEventListener("input", () => {
      setParameter(param.id, parseFloat(slider.value), true);
    });
    slider.addEventListener("dblclick", () => {
      setParameter(param.id, param.init, true);
    });

    item.append(label, slider, valDisplay);
    utilitiesBar.appendChild(item);
    utilityElements[param.id] = { param, slider, valDisplay };
  });

  // Mode, Root, Scale & MIDI Events
  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setDiscreteParameter("quantMode", Number(btn.dataset.mode), true);
    });
  });

  rootSelect.addEventListener("change", (e) => {
    setDiscreteParameter("rootKey", Number(e.target.value), true);
  });

  scaleSelect.addEventListener("change", (e) => {
    setDiscreteParameter("scaleType", Number(e.target.value), true);
  });

  function sendMidiMessage(statusByte, data1, data2) {
    if (!patchConnection?.sendMIDIInputEvent) return;
    patchConnection.sendMIDIInputEvent({
      message: (statusByte << 16) | (data1 << 8) | data2
    });
  }

  function releaseAllLatchedNotes() {
    state.latchedNotes.forEach((note) => sendMidiMessage(0x80, note, 0));
    state.latchedNotes.clear();
    updateKeyboardHighlights();
  }

  midiToggleBtn.addEventListener("click", () => {
    setDiscreteParameter("midiEnable", state.midiEnable === 1 ? 0 : 1, true);
  });

  latchBtn.addEventListener("click", () => {
    state.chordLatch = !state.chordLatch;
    latchBtn.classList.toggle("active", state.chordLatch);
    if (!state.chordLatch) releaseAllLatchedNotes();
  });

  clearBtn.addEventListener("click", () => {
    releaseAllLatchedNotes();
    sendMidiMessage(0xb0, 123, 0);
  });

  KEYBOARD_NOTES.forEach(({ note, name, black }) => {
    const key = document.createElement("div");
    key.className = `ss-key ${black ? "black" : "white"}`;
    key.textContent = name;
    keyElements.set(note, key);

    key.addEventListener("pointerdown", (e) => {
      if (state.midiEnable !== 1) return;
      e.preventDefault();
      if (state.chordLatch) {
        if (state.latchedNotes.has(note)) {
          state.latchedNotes.delete(note);
          sendMidiMessage(0x80, note, 0);
        } else {
          state.latchedNotes.add(note);
          sendMidiMessage(0x90, note, 100);
        }
        updateKeyboardHighlights();
      } else {
        key.setPointerCapture(e.pointerId);
        state.latchedNotes.add(note);
        sendMidiMessage(0x90, note, 100);
        updateKeyboardHighlights();
      }
    });

    const onRelease = () => {
      if (state.chordLatch || !state.latchedNotes.has(note)) return;
      state.latchedNotes.delete(note);
      sendMidiMessage(0x80, note, 0);
      updateKeyboardHighlights();
    };

    key.addEventListener("pointerup", onRelease);
    key.addEventListener("pointercancel", onRelease);
    keyboardBar.appendChild(key);
  });

  if (patchConnection) {
    ALL_PARAMS.forEach((p) => {
      patchConnection.addParameterListener?.(p.id, (val) => setParameter(p.id, val, false));
      patchConnection.requestParameterValue?.(p.id);
    });

    ["midiEnable", "quantMode", "rootKey", "scaleType"].forEach((id) => {
      patchConnection.addParameterListener?.(id, (val) => setDiscreteParameter(id, val, false));
      patchConnection.requestParameterValue?.(id);
    });

    patchConnection.addEndpointListener?.("spectrumOut", (frame) => {
      if (!frame || !frame.bands) return;
      for (let b = 0; b < DISPLAY_BANDS; b++) {
        latestBands[b] = frame.bands[b] || 0;
      }
      state.liveMask = frame.activeMask ?? state.liveMask;
      state.midiOverride = Boolean(frame.midiOverride);
      updateKeyboardHighlights();
      renderSpectrumPill();
    });
  }

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => renderSpectrumPill()).observe(spectrumPill);
  }
  window.addEventListener("resize", renderSpectrumPill);
  updateKeyboardHighlights();
  requestAnimationFrame(() => renderSpectrumPill());

  return root;
}