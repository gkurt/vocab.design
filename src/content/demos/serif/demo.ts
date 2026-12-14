import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/*
 * The two faces this specimen is built out of. The kit is sans-only on purpose
 * (SPEC §5), so a demo whose term *is* a typeface has to declare a stack of its
 * own: a serif specimen set in the kit's face would be demonstrating nothing.
 * Named families first, generic last, so the pair still contrasts on a machine
 * that has neither.
 */
const SERIF = "Georgia, 'Times New Roman', 'Liberation Serif', 'DejaVu Serif', serif";
const SANS = "Helvetica, 'Helvetica Neue', Arial, 'Liberation Sans', sans-serif";
const WORD = 'Handgloves';

type Mode = 'sans' | 'serif';

const FACE: Record<Mode, string> = { serif: SERIF, sans: SANS };

const VERDICT: Record<Mode, string> = {
  serif: 'The short strokes closing the top of the stem, the foot and the end of the leg are the serifs.',
  sans: 'The same letter in a sans-serif face: the strokes simply stop.',
};

/**
 * Serif specimen: one letter blown up, which is the only size at which a finishing stroke
 * is visible at all, and the traditional specimen word under it. It used to draw the sans
 * letter beside it; now a strip switch moves the one letter between the serif face (the
 * term, and the mount state) and its sans counterpart.
 *
 * The subject is the letterform. A serif is a stroke ending and there is no element for a
 * stroke, so the glyph that carries them is the narrowest thing the stage can ring. Both
 * lines sit in fixed boxes, so the change of face moves nothing around them (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="serif"
                    data-axis="Serif" data-term="serif">
        <button class="sp-segment" type="button" data-part="mode-sans" value="sans">Without</button>
        <button class="sp-segment" type="button" data-part="mode-serif" value="serif">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 300px">
        <div class="sp-stack" style="gap: 4px; align-items: center">
          <span data-part="glyph" data-subject data-mode="serif" data-pose="[data-mode=serif]"
                style="font-family: ${SERIF}; font-size: 104px; line-height: 1.1">R</span>
          <span data-part="word" style="font-family: ${SERIF}; font-size: 21px; line-height: 1.3">${WORD}</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="serif"
         style="margin: 0">${VERDICT.serif}</p>
    </div>
  `;

  const glyph = part(root, 'glyph');
  const word = part(root, 'word');
  const verdict = part(root, 'verdict');

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    glyph.dataset.mode = mode;
    glyph.style.fontFamily = FACE[mode];
    word.style.fontFamily = FACE[mode];
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
