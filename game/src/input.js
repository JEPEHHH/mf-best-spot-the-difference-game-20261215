// Block Swap — input handling. Pointer and keyboard drives the same actions.
import { ACTION_START, ACTION_TAP } from './input.js';

export function createInput(canvas, handler) {
  const rect = () => canvas.getBoundingClientRect();
  const wire = (consumer) => {
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const r = rect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      consumer.acts |= ACTION_TAP;
      consumer.tapX = x;
      consumer.tapY = y;
    });
  };

  const input = {
    acts: 0,
    tapX: 0,
    tapY: 0,
  };
  wire(input);

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      if (!e.repeat) input.acts |= ACTION_START;
    }
    if (e.code === 'KeyP') {
      if (!e.repeat) input.acts |= ACTION_START; // pause-ish handled by caller
    }
    e.preventDefault();
  });

  return input;
}
