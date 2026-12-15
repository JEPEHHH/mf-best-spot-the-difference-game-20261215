// Block Swap — seeded PRNG (mulberry32) and a compact scene builder.
// Same seed every time so the differences are fixed for a given round.
import { DIFFS_PER_ROUND, ROUND_SEEDS } from './config.js';

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A difference: where it lives (row/col cell of the 16x12 grid), its shape and its pair id. */
export function buildScene(seed, diffCount) {
  const rng = createRandom(seed);
  const gridW = 16, gridH = 12;
  const used = new Set();
  const diffs = [];
  for (let i = 0; i < diffCount; i++) {
    let cell;
    let guard = 0;
    do {
      const col = Math.floor(rng() * gridW);
      const row = Math.floor(rng() * gridH);
      cell = row * gridW + col;
      guard++;
    } while (used.has(cell) && guard < 500);
    used.add(cell);
    const cx = (cell % gridW + 0.5) * (FIELD.width / gridW);
    const cy = (Math.floor(cell / gridW) + 0.5) * (FIELD.height / gridH);
    const kind = Math.floor(rng() * 3);
    const size = 14 + rng() * 22;
    const angle = rng() * Math.PI * 2;
    diffs.push({ cx, cy, kind, size, angle, pairId: i });
  }
  return diffs;
}

const FIELD = { width: 1280, height: 480 };
