import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/** The bars the loop lays out, in the order the loop reaches them. */
const HEIGHTS = [30, 46, 20, 50, 35, 26];
const CHART_H = 50;
/** How long one interleaved iteration is held for, so the count can be read as it climbs. */
const STEP_MS = 260;
/** The batched pass measures once and then writes every bar together. */
const BATCH_MS = 380;
const LEAD = 70;

type Mode = 'batched' | 'thrash';

const VERDICT: Record<Mode, string> = {
  batched: 'Every height is read first and every bar written after, so the whole row costs one layout and arrives together.',
  thrash: 'Each bar is measured right after the last one moved, so every read forces a fresh layout and the row crawls in.',
};

/**
 * Layout thrashing specimen: six bars laid out by one loop, and a switch between the loop
 * that interleaves its reads and writes and the one that batches them. It used to run both
 * passes side by side; now the exhibit's switch, drawn by the stage in the strip, picks how
 * the one chart is laid out, and switching runs it again (SPEC §5.1). Batched, the frame
 * holds one forced layout and the bars arrive together. Interleaved, the count climbs once
 * per iteration and the row crawls into place behind it. The counter is the point: the work
 * is invisible, and the number beside it is the only way to see it.
 *
 * The subject is the chart group, and it is only the term when interleaved, so identify
 * refuses to pose the batched state and resets to the mount state.
 *
 * The counts are the demo's own arithmetic; what is real is the shape, one layout per write
 * that follows a read. The steps come from the stage's clock so a pose stops the run where
 * it stands (SPEC §6), and `prefersReducedMotion` is asked directly since no stylesheet
 * reaches a chain of timers (SPEC §7). Bars grow inside a chart that already holds its
 * height, so nothing below them moves (SPEC §5).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  const bars = HEIGHTS.map(
    (_, i) => `
        <span
          data-part="bar-${i}"
          style="flex: 1 1 0; height: 0; border-radius: 4px 4px 0 0; background: var(--sp-accent);
                 transition: height 0.2s var(--sp-ease)"
        ></span>`,
  ).join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="thrash"
                    data-axis="Layout thrashing" data-term="thrash">
        <button class="sp-segment" type="button" data-part="mode-batched" value="batched">Without</button>
        <button class="sp-segment" type="button" data-part="mode-thrash" value="thrash">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="scene" data-state="rest" style="width: 408px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="run">Run</button>
        </div>

        <div class="sp-stack" data-part="group" data-subject data-count="0" data-mode="thrash" data-pose="[data-mode=thrash]"
             style="gap: 6px; margin-top: 12px">
          <div class="sp-row" style="justify-content: flex-end">
            <span class="sp-label" data-part="count" data-count="0"
                  style="flex: 0 0 132px; text-align: right; color: var(--sp-warn); font-weight: 600">0 forced layouts</span>
          </div>
          <div style="display: flex; align-items: flex-end; gap: 10px; height: ${CHART_H}px;
                      padding: 0 8px; border-bottom: 1px solid var(--sp-line)">
            ${bars}
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="thrash"
         style="max-width: 408px; margin: 0">${VERDICT.thrash}</p>
    </div>
  `;

  const scene = part(root, 'scene');
  const group = part(root, 'group');
  const readout = part(root, 'count');
  const verdict = part(root, 'verdict');
  const pending: number[] = [];

  const setCount = (count: number) => {
    readout.dataset.count = String(count);
    readout.textContent = count === 1 ? '1 forced layout' : `${count} forced layouts`;
    group.dataset.count = String(count);
  };

  const draw = (upto: number) => {
    for (let i = 0; i < HEIGHTS.length; i++) part(root, `bar-${i}`).style.height = `${i < upto ? HEIGHTS[i] : 0}px`;
  };

  const thrashing = () => group.dataset.mode === 'thrash';

  const land = () => {
    draw(HEIGHTS.length);
    setCount(thrashing() ? HEIGHTS.length : 1);
    scene.dataset.state = 'settled';
  };

  const iterate = (index: number) => {
    setCount(index + 1);
    draw(index + 1);
    if (index + 1 < HEIGHTS.length) pending.push(clock.setTimeout(() => iterate(index + 1), STEP_MS));
  };

  const play = () => {
    for (const id of pending) clock.clearTimeout(id);
    pending.length = 0;

    if (prefersReducedMotion(root)) {
      land();
      return;
    }

    draw(0);
    setCount(0);
    scene.dataset.state = 'running';

    if (thrashing()) {
      pending.push(clock.setTimeout(() => iterate(0), LEAD + STEP_MS));
    } else {
      // One measurement for the whole pass, then every write together.
      pending.push(
        clock.setTimeout(() => {
          setCount(1);
          draw(HEIGHTS.length);
        }, LEAD + BATCH_MS),
      );
    }
    pending.push(
      clock.setTimeout(
        () => {
          scene.dataset.state = 'settled';
        },
        LEAD + STEP_MS * (HEIGHTS.length + 1),
      ),
    );
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    group.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    play();
  });

  part(root, 'run').addEventListener('click', play);
  play();
}
