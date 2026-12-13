import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");

test("cancelled star drags restore the saved position without committing", () => {
  const sky = app.slice(app.indexOf("export function mountSky("), app.indexOf("/* ---------------- observatory data"));
  assert.match(sky, /btn\.addEventListener\("pointercancel"/);
  assert.match(sky, /dragging = false/);
  assert.match(sky, /moved = false/);
  assert.ok(sky.includes("btn.style.left = `${star.x}%`"));
  assert.ok(sky.includes("btn.style.top = `${star.y}%`"));
  assert.match(sky, /btn\.addEventListener\("pointerup"/);
});
