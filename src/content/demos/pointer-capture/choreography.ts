import { steps } from '#src/stage/choreography.ts';

/**
 * The same wander in each mode: from the thumb to a point well off the control. Each segment
 * reaches its own absolute state and puts the level back where it started (SPEC §8), so the
 * pass ends on the capturing slider at its mount level.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=slider][data-mode=capture][data-level=mid]', state: 'visible' } },
  { moveTo: '[data-part=slider-thumb]' },
  { wait: 500 },
  { drag: { to: '[data-part=away]' } },
  { assert: { selector: '[data-part=slider][data-level=full]', state: 'visible' } },
  { wait: 1100 },

  { moveTo: '[data-part=mode-loose]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=slider][data-mode=loose][data-level=mid]', state: 'visible' } },
  { moveTo: '[data-part=slider-thumb]' },
  { wait: 500 },
  { drag: { to: '[data-part=away]' } },
  { assert: { selector: '[data-part=slider][data-state=lost]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=loose]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-capture]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=slider][data-mode=capture][data-level=mid][data-state=idle]', state: 'visible' } },
  { wait: 800 },
]);
