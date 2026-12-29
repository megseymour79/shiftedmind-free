import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../sky/guidedvisuals.js", import.meta.url), "utf8");
const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");
const motionlib = await readFile(new URL("../sky/motionlib.js", import.meta.url), "utf8");
const resetPage = await readFile(new URL("../three-minute-reset/index.html", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");

test("guided exercise visuals have a distinct purposeful mode for every interactive practice", () => {
  for (const mode of ["pattern", "reset", "observatory", "atmosphere", "conversation"]) {
    assert.ok(source.includes('mode: "' + mode + '"'), mode + " has its own visual");
  }
  assert.match(source, /interactiveMarkup/);
  assert.match(source, /requestAnimationFrame\(tick\)/);
});

test("guided visuals explain the light effect without making unsupported motion-state claims", () => {
  assert.doesNotMatch(motion, /Motion is off in Settings/);
  assert.match(motion, /The visual follows the spoken step/);
});

test("interactive visual hints explain that touch is optional and does not control progress", () => {
  assert.doesNotMatch(source, /Touch the picture and the light answers/);
  assert.match(source, /Optional:/);
  assert.match(source, /does not change your step or timer/i);
  for (const id of ["ninety-second-reset", "thought-observation", "emotional-acceptance", "rumination", "pre-conversation"]) {
    const start = source.indexOf('"' + id + '"') >= 0 ? source.indexOf('"' + id + '"') : source.indexOf(id + ":");
    assert.notEqual(start, -1, id + " exists");
    const end = source.indexOf("\n  },", start);
    assert.match(source.slice(start, end > start ? end : start + 500), /hint:/, id + " has a clear hint");
  }
});

test("the studio imports the updated guided visual hint module with a fresh cache key", () => {
  assert.match(motion, /guidedvisuals\.js\?v=20261213Ttouchguidance/);
});

test("all three-minute reset scenes use a substantial feature frame, never the thin strip", () => {
  for (const scene of ["release", "wave", "cosmicpath"]) {
    assert.match(resetPage, new RegExp('class="motion-frame motion-frame--feature"[^>]*data-motion-scene="' + scene + '"'));
  }
  assert.doesNotMatch(resetPage, /motion-frame--thin/);
  assert.match(css, /\.motion-frame--feature[^{]*\{[^}]*min-height:\s*9rem/s);
});

test("Release and Shift use full, purpose-built animated compositions", () => {
  assert.match(motionlib, /function drawReleaseFragments/);
  assert.match(motionlib, /function drawBreathChamber/);
  assert.match(motionlib, /drawReleaseFragments\(ctx, w, h, s\)/);
  assert.match(motionlib, /drawBreathChamber\(ctx, w, h, s\)/);
});

test("every Calm Studio practice renders vector stage artwork rather than a raster poster", () => {
  assert.ok(motion.includes("renderGuideArtwork(id, guide.stages.length, names)"));
  assert.ok(motion.includes("pv-art-layer"));
  const renderer = motion.slice(motion.indexOf("export function visualMarkup"), motion.indexOf("export function mountGuide"));
  assert.doesNotMatch(renderer, /data-pv-sky|<video/);
  assert.doesNotMatch(motion, /pv-art-image|data-practice-art|PRACTICE_ART/);
});

test("all 34 Calm Studio exercises have a dedicated stage guide or mapped breathing illustration", async () => {
  const content = await readFile(new URL("../sky/content.js", import.meta.url), "utf8");
  const ids = [...content.matchAll(/\bex\(\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(ids.length, 34);
  const guideStart = motion.indexOf("const GUIDES = {");
  const guideEnd = motion.indexOf("function guideFor", guideStart);
  const guides = motion.slice(guideStart, guideEnd);
  const breathingIds = ["physiological-sigh", "box-breath", "extended-exhale", "four-seven-eight", "diaphragmatic", "grounding-breath"];
  const missing = ids.filter((id) => !guides.includes('"' + id + '":') && !guides.includes(id + ":") && !breathingIds.includes(id));
  assert.deepEqual(missing, []);
  for (const id of ["activation", "triggers", "rumination"]) {
    assert.ok(guides.includes('"' + id + '":') || guides.includes(id + ":"), id + " has a dedicated guide");
  }
});
