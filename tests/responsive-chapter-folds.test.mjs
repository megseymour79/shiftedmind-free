import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
const chapters = app.slice(app.indexOf("export function mountChapters()"), app.indexOf("/* ---------------- intention sheet"));

test("chapter layout expands and unwraps phone-only sections at the wide breakpoint", () => {
  assert.match(chapters, /if \(event\.matches\) \{[\s\S]*?fold\.open = true/);
  assert.match(chapters, /details\.chapter\[data-phone-fold\]/);
  assert.match(chapters, /fold\.remove\(\)/);
});

test("chapter layout restores compact hub and phone-only folds when width narrows again", () => {
  assert.match(chapters, /if \(event\.matches\) \{[\s\S]*?return;[\s\S]*?fold\.open = false/);
  assert.match(chapters, /const mobileKeep = HUB_FOLD_MOBILE\[path\]/);
  assert.match(chapters, /forEach\(\(section\) => foldSection\(section, \{ plain: true, cards: true \}\)\)/);
  assert.match(chapters, /const selector = PHONE_FOLD\[path\]/);
  assert.match(chapters, /phoneOnly: true, brief: true, nested/);
  assert.match(chapters, /revealHash\(\)/);
});
