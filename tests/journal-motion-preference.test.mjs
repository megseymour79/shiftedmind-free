import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const journal = await readFile(new URL("../journal/index.html", import.meta.url), "utf8");

test("Journal cloud film follows the app motion choice rather than overriding it with the OS setting", () => {
  const start = journal.indexOf("const shouldMove = () =>");
  const end = journal.indexOf("const syncBanner", start);
  assert.notEqual(start, -1, "Journal film motion predicate exists");
  assert.notEqual(end, -1, "Journal film sync function follows the predicate");
  const predicate = journal.slice(start, end);
  assert.match(predicate, /document.documentElement.dataset.motion !== "reduced"/);
  assert.match(predicate, /document.visibilityState !== "hidden"/);
  assert.match(predicate, /inView/);
  assert.doesNotMatch(predicate, /matchMedia|prefers-reduced-motion/);
  assert.doesNotMatch(journal.slice(start, journal.indexOf("/* Header counts")), /mediaPreference/);
});

test("Journal cloud film remains paused when reduced motion is explicitly enabled", () => {
  assert.match(journal, /document.documentElement.dataset.motion !== "reduced"/);
  assert.ok(journal.includes("if (!shouldMove()) {\n          band.pause();"));
  assert.ok(journal.includes("new MutationObserver(syncBanner).observe"));
});
