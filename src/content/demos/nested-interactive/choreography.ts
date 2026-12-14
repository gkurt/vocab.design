import { steps } from '#src/stage/choreography.ts';

/**
 * Tab through the card and press Save in each build. Nested, the press reaches the link as
 * well, which is the term; fixed, it does not, and the stretched link still opens the tour
 * from anywhere else in the card. Each segment reaches its own absolute state (SPEC §8), and
 * the pass ends on the nested card at its first stop, which is the mount state.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=card][data-mode=nested]', state: 'visible' } },
  { assert: { selector: '[data-part=announced][data-state=swallowed]', state: 'visible' } },
  { assert: { selector: '[data-part=card-nested][data-sim-focus]', state: 'visible' } },
  { wait: 900 },
  { press: 'Tab' },
  { wait: 600 },
  { assert: { selector: '[data-part=save-nested][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=announced][data-state=inner]', state: 'visible' } },
  { wait: 700 },
  { moveTo: '[data-part=save-nested]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=result][data-state=hijacked]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=nested]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-fixed]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=fixed]', state: 'visible' } },
  { assert: { selector: '[data-part=link-fixed][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=announced][data-state=link]', state: 'visible' } },
  { wait: 600 },
  { press: 'Tab' },
  { wait: 600 },
  { assert: { selector: '[data-part=save-fixed][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=announced][data-state=button]', state: 'visible' } },
  { wait: 700 },
  { moveTo: '[data-part=save-fixed]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=result][data-state=saved]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=stretch]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=result][data-state=opened]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-nested]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=nested]', state: 'visible' } },
  { assert: { selector: '[data-part=card-nested][data-sim-focus]', state: 'visible' } },
  { assert: { selector: '[data-part=result][data-state=none]', state: 'visible' } },
  { wait: 900 },
]);
