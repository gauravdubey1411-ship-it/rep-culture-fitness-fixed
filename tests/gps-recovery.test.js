import test from 'node:test';
import assert from 'node:assert/strict';
import {assessFix,splitRoute} from '../src/gps-recovery.js';
const a={lat:17,lon:78,t:100000,accuracy:5};
test('tunnel recovery does not invent distance',()=>{const b={...a,lon:78.01,t:140000};const x=assessFix(a,b,140000,100000);assert.equal(x.kind,'anchor');assert.equal(x.distance,0);assert.equal(x.point.segmentStart,true)});
test('weak and stale fixes rejected',()=>{assert.equal(assessFix(a,{...a,accuracy:100},100000,99000).kind,'weak');assert.equal(assessFix(a,a,130000,99000).kind,'weak')});
test('jitter filtered and movement counted',()=>{assert.equal(assessFix(a,{...a,t:101000,lon:78.000001},101000,100000).kind,'still');assert.equal(assessFix(a,{...a,t:103000,lon:78.0001},103000,100000).kind,'move')});
test('impossible jumps rejected and route segmented',()=>{assert.equal(assessFix(a,{...a,t:101000,lon:79},101000,100000).kind,'reject');assert.equal(splitRoute([a,{...a,segmentStart:true}]).length,2)});
