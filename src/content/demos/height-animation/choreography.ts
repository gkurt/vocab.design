import { steps } from '#src/stage/choreography.ts';

/**
 * The flip is the term, so the trigger toggles and the script drives both ways (SPEC §8),
 * once per mode. Each segment reaches its own absolute state, and the pass ends collapsed on
 * the measured panel, which is the mount state and the only one in which the subject is the
 * term.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=panel][data-mode=measured][data-state=collapsed]', state: 'hidden' } },
  { moveTo: '[data-part=trigger]' },
  { click: true },
  { assert: { selector: '[data-part=trigger][aria-expanded="true"]', state: 'visible' } },
  { wait: 700 },
  { assert: { selector: '[data-part=panel][data-state=expanded]', state: 'visible' } },
  { wait: 900 },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=panel][data-state=collapsed]', state: 'hidden' } },

  { moveTo: '[data-part=mode-auto]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=panel][data-mode=auto]', state: 'hidden' } },
  { assert: { selector: '[data-part=verdict][data-mode=auto]', state: 'visible' } },
  { moveTo: '[data-part=trigger]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=panel][data-mode=auto][data-state=expanded]', state: 'visible' } },
  { wait: 900 },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=panel][data-state=collapsed]', state: 'hidden' } },

  { moveTo: '[data-part=mode-measured]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=verdict][data-mode=measured]', state: 'visible' } },
  { assert: { selector: '[data-part=trigger][aria-expanded="false"]', state: 'visible' } },
  { wait: 500 },
]);
