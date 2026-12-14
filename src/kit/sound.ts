/**
 * The one AudioContext a specimen plays through, and whether sound is on (SPEC §6).
 *
 * A browser starts audio only from a real press, so the ghost cursor's clicks can never
 * open a context by themselves. Two real presses can: the stage's sound toggle, and the
 * reader's own press on a control that makes a sound. Both turn sound ON, creating and
 * resuming the context while the gesture is still live, and from then on the
 * demonstration's scripted presses play through it too. One state, so the toggle can
 * always say truthfully whether the reader is hearing the demo: a reader who pressed
 * "Message sent" has asked for sound, and the button says "Sound on" from that moment.
 *
 * Off is the default and the stage turns it off again when it leaves the document, so a
 * reader browsing past is never played at, and a listing card (which draws no toggle)
 * never inherits the choice from a term page.
 *
 * Module state is per realm, so a `demo: iframe` specimen would hold its own copy. Both
 * specimens that make sound are inline.
 */
let context: AudioContext | undefined;
let enabled = false;
const listeners = new Set<(on: boolean) => void>();

/** The shared context, created and resumed on first use. Call it from the press that plays. */
export function audioContext(): AudioContext {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** Must be called from inside a trusted press for the browser to let the context start. */
export function enableSound(on: boolean): void {
  if (on) audioContext();
  if (on === enabled) return;
  enabled = on;
  for (const listener of listeners) listener(on);
}

/** Whether a press should make its sound. The reader's own press turns sound on first. */
export function shouldSound(event: Event): boolean {
  if (event.isTrusted) enableSound(true);
  return enabled;
}

export function soundEnabled(): boolean {
  return enabled;
}

/** Hear every change to the sound state; returns the unsubscribe. */
export function onSoundChange(listener: (on: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
