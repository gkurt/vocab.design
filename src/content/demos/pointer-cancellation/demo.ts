import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'press' | 'release';

type Entry = { key: string; text: string };

const START: Entry = { key: 'none', text: 'Nothing has been pressed yet.' };

const VERDICT: Record<Mode, string> = {
  press: 'Acts on press: the draft is gone the moment the button goes down, before the pointer can slide away.',
  release: 'Acts on release: the draft goes only when the pointer lets go on the button, so sliding off cancels.',
};

/**
 * Pointer cancellation specimen: one Delete button and a log strip recording what each
 * gesture actually did, and a switch between wiring the button to `pointerup` and wiring it
 * to `pointerdown`. It used to draw two identical looking buttons side by side; now the
 * exhibit's switch, drawn by the stage in the strip, picks what the one button listens to
 * (SPEC §5.1). On release, letting go on the button deletes the draft and sliding off before
 * release does nothing; on press, it has acted by the time the pointer moves.
 *
 * The subject is the button, the narrowest element the term names, and it is only the term
 * when acting on release, so identify refuses to pose the press state and resets to the
 * mount state. Switching resets the draft and the log.
 *
 * The button answers pointer events rather than `click`, which is the whole subject matter,
 * and synthesizes nothing: the release is judged by asking whether the pointer let go inside
 * the button's own box, because a drag's `pointerup` is dispatched on the element the press
 * started from (SPEC §8). The log holds two lines whether or not it has two entries, so
 * nothing moves as it fills (SPEC §5). No timer is needed.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="release"
                    data-axis="Pointer cancellation" data-term="release">
        <button class="sp-segment" type="button" data-part="mode-press" value="press">Without</button>
        <button class="sp-segment" type="button" data-part="mode-release" value="release">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 452px; padding: 10px 14px">
        <div class="sp-row sp-row--between sp-context" style="gap: 10px; height: 20px">
          <span class="sp-grow"></span>
          <button class="sp-button sp-button--quiet sp-button--sm" type="button" data-part="reset"
                  style="font-size: 11px; padding: 2px 8px; color: var(--sp-muted)">Reset</button>
        </div>

        <div class="sp-surface" data-part="panel"
             style="width: 200px; margin: 8px auto 0; padding: 8px 10px; display: flex; flex-direction: column; gap: 6px">
          <button class="sp-button sp-button--sm" type="button" data-part="btn" data-subject data-mode="release"
                  data-pose="[data-mode=release]" style="justify-content: center; font-size: 11.5px">Delete draft</button>
          <span class="sp-text sp-context" data-part="state" data-state="idle" style="font-size: 10.5px">Draft intact</span>
        </div>

        <div class="sp-surface sp-context" data-part="away" aria-hidden="true"
             style="margin-top: 8px; height: 30px; border-style: dashed; background: var(--sp-sunken)"></div>

        <div class="sp-surface sp-context" data-part="log" data-last="none"
             style="margin-top: 8px; height: 44px; padding: 6px 10px; display: flex; flex-direction: column;
                    justify-content: center; gap: 3px; background: var(--sp-sunken)">
          <span class="sp-text" data-part="log-1" style="min-height: 14px; font-size: 10.5px">${START.text}</span>
          <span class="sp-text sp-text--ink" data-part="log-2" style="min-height: 14px; font-size: 10.5px"></span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="release"
         style="max-width: 452px; margin: 0">${VERDICT.release}</p>
    </div>
  `;

  const btn = part(root, 'btn');
  const state = part(root, 'state');
  const log = part(root, 'log');
  const line1 = part(root, 'log-1');
  const line2 = part(root, 'log-2');
  const verdict = part(root, 'verdict');
  let entries: Entry[] = [START];
  let held = false;

  const onRelease = () => btn.dataset.mode === 'release';

  const paintLog = () => {
    const shown = entries.slice(-2);
    line1.textContent = shown.length > 1 ? (shown[0]?.text ?? '') : '';
    line2.textContent = shown.length > 1 ? (shown[1]?.text ?? '') : (shown[0]?.text ?? '');
    log.dataset.last = entries[entries.length - 1]?.key ?? 'none';
  };

  const record = (key: string, text: string) => {
    entries = [...entries, { key, text }];
    paintLog();
  };

  const setState = (fired: boolean) => {
    state.dataset.state = fired ? 'fired' : 'idle';
    state.textContent = fired ? 'Draft deleted' : 'Draft intact';
  };

  const inside = (event: PointerEvent) => {
    const box = btn.getBoundingClientRect();
    return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  };

  const reset = () => {
    held = false;
    entries = [START];
    setState(false);
    paintLog();
  };

  paintLog();

  btn.addEventListener('pointerdown', () => {
    if (onRelease()) {
      held = true;
      return;
    }
    setState(true);
    record('down-fired', 'Deleted the draft the moment it was pressed.');
  });

  btn.addEventListener('pointerup', (event) => {
    if (!onRelease()) {
      if (!inside(event)) record('down-late', 'Let go somewhere else, after the draft was already gone.');
      return;
    }
    if (!held) return;
    held = false;
    if (inside(event)) {
      setState(true);
      record('up-fired', 'Let go on the button, so it deleted the draft.');
      return;
    }
    record('up-cancelled', 'Let go off the button, so nothing happened.');
  });

  // A real pointer that leaves the button before letting go sends its release to whatever it is
  // over instead, so the cancellation is recorded here as well as on the button itself.
  root.addEventListener('pointerup', () => {
    if (!held) return;
    held = false;
    record('up-cancelled', 'Let go off the button, so nothing happened.');
  });

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    btn.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    reset();
  });

  part(root, 'reset').addEventListener('click', reset);
}
