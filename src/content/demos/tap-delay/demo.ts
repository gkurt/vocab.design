import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/** The window the old browsers held open, drawn on a ruler that runs to 400 ms. */
const DELAY_MS = 300;
const SPAN_MS = 400;
const RULER = 170;
const TICK_MS = 20;
const PX_PER_MS = RULER / SPAN_MS;

type Mode = 'instant' | 'delayed';

const DELAY: Record<Mode, number> = { delayed: DELAY_MS, instant: 0 };

const VERDICT: Record<Mode, string> = {
  delayed: 'A zoomable page with no touch-action rule: the browser holds every tap for 300 ms before it dispatches the click.',
  instant: 'With touch-action: manipulation, double tap to zoom is off, so the click is dispatched the moment the finger lands.',
};

const ruler = (clickAt: number) => `
  <span
    class="sp-label"
    style="position: absolute; left: ${clickAt}px; top: 0; font-size: 10px; white-space: nowrap; transform: translateX(${clickAt === 0 ? '0' : '-50%'})"
  >click ${Math.round(clickAt / PX_PER_MS)} ms</span>
  <span style="position: absolute; left: ${clickAt}px; top: 14px; width: 1px; height: 8px; background: var(--sp-muted)"></span>
  <span
    data-part="pip"
    style="position: absolute; left: ${clickAt - 3}px; top: 21px; width: 7px; height: 7px; border-radius: 50%; background: var(--sp-accent); opacity: 0; transition: opacity 0.12s"
  ></span>
  <span style="position: absolute; left: 0; right: 0; top: 22px; height: 5px; border-radius: 3px; background: var(--sp-sunken)"></span>
  <span
    data-part="fill"
    style="position: absolute; left: 0; top: 22px; width: 0; height: 5px; border-radius: 3px; background: var(--sp-accent)"
  ></span>
  <span style="position: absolute; left: 0; top: 27px; width: 1px; height: 8px; background: var(--sp-muted)"></span>
  <span class="sp-label" style="position: absolute; left: 0; top: 34px; font-size: 10px">tap</span>
  <span class="sp-label" style="position: absolute; right: 0; top: 34px; font-size: 10px">${SPAN_MS} ms</span>`;

/**
 * Tap delay specimen: one button with a ruler running to 400 ms beneath it, and a strip
 * switch between the old rule (the term, and the mount state) and the current one. It used
 * to draw the two buttons side by side. Under the old rule a tap starts a real countdown on
 * the stage's clock and the click is not dispatched until it finishes; under the current
 * one it fires as the finger lands.
 *
 * The subject is the button. The ruler is the measurement, not the term: what the word names
 * is a control whose activation waits, so the button is the narrowest element that has the
 * delay. The ruler's labels (tap, click 300 ms, 400 ms) are the axis of an instrument this
 * demo really draws.
 *
 * The countdown is a clock timer rather than a transition, so a pose freezes it mid-wait and
 * the fill reads as the milliseconds it stands for. Every readout holds its width and the
 * fills are absolutely placed, so a tap or a flip moves nothing (SPEC §5).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="delayed"
                    data-axis="Tap delay" data-term="delayed">
        <button class="sp-segment" type="button" data-part="mode-instant" value="instant">Without</button>
        <button class="sp-segment" type="button" data-part="mode-delayed" value="delayed">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 210px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Shop</span>
          <span class="sp-text" data-part="readout" style="width: 268px; text-align: right; white-space: nowrap">No tap yet</span>
        </div>
        <div class="sp-body" style="display: flex; justify-content: center">
          <div class="sp-surface" style="display: flex; flex-direction: column; align-items: center; gap: 14px; width: 202px; padding: 14px 12px">
            <button class="sp-button" type="button" data-part="button" data-subject data-mode="delayed"
                    data-pose="[data-mode=delayed]" data-delay="none" style="width: 100%">Add to cart</button>
            <div class="sp-context" data-part="ruler" style="position: relative; width: ${RULER}px; height: 50px"></div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="delayed"
         style="margin: 0">${VERDICT.delayed}</p>
    </div>
  `;

  const button = part(root, 'button');
  const scale = part(root, 'ruler');
  const readout = part(root, 'readout');
  const verdict = part(root, 'verdict');

  let mode: Mode = 'delayed';
  let timer: number | undefined;
  let elapsed = 0;

  const say = (text: string) => {
    readout.textContent = text;
  };

  const reset = () => {
    clock.clearTimeout(timer);
    timer = undefined;
    elapsed = 0;
    button.removeAttribute('data-fired');
    button.dataset.delay = 'none';
    part(root, 'fill').style.width = '0';
    part(root, 'pip').style.opacity = '0';
  };

  const fire = (delay: number, text: string) => {
    button.setAttribute('data-fired', '');
    button.dataset.delay = String(delay);
    part(root, 'pip').style.opacity = '1';
    say(text);
  };

  const tick = () => {
    elapsed += TICK_MS;
    part(root, 'fill').style.width = `${Math.min(elapsed, DELAY_MS) * PX_PER_MS}px`;
    if (elapsed >= DELAY_MS) {
      timer = undefined;
      return fire(DELAY_MS, `Click dispatched ${DELAY_MS} ms after the tap`);
    }
    timer = clock.setTimeout(tick, TICK_MS);
  };

  button.addEventListener('click', () => {
    reset();
    // Nothing to disambiguate under the current rule, so the click is the touch.
    if (mode === 'instant') return fire(0, 'Click dispatched with the tap');
    say(`Tapped, holding ${DELAY_MS} ms`);
    timer = clock.setTimeout(tick, TICK_MS);
  });

  const apply = (next: Mode) => {
    mode = next;
    clock.clearTimeout(timer);
    timer = undefined;
    scale.innerHTML = ruler(DELAY[next] * PX_PER_MS);
    reset();
    say('No tap yet');
    button.dataset.mode = next;
    verdict.dataset.mode = next;
    verdict.textContent = VERDICT[next];
  };

  part(root, 'mode').addEventListener('change', (event) => {
    apply((event as CustomEvent<string>).detail as Mode);
  });

  apply('delayed');
}
