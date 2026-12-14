import { icon } from '#src/kit/icons.ts';
import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

/** The drawn mark is the same in both states; only the region around it differs. */
const ROOMY = 44;
const TIGHT = 20;
/** How far off the glyph's centre the press lands, which is inside one box and outside the other. */
const PRESS_OFFSET = 15;

const CONTROL = (size: number) =>
  [
    'position: absolute',
    `left: ${(ROOMY - size) / 2}px`,
    `top: ${(ROOMY - size) / 2}px`,
    'display: flex',
    'align-items: center',
    'justify-content: center',
    `width: ${size}px`,
    `height: ${size}px`,
    'padding: 0',
    'border-radius: 8px',
  ].join('; ');

/** The region itself, drawn: the box that answers a press rather than the one that is inked. */
const REGION = 'position: absolute; inset: 0; border: 1px dashed var(--sp-accent); border-radius: 8px; pointer-events: none';

/** Where a press is about to land. A child of whatever it lands on, so a click bubbles there. */
const SPOT = [
  'position: absolute',
  'width: 12px',
  'height: 12px',
  'margin: -6px 0 0 -6px',
  'border-radius: 50%',
  'border: 1px solid var(--sp-accent)',
  'background: color-mix(in oklab, var(--sp-accent) 26%, transparent)',
  'pointer-events: none',
].join('; ');

type Mode = 'tight' | 'roomy';

const SIZE: Record<Mode, number> = { roomy: ROOMY, tight: TIGHT };

const VERDICT: Record<Mode, string> = {
  roomy: `A 16 px glyph in a ${ROOMY} px target. A press ${PRESS_OFFSET} px off the glyph's centre is still inside the region, and it lands.`,
  tight: `The same glyph in a ${TIGHT} px target. The same press has fallen outside the region and reaches nothing.`,
};

/**
 * Touch target specimen: one control with a sixteen pixel glyph, and a strip switch between
 * a roomy region around it (the term, and the mount state) and a tight one. It used to draw
 * the two controls side by side. A marked press point sits the same fifteen pixels off the
 * glyph's centre in both states: roomy, it is still inside the region and the press lands;
 * tight, it has fallen outside and nothing happens.
 *
 * The subject is the control, since the term names its activation region. The region is
 * drawn as a dashed box because it is otherwise invisible. The control sits centred in a
 * slot the size of the roomy region, so the flip moves nothing around it (SPEC §5).
 *
 * Nothing here is faked: the press point is re-parented on every flip into the element a
 * real press at that spot would reach, so the click a scripted step dispatches on it bubbles
 * to the control when roomy and past it when tight.
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="roomy"
                    data-axis="Touch target" data-term="roomy">
        <button class="sp-segment" type="button" data-part="mode-tight" value="tight">Without</button>
        <button class="sp-segment" type="button" data-part="mode-roomy" value="roomy">With</button>
      </sp-segmented>

      <div class="sp-frame">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Player</span>
          <span class="sp-text" data-part="readout" data-hit="none" style="width: 132px; text-align: right">Nothing pressed yet</span>
        </div>
        <div class="sp-body" style="display: flex; align-items: center; justify-content: center">
          <div data-part="slot" style="position: relative; width: ${ROOMY}px; height: ${ROOMY}px">
            <button
              class="sp-button sp-button--quiet"
              type="button"
              aria-label="Favourite"
              data-part="target"
              data-subject
              data-mode="roomy"
              data-pose="[data-mode=roomy]"
              style="${CONTROL(ROOMY)}"
            >
              ${icon('heart')}
              <span style="${REGION}"></span>
            </button>
            <span data-part="press" style="${SPOT}"></span>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="roomy"
         style="margin: 0">${VERDICT.roomy}</p>
    </div>
  `;

  const slot = part(root, 'slot');
  const target = part(root, 'target');
  const press = part(root, 'press');
  const readout = part(root, 'readout');
  const verdict = part(root, 'verdict');

  const apply = (mode: Mode) => {
    const size = SIZE[mode];
    const inset = (ROOMY - size) / 2;
    target.style.cssText = CONTROL(size);
    target.dataset.mode = mode;
    flag(target, 'data-selected', false);
    target.style.background = '';
    // The point stays where it is on screen; only what it is a child of changes. Roomy, the
    // control covers it; tight, it is in the bare slot beside the control.
    const at = ROOMY / 2 - PRESS_OFFSET;
    if (mode === 'roomy') {
      target.append(press);
      press.style.left = press.style.top = `${at - inset}px`;
    } else {
      slot.append(press);
      press.style.left = press.style.top = `${at}px`;
    }
    readout.dataset.hit = 'none';
    readout.textContent = 'Nothing pressed yet';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  };

  target.addEventListener('click', () => {
    flag(target, 'data-selected', true);
    // A quiet button carries no fill of its own, so the landed state is painted from the
    // same tokens the kit's own selected primitives use.
    target.style.background = 'var(--sp-accent-soft)';
    readout.dataset.hit = 'control';
    readout.textContent = 'Pressed: Favourite';
  });

  // A press that reached no control, reported rather than silently swallowed: the space
  // beside a small target is where a fingertip actually goes wrong.
  slot.addEventListener('click', (event) => {
    if (target.contains(event.target as Node)) return;
    readout.dataset.hit = 'miss';
    readout.textContent = 'Pressed: nothing';
  });

  part(root, 'mode').addEventListener('change', (event) => {
    apply((event as CustomEvent<string>).detail as Mode);
  });

  apply('roomy');
}
