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
  assert.match(app, /SHELL_STYLE_VERSION = "20261214Tnavigationclarity"/);
  assert.match(app, /refreshShellStylesheet\(\);/);
});


test("studio chips have explicit readable text and selected-state contrast on iOS", () => {
  assert.match(css, /button\.chip,\s*a\.chip\s*\{[^}]*color:\s*var\(--ink\)\s*!important[^}]*-webkit-text-fill-color:\s*var\(--ink\)/s);
  assert.match(css, /button\.chip\[aria-pressed="true"\][^{]*\{[^}]*color:\s*var\(--gold-pale\)\s*!important[^}]*-webkit-text-fill-color:\s*var\(--gold-pale\)/s);
  assert.match(css, /button\.chip:disabled[^{}]*\{[^}]*color:\s*var\(--ink-soft\)\s*!important/s);
});

test("quiet and ghost guided actions explicitly set both text paint properties", () => {
  assert.match(css, /button\.btn--quiet\s*\{[^}]*color:\s*var\(--ink-soft\)\s*!important[^}]*-webkit-text-fill-color:\s*var\(--ink-soft\)/s);
  assert.match(css, /button\.btn--ghost\s*\{[^}]*color:\s*var\(--ink\)\s*!important[^}]*-webkit-text-fill-color:\s*var\(--ink\)/s);
});
