import { icon } from '#src/kit/icons.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'decorated' | 'minimal';

const VERDICT: Record<Mode, string> = {
  decorated:
    'The same offer with a gradient band, an avatar, a badge, an icon, a rule, two buttons, placeholder lines and a shadow, all asking at once.',
  minimal: 'One typeface, one accent and the space around them carry the whole hierarchy. Nothing on the card is there to decorate it.',
};

/**
 * Minimalism specimen: one feature card, and a switch between the reduced card and the
 * decorated one minimalism refuses. It used to draw both cards side by side, which left the
 * counter-example on stage at equal weight and asked the reader which half was the term
 * (SPEC §5.1). The switch is the exhibit's, so the stage draws it in the strip.
 *
 * The two treatments differ in what exists, not just in paint, so each is its own layer
 * inside one fixed box and the switch shows one of them. The box reserves the decorated
 * card's 1px border in the minimal state too, so flipping moves nothing (SPEC §5). Both
 * sell the same thing in the same words: the count of elements is the only difference.
 *
 * The subject is the card, and it is only the term when minimal, so identify refuses to
 * pose the decorated state and resets to the mount state.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="minimal"
                    data-axis="Minimalism" data-term="minimal">
        <button class="sp-segment" type="button" data-part="mode-decorated" value="decorated">Without</button>
        <button class="sp-segment" type="button" data-part="mode-minimal" value="minimal">With</button>
      </sp-segmented>

      <div data-part="card" data-subject data-mode="minimal" data-pose="[data-mode=minimal]"
           style="position: relative; width: 200px; height: 236px; box-sizing: border-box; background: var(--sp-surface);
                  border: 1px solid transparent; overflow: hidden">
        <div data-part="minimal" style="padding: 22px">
          <div class="sp-label" data-part="eyebrow"
               style="color: var(--sp-accent); letter-spacing: 0.1em; text-transform: uppercase">Focus</div>
          <div style="margin-top: 16px; font-size: 18px; font-weight: 500; line-height: 1.25; letter-spacing: -0.01em">
            The week's best long reads, one email.
          </div>
          <p style="margin: 14px 0 0; font-size: 13px; line-height: 1.6; color: var(--sp-muted)">
            Sent on Sunday mornings.
          </p>
          <button data-part="start" type="button"
                  style="margin-top: 20px; padding: 0; border: 0; background: none; font: inherit; font-size: 13px; font-weight: 500; color: var(--sp-accent); cursor: pointer">
            Start reading
          </button>
          <div data-part="note" style="margin-top: 8px; font-size: 12px; line-height: 1.5; color: var(--sp-muted); visibility: hidden">
            Saved. One letter a week.
          </div>
        </div>

        <div data-part="decorated" hidden>
          <div class="sp-row sp-row--between"
               style="padding: 8px 10px; background-image: linear-gradient(120deg, var(--sp-accent-soft), var(--sp-sunken)); border-bottom: 1px solid var(--sp-line)">
            <span class="sp-avatar" style="width: 22px; height: 22px; font-size: 10px">FS</span>
            <span class="sp-chip" style="padding: 2px 8px; font-size: 10px">NEW</span>
          </div>
          <div style="padding: 10px 12px 12px">
            <div class="sp-row" style="gap: 6px">
              ${icon('star', 'sp-icon--filled')}
              <span style="font-size: 15px; font-weight: 700">Focus Suite</span>
            </div>
            <div class="sp-divider" style="margin: 8px 0"></div>
            <p style="margin: 0; font-size: 12px; line-height: 1.5; color: var(--sp-muted)">
              The week's best long reads, sent every Sunday morning, with editors' picks.
            </p>
            <div class="sp-row" style="margin-top: 10px; gap: 6px">
              <button class="sp-button sp-button--sm" type="button" style="font-size: 12px">Start</button>
              <button class="sp-button sp-button--sm sp-button--ghost" type="button" style="font-size: 12px">Tour</button>
            </div>
            <div class="sp-row" style="margin-top: 12px; gap: 5px">
              <span class="sp-line" style="width: 30px"></span>
              <span class="sp-line" style="width: 44px"></span>
              <span class="sp-line" style="width: 20px"></span>
            </div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="minimal"
         style="margin: 0">${VERDICT.minimal}</p>
    </div>
  `;

  const card = part(root, 'card');
  const minimal = part(root, 'minimal');
  const decorated = part(root, 'decorated');
  const note = part(root, 'note');
  const verdict = part(root, 'verdict');

  const apply = (mode: Mode) => {
    const deco = mode === 'decorated';
    card.dataset.mode = mode;
    card.style.borderColor = deco ? 'var(--sp-line)' : 'transparent';
    card.style.borderRadius = deco ? '10px' : '';
    card.style.boxShadow = deco ? 'var(--sp-shadow)' : '';
    minimal.hidden = deco;
    decorated.hidden = !deco;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  };

  part(root, 'mode').addEventListener('change', (event) => {
    apply((event as CustomEvent<string>).detail as Mode);
  });

  part(root, 'start').addEventListener('click', () => {
    // Absolute, so a fast-forwarded or resumed pass lands on the same state.
    note.style.visibility = 'visible';
    note.setAttribute('data-done', '');
  });
}
