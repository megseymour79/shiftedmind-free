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

test("every page mount requests the repaired stylesheet under a fresh URL", async () => {
  const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
  assert.match(app, /SHELL_STYLE_VERSION = "20261213Treducedmotion"/);
  assert.match(app, /refreshShellStylesheet\(\);/);
});


test("studio chips and quiet actions keep readable text in every state on iOS", () => {
  assert.match(css, /\.chip\\[aria-pressed="true"\\][^{]*\\{[^}]*color:\\s*(?:var\\(--gold-pale\\)|#(?:fbf8f1|ffeccb))/s);
  assert.match(css, /\.chip:not\\(\\[aria-pressed="true"\\]\\)[^{]*\\{[^}]*color:\\s*(?:var\\(--ink(?:-soft|-mute)?\\)|#fbf8f1)/s);
  assert.match(css, /button\\.btn--quiet[^{}]*\\{[^}]*color:\\s*(?:var\\(--ink(?:-soft|-mute)?\\)|#fbf8f1)/s);
  assert.match(css, /-webkit-text-fill-color:\\s*currentColor/);
});
