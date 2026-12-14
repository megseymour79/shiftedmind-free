import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("shared motion animation cancels its frame loop while the page is hidden", async () => {
  const source = await readFile(new URL("../sky/motionlib.js", import.meta.url), "utf8");
  const loop = source.slice(source.indexOf("function loop(ts)"), source.indexOf("function wake()"));
  const wake = source.slice(source.indexOf("function wake()"), source.indexOf("/* Reduce-motion"));
  assert.match(loop, /if \(document\.hidden\)[\s\S]*?lastTs = 0;[\s\S]*?return;/);
  assert.match(wake, /if \(document\.hidden \|\| frame\) return/);
  assert.match(wake, /cancelAnimationFrame\(frame\)/);
  assert.match(wake, /frame = 0;[\s\S]*?lastTs = 0/);
  assert.match(wake, /lastTs = 0;\s*wake\(\);/);
});
