import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/** Every stop in the page, in the order Tab would visit them. */
const PAGE_BEFORE = ['stop-home'];
const TOOLS = [
  { key: 'stop-zoom-in', label: 'Zoom in' },
  { key: 'stop-zoom-out', label: 'Zoom out' },
  { key: 'stop-reset', label: 'Reset' },
];
const INSIDE = TOOLS.map((tool) => tool.key);
const HATCH = 'stop-leave';
const PAGE_AFTER = ['stop-continue', 'stop-help'];

const VERDICTS = {
  trapped: 'Tab cycles inside the plug-in. Continue is unreachable. WCAG 2.1.2.',
  escapable: 'Escape leaves the plug-in, and Tab walks on to Continue.',
} as const;

type Mode = keyof typeof VERDICTS;

/**
 * Keyboard trap specimen: Tab walks into an embedded plug-in and then goes round its three
 * controls forever, so Continue below it is unreachable. The second state gives the same
 * plug-in the exit the criterion asks for, a visible one and a documented key, and the
 * walk leaves.
 *
 * The subject is the plug-in panel: the term names the region focus cannot get out of, and
 * pointing identify at the fix would be pointing it at a different term. The page around
 * it and the label above it are scenery (SPEC §5). The two states used to be picked by a
 * pair of chips drawn inside the scene; they are the exhibit's switch now, drawn by the
 * stage in the strip (SPEC §5.1), and the plug-in is only the term while trapped, so
 * identify refuses to pose the escapable state.
 *
 * Nothing in this specimen is focusable, on purpose and twice over. A real trap here would
 * strand the reader who took the stage over, which is the one bug this site must not ship;
 * and the ring has to be the demo's own, because a real focusable would also be walked by
 * the stage's simulated focus (SPEC §7) and two rings would be crossing the same scene.
 * So every control in the scene is a picture of a control, the ring is the specimen's, and
 * Tab, Escape, and the switch only ever move it. The escape hatch keeps its room from mount
 * whether it is shown or not, so revealing it moves nothing (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  const stop = (key: string, label: string) => `<span class="sp-chip" data-part="${key}">${label}</span>`;

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="trapped"
                    data-axis="Keyboard trap" data-term="trapped">
        <button class="sp-segment" type="button" data-part="mode-escapable" value="escapable">Without</button>
        <button class="sp-segment" type="button" data-part="mode-trapped" value="trapped">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 424px">
        <div class="sp-surface sp-context" style="padding: 8px; background: var(--sp-sunken)">
          <div class="sp-row">${stop('stop-home', 'Dashboard')}</div>
        </div>
        <span class="sp-label sp-context" data-part="caption" style="display: block; margin-top: 10px">Embedded plug-in</span>
        <div class="sp-surface" data-part="widget" data-subject data-pose="[data-mode=trapped]" data-mode="trapped" style="margin-top: 4px; padding: 10px 12px">
          <div class="sp-row" style="gap: 6px">
            ${TOOLS.map((tool) => stop(tool.key, tool.label)).join('')}
          </div>
          <div class="sp-row" style="height: 25px; margin-top: 6px; gap: 8px">
            <span class="sp-row" data-part="hatch" style="gap: 8px" hidden>
              ${stop(HATCH, 'Leave chart')}
              <span class="sp-text" style="font-size: 11px">Press Escape to leave</span>
            </span>
          </div>
        </div>
        <div class="sp-surface sp-context" style="margin-top: 10px; padding: 8px; background: var(--sp-sunken)">
          <div class="sp-row" style="gap: 6px">${stop('stop-continue', 'Continue')}${stop('stop-help', 'Help')}</div>
        </div>
        <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="trapped" style="margin: 10px 0 0; font-size: 11px; height: 18px; white-space: nowrap">
          ${VERDICTS.trapped}
        </p>
      </div>
    </div>
  `;

  const widget = part(root, 'widget');
  const hatch = part(root, 'hatch');
  const verdict = part(root, 'verdict');

  let mode: Mode = 'trapped';
  let at = 'stop-home';

  const order = () => [...PAGE_BEFORE, ...INSIDE, ...(mode === 'escapable' ? [HATCH] : []), ...PAGE_AFTER];

  const ring = (key: string) => {
    at = key;
    for (const el of root.querySelectorAll('[data-part^="stop-"]')) flag(el, 'data-sim-focus', el.getAttribute('data-part') === key);
  };

  const setMode = (next: Mode) => {
    mode = next;
    widget.dataset.mode = next;
    hatch.hidden = next === 'trapped';
    verdict.dataset.mode = next;
    verdict.textContent = VERDICTS[next];
    // The hatch cannot keep a ring it is about to stop showing.
    if (next === 'trapped' && at === HATCH) ring('stop-reset');
  };

  ring('stop-home');

  part(root, 'mode').addEventListener('change', (event) => setMode((event as CustomEvent<string>).detail as Mode));
  // The visible exit is the other half of the fix: pointing at it works in both registers.
  part(root, HATCH).addEventListener('click', () => ring('stop-continue'));

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      // The trap: inside the plug-in, the next stop is always another one of its own.
      if (mode === 'trapped' && INSIDE.includes(at)) {
        ring(INSIDE[(INSIDE.indexOf(at) + 1) % INSIDE.length] ?? at);
        return;
      }
      const stops = order();
      ring(stops[(stops.indexOf(at) + 1) % stops.length] ?? at);
      return;
    }
    // Undocumented and unhandled in the shipped state, which is the whole of the failure.
    if (event.key === 'Escape' && mode === 'escapable' && (INSIDE.includes(at) || at === HATCH)) ring('stop-continue');
  });
}
