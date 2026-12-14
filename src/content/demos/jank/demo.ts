import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/** The trip the marble is given, and the cadence a frame is owed. */
const DURATION = 1600;
const FRAME = 17;
/** How far a marble travels: the track's own width, minus its padding and its own size. */
const TRAVEL = 244;
/** Clearance so a replay's reset is painted before the first frame lands on top of it. */
const LEAD = 70;

/** Where the main thread is busy, and for how long. Three holds of uneven length, because
    a stall is never on a schedule of its own. */
const STALLS = [
  { at: 320, ms: 190 },
  { at: 820, ms: 130 },
  { at: 1180, ms: 240 },
];

/**
 * The times the stuttering marble is actually drawn at: the steady cadence with every frame
 * that fell inside a stall simply missing. The frame after a stall is the jump, since it
 * carries the position the marble should have reached while nothing was being drawn.
 */
function schedule(): { time: number; late: boolean }[] {
  const frames: { time: number; late: boolean }[] = [];
  let previous = 0;
  for (let time = FRAME; time < DURATION; time += FRAME) {
    if (STALLS.some((stall) => time >= stall.at && time < stall.at + stall.ms)) continue;
    frames.push({ time, late: time - previous > FRAME * 2 });
    previous = time;
  }
  frames.push({ time: DURATION, late: DURATION - previous > FRAME * 2 });
  return frames;
}

const FRAMES = schedule();
const HOLDS = FRAMES.filter((frame) => frame.late).length;

type Mode = 'jank' | 'steady';

const VERDICT: Record<Mode, string> = {
  jank: 'Three stalls held the main thread, so frames went missing: the marble holds where nothing was drawn, then jumps.',
  steady: 'Every frame arrives on time, so the marble glides the whole way.',
};

/**
 * Jank specimen: one marble run, and a switch between a run that misses frames and one that
 * does not. It used to run two marbles side by side; now the exhibit's switch, drawn by the
 * stage in the strip, picks how the one marble is drawn (SPEC §5.1). Both modes give it the
 * same distance and the same 1600 ms. Steady, it is a transition the compositor keeps
 * drawing; stalling, it is placed frame by frame from a schedule with three stalls cut out,
 * so it holds where nothing was drawn and then jumps to where it should already have been.
 *
 * The subject is the marble, and it is only the term when stalling, so identify refuses to
 * pose the steady state and resets to the mount state. Switching replays the run.
 *
 * The stalls are the stage's clock, so a pose stops the run where it stands (SPEC §6), and
 * `prefersReducedMotion` is asked directly, since a chain of timers is out of reach of any
 * stylesheet: a reader who asked for less movement gets the marble landed and the count of
 * holds (SPEC §7). The marble moves with `translate` inside a track that holds its own size,
 * and the readout keeps a fixed width, so a stutter moves nothing else (SPEC §5).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="jank"
                    data-axis="Jank" data-term="jank">
        <button class="sp-segment" type="button" data-part="mode-steady" value="steady">Without</button>
        <button class="sp-segment" type="button" data-part="mode-jank" value="jank">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 312px">
        <div class="sp-row sp-row--between sp-context">
          <span class="sp-heading">Marble run</span>
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>

        <div class="sp-stack" style="gap: 6px; margin-top: 14px">
          <div class="sp-row sp-context" style="justify-content: flex-end">
            <span class="sp-label" data-part="holds" data-count="0" style="flex: 0 0 96px; text-align: right">0 holds</span>
          </div>
          <div style="position: relative; height: 20px; padding: 3px; border-radius: 999px; background: var(--sp-sunken)">
            <span data-part="marble" data-subject data-state="rest" data-mode="jank" data-pose="[data-mode=jank]"
                  style="position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%;
                         background: var(--sp-accent); translate: 0 0"></span>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="jank"
         style="max-width: 312px; margin: 0">${VERDICT.jank}</p>
    </div>
  `;

  const marble = part(root, 'marble');
  const holds = part(root, 'holds');
  const verdict = part(root, 'verdict');
  let stepping: number | undefined;

  const count = (n: number) => {
    holds.dataset.count = String(n);
    holds.textContent = `${n} holds`;
  };

  const land = () => {
    marble.style.transition = 'none';
    marble.style.translate = `${TRAVEL}px 0`;
    marble.dataset.state = 'landed';
    count(marble.dataset.mode === 'jank' ? HOLDS : 0);
  };

  const step = (index: number) => {
    const frame = FRAMES[index];
    if (!frame) return;
    marble.style.translate = `${(frame.time / DURATION) * TRAVEL}px 0`;
    if (frame.late) count(Number(holds.dataset.count) + 1);
    const next = FRAMES[index + 1];
    if (!next) {
      marble.dataset.state = 'landed';
      return;
    }
    stepping = clock.setTimeout(() => step(index + 1), next.time - frame.time);
  };

  const play = () => {
    clock.clearTimeout(stepping);

    if (prefersReducedMotion(root)) {
      land();
      return;
    }

    // Back to the start with nothing to carry the marble there, then a reflow so the browser
    // cannot fold the reset and the trip into a single change.
    marble.style.transition = 'none';
    marble.style.translate = '0 0';
    marble.dataset.state = 'rolling';
    count(0);
    void marble.offsetWidth;

    if (marble.dataset.mode === 'steady') {
      marble.style.transition = `translate ${DURATION}ms linear ${LEAD}ms`;
      marble.style.translate = `${TRAVEL}px 0`;
      stepping = clock.setTimeout(() => {
        marble.dataset.state = 'landed';
      }, LEAD + DURATION);
      return;
    }
    // The first frame is owed at one cadence, since no stall starts before the run does.
    stepping = clock.setTimeout(() => step(0), LEAD + FRAME);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    marble.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    play();
  });

  part(root, 'replay').addEventListener('click', play);
  play();
}
