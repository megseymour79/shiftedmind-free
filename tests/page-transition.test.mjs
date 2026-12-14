import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");
const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");

test("internal page navigation has a real enter and leave transition", () => {
  assert.match(app, /installPageTransitions\(\)/);
  assert.match(app, /sm-page-leave/);
  assert.match(app, /sm-page-enter/);
  assert.match(css, /@keyframes smPageEnter/);
  assert.match(css, /@keyframes smPageLeave/);
});

test("page transitions respect the app's reduced-motion setting", () => {
  assert.match(css, /html\[data-motion="reduced"\] body\.sm-page-enter/);
  assert.match(css, /html\[data-motion="reduced"\] body\.sm-page-leave/);
});


test("a second internal navigation replaces the pending transition destination", () => {
  assert.match(app, /let transitionTimer = null/);
  assert.match(app, /if \(transitionTimer\) window\.clearTimeout\(transitionTimer\)/);
  assert.match(app, /transitionTimer = window\.setTimeout\(\(\) => \{ location\.assign\(url\.href\); \}, 190\)/);
});


test("a second dive destination cancels the first destination's pending timer", () => {
  assert.match(ui, /let diveTimer = null/);
  assert.match(ui, /if \(diveTimer\) window\.clearTimeout\(diveTimer\)/);
  assert.match(ui, /diveTimer = window\.setTimeout\(\(\) => leave\(target\), 740\)/);
  assert.match(ui, /diveTimer = window\.setTimeout\(\(\) => leave\(target\), 1600\)/);
});


test("ordinary internal links are left for the cinematic Dive handler", () => {
  const transition = app.slice(app.indexOf("function installPageTransitions()"), app.indexOf("export function mountChrome"));
  assert.match(transition, /if \(!link\.closest\("\.settings, \.sheet, \.sound, \.ui-tools, \[data-no-dive\]"\)\) return/);
  assert.ok(transition.indexOf("if (!link.closest") < transition.indexOf("event.preventDefault()"));
});
