import { steps } from '#src/stage/choreography.ts';

/**
 * The arc plays on mount, then the straight route, then the arc again. Each segment is reached
 * absolutely and restarts the trip from rest; every wait outlasts the 970 ms run it follows, so
 * no click lands mid-flight (SPEC §8). The pass ends on the arc, the mount state.
 */
export default steps([
  { wait: 1400 },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },
  { assert: { selector: '[data-part=lane-arc][data-mode=arc]', state: 'visible' } },
  // Replay names a run rather than toggling one, so a resumed pass lands where it said.
  { moveTo: '[data-part=replay]' },
  { click: true },
  // The trip is 900 ms after a 70 ms lead, so the post-click beat lands well inside it.
  { assert: { selector: '[data-part=scene][data-state=travelling]', state: 'visible' } },
  { wait: 1200 },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },

  { moveTo: '[data-part=mode-straight]' },
  { click: true },
  { wait: 1300 },
  { assert: { selector: '[data-part=lane-arc][data-mode=straight]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=straight]', state: 'visible' } },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-arc]' },
  { click: true },
  { wait: 1300 },
  { assert: { selector: '[data-part=lane-arc][data-mode=arc]', state: 'visible' } },
  { assert: { selector: '[data-part=scene][data-state=landed]', state: 'visible' } },
  { wait: 600 },
]);
