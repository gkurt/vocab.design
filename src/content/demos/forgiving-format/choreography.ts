import { steps } from '#src/stage/choreography.ts';

// The one shape both policies accept is typed first, so the rest of the pass is only about
// punctuation: each later spelling is the same number, the forgiving field keeps saying yes,
// and the strict policy refuses the very value the forgiving one just stored. Each segment is
// reached absolutely and the pass ends on the forgiving policy, the mount state (SPEC §8).
export default steps([
  { assert: { selector: '[data-part=field][data-mode=forgiving][data-state="empty"]', state: 'visible' } },
  { moveTo: '[data-part=input]' },
  { click: true },
  { type: '07700900123' },
  { wait: 700 },
  { assert: { selector: '[data-part=field][data-state="accepted"]', state: 'visible' } },
  { wait: 700 },
  { moveTo: '[data-part=chip-plus]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=field][data-state="accepted"]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-strict]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=field][data-mode=strict][data-state="rejected"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=strict]', state: 'visible' } },
  { wait: 700 },
  { moveTo: '[data-part=chip-dashes]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=field][data-state="rejected"]', state: 'visible' } },
  { wait: 900 },

  { moveTo: '[data-part=mode-forgiving]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=field][data-mode=forgiving][data-state="accepted"]', state: 'visible' } },
  { wait: 900 },
]);
