import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const map = JSON.parse(readFileSync(new URL("../assets/37-motion-graphics/usage-map.json", import.meta.url), "utf8"));
const motion = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
test("all 37 supplied image pairs remain catalogued with an explicit archive disposition", () => {
  assert.equal(map.items.length, 37);
  assert.equal(new Set(map.items.map(item => item.asset)).size, 37);
  assert.ok(map.items.every(item => item.status === "Archive reference only" && item.note));
});
test("active guided exercises do not render low-resolution raster poster art", () => {
  assert.doesNotMatch(motion, /PRACTICE_ART|pv-art-image|data-practice-art/);
  assert.ok(motion.includes("renderGuideArtwork(id, guide.stages.length, names)"));
  assert.ok(motion.includes("pv-art-layer"));
  const renderer = motion.slice(motion.indexOf("export function visualMarkup"), motion.indexOf("export function mountGuide"));
  assert.doesNotMatch(renderer, /data-pv-sky|<video/);
});
