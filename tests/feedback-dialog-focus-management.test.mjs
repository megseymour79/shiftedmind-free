import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");

test("feedback dialog traps keyboard focus and closes on Escape", () => {
  const feedback = ui.slice(ui.indexOf("function mountFeedback()"));
  assert.match(feedback, /if \(!sheet\.hidden && event\.key === "Escape"\) open\(false\)/);
  assert.match(feedback, /if \(!sheet\.hidden && event\.key === "Tab"\)/);
  assert.match(feedback, /querySelectorAll\("button, a\[href\], input:not\(\[hidden\]\), select, textarea\)"\)/);
  assert.match(feedback, /event\.shiftKey && document\.activeElement === first/);
  assert.match(feedback, /!event\.shiftKey && document\.activeElement === last/);
  assert.match(feedback, /first\.focus\(\)/);
  assert.match(feedback, /last\.focus\(\)/);
});
