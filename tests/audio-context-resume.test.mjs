import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("a suspended audio context handles a rejected background resume", async () => {
  const audio = await readFile(new URL("../sky/audio.js", import.meta.url), "utf8");
  const start = audio.indexOf("function audio()");
  const end = audio.indexOf("/* Short bursts", start);
  const factory = audio.slice(start, end);
  assert.match(factory, /if \(ctx\.state === "suspended"\)\s*\{\s*ctx\.resume\(\)\.catch\(/);
  assert.match(factory, /playScene retries there/);
});
