import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("motion scene destroy removes its fallback window resize listener", async () => {
  const source = await readFile(new URL("../sky/motionlib.js", import.meta.url), "utf8");
  const start = source.indexOf("export function mountScene(");
  const end = source.indexOf("/* Mount every", start);
  const mount = source.slice(start, end);
  assert.match(mount, /let fallbackResize = false/);
  assert.match(mount, /window\.addEventListener\("resize", resize\);\s*fallbackResize = true/);
  assert.match(mount, /if \(fallbackResize\) window\.removeEventListener\("resize", resize\)/);
  assert.ok(mount.indexOf("removeEventListener") > mount.indexOf("destroy()"));
});
