import { steps } from '#src/stage/choreography.ts';

// The marble runs once at mount and again on every switch: 70 ms of lead and 1600 ms of
// travel. Every wait after a run starts outlasts it, so neither Replay nor the switch ever
// snatches the marble back mid-roll (SPEC §8). The pass ends landed on the stalling run,
// which is the mount state.
export default steps([
  { wait: 2100 },
  { assert: { selector: '[data-part=marble][data-mode=jank][data-state=landed]', state: 'visible' } },
  // Replay names a run rather than toggling one, so a resumed pass lands where it said.
  { moveTo: '[data-part=replay]' },
  { click: true },
  { wait: 400 },
  { assert: { selector: '[data-part=marble][data-state=rolling]', state: 'visible' } },
  { wait: 1700 },
  { assert: { selector: '[data-part=marble][data-state=landed]', state: 'visible' } },
  // Three frames arrived late enough to be seen as a hold.
  { assert: { selector: '[data-part=holds][data-count="3"]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-steady]' },
  { click: true },
  { wait: 2100 },
  { assert: { selector: '[data-part=marble][data-mode=steady][data-state=landed]', state: 'visible' } },
  { assert: { selector: '[data-part=holds][data-count="0"]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-jank]' },
  { click: true },
  { wait: 2100 },
  { assert: { selector: '[data-part=marble][data-mode=jank][data-state=landed]', state: 'visible' } },
  { assert: { selector: '[data-part=holds][data-count="3"]', state: 'visible' } },
  { wait: 600 },
]);
