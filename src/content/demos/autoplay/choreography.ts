import { steps } from '#src/stage/choreography.ts';

// The muted clip is already running when the specimen mounts, which is the term. Asked
// with sound, the request is refused, and one real click is the activation that lifts the
// refusal: the glyph only ever starts playback, and each segment is reached absolutely, so
// a resumed pass lands the same way (SPEC §8). The pass ends back on the muted autoplay.
export default steps([
  { wait: 600 },
  { assert: { selector: '[data-part=picture][data-mode=autoplay][data-state=playing]', state: 'visible' } },
  { assert: { selector: '[data-part=overlay]', state: 'hidden' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-refused]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=picture][data-mode=refused][data-state=blocked]', state: 'visible' } },
  { assert: { selector: '[data-part=verdict][data-mode=refused]', state: 'visible' } },
  { assert: { selector: '[data-part=overlay]', state: 'visible' } },
  { wait: 900 },
  { moveTo: '[data-part=play]' },
  { wait: 400 },
  { click: true },
  { wait: 500 },
  { assert: { selector: '[data-part=picture][data-state=playing]', state: 'visible' } },
  { assert: { selector: '[data-part=overlay]', state: 'hidden' } },
  { wait: 1200 },

  { moveTo: '[data-part=mode-autoplay]' },
  { click: true },
  { wait: 700 },
  { assert: { selector: '[data-part=picture][data-mode=autoplay][data-state=playing]', state: 'visible' } },
  { wait: 1000 },
]);
