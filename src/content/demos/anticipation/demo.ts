import { icon } from '#src/kit/icons.ts';
import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

const DURATION_MS = 780;

type Mode = 'cold' | 'wind-up';

const VERDICT: Record<Mode, string> = {
  cold: 'The glyph launches cold, so the send starts with no warning.',
  'wind-up': 'The glyph rears back a little before it launches, so the send announces itself.',
};

/** The glyph points right, so the wind-up and the launch share one axis. */
const pose = (x: number, scale = 1) => `translateX(${x}px) rotate(90deg) scale(${scale})`;

/**
 * The wind-up, then the launch. The reverse move is about a tenth of the travel and
 * takes about a fifth of the time, which is the ratio that reads as preparation rather
 * than as a stumble. Opacity and transform are pinned on different keyframes on
 * purpose: the glyph holds its ink through most of the flight and only gives it up as
 * it leaves the control, and the last beat is the reset that makes the specimen
 * loopable rather than part of the term.
 */
const WIND_UP: Keyframe[] = [
  { offset: 0, transform: pose(0), opacity: 1, easing: 'ease-out' },
  { offset: 0.22, transform: pose(-7, 0.88), easing: 'ease-in' },
  { offset: 0.5, opacity: 1 },
  { offset: 0.62, transform: pose(34), opacity: 0 },
  { offset: 0.66, transform: pose(0) },
  { offset: 0.74, opacity: 0 },
  { offset: 1, opacity: 1 },
];

/** The same launch on the same clock, started cold. */
const COLD: Keyframe[] = [
  { offset: 0, transform: pose(0), opacity: 1, easing: 'ease-in' },
  { offset: 0.5, opacity: 1 },
  { offset: 0.62, transform: pose(34), opacity: 0 },
  { offset: 0.66, transform: pose(0) },
  { offset: 0.74, opacity: 0 },
  { offset: 1, opacity: 1 },
];

const FRAMES: Record<Mode, Keyframe[]> = { cold: COLD, 'wind-up': WIND_UP };

/**
 * Anticipation specimen: one send control, and a strip switch between a glyph that rears
 * back before it launches and the same launch started cold on the same timing. It used to
 * draw both controls side by side; now the wind-up keyframe is the only thing the switch
 * changes (SPEC §5.1).
 *
 * The subject is the control, the term only with the wind-up, so identify refuses to pose
 * the cold state. The button clips its own flight, so nothing it does moves anything else.
 *
 * The keyframes go to `element.animate`, out of reach of `motion.css`, so the demo asks
 * `prefersReducedMotion` itself and does not play the move under that preference.
 * `data-settled` is timed on the stage's clock so a pose cannot let a run finish under a
 * reader inspecting it (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="wind-up"
                    data-axis="Anticipation" data-term="wind-up">
        <button class="sp-segment" type="button" data-part="mode-cold" value="cold">Without</button>
        <button class="sp-segment" type="button" data-part="mode-wind-up" value="wind-up">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="panel" style="width: 372px">
        <button class="sp-button" type="button" data-part="send" data-subject data-mode="wind-up"
                data-pose="[data-mode=wind-up]"
                style="display: inline-flex; align-items: center; gap: 9px; overflow: hidden">
          Send
          <span data-part="send-glyph" style="display: flex; transform: ${pose(0)}">${icon('share')}</span>
        </button>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="wind-up"
         style="margin: 0">${VERDICT['wind-up']}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const send = part(root, 'send');
  const glyph = part(root, 'send-glyph');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'wind-up';
  let settling: number | undefined;

  const settle = () => {
    clock.clearTimeout(settling);
    for (const animation of glyph.getAnimations()) animation.cancel();
    panel.removeAttribute('data-running');
    panel.setAttribute('data-settled', '');
  };

  const launch = () => {
    settle();
    if (prefersReducedMotion(root)) return;
    panel.removeAttribute('data-settled');
    panel.setAttribute('data-running', '');
    glyph.animate(FRAMES[mode], { duration: DURATION_MS });
    settling = clock.setTimeout(settle, DURATION_MS + 60);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    settle();
    send.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  send.addEventListener('click', launch);
}
