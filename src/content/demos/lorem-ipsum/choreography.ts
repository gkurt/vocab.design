import { steps } from '#src/stage/choreography.ts';

/**
 * Nothing in the card responds to a pointer, so the only input is the exhibit's switch. Each
 * segment reaches its own absolute state (SPEC §8), and the pass ends back on the placeholder,
 * which is the mount state and the only one in which the subject is the term.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=bio][data-mode=lorem]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=lorem]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-real]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=bio][data-mode=real]', state: 'visible' } },
  { assert: { selector: '[data-part=role]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=real]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-lorem]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=bio][data-mode=lorem]', state: 'visible' } },
  { wait: 1000 },
]);
