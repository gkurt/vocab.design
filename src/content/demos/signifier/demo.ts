import { icon } from '#src/kit/icons.ts';
import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'bare' | 'signified';

const VERDICT: Record<Mode, string> = {
  signified:
    'Each action carries its mark: an edge, a fill and a verb on the button, an underline and colour on the link, grip dots and a grab cursor on the handle.',
  bare: 'The same three actions, every one of them available, and nothing on any of them says so.',
};

/** What every control keeps in both states, so a flip repaints and never resizes (SPEC §5). */
const BOX = 'box-sizing: border-box; height: 30px; border: 1px solid transparent; font: inherit; font-size: 13px';

/** A control with the possibility and nothing that says so. */
const BARE = `${BOX}; appearance: none; background: transparent; padding: 0 4px; color: var(--sp-ink); text-align: left; cursor: default`;

const STYLE: Record<Mode, { button: string; link: string; grip: string }> = {
  bare: {
    button: `${BARE}; width: 96px`,
    link: `${BARE}; width: 112px`,
    grip: `${BARE}; width: 124px; gap: 6px`,
  },
  signified: {
    button: `${BOX}; width: 96px; padding: 0 10px`,
    link: `${BOX}; appearance: none; background: transparent; width: 112px; padding: 0 4px; text-align: left; color: var(--sp-accent);
           text-decoration: underline; text-underline-offset: 2px; cursor: pointer`,
    grip: `${BOX}; width: 124px; gap: 6px; padding: 0 8px; border-color: var(--sp-line); border-radius: 6px;
           background: var(--sp-surface); cursor: grab`,
  },
};

/**
 * Signifier specimen: three actions, and a strip switch between offering them with the marks
 * that advertise them (the term, and the mount state) and with nothing at all. It used to
 * draw the two rows one above the other, with a topbar readout narrating whichever mark sat
 * under the pointer; that commentary is now the verdict. The subject is the row of controls,
 * since the term names the cues rather than the actions (both states have those).
 *
 * Only paint changes: every control holds one box in both states, so the flip moves nothing
 * (SPEC §5). The kit's own hover paint is left to the stage: the pointer is mirrored into
 * `data-hovered` (SPEC §7), so the signified controls light up under the ghost cursor and
 * the bare ones stay exactly as silent as they are.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="signified"
                    data-axis="Signifier" data-term="signified">
        <button class="sp-segment" type="button" data-part="mode-bare" value="bare">Without</button>
        <button class="sp-segment" type="button" data-part="mode-signified" value="signified">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 160px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Release 4.2</span>
        </div>
        <div class="sp-body">
          <div class="sp-surface" style="padding: 12px">
            <div class="sp-row" data-part="controls" data-subject data-mode="signified" data-pose="[data-mode=signified]" style="gap: 10px">
              <button type="button" data-part="action-button">Publish</button>
              <button type="button" data-part="action-link">Release notes</button>
              <span class="sp-row" data-part="action-grip"><span data-part="grip" aria-hidden="true"
                    style="display: flex; align-items: center; color: var(--sp-muted)">
                  <span style="display: flex">${icon('kebab', 'sp-icon--dots')}</span>
                  <span style="display: flex; margin-left: -9px">${icon('kebab', 'sp-icon--dots')}</span>
                </span>Reorder</span>
            </div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="signified"
         style="margin: 0">${VERDICT.signified}</p>
    </div>
  `;

  const controls = part(root, 'controls');
  const button = part(root, 'action-button');
  const link = part(root, 'action-link');
  const handle = part(root, 'action-grip');
  const grip = part(root, 'grip');
  const verdict = part(root, 'verdict');

  const apply = (mode: Mode) => {
    const signified = mode === 'signified';
    controls.dataset.mode = mode;
    button.className = signified ? 'sp-button sp-button--sm' : '';
    button.style.cssText = STYLE[mode].button;
    link.style.cssText = STYLE[mode].link;
    handle.style.cssText = STYLE[mode].grip;
    grip.style.display = signified ? 'flex' : 'none';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  };

  part(root, 'mode').addEventListener('change', (event) => {
    apply((event as CustomEvent<string>).detail as Mode);
  });

  apply('signified');
}
