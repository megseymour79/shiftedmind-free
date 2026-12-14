import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("deleting a profile removes every ShiftedMind-owned local-storage key", async () => {
  const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
  const wipe = app.slice(app.indexOf("export function wipe()"), app.indexOf("/* ---------------- the sky"));
  for (const key of [
    "shiftedmind.motion",
    "shiftedmind.motionHint",
    "shiftedmind.sound",
    "shiftedmind.voice",
    "shiftedmind.feedback.v1",
    "shiftedmind.startHidden",
    "shiftedmind.free.archetype",
    "sm-gym-best",
  ]) {
    assert.ok(wipe.includes(key), `${key} is included in profile deletion`);
  }
  assert.match(app, /const KEY\s*=\s*["\']shiftedmind\.free\.v2["\']/);
  assert.match(wipe, /\bKEY\b/);
  assert.match(wipe, /localStorage\.removeItem\(key\)/);
});

test("settings restore describes replacing the saved sky, not all browser preferences", async () => {
  const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");
  assert.match(ui, /Your current profile, stars, notes and reflections will be replaced/);
  assert.doesNotMatch(ui, /Everything currently in this browser will be replaced/);
});

test("privacy inventory names locally stored quiz results and practice personal-best scores", async () => {
  const privacy = await readFile(new URL("../privacy/index.html", import.meta.url), "utf8");
  assert.match(privacy, /Communication Archetype results/);
  assert.match(privacy, /personal-best scores/);
  assert.match(privacy, /dismissed hints/);
  assert.match(privacy, /Last updated 14 December 2026/);
});
