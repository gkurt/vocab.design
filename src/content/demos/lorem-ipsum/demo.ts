import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

type Mode = 'lorem' | 'real';

const FILL: Record<Mode, { name: string; role: string; bio: string }> = {
  lorem: { name: 'Lorem Ipsum', role: 'Consectetur adipiscing', bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.' },
  real: { name: 'Wei', role: 'Landesarbeitsgemeinschaftsvorsitzende', bio: 'No bio yet.' },
};

const VERDICT: Record<Mode, string> = {
  lorem: 'Placeholder of exactly the length the layout was drawn for, so every line fits and nothing is tested.',
  real: 'The lengths real values have: a one-word name, a role that runs onto a second line, and a bio nobody filled in.',
};

/**
 * Lorem ipsum specimen: one profile card, and a switch between placeholder text of exactly
 * the length the layout was drawn for and values of the lengths real values have. It used to
 * draw the card twice side by side; now the exhibit's switch, drawn by the stage in the
 * strip, picks what fills the one card (SPEC §5.1).
 *
 * The subject is the bio, not the card: the term names the text, so ringing the card would
 * claim it names the layout the text is standing in for (SPEC §5). It is only the term when
 * filled with placeholder, so identify refuses to pose the real state and resets to the
 * mount state. The card is fixed in size and clips, so the wrapping role stretches nothing
 * and the empty bio stays a visible hole rather than a collapse (SPEC §5).
 */
export function mount(root: HTMLElement): void {
  const fill = FILL.lorem;
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="lorem"
                    data-axis="Lorem ipsum" data-term="lorem">
        <button class="sp-segment" type="button" data-part="mode-real" value="real">Without</button>
        <button class="sp-segment" type="button" data-part="mode-lorem" value="lorem">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 260px">
        <div class="sp-surface" data-part="card"
             style="height: 156px; padding: 12px; overflow: hidden; display: flex; flex-direction: column; gap: 6px">
          <span class="sp-heading" data-part="name" style="height: 22px">${fill.name}</span>
          <span class="sp-label sp-context" data-part="role"
                style="height: 38px; line-height: 1.4; overflow-wrap: anywhere">${fill.role}</span>
          <p class="sp-text" data-part="bio" data-subject data-mode="lorem" data-pose="[data-mode=lorem]"
             style="margin: 0; flex: 1 1 auto">${fill.bio}</p>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="lorem"
         style="max-width: 320px; margin: 0">${VERDICT.lorem}</p>
    </div>
  `;

  const name = part(root, 'name');
  const role = part(root, 'role');
  const bio = part(root, 'bio');
  const verdict = part(root, 'verdict');

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    name.textContent = FILL[mode].name;
    role.textContent = FILL[mode].role;
    bio.textContent = FILL[mode].bio;
    bio.style.fontStyle = mode === 'real' ? 'italic' : '';
    bio.dataset.mode = mode;
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
  });
}
