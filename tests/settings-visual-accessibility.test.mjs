import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");
const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");

test("all Settings ghost actions force readable light text on iOS dark glass", () => {
  const rule = css.match(/\.settings-actions \.btn--ghost\s*\{([^}]+)\}/);
  assert.ok(rule, "settings ghost button override exists");
  assert.match(rule[1], /-webkit-appearance:\s*none/);
  assert.match(rule[1], /color:\s*#fbf8f1/i);
  assert.match(rule[1], /-webkit-text-fill-color:\s*#fbf8f1/i);
  assert.match(rule[1], /background:\s*rgba\(159, 198, 255, 0\.2\)/);\n  assert.match(ui, /data-open-sound/);\n  assert.match(ui, /data-voice-test/);\n  assert.match(ui, /data-restore/);\n  assert.match(ui, /data-save-name/);
});

test("reduced-motion control explains that it pauses moving visual scenes", () => {
  assert.match(ui, /Reduce motion/);
  assert.match(ui, /Keeps taps still and softens the change between pages/);
  assert.match(ui, /When off, the sky plays in full/);
  assert.match(ui, /export function motionValue\(\)/);
  assert.match(ui, /document\.documentElement\.dataset\.motion = value/);
});
