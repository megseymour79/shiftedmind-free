import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const app = read("../sky/app.js");
const studio = read("../sky/studio.js");
const audio = read("../sky/audio.js");
const motion = read("../sky/motion.js");
const shell = read("../sky/shell.css");
const reflections = read("../explore/reflections/index.html");

test("main tab destinations are stable and Exercises is the studio label", () => {
  assert.match(app, /\["\/studio", "Exercises", "Exercises"/);
  assert.match(app, /const MAIN_DESTINATIONS = \["\/dashboard", "\/reset", "\/studio", "\/connect", "\/explore"\]/);
  assert.match(app, /"\/explore\/reflections"/);
});

test("guided timer waits for speech completion before counting down", () => {
  assert.match(audio, /onComplete/);
  assert.match(studio, /guided\.waitingForSpeech = true/);
  assert.match(studio, /guided\.waitingForSpeech\) return/);
  assert.match(studio, /onComplete: \(\) =>/);
});

test("breathing art is purpose-mapped vector artwork and stage-labelled", () => {
  for (const mapping of ['"physiological-sigh": sighArt', '"box-breath": boxArt', '"extended-exhale": exhaleArt', '"four-seven-eight": holdArt', "diaphragmatic: bellyArt", '"grounding-breath": groundArt']) {
    assert.ok(motion.includes(mapping), mapping);
  }
  assert.match(motion, /data-breath-phase/);
  assert.match(motion, /data-breath-phase-index/);
  assert.match(shell, /\.pv-breath-phase/);
});

test("original standalone launch explains the separate experience and return route", () => {
  assert.match(reflections, /separate interactive experience in a new tab/i);
  assert.match(reflections, /originalExperienceNote/);
});

test("fixed navigation reserves safe-area space and footer groups stay readable", () => {
  assert.match(shell, /padding-bottom: calc\(var\(--tabbar\) \+ env\(safe-area-inset-bottom, 0px\) \+ 1rem\)/);
  assert.match(shell, /\.foot-group/);
});
