import { steps } from '#src/stage/choreography.ts';

// Each segment reaches its own absolute state (SPEC §8). Hovering lights the signified
// controls through the stage's mirrored `data-hovered`; the bare ones answer with nothing.
// The pass ends on the signified row, the mount state.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=controls][data-mode=signified]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=signified]', state: 'visible' } },
  { moveTo: '[data-part=action-button]' },
  { wait: 800 },
  { moveTo: '[data-part=action-link]' },
  { wait: 800 },
  { moveTo: '[data-part=action-grip]' },
  { wait: 900 },

  { moveTo: '[data-part=mode-bare]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=controls][data-mode=bare]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=bare]', state: 'visible' } },
  { moveTo: '[data-part=action-button]' },
  { wait: 800 },
  { moveTo: '[data-part=action-grip]' },
  { wait: 900 },

  { moveTo: '[data-part=mode-signified]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=controls][data-mode=signified]', state: 'visible' } },
  { wait: 900 },
]);
