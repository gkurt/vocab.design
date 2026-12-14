import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'fixed' | 'nested';

type Stop = { key: string; state: string; line: string };

/** Every stop Tab visits in each build, in order, with the line a reader speaks on arrival. */
const STOPS: Record<Mode, Stop[]> = {
  nested: [
    { key: 'card-nested', state: 'swallowed', line: 'link, “Northern lights tour, 3 nights from £480, Save”' },
    { key: 'save-nested', state: 'inner', line: 'button, “Save”, still inside that link' },
  ],
  fixed: [
    { key: 'link-fixed', state: 'link', line: 'link, “Northern lights tour”' },
    { key: 'save-fixed', state: 'button', line: 'button, “Save”' },
  ],
};

const VERDICT: Record<Mode, string> = {
  nested: 'One name for two controls, and the second stop adds nothing a reader can act on.',
  fixed: 'Two controls, two names, two stops, and the card is still clickable end to end.',
};

const RESULTS = {
  none: 'nothing pressed yet',
  hijacked: 'Save ran, then the link opened the tour. One press, two actions.',
  saved: 'Saved. The link never heard the press.',
  opened: 'Opened the tour.',
} as const;

/**
 * Nested interactive specimen: the clickable card, and a switch between the card written the
 * obvious way, with a real button inside the card's own link, and the card-action version
 * where the button is a sibling and the link is stretched over the card by a layer of its
 * own. It used to draw both cards side by side; now the two builds are layers in one box and
 * the exhibit's switch, drawn by the stage in the strip, shows one (SPEC §5.1).
 *
 * The subject is the card, and it is only the term when nested, so identify refuses to pose
 * the fixed state and resets to the mount state. The readout row is instrumentation.
 *
 * Both builds are real elements rather than pictures of them, because the nesting is the
 * term: the press on the inner button genuinely bubbles to the link that encloses it, and
 * the demo only reports what the DOM did. The ring is the demo's own simulated focus, so Tab
 * here never moves real focus (SPEC §7); both layers are one size and the rows keep their
 * room from mount, so switching or a longer line moves nothing (SPEC §5). Switching starts
 * the walk again at the card's first stop.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="nested"
                    data-axis="Nested interactive" data-term="nested">
        <button class="sp-segment" type="button" data-part="mode-fixed" value="fixed">Without</button>
        <button class="sp-segment" type="button" data-part="mode-nested" value="nested">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 452px; padding: 14px 16px">
        <div data-part="card" data-subject data-mode="nested" data-pose="[data-mode=nested]" style="width: 260px; margin: 0 auto">
          <a class="sp-surface" href="#" data-part="card-nested"
             style="display: block; height: 104px; padding: 10px; color: inherit; text-decoration: none">
            <span class="sp-text sp-text--ink" style="display: block; font-size: 13px; font-weight: 600">Northern lights tour</span>
            <span class="sp-text" style="display: block; margin-top: 2px; font-size: 11px">3 nights from £480</span>
            <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="save-nested"
                    style="margin-top: 10px">Save</button>
          </a>
          <div class="sp-surface" data-part="card-fixed" hidden style="position: relative; height: 104px; padding: 10px">
            <a href="#" data-part="link-fixed" style="font-size: 13px; font-weight: 600; color: inherit; text-decoration: none">
              Northern lights tour
              <span data-part="stretch" style="position: absolute; inset: 0"></span>
            </a>
            <span class="sp-text" style="display: block; margin-top: 2px; font-size: 11px">3 nights from £480</span>
            <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="save-fixed"
                    style="position: relative; z-index: 1; margin-top: 10px">Save</button>
          </div>
        </div>

        <span class="sp-text sp-text--ink" data-stage-announce data-part="announced" data-state="swallowed"
              style="font-size: 11px; white-space: nowrap"></span>

        <div class="sp-row sp-row--between sp-context" style="margin-top: 10px; height: 18px">
          <span class="sp-label">One press</span>
          <span class="sp-text sp-text--ink" data-part="result" data-state="none"
                style="font-size: 11px; white-space: nowrap">${RESULTS.none}</span>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="nested"
         style="margin: 0; font-size: 11px; white-space: nowrap">${VERDICT.nested}</p>
    </div>
  `;

  const card = part(root, 'card');
  const nested = part(root, 'card-nested');
  const fixed = part(root, 'card-fixed');
  const announced = part(root, 'announced');
  const result = part(root, 'result');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'nested';
  let at = 0;

  const ring = (index: number) => {
    const stops = STOPS[mode];
    at = (index + stops.length) % stops.length;
    const current = stops[at];
    if (!current) return;
    for (const stop of [...STOPS.nested, ...STOPS.fixed]) flag(part(root, stop.key), 'data-sim-focus', stop.key === current.key);
    announced.dataset.state = current.state;
    announced.textContent = current.line;
  };

  const report = (state: keyof typeof RESULTS) => {
    result.dataset.state = state;
    result.textContent = RESULTS[state];
  };

  ring(0);

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    card.dataset.mode = mode;
    nested.hidden = mode !== 'nested';
    fixed.hidden = mode === 'nested';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    report('none');
    ring(0);
  });

  // The card is a link, so every press inside it reaches the link as well. Reported from
  // the bubble, which is the failure itself rather than a claim about it.
  nested.addEventListener('click', (event) => {
    event.preventDefault();
    report('hijacked');
  });

  part(root, 'link-fixed').addEventListener('click', (event) => {
    event.preventDefault();
    report('opened');
  });
  part(root, 'save-fixed').addEventListener('click', (event) => {
    event.stopPropagation();
    report('saved');
  });

  root.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') ring(at + 1);
  });
}
