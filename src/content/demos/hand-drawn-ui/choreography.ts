import { steps } from '#src/stage/choreography.ts';

/**
 * A sketch answers no pointer, so the only input is the exhibit's switch. Each segment
 * reaches its own absolute state rather than toggling one (SPEC §8), and the pass ends back
 * on the sketch, which is the mount state and the only one in which the subject is the term.
 */
export default steps([
  { wait: 700 },
  { assert: { selector: '[data-part=form][data-mode=sketch]', state: 'visible' } },
  { assert: { selector: '[data-part=sketch-field]', state: 'visible' } },
  { assert: { selector: '[data-part=sketch-button]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=sketch]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-finished]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=form][data-mode=finished]', state: 'visible' } },
  { assert: { selector: '[data-part=finished]', state: 'visible' } },
  { assert: { selector: '[data-part=sketch-card]', state: 'hidden' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-sketch]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=form][data-mode=sketch]', state: 'visible' } },
  { wait: 1000 },
]);
