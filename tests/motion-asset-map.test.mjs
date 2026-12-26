import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const map = JSON.parse(readFileSync(new URL("../assets/37-motion-graphics/usage-map.json", import.meta.url), "utf8"));

test("all 37 supplied motion assets have an explicit reviewed disposition", () => {
  assert.equal(map.items.length, 37);
  assert.equal(new Set(map.items.map((item) => item.asset)).size, 37);
  assert.ok(map.items.every((item) => item.status && item.note));
  assert.ok(map.items.filter((item) => item.status === "Unassigned").length >= 5);
});
