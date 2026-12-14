import { icon } from '#src/kit/icons.ts';
import { part } from '#src/kit/parts.ts';
import type { DemoClock } from '#src/stage/clock.ts';
import '#src/kit/segmented.ts';

/**
 * Longer than a real typeahead would use (200 to 300 ms is the usual compromise),
 * because the wait itself is what there is to look at here.
 */
const DELAY_MS = 700;
const LOG_HEIGHT = 76;

type Mode = 'eager' | 'debounced';

const TITLE: Record<Mode, string> = { eager: 'Every keystroke', debounced: `Debounced ${DELAY_MS} ms` };

const VERDICT: Record<Mode, string> = {
  eager: 'The listener answers every keystroke, so one word typed is a call per letter.',
  debounced: 'Each keystroke restarts the wait, so the listener answers once, with the word the typing stopped on.',
};

/**
 * Debounce specimen: one field, one listener with a log, and a strip switch between the
 * debounced listener, which restarts its wait on each keystroke and answers once, and an
 * eager one that answers every keystroke. It used to draw both logs side by side; now one
 * log shows whichever listener the switch selects (SPEC §5.1), and flipping it clears the
 * field and the log so the next burst starts from nothing.
 *
 * The subject is the log, since that panel is the only place the technique is visible, and
 * it is the term only while debounced, so identify refuses to pose the eager listener.
 *
 * The counter is not requests. It is a drawing of requests, since a specimen makes no
 * network calls (SPEC §5), and the wait is measured on the clock the stage hands the demo
 * so a pose cannot let it fire mid-inspection (SPEC §6). The panel title is what a request
 * log labels its own lane.
 */
export function mount(root: HTMLElement, clock: DemoClock): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="debounced"
                    data-axis="Debounce" data-term="debounced">
        <button class="sp-segment" type="button" data-part="mode-eager" value="eager">Without</button>
        <button class="sp-segment" type="button" data-part="mode-debounced" value="debounced">With</button>
      </sp-segmented>

      <div class="sp-frame" style="width: 320px; height: 258px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Search cities</span>
        </div>
        <div class="sp-body" style="display: flex; flex-direction: column; gap: 12px">
          <div class="sp-row sp-context" style="gap: 8px">
            ${icon('search')}
            <input class="sp-input" data-part="query" type="text" aria-label="Search cities" placeholder="Type a city" />
          </div>
          <div class="sp-surface" data-part="log" data-fired="0" data-subject data-mode="debounced" data-pose="[data-mode=debounced]"
               style="display: flex; flex-direction: column; gap: 6px; padding: 8px 10px">
            <div class="sp-row sp-row--between">
              <span class="sp-label" data-part="title">${TITLE.debounced}</span>
              <span class="sp-text" data-part="count" style="width: 62px; text-align: right">0 calls</span>
            </div>
            <div class="sp-scroll sp-stack" data-part="lines" style="height: ${LOG_HEIGHT}px; gap: 3px"></div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="debounced"
         style="margin: 0">${VERDICT.debounced}</p>
    </div>
  `;

  const query = part(root, 'query') as HTMLInputElement;
  const log = part(root, 'log');
  const lines = part(root, 'lines');
  const count = part(root, 'count');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'debounced';
  let fired = 0;
  let pending: number | undefined;

  const record = (value: string) => {
    fired += 1;
    log.dataset.fired = String(fired);
    count.textContent = `${fired} call${fired === 1 ? '' : 's'}`;
    const line = document.createElement('span');
    line.className = 'sp-text';
    line.style.fontSize = '12px';
    line.textContent = `q=${value}`;
    lines.append(line);
    lines.scrollTop = lines.scrollHeight;
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    clock.clearTimeout(pending);
    pending = undefined;
    fired = 0;
    query.value = '';
    lines.replaceChildren();
    count.textContent = '0 calls';
    log.dataset.fired = '0';
    log.dataset.mode = mode;
    part(root, 'title').textContent = TITLE[mode];
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });

  query.addEventListener('input', () => {
    const value = query.value.trim();
    if (value === '') return;
    if (mode === 'eager') {
      record(value);
      return;
    }
    // The whole term: the pending answer is thrown away and the wait starts over, so
    // only a gap in the typing can let one through.
    clock.clearTimeout(pending);
    pending = clock.setTimeout(() => {
      pending = undefined;
      record(value);
    }, DELAY_MS);
  });
}
