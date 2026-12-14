import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

type Mode = 'main' | 'compositor';

const VERDICT: Record<Mode, string> = {
  main: 'Stepped on the main thread through left, so the dot freezes for the whole stall and then jumps.',
  compositor: 'Animated through translate, so the compositor carries the dot straight through the stall.',
};

const PROPERTY: Record<Mode, string> = { main: 'left', compositor: 'translate' };

/** The trip the mover is given, and the cadence a frame is owed. */
const DURATION = 2600;
const FRAME = 17;
/** Track width, and how far a mover travels inside it: the track minus its padding and its own size. */
const TRACK = 358;
const PAD = 3;
const SIZE = 14;
const TRAVEL = TRACK - PAD * 2 - SIZE;
/** Clearance so a replay's reset is painted before the first frame lands on top of it. */
const LEAD = 70;
/** When the main thread is taken away, and for how long. */
const STALL_AT = 700;
const STALL_MS = 1000;

/** The times the scripted mover is actually drawn at: the steady cadence with every frame
    inside the stall simply missing, so it holds and then pays the hold off with a jump. */
const FRAMES = (() => {
  const list: number[] = [];
  for (let time = FRAME; time < DURATION; time += FRAME) {
    if (time >= STALL_AT && time < STALL_AT + STALL_MS) continue;
    list.push(time);
  }
  list.push(DURATION);
  return list;
})();

/**
 * Compositor-only animation specimen: one trip with the main thread taken away in the middle
 * of it, and a strip switch between animating `translate`, which the compositor advances on
 * its own, and animating `left` from a chain of timers, which stops when the main thread does.
 * It used to run both movers in two tracks at once; now one mover makes the trip the switch
 * selects (SPEC §5.1), and flipping it restarts the trip from rest. A ruled bar over the track
 * marks the window the stall occupies.
 *
 * The subject is the mover, the term only while it rides `translate`, so identify refuses to
 * pose the scripted run.
 *
 * The stall is simulated: a specimen may not actually block the thread the stage is running on.
 * What is real is the shape of the failure, which is the frames the scripted run never gets.
 *
 * The scripted steps come from the stage's clock, so a pose stops the run where it stands
 * (SPEC §6), and `prefersReducedMotion` is asked directly, since no stylesheet reaches a chain
 * of timers (SPEC §7). The mover sits inside a track that already holds its size, so a stall
 * can never move the row it happens in (SPEC §5).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="compositor"
                    data-axis="Compositor-only animation" data-term="compositor">
        <button class="sp-segment" type="button" data-part="mode-main" value="main">Without</button>
        <button class="sp-segment" type="button" data-part="mode-compositor" value="compositor">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="scene" data-state="rest" data-thread="idle" style="width: 400px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>

        <div class="sp-stack sp-context" style="gap: 4px; margin-top: 12px">
          <div class="sp-row sp-row--between">
            <span class="sp-label">Main thread</span>
            <span class="sp-label" data-part="thread" style="flex: 0 0 130px; text-align: right">idle</span>
          </div>
          <div style="position: relative; width: ${TRACK}px; height: 6px; border-radius: 999px; background: var(--sp-sunken)">
            <span
              style="position: absolute; top: 0; bottom: 0; left: ${((STALL_AT / DURATION) * 100).toFixed(1)}%;
                     width: ${((STALL_MS / DURATION) * 100).toFixed(1)}%; border-radius: 999px; background: var(--sp-warn)"
            ></span>
          </div>
        </div>

        <div class="sp-stack" style="gap: 6px; margin-top: 14px">
          <div class="sp-row sp-context">
            <span class="sp-label sp-text--ink" data-part="property">${PROPERTY.compositor}</span>
          </div>
          <div style="position: relative; width: ${TRACK}px; height: ${SIZE + PAD * 2}px; padding: ${PAD}px;
                      border-radius: 999px; background: var(--sp-sunken)">
            <span
              data-part="mover"
              data-subject
              data-mode="compositor"
              data-pose="[data-mode=compositor]"
              data-state="rest"
              style="position: absolute; top: ${PAD}px; left: ${PAD}px; width: ${SIZE}px; height: ${SIZE}px;
                     border-radius: 50%; background: var(--sp-accent); translate: 0 0; transition: none"
            ></span>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="compositor"
         style="margin: 0">${VERDICT.compositor}</p>
    </div>
  `;

  const scene = part(root, 'scene');
  const mover = part(root, 'mover');
  const thread = part(root, 'thread');
  const verdict = part(root, 'verdict');
  const pending: number[] = [];
  let mode: Mode = 'compositor';

  const setThread = (busy: boolean) => {
    scene.dataset.thread = busy ? 'busy' : 'idle';
    thread.textContent = busy ? `blocked for ${STALL_MS} ms` : 'idle';
    if (mode === 'main') mover.dataset.state = busy ? 'stalled' : 'rolling';
  };

  const land = () => {
    mover.style.transition = 'none';
    mover.style.translate = mode === 'compositor' ? `${TRAVEL}px 0` : '0 0';
    mover.style.left = `${PAD + (mode === 'main' ? TRAVEL : 0)}px`;
    mover.dataset.state = 'landed';
    scene.dataset.state = 'landed';
    scene.dataset.thread = 'idle';
    thread.textContent = 'idle';
  };

  const step = (index: number) => {
    const time = FRAMES[index];
    if (time === undefined) return;
    mover.style.left = `${PAD + (time / DURATION) * TRAVEL}px`;
    const next = FRAMES[index + 1];
    if (next === undefined) return;
    pending.push(clock.setTimeout(() => step(index + 1), next - time));
  };

  const play = () => {
    for (const id of pending) clock.clearTimeout(id);
    pending.length = 0;

    if (prefersReducedMotion(root)) {
      land();
      return;
    }

    // Back to the start with nothing to carry the mover there, then a reflow so the
    // browser cannot fold the reset and the trip into one change.
    mover.style.transition = 'none';
    mover.style.translate = '0 0';
    mover.style.left = `${PAD}px`;
    void mover.offsetWidth;

    scene.dataset.state = 'running';
    setThread(false);
    if (mode === 'compositor') {
      mover.style.transition = `translate ${DURATION}ms linear ${LEAD}ms`;
      mover.style.translate = `${TRAVEL}px 0`;
      mover.dataset.state = 'gliding';
    } else {
      mover.dataset.state = 'rolling';
      pending.push(clock.setTimeout(() => step(0), LEAD + FRAME));
    }

    pending.push(clock.setTimeout(() => setThread(true), LEAD + STALL_AT));
    pending.push(clock.setTimeout(() => setThread(false), LEAD + STALL_AT + STALL_MS));
    pending.push(
      clock.setTimeout(
        () => {
          mover.dataset.state = 'landed';
          scene.dataset.state = 'landed';
        },
        LEAD + DURATION + 80,
      ),
    );
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    mover.dataset.mode = mode;
    part(root, 'property').textContent = PROPERTY[mode];
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    play();
  });

  part(root, 'replay').addEventListener('click', play);
  play();
}
