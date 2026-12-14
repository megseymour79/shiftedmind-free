import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { weeklyFor } from "../sky/library.js";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const [css, celestial, app, content, motion, studio, studioPage] = await Promise.all([
  read("../sky/shell.css"),
  read("../sky/celestial.js"),
  read("../sky/app.js"),
  read("../sky/content.js"),
  read("../sky/motion.js"),
  read("../sky/studio.js"),
  read("../studio/index.html"),
]);

function mediaBlocks(source) {
  const marker = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{/g;
  const blocks = [];
  let match;
  while ((match = marker.exec(source))) {
    let i = marker.lastIndex;
    let depth = 1;
    for (; i < source.length && depth; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
    }
    assert.equal(depth, 0, "reduced-motion media block must close");
    blocks.push(source.slice(marker.lastIndex, i - 1));
    marker.lastIndex = i;
  }
  return blocks;
}

function objectKeys(source, start, end) {
  const sectionStart = source.indexOf(start);
  assert.notEqual(sectionStart, -1, `missing section: ${start}`);
  const sectionEnd = source.indexOf(end, sectionStart);
  assert.notEqual(sectionEnd, -1, `missing section end: ${end}`);
  return [...source.slice(sectionStart, sectionEnd).matchAll(/^\s{2}["']?([a-z0-9-]+)["']?\s*:/gm)].map((m) => m[1]);
}

test("OS reduced-motion CSS defers to an explicit full-motion app choice", () => {
  const blocks = mediaBlocks(css);
  assert.equal(blocks.length, 8);
  for (const block of blocks) {
    assert.match(block, /html:not\(\[data-motion="full"\]\)/);
  }
});

test("canvas honors explicit app motion choices before consulting the OS", () => {
  assert.match(celestial, /if \(preference === "reduced"\) return true;/);
  assert.match(celestial, /if \(preference === "full"\) return false;/);
});

test("the canvas module import is cache-busted after the motion fix", () => {
  assert.match(app, /celestial\.js\?v=20261213Tmotionfix/);
});

test("every exercise has a dedicated guide or a paced-breathing guide", () => {
  const exerciseIds = [...content.matchAll(/ex\(\s*"([^"]+)"/g)].map((m) => m[1]);
  const guideIds = objectKeys(motion, "const GUIDES = {", "\n};");
  const breathIds = objectKeys(content, "export const BREATHS = {", "\n};");
  assert.equal(exerciseIds.length, 34);
  for (const id of exerciseIds) {
    assert.ok(guideIds.includes(id) || breathIds.includes(id), `No visual guide registered for ${id}`);
  }
});

test("quick-start search phrases match the real practice catalog", () => {
  const choices = [...studioPage.matchAll(/data-quick-search="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(choices.length, 5);
  const searchableCatalog = content.toLowerCase();
  for (const phrase of choices) {
    assert.ok(searchableCatalog.includes(phrase), `Quick-start phrase does not match catalog text: ${phrase}`);
  }
  assert.match(studio, /querySelectorAll\("\[data-quick-search\]"\)/);
  assert.match(studio, /state\.cat = "all";[\s\S]*state\.max = 0;/);
});


test("Explore is the primary hub and Communication Zodiac remains linked from it", async () => {
  assert.match(app, /const MAIN_DESTINATIONS = \["\/dashboard", "\/reset", "\/studio", "\/connect", "\/explore"\]/);
  assert.match(app, /\["\/zodiac", "Communication Zodiac"/);
  const explore = await read("../explore/index.html");
  assert.match(explore, /class="zodiac-band" href="\/zodiac"/);
  assert.match(explore, /The Communication Zodiac/);
});


test("fresh page entry reasserts top scroll after layout without overriding hash links", () => {
  assert.match(app, /history\.scrollRestoration = "manual"/);
  assert.match(app, /requestAnimationFrame\(\(\) => \{\s*requestAnimationFrame\(\(\) => \{/);
  assert.match(app, /if \(!location\.hash\) window\.scrollTo\(\{ top: 0, left: 0, behavior: "instant" \}\)/);
});


test("journal backup restore rejects malformed state shapes before offering merge or replace", async () => {
  const journal = await read("../sky/journal.js");
  assert.match(journal, /function plainRecord\(value\)/);
  assert.match(journal, /arrays\.some\(\(key\) => key in candidate && !Array\.isArray\(candidate\[key\]\)\)/);
  assert.match(journal, /records\.some\(\(key\) => key in candidate && !plainRecord\(candidate\[key\]\)\)/);
  assert.match(journal, /Object\.values\(candidate\.room\)\.some\(\(value\) => !plainRecord\(value\)\)/);
  assert.match(journal, /Number\(file && file\.size\) > 10 \* 1024 \* 1024/);
});


test("paced breathing instructions agree with their timed phases", async () => {
  const source = await read("../sky/content.js");
  const extended = source.slice(source.indexOf('"extended-exhale"'), source.indexOf('"four-seven-eight"'));
  assert.match(extended, /Exhale for eight, without forcing/);
  assert.doesNotMatch(extended, /then eight/);
  const fourSevenEight = source.slice(source.indexOf('"four-seven-eight"'), source.indexOf('diaphragmatic:'));
  assert.match(fourSevenEight, /Hold gently for seven/);
  assert.doesNotMatch(fourSevenEight, /shortened to five/);
});


test("closing or replacing a guided practice disconnects its film observer", async () => {
  const motion = await read("../sky/motion.js");
  assert.match(motion, /let filmObserver = null/);
  assert.match(motion, /filmObserver = new IntersectionObserver/);
  assert.match(motion, /export function releaseGuide\(\) \{[\s\S]*?filmObserver\.disconnect\(\)[\s\S]*?filmObserver = null/);
});


test("weekly Zodiac theme stays anchored to the Monday when a week crosses New Year", async () => {
  const library = await read("../sky/library.js");
  assert.match(library, /const weekYear = monday\.getFullYear\(\)/);
  assert.match(library, /new Date\(weekYear, 0, 1\)/);
  assert.match(library, /monday\.getFullYear\(\) !== sunday\.getFullYear\(\)/);
});


test("weekly Zodiac module remains the same across both dates in a New Year week", () => {
  const lastDay = weeklyFor("aries", new Date(2026, 11, 31));
  const firstDay = weeklyFor("aries", new Date(2027, 0, 1));
  assert.equal(lastDay.week.index, firstDay.week.index);
  assert.equal(lastDay.week.label, firstDay.week.label);
  assert.match(lastDay.week.label, /2026.*2027/);
});


test("guided practice touch visuals defer to explicit motion choice and stop frames when hidden or reduced", async () => {
  const guided = await read("../sky/guidedvisuals.js");
  assert.match(guided, /if \(preference === "reduced"\) return true/);
  assert.match(guided, /if \(preference === "full"\) return false/);
  assert.match(guided, /document\.hidden \|\| reducedMotion\(\)/);
  assert.match(guided, /const stopFrame = \(\) =>/);
  assert.match(guided, /document\.addEventListener\("visibilitychange", onVisibility\)/);
  assert.match(guided, /motionObserver\.disconnect\(\)/);
  assert.match(guided, /cancelAnimationFrame\(raf\)/);
});


test("three-minute reset uses purposeful release and breath-synced visuals without generic pause controls", async () => {
  const resetPage = await read("../three-minute-reset/index.html");
  const reset = await read("../sky/reset.js");
  const scenes = await read("../sky/motionlib.js");
  assert.match(resetPage, /data-motion-scene="release"/);
  assert.match(resetPage, /data-motion-scene="wave"/);
  assert.match(resetPage, /data-motion-controls="off"/);
  assert.match(app, /motionlib\.js\?v=20261213Tspiralrelease/);
  assert.match(resetPage, /motionlib\.js\?v=20261213Tspiralrelease/);
  assert.match(scenes, /release\(ctx, w, h, s\)/);
  assert.match(scenes, /const progress = clamp\(s\.p, 0, 1\)/);
  assert.match(scenes, /wave\(ctx, w, h, s\)/);
  assert.match(reset, /breathScene\?\.setLevel\(.*\)/);
  assert.match(reset, /breathScene\?\.setLevel\(phase === 0 \? 1 : 0\)/);
  assert.doesNotMatch(resetPage, /data-motion-scene="bloom"/);
  assert.doesNotMatch(resetPage, /data-motion-scene="pathway"/);
});


test("first launch starts in reduced motion before any canvas or scene mounts", async () => {
  const ui = await read("../sky/ui.js");
  assert.match(ui, /return stored\(\) === "full" \? "full" : "reduced";/);
  assert.match(app, /applyInitialMotionPreference\(\)[\s\S]*?mountCelestial\(\)[\s\S]*?mountScenes\(\)/);
  assert.match(ui, /Starts on by default[\s\S]*Turn it off to enable the animated sky, practice illustrations and page transitions/);
  assert.ok(css.includes('html:not([data-motion="full"]) *'));
  assert.match(css, /animation: none !important;/);
  assert.match(css, /transition: none !important;/);
});

test("the rejected release dot-cluster illustration is replaced by a luminous spiral motion scene", async () => {
  const scenes = await read("../sky/motionlib.js");
  const release = scenes.slice(scenes.indexOf("  release(ctx, w, h, s) {"), scenes.indexOf("  bloom(ctx, w, h, s) {"));
  assert.match(release, /spiral/i);
  assert.match(release, /bezierCurveTo/);
  assert.match(release, /C\.amber/);
  assert.match(release, /C\.teal/);
  assert.doesNotMatch(release, /for \(let k = 0; k < 34/);
});
