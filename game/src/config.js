// Block Swap — configuration: playfield, palette, rounds and timing.
// The playfield is a fixed 1280x480 logical area; the renderer scales it to the window.
export const FIELD = { width: 1280, height: 480 };

/** How many rounds a full game runs, and the seeds for each (deterministic, same game every time). */
export const ROUNDS = 3;
export const ROUND_SEEDS = [1, 2, 3];

/** Lives/consequences per round. */
export const ROUND_TIME = 12;            // seconds to find all differences in a round
export const PENALTY = 2;               // seconds added per wrong tap

export const PALETTE = {
  bg:       '#0b0d11',
  panel:    '#1a1d24',
  line:     '#2a2f3a',
  ink:      '#e7e9ee',
  muted:    '#8b9099',
  mark:     '#f23b3b',    // wrong spot
  found:    '#3dd68c',    // correctly spotted
  a:        '#5aa0e0',    // scene A tint
  b:        '#e09a5a',    // scene B tint
};

export const DIFFS_PER_ROUND = [4, 5, 6];  // grows each round

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'block-swap.best';
