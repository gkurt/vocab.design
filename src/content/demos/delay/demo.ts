import { flag, part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

/** The window the timeline draws, and the wait the label actually holds. */
const DELAY_MS = 600;
/** The strip covers a second of time, so the delay occupies the first 60 percent of it. */
const WINDOW_PERCENT = 60;

type Mode = 'instant' | 'delayed';

const PHASES: Record<string, string> = {
  idle: 'Idle',
  waiting: `Waiting ${DELAY_MS} ms`,
  shown: 'Shown',
};

const VERDICT: Record<Mode, string> = {
  instant: 'The label answers the hover the moment the pointer lands, including a pointer only passing through.',
  delayed: `The label holds the hover for ${DELAY_MS} ms first, so only a pointer that stays gets it.`,
};

/**
 * Delay specimen: one control with a label behind it, and a strip switch between a label
 * that holds the hover for 600 ms and one that answers the instant the pointer lands. It used
 * to draw two controls side by side; now the switch changes the one control's wait (SPEC
 * §5.1). The timeline below draws the wait as a window with both of its ends marked, so the
 * delay is a measured stretch of time; with no delay the window has nothing to draw.
 *
 * The subject is the tooltip, the term only while it waits, so identify refuses to pose the
 * instant state. The wait is measured on the stage's clock, which is what lets identify pose
 * the specimen with the label up instead of watching it appear underneath the reader (SPEC
 * §6). The tooltip is drawn out of flow into room reserved for it, so it cannot move the
 * control it belongs to (SPEC §5), and the timeline's marks keep their room in both states.
 *
 * `data-loop="keep"`: every hover here undoes itself on leave and the pass ends back on the
 * delayed state, so attract iterations reuse this tree instead of rebuilding it under a
 * reader inspecting it.
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app" data-loop="keep">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="delayed"
                    data-axis="Delay" data-term="delayed">
        <button class="sp-segment" type="button" data-part="mode-instant" value="instant">Without</button>
        <button class="sp-segment" type="button" data-part="mode-delayed" value="delayed">With</button>
      </sp-segmented>

      <div class="sp-window" style="position: relative; width: 380px">
        <div class="sp-row" style="margin-top: 4px">
          <button class="sp-button sp-button--ghost sp-button--sm sp-context" type="button" data-part="target">Duplicate</button>
        </div>

        <!-- Room the label is drawn into, so nothing below it moves when it arrives. -->
        <div style="height: 36px"></div>

        <div class="sp-stack sp-context" data-part="timeline" data-phase="idle" style="gap: 8px">
          <div style="position: relative; width: 336px; height: 30px">
            <span style="position: absolute; left: 0; right: 0; top: 8px; height: 2px; border-radius: 1px; background: var(--sp-line)"></span>
            <span
              data-part="window"
              style="position: absolute; left: 0; top: 4px; width: ${WINDOW_PERCENT}%; height: 10px; border-radius: 5px;
                     background: var(--sp-accent-soft); border: 1px solid var(--sp-accent)"
            ></span>
            <span style="position: absolute; left: 0; top: 1px; width: 2px; height: 16px; background: var(--sp-muted)"></span>
            <span data-part="end-tick" style="position: absolute; left: ${WINDOW_PERCENT}%; top: 1px; width: 2px; height: 16px; background: var(--sp-muted)"></span>
            <span class="sp-label" data-part="start-label" style="position: absolute; left: 0; top: 19px; font-size: 10px">0 ms · pointer in</span>
            <span class="sp-label" data-part="end-label" style="position: absolute; left: ${WINDOW_PERCENT}%; top: 19px; font-size: 10px">${DELAY_MS} ms · label shown</span>
          </div>
          <span class="sp-label" data-part="phase" style="min-height: 16px; white-space: nowrap">${PHASES.idle}</span>
        </div>

        <span class="sp-tooltip" data-part="tip" data-subject data-mode="delayed" data-pose="[data-mode=delayed]"
              role="tooltip" id="sp-delay-tip">Duplicate this page</span>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="delayed"
         style="margin: 0">${VERDICT.delayed}</p>
    </div>
  `;

  const timeline = part(root, 'timeline');
  const phase = part(root, 'phase');
  const trigger = part(root, 'target');
  const tip = part(root, 'tip');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'delayed';
  let pending: number | undefined;

  const say = (name: keyof typeof PHASES) => {
    timeline.dataset.phase = name;
    phase.textContent = PHASES[name] ?? '';
  };

  /**
   * Anchored once, on the mount that will be measured: a tooltip is laid out even while it
   * is invisible, so the label can be placed before it is asked for and no reveal has to
   * measure anything (SPEC §5, and the measurement gotcha).
   */
  const center = trigger.offsetLeft + trigger.offsetWidth / 2;
  const left = Math.max(center - tip.offsetWidth / 2, 0);
  tip.style.left = `${left}px`;
  tip.style.top = `${trigger.offsetTop + trigger.offsetHeight + 8}px`;
  tip.style.setProperty('--sp-arrow-x', `${center - left}px`);

  const hide = () => {
    clock.clearTimeout(pending);
    pending = undefined;
    trigger.removeAttribute('aria-describedby');
    flag(tip, 'data-open', false);
    say('idle');
  };

  const reveal = () => {
    pending = undefined;
    trigger.setAttribute('aria-describedby', tip.id);
    flag(tip, 'data-open', true);
    say('shown');
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    hide();
    tip.dataset.mode = mode;
    const wait = mode === 'delayed' ? 'visible' : 'hidden';
    for (const name of ['window', 'end-tick', 'end-label']) part(root, name).style.visibility = wait;
    part(root, 'start-label').textContent = mode === 'delayed' ? '0 ms · pointer in' : '0 ms · pointer in, label shown';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  trigger.addEventListener('pointerenter', () => {
    if (mode === 'instant') {
      reveal();
      return;
    }
    clock.clearTimeout(pending);
    say('waiting');
    pending = clock.setTimeout(reveal, DELAY_MS);
  });

  trigger.addEventListener('pointerleave', hide);
}
