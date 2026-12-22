import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../public/exercises/original/", import.meta.url);
const originals = [
  "zoom-out.html",
  "weigh-the-thought.html",
  "thought-detective.html",
  "through-a-friends-eyes.html",
  "name-it-to-tame-it.html",
  "word-alchemy.html",
  "release-shift-let-go.html",
  "five-senses.html",
  "physiological-sigh.html",
  "reset-shift-anchor.html"
];

test("all supplied original animated exercise pages are present with their canvas visuals", async () => {
  for (const file of originals) {
    const html = await readFile(new URL(file, root), "utf8");
    assert.match(html, /<canvas\b/i, file + " should retain its original canvas animation");
    assert.match(html, /<script\b/i, file + " should retain its original interaction code");
  }
});

test("guided reflection hub links to the original supplied animated versions", async () => {
  const page = await readFile(new URL("../explore/reflections/index.html", import.meta.url), "utf8");
  for (const path of originals) assert.ok(page.includes("/exercises/original/" + path), "Missing hub link for " + path);
});
