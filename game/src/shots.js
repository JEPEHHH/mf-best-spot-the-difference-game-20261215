// Block Swap — screenshot staging scenes used by ?shot=.
// This file is thin: delegating to the existing world/render is preferred, but this kit
// keeps shot staging local so the three screenshots are produced without the full loop.
import { FIELD, ROUNDS, DIFFS_PER_ROUND, ROUND_TIME } from './config.js';
import { buildScene } from './random.js';

export function stageShot(name, masterSeed) {
  if (name === 'start') {
    return {
      screen: 'title',
      state: makeTitleState(masterSeed),
    };
  }
  if (name === 'play') {
    const diffs = buildScene(masterSeed, DIFFS_PER_ROUND[0]);
    return {
      screen: 'play',
      state: makePlayState(masterSeed, 1, diffs, 0, 0, 0),
    };
  }
  if (name === 'end') {
    const last = ROUNDS;
    const diffs = buildScene(masterSeed + last, DIFFS_PER_ROUND[last - 1]);
    const foundAll = new Set([...Array(DIFFS_PER_ROUND[last - 1]).keys()]);
    return {
      screen: 'gameover',
      state: makeGameOverState(masterSeed, last, diffs, foundAll),
    };
  }
  return stageShot('start', masterSeed);
}

function makeTitleState(seed) {
  return {
    screen: 'title',
    round: 1, totalRounds: ROUNDS, score: 0, best: 0,
    time: 0, roundTime: 0,
    found: 0, totalDiffs: DIFFS_PER_ROUND[0],
    diffs: buildScene(seed, DIFFS_PER_ROUND[0]),
    foundMark: new Set(), suspected: new Set(),
    seedA: seed, seedB: seed + 1, sceneA: 'A', sceneB: 'B',
  };
}
function makePlayState(seed, round, diffs, found, roundTime, time) {
  return {
    screen: 'play',
    round, totalRounds: ROUNDS, score: 0, best: 0,
    time: ROUND_TIME, roundTime,
    found, totalDiffs: diffs.length,
    diffs, foundMark: new Set(), suspected: new Set(),
    seedA: seed, seedB: seed + 1, sceneA: 'A', sceneB: 'B',
  };
}
function makeGameOverState(seed, round, diffs, foundAll) {
  return {
    screen: 'gameover',
    round, totalRounds: ROUNDS, score: round * 100 * diffs.length, best: 0,
    time: 0, roundTime: 0,
    found: diffs.length, totalDiffs: diffs.length,
    diffs, foundMark: foundAll, suspected: new Set(),
    seedA: seed + round - 1, seedB: seed + round, sceneA: 'A', sceneB: 'B',
  };
}
