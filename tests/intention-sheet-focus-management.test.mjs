import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");

test("intention sheet contains keyboard focus and restores the opener", () => {
  const sheet = app.slice(app.indexOf("export function mountSheet("), app.indexOf("/* ---------------- the sky canvas"));
  assert.match(sheet, /let returnFocus = null/);
  assert.match(sheet, /if \(sheet\.dataset\.open !== "true"\) return/);
  assert.match(sheet, /if \(e\.key === "Escape"\)/);
  assert.match(sheet, /if \(e\.key !== "Tab"\) return/);
  assert.match(sheet, /e\.shiftKey && document\.activeElement === first/);
  assert.match(sheet, /!e\.shiftKey && document\.activeElement === last/);
  assert.match(sheet, /returnFocus\.focus\(\)/);
  assert.match(sheet, /text\.focus\(\)/);
});
