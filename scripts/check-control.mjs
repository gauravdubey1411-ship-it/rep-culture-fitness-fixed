import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const url = process.env.VITE_CONTROL_SUPABASE_URL;
const key = process.env.VITE_CONTROL_SUPABASE_ANON_KEY;
function fail(message) {
  console.error(message);
  process.exit(1);
}

const ref = /^https:\/\/([a-z0-9]{20})\.supabase\.co\/?$/.exec(url)?.[1];
if (!ref) fail('Missing or invalid VITE_CONTROL_SUPABASE_URL');
if (!key) fail('Missing VITE_CONTROL_SUPABASE_ANON_KEY');
if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
  let claims;
  try {
    if (key.split('.').length === 3)
      claims = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString());
  } catch {}
  if (claims?.role !== 'anon' || claims.ref !== ref)
    fail('Expected a public anon key for the configured project');
}

if (process.argv[2]) {
  const dir = process.argv[2];
  const assets = readdirSync(dir, { recursive: true })
    .filter(name => name.endsWith('.js'))
    .map(name => readFileSync(join(dir, name), 'utf8'));
  for (const value of [url, key, '/rest/v1/product_config', 'rep-app'])
    if (!assets.some(asset => asset.includes(value)))
      fail('Compiled assets are missing REP CULTURE control configuration');
} else {
  try {
    const endpoint = new URL('/rest/v1/product_config', url);
    endpoint.search = 'product=eq.rep-app&select=product,announcement,announcement_enabled,release_url,release_version,updated_at';
    const response = await fetch(endpoint, {
      headers: { apikey: key }, redirect: 'error', signal: AbortSignal.timeout(15000)
    });
    if (response.status === 404) {
      const error = await response.json().catch(() => null);
      if (['PGRST205', '42P01'].includes(error?.code))
        fail('Missing public.product_config in the Supabase REST schema');
    }
    if (!response.ok) fail('Supabase read failed with HTTP ' + response.status);
    const rows = await response.json();
    if (rows?.length !== 1 || rows[0]?.product !== 'rep-app')
      fail('Expected one public rep-app configuration row');
  } catch {
    fail('Could not read Supabase product configuration');
  }
}
