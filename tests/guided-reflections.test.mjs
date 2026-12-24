import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../explore/reflections/index.html", import.meta.url), "utf8");
const explore = await readFile(new URL("../explore/index.html", import.meta.url), "utf8");
const precache = await readFile(new URL("../sw-manifest.js", import.meta.url), "utf8");

test("Explore exposes the integrated guided reflection library", () => {
  assert.match(explore, /href="\/explore\/reflections"/);
  assert.match(page, /Guided Reflections/);
  assert.match(page, /href="\/exercises\/original\/five-senses\.html"/);
});

test("guided reflection cards launch only their original interactive exercise pages", () => {
  assert.match(page, /const ORIGINAL=/);
  assert.match(page, /E\.filter\(e=>ORIGINAL\[e\.id\]\)/);
  assert.match(page, /href=\x27\+esc\(ORIGINAL\[e\.id\]\)\+\x27/);
  assert.doesNotMatch(page, /Begin reflection →/);
});

test("all distinct attached reflection exercises are represented", () => {
  for (const id of ["zoom-out", "weigh-thought", "friend-eyes", "thought-detective", "shifting-perspectives", "releasing-control", "private-self", "name-it", "chosen-journey", "word-alchemy", "release-shift-let-go"]) {
    assert.match(page, new RegExp('id:"' + id + '"'));
  }
});

test("the reflection experience saves locally and supports export", () => {
  assert.match(page, /localStorage\.setItem\(storeKey\(current\.id\)/);
  assert.match(page, /localStorage\.getItem\(storeKey\(id\)\)/);
  assert.match(page, /URL\.createObjectURL/);
  assert.match(page, /a\.download="shiftedmind-"/);
});

test("the reflection experience includes progress, back, skip, completion and reduced motion support", () => {
  for (const marker of ['id="progressFill"', 'id="back"', 'id="skip"', 'id="finish"', 'id="summary"']) assert.ok(page.includes(marker), marker);
  assert.match(page, /prefers-reduced-motion:reduce/);
  assert.match(page, /id="originalExperience"/);
  assert.match(page, /"release-shift-let-go":"\/exercises\/original\/release-shift-let-go\.html"/);
  assert.match(page, /Release · Unwind/);
  assert.match(page, /Settle · Return to now/);
});

test("the new reflection route is included in the offline page manifest", () => {
  assert.match(precache, /"\/explore\/reflections\/"/);
});
