import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const map = JSON.parse(readFileSync(new URL("../assets/37-motion-graphics/usage-map.json", import.meta.url), "utf8"));

test("all 37 supplied motion assets have an explicit reviewed disposition", () => {
  assert.equal(map.items.length, 37);
  assert.equal(new Set(map.items.map((item) => item.asset)).size, 37);
  assert.ok(map.items.every((item) => item.status && item.note));
  assert.ok(map.items.filter((item) => item.status === "Unassigned").length >= 5);
});

test("unassigned archive assets are not silently used by the active practice artwork map", async () => {
  const motion = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
  const artStart = motion.indexOf("const PRACTICE_ART = {");
  const artEnd = motion.indexOf("\n};", artStart);
  assert.ok(artStart >= 0 && artEnd > artStart, "practice artwork map exists");
  const activeArtwork = motion.slice(artStart, artEnd);
  for (const item of map.items.filter((entry) => entry.status === "Unassigned")) {
    const pngName = item.asset.replace(/\.gif$/i, ".png");
    assert.ok(!activeArtwork.includes(pngName), pngName + " must remain unassigned until reviewed");
  }
});

test("every asset marked integrated is actually referenced by a practice artwork mapping", async () => {
  const motion = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
  const artStart = motion.indexOf("const PRACTICE_ART = {");
  const artEnd = motion.indexOf("\n};", artStart);
  const activeArtwork = motion.slice(artStart, artEnd);
  for (const item of map.items.filter((entry) => entry.status !== "Unassigned")) {
    const pngName = item.asset.replace(/\.gif$/i, ".png");
    assert.ok(activeArtwork.includes(pngName), pngName + " must have an active practice mapping");
  }
});

test("every active practice PNG has a matching integrated entry in the 37-asset register", () => {
  const motion = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
  const artStart = motion.indexOf("const PRACTICE_ART = {");
  const artEnd = motion.indexOf("\n};", artStart);
  const activeArtwork = motion.slice(artStart, artEnd);
  const mappedPngs = activeArtwork.split("\n").map((line) => line.split('"')[1]).filter((value) => value && value.endsWith(".png"));
  const registered = new Set(map.items.filter((entry) => entry.status !== "Unassigned").map((entry) => entry.asset.replace(/\.gif$/i, ".png")));
  for (const png of mappedPngs) {
    assert.ok(registered.has(png), png + " must have an integrated register entry");
  }
});


test("the GUIDES object has no duplicate practice keys that silently overwrite earlier artwork", async () => {
  const motion = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
  const guideStart = motion.indexOf("const GUIDES = {");
  const guideEnd = motion.indexOf("\\n};", guideStart);
  assert.ok(guideStart >= 0 && guideEnd > guideStart, "guide map exists");
  const guideSource = motion.slice(guideStart, guideEnd);
  const keys = [...guideSource.matchAll(/^\\s{2}["']?([a-z0-9-]+)["']?\\s*:\\s*\\{/gm)].map((match) => match[1]);
  assert.equal(keys.length, new Set(keys).size, "each practice has exactly one guide definition");
});
