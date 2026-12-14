import { steps } from '#src/stage/choreography.ts';

/**
 * Pile it on in the maximal state, then the plain card, then back. Each segment reaches its
 * own absolute state (SPEC §8); switching takes the piled-on band back off, so the pass ends
 * on the maximal card as it mounted, the only state in which the subject is the term.
 */
export default steps([
  { wait: 700 },
  { assert: { selector: '[data-part=card][data-mode=maximal]', state: 'visible' } },
  { assert: { selector: '[data-part=sticker]', state: 'visible' } },
  { assert: { selector: '[data-part=extra]', state: 'hidden' } },
  { wait: 800 },
  { moveTo: '[data-part=pile]' },
  { wait: 500 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=extra]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-plain]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=card][data-mode=plain]', state: 'visible' } },
  { assert: { selector: '[data-part=plain]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=plain]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-maximal]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=card][data-mode=maximal]', state: 'visible' } },
  { assert: { selector: '[data-part=extra]', state: 'hidden' } },
  { wait: 1000 },
]);
