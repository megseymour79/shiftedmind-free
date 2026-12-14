import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const explore = await readFile(new URL("../explore/index.html", import.meta.url), "utf8");

test("Explore's room heading does not undercount the five topic destinations", () => {
  const rooms = explore.match(/class="card room-card"/g) || [];
  assert.equal(rooms.length, 5);
  assert.match(explore, /Explore by topic/);
  assert.doesNotMatch(explore, /Four rooms|Four ways in/);
});
