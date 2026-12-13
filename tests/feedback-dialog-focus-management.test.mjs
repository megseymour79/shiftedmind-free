import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");

test("feedback dialog traps keyboard focus and closes on Escape", () => {
  const feedback = ui.slice(ui.indexOf("function mountFeedback()"));
  assert.match(feedback, /if \(event\.key === "Escape"\)/);
  assert.match(feedback, /if \(sheet\.hidden\) return/);
  assert.match(feedback, /if \(event\.key !== "Tab"\) return/);
  assert.match(feedback, /querySelectorAll\\([\\s\\S]*?button, a\\[href\\], input:not\\(\\[hidden\\]\\), select, textarea[\\s\\S]*?\\)/);
  assert.match(feedback, /event\.shiftKey && document\.activeElement === first/);
  assert.match(feedback, /!event\.shiftKey && document\.activeElement === last/);
  assert.match(feedback, /first\.focus\(\)/);
  assert.match(feedback, /last\.focus\(\)/);
});
