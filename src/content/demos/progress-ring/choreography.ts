import { steps } from '#src/stage/choreography.ts';

/**
 * Each control names a value or a mode outright, so a pass picked up anywhere lands the
 * same place (SPEC §8). Every claim is made well clear of the arc's 420 ms redraw. The pass
 * ends on the determinate ring at 25%, the mount state.
 */
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=ring][data-mode=determinate][data-value="25"]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=determinate]', state: 'visible' } },
  { wait: 700 },
  { moveTo: '[data-part=set-60]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=ring][data-value="60"]', state: 'visible' } },
  { assert: { selector: '[data-part=set-60][data-selected]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=set-100]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=ring][data-value="100"]', state: 'visible' } },
  { assert: { selector: '[data-part=readout]', state: 'visible' } },
  { wait: 1000 },

  { moveTo: '[data-part=mode-indeterminate]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=ring][data-mode=indeterminate]', state: 'visible' } },
  { assert: { selector: '[data-part=indeterminate]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=indeterminate]', state: 'visible' } },
  { wait: 1600 },

  { moveTo: '[data-part=mode-determinate]' },
  { click: true },
  { wait: 700 },
  { moveTo: '[data-part=set-25]' },
  { click: true },
  { wait: 800 },
  { assert: { selector: '[data-part=ring][data-mode=determinate][data-value="25"]', state: 'visible' } },
  { wait: 900 },
]);
