import { steps } from '#src/stage/choreography.ts';

// Switching mode clears the press, so the pass ends on the roomy target with nothing
// pressed, which is the mount state.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=target][data-mode=roomy]', state: 'visible' } },
  { assert: { selector: '[data-part=target][data-selected]', state: 'hidden' } },
  // The press lands well clear of the glyph and still inside the region, which is the
  // whole claim: the target is the padded box, not the drawing.
  { moveTo: '[data-part=press]' },
  { wait: 450 },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=target][data-selected]', state: 'visible' } },
  { assert: { selector: '[data-part=readout][data-hit=control]', state: 'visible' } },
  { wait: 900 },

  // The same offset from the same glyph has fallen off the end of a tight region.
  { moveTo: '[data-part=mode-tight]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=target][data-mode=tight]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=tight]', state: 'visible' } },
  { moveTo: '[data-part=press]' },
  { wait: 450 },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=target][data-selected]', state: 'hidden' } },
  { assert: { selector: '[data-part=readout][data-hit=miss]', state: 'visible' } },
  { wait: 1100 },

  { moveTo: '[data-part=mode-roomy]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=target][data-mode=roomy]', state: 'visible' } },
  { assert: { selector: '[data-part=target][data-selected]', state: 'hidden' } },
  { wait: 800 },
]);
