import assert from 'node:assert/strict';
import {validMeal,endpointURL} from '../src/online-ai.js';
const base=endpointURL(process.env.REP_AI_URL);
const code=process.env.PREVIEW_ACCESS_CODE;
if(!code||code.length<24)throw Error('Missing private preview access code');
const photo='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA4KCw0LCQ4NDA0QDw4RFiQXFhQUFiwgIRokNC43NjMuMjI6QVNGOj1OPjIySGJJTlZYXV5dOEVmbWVabFNbXVn/2wBDAQ8QEBYTFioXFypZOzI7WVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVlZWVn/wAARCABAAEADASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAT/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AJQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/2Q==';
async function call(path,body,auth=true){const res=await fetch(base+'/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://localhost',...(auth?{Authorization:'Bearer '+code}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(70000),redirect:'error'});const result=await res.json();return {status:res.status,result,cors:res.headers.get('Access-Control-Allow-Origin')}}
const denied=await call('health',{},false);assert.equal(denied.status,401,'Unauthenticated request must fail');
const health=await call('health',{});assert.equal(health.status,200,'Service configuration check failed');assert.equal(health.cors,'https://localhost');assert.equal(health.result.ok,true);
const chat=await call('chat',{messages:[{role:'user',content:'What is progressive overload? Explain in one short sentence.'}]});assert.equal(chat.status,200,'Live chat request failed: '+chat.status);assert.ok(typeof chat.result.answer==='string'&&chat.result.answer.trim().length>10,'Live chat returned no answer');
const meal=await call('meal',{image:photo,description:'A plain gray test image. Identify only food that is actually visible.'});assert.equal(meal.status,200,'Live vision request failed: '+meal.status);assert.ok(validMeal(meal.result),'Invalid live nutrition result');assert.equal(meal.result.isMeal,false,'Blank image should not be identified as food');
assert.ok(['calories','protein','carbs','fat'].every(k=>meal.result[k]===0),'Nonfood must not have invented nutrition');
console.log('PASS: live auth, Android CORS, health, text generation, image input, structured nutrition output and nonfood handling. Real meal accuracy and physical camera still need testing.');
