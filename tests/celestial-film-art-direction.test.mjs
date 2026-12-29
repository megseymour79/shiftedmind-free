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
