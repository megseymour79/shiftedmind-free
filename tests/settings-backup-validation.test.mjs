import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("settings restore validates nested backup shapes before replacing local data", async () => {
  const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");
  const unpack = ui.slice(ui.indexOf("const unpack ="), ui.indexOf("backupBtn.addEventListener"));
  assert.match(unpack, /const record = \(value\) =>[\s\S]*?!Array\.isArray\(value\)/);
  assert.match(unpack, /state\.version !== 2/);
  assert.match(unpack, /arrays\.some\(\(key\) => key in state && !Array\.isArray\(state\[key\]\)\)/);
  assert.match(unpack, /records\.some\(\(key\) => key in state && !record\(state\[key\]\)\)/);
  assert.match(unpack, /Object\.values\(state\.room\)\.some\(\(value\) => !record\(value\)\)/);
  assert.match(unpack, /Object\.values\(state\.assessmentHistory\)\.some\(\(value\) => !Array\.isArray\(value\)\)/);
});

test("settings restore rejects oversized files before reading them", async () => {
  const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");
  assert.match(ui, /Number\(file\.size\) > 10 \* 1024 \* 1024[\s\S]*?Nothing on this device changed/);
});
