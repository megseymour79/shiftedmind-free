import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("asset refresh is registered during fetch event dispatch", async () => {
  const worker = await readFile(new URL("../sw.js", import.meta.url), "utf8");
  const handler = worker.slice(worker.indexOf('self.addEventListener("fetch"'));
  assert.match(worker, /function refreshAsset\(request\)/);
  assert.match(handler, /const refresh = refreshAsset\(request\);\s*event\.waitUntil\(refresh\);\s*event\.respondWith\(cacheFirst\(request, refresh\)\);/);
  assert.doesNotMatch(worker.slice(worker.indexOf("async function cacheFirst"), worker.indexOf('self.addEventListener("fetch"')), /event\.waitUntil/);
});
