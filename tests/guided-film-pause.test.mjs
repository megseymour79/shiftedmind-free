import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");

test("pausing a practice pauses its guided film", () => {
  const start = motion.indexOf("export function setFilm(orb, on)");
  assert.notEqual(start, -1, "setFilm exists");
  const end = motion.indexOf("\n}\n", start);
  assert.notEqual(end, -1, "setFilm closes");
  const setFilm = motion.slice(start, end);
  assert.match(setFilm, /if\s*\(!on\)[\s\S]*?video\.pause\(\)/);
});

test("resuming a practice asks its guided film to play again", () => {
  const start = motion.indexOf("export function setFilm(orb, on)");
  const end = motion.indexOf("\n}\n", start);
  const setFilm = motion.slice(start, end);
  assert.match(setFilm, /keepFilmAlive\(video\)/);
});
