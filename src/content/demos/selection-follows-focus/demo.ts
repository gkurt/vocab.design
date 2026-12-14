import { flag, part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const TABS = [
  { id: 'overview', label: 'Overview', body: 'Two berths and a tender' },
  { id: 'details', label: 'Details', body: 'Draft 1.4 m, beam 3.2 m' },
  { id: 'history', label: 'History', body: 'Refitted in the spring' },
];

type Mode = 'manual' | 'auto';

const VERDICT: Record<Mode, string> = {
  auto: 'Each arrow takes the selection with it, so the panel changes on the same keystroke that moved the focus.',
  manual: 'The arrow moves focus alone. Focus and selection sit on two different tabs until Enter commits the one under the ring.',
};

/**
 * Selection follows focus specimen: three tabs, and a strip switch between arrowing the
 * simulated focus selecting as it goes (the term, and the mount state) and the selection
 * waiting for Enter. It used to draw the two tab rows one above the other. Switching mode
 * starts the row over on Overview. The subject is the tablist, since the term names the
 * widget whose selection travels with its focus; the panel is scenery.
 *
 * Focus here is simulated throughout (`data-sim-focus`), never real: attract mode may not
 * move a reader's focus (SPEC §7), and a term about the difference between focus and
 * selection has to be able to show the two on different items, which is exactly what the
 * manual state does between the arrow and the Enter.
 *
 * Selection is painted as a background and focus as the kit's ring, so neither moves
 * anything, and the panel keeps its height whatever it is showing (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  const tabs = TABS.map(
    (tab, i) =>
      `<button
         class="sp-segment"
         type="button"
         role="tab"
         tabindex="-1"
         data-part="tab-${tab.id}"
         aria-selected="${i === 0}"
         style="padding: 5px 12px"
       >${tab.label}</button>`,
  ).join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="auto"
                    data-axis="Selection follows focus" data-term="auto">
        <button class="sp-segment" type="button" data-part="mode-manual" value="manual">Without</button>
        <button class="sp-segment" type="button" data-part="mode-auto" value="auto">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 200px">
        <div class="sp-topbar sp-context">
          <span class="sp-heading sp-grow">Boat</span>
        </div>
        <div class="sp-body" style="display: flex; flex-direction: column; gap: 8px">
          <div
            class="sp-row"
            role="tablist"
            aria-label="Boat"
            data-part="tabs"
            data-subject
            data-mode="auto"
            data-pose="[data-mode=auto]"
            tabindex="0"
            style="gap: 2px"
          >${tabs}</div>
          <div class="sp-surface sp-context" data-part="panel" style="height: 32px; padding: 6px 10px; font-size: 12px">${TABS[0]?.body ?? ''}</div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="auto"
         style="margin: 0">${VERDICT.auto}</p>
    </div>
  `;

  const list = part(root, 'tabs');
  const panel = part(root, 'panel');
  const verdict = part(root, 'verdict');
  const buttons = TABS.map((tab) => part(root, `tab-${tab.id}`));
  let follows = true;
  let focused = 0;
  let selected = 0;

  const draw = () => {
    for (const [i, tab] of buttons.entries()) {
      flag(tab, 'data-sim-focus', i === focused);
      tab.setAttribute('aria-selected', String(i === selected));
      tab.style.background = i === selected ? 'var(--sp-accent-soft)' : '';
      // Selection is drawn as fill plus an underline so it stays legible beside the focus ring.
      tab.style.boxShadow = i === selected ? 'inset 0 -2px 0 var(--sp-accent)' : '';
    }
    panel.textContent = TABS[selected]?.body ?? '';
    // The one fact the manual state can hold and the automatic one cannot.
    flag(list, 'data-split', focused !== selected);
  };

  const move = (delta: number) => {
    focused = (focused + delta + buttons.length) % buttons.length;
    if (follows) selected = focused;
    draw();
  };

  list.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    // What the manual state was waiting for; in the automatic one it has already happened.
    selected = focused;
    draw();
  });

  for (const [i, tab] of buttons.entries()) {
    // A pointer picks a tab outright in either mode, which is the one thing the two
    // activations agree about.
    tab.addEventListener('click', () => {
      focused = i;
      selected = i;
      draw();
    });
  }

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    follows = mode === 'auto';
    focused = 0;
    selected = 0;
    list.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    draw();
  });

  draw();
}
