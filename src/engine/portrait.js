import { ASCII_RAMP, THEME, VIEWPORT_FIT } from "./config";

function getOpaqueBounds(img) {
  const probe = document.createElement("canvas");
  const pctx = probe.getContext("2d");
  const maxSide = 320;
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  probe.width = w;
  probe.height = h;
  pctx.drawImage(img, 0, 0, w, h);

  const data = pctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { sx: 0, sy: 0, sw: img.width, sh: img.height };
  }

  const padX = Math.round((maxX - minX) * 0.03);
  const padY = Math.round((maxY - minY) * 0.03);
  const sx = Math.max(0, Math.floor((minX - padX) / scale));
  const sy = Math.max(0, Math.floor((minY - padY) / scale));
  const ex = Math.min(img.width, Math.ceil((maxX + padX) / scale));
  const ey = Math.min(img.height, Math.ceil((maxY + padY) / scale));

  return {
    sx,
    sy,
    sw: Math.max(1, ex - sx),
    sh: Math.max(1, ey - sy)
  };
}

export function computePortraitRect(bounds, width, height) {
  const aspect = bounds.sw / bounds.sh;
  const availH = Math.max(240, height - VIEWPORT_FIT.hudReservePx);
  const maxH = availH * VIEWPORT_FIT.maxHeightRatio;
  const maxW = width * VIEWPORT_FIT.maxWidthRatio;

  let drawH = maxH;
  let drawW = drawH * aspect;
  if (drawW > maxW) {
    drawW = maxW;
    drawH = drawW / aspect;
  }

  return {
    x: (width - drawW) / 2,
    y: (availH - drawH) / 2 + 12,
    width: drawW,
    height: drawH
  };
}

export function buildPortraitCells(img, width, height) {
  const bounds = getOpaqueBounds(img);
  const rect = computePortraitRect(bounds, width, height);
  const cellSize = Math.max(
    VIEWPORT_FIT.minCellPx,
    Math.min(VIEWPORT_FIT.maxCellPx, rect.width / VIEWPORT_FIT.targetCols)
  );

  const cols = Math.max(60, Math.floor(rect.width / cellSize));
  const rows = Math.max(40, Math.floor(rect.height / cellSize));

  const off = document.createElement("canvas");
  const octx = off.getContext("2d");
  off.width = cols;
  off.height = rows;
  octx.drawImage(img, bounds.sx, bounds.sy, bounds.sw, bounds.sh, 0, 0, cols, rows);
  const data = octx.getImageData(0, 0, cols, rows).data;

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2], A = data[i + 3];
      if (A < 30) continue;

      const rawLum = (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255;
      const lum = Math.max(
        rawLum < 0.28 ? 0.14 : 0,
        Math.pow(Math.min(1, Math.max(0, (rawLum - 0.02) * 1.48)), 0.58)
      );

      const rightIdx = (r * cols + Math.min(cols - 1, c + 1)) * 4;
      const downIdx = (Math.min(rows - 1, r + 1) * cols + c) * 4;
      const gx = Math.abs(data[rightIdx] - R);
      const gy = Math.abs(data[downIdx] - R);

      let ch;
      if (gx > gy * 1.65 && gx > 28) ch = "-";
      else if (gy > gx * 1.65 && gy > 28) ch = "|";
      else {
        const idx = Math.floor((1 - lum) * (ASCII_RAMP.length - 1));
        ch = ASCII_RAMP[Math.max(0, Math.min(ASCII_RAMP.length - 1, idx))];
      }

      const tx = rect.x + c * cellSize;
      const ty = rect.y + r * cellSize;
      const angle = Math.random() * Math.PI * 2;
      const spread = Math.max(width, height) * (0.35 + Math.random() * 0.55);

      const isEyeBand = r > rows * 0.2 && r < rows * 0.44 && rawLum < 0.35;
      const lift = isEyeBand ? 18 : 0;
      const radial = Math.hypot((c / cols - 0.5) * 2, (r / rows - 0.5) * 2);
      const edgeWave = (1 - Math.min(1, radial)) * 1.8;

      cells.push({
        tx, ty,
        x: width / 2 + Math.cos(angle) * spread,
        y: height / 2 + Math.sin(angle) * spread,
        vx: 0, vy: 0,
        lum,
        r: Math.min(255, Math.round(R * 1.32 + THEME.portraitLiftR + lift)),
        g: Math.min(255, Math.round(G * 1.28 + THEME.portraitLiftG + lift)),
        b: Math.min(255, Math.round(B * 1.24 + THEME.portraitLiftB + lift)),
        ch,
        size: Math.max(5, cellSize * 1.12),
        delay: edgeWave + Math.random() * 0.9
      });
    }
  }
  return cells;
}