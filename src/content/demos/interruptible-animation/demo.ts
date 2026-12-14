import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/** Long enough that a reader, or a script, can genuinely catch the sheet in flight. */
const MOVE_MS = 1500;
/** The rail's width, less its padding and the sheet's own width. */
const TRAVEL = 192;
const STOPS = { left: 0, right: TRAVEL };

type Stop = keyof typeof STOPS;

type Mode = 'interruptible' | 'locked';

const VERDICT: Record<Mode, string> = {
  interruptible: 'A second press mid-move turns the sheet from wherever it has reached.',
  locked: 'Locked out: a second press mid-move waits until the first move has finished, and only then plays.',
};

/**
 * Interruptible animation specimen: one destination pair, one sheet, and a second press that
 * arrives while the first move is still running. It used to run two sheets side by side; now
 * the exhibit's switch, drawn by the stage in the strip, picks how the one sheet answers
 * (SPEC §5.1). Interruptible, it takes the new destination immediately and travels on from
 * wherever it had reached. Locked, it finishes the move it was given and only then plays the
 * press it stored.
 *
 * The subject is the sheet, and it is only the term when interruptible, so identify refuses
 * to pose the locked state and resets to the mount state.
 *
 * The redirect is a plain CSS transition and deliberately so: writing a new value while one
 * is running starts a fresh transition from the currently computed value, which is
 * interruption already handled. `motion.css` flattens it under reduced motion, and the lock
 * is asked the same question so it does not outlive a move that takes no time (SPEC §7).
 * Both controls name an absolute destination, so a resumed pass lands where it said
 * (SPEC §8). The sheet travels with `translate` inside a rail that holds its own size
 * (SPEC §5). The lock's timer is the stage's, so a pose stops its queue where it stands.
 * Switching mode drops whatever the lock was holding.
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="interruptible"
                    data-axis="Interruptible animation" data-term="interruptible">
        <button class="sp-segment" type="button" data-part="mode-locked" value="locked">Without</button>
        <button class="sp-segment" type="button" data-part="mode-interruptible" value="interruptible">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 312px">
        <div class="sp-row sp-context" style="gap: 8px">
          <span class="sp-label sp-grow">Send the sheet</span>
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="to-left">Left</button>
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="to-right">Right</button>
        </div>

        <div style="position: relative; height: 34px; margin-top: 14px; padding: 4px; border-radius: 8px; background: var(--sp-sunken)">
          <span data-part="sheet" data-subject data-at="left" data-mode="interruptible" data-pose="[data-mode=interruptible]"
                style="position: absolute; top: 4px; left: 4px; display: flex; align-items: center; justify-content: center;
                       width: 64px; height: 26px; border-radius: 6px; background: var(--sp-accent); color: var(--sp-accent-ink);
                       font-size: 12px; font-weight: 500; translate: 0 0; transition: translate ${MOVE_MS}ms var(--sp-ease)"
          >Sheet</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="interruptible"
         style="max-width: 312px; margin: 0">${VERDICT.interruptible}</p>
    </div>
  `;

  const sheet = part(root, 'sheet');
  const verdict = part(root, 'verdict');
  let holding: number | undefined;
  let waiting: Stop | undefined;

  const settle = () => (prefersReducedMotion(root) ? 20 : MOVE_MS + 40);

  const place = (stop: Stop) => {
    sheet.style.translate = `${STOPS[stop]}px 0`;
    sheet.dataset.at = stop;
  };

  const release = () => {
    if (holding !== undefined) clock.clearTimeout(holding);
    holding = undefined;
    waiting = undefined;
    sheet.removeAttribute('data-pending');
  };

  /** The lockout: the move that is running owns the sheet until it is over. */
  const enqueue = (stop: Stop) => {
    if (holding !== undefined) {
      waiting = stop;
      sheet.dataset.pending = stop;
      return;
    }
    place(stop);
    holding = clock.setTimeout(() => {
      const next = waiting;
      release();
      if (next) enqueue(next);
    }, settle());
  };

  const send = (stop: Stop) => {
    if (sheet.dataset.mode === 'locked') enqueue(stop);
    else place(stop);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    release();
    sheet.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  part(root, 'to-left').addEventListener('click', () => send('left'));
  part(root, 'to-right').addEventListener('click', () => send('right'));
}
