import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

const ARENA_H = 148;
const BALL = 34;
const FALL = ARENA_H - BALL;
const DURATION_MS = 1600;

/**
 * One trajectory, written once. `y` is how far down the ball has travelled, `sx`/`sy`
 * are the deformation the flexible ball adds at that moment, and `easing` is the curve
 * into the next frame: gravity accelerates on the way down and runs out on the way up,
 * which is the difference between a bounce and a sine wave.
 *
 * Volume is conserved by hand, the way it is in cel animation: every frame that widens
 * the ball flattens it by roughly as much, so it reads as mass being pushed around
 * rather than as an image being resized.
 *
 * The bounces lose height the way they lose time: the second hop is under half the first
 * one's flight and about a fifth of its height, because height goes with the square of
 * the time in the air. A hop that rises further than the one before it is a ball being
 * thrown, not dropped, and it is the one thing here that reads as wrong.
 */
const PATH = [
  { offset: 0, y: 0, sx: 1, sy: 1, easing: 'ease-in' },
  { offset: 0.26, y: FALL, sx: 0.88, sy: 1.16, easing: 'ease-out' },
  { offset: 0.31, y: FALL, sx: 1.24, sy: 0.72, easing: 'ease-in' },
  { offset: 0.36, y: FALL, sx: 0.9, sy: 1.12, easing: 'ease-out' },
  { offset: 0.56, y: FALL * 0.36, sx: 1, sy: 1, easing: 'ease-in' },
  { offset: 0.76, y: FALL, sx: 0.94, sy: 1.08, easing: 'ease-out' },
  { offset: 0.8, y: FALL, sx: 1.14, sy: 0.84, easing: 'ease-in' },
  { offset: 0.84, y: FALL, sx: 0.97, sy: 1.04, easing: 'ease-out' },
  { offset: 0.93, y: FALL * 0.86, sx: 1, sy: 1, easing: 'ease-in' },
  { offset: 1, y: FALL, sx: 1, sy: 1 },
];

const frames = (deform: boolean): Keyframe[] =>
  PATH.map((step) => ({
    offset: step.offset,
    easing: step.easing,
    transform: `translateY(${step.y.toFixed(1)}px) scale(${deform ? step.sx : 1}, ${deform ? step.sy : 1})`,
  }));

type Mode = 'rigid' | 'flexible';

const VERDICT: Record<Mode, string> = {
  flexible: 'Stretched along its travel in flight, flattened against the floor the moment it is stopped, with its volume kept throughout.',
  rigid: 'The same drop with one shape the whole way down. It falls like a thing with no weight and no material.',
};

/**
 * Squash and stretch specimen: one ball dropped down one path, and a strip switch between
 * letting it deform (the term, and the mount state) and keeping it rigid. It used to drop
 * two balls side by side. Switching mode parks the ball on the floor; Replay drops it.
 *
 * The subject is the ball. The transform origin is its base, so squashing spreads it on the
 * floor instead of sinking it through the floor, and it can move nothing else in the panel
 * (SPEC §5).
 *
 * The keyframes are generated and go to `element.animate`, which `motion.css` cannot reach,
 * so the demo asks `prefersReducedMotion` itself and parks the ball on the floor instead of
 * playing the drop. `data-settled` is timed on the stage's clock rather than on the
 * animation's own promise, so a pose cannot let the run finish underneath a reader (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="flexible"
                    data-axis="Squash and stretch" data-term="flexible">
        <button class="sp-segment" type="button" data-part="mode-rigid" value="rigid">Without</button>
        <button class="sp-segment" type="button" data-part="mode-flexible" value="flexible">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="panel" style="width: 240px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>
        <div class="sp-stack" style="gap: 8px; margin-top: 12px">
          <div data-part="arena" style="position: relative; height: ${ARENA_H}px">
            <span
              data-part="ball"
              data-subject
              data-mode="flexible"
              data-pose="[data-mode=flexible]"
              style="position: absolute; top: 0; left: 50%; width: ${BALL}px; height: ${BALL}px; margin-left: ${-BALL / 2}px;
                     border-radius: 50%; background: var(--sp-accent); transform-origin: bottom center;
                     transform: translateY(${FALL}px)"
            ></span>
          </div>
          <span class="sp-divider sp-context"></span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="flexible"
         style="margin: 0">${VERDICT.flexible}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const ball = part(root, 'ball');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'flexible';
  let settling: number | undefined;

  const settle = () => {
    panel.removeAttribute('data-running');
    panel.setAttribute('data-settled', '');
  };

  const park = () => {
    clock.clearTimeout(settling);
    panel.removeAttribute('data-running');
    panel.removeAttribute('data-settled');
    for (const animation of ball.getAnimations()) animation.cancel();
    ball.style.transform = `translateY(${FALL}px)`;
  };

  const play = () => {
    park();
    panel.setAttribute('data-running', '');

    if (prefersReducedMotion(root)) {
      settle();
      return;
    }

    ball.animate(frames(mode === 'flexible'), { duration: DURATION_MS, fill: 'forwards' });
    settling = clock.setTimeout(settle, DURATION_MS + 60);
  };

  part(root, 'replay').addEventListener('click', play);

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    ball.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    park();
  });
}
