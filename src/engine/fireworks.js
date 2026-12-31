import { FIREWORK_PALETTES, GLYPHS, TIMELINE } from "./config";

export class FireworksSystem {
  constructor() {
    this.sparks = [];
    this.nextBurstMs = 0;
    this.paletteIndex = 0;
  }

  reset() {
    this.sparks = [];
    this.nextBurstMs = 0;
    this.paletteIndex = 0;
  }

  spawn(x, y) {
    this.paletteIndex = (this.paletteIndex + 1 + Math.floor(Math.random() * 2)) % FIREWORK_PALETTES.length;
    const palette = FIREWORK_PALETTES[this.paletteIndex];
    const count = 48;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.7 + Math.random() * 4.2;
      const color = palette[i % palette.length];
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.011 + Math.random() * 0.011,
        color,
        ch: GLYPHS[i % GLYPHS.length]
      });
    }
  }

  updateAndDraw(ctx, nowMs, elapsedSec, width, height) {
    if (elapsedSec >= TIMELINE.fireworksStartSec && nowMs > this.nextBurstMs) {
      const sideBias = Math.random() < 0.5
        ? 0.12 + Math.random() * 0.24
        : 0.64 + Math.random() * 0.24;
      this.spawn(width * sideBias, height * (0.14 + Math.random() * 0.32));
      this.nextBurstMs = nowMs + 500 + Math.random() * 460;
    }

    ctx.save();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.045;
      s.life -= s.decay;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.font = "700 13px monospace";
      ctx.fillText(s.ch, s.x, s.y);
    }
    ctx.restore();
  }
}