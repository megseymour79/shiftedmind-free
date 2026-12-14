import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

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


test("every secondary menu destination has a real page entry point", async () => {
  const block = app.match(/const DRAWER_GROUPS = \[([\s\S]*?)\n\];/)[1];
  const paths = [...block.matchAll(/\["(\/[a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.ok(paths.length > 0, "secondary destinations are present");
  for (const path of paths) {
    await access(new URL(".." + path + "/index.html", import.meta.url));
  }
  assert.ok(!paths.includes("/library"), "do not show a menu link without a page");
});

test("the Explore hub features Communication Zodiac before the topic-room directory", async () => {
  const explore = await readFile(new URL("../explore/index.html", import.meta.url), "utf8");
  const zodiac = explore.indexOf('class="zodiac-band" href="/zodiac"');
  const rooms = explore.indexOf('aria-labelledby="rooms"');
  assert.ok(zodiac >= 0 && rooms >= 0 && zodiac < rooms);
  assert.match(explore, /The Communication Zodiac/);
});


test("specialist and journal pages highlight their parent Explore tab", () => {
  const exploreGroup = app.match(/"\/explore": \[([\s\S]*?)\n  \],/)[1];
  assert.match(exploreGroup, /"\/zodiac"/);
  assert.match(exploreGroup, /"\/journal"/);
  assert.doesNotMatch(app, /"\/zodiac": \["\/zodiac"\]/);
  assert.doesNotMatch(app, /"\/journal": \["\/journal"\]/);
});


test("tab bar listeners are bound once and read the current active tab at click time", () => {
  assert.match(app, /if \(bar\.dataset\.bound !== "1"\)/);
  assert.match(app, /bar\.dataset\.bound = "1"/);
  assert.match(app, /a\.getAttribute\("aria-current"\) !== "page"/);
});


test("Communication Zodiac selections create history entries so Back returns to the wheel or prior sign", async () => {
  const zodiac = await readFile(new URL("../sky/zodiac.js", import.meta.url), "utf8");
  assert.match(zodiac, /window\.addEventListener\("popstate"/);
  assert.match(zodiac, /if \(remember && history\.pushState\)/);
  assert.match(zodiac, /history\.pushState\(null, "", `\/zodiac\?sign=\$\{id\}#reading`)/);
  assert.doesNotMatch(zodiac, /history\.replaceState\(null, "", `\/zodiac\?sign=\$\{id\}#reading`)/);
});
