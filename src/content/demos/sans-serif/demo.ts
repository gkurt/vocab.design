import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/*
 * Same two stacks as the serif specimen, from the other side. The kit is sans-only
 * (SPEC §5), but this demo still declares both faces inline rather than borrowing
 * the kit's: the term is a typeface, so the comparison has to be stated in the
 * specimen and not inherited from whatever the stage happens to be set in.
 */
const SANS = "Helvetica, 'Helvetica Neue', Arial, 'Liberation Sans', sans-serif";
const SERIF = "Georgia, 'Times New Roman', 'Liberation Serif', 'DejaVu Serif', serif";
const WORD = 'Handgloves';

type Mode = 'serif' | 'sans';

const FACE: Record<Mode, string> = { sans: SANS, serif: SERIF };

const VERDICT: Record<Mode, string> = {
  sans: 'The stems end where they end: no bracket, no flare, no foot. The weight, the width and the skeleton are separate decisions.',
  serif: 'The same letter in a serif face: short finishing strokes close the stem, the foot and the end of the leg.',
};

/**
 * Sans-serif specimen: the mirror of the serif one. It used to draw the serif letter
 * beside the sans one; now one letter and its specimen word, and a strip switch between
 * the sans face (the term, and the mount state) and the serif it is defined against.
 *
 * The subject is the letterform: the term names a face by what its stems do at the ends,
 * and the glyph is the narrowest element that shows it. Both lines sit in fixed boxes, so
 * the change of face moves nothing around them (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="sans"
                    data-axis="Sans-serif" data-term="sans">
        <button class="sp-segment" type="button" data-part="mode-serif" value="serif">Without</button>
        <button class="sp-segment" type="button" data-part="mode-sans" value="sans">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 300px">
        <div class="sp-stack" style="gap: 4px; align-items: center">
          <span data-part="glyph" data-subject data-mode="sans" data-pose="[data-mode=sans]"
                style="font-family: ${SANS}; font-size: 104px; line-height: 1.1">R</span>
          <span data-part="word" style="font-family: ${SANS}; font-size: 21px; line-height: 1.3">${WORD}</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="sans"
         style="margin: 0">${VERDICT.sans}</p>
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
