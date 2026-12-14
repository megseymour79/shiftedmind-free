import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../sky/studio.js", import.meta.url), "utf8");

test("studio detail layout does not render a stray quote before the exercise steps", () => {
  assert.doesNotMatch(source, /<div class="split">["']/);
});
