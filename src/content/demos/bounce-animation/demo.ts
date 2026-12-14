import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

const ARENA_H = 150;
const BADGE_H = 26;
const FALL = ARENA_H - BADGE_H;
const DURATION_MS = 1400;

type Mode = 'ease-out' | 'bounce';

const VERDICT: Record<Mode, string> = {
  'ease-out': 'The badge decelerates into the floor and lands once.',
  bounce: 'The badge lands, rebounds twice, each time lower and sooner, and comes to rest.',
};

/**
 * The landings and the peaks, written as pins. Each rebound reaches about half the
 * height of the one before it and takes less time, so the beats crowd together at the
 * end: evenly spaced landings read as a loop rather than as energy running out. Falls
 * leave their pin accelerating and rises leave decelerating, which is the whole reason
 * the per-keyframe easing exists.
 *
 * Nothing ever goes past `FALL`. Crossing the floor would be an elastic curve
 * oscillating around its target, which is a different term.
 */
const BOUNCE = [
  { offset: 0, y: 0, easing: 'ease-in' },
  { offset: 0.42, y: FALL, easing: 'ease-out' },
  { offset: 0.6, y: FALL - 40, easing: 'ease-in' },
  { offset: 0.76, y: FALL, easing: 'ease-out' },
  { offset: 0.87, y: FALL - 14, easing: 'ease-in' },
  { offset: 1, y: FALL },
];

/** The same distance in the same time, decelerating into the floor and stopping there. */
const PLAIN = [
  { offset: 0, y: 0, easing: 'cubic-bezier(0.3, 0, 0.4, 1)' },
  { offset: 0.42, y: FALL },
  { offset: 1, y: FALL },
];

const frames = (path: { offset: number; y: number; easing?: string }[]): Keyframe[] =>
  path.map((stop) => ({ offset: stop.offset, easing: stop.easing, transform: `translateY(${stop.y}px)` }));

const PATHS: Record<Mode, Parameters<typeof frames>[0]> = { 'ease-out': PLAIN, bounce: BOUNCE };

/**
 * Bounce specimen: a notification badge dropped onto a floor, and a strip switch between
 * the bounce, which rebounds twice in decreasing amounts, and a plain ease-out over the
 * same distance in the same time. It used to play both lanes side by side; now one badge
 * plays whichever curve the switch selects (SPEC §5.1), and flipping it parks the badge on
 * the floor until Replay.
 *
 * The subject is the badge, the term only while it bounces, so identify refuses to pose the
 * ease-out. It is absolutely positioned in its arena, so it moves nothing else (SPEC §5),
 * and the floor is drawn as a rule so the landings have something to be landings on.
 *
 * The keyframes go to `element.animate`, which `motion.css` cannot reach, so the demo
 * asks `prefersReducedMotion` itself and parks the badge on the floor rather than playing
 * a rebound at a reader who asked for less movement. `data-settled` is timed on the
 * stage's clock, so a pose cannot let the run finish underneath someone inspecting it
 * (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="bounce"
                    data-axis="Bounce" data-term="bounce">
        <button class="sp-segment" type="button" data-part="mode-ease-out" value="ease-out">Without</button>
        <button class="sp-segment" type="button" data-part="mode-bounce" value="bounce">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="panel" style="width: 240px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>
        <div style="position: relative; height: ${ARENA_H}px; margin-top: 10px">
          <span
            class="sp-chip"
            data-part="badge"
            data-subject
            data-mode="bounce"
            data-pose="[data-mode=bounce]"
            style="position: absolute; top: 0; left: 50%; margin-left: -34px; width: 68px; height: ${BADGE_H}px;
                   justify-content: center; cursor: default; background: var(--sp-accent); border-color: var(--sp-accent);
                   color: var(--sp-accent-ink); font-weight: 600; transform: translateY(${FALL}px)"
          >12 new</span>
          <span class="sp-context" style="position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; border-radius: 1px; background: var(--sp-line)"></span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="bounce"
         style="margin: 0">${VERDICT.bounce}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const badge = part(root, 'badge');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'bounce';
  let settling: number | undefined;

  const settle = () => {
    panel.removeAttribute('data-running');
    panel.setAttribute('data-settled', '');
  };

  const stop = () => {
    clock.clearTimeout(settling);
    for (const animation of badge.getAnimations()) animation.cancel();
  };

  const play = () => {
    stop();
    panel.removeAttribute('data-settled');
    panel.setAttribute('data-running', '');

    if (prefersReducedMotion(root)) {
      settle();
      return;
    }

    badge.animate(frames(PATHS[mode]), { duration: DURATION_MS, fill: 'forwards' });
    settling = clock.setTimeout(settle, DURATION_MS + 60);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    stop();
    settle();
    badge.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  part(root, 'replay').addEventListener('click', play);
}
