import { steps } from '#src/stage/choreography.ts';

/**
 * Replay is pressed in each state, the bounce first, and each segment is reached absolutely
 * (SPEC §8). Every wait after a Replay outlasts the 1400 ms run, so no click lands mid-flight.
 * The pass ends back on the bounce, the mount state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=badge][data-mode=bounce]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  // Claimed while the badge is still coming off the floor: the rebounds only exist
  // between the drop and the rest, so a finished run would prove nothing.
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  { wait: 1900 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },

  { moveTo: '[data-part=mode-ease-out]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=badge][data-mode=ease-out]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=ease-out]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  { wait: 1900 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },

  { moveTo: '[data-part=mode-bounce]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=badge][data-mode=bounce]', state: 'visible' } },
  { wait: 800 },
]);
