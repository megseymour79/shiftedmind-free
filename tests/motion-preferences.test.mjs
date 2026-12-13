import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const css = await readFile(new URL("../sky/shell.css", import.meta.url), "utf8");
const celestial = await readFile(new URL("../sky/celestial.js", import.meta.url), "utf8");
const app = await readFile(new URL("../sky/app.js", import.meta.url), "utf8");

function mediaBlocks(source) {
  const marker = /@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)\\s*\\{/g;
  const blocks = [];
  let match;
  while ((match = marker.exec(source))) {
    let i = marker.lastIndex;
    let depth = 1;
    for (; i < source.length && depth; i++) {
      if (source[i] === "{") depth++;
      else if (source[i] === "}") depth--;
    }
    blocks.push(source.slice(marker.lastIndex, i - 1));
    marker.lastIndex = i;
  }
  return blocks;
}

test("OS reduced-motion CSS defers to an explicit full-motion app choice", () => {
  const blocks = mediaBlocks(css);
  assert.equal(blocks.length, 7);
  for (const block of blocks) {
    assert.match(block, /html:not\\(\\[data-motion="full"\\]\\)/);
  }
});

test("canvas honors both explicit motion choices before consulting the OS", () => {
  assert.match(celestial, /if \\(preference === "reduced"\\) return true;/);
  assert.match(celestial, /if \\(preference === "full"\\) return false;/);
});

test("the updated canvas module has a cache-busted import", () => {
  assert.match(app, /celestial\\.js\\?v=20261213Tmotionfix/);
});
