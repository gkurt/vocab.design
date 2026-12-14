import { part } from '#src/kit/parts.ts';
import '#src/kit/segmented.ts';

const PAGE = 3;
const TITLES: Record<number, string> = {
  9: 'Rye starter',
  8: 'Autolyse',
  7: 'Steam trick',
  6: 'Cold proof',
  5: 'Crumb shot',
  4: 'Banneton',
  3: 'Scoring',
  2: 'Levain',
  1: 'First loaf',
};

type Mode = 'offset' | 'cursor';
type State = 'start' | 'inserted' | 'paged';

const VERDICT: Record<Mode, Record<State, string>> = {
  offset: {
    start: 'The first page, asked for by position: rows 1 to 3.',
    inserted: 'A post arrived while the first page was being read. The page on screen did not change.',
    paged: 'Page 2 opens with a post already read: everything after the insert slid down one.',
  },
  cursor: {
    start: 'The first page, asked for as the first three posts.',
    inserted: 'A post arrived while the first page was being read. The page on screen did not change.',
    paged: 'The cursor asked for what follows Cold proof, so it picked up exactly where it stopped.',
  },
};

const QUERY: Record<Mode, string> = { offset: 'GET /bakes?page=1', cursor: 'GET /bakes?first=3' };

/**
 * Cursor pagination specimen: one feed, a post inserted at the top between the first page
 * and the second, and a strip switch between paging by cursor and paging by offset. It used
 * to draw the two lanes side by side; now one list pages whichever way the switch selects
 * (SPEC §5.1), and flipping it starts the feed over from page one. Offset asks for rows 4 to
 * 6 and serves one the reader has already seen; the cursor asks for what follows the last row
 * it showed and cannot repeat itself.
 *
 * The subject is the pager, the narrowest element the term names: Next and Previous with no
 * page numbers is the visible signature of paging by pointer. It is the term only in the
 * cursor state, so identify refuses to pose the numbered pages.
 *
 * The list keeps a fixed box with three row slots, and both pagers are layers of one fixed
 * slot, so inserting a post, paging forward or flipping the switch moves nothing (SPEC §5).
 * Both pagers advance rather than toggle, so a resumed pass means the same thing (SPEC §8).
 * Repeats are counted from what the list has actually shown and mirrored onto it, so the
 * claim is about the mechanism rather than about one authored row.
 */
