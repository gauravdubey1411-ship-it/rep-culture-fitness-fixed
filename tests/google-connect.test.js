import test from 'node:test';import assert from 'node:assert/strict';import {normalizeMeal,parseMeal,parseMealHandoff} from '../src/google-connect.js';import {handleRPC,handleTransport} from '../server/google-connect.mjs';
const meal={"isMeal":true,"name":"Rice and dal","calories":401.2,"protein":14.56,"carbs":60,"fat":10,"items":[{"name":"Rice","portion":"1 bowl"}],"note":"Oil uncertain."};
test('meal estimate is a reviewable draft, not a saved record',()=>{const d=normalizeMeal(meal);assert.equal(d.calories,401);assert.equal(d.protein,14.6);assert.equal(d.source,'google-ai-estimate');assert.equal(d.requiresConfirmation,true);assert.deepEqual(parseMeal(JSON.stringify(meal)),d)});
test('rejects untrusted or non-meal output',()=>{for(const x of [{...meal,isMeal:false},{...meal,protein:-1},{...meal,calories:'400'},{...meal,items:[]},{...meal,userId:'other'},{...meal,items:[{name:'rice',portion:''}]}])assert.throws(()=>normalizeMeal(x));assert.throws(()=>parseMeal('not JSON'));assert.throws(()=>parseMeal('x'.repeat(12001)))});
const rpc=(method,params)=>({jsonrpc:'2.0',id:1,method,params});
test('MCP exposes only the read-only draft tool',()=>{assert.equal(handleRPC(rpc('initialize')).result.protocolVersion,'2025-11-25');const tools=handleRPC(rpc('tools/list')).result.tools;assert.equal(tools.length,1);assert.equal(tools[0].annotations.readOnlyHint,true);assert.equal(handleRPC(rpc('tools/call',{name:'draft_meal',arguments:meal})).result.structuredContent.requiresConfirmation,true);assert.equal(handleRPC(rpc('tools/call',{name:'draft_meal',arguments:{}})).result.isError,true);assert.equal(handleRPC(rpc('tools/call',{name:'save_meal'})).error.code,-32602)});
test('HTTP transport rejects unsupported or oversized requests',async()=>{let url='https://example.test/mcp';assert.equal((await handleTransport(new Request(url))).status,405);const post=body=>new Request(url,{method:'POST',headers:{'content-type':'application/json'},body});assert.equal((await handleTransport(post('x'.repeat(32769)))).status,413);let r=await handleTransport(post(JSON.stringify(rpc('tools/list'))));assert.equal(r.status,200);assert.equal((await r.json()).result.tools[0].name,'draft_meal')});

test('manual handoff accepts raw and MCP draft, revalidates all values, never saves',()=>{
 const a=parseMealHandoff(JSON.stringify(meal)),b=parseMealHandoff(JSON.stringify(normalizeMeal(meal)));
 assert.deepEqual(a,b);assert.equal(a.source,'user-imported-ai-estimate');assert.equal(a.requiresConfirmation,true);
 assert.throws(()=>parseMealHandoff(JSON.stringify({...normalizeMeal(meal),protein:-5})));
 assert.throws(()=>parseMealHandoff(JSON.stringify({...normalizeMeal(meal),userId:'other'})));
 assert.throws(()=>parseMealHandoff('not JSON'));
});
