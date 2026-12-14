import test from "node:test";
import assert from "node:assert/strict";
import { guidedClockTick, guidedClockPause } from "../sky/guided-clock.js";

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

test("a pause accounts for the fraction of a second since the last interval callback", () => {
  assert.deepEqual(guidedClockPause({ lastTickAt: 1000, now: 1625, remaining: 8 }), {
    elapsed: 0.625,
    remaining: 7.375,
    complete: false,
  });
});

test("pausing at the end of a step marks it complete without advancing automatically", () => {
  assert.deepEqual(guidedClockPause({ lastTickAt: 1000, now: 5000, remaining: 4 }), {
    elapsed: 4,
    remaining: 0,
    complete: true,
  });
});

test("reflection questions remain untimed while waiting for the user", () => {
  assert.deepEqual(guidedClockPause({ lastTickAt: null, now: 9000, remaining: 4, waiting: true }), {
    elapsed: 0,
    remaining: 4,
    complete: false,
  });
});

test("a pause and manual resume use a fresh clock baseline", () => {
  const beforePause = guidedClockTick({ lastTickAt: 1000, now: 2500, remaining: 8 });
  const afterResume = guidedClockTick({ lastTickAt: 9000, now: 9500, remaining: beforePause.remaining });
  assert.equal(beforePause.elapsed + afterResume.elapsed, 2);
  assert.equal(afterResume.remaining, 6);
});
