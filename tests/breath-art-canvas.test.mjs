import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { mountBreathArt } from "../sky/breath-art.js";

const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");
const artSource = await readFile(new URL("../sky/breath-art.js", import.meta.url), "utf8");

test("breathing and selected non-breath practices mount dedicated canvas artwork over the celestial sky", () => {
  assert.match(motion, /data-pv-breath-art/);
  assert.match(motion, /mountBreathArt/);
  for (const id of ["physiological-sigh", "box-breath", "extended-exhale", "four-seven-eight", "diaphragmatic", "grounding-breath", "five-senses", "thought-observation", "emotional-acceptance", "mindful-listening", "self-compassion", "release-the-loop", "body-scan", "sensory-grounding", "thought-vs-fact", "rumination", "weather-report", "moment-of-perspective", "pre-conversation", "stimulus-response", "triggers", "activation", "before-you-respond", "transitions", "inner-safety", "bandwidth-unload", "tension-space", "ego-unhook", "return-to-yourself", "after-difficult", "body-signals", "ninety-second-reset", "overthinking-pause", "sigh-tone"]) {
    assert.ok(motion.includes(id), id + " is wired into a guided practice");
    if (!["physiological-sigh", "box-breath", "extended-exhale", "four-seven-eight", "diaphragmatic", "grounding-breath"].includes(id)) {
      assert.match(artSource, new RegExp(`["\\x27]?${id}["\\x27]?\\s*:\\s*draw`), id + " has its own canvas composition");
    }
  }
  assert.match(css, /\.pv-breath-canvas/);
  assert.match(css, /\.pv-has-breath-art \.pv-sky-art/);
});

test("canvas artwork respects reduced motion and the existing practice clock", async () => {
  const art = await readFile(new URL("../sky/breath-art.js", import.meta.url), "utf8").catch(() => "");
  assert.equal(typeof mountBreathArt, "function");
  assert.match(art, /prefers-reduced-motion/);
  assert.match(art, /dataset\.stage/);
  assert.match(art, /--pv-fill/);
  assert.match(motion, /breathPainter\.update/);
});
