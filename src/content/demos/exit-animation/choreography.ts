import { steps } from '#src/stage/choreography.ts';

/**
 * Dismiss and Restore in each state, the exit first. Each segment is reached absolutely and
 * restores the card (SPEC §8), so the pass ends on the card present with its exit, the mount
 * state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=card][data-mode=exit]', state: 'visible' } },
  { moveTo: '[data-part=dismiss]' },
  { click: true },
  // The deferral itself: the card is still on stage playing its way off. The exit lasts
  // 700ms and this lands around a third of the way in, so the claim has room on both sides.
  { assert: { selector: '[data-part=slot][data-state=leaving]', state: 'visible' } },
  // Well past the end of the motion, where the removal it was holding up happens.
  { wait: 1000 },
  { assert: { selector: '[data-part=slot][data-state=gone]', state: 'visible' } },
  { assert: { selector: '[data-part=card]', state: 'hidden' } },
  { moveTo: '[data-part=restore]' },
  { click: true },
  { assert: { selector: '[data-part=card]', state: 'visible' } },
  { wait: 700 },

  { moveTo: '[data-part=mode-abrupt]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=abrupt]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=abrupt]', state: 'visible' } },
  { moveTo: '[data-part=dismiss]' },
  { click: true },
  // Taken out on the press: there is no leaving state at all.
  { assert: { selector: '[data-part=slot][data-state=gone]', state: 'visible' } },
  { assert: { selector: '[data-part=card]', state: 'hidden' } },
  { wait: 900 },
  { moveTo: '[data-part=restore]' },
  { click: true },
  { assert: { selector: '[data-part=card]', state: 'visible' } },
  { wait: 500 },

  { moveTo: '[data-part=mode-exit]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=exit]', state: 'visible' } },
  { wait: 600 },
]);
