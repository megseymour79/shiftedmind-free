import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../sky/motion.js", import.meta.url), "utf8");
const block = source.match(/const FILM = \{([\s\S]*?)\n\};/);
assert.ok(block, "the guided motion film map exists");

const assignments = [...block[1].matchAll(/:\s*"([^"]+)"/g)].map((match) => match[1]);

test("Calm Studio film backdrops do not depict people or body silhouettes", () => {
  const disallowed = assignments.filter((name) => /figure|body|person|human|silhouette/i.test(name));
  assert.deepEqual(disallowed, [], `Remove person/body imagery from active motion backdrops: ${disallowed.join(", ")}`);
});

test("diaphragmatic breathing uses an organ-focused illustration, not a human silhouette", () => {
  const belly = source.match(/const bellyArt = \(\) => \x60([\s\S]*?)\x60;/);
  assert.ok(belly, "diaphragmatic breathing artwork exists");
  assert.match(belly[1], /pv-belly/, "the belly movement remains visible");
  assert.doesNotMatch(belly[1], /M52 25|M43 41|M55 70/, "the drawing must not outline a head, arms, or legs");
});

test("Five Senses uses a celestial focal light instead of a meditating figure", () => {
  const page = readFileSync(new URL("../exercises/original/five-senses.html", import.meta.url), "utf8");
  assert.match(page, /function centralLight\(/);
  assert.doesNotMatch(page, /function silhouette\(/);
  const published = readFileSync(new URL("../public/exercises/original/five-senses.html", import.meta.url), "utf8");
  assert.match(published, /function centralLight\(/);
  assert.doesNotMatch(published, /function silhouette\(/);
});

test("Through a Friend's Eyes uses connected light forms instead of human figures", () => {
  const page = readFileSync(new URL("../exercises/original/through-a-friends-eyes.html", import.meta.url), "utf8");
  assert.match(page, /function orb\(/);
  assert.doesNotMatch(page, /function fig\(/);
});
