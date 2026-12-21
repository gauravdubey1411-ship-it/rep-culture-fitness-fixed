import test from "node:test";
import assert from "node:assert/strict";
import { assessFix, splitRoute, privateRoute, distanceMetres, replayNativeSegment } from "../src/gps-recovery.js";

const a = { lat: 17.4, lon: 78.4, t: 100000, accuracy: 5 };
const b = { ...a, lat: 17.40018, t: 101000 };

test("sport-specific limits distinguish cycling from walking and running", () => {
  assert.equal(assessFix(a, b, 101000, 100000, "Cycling").kind, "move");
  assert.equal(assessFix(a, b, 101000, 100000, "Walking").kind, "reject");
  assert.equal(assessFix(a, b, 101000, 100000, "Outdoor run").kind, "reject");
});

test("duplicate timestamp rejected even when no route anchor exists", () => {
  assert.equal(assessFix(null, a, 100000, 100000).kind, "reject");
});

test("signal gap starts a fresh segment without adding missing distance", () => {
  const result = assessFix(a, { ...b, t: 120000 }, 120000, 100000);
  assert.equal(result.kind, "anchor");
  assert.equal(result.distance, 0);
  assert.equal(result.point.segmentStart, true);
  assert.equal(splitRoute([{ ...a, segmentStart: true }, b, result.point]).length, 2);
});

test("weak fixes and stationary movement do not accumulate distance", () => {
  assert.equal(assessFix(a, { ...b, accuracy: 50 }, 101000, 100000).kind, "weak");
  assert.equal(assessFix(a, { ...a, t: 101000 }, 101000, 100000).kind, "still");
});

test("route privacy removes points near both endpoints and hides short routes", () => {
  const route = Array.from({length:21},(_,i)=>({...a,lat:a.lat+i*.001,t:a.t+i*1000}));
  const cropped = privateRoute(route,500,500);
  assert.ok(cropped.length>1);
  assert.ok(cropped.every(p=>distanceMetres(route[0],p)>=500&&distanceMetres(route.at(-1),p)>=500));
  assert.deepEqual(privateRoute(route.slice(0,3),500,500),[]);
});

test("native recovery reconstructs missing fixes without counting live distance twice", () => {
 const segment={baseCount:0,baseMetres:0,baseGaps:0,baseElapsed:0,started:a.t};
 const c={...b,lat:a.lat+.00036,t:b.t+1000};
 const replay=replayNativeSegment([a,b],segment,[a,b,c],"Cycling");
 assert.equal(replay.points.length,3);
 assert.ok(Math.abs(replay.metres-distanceMetres(a,c))<.01);
 assert.equal(replayNativeSegment([a,b],segment,[a,c],"Cycling"),null);
 const gap=replayNativeSegment([],segment,[a,b,{...c,t:b.t+24000}],"Cycling");
 assert.equal(gap.gaps,1);
 assert.equal(gap.points.at(-1).segmentStart,true);
});
