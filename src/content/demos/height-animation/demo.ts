import { icon } from '#src/kit/icons.ts';
import { localSize } from '#src/kit/measure.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const OPEN_MS = 420;

const BODY = `
  <span class="sp-text sp-text--ink" style="font-size: 12px">Ships in two days, tracked</span>
  <span class="sp-line" style="width: 82%"></span>
  <span class="sp-line" style="width: 64%"></span>`;

type Mode = 'auto' | 'measured';

const VERDICT: Record<Mode, string> = {
  auto: 'Opened to height: auto, which a transition has no number to divide, so the panel is full size on the next frame.',
  measured: 'Opened to a height measured once at mount, so the panel grows over the whole transition.',
};

/**
 * Height animation specimen: one disclosure and one panel, and a switch between the two
 * ways of opening it. It used to drive two panels side by side; now the exhibit's switch,
 * drawn by the stage in the strip, picks what the one panel opens to (SPEC §5.1). Measured,
 * it transitions to a height read once at mount, so it grows at the rate the curve asks for.
 * Auto, it is given `height: auto` and snaps, because `auto` is an instruction to work the
 * size out at layout time rather than a value a transition can divide a duration between.
 *
 * The subject is the panel, and it is only the term when measured, so identify refuses to
 * pose the auto state and resets to the mount state.
 *
 * The panel is mounted open and measured in that state, once, before a single style is
 * written. It is collapsed immediately afterwards, and the transition is attached only once
 * that collapse has been committed, so the first open animates rather than the mount. A
 * wrapper reserves the room the open state needs, so nothing below it moves (SPEC §5). The
 * move is a CSS transition, so `motion.css` flattens it under reduced motion and no timer is
 * needed. The trigger toggles, which SPEC §8 allows here: the flip is the term.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="measured"
                    data-axis="Height animation" data-term="measured">
        <button class="sp-segment" type="button" data-part="mode-auto" value="auto">Without</button>
        <button class="sp-segment" type="button" data-part="mode-measured" value="measured">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 312px">
        <button
          class="sp-button sp-button--ghost sp-row sp-context"
          type="button"
          data-part="trigger"
          aria-expanded="true"
          style="width: 100%; gap: 8px; justify-content: flex-start"
        >
          ${icon('chevronRight', 'sp-icon--chevron')}
          <span class="sp-grow" style="text-align: left">Shipping details</span>
        </button>

        <div style="height: 72px; margin-top: 12px">
          <div data-part="panel" data-subject data-state="expanded" data-mode="measured" data-pose="[data-mode=measured]"
               style="overflow: hidden; height: auto">
            <div class="sp-stack" style="gap: 6px; padding: 8px 10px; border-radius: 6px; background: var(--sp-accent-soft)">
              ${BODY}
            </div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="measured"
         style="max-width: 312px; margin: 0">${VERDICT.measured}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const trigger = part(root, 'trigger');
  const verdict = part(root, 'verdict');

  // Measured in the state it mounts in, once, before anything has been written.
  const target = Math.round(localSize(panel).height);

  const set = (open: boolean) => {
    panel.style.height = !open ? '0px' : panel.dataset.mode === 'measured' ? `${target}px` : 'auto';
    panel.dataset.state = open ? 'expanded' : 'collapsed';
    trigger.setAttribute('aria-expanded', String(open));
  };

  set(false);
  // The collapse above is committed before the box is given a transition, so the mount
  // itself does not animate and the first open starts from a height the browser has kept.
  void panel.offsetHeight;
  panel.style.transition = `height ${OPEN_MS}ms var(--sp-ease)`;

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    panel.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    set(panel.dataset.state === 'expanded');
  });

  trigger.addEventListener('click', () => set(panel.dataset.state !== 'expanded'));
}
