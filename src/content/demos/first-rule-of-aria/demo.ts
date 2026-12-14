import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const RESULTS = {
  idle: 'Nothing pressed yet.',
  'native-key': 'Space on the button: saved.',
  'native-click': 'Click on the button: saved.',
  'fake-key': 'Space on the div: nothing happened.',
  'fake-click': 'Click on the div: saved.',
} as const;

type Result = keyof typeof RESULTS;

type Mode = 'div' | 'native';

const VERDICT: Record<Mode, string> = {
  div: 'Painted the same and it answers a click, but the keyboard gets nothing: no focus, no activation.',
  native: 'The element the rule says to reach for: focus, Enter, Space, role and name come with it.',
};

const FACT = 'display: flex; gap: 6px; align-items: baseline; font-size: 11px; height: 15px';

/** Yes and no are drawn as well as coloured, since the kit keeps no error hue (WCAG 1.4.1). */
function fact(mark: '✓' | '✕', text: string): string {
  return `<div style="${FACT}"><span aria-hidden="true" style="width: 9px">${mark}</span><span>${text}</span></div>`;
}

/**
 * First rule of ARIA specimen: one Save control, and a strip switch between building it as a
 * `button` and as a `div` carrying `role="button"`. It used to draw both side by side; now
 * they are two layers of one slot and the switch shows one (SPEC §5.1). They are painted
 * identically and both answer a click, which is exactly why the mistake survives review; the
 * keyboard is where they come apart.
 *
 * The subject is the control slot, the term only while it holds the native button, so
 * identify refuses to pose the div. The facts list and the result strip are scenery, and the
 * facts read as an inspector's would, one set per element.
 *
 * The keys are simulated, and the specimen says so on screen. Synthesized events never
 * trigger a browser's own activation behaviour (SPEC §8), so a real `button` would sit there
 * as mutely as the div under a scripted Space; each control therefore answers exactly the
 * keys the browser would give it and no others. The result strip holds one line of room from
 * mount and every fact row a fixed height, so nothing moves as the strings change (SPEC §5),
 * and each step reaches a named result rather than toggling one (SPEC §8).
 */
export function mount(root: HTMLElement): void {
  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="native"
                    data-axis="First rule of ARIA" data-term="native">
        <button class="sp-segment" type="button" data-part="mode-div" value="div">Without</button>
        <button class="sp-segment" type="button" data-part="mode-native" value="native">With</button>
      </sp-segmented>

      <div class="sp-window" style="width: 280px; padding: 14px 16px">
        <div class="sp-row sp-context" style="justify-content: flex-end">
          <span class="sp-text" style="font-size: 11px">keys simulated</span>
        </div>

        <div style="margin-top: 8px">
          <span class="sp-label sp-context" data-part="element">&lt;button&gt;</span>
          <div class="sp-surface" style="margin-top: 6px; padding: 10px 12px; height: 110px">
            <span data-part="control" data-subject data-mode="native" data-pose="[data-mode=native]" style="display: inline-block">
              <button class="sp-button sp-button--sm" type="button" data-part="native">Save</button>
              <div class="sp-button sp-button--sm" role="button" data-part="fake" style="display: inline-block" hidden>Save</div>
            </span>
            <div class="sp-context" style="margin-top: 12px">
              <div data-part="facts-native">
                ${fact('✓', 'In the tab order')}
                ${fact('✓', 'Enter and Space activate')}
                ${fact('✓', 'Role and name for free')}
              </div>
              <div data-part="facts-div" hidden>
                ${fact('✕', 'Not in the tab order')}
                ${fact('✕', 'Enter and Space do nothing')}
                ${fact('✓', 'Role declared, name from text')}
              </div>
            </div>
          </div>
        </div>

        <div class="sp-surface sp-context" style="margin-top: 10px; padding: 8px 10px">
          <span class="sp-label">Last press</span>
          <p class="sp-text sp-text--ink" data-part="result" data-state="idle"
             style="margin: 2px 0 0; height: 18px; font-size: 12px; white-space: nowrap; overflow: hidden">${RESULTS.idle}</p>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="native"
         style="margin: 0">${VERDICT.native}</p>
    </div>
  `;

  const result = part(root, 'result');
  const control = part(root, 'control');
  const native = part(root, 'native');
  const fake = part(root, 'fake');
  const verdict = part(root, 'verdict');

  const say = (state: Result) => {
    result.dataset.state = state;
    result.textContent = RESULTS[state];
  };

  part(root, 'mode').addEventListener('change', (event) => {
    const mode = (event as CustomEvent<string>).detail as Mode;
    control.dataset.mode = mode;
    native.hidden = mode !== 'native';
    fake.hidden = mode !== 'div';
    part(root, 'facts-native').hidden = mode !== 'native';
    part(root, 'facts-div').hidden = mode !== 'div';
    part(root, 'element').textContent = mode === 'native' ? '<button>' : '<div role="button">';
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    say('idle');
  });

  const isActivation = (key: string) => key === 'Enter' || key === ' ' || key === 'Space';

  // What the browser gives a `button` and gives a `div` nothing of. The chip the script pops
  // reads "Space"; a real event spells the same key " ", so both spellings are answered.
  native.addEventListener('keydown', (event) => {
    if (isActivation(event.key)) say('native-key');
  });
  native.addEventListener('click', () => say('native-click'));

  // The div's click is the one thing it does answer, which is how the mistake passes review.
  fake.addEventListener('click', () => say('fake-click'));
  // Its key listener never activates anything; it only reports the nothing that happened, the
  // way an inspector would. Saying "the div did nothing" needs something to say it.
  fake.addEventListener('keydown', (event) => {
    if (isActivation(event.key)) say('fake-key');
  });
}
