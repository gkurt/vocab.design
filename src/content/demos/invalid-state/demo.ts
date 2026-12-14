import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const RED = '#d2453b';

type Mode = 'marked' | 'styled';

/** What a screen reader says on arriving at the field, by how the field was rejected. */
const HEARD: Record<Mode, { text: string; state: 'flagged' | 'unflagged' }> = {
  marked: { text: '“Work email, edit, invalid entry. Enter a full email address.”', state: 'flagged' },
  styled: { text: '“Work email, edit.”', state: 'unflagged' },
};

const CHIP: Record<Mode, string> = { marked: 'aria-invalid="true"', styled: 'no aria-invalid' };

const VERDICT: Record<Mode, string> = {
  marked: 'The field carries the invalid mark and points at its message, so the rejection is read out with its reason.',
  styled: 'Painted red and nothing else: the screen reader reads an ordinary field, and nothing says it was rejected.',
};

const IDLE = 'Nothing read yet';

/**
 * Invalid state specimen: a submitted form whose one rejected field looks the same either
 * way, and a switch between the field that carries `aria-invalid="true"` and points at its
 * message and the one with a red border and nothing else. It used to draw both fields side
 * by side; now the exhibit's switch, drawn by the stage in the strip, picks which the one
 * field is (SPEC §5.1). Reading the field speaks it as invalid with the reason, or as an
 * ordinary field.
 *
 * The subject is the input, the narrowest element the term names, and it is only the term
 * when marked, so identify refuses to pose the styled state and resets to the mount state.
 * Switching drops whatever was read, so the readout never reports the other mode. The
 * readout holds a fixed height, so reading moves nothing (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="marked"
                    data-axis="Invalid state" data-term="marked">
        <button class="sp-segment" type="button" data-part="mode-styled" value="styled">Without</button>
        <button class="sp-segment" type="button" data-part="mode-marked" value="marked">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 452px; padding: 12px 14px">
        <div class="sp-row sp-row--between sp-context">
          <span class="sp-label">Checkout details, submitted</span>
          <span class="sp-text" style="font-size: 11px">1 field rejected</span>
        </div>

        <div class="sp-surface" style="margin-top: 10px; padding: 10px 12px 12px">
          <div class="sp-field" data-part="field" style="gap: 4px">
            <span class="sp-label" style="color: var(--sp-ink)">Work email</span>
            <div class="sp-input" data-part="input" data-subject data-mode="marked" data-pose="[data-mode=marked]"
                 style="border-color: ${RED}; color: var(--sp-muted)">ada@</div>
            <span class="sp-text" data-part="err" style="font-size: 11px; color: ${RED}">Enter a full email address.</span>
            <span class="sp-label sp-context" data-part="chip"
                  style="align-self: flex-start; min-width: 118px; font-size: 10px; white-space: nowrap; padding: 1px 5px; border: 1px solid var(--sp-line); border-radius: 5px">${CHIP.marked}</span>
          </div>
        </div>

        <div class="sp-surface sp-context" style="margin-top: 10px; padding: 7px 10px">
          <div class="sp-row sp-row--between" style="gap: 10px; height: 34px">
            <span class="sp-label" style="flex: 0 0 auto">Screen reader</span>
            <span class="sp-text sp-text--ink" data-part="heard" data-state="idle"
                  style="flex: 1 1 auto; min-width: 0; font-size: 11.5px; line-height: 1.4; text-align: right">${IDLE}</span>
          </div>
        </div>

        <div class="sp-row sp-context" style="margin-top: 9px; justify-content: flex-end">
          <button class="sp-button sp-button--ghost sp-button--sm" type="button" data-part="read"
                  style="flex: 0 0 auto">Read field</button>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="marked"
         style="max-width: 452px; margin: 0">${VERDICT.marked}</p>
    </div>
  `;

  const input = part(root, 'input');
  const chip = part(root, 'chip');
  const heard = part(root, 'heard');
  const verdict = part(root, 'verdict');

  const reset = () => {
    flag(input, 'data-sim-focus', false);
    heard.dataset.state = 'idle';
    heard.textContent = IDLE;
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    input.dataset.mode = mode;
    chip.textContent = CHIP[mode];
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    reset();
  });

  part(root, 'read').addEventListener('click', () => {
    // Absolute: a second press reads the same field again.
    const said = HEARD[input.dataset.mode as Mode];
    flag(input, 'data-sim-focus', true);
    heard.dataset.state = said.state;
    heard.textContent = said.text;
  });
}
