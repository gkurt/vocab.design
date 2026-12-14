import { steps } from '#src/stage/choreography.ts';

/**
 * A printed poster answers no pointer, so the script only turns the switch: the angle, then
 * the same parts set square, then the angle again, each segment reached absolutely (SPEC §8),
 * so the pass ends on the mount state. The opening wait lets the mount fade finish.
 */
export default steps([
  { wait: 450 },
  { assert: { selector: '[data-part=composition][data-mode=angled]', state: 'visible' } },
  { assert: { selector: '[data-part=band]', state: 'visible' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-square]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=composition][data-mode=square]', state: 'visible' } },
  { assert: { selector: '[data-part=square-band]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=square]', state: 'visible' } },
  { wait: 1400 },

  { moveTo: '[data-part=mode-angled]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=composition][data-mode=angled]', state: 'visible' } },
  { assert: { selector: '[data-part=headline]', state: 'visible' } },
  { wait: 1000 },
]);
