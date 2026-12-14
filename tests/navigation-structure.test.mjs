import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");
const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");

test("the persistent navigation exposes five distinct, clearly named main areas", () => {
  assert.match(app, /const MAIN_DESTINATIONS = \[([\s\S]*?)\];/);
  const block = app.match(/const MAIN_DESTINATIONS = \[([\s\S]*?)\];/)[1];
  for (const path of ["/dashboard", "/reset", "/studio", "/connect", "/explore"]) {
    assert.ok(block.includes(path), `${path} is a primary destination`);
  }
  assert.ok(!block.includes("/zodiac"), "specialist tools do not displace the Explore hub");
});

test("the drawer lists secondary destinations without duplicating the five main tabs", () => {
  const block = app.match(/const DRAWER_GROUPS = \[([\s\S]*?)\];/)[1];
  for (const path of ["/dashboard", "/reset", "/studio", "/connect", "/explore"]) {
    assert.ok(!block.includes(path), `${path} is not repeated in the drawer`);
  }
  for (const path of ["/zodiac", "/journal", "/assessments", "/signature", "/outlook", "/tone-lab", "/community", "/messages"]) {
    assert.ok(block.includes(path), `${path} remains discoverable`);
  }
});

test("drawer destinations explain what each room is for and search includes that explanation", () => {
  assert.match(app, /data-nav-description/);
  assert.match(app, /dataset\.navDescription/);
  assert.match(app, /navDescription/);
  assert.match(css, /\.drawer-link-description/);
});

test("the drawer explains the relationship between the bottom navigation and secondary rooms", () => {
  assert.match(app, /Main areas/);
  assert.match(app, /bottom navigation/);
});
