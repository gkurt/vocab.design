import { steps } from '#src/stage/choreography.ts';

// The feed starts reading Message 4. Two items arrive above the view: anchored, it is still
// on Message 4; switched to loose (which starts the thread over), the same load pushes it
// down to Message 2. The pass ends back on the anchored feed at rest, the mount state.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=feed][data-mode=anchored][data-top="m4"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=anchored]', state: 'visible' } },
  { moveTo: '[data-part=load]' },
  { wait: 400 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=feed][data-top="m4"]', state: 'visible' } },
  { wait: 1200 },
  // The items really did arrive: scrolling back to the top reaches them, which is the
  // proof that nothing was withheld to keep the view still.
  { moveTo: '[data-part=feed]' },
  { wait: 400 },
  { scroll: { y: -180 } },
  { wait: 500 },
  { assert: { selector: '[data-part=feed][data-top="o1"]', state: 'visible' } },
  { wait: 1000 },

  { moveTo: '[data-part=mode-loose]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=feed][data-mode=loose][data-top="m4"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=loose]', state: 'visible' } },
  { moveTo: '[data-part=load]' },
  { wait: 400 },
  { click: true },
  { wait: 600 },
  { assert: { selector: '[data-part=feed][data-top="m2"]', state: 'visible' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-anchored]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=feed][data-mode=anchored][data-top="m4"]', state: 'visible' } },
  { wait: 900 },
]);
