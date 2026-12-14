import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

const EXIT_MS = 700;
/** Accelerating, and shorter than an arrival would be: leaving is getting out of the way. */
const EXIT = `opacity ${EXIT_MS}ms ease-in, transform ${EXIT_MS}ms ease-in`;
const GONE = 'scale(0.88)';

type Mode = 'abrupt' | 'exit';

const VERDICT: Record<Mode, string> = {
  abrupt: 'The card is taken out on the press, so it is simply gone between one frame and the next.',
  exit: 'The card shrinks and fades first, and only leaves the layout once the motion ends.',
};

/**
 * Exit specimen: one notification card, and a strip switch between a card that shrinks and
 * fades before it goes and one that is simply taken out on Dismiss. It used to draw both
 * cards side by side; now the switch changes how the one card answers the same instruction
 * (SPEC §5.1), and flipping it restores the card.
 *
 * The subject is the card, not the slot: the slot is scenery holding the room so nothing
 * else in the frame moves (SPEC §5), and the term names the motion the card itself plays,
 * so identify refuses to pose the abrupt state. The card stays in the tree while it leaves,
 * which is the whole difficulty of the term, and only then is it taken out of the layout.
 * The slot says where in that sequence it is, as `data-state`.
 *
 * Removal is timed on the stage's clock rather than on `transitionend`, because under
 * reduced motion there is no transition and the event would never fire, leaving an
 * invisible card in the layout (SPEC §5, `motion.css`). The same preference is asked
 * directly so the removal does not sit through a delay whose animation never played.
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="exit"
                    data-axis="Exit animation" data-term="exit">
        <button class="sp-segment" type="button" data-part="mode-abrupt" value="abrupt">Without</button>
        <button class="sp-segment" type="button" data-part="mode-exit" value="exit">With</button>
      </sp-segmented>

      <div class="sp-frame" style="width: 280px; height: 230px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Notifications</span>
          <span class="sp-label">Deploys</span>
        </div>
        <div class="sp-body sp-stack" style="gap: 12px">
          <div data-part="slot" data-state="present" style="position: relative; height: 88px">
            <article
              class="sp-surface sp-stack"
              data-part="card"
              data-subject
              data-mode="exit"
              data-pose="[data-mode=exit]"
              style="position: absolute; inset: 0; gap: 8px; padding: 11px; transition: ${EXIT}"
            >
              <span class="sp-row sp-row--between">
                <span class="sp-heading" style="font-size: 13px">Build 4182</span>
                <span class="sp-label">2m</span>
              </span>
              <span class="sp-line" style="width: 86%"></span>
              <span class="sp-line" style="width: 54%"></span>
            </article>
          </div>
          <div class="sp-row sp-context" style="gap: 6px">
            <button class="sp-button sp-button--sm" type="button" data-part="dismiss">Dismiss</button>
            <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="restore">Restore</button>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="exit"
         style="margin: 0">${VERDICT.exit}</p>
    </div>
  `;

  const card = part(root, 'card');
  const slot = part(root, 'slot');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'exit';
  let removing: number | undefined;

  const dismiss = () => {
    clock.clearTimeout(removing);

    if (mode === 'abrupt') {
      card.hidden = true;
      slot.dataset.state = 'gone';
      return;
    }

    card.hidden = false;
    card.style.transition = EXIT;
    card.style.opacity = '0';
    card.style.transform = GONE;
    slot.dataset.state = 'leaving';

    const held = prefersReducedMotion(root) ? 0 : EXIT_MS;
    removing = clock.setTimeout(() => {
      card.hidden = true;
      slot.dataset.state = 'gone';
    }, held);
  };

  const restore = () => {
    clock.clearTimeout(removing);
    // Coming back is not the term: no transition, so the specimen never quietly
    // demonstrates an entrance while claiming an exit.
    card.style.transition = 'none';
    card.hidden = false;
    card.style.opacity = '1';
    card.style.transform = 'none';
    slot.dataset.state = 'present';
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    restore();
    card.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  part(root, 'dismiss').addEventListener('click', dismiss);
  part(root, 'restore').addEventListener('click', restore);
}
