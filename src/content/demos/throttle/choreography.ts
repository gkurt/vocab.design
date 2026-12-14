import { steps } from '#src/stage/choreography.ts';

export default steps([
  { wait: 600 },
  // Nothing has been answered yet: a throttle absorbs input, it does not invent it.
  { assert: { selector: '[data-part=handler][data-mode=throttled][data-calls="0"]', state: 'visible' } },
  { assert: { selector: '[data-part=handler][data-live]', state: 'hidden' } },
  { moveTo: '[data-part=feed]' },
  { wait: 300 },
  { scroll: { y: 190 } },
  // The first event was answered at once, and the burst behind it was not: more events
  // arrived than answers went out, which is the term.
  { assert: { selector: '[data-part=handler][data-live]', state: 'visible' } },
  { assert: { selector: '[data-part=handler][data-capped]', state: 'visible' } },
  // Long enough after the scroll for the trailing sample to land, so the readout is
  // holding the position the scroll finished at.
  { wait: 700 },
  { scroll: { y: 150 } },
  { assert: { selector: '[data-part=handler][data-capped]', state: 'visible' } },
  { wait: 1200 },

  // Unthrottled, every event is an answer, so the count can never fall behind.
  { moveTo: '[data-part=mode-raw]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=handler][data-mode=raw][data-calls="0"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=raw]', state: 'visible' } },
  { moveTo: '[data-part=feed]' },
  { wait: 300 },
  { scroll: { y: -400 } },
  { wait: 600 },
  { assert: { selector: '[data-part=handler][data-mode=raw][data-live]', state: 'visible' } },
  { assert: { selector: '[data-part=handler][data-capped]', state: 'hidden' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-throttled]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=handler][data-mode=throttled][data-calls="0"]', state: 'visible' } },
  { wait: 800 },
]);
