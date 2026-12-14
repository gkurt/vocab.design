import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'plain' | 'announced';

const VERDICT: Record<Mode, string> = {
  announced: 'The word lands in a container marked role="status", so a screen reader speaks it while focus stays on Save.',
  plain: 'The same word painted into a plain span. It is on screen, and a screen reader says nothing at all.',
};

/**
 * Status message specimen: one setting saved, and a strip switch between reporting "Saved"
 * in a container marked `role="status"` (the term, and the mount state) and painting the
 * identical word into a plain span. It used to draw the two rows one above the other with a
 * screen reader panel under them; what a reader hears is now the stage's announcement lane
 * (`data-stage-announce`), which speaks in one state and stays empty in the other. Switching
 * mode empties the slot again, since a live region has to be in the page before its text.
 *
 * The subject is the message slot itself, the narrowest thing the term names: not the row it
 * sits in and not the button that produced it. It ships empty, so it has no box until the
 * save happens and identify summons it by fast-forwarding the script (SPEC §6). Its slot
 * holds the room from mount, so arriving moves nothing (SPEC §5).
 *
 * No timers: politeness and queueing belong to the live region term, and this specimen is
 * about whether the change is announced at all.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="announced"
                    data-axis="Status message" data-term="announced">
        <button class="sp-segment" type="button" data-part="mode-plain" value="plain">Without</button>
        <button class="sp-segment" type="button" data-part="mode-announced" value="announced">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 428px">
        <span class="sp-label sp-context">Account settings</span>

        <div class="sp-row sp-row--between" style="margin-top: 10px; gap: 12px">
          <div class="sp-context">
            <span class="sp-text sp-text--ink">Email notifications</span>
          </div>
          <div class="sp-row" style="gap: 10px">
            <div style="width: 62px; height: 20px; text-align: right">
              <span class="sp-text sp-text--ink" role="status" data-part="status" data-subject data-mode="announced"
                    data-pose="[data-mode=announced]" style="font-size: 12px; white-space: nowrap"></span>
            </div>
            <button class="sp-button sp-button--sm sp-context" type="button" data-part="save">Save</button>
          </div>
        </div>
      </div>

      <p data-stage-announce data-part="heard" data-state="idle"></p>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="announced"
         style="margin: 0">${VERDICT.announced}</p>
    </div>
  `;

  const status = part(root, 'status');
  const heard = part(root, 'heard');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'announced';

  // Saving is one-way inside a mode, so the button reaches a state and never undoes one
  // (SPEC §8); switching mode is what empties the slot again.
  part(root, 'save').addEventListener('click', () => {
    status.textContent = 'Saved';
    const spoken = mode === 'announced';
    heard.dataset.state = spoken ? 'spoken' : 'silent';
    heard.textContent = spoken ? 'Saved' : '';
  });

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    status.textContent = '';
    if (mode === 'announced') status.setAttribute('role', 'status');
    else status.removeAttribute('role');
    status.dataset.mode = mode;
    heard.dataset.state = 'idle';
    heard.textContent = '';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
