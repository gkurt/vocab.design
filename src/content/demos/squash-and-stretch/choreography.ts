import { steps } from '#src/stage/choreography.ts';

// Replay is pressed only at rest, and every wait after it outlasts the run it started.
// Switching mode parks the ball, so the pass ends at the mount state: flexible, on the floor.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=ball][data-mode=flexible]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=flexible]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  // Claimed while the ball is still in the air: the deformation only exists between the
  // drop and the rest, so a run that has already finished proves nothing.
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  // Well past the second bounce, so nothing here lands on the edge of a frame.
  { wait: 2100 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-rigid]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=ball][data-mode=rigid]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=rigid]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  { wait: 2100 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-flexible]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=ball][data-mode=flexible]', state: 'visible' } },
  { wait: 800 },
]);
