import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");
const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");

test("all Settings ghost actions force readable light text on iOS dark glass", () => {
  const rule = css.match(/\.settings-row \.btn--ghost\s*\{([^}]+)\}/);
  assert.ok(rule, "Settings row ghost-button override exists");
  assert.match(rule[1], /-webkit-appearance:\s*none/);
  assert.match(rule[1], /color:\s*#fbf8f1/i);
  assert.match(rule[1], /-webkit-text-fill-color:\s*#fbf8f1/i);
  assert.match(rule[1], /background:\s*rgba\(159, 198, 255, 0\.2\)/);
  for (const action of ["data-open-sound", "data-voice-test", "data-restore", "data-backup"]) {
    assert.match(ui, new RegExp(action));
  }
});

test("reduced-motion control explains that it pauses moving visual scenes", () => {
  assert.match(ui, /Reduce motion/);
  assert.match(ui, /Turn off reduced motion/);
  assert.match(ui, /Turn on reduced motion/);
  assert.match(ui, /Starts on by default\. Turn it off to enable the animated sky, practice illustrations and page transitions/);
  assert.match(ui, /return stored\(\) === "full" \? "full" : "reduced";/);
  assert.match(ui, /export function motionValue\(\)/);
  assert.match(ui, /document\.documentElement\.dataset\.motion = value/);
});

test("Settings name and privacy actions use the same accessible ghost-button treatment", () => {
  assert.match(ui, /href="\/dashboard#account"/);
  assert.match(ui, /href="\/privacy"/);
  assert.match(css, /\.settings-row \.btn--ghost/);
});
