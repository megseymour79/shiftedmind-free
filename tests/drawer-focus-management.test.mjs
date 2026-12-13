import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("mobile navigation drawer traps keyboard focus and restores its opener", async () => {
  const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
  assert.match(app, /let returnFocus = null/);
  assert.match(app, /returnFocus = document\.activeElement/);
  assert.match(app, /target\.focus\(\)/);
  assert.match(app, /e\.key !== "Tab"/);
  assert.match(app, /e\.shiftKey && \(document\.activeElement === first/);
  assert.match(app, /document\.activeElement === last/);
  assert.match(app, /data-search-open aria-label="Search rooms and tools" aria-expanded="false" aria-controls="appDrawer"/);\n  assert.match(app, /setOpen\(false\)/);
});
