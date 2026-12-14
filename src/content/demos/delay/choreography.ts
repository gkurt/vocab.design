import { steps } from '#src/stage/choreography.ts';

/**
 * The same hover in each state, delayed first. Each segment is reached absolutely (SPEC §8),
 * and every hover is undone by walking the cursor onto the timeline, inside the fiction, so
 * the pass ends on the delayed state at rest, the mount state.
 */
export default steps([
  { wait: 500 },
  { assert: { selector: '[data-part=timeline][data-phase=idle]', state: 'visible' } },
  { moveTo: '[data-part=target]' },
  // The pointer has landed and the label has not: this is the whole term, judged
  // early in the 600 ms window rather than at the edge of it.
  { assert: { selector: '[data-part=tip]', state: 'hidden' } },
  { assert: { selector: '[data-part=timeline][data-phase=waiting]', state: 'visible' } },
  // Load-bearing wait: the label exists only on the far side of its delay.
  { wait: 900 },
  { assert: { selector: '[data-part=tip][data-mode=delayed]', state: 'visible' } },
  { assert: { selector: '[data-part=timeline][data-phase=shown]', state: 'visible' } },
  { moveTo: '[data-part=timeline]' },
  // Room for the label's fade before claiming it is gone.
  { wait: 500 },
  { assert: { selector: '[data-part=tip]', state: 'hidden' } },

  { moveTo: '[data-part=mode-instant]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=verdict][data-mode=instant]', state: 'visible' } },
  { moveTo: '[data-part=target]' },
  // The same hover answered with no wait at all.
  { assert: { selector: '[data-part=tip][data-mode=instant]', state: 'visible' } },
  { assert: { selector: '[data-part=timeline][data-phase=shown]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=timeline]' },
  { wait: 500 },
  { assert: { selector: '[data-part=tip]', state: 'hidden' } },

  { moveTo: '[data-part=mode-delayed]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=timeline][data-phase=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=tip][data-mode=delayed]', state: 'hidden' } },
  { wait: 600 },
]);
