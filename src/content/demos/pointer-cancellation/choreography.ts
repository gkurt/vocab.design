import { steps } from '#src/stage/choreography.ts';

/**
 * Acting on release: a clean press and release deletes the draft, and the same press slid
 * off before release deletes nothing. Acting on press: the identical slide finds the draft
 * already gone. Reset and each segment reach their own state rather than toggling (SPEC §8),
 * and switching back to release returns the specimen to its mount state.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=log][data-last=none]', state: 'visible' } },
  { assert: { selector: '[data-part=btn][data-mode=release]', state: 'visible' } },
  { assert: { selector: '[data-part=state][data-state=idle]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=btn]' },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=state][data-state=fired]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=up-fired]', state: 'visible' } },
  { wait: 1000 },

  { moveTo: '[data-part=reset]' },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=state][data-state=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=none]', state: 'visible' } },
  { wait: 500 },

  { moveTo: '[data-part=btn]' },
  { drag: { to: '[data-part=away]' } },
  { wait: 700 },
  { assert: { selector: '[data-part=state][data-state=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=up-cancelled]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-press]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=btn][data-mode=press]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=none]', state: 'visible' } },
  { moveTo: '[data-part=btn]' },
  { drag: { to: '[data-part=away]' } },
  { wait: 700 },
  { assert: { selector: '[data-part=state][data-state=fired]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=down-late]', state: 'visible' } },
  { wait: 1300 },

  { moveTo: '[data-part=mode-release]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=btn][data-mode=release]', state: 'visible' } },
  { assert: { selector: '[data-part=state][data-state=idle]', state: 'visible' } },
  { assert: { selector: '[data-part=log][data-last=none]', state: 'visible' } },
  { wait: 800 },
]);
