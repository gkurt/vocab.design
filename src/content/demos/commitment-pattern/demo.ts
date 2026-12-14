import { localBox } from '#src/kit/measure.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const PANEL_W = 214;
const PANEL_H = 182;

const COMMITTED =
  'Take one tablet with water. Do not take more than one tablet in any six hour period, and tell your doctor if you already take blood thinners. Stop and call the clinic if the swelling returns.';
const SKIMMED =
  'Our platform empowers modern teams to unlock seamless collaboration, so you can deliver world class outcomes together at scale, wherever work happens. Built for the way teams work now.';

type Mode = 'skim' | 'committed';

const VERDICT: Record<Mode, string> = {
  skim: 'Marketing copy gets the ordinary read: a handful of stops, most of the words never looked at.',
  committed: 'Dosing instructions get a fixation on nearly every word, because a misread costs the reader.',
};

/** The seven words the skimming eye actually stopped on, by index into the blurb. */
const SKIMMED_FIXATIONS = [0, 1, 3, 8, 13, 18, 25];

const words = (text: string) =>
  text
    .split(' ')
    .map((word) => `<span data-word>${word}</span>`)
    .join(' ');

/**
 * Commitment pattern specimen: one reader on one page, with every fixation drawn as a dot on
 * the word it landed on, and a strip switch between the page the reader is committed to and
 * the blurb they skim. It used to draw both pages side by side; now the switch changes which
 * page the one panel shows (SPEC §5.1).
 *
 * The subject is the trace. The term names where fixations land rather than a component, so
 * the narrowest element it names is the figure tracing them (SPEC §5), and it is the term
 * only over the committed page, so identify refuses to pose the skim. The trace is drawn from
 * the rendered word boxes, so the dots sit on real words, and it takes no pointer events.
 *
 * Everything the window says is what an eye tracker's own report says: a page title and its
 * fixation count, stated from the same source the trace is drawn from so they cannot drift.
 * The panel is a fixed box, so swapping the page moves nothing around it (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="committed"
                    data-axis="Commitment pattern" data-term="committed">
        <button class="sp-segment" type="button" data-part="mode-skim" value="skim">Without</button>
        <button class="sp-segment" type="button" data-part="mode-committed" value="committed">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="width: 262px; height: 251px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow" style="font-size: 13px">Reading session 12</span>
          <span class="sp-label">fixations plotted</span>
        </div>
        <div class="sp-body" style="display: flex; flex-direction: column; align-items: center; gap: 9px; padding: 10px 12px">
          <div data-part="page" style="position: relative; flex: 0 0 auto; width: ${PANEL_W}px; height: ${PANEL_H}px; overflow: hidden; background: var(--sp-surface); border: 1px solid var(--sp-line); border-radius: var(--sp-radius)">
            <div class="sp-context" style="padding: 11px 12px">
              <span class="sp-heading" data-part="title" style="display: block; font-size: 12px"></span>
              <span class="sp-label" data-part="count" style="display: block; margin: 2px 0 7px"></span>
              <p data-part="text" style="margin: 0; font-size: 11px; line-height: 1.62"></p>
            </div>
            <div data-part="trace" data-subject data-mode="committed" data-pose="[data-mode=committed]"
                 style="position: absolute; pointer-events: none"></div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="committed"
         style="margin: 0">${VERDICT.committed}</p>
    </div>
  `;

  const page = part(root, 'page');
  const trace = part(root, 'trace');
  const verdict = part(root, 'verdict');

  const PAGES: Record<Mode, { title: string; text: string; fixations: number[] | 'all' }> = {
    committed: { title: 'Dose and interactions', text: COMMITTED, fixations: 'all' },
    skim: { title: 'Why teams choose us', text: SKIMMED, fixations: SKIMMED_FIXATIONS },
  };

  /**
   * The dots are measured rather than stated: a fixation lands on a word, and only the
   * rendered line breaks know where the words are. Word spans are static text boxes with
   * nothing transitioned, so the read right after writing them is of the state written.
   */
  const show = (mode: Mode) => {
    const { title, text, fixations } = PAGES[mode];
    const size = 9;
    part(root, 'title').textContent = title;
    part(root, 'text').innerHTML = words(text);
    const all = [...part(root, 'text').querySelectorAll<HTMLElement>('[data-word]')];
    const picked = fixations === 'all' ? all : all.filter((_, index) => fixations.includes(index));
    part(root, 'count').textContent = `${picked.length} fixations`;

    trace.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];

    const spots = picked.map((span) => {
      const box = localBox(span, page);
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    if (!spots.length) return;

    const left = Math.min(...spots.map((s) => s.x)) - size;
    const top = Math.min(...spots.map((s) => s.y)) - size;
    const right = Math.max(...spots.map((s) => s.x)) + size;
    const bottom = Math.max(...spots.map((s) => s.y)) + size;

    trace.style.left = `${left}px`;
    trace.style.top = `${top}px`;
    trace.style.width = `${right - left}px`;
    trace.style.height = `${bottom - top}px`;
    trace.innerHTML = spots
      .map(
        ({ x, y }) =>
          `<span style="position: absolute; left: ${x - left - size / 2}px; top: ${y - top - size / 2}px; width: ${size}px; height: ${size}px; border-radius: 50%; background: var(--sp-accent); opacity: 0.5"></span>`,
      )
      .join('');
  };

  part(root, 'mode').addEventListener('change', (event) => {
    show((event as CustomEvent<string>).detail as Mode);
  });

  show('committed');
}
