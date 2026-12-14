import { steps } from '#src/stage/choreography.ts';

/**
 * The trip is 2600 ms after a 70 ms lead, with the stall from 700 ms to 1700 ms into it.
 * Each segment is reached absolutely and restarts the trip from rest (SPEC §8); every wait
 * after one outlasts the trip, so no click cuts a run. The pass ends on the compositor
 * trip, the mount state.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=mover][data-mode=compositor]', state: 'visible' } },
  // The mount plays a trip of its own; this beat lands inside its stall, where the
  // compositor's mover is still gliding.
  { wait: 600 },
  { assert: { selector: '[data-part=scene][data-thread=busy]', state: 'visible' } },
  { assert: { selector: '[data-part=mover][data-state=gliding]', state: 'visible' } },
  { wait: 2000 },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },

  { moveTo: '[data-part=mode-main]' },
  { click: true },
  { assert: { selector: '[data-part=scene][data-state=running]', state: 'visible' } },
  // Roughly halfway through the stall, where the scripted mover is frozen.
  { wait: 900 },
  { assert: { selector: '[data-part=scene][data-thread=busy]', state: 'visible' } },
  { assert: { selector: '[data-part=mover][data-mode=main][data-state=stalled]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=main]', state: 'visible' } },
  // Past the stall and still short of the landing, so it is rolling again.
  { wait: 700 },
  { assert: { selector: '[data-part=mover][data-state=rolling]', state: 'visible' } },
  { wait: 1300 },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },

  { moveTo: '[data-part=mode-compositor]' },
  { click: true },
  { wait: 900 },
  { assert: { selector: '[data-part=mover][data-mode=compositor][data-state=gliding]', state: 'visible' } },
  { wait: 2200 },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },
  { wait: 600 },
]);
