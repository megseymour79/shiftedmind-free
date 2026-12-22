import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../explore/reflections/index.html", import.meta.url), "utf8");

test("reflection resume handles blocked or malformed local storage without crashing", () => {
  assert.match(page, /function loadAnswers\(id\)/);
  assert.match(page, /try\s*\{[^}]*localStorage\.getItem\(storeKey\(id\)\)/s);
  assert.match(page, /catch\s*\{\s*return\s*\{\s*\}\s*\}/);
  assert.match(page, /answers=loadAnswers\(id\)/);
  assert.doesNotMatch(page, /answers=JSON\.parse\(localStorage\.getItem\(storeKey\(id\)\)\|\|\"\{\}\"\)/);
  assert.match(page, /function persist\\(\\)[^}]*return true/s);\n  assert.match(page, /This browser blocked local saving/);\n});\n