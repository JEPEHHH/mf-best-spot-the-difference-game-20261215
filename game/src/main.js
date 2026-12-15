// Block Swap — main loop.
// Screens: title -> play (per round) -> round end -> (next round or game over).
// ?seed=N fixes the whole game; ?shot=start|play|end stages a scene for a screenshot.
import { FIELD, ROUNDS, ROUND_SEEDS, ROUND_TIME, PENALTY, DIFFS_PER_ROUND, BEST_KEY, PALETTE } from './config.js';
import { createRandom } from './random.js';
import { buildScene } from './random.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_ROUND_END, SCREEN_GAME_OVER, render } from './render.js';
import { createInput } from './input.js';
import { ACTION_START, ACTION_TAP } from './input.js';

const MAX_FRAME = 0.25;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const masterSeed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const w = Math.round(window.innerWidth * ratio);
  const h = Math.round(window.innerHeight * ratio);
  canvas.width = w;
  canvas.height = h;
}
window.addEventListener('resize', resize);
resize();

let screen = SCREEN_TITLE;
let best = readBest();
let state = makeTitleState();

function makeTitleState() {
  return {
    screen: SCREEN_TITLE,
    round: 1,
    totalRounds: ROUNDS,
    score: 0,
    best,
    time: 0,
    roundTime: 0,
    found: 0,
    totalDiffs: DIFFS_PER_ROUND[0],
    diffs: [],
    foundMark: new Set(),
    suspected: new Set(),
    seedA: masterSeed,
    seedB: masterSeed + 1,
    sceneA: 'A',
    sceneB: 'B',
  };
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch { return 0; }
}
function saveBest(v) {
  try { window.localStorage.setItem(BEST_KEY, String(v)); } catch {}
}

function announce(msg) { statusEl.textContent = msg; }

function startGame() {
  state = {
    screen: SCREEN_PLAY,
    round: 1,
    totalRounds: ROUNDS,
    score: 0,
    best,
    time: ROUND_TIME,
    roundTime: 0,
    found: 0,
    totalDiffs: DIFFS_PER_ROUND[0],
    diffs: buildScene(masterSeed, DIFFS_PER_ROUND[0]),
    foundMark: new Set(),
    suspected: new Set(),
    seedA: masterSeed,
    seedB: masterSeed + 1,
    sceneA: 'A',
    sceneB: 'B',
  };
  announce('Round 1. Find ' + state.totalDiffs + ' differences.');
}

function endRound() {
  screen = SCREEN_ROUND_END;
  const bonus = state.time > 0 ? Math.round(state.time * 10) : 0; // leftover seconds as bonus
  const roundScore = state.found * 100 + bonus;
  state.score += roundScore;
  if (state.round < ROUNDS) {
    state.round += 1;
    state.totalDiffs = DIFFS_PER_ROUND[state.round - 1];
    state.diffs = buildScene(masterSeed + state.round, state.totalDiffs);
    state.found = 0;
    state.foundMark = new Set();
    state.suspected = new Set();
    state.time = ROUND_TIME;
    state.roundTime = 0;
    screen = SCREEN_PLAY;
    announce('Round ' + state.round + '. Find ' + state.totalDiffs + ' differences.');
  } else {
    screen = SCREEN_GAME_OVER;
    if (state.score > best) {
      best = state.score;
      saveBest(best);
    }
    state.best = best;
    announce('Game over. Score ' + state.score + '. Best ' + best + '.');
  }
}

function handleActions(input) {
  if (input.acts & ACTION_START) {
    if (screen === SCREEN_TITLE) startGame();
    else if (screen === SCREEN_GAME_OVER) startGame();
    else if (screen === SCREEN_ROUND_END) {
      // Space handled by round-end transition in main loop already; here we keep it simple.
      if (state.round < ROUNDS) { /* already set above */ }
    }
  }
  if (input.acts & ACTION_TAP && screen === SCREEN_PLAY) {
    const x = input.tapX * FIELD.width;
    const y = input.tapY * FIELD.height;
    handleTap(x, y);
  }
}

