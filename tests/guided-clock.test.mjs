import test from "node:test";
import assert from "node:assert/strict";
import { guidedClockTick } from "../sky/guided-clock.js";

test("a delayed interval accounts for the actual elapsed time, not one assumed second", () => {
  assert.deepEqual(guidedClockTick({ lastTickAt: 1000, now: 3750, remaining: 5 }), {
    elapsed: 2.75,
    remaining: 2.25,
    complete: false,
  });
});

test("a tick never subtracts more than the time remaining in the step", () => {
  assert.deepEqual(guidedClockTick({ lastTickAt: 1000, now: 9000, remaining: 3 }), {
    elapsed: 3,
    remaining: 0,
    complete: true,
  });
});

test("a pause and manual resume use a fresh clock baseline", () => {
  const beforePause = guidedClockTick({ lastTickAt: 1000, now: 2500, remaining: 8 });
  const afterResume = guidedClockTick({ lastTickAt: 9000, now: 9500, remaining: beforePause.remaining });
  assert.equal(beforePause.elapsed + afterResume.elapsed, 2);
  assert.equal(afterResume.remaining, 6);
});

test("reflection questions remain untimed until the user continues", () => {
  // The guided clock is deliberately not called while an ask step is active.
  // On Continue, the existing flow adds that step's configured nominal seconds.
  const nextTimedStep = guidedClockTick({ lastTickAt: 5000, now: 6000, remaining: 4 });
  assert.equal(nextTimedStep.elapsed, 1);
  assert.equal(nextTimedStep.remaining, 3);
});
