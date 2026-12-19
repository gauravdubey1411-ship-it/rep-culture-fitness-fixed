// Short-lived anonymous beta sessions. No shared access code or provider key in APK.
const enc=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
async function sign(value,secret){const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,enc.encode(value)))}
const equal=(a,b)=>{if(typeof a!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0};
export function betaEnabled(env){return env.ENABLE_CONSUMER_BETA==='true'&&typeof env.SESSION_SIGNING_KEY==='string'&&env.SESSION_SIGNING_KEY.length>=32&&!!env.BUDGET&&!!env.LIMIT&&!!env.OPENAI_API_KEY}
export async function clientBucket(req,env){const ip=req.headers.get('CF-Connecting-IP')||'unknown';return (await sign('ip:'+ip,env.SESSION_SIGNING_KEY)).slice(0,32)}
export async function issueSession(env,now=Date.now()){if(!betaEnabled(env))throw Error('Consumer beta disabled');const id=crypto.randomUUID().replaceAll('-',''),expiry=Math.floor(now/1000)+3600,body='rep1.'+id+'.'+expiry;return {token:body+'.'+await sign(body,env.SESSION_SIGNING_KEY),expiresAt:expiry*1000}}
export async function verifySession(header,env,now=Date.now()){if(!betaEnabled(env)||typeof header!=='string')return null;const m=/^Bearer (rep1\.([a-f0-9]{32})\.(\d{10}))\.([a-f0-9]{64})$/.exec(header);if(!m||Number(m[3])*1000<=now||Number(m[3])*1000>now+3600000)return null;return equal(m[4],await sign(m[1],env.SESSION_SIGNING_KEY))?m[2]:null}
