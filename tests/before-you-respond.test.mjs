import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const content = await readFile(new URL("../sky/content.js", import.meta.url), "utf8");

test("Before you respond includes a guided, user-written first draft and rewrite", () => {
  const start = content.indexOf('"before-you-respond"');
  assert.notEqual(start, -1, "exercise exists");
  const end = content.indexOf('ex(\n    "overthinking-pause"', start);
  assert.notEqual(end, -1, "exercise block has a clear end");
  const exercise = content.slice(start, end);
  assert.match(exercise, /key: "firstDraft"/);
  assert.match(exercise, /key: "revisedDraft"/);
  assert.match(exercise, /key: "feeling"/);
  assert.match(exercise, /key: "need"/);
  assert.match(exercise, /key: "nextChoice"/);
  assert.match(exercise, /guided/);
  assert.match(exercise, /seconds:/);
});
