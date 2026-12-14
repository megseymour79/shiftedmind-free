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

test("Explore metadata describes the current page without the stale four-ways claim", () => {
  const description = explore.match(/<meta name="description" content="([^"]+)"/)?.[1] || "";
  assert.ok(description, "Explore should have a search description");
  assert.doesNotMatch(description, /four ways/i);
  assert.equal(
    description,
    "Explore your thoughts, emotions, patterns, and the ideas behind them."
  );
});
