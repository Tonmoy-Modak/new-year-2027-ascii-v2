import { TIMELINE } from "./config";
import { removePhotoBackground } from "./bgRemove";
import { buildPortraitCells } from "./portrait";
import { buildCountdownCells, buildStackedTitleCells } from "./typography";
import { FireworksSystem } from "./fireworks";
import { renderFrame } from "./renderer";
import { createSoundEffects } from "./soundEffects";

function createFallbackPortrait() {
  return new Promise((resolve) => {
    const img = new Image();
    const svg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="720">
      <rect width="600" height="720" fill="#0b0d12"/>
      <circle cx="300" cy="230" r="112" fill="#e5e7eb"/>
      <path d="M105 680c24-155 104-230 195-230s171 75 195 230" fill="#9ca3af"/>
    </svg>`);
    img.onload = () => resolve(img);
    img.src = `data:image/svg+xml,${svg}`;
  });
}

export function createAsciiEngine(canvas, { onStatus } = {}) {
  const ctx = canvas.getContext("2d", { preserveDrawingBuffer: true });
  const sfx = createSoundEffects();

  const state = {
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: 1,
    startTimeMs: performance.now(),
    lastImg: null,
    cells: [],
    titleCells: [],
    countdownCells: {},
    fireworks: new FireworksSystem(),
    pointer: { x: -9999, y: -9999, active: false }
  };

  let rafId = null;
  let lastCdDigit = null;
  let chimePlayed = false;
  let lastSparkCount = 0;

  const resetSoundCycle = () => {
    lastCdDigit = null;
    chimePlayed = false;
    lastSparkCount = 0;
  };

  const resize = () => {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(state.width * state.dpr));
    canvas.height = Math.max(1, Math.floor(state.height * state.dpr));
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    if (state.lastImg) {
      state.cells = buildPortraitCells(state.lastImg, state.width, state.height);
    }
    state.titleCells = buildStackedTitleCells(state.width, state.height);
    state.countdownCells = buildCountdownCells(state.width, state.height);
  };

  const onMouseMove = (e) => {
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.active = true;
  };

  const onMouseLeave = () => {
    state.pointer.active = false;
  };

  const loop = (nowMs) => {
    const elapsedSec = (nowMs - state.startTimeMs) / 1000;
    if (elapsedSec > TIMELINE.cycleSeconds + 12) {
      state.startTimeMs = nowMs;
      state.fireworks.reset();
      resetSoundCycle();
      if (state.lastImg) {
        state.cells = buildPortraitCells(state.lastImg, state.width, state.height);
      }
    }

    renderFrame(ctx, state, nowMs);

    const sparkCount = state.fireworks?.sparks?.length ?? 0;
    if (sparkCount > lastSparkCount + 15) {
      sfx.playBurst();
    }
    lastSparkCount = sparkCount;

    if (elapsedSec >= TIMELINE.countdownStartSec && elapsedSec < TIMELINE.titleStartSec) {
      const digit = 3 - Math.floor((elapsedSec - TIMELINE.countdownStartSec) / TIMELINE.countdownStepSec);
      if (digit !== lastCdDigit && digit >= 1 && digit <= 3) {
        lastCdDigit = digit;
        sfx.playTick(720 + (3 - digit) * 90);
      }
    }

    if (elapsedSec >= TIMELINE.titleStartSec && !chimePlayed) {
      chimePlayed = true;
      sfx.playChime();
    }

    rafId = requestAnimationFrame(loop);
  };

  const loadFromFile = async (file) => {
    sfx.unlock();
    const { image, mode } = await removePhotoBackground(file, onStatus);
    state.lastImg = image;
    state.startTimeMs = performance.now();
    state.fireworks.reset();
    resetSoundCycle();
    state.cells = buildPortraitCells(image, state.width, state.height);
    onStatus?.(mode === "ai" ? "Background removed" : "Original photo loaded");
  };

  const loadFromUrl = async (url) => {
    sfx.unlock();
    const { image, mode } = await removePhotoBackground(url, onStatus);
    state.lastImg = image;
    state.startTimeMs = performance.now();
    state.fireworks.reset();
    resetSoundCycle();
    state.cells = buildPortraitCells(image, state.width, state.height);
    onStatus?.(mode === "ai" ? "Background removed" : "Shared portrait loaded");
  };

  const savePng = (filename) => {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const start = () => {
    resize();
    createFallbackPortrait().then((img) => {
      if (!state.lastImg) {
        state.lastImg = img;
        state.cells = buildPortraitCells(img, state.width, state.height);
      }
    });
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(loop);
  };

  const destroy = () => {
    window.removeEventListener("resize", resize);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseleave", onMouseLeave);
    if (rafId) cancelAnimationFrame(rafId);
  };

  return { start, destroy, loadFromFile, loadFromUrl, savePng, setSoundMuted: sfx.setMuted };
}