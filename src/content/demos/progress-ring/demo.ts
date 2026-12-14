import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const SIZE = 96;
const STROKE = 9;
const R = (SIZE - STROKE) / 2;
const C = 2 * Math.PI * R;

const STEPS = [25, 60, 100];
const START = 25;

type Mode = 'indeterminate' | 'determinate';

const VERDICT: Record<Mode, string> = {
  determinate: 'The arc covers exactly the share of the export that is done, and the number inside says the same share.',
  indeterminate: 'No denominator: a fixed arc that pulses and only says work is under way. The honest control when the total is unknown.',
};

/**
 * Progress ring specimen: an export reporting itself around a circle. It used to draw the
 * indeterminate twin beside it; now one ring and a strip switch between the determinate
 * ring (the term, and the mount state) and the indeterminate one it is mistaken for.
 *
 * The subject is the ring widget, the track with its arc and the number inside it. Both
 * treatments are layers inside its one fixed box, so the switch moves nothing (SPEC §5).
 * The indeterminate layer is the kit's `.sp-pending` pulse rather than a scripted rotation,
 * which keeps it answerable to reduced motion and the stage's pause. Each value control
 * lands on an absolute value (SPEC §8); with no denominator they are disabled.
 */
export function mount(root: HTMLElement): void {
  const buttons = STEPS.map(
    (value) => `
      <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="set-${value}" data-value="${value}">${value}%</button>`,
  ).join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="determinate"
                    data-axis="Progress ring" data-term="determinate">
        <button class="sp-segment" type="button" data-part="mode-indeterminate" value="indeterminate">Without</button>
        <button class="sp-segment" type="button" data-part="mode-determinate" value="determinate">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 264px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Export</span>
          <span class="sp-label">archive.zip</span>
        </div>
        <div class="sp-body sp-stack" style="gap: 18px; align-items: center">
          <div
            data-part="ring"
            data-subject
            data-mode="determinate"
            data-pose="[data-mode=determinate]"
            role="progressbar"
            aria-label="Export"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="${START}"
            style="position: relative; width: ${SIZE}px; height: ${SIZE}px; flex: 0 0 auto; margin-top: 8px"
          >
            <div data-part="determinate" style="position: absolute; inset: 0">
              <svg viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" aria-hidden="true" style="display: block">
                <g transform="rotate(-90 ${SIZE / 2} ${SIZE / 2})">
                  <circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}" fill="none" stroke="var(--sp-sunken)" stroke-width="${STROKE}" />
                  <circle
                    data-part="arc"
                    cx="${SIZE / 2}"
                    cy="${SIZE / 2}"
                    r="${R}"
                    fill="none"
                    stroke="var(--sp-accent)"
                    stroke-width="${STROKE}"
                    stroke-linecap="round"
                    stroke-dasharray="${C.toFixed(2)}"
                    stroke-dashoffset="${(C * (1 - START / 100)).toFixed(2)}"
                    style="transition: stroke-dashoffset 0.42s var(--sp-ease)"
                  />
                </g>
              </svg>
              <span
                data-part="readout"
                style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
                       font-size: 19px; font-weight: 600; font-variant-numeric: tabular-nums"
              >${START}%</span>
            </div>
            <div data-part="indeterminate" style="position: absolute; inset: 0" hidden>
              <svg class="sp-pending" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}"
                 aria-hidden="true" style="display: block">
              <g transform="rotate(-90 ${SIZE / 2} ${SIZE / 2})">
                <circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${R}" fill="none" stroke="var(--sp-sunken)" stroke-width="${STROKE}" />
                <circle
                  cx="${SIZE / 2}"
                  cy="${SIZE / 2}"
                  r="${R}"
                  fill="none"
                  stroke="var(--sp-accent)"
                  stroke-width="${STROKE}"
                  stroke-linecap="round"
                  stroke-dasharray="${(C * 0.26).toFixed(2)} ${C.toFixed(2)}"
                />
              </g>
            </svg>
            </div>
          </div>
          <div class="sp-row sp-context" style="justify-content: center; gap: 8px">${buttons}</div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="determinate"
         style="margin: 0">${VERDICT.determinate}</p>
    </div>
  `;

  const ring = part(root, 'ring');
  const arc = part(root, 'arc');
  const readout = part(root, 'readout');
  const determinate = part(root, 'determinate');
  const indeterminate = part(root, 'indeterminate');
  const verdict = part(root, 'verdict');
  let value = START;

  const set = (next: number) => {
    value = next;
    ring.setAttribute('aria-valuenow', String(next));
    ring.dataset.value = String(next);
    arc.setAttribute('stroke-dashoffset', (C * (1 - next / 100)).toFixed(2));
    readout.textContent = `${next}%`;
    for (const step of STEPS) flag(part(root, `set-${step}`), 'data-selected', step === next);
  };

  const apply = (mode: Mode) => {
    const known = mode === 'determinate';
    ring.dataset.mode = mode;
    determinate.hidden = !known;
    indeterminate.hidden = known;
    if (known) ring.setAttribute('aria-valuenow', String(value));
    else ring.removeAttribute('aria-valuenow');
    for (const step of STEPS) (part(root, `set-${step}`) as HTMLButtonElement).disabled = !known;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  };

  for (const step of STEPS) {
    part(root, `set-${step}`).addEventListener('click', () => set(step));
  }

  part(root, 'mode').addEventListener('change', (event) => {
    apply((event as CustomEvent<string>).detail as Mode);
  });

  set(START);
}
