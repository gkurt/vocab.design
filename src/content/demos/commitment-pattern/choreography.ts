import { steps } from '#src/stage/choreography.ts';

// Each segment is reached absolutely (SPEC §8): the committed read at mount, then the skim,
// then the committed read again, so the pass ends on the mount state. The traces are drawn
// at rest, so there is nothing else to press.
export default steps([
  { wait: 700 },
  { assert: { selector: '[data-part=trace][data-mode=committed]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-skim]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=trace][data-mode=skim]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=skim]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-committed]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=trace][data-mode=committed]', state: 'visible' } },
  { wait: 1000 },
]);
