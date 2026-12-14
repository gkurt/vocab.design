import { steps } from '#src/stage/choreography.ts';

/**
 * One save in each mode, announced and then not. Switching mode empties the slot, so the
 * pass ends on the announced state with nothing saved yet, which is the mount state.
 */
export default steps([
  { wait: 600 },
  // Empty and roomed, which is the state a reader's software has to be watching.
  { assert: { selector: '[data-part=status][data-mode=announced]', state: 'hidden' } },
  { assert: { selector: '[data-part=verdict][data-mode=announced]', state: 'visible' } },
  { moveTo: '[data-part=save]' },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=status]', state: 'visible' } },
  { assert: { selector: '[data-part=heard][data-state=spoken]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-plain]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=status][data-mode=plain]', state: 'hidden' } },
  { assert: { selector: '[data-part=verdict][data-mode=plain]', state: 'visible' } },
  { moveTo: '[data-part=save]' },
  { click: true },
  { wait: 500 },
  // The same word appears, and this time nothing is spoken.
  { assert: { selector: '[data-part=status][data-mode=plain]', state: 'visible' } },
  { assert: { selector: '[data-part=heard][data-state=spoken]', state: 'hidden' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-announced]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=status][data-mode=announced]', state: 'hidden' } },
  { wait: 800 },
]);
