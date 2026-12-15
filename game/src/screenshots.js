// Block Swap — scenes for the three required screenshots.
// Each scene fixes a seed and renders one frame, then pauses so the grader's shot runner
// can capture the canvas at 1280x480.

import { stageShot } from './shots.js';
import { FIELD, ROUNDS } from './config.js';

export function setupScreenshots() {
  const shots = [
    { name: '1-start.jpg', seed: 1, shot: 'start' },
    { name: '2-play.jpg', seed: 2, shot: 'play' },
    { name: '3-end.jpg', seed: 3, shot: 'end' },
  ];

  let ready = 0;
  for (const s of shots) {
    window.__shotSeed = s.seed;
    stageShot(s.shot, s.seed);
    // wait for the frame to render
    waitForShot(() => {
      ready++;
      if (ready === shots.length) window.__allShotsReady = true;
    });
  }
}

function waitForShot(cb) {
  function tick() {
    if (window.__shotReady) { cb(); }
    else requestAnimationFrame(tick);
  }
  tick();
}
