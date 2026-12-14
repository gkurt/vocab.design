import { steps } from '#src/stage/choreography.ts';

// A pass runs once at mount and again on every switch: six iterations at 260 ms plus the lead
// and the settle. Every wait after a pass starts outlasts it, so no bar is dropped back to
// zero mid-climb (SPEC §8). The pass ends settled on the interleaved loop, the mount state.
export default steps([
  { wait: 2200 },
  { assert: { selector: '[data-part=scene][data-state=settled]', state: 'visible' } },
  { assert: { selector: '[data-part=group][data-mode=thrash][data-count="6"]', state: 'visible' } },
  // Run names a pass rather than toggling one, so a resumed script lands where it said.
  { moveTo: '[data-part=run]' },
  { click: true },
  { assert: { selector: '[data-part=scene][data-state=running]', state: 'visible' } },
  { wait: 900 },
  // Still climbing, one layout per iteration.
  { assert: { selector: '[data-part=scene][data-state=running]', state: 'visible' } },
  { wait: 1100 },
  { assert: { selector: '[data-part=scene][data-state=settled]', state: 'visible' } },
  { assert: { selector: '[data-part=count][data-count="6"]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-batched]' },
  { click: true },
  // The batched pass has spent its single layout by 450 ms and holds that count.
  { wait: 700 },
  { assert: { selector: '[data-part=count][data-count="1"]', state: 'visible' } },
  { wait: 1500 },
  { assert: { selector: '[data-part=scene][data-state=settled]', state: 'visible' } },
  { assert: { selector: '[data-part=group][data-mode=batched][data-count="1"]', state: 'visible' } },
  { wait: 600 },

  { moveTo: '[data-part=mode-thrash]' },
  { click: true },
  { wait: 2200 },
  { assert: { selector: '[data-part=scene][data-state=settled]', state: 'visible' } },
  { assert: { selector: '[data-part=group][data-mode=thrash][data-count="6"]', state: 'visible' } },
  { wait: 600 },
]);
