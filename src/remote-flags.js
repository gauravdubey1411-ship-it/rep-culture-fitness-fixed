const URL_VALUE=import.meta.env?.VITE_CONTROL_SUPABASE_URL;
const PUBLIC_KEY=import.meta.env?.VITE_CONTROL_SUPABASE_ANON_KEY;
export async function readRemoteFlags(signal){
 if(!URL_VALUE||!PUBLIC_KEY)return null;
 const u=new URL('/rest/v1/feature_flags',URL_VALUE);if(u.protocol!=='https:')return null;u.searchParams.set('select','name,enabled');
 const r=await fetch(u,{headers:{apikey:PUBLIC_KEY},cache:'no-store',signal});if(!r.ok)return null;const rows=await r.json();return Object.fromEntries(rows.map(x=>[x.name,x.enabled]));
}
