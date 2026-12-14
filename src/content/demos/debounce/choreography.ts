import { steps } from '#src/stage/choreography.ts';

/**
 * The same burst typed in each state, debounced first. Each segment is reached absolutely and
 * clears the field and the log (SPEC §8), so the pass ends on an empty debounced log, the
 * mount state.
 */
export default steps([
  { assert: { selector: '[data-part=log][data-mode=debounced][data-fired="0"]', state: 'visible' } },
  { moveTo: '[data-part=query]' },
  { wait: 300 },
  { type: 'p' },
  { type: 'a' },
  { type: 'r' },
  // Mid-burst: the debounced listener is still waiting for the typing to stop.
  { assert: { selector: '[data-part=log][data-fired="0"]', state: 'visible' } },
  { type: 'i' },
  { type: 's' },
  // Long enough after the last keystroke for the wait to run out.
  { wait: 1200 },
  { assert: { selector: '[data-part=log][data-fired="1"]', state: 'visible' } },
  { wait: 1000 },

  { moveTo: '[data-part=mode-eager]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=log][data-mode=eager][data-fired="0"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=eager]', state: 'visible' } },
  { moveTo: '[data-part=query]' },
  { wait: 300 },
  { type: 'p' },
  { type: 'a' },
  { type: 'r' },
  { assert: { selector: '[data-part=log][data-fired="3"]', state: 'visible' } },
  { type: 'i' },
  { type: 's' },
  { assert: { selector: '[data-part=log][data-fired="5"]', state: 'visible' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-debounced]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=log][data-mode=debounced][data-fired="0"]', state: 'visible' } },
  { wait: 800 },
]);
