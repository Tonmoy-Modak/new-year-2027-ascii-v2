import { GLYPHS, THEME } from "./config";

function rasterizeLabel(label, width, height, centerY, fontPx, color, group, stepDiv = 220) {
  const off = document.createElement("canvas");
  const octx = off.getContext("2d");
  off.width = Math.floor(width);
  off.height = Math.floor(height);

  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = "#ffffff";
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.font = `900 ${fontPx}px ui-monospace, SFMono-Regular, monospace`;
  octx.fillText(label, width / 2, centerY);

  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const step = Math.max(4, Math.floor(width / stepDiv));
  const cells = [];

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      if (data[(y * off.width + x) * 4 + 3] <= 128) continue;
      cells.push({
        x, y,
        ch: GLYPHS[(x + y) % GLYPHS.length],
        color,
        size: Math.max(6.5, step * 1.32),
        group,
        phase: Math.random() * Math.PI * 2
      });
    }
  }
  return cells;
}

export function buildStackedTitleCells(width, height) {
  const happySize = Math.min(104, Math.max(40, width * 0.086));
  const newYearSize = Math.min(116, Math.max(44, width * 0.096));
  const yearSize = Math.min(184, Math.max(76, width * 0.156));

  return [
    ...rasterizeLabel("HAPPY", width, height, height * 0.18, happySize, THEME.titleHappy, 0),
    ...rasterizeLabel("NEW YEAR", width, height, height * 0.45, newYearSize, THEME.titleNewYear, 1),
    ...rasterizeLabel("2027", width, height, height * 0.72, yearSize, THEME.titleYear, 2)
  ];
}

export function buildCountdownCells(width, height) {
  const cdSize = Math.min(height * 0.56, width * 0.42, 420);
  const yPos = height * 0.47;
  return {
    3: rasterizeLabel("3", width, height, yPos, cdSize, THEME.titleCountdown, 0, 175),
    2: rasterizeLabel("2", width, height, yPos, cdSize, THEME.titleCountdown, 1, 175),
    1: rasterizeLabel("1", width, height, yPos, cdSize, THEME.titleCountdown, 2, 175)
  };
}