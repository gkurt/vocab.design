import { steps } from '#src/stage/choreography.ts';

// Switching mode clears the ruler, so the pass ends on the old rule with no tap yet, which
// is the mount state.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=button][data-mode=delayed]', state: 'visible' } },
  { assert: { selector: '[data-part=button][data-fired]', state: 'hidden' } },
  // The old rule: the tap lands, the window runs, and only then is a click dispatched.
  { moveTo: '[data-part=button]' },
  { wait: 400 },
  { click: true },
  { wait: 900 },
  { assert: { selector: '[data-part=button][data-fired][data-delay="300"]', state: 'visible' } },
  { wait: 1100 },

  // The same tap on a page that has given up double tap to zoom.
  { moveTo: '[data-part=mode-instant]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=button][data-mode=instant]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=instant]', state: 'visible' } },
  { moveTo: '[data-part=button]' },
  { wait: 400 },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=button][data-fired][data-delay="0"]', state: 'visible' } },
  { wait: 1000 },

  { moveTo: '[data-part=mode-delayed]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=button][data-mode=delayed]', state: 'visible' } },
  { assert: { selector: '[data-part=button][data-fired]', state: 'hidden' } },
  { wait: 800 },
]);
