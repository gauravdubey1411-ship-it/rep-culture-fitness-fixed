import test from 'node:test';import assert from 'node:assert/strict';
import {projectRecordedRoute,drawRouteOverlay} from '../src/route-overlay.js';
const p=(lat,lon,segmentStart=false)=>({lat,lon,segmentStart});
test('north-up route keeps real turn, equal scale and order',()=>{const [a,b,c]=projectRecordedRoute([p(0,0),p(0,.001),p(.001,.001)],{width:300,height:200,padding:10})[0];assert.ok(b.x>a.x);assert.equal(a.y,b.y);assert.equal(b.x,c.x);assert.ok(c.y<b.y);assert.ok(Math.abs((b.x-a.x)-(b.y-c.y))<.001)});
test('GPS gaps and invalid points are not bridged',()=>{const r=projectRecordedRoute([p(1,1),p(1,1.001),p(2,2,true),p(2,2.001)]);assert.equal(r.length,2);assert.equal(r[0].length,2);assert.deepEqual(projectRecordedRoute([p(1,1)]),[]);assert.deepEqual(projectRecordedRoute([p(1,1),p(1,1)]),[]);assert.deepEqual(projectRecordedRoute([p(1,1),p(NaN,1),p(1,2)]),[])});
test('overlay only strokes recorded segments and never paints a rectangle',()=>{let paths=0,strokes=0;const ctx={save(){},restore(){},beginPath(){paths++},moveTo(){},lineTo(){},stroke(){strokes++}};drawRouteOverlay(ctx,[[{x:1,y:1},{x:2,y:2}],[{x:3,y:3},{x:4,y:4}]]);assert.equal(paths,2);assert.equal(strokes,4)});
