import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';
import type { DemoClock } from '#src/stage/clock.ts';

/**
 * Slower than a real scroll handler would run (16 to 100 ms is the usual range), because
 * the gap between events and answers is the thing to look at here.
 */
const INTERVAL_MS = 300;
const FEED_HEIGHT = 88;

const ROWS = [
  'Mara opened a ticket',
  'Build 4182 passed',
  'Sam left a comment',
  'Deploy to staging',
  'Ola renamed a branch',
  'Build 4183 passed',
  'Kit updated a token',
  'Sam closed a ticket',
  'Build 4184 queued',
  'Mara joined the call',
];

type Mode = 'raw' | 'throttled';

const VERDICT: Record<Mode, string> = {
  throttled: `Throttled to ${INTERVAL_MS} ms: the first scroll event is answered at once, the rest inside each interval are absorbed, and the last is answered when it runs out.`,
  raw: 'Every scroll event is answered, dozens of them for one flick of the wheel, and each one runs the handler again.',
};

/**
 * Throttle specimen: one scroller, one listener with a readout, and a strip switch between
 * throttling that listener (the term, and the mount state) and letting it answer every
 * event. It used to draw two listeners' readouts side by side. Switching mode zeroes the
 * count and leaves the scroller where it is. The subject is the handler's readout, for the
 * same reason it is in the debounce specimen: the scroller is the input, not the term.
 *
 * `data-capped` is the claim the term makes, stated as an attribute so a choreography can
 * prove it: more events arrived than answers went out. It is robust in a way a count is
 * not, since the number of ticks a burst produces depends on how long the burst took, and
 * a scripted scroll is timed by the player rather than by the demo.
 *
 * Both edges are here, which is what a throttle usually means in practice: the first event
 * is answered at once, and the last one is answered after the interval so the readout is
 * not left holding a stale position. The trailing timer is the stage's, so a pose cannot let
 * it fire mid-inspection (SPEC §6).
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  const rows = ROWS.map(
    (text) => `
      <li class="sp-list-item">
        <span class="sp-avatar">${text.slice(0, 1)}</span>
        <span class="sp-grow sp-text sp-text--ink">${text}</span>
      </li>`,
  ).join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="throttled"
                    data-axis="Throttle" data-term="throttled">
        <button class="sp-segment" type="button" data-part="mode-raw" value="raw">Without</button>
        <button class="sp-segment" type="button" data-part="mode-throttled" value="throttled">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 232px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Activity</span>
        </div>
        <div class="sp-body" style="display: flex; flex-direction: column; gap: 12px">
          <ul class="sp-scroll sp-list sp-surface sp-context" data-part="feed" style="height: ${FEED_HEIGHT}px; padding: 0 4px">
            ${rows}
          </ul>
          <div class="sp-surface sp-row sp-row--between" data-part="handler" data-subject data-mode="throttled"
               data-pose="[data-mode=throttled]" data-calls="0" style="padding: 8px 10px">
            <span class="sp-text sp-text--ink" data-part="value" style="font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums">top 0px</span>
            <span class="sp-text" data-part="count" style="width: 80px; text-align: right">0 calls</span>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="throttled"
         style="margin: 0">${VERDICT.throttled}</p>
    </div>
  `;

  const feed = part(root, 'feed');
  const handler = part(root, 'handler');
  const count = part(root, 'count');
  const value = part(root, 'value');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'throttled';
  let events = 0;
  let ticks = 0;
  let lastTick = 0;
  let trailing: number | undefined;

  const record = () => {
    handler.dataset.calls = String(ticks);
    count.textContent = `${ticks} call${ticks === 1 ? '' : 's'}`;
    value.textContent = `top ${Math.round(feed.scrollTop)}px`;
  };

  const sample = () => {
    lastTick = performance.now();
    ticks += 1;
    record();
    flag(handler, 'data-live', true);
    flag(handler, 'data-capped', events > ticks);
  };

  feed.addEventListener('scroll', () => {
    events += 1;
    if (mode === 'raw') return sample();
    flag(handler, 'data-capped', events > ticks);

    // The whole term: an event inside the interval is not answered, it is absorbed. The
    // last one absorbed gets its answer when the interval runs out, so the readout ends
    // up holding the position the scroll finished at rather than the one it passed.
    const since = performance.now() - lastTick;
    if (since >= INTERVAL_MS) {
      clock.clearTimeout(trailing);
      trailing = undefined;
      sample();
      return;
    }
    if (trailing !== undefined) return;
    trailing = clock.setTimeout(() => {
      trailing = undefined;
      sample();
    }, INTERVAL_MS - since);
  });

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    clock.clearTimeout(trailing);
    trailing = undefined;
    events = 0;
    ticks = 0;
    lastTick = 0;
    record();
    flag(handler, 'data-live', false);
    flag(handler, 'data-capped', false);
    handler.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
