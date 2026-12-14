import { steps } from '#src/stage/choreography.ts';

/**
 * The slider drives the swatch in both states. Each drag lands on the stop it aims at and
 * each segment is reached absolutely, so a pass that starts over reaches the same chroma and
 * the same answer it did last time (SPEC §8). The pass ends mapping, past the boundary,
 * which is the state the pose names.
 */
export default steps([
  // Kit surfaces fade in from mount, so the first claim waits for them to land.
  { wait: 420 },
  { assert: { selector: '[data-part=swatch][data-mode=mapped][data-fit=outside]', state: 'visible' } },
  { assert: { selector: '[data-part=boundary]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=thumb]' },
  { drag: { to: '[data-part=stop-85]' } },
  { wait: 600 },
  // Inside the boundary there is nothing to map.
  { assert: { selector: '[data-part=swatch][data-fit=inside]', state: 'visible' } },
  { assert: { selector: '[data-part=read]', state: 'visible' } },
  { wait: 1100 },
  { moveTo: '[data-part=thumb]' },
  { drag: { to: '[data-part=stop-340]' } },
  { wait: 600 },
  { assert: { selector: '[data-part=swatch][data-fit=outside]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-clamped]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=swatch][data-mode=clamped]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=clamped]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=thumb]' },
  { drag: { to: '[data-part=stop-255]' } },
  { wait: 600 },
  { assert: { selector: '[data-part=swatch][data-fit=outside]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-mapped]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=swatch][data-mode=mapped][data-fit=outside]', state: 'visible' } },
  { wait: 900 },
]);
