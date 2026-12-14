import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'maximal' | 'plain';

const VERDICT: Record<Mode, string> = {
  maximal:
    'Pattern, three clashing hues, shadows in colours that are not shadows, a tilted sticker and two faces, with the copy kept on a plain patch so it still reads.',
  plain: 'The same offer said once, at one volume, in one face and one accent.',
};

/**
 * Maximalism specimen: one offer card, and a switch between the maximal card and the plain
 * one maximalism refuses. It used to draw both cards side by side; now the two treatments are
 * layers in one fixed box and the exhibit's switch, drawn by the stage in the strip, shows
 * one (SPEC §5.1). The mirror image of the minimalism specimen. Both layers sell the same
 * offer in the same words, which is what makes them comparable at all.
 *
 * The paint is inline because it is the term: none of it can come from a kit that has one
 * accent on purpose (SPEC §5), and a maximal card built from --sp-accent would be
 * demonstrating nothing. The box is the maximal card's size in both states, so flipping moves
 * nothing (SPEC §5).
 *
 * The subject is the card, and it is only the term when maximal, so identify refuses to pose
 * the plain state and resets to the mount state. Switching takes the piled-on band back off,
 * so a pass ends on the mount state.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="maximal"
                    data-axis="Maximalism" data-term="maximal">
        <button class="sp-segment" type="button" data-part="mode-plain" value="plain">Without</button>
        <button class="sp-segment" type="button" data-part="mode-maximal" value="maximal">With</button>
      </sp-segmented>

      <div data-part="card" data-subject data-mode="maximal" data-pose="[data-mode=maximal]"
           style="position: relative; width: 242px; height: 272px; margin: 0 15px 15px 0">
          <div data-part="maximal"
               style="position: absolute; inset: 0; box-sizing: border-box; padding: 14px; border: 3px solid #1b1033; border-radius: 18px; color: #1b1033; overflow: hidden; background-color: #ffd93d; background-image: repeating-linear-gradient(45deg, rgb(27 16 51 / 0.13) 0 6px, transparent 6px 15px), radial-gradient(circle at 84% 8%, #ff4fa3 0 30%, transparent 31%); box-shadow: 8px 8px 0 0 #6d28d9, 15px 15px 0 0 #22d3ee">
            <span data-part="sticker"
                  style="position: absolute; right: -4px; top: 18px; rotate: 13deg; padding: 3px 11px; border: 2px solid #1b1033; border-radius: 4px; background: #39ff88; font-size: 11px; font-weight: 800; letter-spacing: 0.1em">HOT</span>
            <div style="font-size: 26px; font-weight: 900; line-height: 0.95; letter-spacing: -0.03em; text-transform: uppercase; text-shadow: 3px 3px 0 #ff4fa3">
              More is<br>more
            </div>
            <div style="margin-top: 6px; font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-size: 14px">
              and then some.
            </div>
            <p data-part="copy"
               style="margin: 8px 0 0; padding: 6px 8px; border: 2px solid #1b1033; border-radius: 6px; background: #fffdf3; font-size: 12px; line-height: 1.4">
              Two nights, three courses, and the late ferry home. Book by Friday.
            </p>
            <button data-part="pile" type="button"
                    style="margin-top: 10px; padding: 7px 14px; border: 2px solid #1b1033; border-radius: 999px; background: #22d3ee; color: #1b1033; font: inherit; font-size: 13px; font-weight: 800; letter-spacing: 0.04em; cursor: pointer; box-shadow: 3px 3px 0 0 #1b1033">
              PILE IT ON
            </button>
            <div data-part="extra"
                 style="height: 24px; margin-top: 8px; display: flex; align-items: center; gap: 6px; opacity: 0; transition: opacity 0.25s var(--sp-ease)">
              <span style="padding: 2px 8px; border: 2px solid #1b1033; border-radius: 4px; background: #ff4fa3; font-size: 10px; font-weight: 800">FREE</span>
              <span style="padding: 2px 8px; border: 2px solid #1b1033; border-radius: 4px; background: #a78bfa; font-size: 10px; font-weight: 800">TODAY</span>
              <span style="padding: 2px 8px; border: 2px solid #1b1033; border-radius: 4px; background: #fb923c; font-size: 10px; font-weight: 800">ONLY</span>
            </div>
          </div>

          <div class="sp-window" data-part="plain" hidden
               style="position: absolute; inset: 0; box-sizing: border-box; padding: 20px">
            <div style="font-size: 16px; font-weight: 600">More is more</div>
            <p class="sp-text" style="margin: 8px 0 0">Two nights, three courses, late ferry home. Book by Friday.</p>
            <button class="sp-button sp-button--sm" type="button" style="margin-top: 14px">Pile it on</button>
          </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="maximal"
         style="max-width: 420px; margin: 0">${VERDICT.maximal}</p>
    </div>
  `;

  const card = part(root, 'card');
  const maximal = part(root, 'maximal');
  const plain = part(root, 'plain');
  const pile = part(root, 'pile');
  const extra = part(root, 'extra');
  const verdict = part(root, 'verdict');

  // Absolute: the reserved band is revealed, never toggled, so a fast-forwarded or
  // resumed pass cannot land on the opposite of the term (SPEC §8).
  pile.addEventListener('click', () => {
    extra.style.opacity = '1';
  });

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    card.dataset.mode = mode;
    maximal.hidden = mode !== 'maximal';
    plain.hidden = mode === 'maximal';
    extra.style.opacity = '0';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
