import test from "node:test";
import assert from "node:assert/strict";
import { cometVelocity, starTwinkle } from "../sky/celestial.js";

test("a comet crosses a phone-width viewport instead of timing out off-screen", () => {
  for (const width of [320, 375, 390, 430]) {
    const distance = width + 160;
    const speed = Math.abs(cometVelocity(width, 1));
    assert.ok(distance / speed < 1.5, `comet should cross a ${width}px viewport in under 1.5 seconds`);
    assert.equal(cometVelocity(width, -1), -speed);
  }
});

test("star twinkle has a clearly visible brightness range", () => {
  const star = { speed: 1, phase: 0 };
  const values = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((time) => starTwinkle(time, star));
  assert.ok(Math.min(...values) <= 0.23);
  assert.ok(Math.max(...values) >= 0.99);
  assert.ok(Math.max(...values) - Math.min(...values) >= 0.75);
});


test("celestial canvas falls back safely when a drawing context is unavailable", async () => {
  const { readFile } = await import("node:fs/promises");
  const source = await readFile(new URL("../sky/celestial.js", import.meta.url), "utf8");
  assert.match(source, /if \(!ctx\) \{\s*canvas\.remove\(\);\s*return;/);
  assert.match(source, /if \(!shotCtx\) return;/);
  assert.ok(source.indexOf("if (!shotCtx) return;") > source.indexOf("stars.forEach"));
});
