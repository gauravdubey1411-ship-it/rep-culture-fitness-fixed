import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GROUPS,splitSides} from '../src/rep-human-mesh.js';
const d=JSON.parse(readFileSync(new URL('../src/rep-human-data.json',import.meta.url),'utf8'));
const dec=(s,Type)=>{const b=Buffer.from(s,'base64');return new Type(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))};
test('bundled human geometry, clothing and muscle indices are complete',()=>{
 const p=dec(d.positions,Float32Array), n=dec(d.normals,Int8Array);
 assert.equal(p.length,d.vertexCount*3);assert.equal(n.length,p.length);
 assert.ok(p.every(Number.isFinite));
 assert.equal(d.groupOrder.length,12);assert.equal(new Set(Object.values(GROUPS)).size,10);
 for(const key of ['body','eyes','shorts','shortsTrim','trainerUpper','trainerSole','trainerTrim',...d.groupOrder]){
  const ids=dec(d.indices[key],Uint16Array);
  assert.ok(ids.length>0&&ids.length%3===0,key);
  assert.ok(ids.every(i=>i<d.vertexCount),key);
  if(GROUPS[key]){const sides=splitSides(ids,p);assert.equal(sides[0].length+sides[1].length,ids.length);assert.ok(sides.every(s=>s.length>0),key)}
 }
});
