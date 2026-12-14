import { prefersReducedMotion } from '#src/kit/motion.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

type Mode = 'refused' | 'autoplay';
type State = 'blocked' | 'playing';

const VERDICT: Record<Mode, string> = {
  refused: 'Asked to start with sound, the browser refuses until the viewer presses play.',
  autoplay: 'Asked to start muted, the browser grants it: the clip plays on its own, no gesture needed.',
};

/** Seconds of clip, and the stage tick that stands for one of them. */
const TOTAL = 48;
const TICK_MS = 240;
/** Where the parked reduced-motion still sits, in seconds. */
const PARKED = 19;

const PLAY_GLYPH = `
  <svg viewBox="0 0 24 24" aria-hidden="true" style="width: 22px; height: 22px; fill: currentcolor; stroke: none">
    <path d="M8 5.2 18.4 12 8 18.8z" />
  </svg>`;

const timecode = (seconds: number): string => `0:${String(Math.floor(seconds)).padStart(2, '0')}`;

/**
 * Autoplay specimen: one clip, and a strip switch between the request the browser grants
 * (muted, already playing at mount) and the one it refuses (sound on, waiting for the
 * gesture that would allow it). It used to draw the two tiles side by side; now the switch
 * changes the request made of one player (SPEC §5.1).
 *
 * The refusal is PORTRAYED rather than borrowed from a real media element: synthesized
 * events grant no user activation, so a genuine `<video>` here would be refused for
 * reasons the reader could not see and could not be promised.
 *
 * The subject is the picture, the term only while it plays unasked, so identify refuses to
 * pose the refused state. The play glyph reaches a state rather than flipping one (SPEC §8):
 * it only ever starts playback. The badge inside the picture reports refused, muted or
 * sounding, which is the only place a real player states it.
 *
 * The clip runs on the stage clock, so a reader who asked for less motion gets the still
 * the term itself owes them: parked mid-clip, with nothing moving.
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="autoplay"
                    data-axis="Autoplay" data-term="autoplay">
        <button class="sp-segment" type="button" data-part="mode-refused" value="refused">Without</button>
        <button class="sp-segment" type="button" data-part="mode-autoplay" value="autoplay">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 260px; padding: 12px">
        <div style="display: flex; flex-direction: column; gap: 6px">
          <span class="sp-label sp-context" style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis">Harbour at dusk</span>
          <div
            data-part="picture"
            data-subject
            data-mode="autoplay"
            data-pose="[data-mode=autoplay]"
            data-state="playing"
            style="position: relative; height: 140px; border-radius: 6px; overflow: hidden;
                   background: linear-gradient(165deg, #1f3d3a 0%, #3f7d6e 52%, #cfe0c8 100%)"
          >
            <div aria-hidden="true" style="position: absolute; inset: 0; overflow: hidden">
              <div style="position: absolute; right: 24px; top: 14px; width: 28px; height: 28px; border-radius: 50%; background: #f7e6bb; opacity: 0.72"></div>
              <div style="position: absolute; left: -26px; right: 46%; bottom: 30px; height: 56px; border-radius: 50% 50% 0 0; background: rgb(12 20 30 / 0.55)"></div>
              <div style="position: absolute; left: 40%; right: -30px; bottom: 30px; height: 42px; border-radius: 50% 50% 0 0; background: rgb(12 20 30 / 0.4)"></div>
              <div style="position: absolute; left: 0; right: 0; bottom: 0; height: 44px; background: rgb(8 12 18 / 0.42)"></div>
            </div>

            <div
              data-part="boat"
              aria-hidden="true"
              style="position: absolute; bottom: 30px; left: 6%; width: 22px; height: 9px; border-radius: 1px 1px 7px 7px;
                     background: #f1eddc; box-shadow: 0 1px 3px rgb(8 12 18 / 0.5); transition: left 0.22s linear"
            ></div>

            <span
              data-part="badge"
              style="position: absolute; left: 8px; top: 8px; padding: 2px 7px; border-radius: 999px;
                     background: rgb(8 12 18 / 0.68); color: #ffffff; font-size: 11px; font-weight: 500; white-space: nowrap"
            ></span>

            <div
              data-part="overlay"
              hidden
              style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none"
            >
              <button
                type="button"
                data-part="play"
                aria-label="Play with sound"
                style="display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; padding: 0 0 0 2px;
                       border: 0; border-radius: 50%; background: rgb(8 12 18 / 0.66); color: #ffffff; cursor: pointer; pointer-events: auto"
              >${PLAY_GLYPH}</button>
            </div>

            <div class="sp-row" style="position: absolute; left: 8px; right: 8px; bottom: 8px; gap: 6px">
              <span data-part="time" style="flex: 0 0 auto; color: #ffffff; font-size: 11px; font-variant-numeric: tabular-nums">0:00</span>
              <div
                class="sp-progress"
                data-part="track"
                style="--sp-value: 0%; flex: 1 1 0; min-width: 0; height: 4px; background: rgb(255 255 255 / 0.3)"
              >
                <div class="sp-progress-fill"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="autoplay"
         style="margin: 0">${VERDICT.autoplay}</p>
    </div>
  `;

  const reduced = prefersReducedMotion(root);
  const picture = part(root, 'picture');
  const overlay = part(root, 'overlay');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'autoplay';
  let state: State = 'playing';
  let at = reduced ? PARKED : 0;

  const badge = (): string => {
    if (state === 'blocked') return 'Refused: sound';
    return mode === 'autoplay' ? 'Playing, muted' : 'Playing, sound on';
  };

  const draw = () => {
    picture.dataset.state = state;
    overlay.hidden = state !== 'blocked';
    part(root, 'time').textContent = timecode(at);
    part(root, 'track').style.setProperty('--sp-value', `${(at / TOTAL) * 100}%`);
    part(root, 'boat').style.left = `${6 + (at / TOTAL) * 78}%`;
    part(root, 'badge').textContent = badge();
  };

  const advance = () => {
    if (state === 'playing') {
      at = Math.min(at + 1, TOTAL);
      draw();
    }
    clock.setTimeout(advance, TICK_MS);
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    picture.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    // A fresh request each time: granted from the top, or refused at the start.
    state = mode === 'autoplay' ? 'playing' : 'blocked';
    at = reduced && state === 'playing' ? PARKED : 0;
    draw();
  });

  /** The gesture the policy was waiting for. It grants, and never takes back. */
  part(root, 'play').addEventListener('click', () => {
    state = 'playing';
    if (reduced) at = PARKED;
    draw();
  });

  draw();
  if (!reduced) clock.setTimeout(advance, TICK_MS);
}
