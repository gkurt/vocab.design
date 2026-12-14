import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/** One row, borders included, so the reading line is arithmetic rather than measurement. */
const STRIDE = 36;
const PANEL_H = 144;
const START_SCROLL = 3 * STRIDE;

const MESSAGES = Array.from({ length: 12 }, (_, i) => `m${i + 1}`);

const label = (id: string) => (id.startsWith('o') ? `Older ${id.slice(1)}` : `Message ${id.slice(1)}`);

const row = (id: string) => {
  const who = id.startsWith('o') ? 'Older' : Number(id.slice(1)) % 2 ? 'Ada' : 'Sam';
  return `
    <div class="sp-row" data-id="${id}" style="height: ${STRIDE}px; padding: 0 10px; border-bottom: 1px solid var(--sp-line); font-size: 12px; white-space: nowrap; overflow: hidden">
      <span class="sp-label" style="width: 38px; flex: 0 0 auto">${who}</span>
      <span class="sp-grow" style="min-width: 0; overflow: hidden; text-overflow: ellipsis">${label(id)}</span>
    </div>`;
};

type Mode = 'loose' | 'anchored';

const VERDICT: Record<Mode, string> = {
  anchored: 'Older messages arriving above the view grow the offset by exactly their height, so the line being read stays where it was.',
  loose: 'Older messages arriving above the view leave the offset alone, so they push the line being read down and out of place.',
};

/**
 * Scroll anchoring specimen: one feed, given older items above the reading position, and a
 * strip switch between the scroller compensating for the insertion (the term, and the mount
 * state) and not. It used to draw the two feeds side by side. Switching mode starts the
 * thread over from rest. The subject is the scroller, since anchoring is something a scroll
 * container does with its own offset; the load control is instrumentation (SPEC §5).
 *
 * The scroller carries `overflow-anchor: none`, which switches the browser's own anchoring
 * off, and the compensation is then done by the demo: a browser that quietly fixed the loose
 * state would leave nothing to compare. The arithmetic is the browser's, and the property
 * that turns the real thing on and off is named in the prose.
 *
 * Rows are a fixed height and the panel keeps its box, so the reading line is exact and an
 * insertion moves content inside the scroller and nothing else (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="anchored"
                    data-axis="Scroll anchoring" data-term="anchored">
        <button class="sp-segment" type="button" data-part="mode-loose" value="loose">Without</button>
        <button class="sp-segment" type="button" data-part="mode-anchored" value="anchored">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 264px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Thread</span>
          <span class="sp-text" data-part="readout" style="width: 226px; text-align: right; white-space: nowrap">12 messages</span>
        </div>
        <div class="sp-body" style="display: flex; flex-direction: column; align-items: center; gap: 12px">
          <div
            class="sp-scroll sp-surface"
            data-part="feed"
            data-subject
            data-mode="anchored"
            data-pose="[data-mode=anchored]"
            data-top="m4"
            style="width: 280px; height: ${PANEL_H}px; overflow-anchor: none; scrollbar-width: none"
          >
            <div data-part="list" style="overflow-anchor: none"></div>
          </div>
          <div class="sp-row sp-context" style="width: 280px">
            <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="load">Load 2 older</button>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="anchored"
         style="margin: 0">${VERDICT.anchored}</p>
    </div>
  `;

  const readout = part(root, 'readout');
  const panel = part(root, 'feed');
  const list = part(root, 'list');
  const verdict = part(root, 'verdict');

  let mode: Mode = 'anchored';
  let ids = [...MESSAGES];
  let loaded = 0;

  /** Which item the top of the viewport is resting on, by arithmetic on a fixed stride. */
  const sync = () => {
    const index = Math.max(0, Math.min(ids.length - 1, Math.round(panel.scrollTop / STRIDE)));
    panel.dataset.top = ids[index] ?? '';
  };

  const reset = () => {
    ids = [...MESSAGES];
    loaded = 0;
    list.innerHTML = ids.map(row).join('');
    panel.scrollTop = START_SCROLL;
    readout.textContent = `${MESSAGES.length} messages`;
    sync();
  };

  part(root, 'load').addEventListener('click', () => {
    const arriving = [`o${loaded + 1}`, `o${loaded + 2}`];
    loaded += 2;
    list.insertAdjacentHTML('afterbegin', arriving.map(row).join(''));
    ids.unshift(...arriving);
    // The whole mechanism, in one line: the offset grows by exactly what arrived above
    // it, so the number changes in order that the view does not.
    if (mode === 'anchored') panel.scrollTop += arriving.length * STRIDE;
    sync();
    readout.textContent = `${MESSAGES.length + loaded} messages`;
  });

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    panel.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    reset();
  });

  panel.addEventListener('scroll', sync);
  reset();
}
