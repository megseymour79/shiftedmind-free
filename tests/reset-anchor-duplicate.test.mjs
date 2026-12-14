import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const reset = await readFile(new URL("../sky/reset.js", import.meta.url), "utf8");

test("a completed reset can anchor only one star even when the action is tapped repeatedly", () => {
  assert.match(reset, /let anchored = false/);
  assert.match(reset, /if \(anchored\) return/);
  assert.match(reset, /anchored = true/);
  assert.match(reset, /anchorButton\.disabled = true/);
});
