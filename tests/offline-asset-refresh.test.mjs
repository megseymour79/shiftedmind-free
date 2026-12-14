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


test("every offline precache entry resolves to a file in the published site", async () => {
  const { access } = await import("node:fs/promises");
  const manifest = await readFile(new URL("../sw-manifest.js", import.meta.url), "utf8");
  const paths = [...manifest.matchAll(/"([^"]+)"/g)].map((match) => match[1]).filter((path) => path.startsWith("/"));
  assert.ok(paths.length > 0, "precache manifest should not be empty");
  assert.equal(new Set(paths).size, paths.length, "precache paths should be unique");
  for (const path of paths) {
    const relative = path === "/" ? "../index.html" : path.endsWith("/") ? `../${path.slice(1)}index.html` : `..${path}`;
    await access(new URL(relative, import.meta.url)).catch(() => assert.fail(`missing offline asset: ${path}`));
  }
});
