import { steps } from '#src/stage/choreography.ts';

// Replay is pressed only at rest, and every wait after it outlasts the run it started.
// Switching mode parks the card, so the pass ends at the mount state: spring, at rest.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=tile][data-mode=spring]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=spring]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  // The run is claimed while it is still under way, since a spring's whole argument is
  // what happens between departure and rest.
  { assert: { selector: '[data-part=panel][data-running]', state: 'visible' } },
  { wait: 1400 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 700 },

  { moveTo: '[data-part=mode-ease]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=tile][data-mode=ease]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=ease]', state: 'visible' } },
  { moveTo: '[data-part=replay]' },
  { click: true },
  { wait: 1100 },
  { assert: { selector: '[data-part=panel][data-settled]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-spring]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=tile][data-mode=spring]', state: 'visible' } },
  { wait: 800 },
]);
