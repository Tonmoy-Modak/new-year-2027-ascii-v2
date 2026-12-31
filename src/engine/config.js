export const ASCII_RAMP = "@$#WM8&B%Q0oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ";
export const GLYPHS = ["#", "*", "+", "0", "1", "X", "%", "/"];

export const FIREWORK_PALETTES = [
  ["#ff85b3", "#ff4d8d", "#f472b6", "#fbcfe8"],
  ["#f472b6", "#e879f9", "#ff5ca8", "#ffd6e7"],
  ["#7dd3fc", "#38bdf8", "#f472b6", "#e0f2fe"]
];

export const THEME = {
  titleHappy: "#bae6fd",
  titleNewYear: "#38bdf8",
  titleYear: "#0ea5e9",
  titleCountdown: "#7dd3fc",
  titleScrim: "rgba(5, 8, 14, 0.72)",
  titleStroke: "rgba(4, 6, 10, 0.98)",
  titleGlow: "rgba(56, 189, 248, 0.65)",
  yearGlow: "rgba(14, 165, 233, 0.78)",
  portraitLiftR: 22,
  portraitLiftG: 19,
  portraitLiftB: 19
};

export const VIEWPORT_FIT = {
  maxWidthRatio: 0.72,
  maxHeightRatio: 0.84,
  targetCols: 165,
  minCellPx: 4.5,
  maxCellPx: 6.8,
  hudReservePx: 64
};

export const TIMELINE = {
  portraitSettleSec: 4.2,
  fireworksStartSec: 4.2,
  countdownStartSec: 6.2,
  countdownStepSec: 1.0,
  titleStartSec: 9.2,
  lineStepSec: 0.55,
  portraitDimFloor: 0.58,
  cycleSeconds: 20
};
export const CONFIG = {
  cellSize: 8,
  cycleSeconds: TIMELINE.cycleSeconds,
  asciiChars: ASCII_RAMP,
  palette: {
    bg: "#050608",
    vignetteInner: "rgba(5, 8, 14, 0)",
    vignetteOuter: "rgba(0, 0, 0, 0.72)"
  },
  portrait: {
    minAlpha: 0.12,
    gamma: 0.85,
    contrast: 1.15,
    rimBoost: 0.4,
    baseColor: [180, 210, 235],
    highlightColor: [224, 247, 255]
  },
  typography: {
    lines: ["HAPPY", "NEW YEAR", "2027"],
    coreColor: [186, 230, 253],
    glowColor: [56, 189, 248],
    accentColor: [244, 114, 182],
    scrimAlpha: 0.25
  },
  timeline: {
    countdown3End: 0.15,
    countdown2End: 0.3,
    countdown1End: 0.45
  },
  fireworks: {
    maxRockets: 4,
    spawnIntervalMin: 0.6,
    spawnIntervalMax: 1.4,
    trailLength: 8,
    glyphs: GLYPHS,
    palettes: FIREWORK_PALETTES
  }
};