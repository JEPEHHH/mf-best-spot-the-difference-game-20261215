// Block Swap — deterministic procedural backdrop. Two scenes share the same background marks;
// the differences live in the diffs list. Nothing random at paint time.
import { FIELD } from './config.js';
import { createRandom } from './random.js';

const GRID = 32;

export function paintBackdrop(ctx, width, height, seed) {
  const rng = createRandom(seed);
  ctx.fillStyle = '#0b0d11';
  ctx.fillRect(0, 0, width, height);

  // Subtle grid so the eye has structure to scan.
  ctx.fillStyle = 'rgba(42,47,58,0.55)';
  for (let x = 0; x < width; x += GRID) {
    ctx.fillRect(x, 0, 1, height);
  }
  for (let y = 0; y < height; y += GRID) {
    ctx.fillRect(0, y, width, 1);
  }

  // Stylised "block" clusters used as set dressing.
  for (let i = 0; i < 14; i++) {
    const x = rng() * width;
    const y = rng() * height;
    const s = 14 + rng() * 30;
    const hue = Math.floor(rng() * 6);
    const col = ['#1f232c', '#252a34', '#1d2129', '#282e38', '#21252e', '#2b3038'][hue];
    ctx.fillStyle = col;
    roundRect(ctx, x - s / 2, y - s / 2, s, s, 6);
    ctx.fill();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
