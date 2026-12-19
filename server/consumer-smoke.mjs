const base=process.env.REP_AI_URL;
if(!base)throw Error('No deployment URL');
async function post(path,body,token){const r=await fetch(base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});if(!r.ok)throw Error(path+' smoke test failed: '+r.status);return r.json()}
const session=await post('session',{});if(!session.token)throw Error('No consumer session');
const health=await post('health',{},session.token);if(!health.ok||!health.budgetConfigured)throw Error('Consumer health failed');
const chat=await post('chat',{messages:[{role:'user',content:'Say hello in one short sentence.'}]},session.token);if(!chat.answer)throw Error('Consumer chat failed');
if(process.env.ENABLE_WEB_SEARCH==='true'){const result=await post('chat',{research:true,messages:[{role:'user',content:'Find the official WHO physical activity guidance and cite it.'}]},session.token);if(!result.sources?.length)throw Error('No live citations')}
console.log('Automatic session and chat smoke tests passed; web research tested if enabled.');
