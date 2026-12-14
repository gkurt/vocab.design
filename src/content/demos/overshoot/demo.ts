import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

const ARENA_H = 132;
const SHEET_H = 52;
/** How far below its resting place the sheet starts, in the arena's own pixels. */
const ENTER = 104;
const DURATION_MS = 900;

/**
 * The surplus, in pixels above the resting value, and the corrections after it. Each
 * pass is smaller than the one before, and the last value is exactly 0: a motion that
 * rests a pixel past its target has quietly moved the layout.
 */
const OVERSHOOT = [
  { offset: 0, y: ENTER, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
  { offset: 0.56, y: -13, easing: 'ease-in-out' },
  { offset: 0.76, y: 4, easing: 'ease-in-out' },
  { offset: 0.9, y: -1.5, easing: 'ease-out' },
  { offset: 1, y: 0 },
];

/** The same distance in the same time, decelerating onto the target and staying there. */
const DEAD_ON = [
  { offset: 0, y: ENTER, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  { offset: 1, y: 0 },
];

const frames = (path: { offset: number; y: number; easing?: string }[]): Keyframe[] =>
  path.map((stop) => ({ offset: stop.offset, easing: stop.easing, transform: `translateY(${stop.y}px)` }));

type Mode = 'over' | 'plain';

const PATHS: Record<Mode, { offset: number; y: number; easing?: string }[]> = { over: OVERSHOOT, plain: DEAD_ON };

const VERDICT: Record<Mode, string> = {
  over: 'Overshoot: the sheet crosses its target, comes back, and settles exactly on it.',
  plain: 'Ease out: the same distance in the same time, decelerating onto the target and staying there.',
};

/**
 * Overshoot specimen: a sheet arriving at a marked target, and a switch between the arrival
 * that overshoots and one that takes the same distance in the same time and stops on it. It
 * used to run both side by side; now the exhibit's switch, drawn by the stage in the strip,
 * picks the one sheet's motion, and switching plays it (SPEC §5.1). The dashed rule is the
 * final value, so the surplus is not a feeling but a crossing anyone can see.
 *
 * The subject is the sheet, and it is only the term when overshooting, so identify refuses
 * to pose the ease-out state and resets to the mount state. The sheet is absolutely
 * positioned in an arena that clips it, so an arrival from off stage moves nothing (SPEC §5).
 *
 * The keyframes go to `element.animate`, which `motion.css` cannot reach, so the demo asks
 * `prefersReducedMotion` itself and leaves the sheet on the target rather than playing a
 * wobble at a reader who asked for less movement. `data-settled` is timed on the stage's
 * clock, so a pose cannot let the run finish underneath a reader inspecting it (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="over"
                    data-axis="Overshoot" data-term="over">
        <button class="sp-segment" type="button" data-part="mode-plain" value="plain">Without</button>
        <button class="sp-segment" type="button" data-part="mode-over" value="over">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="panel" style="width: 300px">
        <div class="sp-row sp-row--between sp-context">
          <span class="sp-heading">Share sheet arrival</span>
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>
        <div style="position: relative; height: ${ARENA_H}px; margin-top: 10px; overflow: hidden; border-radius: 6px; background: var(--sp-sunken)">
          <span
            style="position: absolute; left: 8px; right: 8px; bottom: ${SHEET_H + 18}px; height: 0;
                   border-top: 1px dashed var(--sp-muted); opacity: 0.8"
          ></span>
          <span class="sp-label sp-context" style="position: absolute; left: 10px; bottom: ${SHEET_H + 22}px; font-size: 10px">target</span>
          <span
            class="sp-surface"
            data-part="sheet"
            data-subject
            data-mode="over"
            data-pose="[data-mode=over]"
            style="position: absolute; left: 8px; right: 8px; bottom: 18px; height: ${SHEET_H}px; display: flex;
                   align-items: center; padding: 0 12px; font-size: 12px; font-weight: 500; box-shadow: var(--sp-shadow);
                   transform: translateY(0)"
          >Share sheet</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="over"
         style="max-width: 300px; margin: 0">${VERDICT.over}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const sheet = part(root, 'sheet');
  const verdict = part(root, 'verdict');
  let settling: number | undefined;

  const settle = () => {
    panel.removeAttribute('data-running');
    panel.setAttribute('data-settled', '');
  };

  const play = () => {
    clock.clearTimeout(settling);
    panel.removeAttribute('data-settled');
    panel.setAttribute('data-running', '');
    for (const animation of sheet.getAnimations()) animation.cancel();

    if (prefersReducedMotion(root)) {
      settle();
      return;
    }

    sheet.animate(frames(PATHS[sheet.dataset.mode as Mode]), { duration: DURATION_MS, fill: 'forwards' });
    settling = clock.setTimeout(settle, DURATION_MS + 60);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    sheet.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    play();
  });

  part(root, 'replay').addEventListener('click', play);
}
