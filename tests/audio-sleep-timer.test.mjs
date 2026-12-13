import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("audio sleep deadline is restored after a full page navigation", async () => {
  const audio = await readFile(new URL("../sky/audio.js", import.meta.url), "utf8");
  const resume = audio.slice(audio.indexOf("export function resumeIfPlaying()"), audio.indexOf("export const sleepLeft"));
  assert.match(resume, /Number\(p\.sleepUntil\)\s*\|\|\s*0/);
  assert.match(resume, /const remaining = savedSleepUntil - Date\.now\(\)/);
  assert.match(resume, /if \(remaining > 0\)[\s\S]*?sleepUntil = savedSleepUntil[\s\S]*?armSleep\(remaining\)/);
  assert.match(resume, /savePrefs\(\{ \.\.\.p, playing: false, sleepUntil: 0 \}\)/);
  assert.match(resume, /if \(!p\.playing \|\| !p\.enabled\) return false/);
});
