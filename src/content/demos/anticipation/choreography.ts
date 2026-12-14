import { steps } from '#src/stage/choreography.ts';

/**
 * The send is pressed in each state, the wind-up first, and each segment is reached
 * absolutely (SPEC §8). The pass ends back on the wind-up, the mount state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=send][data-mode=wind-up]', state: 'visible' } },
  { moveTo: '[data-part=send]' },
  { click: true },
  // Claimed while the glyph is still winding up or in flight: the whole gesture is
  // 780ms and this lands well inside it.
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  { wait: 1100 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },

  { moveTo: '[data-part=mode-cold]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=send][data-mode=cold]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=cold]', state: 'visible' } },
  { moveTo: '[data-part=send]' },
  { click: true },
  { wait: 1100 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },

  { moveTo: '[data-part=mode-wind-up]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=send][data-mode=wind-up]', state: 'visible' } },
  { wait: 600 },
]);