export function mount(root: HTMLElement): void {
  const chip = (attrs: string, label: string) => `
    <button class="sp-chip" type="button" ${attrs}
            style="flex: 0 0 auto; padding: 1px 8px; font-size: 10.5px; white-space: nowrap">${label}</button>`;

  const slots = [0, 1, 2]
    .map(
      (index) => `
        <div class="sp-list-item" data-part="row-${index}" style="gap: 7px; height: 26px; padding: 0 7px; font-size: 11px">
          <span data-part="id-${index}" style="flex: 0 0 auto; width: 18px; color: var(--sp-muted); font-variant-numeric: tabular-nums"></span>
          <span class="sp-grow" data-part="title-${index}" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap"></span>
          <span
            class="sp-chip"
            data-part="repeat-${index}"
            hidden
            style="flex: 0 0 auto; padding: 0 6px; font-size: 9.5px; cursor: default; white-space: nowrap"
          >seen</span>
        </div>`,
    )
    .join('');

  root.innerHTML = `
    <div class="sp-app">
      <sp-segmented data-stage-mode class="sp-segmented" data-part="mode" data-value="cursor"
                    data-axis="Cursor pagination" data-term="cursor">
        <button class="sp-segment" type="button" data-part="mode-offset" value="offset">Without</button>
        <button class="sp-segment" type="button" data-part="mode-cursor" value="cursor">With</button>
      </sp-segmented>

      <div class="sp-frame sp-frame--wide" style="width: 280px; height: 200px">
        <div class="sp-topbar sp-context" style="padding: 7px 12px">
          <span class="sp-heading sp-grow" style="font-size: 13px">Bakes, newest first</span>
          <button class="sp-button sp-button--sm" data-part="insert" type="button" style="flex: 0 0 auto; white-space: nowrap">Add a post</button>
        </div>

        <div class="sp-body" style="display: flex; flex-direction: column">
          <div class="sp-surface" data-part="lane" data-repeats="0"
               style="display: flex; flex-direction: column; flex: 0 0 auto; height: 142px; padding: 7px 8px; background: var(--sp-surface)">
            <span class="sp-label sp-context" data-part="query" style="flex: 0 0 auto; height: 15px; line-height: 15px; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis"></span>
            <div class="sp-context" style="flex: 1 1 auto; margin-top: 3px">${slots}</div>
            <div data-part="pager" data-subject data-mode="cursor" data-pose="[data-mode=cursor]"
                 style="flex: 0 0 auto; height: 24px">
              <div class="sp-row" data-part="offset-pager" style="gap: 4px; height: 24px" hidden>
                ${[1, 2, 3].map((page) => chip(`data-part="offset-page-${page}"`, String(page))).join('')}
              </div>
              <div class="sp-row" data-part="cursor-pager" style="gap: 4px; height: 24px">
                ${chip('data-part="cursor-prev" aria-disabled="true"', 'Previous')}
                ${chip('data-part="cursor-next"', 'Next')}
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="sp-text sp-context" data-stage-verdict data-part="verdict" data-mode="cursor" data-state="start"
         style="margin: 0">${VERDICT.cursor.start}</p>
    </div>
  `;

  const lane = part(root, 'lane');
  const pager = part(root, 'pager');
  const query = part(root, 'query');
  const verdict = part(root, 'verdict');

  let mode: Mode = 'cursor';
  let feed: number[] = [];
  let offsetPage = 1;
  let cursor: number | undefined;
  let seen = new Set<number>();
  let repeats = 0;

  const say = (state: State) => {
    verdict.dataset.mode = mode;
    verdict.dataset.state = state;
    verdict.textContent = VERDICT[mode][state];
  };

  const show = (ids: number[]) => {
    for (let index = 0; index < PAGE; index += 1) {
      const id = ids[index];
      const row = part(root, `row-${index}`);
      const repeat = part(root, `repeat-${index}`);
      row.toggleAttribute('hidden', id === undefined);
      if (id === undefined) {
        repeat.hidden = true;
        continue;
      }
      part(root, `id-${index}`).textContent = `#${id}`;
      part(root, `title-${index}`).textContent = TITLES[id] ?? '';
      const again = seen.has(id);
      repeat.hidden = !again;
      if (again) repeats += 1;
      seen.add(id);
    }
    lane.dataset.repeats = String(repeats);
  };

  /** Page one of a fresh feed, asked for the way the current mode asks. */
  const reset = () => {
    feed = [8, 7, 6, 5, 4, 3, 2, 1];
    offsetPage = 1;
    seen = new Set();
    repeats = 0;
    query.textContent = QUERY[mode];
    show(feed.slice(0, PAGE));
    cursor = feed[PAGE - 1];
    part(root, 'offset-page-1').setAttribute('data-selected', '');
    part(root, 'offset-page-2').removeAttribute('data-selected');
    part(root, 'cursor-prev').setAttribute('aria-disabled', 'true');
    pager.dataset.mode = mode;
    part(root, 'offset-pager').hidden = mode !== 'offset';
    part(root, 'cursor-pager').hidden = mode !== 'cursor';
    say('start');
  };

  part(root, 'mode').addEventListener('change', (event) => {
    mode = (event as CustomEvent<string>).detail as Mode;
    reset();
  });

  part(root, 'insert').addEventListener('click', () => {
    if (feed[0] === 9) return;
    feed = [9, ...feed];
    say('inserted');
  });

  // Skip three more rows of whatever the feed is now: the offset is a position, not a place.
  part(root, 'offset-page-2').addEventListener('click', () => {
    if (offsetPage === 2) return;
    offsetPage = 2;
    part(root, 'offset-page-1').removeAttribute('data-selected');
    part(root, 'offset-page-2').setAttribute('data-selected', '');
    query.textContent = 'GET /bakes?page=2';
    show(feed.slice(PAGE, PAGE * 2));
    say('paged');
  });

  part(root, 'cursor-next').addEventListener('click', () => {
    const from = cursor === undefined ? -1 : feed.indexOf(cursor);
    const next = feed.slice(from + 1, from + 1 + PAGE);
    if (next.length === 0) return;
    query.textContent = `GET /bakes?after=${TITLES[cursor ?? 0] ?? ''}`;
    show(next);
    cursor = next[next.length - 1];
    part(root, 'cursor-prev').removeAttribute('aria-disabled');
    say('paged');
  });

  reset();
}
