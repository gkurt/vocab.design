import { steps } from '#src/stage/choreography.ts';

/*
 * A letterform is not a control, so the only input is the exhibit's switch. Each segment
 * reaches its own absolute state (SPEC §8), and the pass ends on the serif face, the mount
 * state and the only one in which the subject is the term.
 */
export default steps([
  // Kit surfaces fade in from mount, so the first claim waits for the scene to land.
  { wait: 600 },
  { assert: { selector: '[data-part=glyph][data-mode=serif]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=serif]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-sans]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=glyph][data-mode=sans]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=sans]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-serif]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=glyph][data-mode=serif]', state: 'visible' } },
  { wait: 1000 },
]);
