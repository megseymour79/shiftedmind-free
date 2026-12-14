import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../sky/guidedvisuals.js", import.meta.url), "utf8");
const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");
const motionlib = await readFile(new URL("../sky/motionlib.js", import.meta.url), "utf8");
const resetPage = await readFile(new URL("../three-minute-reset/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");

test("guided exercise visuals have a distinct purposeful drawing for every interactive mode", () => {
  for (const mode of ["pattern", "reset", "observatory", "atmosphere", "conversation"]) {
    assert.match(source, new RegExp(`mode === "${mode}"`), `${mode} has its own visual`);
  }
  assert.match(source, /paintPurpose\\(ctx, w, h, mode, clock, animate\\)/);
  assert.match(source, /requestAnimationFrame\\(tick\\)/);
});

test("guided visuals no longer claim motion is off when the state is unknown", () => {
  assert.doesNotMatch(motion, /Motion is off in Settings/);
  assert.match(motion, /The light follows this practice/);
});

test("interactive visual hints explain the optional effect instead of implying progress is controlled by touch", () => {
  assert.doesNotMatch(source, /Touch the picture and the light answers/);
  assert.match(source, /Optional:/);
  assert.match(source, /does not change your step or timer/i);
  for (const id of ["ninety-second-reset", "thought-observation", "emotional-acceptance", "rumination", "pre-conversation"]) {
    assert.match(source, new RegExp(`(?:\\\\"${id}\\\\ "|${id})\\\\s*:\\\\s*\\\\{[\\\\s\\\\S]*?hint:`), `${id} has a clear hint`);
  }
});

test("the studio imports the updated guided visual hint module with a fresh cache key", () => {
  assert.match(motion, /guidedvisuals\\.js\\?v=20261213Ttouchguidance/);
});

test("the three-minute reset does not use the thin, faint-line treatment shown in the supplied screenshots", () => {
  assert.match(resetPage, /data-motion-scene="release"[^>]*class=/);
  assert.match(resetPage, /data-motion-scene="wave"[^>]*class=/);
  assert.match(resetPage, /motion-frame--feature/);
  assert.doesNotMatch(resetPage, /motion-frame--thin/);
  assert.match(css, /\\.motion-frame--feature[^{]*\\{[^}]*min-height:\\s*9rem/s);
});

test("Release and Shift use full, purpose-built animated compositions rather than tiny central orbs and hairline waves", () => {
  assert.match(motionlib, /function drawReleaseFragments/);
  assert.match(motionlib, /function drawBreathChamber/);
  assert.match(motionlib, /drawReleaseFragments\\(ctx, w, h, s\\)/);
  assert.match(motionlib, /drawBreathChamber\\(ctx, w, h, s\\)/);
});
