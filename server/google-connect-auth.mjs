// OAuth resource server for the isolated REP Google Connect preview.
// The authorization server is external; this module does not issue access tokens.
// Require an RFC 7662 introspection provider capable of resource-bound,
 // client-specific, user-delegated scopes. Never accept Google ID tokens.
const DRAFT_SCOPE='meal:draft';
const secureURL=(value)=>{
 if(typeof value!=='string'||!value||value.length>2048)throw Error('Missing HTTPS configuration');
 const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.href!==value)throw Error('Expected canonical HTTPS URL');
 return u;
};
export function readConfig(env={}){
 const resource=secureURL(env.REP_MCP_RESOURCE);
 const issuer=secureURL(env.REP_OAUTH_ISSUER);
 const introspection=secureURL(env.REP_OAUTH_INTROSPECTION_URL);
 if(resource.pathname!=='/mcp'||introspection.origin!==issuer.origin)throw Error('Invalid resource or issuer configuration');
 const validId=v=>typeof v==='string'&&/^[A-Za-z0-9._~-]{1,200}$/.test(v);
 if(!validId(env.REP_OAUTH_GOOGLE_CLIENT_ID)||!validId(env.REP_OAUTH_INTROSPECTION_CLIENT_ID)||typeof env.REP_OAUTH_INTROSPECTION_SECRET!=='string'||!/^[\x21-\x7e]{32,512}$/.test(env.REP_OAUTH_INTROSPECTION_SECRET))throw Error('Missing OAuth client configuration');
 if(env.REP_OAUTH_GOOGLE_CLIENT_ID===env.REP_OAUTH_INTROSPECTION_CLIENT_ID)throw Error('Distinct OAuth client credentials required');
 return {resource:resource.href,origin:resource.origin,issuer:issuer.href,introspection:introspection.href,clientId:env.REP_OAUTH_GOOGLE_CLIENT_ID,introspectionClient:env.REP_OAUTH_INTROSPECTION_CLIENT_ID,secret:env.REP_OAUTH_INTROSPECTION_SECRET};
}
const fail=(status,code)=>({ok:false,status,code});
const headers={'Cache-Control':'no-store','Content-Type':'application/json','X-Content-Type-Options':'nosniff'};
const json=(data,status=200,extra={})=>new Response(JSON.stringify(data),{status,headers:{...headers,...extra}});
const metadataPath='/.well-known/oauth-protected-resource';
const metadataURL=c=>c.origin+metadataPath;
export function metadata(c){return {resource:c.resource,authorization_servers:[c.issuer],scopes_supported:[DRAFT_SCOPE],bearer_methods_supported:['header']}}
function audienceContains(aud,resource){return aud===resource||(Array.isArray(aud)&&aud.length===1&&aud[0]===resource)}
export function validateIntrospection(data,c,now=Math.floor(Date.now()/1000)){
 if(!data||typeof data!=='object'||data.active!==true||data.iss!==c.issuer||!audienceContains(data.aud,c.resource)||data.client_id!==c.clientId||typeof data.sub!=='string'||!data.sub.trim()||data.sub.length>255||!Number.isSafeInteger(data.exp)||data.exp<=now||data.exp>now+3600||data.nbf!==undefined&&(!Number.isSafeInteger(data.nbf)||data.nbf>now)||data.token_type!=='Bearer'&&data.token_type!=='bearer')return fail(401,'invalid_token');
 const scopes=typeof data.scope==='string'?new Set(data.scope.trim().split(/\s+/)):new Set();
 if(!scopes.has(DRAFT_SCOPE))return fail(403,'insufficient_scope');
 // Do not pass unnecessary claims or the token to the meal tool.
 return {ok:true,subject:data.sub};
}
export async function authenticate(request,c,fetcher=fetch,now=Math.floor(Date.now()/1000)){
 const auth=request.headers.get('Authorization')||'';
 const m=/^Bearer ([A-Za-z0-9._~+\/-]+=*)$/i.exec(auth);
 if(!m||m[1].length>8192)return fail(401,'invalid_token');
 try{
  const basic=btoa(encodeURIComponent(c.introspectionClient)+':'+encodeURIComponent(c.secret));
  const response=await fetcher(c.introspection,{method:'POST',headers:{Authorization:'Basic '+basic,'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:new URLSearchParams({token:m[1],token_type_hint:'access_token'}),redirect:'error',signal:AbortSignal.timeout(5000)});
  if(!response.ok)return fail(503,'authorization_unavailable');
  const raw=await response.text();
  if(raw.length>32768)return fail(503,'authorization_unavailable');
  return validateIntrospection(JSON.parse(raw),c,now);
 }catch{return fail(503,'authorization_unavailable')}
}
export function createProtectedHandler(transport,{fetcher=fetch}={}){
 return async (request,env={})=>{
  let c;try{c=readConfig(env)}catch{return json({error:'authorization_not_configured'},503)}
  const url=new URL(request.url);
  if(url.origin!==c.origin)return json({error:'not_found'},404);
  if(url.pathname===metadataPath||url.pathname===metadataPath+'/mcp'){
   return request.method==='GET'?json(metadata(c)):json({error:'method_not_allowed'},405,{Allow:'GET'});
  }
  if(url.pathname!=='/mcp')return json({error:'not_found'},404);
  if(request.method!=='POST')return json({error:'method_not_allowed'},405,{Allow:'POST'});
  const decision=await authenticate(request,c,fetcher);
  if(!decision.ok){
   const challenge='Bearer resource_metadata="'+metadataURL(c)+'", scope="'+DRAFT_SCOPE+'", error="'+decision.code+'"';
   return json({error:decision.code},decision.status,decision.status===503?{}:{'WWW-Authenticate':challenge});
  }
  // Current transport only prepares a stateless draft. No database access or write permission exists.
  return transport(request);
 };
}
