import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const motion = await readFile(new URL("../sky/motion.js", import.meta.url), "utf8");

test("releasing a guided card explicitly pauses its practice film", () => {
  const start = motion.indexOf("export function releaseGuide()");
  assert.notEqual(start, -1, "releaseGuide exists");
  const end = motion.indexOf("\n}\n", start);
  assert.notEqual(end, -1, "releaseGuide closes");
  const release = motion.slice(start, end);
  assert.match(release, /filmsOnPage\(\)\.forEach\(\s*\(?\s*video\s*\)?\s*=>\s*video\.pause\(\)\s*\)/);
});
