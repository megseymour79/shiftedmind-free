import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const audio = await readFile(new URL("../sky/audio.js", import.meta.url), "utf8");
const studio = await readFile(new URL("../sky/studio.js", import.meta.url), "utf8");
const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");
const exerciseContent = await readFile(new URL("../sky/content.js", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");

test("speech exposes a completion callback and only completes after the utterance queue ends", () => {
  assert.match(audio, /onComplete/);
  assert.match(audio, /if \(index >= lines\.length\) \{ done\(\); return; \}/);
  assert.match(audio, /utter\.onend = finish/);
});

test("guided step timers wait for narration before beginning or advancing", () => {
  assert.match(studio, /waitingForSpeech: false/);
  assert.match(studio, /!guided\.running \|\| guided\.paused \|\| guided\.waitingForSpeech/);
  assert.match(studio, /waitingForSpeech = false;[\s\S]{0,180}guided\.lastTickAt = Date\.now\(\)/);
  assert.match(studio, /stopVoice\(\)/);
});

test("all six breathing practices use their dedicated supplied artwork and guided stage labels", () => {
  const expected = [
    "01-box-breathing.png",
    "02-physiological-sigh.png",
    "03-extended-exhalation.png",
    "04-4-7-8-breathing.png",
    "05-diaphragmatic-breathing.png",
    "08-breath-of-calm.png",
  ];
  for (const asset of expected) assert.ok(motion.includes(asset), asset + " is mapped");
  assert.match(motion, /data-breath-phase/);
  assert.match(motion, /data-breath-phase-index/);
  assert.match(studio, /markStage\(orb, breath\.index\)/);
  for (const id of ["physiological-sigh", "box-breath", "extended-exhale", "four-seven-eight", "diaphragmatic", "grounding-breath"]) {
    assert.ok(exerciseContent.includes('"' + id + '"') || exerciseContent.includes(id + ":"), id + " has a breathing sequence");
  }
});

test("breathing art is static when reduced motion is requested", () => {
  assert.match(css, /prefers-reduced-motion\\s*:\\s*reduce/);
});
