import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");

test("unclassified native buttons inherit the readable light foreground", () => {
  assert.match(css, /button:not\(\.btn\):not\(\.chip\):not\(\.btn--quiet\)[^{]*\{[^}]*color:\s*var\(--ink\)\s*!important/s);
});

test("interactive controls retain a visible keyboard focus indicator", () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:\s*2px/s);
});
