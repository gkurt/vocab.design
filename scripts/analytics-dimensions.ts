/**
 * The custom dimension registry, reconciled (SPEC §10).
 *
 * A GA4 event parameter is collected whether or not the property has been told about it,
 * and an unregistered one is unreadable: it is not a dimension, so no report can ask for
 * it, the API answers "not a valid dimension", and nothing anywhere says the data is
 * sitting there. Seven of the site's parameters were in that state for its whole first
 * month (`path`, `asked`, `suggestions`, `corrected`, `result`, `category`, `tag`), which
 * is why every 404 in the property is a count with no URL attached to it.
 *
 * Registering one is a form in the GA console, which is exactly the kind of configuration
 * that cannot be diffed or reviewed, so it lives here instead. `DIMENSIONS` in
 * `#src/lib/track.ts` is the declaration, the type the call sites are held to, and the
 * input to this script, all at once.
 *
 *   bun run analytics:dimensions            # the diff: what is registered, what is not
 *   bun run analytics:dimensions --apply    # register the missing ones
 *
 * GA4 cannot DELETE a custom dimension, only archive it, so this script only ever adds.
 * A parameter dropped from the map is reported as a stray and left alone, to be archived
 * by hand once its historical data stops mattering.
 */

import { EDIT_SCOPES, PROPERTY, READ_SCOPES, token } from '#scripts/google-auth.ts';
import { DIMENSIONS } from '#src/lib/track.ts';

/** GA4's own limits on the three fields, which it enforces with an opaque 400. */
const LIMITS = { parameterName: 40, displayName: 82, description: 150 };

/** Event scope, because every one of these describes a single event, not a user. */
const SCOPE = 'EVENT';

interface CustomDimension {
  name?: string;
  parameterName?: string;
  displayName?: string;
  description?: string;
  scope?: string;
}

const ADMIN = `https://analyticsadmin.googleapis.com/v1beta/properties/${PROPERTY}/customDimensions`;

async function registered(auth: string): Promise<CustomDimension[]> {
  const all: CustomDimension[] = [];
  let pageToken = '';
  do {
    const url = `${ADMIN}?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${auth}` } });
    const body = (await response.json()) as { customDimensions?: CustomDimension[]; nextPageToken?: string; error?: { message?: string } };
    if (body.error) throw new Error(body.error.message ?? response.statusText);
    all.push(...(body.customDimensions ?? []));
    pageToken = body.nextPageToken ?? '';
  } while (pageToken);
  return all;
}

async function create(auth: string, parameterName: string, displayName: string, description: string): Promise<void> {
  const response = await fetch(ADMIN, {
    method: 'POST',
    headers: { Authorization: `Bearer ${auth}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ parameterName, displayName, description, scope: SCOPE }),
  });
  const body = (await response.json()) as { error?: { message?: string } };
  if (body.error) throw new Error(body.error.message ?? response.statusText);
}

/** A field over its limit fails with a 400 that does not say which field, so say it here. */
function tooLong(parameter: string, name: string, description: string): string | undefined {
  if (parameter.length > LIMITS.parameterName) return `parameter name is ${parameter.length} characters, max ${LIMITS.parameterName}`;
  if (name.length > LIMITS.displayName) return `display name is ${name.length} characters, max ${LIMITS.displayName}`;
  if (description.length > LIMITS.description) return `description is ${description.length} characters, max ${LIMITS.description}`;
  return undefined;
}

const apply = process.argv.slice(2).includes('--apply');

const declared = Object.entries(DIMENSIONS).map(([parameter, { name, description }]) => ({ parameter, name, description }));

for (const { parameter, name, description } of declared) {
  const problem = tooLong(parameter, name, description);
  if (problem) {
    console.error(`\n${parameter}: ${problem}. Fix DIMENSIONS in src/lib/track.ts.\n`);
    process.exit(1);
  }
}

const live = await registered(await token(READ_SCOPES));
const known = new Set(live.map((dimension) => dimension.parameterName));
const missing = declared.filter(({ parameter }) => !known.has(parameter));
const stray = live.filter((dimension) => dimension.parameterName && !(dimension.parameterName in DIMENSIONS));

console.log(`\nvocab.design · custom dimensions · property ${PROPERTY}\n${'='.repeat(64)}`);
console.log(`\nDeclared in src/lib/track.ts: ${declared.length}`);
console.log(`Registered in GA4:            ${live.length}`);

if (stray.length > 0) {
  console.log('\nRegistered but no longer sent');
  console.log('  Collected historically and safe to leave. GA4 archives rather than deletes.');
  for (const dimension of stray) console.log(`  ${dimension.parameterName}  "${dimension.displayName}"`);
}

if (missing.length === 0) {
  console.log('\nNothing missing. Every parameter the site sends is readable.\n');
} else {
  console.log(`\nSent but not registered (${missing.length})`);
  console.log('  Collected by GA and invisible to every report until registered.');
  for (const { parameter, name } of missing) console.log(`  ${parameter}  "${name}"`);
  if (!apply) {
    console.log('\nRun with --apply to register them.\n');
  } else {
    const auth = await token(EDIT_SCOPES);
    console.log('\nRegistering');
    let failed = 0;
    for (const { parameter, name, description } of missing) {
      try {
        await create(auth, parameter, name, description);
        console.log(`  ${parameter}  registered`);
      } catch (error) {
        failed += 1;
        console.log(`  ${parameter}  FAILED: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    console.log('\nA new dimension collects from now on and reports in a day or two. It is not');
    console.log('retroactive: events already in the property keep the parameter unreadable.\n');
    if (failed > 0) process.exit(1);
  }
}
