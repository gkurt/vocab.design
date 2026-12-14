import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const SAMPLES = [
  { key: 'spaces', text: '07700 900123' },
  { key: 'plus', text: '+44 7700 900 123' },
  { key: 'dashes', text: '0770-090-0123' },
] as const;

/** What the field is really after: ten national digits, however they arrived. */
function normalise(raw: string): string | null {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('44')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  return `+44 ${digits.slice(0, 4)} ${digits.slice(4)}`;
}

type Mode = 'strict' | 'forgiving';

const VERDICT: Record<Mode, string> = {
  strict: 'The field refuses any number not already punctuated its way, and makes the reader fix it.',
  forgiving: 'The field takes the number however it arrives and prints the one form it will store.',
};

const PLACEHOLDER: Record<Mode, string> = { strict: '11 digits, no spaces', forgiving: 'Spaces, dashes and +44 all welcome' };

/** The strict rule, stated exactly as such a field states it: eleven digits, nothing else. */
const strictOk = (raw: string) => /^0\d{10}$/.test(raw);

/**
 * Forgiving format specimen: one phone number field, and a strip switch between a forgiving
 * policy, which takes whatever arrives and prints the single form it will store, and a strict
 * one, which refuses anything not already punctuated its way. It used to draw both fields one
 * above the other; now the switch changes the one field's policy (SPEC §5.1) and judges what
 * is already typed again, so the same digits are seen accepted and refused.
 *
 * The subject is the field, meaning the input together with the line that says what it
 * stored: a bare input would be a text field, and normalising is the thing this term adds.
 * It is the term only while forgiving, so identify refuses to pose the strict policy. The
 * label and the sample chips are scenery (SPEC §5).
 *
 * The readout keeps its space in every state, so a verdict changes words and not geometry
 * (SPEC §5). The chips set a value rather than toggling one, and the field mounts empty so
 * the typed pass starts from nothing (SPEC §8).
 */
export function mount(root: HTMLElement): void {
  const chips = SAMPLES.map(
    (s) => `<button class="sp-chip" data-part="chip-${s.key}" type="button" style="font-size: 11px">${s.text}</button>`,
  ).join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="forgiving"
                    data-axis="Forgiving format" data-term="forgiving">
        <button class="sp-segment" type="button" data-part="mode-strict" value="strict">Without</button>
        <button class="sp-segment" type="button" data-part="mode-forgiving" value="forgiving">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="height: 220px">
        <div class="sp-topbar sp-context"><span class="sp-heading sp-grow">Delivery details</span><span class="sp-label">1 of 2</span></div>
        <div class="sp-body" style="display: flex; flex-direction: column; gap: 10px">

          <div class="sp-row sp-context" style="flex: 0 0 auto; height: 28px; gap: 6px">
            <span class="sp-label" style="font-size: 11px">Or fill it:</span>
            ${chips}
          </div>

          <div class="sp-field" style="flex: 0 0 auto; gap: 4px">
            <label class="sp-label sp-context" for="vd-phone">Mobile number</label>
            <div data-part="field" data-subject data-mode="forgiving" data-pose="[data-mode=forgiving]" data-state="empty">
              <input class="sp-input" id="vd-phone" data-part="input" type="text" inputmode="tel" autocomplete="off" spellcheck="false" placeholder="${PLACEHOLDER.forgiving}" />
              <span class="sp-text" data-part="readout" style="display: block; height: 16px; margin-top: 4px; font-size: 11px">Nothing typed yet.</span>
            </div>
          </div>

        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="forgiving"
         style="margin: 0">${VERDICT.forgiving}</p>
    </div>
  `;

  const field = part(root, 'field');
  const input = part(root, 'input') as HTMLInputElement;
  const readout = part(root, 'readout');
  const verdict = part(root, 'verdict');
  let mode: Mode = 'forgiving';

  const judge = (raw: string): [string, string] => {
    if (raw.length === 0) return ['empty', 'Nothing typed yet.'];
    if (mode === 'strict') return strictOk(raw) ? ['accepted', 'Accepted.'] : ['rejected', 'Rejected. Enter a valid phone number.'];
    const stored = normalise(raw);
    return stored ? ['accepted', `Accepted. Stored as ${stored}`] : ['reading', 'Reading. Ten national digits are needed.'];
  };

  const apply = (raw: string) => {
    input.value = raw;
    const [state, text] = judge(raw);
    field.dataset.state = state;
    readout.textContent = text;
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    field.dataset.mode = mode;
    input.placeholder = PLACEHOLDER[mode];
    verdict.dataset.mode = mode;
    verdict.textContent = VERDICT[mode];
    apply(input.value);
  });

  input.addEventListener('input', () => apply(input.value));

  for (const sample of SAMPLES) {
    part(root, `chip-${sample.key}`).addEventListener('click', () => apply(sample.text));
  }
}
