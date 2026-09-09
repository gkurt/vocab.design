/**
 * The one way the site talks to analytics.
 *
 * `window.gtag` exists only when a measurement ID was configured at build time AND the
 * reader is not opted out (see Analytics.astro), so every call here is a no-op by
 * default: in dev, in a fork with no ID, under Do Not Track, and behind a blocker. That
 * is deliberate, so call sites never have to ask whether analytics is on.
 *
 * `DIMENSIONS` below is also the registry GA4 is held to. A parameter GA has never been
 * told about is COLLECTED and yet invisible: it does not exist as a dimension, so no
 * report can ask for it and nothing anywhere says so. Seven parameters sat in that state
 * for the site's first month. So the declaration is the type: a parameter absent from the
 * map is a compile error at the call site, and `bun run analytics:dimensions` reconciles
 * the map against the property.
 */

/** Everything a parameter value may be. GA4 takes strings, numbers and booleans. */
type Value = string | number | boolean;

/**
 * Every custom parameter the site sends, with the name and description GA shows for it.
 *
 * Adding one here is half the job: run `bun run analytics:dimensions` to register it, or
 * the data arrives and no report can read it. Removing one is the other half, and GA4
 * cannot delete a dimension, only archive it, so the map is the record of what is live.
 */
export const DIMENSIONS = {
  alias: { name: 'Alias arrived by', description: 'The alias a reader reached the term by, handed over from the redirect.' },
  asked: { name: 'Headword asked for', description: 'The last segment of a 404 URL, read as an attempt at a headword.' },
  category: { name: 'Search filter category', description: 'The category filter a search was narrowed to, when it was not All.' },
  corrected: { name: 'Corrected spelling', description: 'What a misspelled query was respelled to before it ran.' },
  dropped_words: { name: 'Dropped words', description: 'How many words the salvage pass shed before anything matched.' },
  names_result: { name: 'Query names the result', description: "Whether the top hit's headword contains what was typed." },
  page_type: { name: 'Page type', description: 'What kind of page this is, since terms live at the root.' },
  path: { name: 'Path not found', description: 'The URL the dictionary was asked for and does not answer.' },
  position: { name: 'Result position', description: 'How far down the list the taken result sat.' },
  ran: { name: 'Query that ran', description: 'What the search actually ran, once the salvage pass had shortened it.' },
  relation: { name: 'Relation kind', description: 'Which kind of graph edge was crossed.' },
  result: { name: 'Result taken', description: 'The path of the search result the reader took.' },
  results: { name: 'Result count', description: 'How many results were on screen.' },
  search_term: { name: 'Site search term', description: 'What the reader typed into our own search box.' },
  suggestions: { name: 'Suggestion count', description: 'How many spellings the 404 could offer. Zero is a word we do not have.' },
  surface: { name: 'Search surface', description: 'Whether the search was the page or the modal.' },
  tag: { name: 'Search filter tag', description: 'The tag filter a search was narrowed to, when it was not All.' },
  term: { name: 'Term', description: 'The slug an alias resolved to.' },
  term_category: { name: 'Term category', description: "The term's category, which its URL never says." },
  to: { name: 'Relation target', description: 'Where a crossed edge or a header link led.' },
  top_result: { name: 'Top result', description: 'The headword of the first hit, which is what the query was actually answered with.' },
  via: { name: 'Search opened via', description: 'Whether the modal was opened from the nav, by slash, or by Cmd/Ctrl+K.' },
  words: { name: 'Word count', description: 'How many words a query that matched nothing was made of.' },
} as const satisfies Record<string, { name: string; description: string }>;

/** A parameter the site is allowed to send, which is one GA has been told about. */
export type Dimension = keyof typeof DIMENSIONS;

export type Params = Partial<Record<Dimension, Value>>;

/**
 * What the tag itself accepts, which is wider than what we send: `page_view` carries two
 * of GA's own built-ins, and a built-in is a dimension already.
 */
type GtagParams = Record<string, Value>;

declare global {
  interface Window {
    gtag?: {
      (command: 'event', name: string, params?: GtagParams): void;
      /** Parameters every later event carries. The tag's own `config` sets them once. */
      (command: 'set', params: GtagParams): void;
    };
  }
}

/** GA4 truncates a parameter value at 100 characters, and a query can be a sentence. */
const MAX_VALUE = 100;

export function clip(value: string): string {
  return value.length > MAX_VALUE ? value.slice(0, MAX_VALUE) : value;
}

export function track(name: string, params: Params = {}): void {
  const gtag = window.gtag;
  if (!gtag) return;
  gtag('event', name, clean(params));
}

/**
 * A page view for a page the browser never loaded.
 *
 * The tag counts one view when it starts up, which under client-side navigation is the
 * first page of a visit and no other: everything after that is a swapped document in the
 * same realm, and a reader who reads six terms would be a reader who read one. So a
 * navigation says so itself. `set` first, because the two parameters that describe the
 * page are sticky ones from the tag's `config` (SPEC §10) and would otherwise still
 * describe the page the reader has left, on this view and on every event after it.
 */
export function pageView(page: Params): void {
  const gtag = window.gtag;
  if (!gtag) return;
  // Every parameter is stated, the empty ones included, because `set` MERGES: one left
  // out keeps whatever the page before it had, and a term's category would follow the
  // reader out onto the listings. Empty rather than absent is also what the tag's own
  // `config` sends on a cold load, so the two paths report the same shape.
  const sticky: GtagParams = {};
  for (const [key, value] of Object.entries(page)) sticky[key] = typeof value === 'string' ? clip(value) : (value ?? '');
  gtag('set', sticky);
  gtag('event', 'page_view', { page_location: location.href, page_title: document.title });
}

function clean(params: Params): GtagParams {
  const out: GtagParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    out[key] = typeof value === 'string' ? clip(value) : value;
  }
  return out;
}
