// Durable Object: atomic global preview budget, aggregate usage only (no prompts, photos or identity).
export class RepBudget {
 constructor(ctx,env){this.ctx=ctx;this.env=env;}
 async fetch(req){
  const path=new URL(req.url).pathname,day=new Date().toISOString().slice(0,10);
  const max=Math.min(10000,Math.max(1,Number(this.env.DAILY_REQUEST_LIMIT)||100));
  const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
  if(path==='/stats'){const row=await this.ctx.storage.get('day:'+day);return response({day,limit:max,...(row||{requests:0,success:0,errors:0,chat:0,meal:0,inputTokens:0,outputTokens:0,latencyMs:0})})}
  if(req.method!=='POST')return response({error:'Not found'},404);
  const b=await req.json();
  if(path==='/reserve'&&!['chat','meal'].includes(b.kind))return response({error:'Invalid request type'},400);
  if(!['/reserve','/complete'].includes(path))return response({error:'Not found'},404);
  return this.ctx.storage.transaction(async tx=>{
   const key='day:'+day, row=await tx.get(key)||{requests:0,success:0,errors:0,chat:0,meal:0,inputTokens:0,outputTokens:0,latencyMs:0};
   if(path==='/reserve'){if(row.requests>=max)return response({allowed:false},429);if(b.bucket){if(!/^[a-f0-9]{32}$/.test(b.bucket))return response({allowed:false},400);const key2='client:'+day+':'+b.bucket;const count=Number(await tx.get(key2))||0;const cap=Math.min(50,Math.max(1,Number(this.env.CLIENT_DAILY_LIMIT)||10));if(count>=cap)return response({allowed:false},429);await tx.put(key2,count+1)}row.requests++;row[b.kind]++}
   else {row[b.ok?'success':'errors']++;for(const k of ['inputTokens','outputTokens','latencyMs'])row[k]+=Math.min(10000000,Math.max(0,Number(b[k])||0));}
   await tx.put(key,row);return response({allowed:true});
  });
 }
}
export function budgetStub(env){return env.BUDGET?.get(env.BUDGET.idFromName('global-preview'))}
export async function budgetCall(env,path,body){const stub=budgetStub(env);if(!stub)throw Error('AI budget is not configured');return stub.fetch('https://budget.internal/'+path,{method:body?'POST':'GET',...(body?{body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{})})}
