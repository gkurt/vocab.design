import { steps } from '#src/stage/choreography.ts';

/*
 * The setting is not a control, so the only input is the exhibit's switch. Each segment
 * reaches its own absolute state (SPEC §8), and the pass ends in small capitals, the mount
 * state and the only one in which the subject is the term.
 */
export default steps([
  // Kit surfaces fade in from mount, so the first claim waits for the scene to land.
  { wait: 600 },
  { assert: { selector: '[data-part=run][data-mode=small]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=small]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-caps]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=run][data-mode=caps]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=caps]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-small]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=run][data-mode=small]', state: 'visible' } },
  { wait: 1000 },
]);
