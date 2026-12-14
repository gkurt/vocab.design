import { steps } from '#src/stage/choreography.ts';

export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=tabs][data-mode=auto]', state: 'visible' } },
  { assert: { selector: '[data-part=tab-overview][aria-selected="true"]', state: 'visible' } },
  // Automatic: each arrow takes the selection with it, so the panel changes on the same
  // keystroke that moved the focus.
  { moveTo: '[data-part=tabs]' },
  { wait: 500 },
  { press: 'ArrowRight' },
  { wait: 500 },
  { assert: { selector: '[data-part=tab-details][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=tab-details][aria-selected="true"]', state: 'visible' } },
  { assert: { selector: '[data-part=tabs][data-split]', state: 'hidden' } },
  { press: 'ArrowRight' },
  { wait: 600 },
  { assert: { selector: '[data-part=tab-history][aria-selected="true"]', state: 'visible' } },
  { wait: 800 },

  // Manual (switching starts the row over on Overview): the same arrow moves focus alone,
  // and the two facts sit on two tabs until Enter commits the one under the ring.
  { moveTo: '[data-part=mode-manual]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=tabs][data-mode=manual]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=manual]', state: 'visible' } },
  { moveTo: '[data-part=tabs]' },
  { wait: 500 },
  { press: 'ArrowRight' },
  { wait: 500 },
  { assert: { selector: '[data-part=tab-details][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=tab-details][aria-selected="true"]', state: 'hidden' } },
  { assert: { selector: '[data-part=tab-overview][aria-selected="true"]', state: 'visible' } },
  { assert: { selector: '[data-part=tabs][data-split]', state: 'visible' } },
  { wait: 900 },
  { press: 'Enter' },
  { wait: 500 },
  { assert: { selector: '[data-part=tab-details][aria-selected="true"]', state: 'visible' } },
  { assert: { selector: '[data-part=tabs][data-split]', state: 'hidden' } },
  { wait: 1000 },

  { moveTo: '[data-part=mode-auto]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=tabs][data-mode=auto]', state: 'visible' } },
  { assert: { selector: '[data-part=tab-overview][aria-selected="true"]', state: 'visible' } },
  { wait: 900 },
]);
