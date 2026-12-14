import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/** Rail and tile are fixed sizes, so the travel is a constant rather than a measurement. */
const RAIL_W = 244;
const RAIL_H = 38;
const TILE_W = 62;
const INSET = 4;
const DISTANCE = RAIL_W - TILE_W - INSET * 2;

const SPRING = { mass: 1, stiffness: 180, damping: 12 };
const SPRING_MS = 940;
const EASE_MS = 520;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
const SAMPLES = 56;

/**
 * A damped spring, sampled into keyframes. The closed form of an underdamped
 * oscillator released from rest gives its position at any moment, so the whole
 * curve (the overshoot and the settle after it) falls out of mass, stiffness,
 * and damping rather than out of a shape somebody drew. The animation is played
 * `linear`, since the samples already carry the timing.
 */
function springFrames(distance: number): Keyframe[] {
  const w = Math.sqrt(SPRING.stiffness / SPRING.mass);
  const zeta = SPRING.damping / (2 * Math.sqrt(SPRING.stiffness * SPRING.mass));
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const frames: Keyframe[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const offset = i / SAMPLES;
    const t = (offset * SPRING_MS) / 1000;
    const decay = Math.exp(-zeta * w * t);
    const value = 1 - decay * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
    frames.push({ offset, transform: `translateX(${(value * distance).toFixed(2)}px)` });
  }
  return frames;
}

type Mode = 'ease' | 'spring';

const VERDICT: Record<Mode, string> = {
  spring: 'Stiffness 180, damping 12. Told how heavy and how stiff, never how long, the card overshoots its stop and settles back.',
  ease: `An ease-out over ${EASE_MS} ms. The card stops dead the instant its clock says the move is over.`,
};

/**
 * Spring specimen: one distance, and a strip switch between covering it under a simulated
 * spring (the term, and the mount state), overshooting its stop and coming back to it, and
 * under a fixed-duration ease that halts the instant its clock says to. It used to run the
 * two on two rails at once. Switching mode parks the card at its start; Replay plays the
 * selected motion.
 *
 * The keyframes are generated rather than drawn, and they go to `element.animate`, which the
 * kit's motion sheet cannot reach. So the demo asks `prefersReducedMotion` itself and puts
 * the card at its destination instead of playing the move.
 *
 * `data-settled` is set from the stage's clock rather than from the animation's own
 * promise: a pose freezes that clock, so a specimen held mid-flight for inspection cannot
 * quietly finish underneath the reader (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="spring"
                    data-axis="Spring animation" data-term="spring">
        <button class="sp-segment" type="button" data-part="mode-ease" value="ease">Without</button>
        <button class="sp-segment" type="button" data-part="mode-spring" value="spring">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="panel" style="width: 300px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>
        <div
          data-part="rail"
          style="position: relative; width: ${RAIL_W}px; height: ${RAIL_H}px; margin: 16px auto 4px;
                 border-radius: var(--sp-radius); background: var(--sp-sunken)"
        >
          <span
            class="sp-surface"
            data-part="tile"
            data-subject
            data-mode="spring"
            data-pose="[data-mode=spring]"
            style="position: absolute; top: ${INSET}px; left: ${INSET}px; display: flex; align-items: center;
                   justify-content: center; width: ${TILE_W}px; height: ${RAIL_H - INSET * 2}px;
                   border-color: var(--sp-accent); background: var(--sp-accent-soft); font-size: 11px;
                   font-weight: 600; transform: translateX(0)"
          >Card</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="spring"
         style="margin: 0">${VERDICT.spring}</p>
    </div>
  `;

  const panel = part(root, 'panel');
  const tile = part(root, 'tile');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'spring';
  let settling: number | undefined;

  const settle = () => {
    panel.removeAttribute('data-running');
    panel.setAttribute('data-settled', '');
  };

  const park = () => {
    clock.clearTimeout(settling);
    panel.removeAttribute('data-running');
    panel.removeAttribute('data-settled');
    for (const animation of tile.getAnimations()) animation.cancel();
    tile.style.transform = 'translateX(0)';
  };

  const play = () => {
    park();
    panel.setAttribute('data-running', '');

    if (prefersReducedMotion(root)) {
      tile.style.transform = `translateX(${DISTANCE}px)`;
      settle();
      return;
    }

    if (mode === 'spring') {
      tile.animate(springFrames(DISTANCE), { duration: SPRING_MS, easing: 'linear', fill: 'forwards' });
    } else {
      tile.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${DISTANCE}px)` }], {
        duration: EASE_MS,
        easing: EASE,
        fill: 'forwards',
      });
    }
    settling = clock.setTimeout(settle, (mode === 'spring' ? SPRING_MS : EASE_MS) + 60);
  };

  part(root, 'replay').addEventListener('click', play);

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    tile.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    park();
  });
}
