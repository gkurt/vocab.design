import { steps } from '#src/stage/choreography.ts';

/**
 * The same two presses in each mode: one edge, then the other while the first move is still
 * running. Each segment reaches its own absolute state (SPEC §8), every move has finished
 * before the switch is pressed, and the pass ends on the interruptible sheet at the left
 * edge, which is the mount state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=sheet][data-mode=interruptible][data-at=left]', state: 'visible' } },
  { moveTo: '[data-part=to-right]' },
  { click: true },
  // Judged inside the 1500 ms move: the sheet is on its way to the right edge.
  { assert: { selector: '[data-part=sheet][data-at=right]', state: 'visible' } },
  // The second press lands about a second in, while that move is still running.
  { moveTo: '[data-part=to-left]' },
  { click: true },
  { assert: { selector: '[data-part=sheet][data-at=left]', state: 'visible' } },
  { assert: { selector: '[data-part=sheet][data-pending]', state: 'hidden' } },
  { wait: 2200 },

  { moveTo: '[data-part=mode-locked]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=verdict][data-mode=locked]', state: 'visible' } },
  { moveTo: '[data-part=to-right]' },
  { click: true },
  { assert: { selector: '[data-part=sheet][data-at=right]', state: 'visible' } },
  { moveTo: '[data-part=to-left]' },
  { click: true },
  // The lock is still finishing the first move and has stored the second.
  { assert: { selector: '[data-part=sheet][data-at=right][data-pending=left]', state: 'visible' } },
  { wait: 3000 },
  { assert: { selector: '[data-part=sheet][data-at=left]', state: 'visible' } },
  { assert: { selector: '[data-part=sheet][data-pending]', state: 'hidden' } },

  { moveTo: '[data-part=mode-interruptible]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=sheet][data-mode=interruptible][data-at=left]', state: 'visible' } },
  { wait: 600 },
]);
