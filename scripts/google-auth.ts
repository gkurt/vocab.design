/**
 * One access token, for every Google API this repo talks to.
 *
 * Auth is the `vocab-analytics` service account, impersonated through the caller's own
 * gcloud credentials, so no key file exists anywhere. Run
 * `gcloud auth application-default login` once; the token is minted per process and
 * never written to disk.
 */

export const PROPERTY = process.env.GA_PROPERTY_ID ?? '551099625';
export const SERVICE_ACCOUNT = process.env.GA_SERVICE_ACCOUNT ?? 'vocab-analytics@vocab-design-506215.iam.gserviceaccount.com';
export const SEARCH_CONSOLE_SITE = process.env.SC_SITE ?? 'sc-domain:vocab.design';

/** Reading GA and Search Console. What the report needs, and nothing more. */
export const READ_SCOPES = ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/webmasters.readonly'];

/**
 * Writing the property's configuration, which is only ever registering a custom
 * dimension. Asked for separately so the report cannot hold a token that could change
 * anything.
 */
export const EDIT_SCOPES = ['https://www.googleapis.com/auth/analytics.edit'];

async function shell(command: string, args: string[]): Promise<string> {
  const proc = Bun.spawn([command, ...args], { stdout: 'pipe', stderr: 'pipe' });
  const [out, err, code] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text(), proc.exited]);
  if (code !== 0) throw new Error(`${command} failed: ${err.trim() || out.trim()}`);
  return out.trim();
}

export async function token(scopes: string[] = READ_SCOPES): Promise<string> {
  let caller: string;
  try {
    caller = await shell('gcloud', ['auth', 'application-default', 'print-access-token']);
  } catch {
    throw new Error('no gcloud credentials. Run: gcloud auth application-default login');
  }
  const response = await fetch(
    `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${SERVICE_ACCOUNT}:generateAccessToken`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${caller}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope: scopes, lifetime: '3600s' }),
    },
  );
  const body = (await response.json()) as { accessToken?: string; error?: { message?: string } };
  if (!body.accessToken) throw new Error(`could not impersonate ${SERVICE_ACCOUNT}: ${body.error?.message ?? response.statusText}`);
  return body.accessToken;
}
