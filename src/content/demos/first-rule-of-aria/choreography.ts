import { steps } from '#src/stage/choreography.ts';

/**
 * Space on the native button, then Space and a click on the div, then back to the button.
 * Every step reaches a named result or segment rather than flipping one, so a pass joined
 * halfway still ends where a whole one does, on the mount state (SPEC §8). The key chip
 * reads "Space"; the demo answers that spelling and the real one.
 */
export default steps([
  { assert: { selector: '[data-part=result][data-state=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=control][data-mode=native]', state: 'visible' } },
  { wait: 600 },
  { moveTo: '[data-part=native]' },
  { press: 'Space' },
  { wait: 500 },
  { assert: { selector: '[data-part=result][data-state=native-key]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-div]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=control][data-mode=div]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=div]', state: 'visible' } },
  { moveTo: '[data-part=fake]' },
  { press: 'Space' },
  { wait: 500 },
  { assert: { selector: '[data-part=result][data-state=fake-key]', state: 'visible' } },
  { wait: 900 },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=result][data-state=fake-click]', state: 'visible' } },
  { wait: 1100 },

  { moveTo: '[data-part=mode-native]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=control][data-mode=native]', state: 'visible' } },
  { assert: { selector: '[data-part=result][data-state=idle]', state: 'visible' } },
  { wait: 600 },
]);
