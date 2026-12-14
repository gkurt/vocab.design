import { steps } from '#src/stage/choreography.ts';

// In each state: read page one, let a post arrive, then step forward with that state's own
// control. Each segment is reached absolutely and starts the feed over (SPEC §8), and the
// pass ends back on the cursor's first page, the mount state. Repeat counts are computed
// from what the list has shown.
export default steps([
  { wait: 700 },
  { assert: { selector: '[data-part=pager][data-mode=cursor]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-state=start]', state: 'visible' } },
  { wait: 500 },
  { moveTo: '[data-part=insert]' },
  { wait: 300 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=verdict][data-state=inserted]', state: 'visible' } },
  { moveTo: '[data-part=cursor-next]' },
  { wait: 300 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=lane][data-repeats="0"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=cursor][data-state=paged]', state: 'visible' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-offset]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=pager][data-mode=offset]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=offset][data-state=start]', state: 'visible' } },
  { moveTo: '[data-part=insert]' },
  { wait: 300 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=verdict][data-state=inserted]', state: 'visible' } },
  { moveTo: '[data-part=offset-page-2]' },
  { wait: 300 },
  { click: true },
  { wait: 600 },
  // Row 4 of the shifted feed is the row the reader finished page one on.
  { assert: { selector: '[data-part=lane][data-repeats="1"]', state: 'visible' } },
  { assert: { selector: '[data-part=repeat-0]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=offset][data-state=paged]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-cursor]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=pager][data-mode=cursor]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=cursor][data-state=start]', state: 'visible' } },
  { wait: 1000 },
]);
