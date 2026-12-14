import { steps } from '#src/stage/choreography.ts';

/**
 * Replay the overshooting arrival, then the ease-out one, then the overshoot again. Each
 * segment reaches its own absolute state (SPEC §8) and starts a run of its own; every wait
 * after a run starts outlasts its 900 ms and corrections, so nothing is cut mid-flight. The
 * pass ends on the overshoot, the mount state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=sheet][data-mode=over]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  // Claimed while the sheet is still correcting: the surplus only exists between the
  // first crossing and the rest, so a finished run would prove nothing.
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  { wait: 1400 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-plain]' },
  { click: true },
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  { wait: 1400 },
  { assert: { selector: '[data-part=sheet][data-mode=plain]', state: 'visible' } },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=plain]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-over]' },
  { click: true },
  { wait: 1400 },
  { assert: { selector: '[data-part=sheet][data-mode=over]', state: 'visible' } },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 700 },
]);
