/**
 * The one AudioContext a specimen plays through, and whether the reader has asked to hear
 * the demonstration (SPEC §6).
 *
 * A browser starts audio only from a real press, so the ghost cursor's clicks can never
 * open a context by themselves. That is why sound used to need the reader's own press on
 * the demo. The stage's sound toggle is a real press: `enableSound()` runs inside it and
 * creates and resumes the context while the gesture is still live, and from then on a
 * scripted press may play through it too.
 *
 * Off is the default and the stage turns it off again when it leaves the document, so a
 * reader browsing past is never played at, and a listing card (which draws no toggle)
 * never inherits the choice from a term page. A press the reader makes themselves always
 * sounds, on or off: that is asking for it.
 *
 * Module state is per realm, so a `demo: iframe` specimen would hold its own copy. Both
 * specimens that make sound are inline.
 */
let context: AudioContext | undefined;
let enabled = false;

/** The shared context, created and resumed on first use. Call it from the press that plays. */
export function audioContext(): AudioContext {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Whether a press should make its sound: always for the reader's own, else when sound is on. */
export function shouldSound(event: Event): boolean {
  return event.isTrusted || enabled;
}

export function soundEnabled(): boolean {
  return enabled;
}

/** Must be called from inside a trusted press for the browser to let the context start. */
export function enableSound(on: boolean): void {
  enabled = on;
  if (on) audioContext();
}
