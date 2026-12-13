import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("cached images and fonts keep their background refresh alive", async () => {
  const worker = await readFile(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(worker, /async function cacheFirst\(request, event\)/);
  assert.match(worker, /event\.waitUntil\(refresh\)/);
  assert.match(worker, /event\.respondWith\(cacheFirst\(request, event\)\)/);
});
