import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const LEAD = 'The findings were filed with ';
const ACRONYM = 'NASA';
const TAIL = ' at 9 AM and the archive went public the same week.';

type Mode = 'caps' | 'small';

const VERDICT: Record<Mode, string> = {
  small:
    'The acronym in small capitals, at the height of the lowercase around it. This face has no small-cap glyphs, so these are its capitals scaled down.',
  caps: 'The same acronym in full capitals, standing taller than every letter around it and shouting in the middle of the sentence.',
};

/**
 * Small caps specimen: one sentence, and a strip switch between setting its acronym in small
 * capitals (the term, and the mount state) and in full capitals. It used to print the
 * sentence twice, one setting under the other.
 *
 * The subject is the run, not the paragraph, because the term names the letters rather than
 * the text they sit in. The kit typeface ships no small-cap glyphs, so the browser scales its
 * capitals instead, and the verdict says so rather than passing synthesis off as the feature.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="small"
                    data-axis="Small caps" data-term="small">
        <button class="sp-segment" type="button" data-part="mode-caps" value="caps">Without</button>
        <button class="sp-segment" type="button" data-part="mode-small" value="small">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 320px">
        <p class="sp-prose sp-text--ink" data-part="line" style="margin: 0; max-width: none">
          ${LEAD}<span data-part="run" data-subject data-mode="small" data-pose="[data-mode=small]"
                       style="font-variant-caps: all-small-caps">${ACRONYM}</span>${TAIL}
        </p>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="small"
         style="margin: 0">${VERDICT.small}</p>
    </div>
  `;

  const run = part(root, 'run');
  const verdict = part(root, 'verdict');

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    run.dataset.mode = mode;
    run.style.fontVariantCaps = mode === 'small' ? 'all-small-caps' : '';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
