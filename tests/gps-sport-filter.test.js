import test from "node:test";
import assert from "node:assert/strict";
import { assessFix, splitRoute } from "../src/gps-recovery.js";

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
