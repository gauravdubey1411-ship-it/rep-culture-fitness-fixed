import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EXPANDED_EXERCISES} from '../src/exercise-expansion.js';
const file=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const review=JSON.parse(file('../quality/rep-3d-exercise-review.json'));
const app=file('../App.jsx');
test('every built-in exercise has its own 3D quality review record',()=>{
 const legacy=app.slice(app.indexOf('const EXERCISE_DB = ['),app.indexOf('const homeMoves='));
 const home=app.slice(app.indexOf('const homeMoves='),app.indexOf('for(const [id,name,primary,secondary,equipment,tier,swapGroup,cue] of homeMoves)'));
 const ids=[...Array.from(legacy.matchAll(/\{\s*id:\s*'([^']+)'/g),m=>m[1]),...Array.from(home.matchAll(/^\['([^']+)'/gm),m=>m[1]),...EXPANDED_EXERCISES.map(x=>x.id)];
 assert.ok(ids.length>=221);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(new Set(review.exercises.map(x=>x.id)).size,review.exercises.length);
 assert.deepEqual(review.exercises.map(x=>x.id).sort(),ids.sort());
 for(const e of review.exercises){
  assert.ok(['unverified','failed','verified'].includes(e.status));
  assert.ok(e.passedChecks.every(check=>review.requiredChecks.includes(check)));
  if(e.status==='verified'){
   assert.deepEqual([...new Set(e.passedChecks)].sort(),[...review.requiredChecks].sort());
   assert.ok(e.evidence?.length,'Verified exercise needs runtime evidence');
  }
 }
});
