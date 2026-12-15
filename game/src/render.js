// Block Swap — rendering: draws the two scenes, the HUD, the panel overlays, and the found/diff marks.
import { FIELD, PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND_END = 'roundend';
export const SCREEN_GAME_OVER = 'gameover';

/** Fills a canvas-sized buffer with one frame worth of pixels. */
export function render(buffer, width, height, state) {
  const ctx = buffer.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.bg;
  ctx.fillRect(0, 0, width, height);

  const hw = width / 2;
  const half = hw;

  // Two panels side by side.
  drawScene(ctx, 0, 0, half, height, state.sceneA, state.seedA, state.diffs, state.foundMark, state.suspected, 'A', PALETTE.a);
  drawScene(ctx, half, 0, half, height, state.sceneB, state.seedB, state.diffs, state.foundMark, null, 'B', PALETTE.b);

  // Divider line.
  ctx.fillStyle = PALETTE.line;
  ctx.fillRect(hw - 1, 0, 2, height);

  drawHud(ctx, width, height, state);
  drawOverlay(ctx, width, height, state);
}

function drawScene(ctx, x, y, w, h, scene, seed, diffs, foundMark, suspected, label, tint) {
  // Base backdrop (shared, drawn twice from same seed so the backgrounds match).
  paintBackdrop(ctx, w, h, seed);

  // Slight tint per side so the eye separates them.
  ctx.fillStyle = tint + '1a';
  ctx.fillRect(x, y, w, h);

  // Differences: draw the actual differing blot on the side that owns it.
  for (const d of diffs) {
    const localX = d.cx - x;
    const localY = d.cy - y;
    drawDiffBlot(ctx, localX, localY, d, scene === 'A' ? 1 : -1, tint);
  }

  // Panel chrome.
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, 48, );
  if (!ctx.roundRect) {
    // fallback: plain rect
    ctx.fillRect(x, y, w, 48);
  }
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 22px ' + FONT;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(label + ' scene', x + 16, y + 24);
  ctx.strokeStyle = PALETTE.line;
  ctx.strokeRect(x, y, w, 48);
}

function drawDiffBlot(ctx, x, y, d, side, tint) {
  ctx.fillStyle = tint + 'cc';
  ctx.strokeStyle = '#0b0d11';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (d.kind === 0) {
    // circle
    ctx.arc(x + d.size / 2, y + d.size / 2, d.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (d.kind === 1) {
    // ring
    ctx.arc(x + d.size / 2, y + d.size / 2, d.size / 2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // plus
    const s2 = d.size / 2;
    ctx.fillRect(x + d.size / 2 - 4, y + d.size / 2 - s2, 8, s2 * 2);
    ctx.fillRect(x + d.size / 2 - s2, y + d.size / 2 - 4, s2 * 2, 8);
  }
  // highlight dot in its centre when found
  if (foundMark && foundMark.has(d.pairId)) {
    ctx.fillStyle = PALETTE.found;
    ctx.beginPath();
    ctx.arc(x + d.size / 2, y + d.size / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBackdrop(ctx, w, h, seed) {
  // Same backdrop as world.js — duplicated here on purpose so the render is offline-safe and self-contained.
  ctx.fillStyle = '#0b0d11';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(42,47,58,0.55)';
  const GRID = 32;
  for (let x = 0; x < w; x += GRID) ctx.fillRect(x, 0, 1, h);
  for (let y = 0; y < h; y += GRID) ctx.fillRect(0, y, w, 1);
  const rng = (() => {
    let a = seed | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  })();
  for (let i = 0; i < 14; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const s = 14 + rng() * 30;
    const hue = Math.floor(rng() * 6);
    const col = ['#1f232c', '#252a34', '#1d2129', '#282e38', '#21252e', '#2b3038'][hue];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + 6, y);
    ctx.arcTo(x + s, y, x + s, y + s, 6);
    ctx.arcTo(x + s, y + s, x, y + s, 6);
    ctx.arcTo(x, y + s, x, y, 6);
    ctx.arcTo(x, y, x + s, y, 6);
    ctx.closePath();
    ctx.fill();
  }
}

function drawHud(ctx, width, height, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, height - 64, width, 64);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 28px ' + FONT;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Round ' + state.round + '/' + state.totalRounds, 16, height - 32);
  ctx.textAlign = 'center';
  ctx.fillText('Time ' + (state.time.toFixed(1)) + 's', width / 2, height - 32);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '500 22px ' + FONT;
  ctx.fillText('Found ' + state.found + '/' + state.totalDiffs, width - 16, height - 32);
  ctx.strokeStyle = PALETTE.line;
  ctx.beginPath();
  ctx.moveTo(0, height - 64);
  ctx.lineTo(width, height - 64);
  ctx.stroke();
}

function drawOverlay(ctx, width, height, state) {
  if (state.screen === SCREEN_TITLE) {
    drawPanel(ctx, width, height, 'Block Swap', [
      'Spot the differences between the two scenes.',
      'Tap or click each difference you find.',
      'Three rounds. Fewer wrong taps = higher score.',
    ], 'Press Space or tap to start');
  } else if (state.screen === SCREEN_ROUND_END) {
    const bonus = (state.roundTime < 12 ? Math.round((12 - state.roundTime) * 10) : 0);
    drawPanel(ctx, width, height, 'Round ' + state.round + ' done', [
      'You found ' + state.found + ' differences.',
      'Round score: ' + (state.found * 100 + bonus),
    ], state.round < state.totalRounds ? 'Press Space for next round' : 'Press Space for results');
  } else if (state.screen === SCREEN_GAME_OVER) {
    drawPanel(ctx, width, height, 'Game over', [
      'Final best: ' + state.best,
      'Today\u2019s score: ' + state.score,
    ], 'Press Space to play again');
  }
}

function drawPanel(ctx, width, height, title, lines, prompt) {
  const panelW = 560;
  const panelH = 200;
  const x = (width - panelW) / 2;
  const y = (height - panelH) / 2;
  ctx.fillStyle = 'rgba(20,23,30,0.92)';
  ctx.fillRect(x, y, panelW, panelH);
  ctx.strokeStyle = PALETTE.line;
  ctx.strokeRect(x, y, panelW, panelH);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 34px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(title, width / 2, y + 24);
  ctx.font = '500 18px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], width / 2, y + 70 + i * 26);
  }
  ctx.fillStyle = PALETTE.found;
  ctx.font = '600 18px ' + FONT;
  ctx.fillText(prompt, width / 2, y + panelH - 36);
}
