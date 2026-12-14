import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
const sky = app.slice(app.indexOf("export function mountSky("), app.indexOf("/* ---------------- observatory data"));

test("sky stars can be focused with Enter and Space", () => {
  assert.match(sky, /e\.key === "Enter" \|\| e\.key === " "/);
  assert.match(sky, /e\.preventDefault\(\);\s*focusStar\(star\.id\);\s*onFocus && onFocus\(\);/);
});

test("keyboard nudges keep the visible star inside the persisted bounds", () => {
  assert.match(sky, /const x = Math\.min\(90, Math\.max\(10,/);
  assert.match(sky, /const y = Math\.min\(78, Math\.max\(12,/);
  assert.match(sky, /moveStar\(star\.id, x, y\);\s*btn\.style\.left = `\$\{x\}%`;\s*btn\.style\.top = `\$\{y\}%`;/);
  assert.match(sky, /btn\.dataset\.side = x < 35 \? "left" : x > 65 \? "right" : "center"/);
  assert.match(sky, /btn\.dataset\.note = y > 62 \? "above" : "below"/);
});
