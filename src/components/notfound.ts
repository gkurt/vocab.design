/**
 * A wrong URL, answered with the right one. Terms live at the root and are guessed at by
 * hand (`/hamburger`, `/snakbar`), so the last segment of a 404 is nearly always an
 * attempt at a headword: near enough to correct, and worth recording either way. What
 * gets typed here and matches nothing is the same signal as a search that finds nothing
 * (SPEC §10), which is to say a missing alias or a missing term.
 *
 * The matching itself is `#src/lib/nearest.ts`, shared with the search box: the same slip
 * arrives at both doors, and only one of them used to answer it.
 */
import { nearest, type Paths } from '#src/lib/nearest.ts';
import { onPage } from '#src/lib/on-page.ts';
import { track } from '#src/lib/track.ts';
import { canonicalPath, pageUrl } from '#src/lib/url.ts';

/** Beyond four edits a suggestion stops being a correction and starts being a guess. */
const MAX_EDITS = 4;
const SHOWN = 5;

/** The word someone was reaching for, as a slug: the last segment, minus any file name. */
function asked(pathname: string): string {
  const path = canonicalPath(pathname);
  const last = path.split('/').filter(Boolean).at(-1) ?? '';
  return last
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

interface Match {
  /** Where the link goes: a matched alias sends the reader to the term, not to the
   *  redirect page that would bounce them there. */
  href: string;
  label: string;
  note?: string;
}

function guess(query: string, paths: Paths): Match[] {
  const matches: Match[] = [];
  // Wider than a search correction on purpose: nothing here is auto-run on the reader's
  // behalf, so a loose suggestion costs a glance, while no suggestion costs the visit.
  for (const near of nearest(query, paths, { cap: MAX_EDITS, contains: true }).slice(0, SHOWN)) {
    const name = paths.terms[near.target];
    if (!name) continue;
    if (near.slug === near.target) matches.push({ href: near.target, label: name });
    else matches.push({ href: near.target, label: near.slug.replace(/-/g, ' '), note: `another name for ${name}` });
  }
  return matches;
}

async function suggest(signal: AbortSignal): Promise<void> {
  const section = document.querySelector<HTMLElement>('[data-suggestions]');
  const list = section?.querySelector('ul');
  // `build.format: 'file'` never serves a trailing slash, so `/search/?q=test` is the
  // search page asked for in a shape GitHub Pages cannot answer. Strip it and keep the
  // query: if the bare path misses too, that 404 has no slash left to strip.
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    location.replace(`${location.pathname.replace(/\/+$/, '')}${location.search}${location.hash}`);
    return;
  }
  const query = asked(location.pathname);
  if (!section || !list || !query) {
    track('page_not_found', { path: location.pathname, suggestions: 0 });
    return;
  }

  const search = document.querySelector<HTMLAnchorElement>('[data-search-for]');
  if (search) {
    search.href = `${pageUrl('/search')}?q=${encodeURIComponent(query.replace(/-/g, ' '))}`;
    search.hidden = false;
  }

  let paths: Paths;
  try {
    const response = await fetch(pageUrl('/paths.json'), { signal });
    paths = (await response.json()) as Paths;
  } catch {
    // An abort lands here too, and a page the reader has already left is not a page that
    // failed to find anything: it is one nobody is waiting on.
    if (signal.aborted) return;
    track('page_not_found', { path: location.pathname, asked: query, suggestions: 0 });
    return;
  }

  const matches = guess(query, paths);
  track('page_not_found', { path: location.pathname, asked: query, suggestions: matches.length });

  // A word the site already answers to, misspelled only as a URL: `/try-before-you-sign-up/`
  // (a trailing slash, which `build.format: 'file'` never serves) or the right slug under a
  // made-up prefix. That is not a guess, so the reader is sent rather than asked. An alias
  // goes to its own redirect page, so the alias hit is still credited on arrival.
  const exact = pageUrl(query);
  if ((paths.terms[query] || paths.aliases[query]) && exact !== location.pathname) {
    location.replace(`${exact}${location.search}${location.hash}`);
    return;
  }
  if (matches.length === 0) return;

  for (const match of matches) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = pageUrl(match.href);
    link.textContent = match.label;
    link.className = 'font-serif font-semibold hover:text-accent';
    link.addEventListener('click', () => track('not_found_recovered', { path: location.pathname, to: match.href }), { signal });
    item.append(link);
    if (match.note) {
      const note = document.createElement('span');
      note.className = 'text-sm text-muted';
      note.textContent = ` ${match.note}`;
      item.append(note);
    }
    list.append(item);
  }
  // The heading is a promise, so it stays hidden until there is something under it.
  section.hidden = false;
}

// The 404 is a page like any other under the router: a link to a term that has been
// renamed swaps this in, keeping the URL that missed, so the guessing runs per page.
//
// Which is also why it has to ask whether this page is the 404 at all. A module body runs
// once for the whole visit and `onPage` re-runs its callback on every swap, so once a
// reader has touched one 404, this ran on every page after it: no `[data-suggestions]` to
// find, the early return above, and a `page_not_found` reported for a term that exists.
// Following a suggestion therefore reported the word we had just successfully answered
// with as a word we do not have. The root element states the kind (SPEC §10), which is the
// only thing on the page that can tell a wrong root path from a term.
onPage((signal) => {
  if (document.documentElement.dataset.pageType !== 'not-found') return;
  void suggest(signal);
});
