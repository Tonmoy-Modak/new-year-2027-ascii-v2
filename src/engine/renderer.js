import { TIMELINE, THEME } from "./config";

function drawTextScrim(ctx, cells, padX = 24, padY = 16) {
  if (!cells.length) return;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of cells) {
    if (c.x < minX) minX = c.x;
    if (c.y < minY) minY = c.y;
    if (c.x > maxX) maxX = c.x;
    if (c.y > maxY) maxY = c.y;
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const rx = Math.max(80, (maxX - minX) / 2 + padX);
  const ry = Math.max(40, (maxY - minY) / 2 + padY);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const grad = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  grad.addColorStop(0, THEME.titleScrim);
  grad.addColorStop(0.7, "rgba(5, 8, 14, 0.42)");
  grad.addColorStop(1, "rgba(5, 8, 14, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlyphCells(ctx, cells, alpha) {
  drawTextScrim(ctx, cells, 34, 24);
  ctx.save();
  ctx.textBaseline = "middle";
  for (const c of cells) {
    ctx.globalAlpha = alpha * 0.96;
    ctx.fillStyle = THEME.titleStroke;
    ctx.font = `900 ${c.size * 1.24}px monospace`;
    ctx.fillText(c.ch, c.x, c.y);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = c.color;
    ctx.shadowColor = c.group === 2 ? THEME.yearGlow : THEME.titleGlow;
    ctx.shadowBlur = 18;
    ctx.font = `900 ${c.size}px monospace`;
    ctx.fillText(c.ch, c.x, c.y);
  }
  ctx.restore();
}

function drawCountdownRays(ctx, width, height, localT, duration) {
  const cx = width / 2;
  const cy = height * 0.47;
  const progress = Math.min(1, localT / duration);
  const baseRadius = Math.min(width, height) * 0.22;
  const reach = baseRadius + progress * Math.min(width, height) * 0.24;
  const rays = 36;

  ctx.save();
  ctx.strokeStyle = THEME.titleCountdown;
  ctx.globalAlpha = (1 - progress) * 0.55;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < rays; i++) {
    const angle = (Math.PI * 2 * i) / rays;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * baseRadius, cy + Math.sin(angle) * baseRadius);
    ctx.lineTo(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderFrame(ctx, state, nowMs) {
  const { width, height, startTimeMs, pointer, cells, titleCells, countdownCells, fireworks } = state;
  const t = (nowMs - startTimeMs) / 1000;

  ctx.fillStyle = "rgba(5, 6, 8, 0.22)";
  ctx.fillRect(0, 0, width, height);

  const dim = t < TIMELINE.titleStartSec
    ? 1.0
    : Math.max(TIMELINE.portraitDimFloor, 1.0 - (t - TIMELINE.titleStartSec) * 0.28);

  for (const p of cells) {
    const activeT = Math.max(0, t - p.delay);
    const pull = activeT <= 0 ? 0.008 : Math.min(0.065, 0.012 + activeT * 0.016);
    p.vx = (p.vx + (p.tx - p.x) * pull) * 0.84;
    p.vy = (p.vy + (p.ty - p.y) * pull) * 0.84;

    if (pointer.active) {
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 8500) {
        const d = Math.sqrt(d2) || 1;
        const force = (1 - d / 92) * 2.8;
        p.vx += (dx / d) * force;
        p.vy += (dy / d) * force;
      }
    }

    p.x += p.vx;
    p.y += p.vy;

    const alpha = Math.min(1, (0.42 + p.lum * 0.62) * dim);
    ctx.font = `${p.size}px monospace`;
    ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(3)})`;
    ctx.fillText(p.ch, p.x, p.y);
  }

  fireworks.updateAndDraw(ctx, nowMs, t, width, height);

  if (t >= TIMELINE.countdownStartSec && t < TIMELINE.titleStartSec) {
    const elapsedCd = t - TIMELINE.countdownStartSec;
    const digit = 3 - Math.floor(elapsedCd / TIMELINE.countdownStepSec);
    const localT = elapsedCd % TIMELINE.countdownStepSec;
    const alpha = Math.sin(Math.min(1, localT / TIMELINE.countdownStepSec) * Math.PI);
    drawCountdownRays(ctx, width, height, localT, TIMELINE.countdownStepSec);
    const groupCells = countdownCells?.[digit];
    if (groupCells) {
      drawGlyphCells(ctx, groupCells, Math.max(0.35, alpha));
    }
  }

  if (t >= TIMELINE.titleStartSec) {
    const visibleGroups = [];
    for (const c of titleCells) {
      const start = TIMELINE.titleStartSec + c.group * TIMELINE.lineStepSec;
      if (t >= start) visibleGroups.push(c);
    }
    drawTextScrim(ctx, visibleGroups, 36, 22);

    ctx.save();
    ctx.textBaseline = "middle";
    for (const c of titleCells) {
      const start = TIMELINE.titleStartSec + c.group * TIMELINE.lineStepSec;
      if (t < start) continue;
      const reveal = Math.min(1, (t - start) / 0.75);
      const shimmer = 0.88 + 0.12 * Math.sin(t * 5 + c.phase);
      const alpha = reveal * shimmer;

      ctx.globalAlpha = alpha * 0.96;
      ctx.fillStyle = THEME.titleStroke;
      ctx.font = `900 ${c.size * 1.22}px monospace`;
      ctx.fillText(c.ch, c.x, c.y);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.group === 2 ? THEME.yearGlow : THEME.titleGlow;
      ctx.shadowBlur = 14;
      ctx.font = `900 ${c.size}px monospace`;
      ctx.fillText(c.ch, c.x, c.y);
    }
    ctx.restore();
  }
}