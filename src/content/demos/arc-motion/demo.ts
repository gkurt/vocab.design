import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

const LANE_W = 192;
const LANE_H = 132;
const CARD_W = 40;
const CARD_H = 28;
const EDGE = 12;
/** The two corners both cards are given, as the travel between them. */
const DX = LANE_W - CARD_W - EDGE * 2;
const DY = -(LANE_H - CARD_H - EDGE * 2);
const TRAVEL_MS = 900;
const LEAD = 70;

/** Card centres, so the drawn track and the transformed card resolve in one coordinate system. */
const SX = EDGE + CARD_W / 2;
const SY = LANE_H - EDGE - CARD_H / 2;
const EX = SX + DX;
const EY = SY + DY;

/** One timing for the whole move, which is what produces the diagonal. */
const STRAIGHT = 'cubic-bezier(0.4, 0, 0.2, 1)';
/** A timing per axis: the vertical is spent early and the horizontal late, which bows the
    composed path up and left, the shape Material calls leaving vertically. */
const ARC_Y = 'cubic-bezier(0, 0, 0.2, 1)';
const ARC_X = 'cubic-bezier(0.8, 0, 0.6, 1)';

type Mode = 'straight' | 'arc';

const VERDICT: Record<Mode, string> = {
  straight: 'One timing for the whole move, so the card takes the diagonal between the corners.',
  arc: 'A timing per axis, the vertical spent early and the horizontal late, so the route bows.',
};

const EASE: Record<Mode, { x: string; y: string }> = {
  straight: { x: STRAIGHT, y: STRAIGHT },
  arc: { x: ARC_X, y: ARC_Y },
};

const ROUTE: Record<Mode, string> = {
  straight: `M ${SX} ${SY} L ${EX} ${EY}`,
  arc: `M ${SX} ${SY} Q ${SX} ${EY} ${EX} ${EY}`,
};

/**
 * Arc motion specimen: one card crossing between two corners in 900 ms, and a strip switch
 * between the arc and the straight diagonal it replaces. It used to draw both lanes side by
 * side; now one lane plays whichever route the switch selects (SPEC §5.1), and flipping it
 * restarts the trip from rest.
 *
 * The card is two nested elements, one transformed on each axis. Given one timing on both, the
 * composed route is the diagonal; given a timing per axis, the vertical spent early and the
 * horizontal late, it bows into Material's vertical-out arc. The route is drawn under the card
 * as a faint track, so its shape is readable at rest.
 *
 * The subject is the lane, track included, since the term names the curve rather than the card,
 * and it is the term only in the arc state, so identify refuses to pose the straight one.
 *
 * Both axes move on transitions, which `motion.css` gates, and the settle beat comes from the
 * stage's clock so a pose stops the trip where it stands (SPEC §6). `prefersReducedMotion` is
 * still asked directly, because with transitions off the reset and the trip would land in the
 * same tick. The card is absolutely placed inside a lane that already holds its size, so
 * nothing moves around it (SPEC §5).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  const card = `
    <span
      class="sp-surface"
      style="display: flex; align-items: center; justify-content: center; width: ${CARD_W}px; height: ${CARD_H}px;
             border-color: var(--sp-accent); background: var(--sp-accent-soft); font-size: 10px; font-weight: 600"
    >Card</span>`;

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="arc"
                    data-axis="Arc motion" data-term="arc">
        <button class="sp-segment" type="button" data-part="mode-straight" value="straight">Without</button>
        <button class="sp-segment" type="button" data-part="mode-arc" value="arc">With</button>
      </sp-segmented>

      <div class="sp-window" data-part="scene" data-state="rest" style="width: 260px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="replay">Replay</button>
        </div>

        <div
          data-part="lane-arc"
          data-subject
          data-mode="arc"
          data-pose="[data-mode=arc]"
          style="position: relative; width: ${LANE_W}px; height: ${LANE_H}px; margin: 12px auto 0; border-radius: 6px;
                 background: var(--sp-sunken); overflow: hidden"
        >
          <svg width="${LANE_W}" height="${LANE_H}" viewBox="0 0 ${LANE_W} ${LANE_H}" aria-hidden="true" style="display: block">
            <path data-part="route" d="${ROUTE.arc}" fill="none" stroke="var(--sp-muted)" stroke-width="1.6" stroke-dasharray="5 5" opacity="0.65" />
            <circle cx="${SX}" cy="${SY}" r="3" fill="var(--sp-muted)" />
            <circle cx="${EX}" cy="${EY}" r="3" fill="var(--sp-muted)" />
          </svg>
          <span
            data-part="card-x"
            style="position: absolute; left: ${EDGE}px; top: ${LANE_H - EDGE - CARD_H}px;
                   transform: translateX(0); transition: transform ${TRAVEL_MS}ms ${ARC_X} ${LEAD}ms"
          ><span
              data-part="card-y"
              style="display: block; transform: translateY(0); transition: transform ${TRAVEL_MS}ms ${ARC_Y} ${LEAD}ms"
            >${card}</span></span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="arc"
         style="margin: 0">${VERDICT.arc}</p>
    </div>
  `;

  const scene = part(root, 'scene');
  const lane = part(root, 'lane-arc');
  const route = part(root, 'route');
  const cardX = part(root, 'card-x');
  const cardY = part(root, 'card-y');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'arc';
  let settling: number | undefined;

  const send = (out: boolean) => {
    cardX.style.transform = `translateX(${out ? DX : 0}px)`;
    cardY.style.transform = `translateY(${out ? DY : 0}px)`;
  };

  const play = () => {
    clock.clearTimeout(settling);

    if (prefersReducedMotion(root)) {
      send(true);
      scene.dataset.state = 'landed';
      return;
    }

    // Back to the start with nothing to carry the card there, then a reflow so the reset
    // and the trip cannot be folded into one change.
    cardX.style.transition = 'none';
    cardY.style.transition = 'none';
    send(false);
    void cardX.offsetWidth;

    cardX.style.transition = `transform ${TRAVEL_MS}ms ${EASE[mode].x} ${LEAD}ms`;
    cardY.style.transition = `transform ${TRAVEL_MS}ms ${EASE[mode].y} ${LEAD}ms`;
    send(true);
    scene.dataset.state = 'travelling';
    settling = clock.setTimeout(
      () => {
        scene.dataset.state = 'landed';
      },
      LEAD + TRAVEL_MS + 60,
    );
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    lane.dataset.mode = mode;
    route.setAttribute('d', ROUTE[mode]);
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    play();
  });

  part(root, 'replay').addEventListener('click', play);
  play();
}
