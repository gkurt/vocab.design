import { steps } from '#src/stage/choreography.ts';

/**
 * Each segment reaches its own absolute state rather than toggling one (SPEC §8). The pass
 * ends back on the minimal card, which is the mount state and the only one in which the
 * subject is the term.
 */
export default steps([
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=minimal]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=minimal]', state: 'visible' } },
  { moveTo: '[data-part=start]' },
  { wait: 500 },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=note][data-done]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-decorated]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=card][data-mode=decorated]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=decorated]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-minimal]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=card][data-mode=minimal]', state: 'visible' } },
  { wait: 1000 },
]);
