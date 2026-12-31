import {MEAL_SCHEMA,MEAL_PROMPT,normalizeMeal} from '../src/google-connect.js';
import {createProtectedHandler} from './google-connect-auth.mjs';
const tool={name:'draft_meal',description:'Prepare an estimated nutrition draft from a meal analysis already performed by Google. Does not save or access any user record. The user must review and confirm in REP CULTURE.',inputSchema:MEAL_SCHEMA,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}};
export function handleRPC(req){
 if(!req||typeof req!=='object'||Array.isArray(req)||req.jsonrpc!=='2.0'||typeof req.method!=='string')return {jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}};
 const id=req.id;
 if(id===undefined&&req.method.startsWith('notifications/'))return null;
 const ok=result=>({jsonrpc:'2.0',id:id??null,result});
 const error=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}});
 if(req.method==='initialize')return ok({protocolVersion:'2025-11-25',capabilities:{tools:{}},serverInfo:{name:'rep-google-connect-preview',version:'0.1.0'},instructions:MEAL_PROMPT+' Use draft_meal only after analyzing the supplied meal. Never claim the draft was saved.'});
 if(req.method==='ping')return ok({});
 if(req.method==='tools/list')return ok({tools:[tool]});
 if(req.method==='tools/call'){
  if(req.params?.name!=='draft_meal')return error(-32602,'Unknown tool');
  try{const draft=normalizeMeal(req.params.arguments);return ok({content:[{type:'text',text:JSON.stringify(draft)}],structuredContent:draft})}catch(e){return ok({isError:true,content:[{type:'text',text:e.message}]})}
 }
 return error(-32601,'Method not found');
}
// Internal transport: no account access, no persistent records. Public entrypoint below requires authorization.
export async function handleTransport(request){
 if(new URL(request.url).pathname!=='/mcp')return new Response('Not found',{status:404});
 if(request.method!=='POST')return new Response('Method not allowed',{status:405,headers:{Allow:'POST'}});
 if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return new Response('Expected JSON',{status:415});
 const reader=request.body?.getReader();if(!reader)return new Response('Missing body',{status:400});
 let size=0,chunks=[];
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();return new Response('Payload too large',{status:413})}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
 let body;try{body=JSON.parse(new TextDecoder().decode(bytes))}catch{return Response.json({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}},{headers:{'Cache-Control':'no-store'}})}
 const result=handleRPC(body);return result===null?new Response(null,{status:202}):Response.json(result,{headers:{'Cache-Control':'no-store'}});
}
export default {fetch:createProtectedHandler(handleTransport)};