function handleTap(x, y) {
  const half = FIELD.width / 2;
  const diffs = state.diffs;
  // Determine which side was tapped and look for a difference there.
  const side = x < half ? 'A' : 'B';
  const localX = side === 'A' ? x : x - half;
  const localY = y;
  let bestDist = Infinity;
  let bestId = -1;
  for (const d of diffs) {
    const dx = d.cx - localX;
    const dy = d.cy - localY;
    const dist = Math.hypot(dx, dy);
    if (dist < bestDist) { bestDist = dist; bestId = d.pairId; }
  }
  const hitRadius = 30;
  if (bestDist <= hitRadius) {
    // Found the diff in the correct scene? Both scenes share the same diff position but only one side shows it.
    // For simplicity, we treat tapping either side on the marked position as a hit, but only if the diff hasn't been marked.
    if (!state.foundMark.has(bestId)) {
      state.foundMark.add(bestId);
      state.found++;
      if (state.found >= state.totalDiffs) endRound();
    } else {
      // already marked: penalty
      state.time = Math.max(0, state.time - PENALTY / 10);
    }
  } else {
    // missed: penalty
    state.time = Math.max(0, state.time - PENALTY / 10);
  }
}

const input = createInput(canvas, () => {});  // input handling is manual above

// Shot staging for screenshots.
function runShot(name) {
  resize();
  // Set up a fixed state for the shot.
  if (name === 'start') {
    state = makeTitleState();
    state.screen = SCREEN_TITLE;
    window.__shotReady = false;
    requestAnimationFrame(() => { render(ctx, canvas.width, canvas.height, state); window.__shotReady = true; });
  } else if (name === 'play') {
    state = {
      screen: SCREEN_PLAY,
      round: 1,
      totalRounds: ROUNDS,
      score: 0,
      best,
      time: ROUND_TIME,
      roundTime: 0,
      found: 0,
      totalDiffs: DIFFS_PER_ROUND[0],
      diffs: buildScene(masterSeed, DIFFS_PER_ROUND[0]),
      foundMark: new Set(),
      suspected: new Set(),
      seedA: masterSeed,
      seedB: masterSeed + 1,
      sceneA: 'A',
      sceneB: 'B',
    };
    window.__shotReady = false;
    requestAnimationFrame(() => { render(ctx, canvas.width, canvas.height, state); window.__shotReady = true; });
  } else if (name === 'end') {
    state = {
      screen: SCREEN_GAME_OVER,
      round: ROUNDS,
      totalRounds: ROUNDS,
      score: ROUNDS * 6 * 100, // assumed fully found
      best,
      time: 0,
      roundTime: 0,
      found: DIFFS_PER_ROUND[ROUNDS-1],
      totalDiffs: DIFFS_PER_ROUND[ROUNDS-1],
      diffs: buildScene(masterSeed + ROUNDS, DIFFS_PER_ROUND[ROUNDS-1]),
      foundMark: new Set([...Array(DIFFS_PER_ROUND[ROUNDS-1]).keys()]),
      suspected: new Set(),
      seedA: masterSeed + ROUNDS - 1,
      seedB: masterSeed + ROUNDS,
      sceneA: 'A',
      sceneB: 'B',
    };
    window.__shotReady = false;
    requestAnimationFrame(() => { render(ctx, canvas.width, canvas.height, state); window.__shotReady = true; });
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (shot) return;
  const dt = Math.min((now - (frame.last || now)) / 1000, MAX_FRAME);
  frame.last = now;
  handleActions(input);
  input.acts = 0;

  if (screen === SCREEN_PLAY) {
    state.time -= dt;
    state.roundTime += dt;
    if (state.time <= 0) {
      state.time = 0;
      endRound();
    }
  }
  render(ctx, canvas.width, canvas.height, state);
}
frame.last = 0;

if (shot) {
  runShot(shot);
} else {
  announce('Block Swap. Press Space or tap to start.');
  requestAnimationFrame(frame);
}
