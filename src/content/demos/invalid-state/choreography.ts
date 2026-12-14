import { steps } from '#src/stage/choreography.ts';

/**
 * Read the rejected field in each mode. Marked, it announces that it was rejected and why;
 * styled, painted exactly the same red, it announces as an ordinary field. Each segment
 * reaches its own absolute state (SPEC §8), and the pass ends unread on the marked field,
 * which is the mount state.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=heard][data-state=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=err]', state: 'visible' } },
  { assert: { selector: '[data-part=input][data-mode=marked]', state: 'visible' } },
  { moveTo: '[data-part=read]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=input][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=heard][data-state=flagged]', state: 'visible' } },
  { wait: 1500 },

  { moveTo: '[data-part=mode-styled]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=input][data-mode=styled]', state: 'visible' } },
  { assert: { selector: '[data-part=heard][data-state=idle]', state: 'visible' } },
  { moveTo: '[data-part=read]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=heard][data-state=unflagged]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=styled]', state: 'visible' } },
  { wait: 1500 },

  { moveTo: '[data-part=mode-marked]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=input][data-mode=marked]', state: 'visible' } },
  { assert: { selector: '[data-part=heard][data-state=idle]', state: 'visible' } },
  { wait: 900 },
]);
