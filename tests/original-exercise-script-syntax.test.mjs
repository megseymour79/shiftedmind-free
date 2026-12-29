import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const pages = [
  "five-senses.html",
  "name-it-to-tame-it.html",
  "physiological-sigh.html",
  "release-shift-let-go.html",
  "reset-shift-anchor.html",
  "thought-detective.html",
  "through-a-friends-eyes.html",
  "weigh-the-thought.html",
  "word-alchemy.html",
  "zoom-out.html",
];

test("all restored standalone exercise scripts remain valid JavaScript", () => {
  for (const name of pages) {
    const path = new URL(`../exercises/original/${name}`, import.meta.url);
    const html = readFileSync(path, "utf8");
    const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
      .map((match) => match[1].trim())
      .filter(Boolean);
    assert.ok(scripts.length > 0, `${name} retains its interactive script`);
    for (const [index, script] of scripts.entries()) {
      assert.doesNotThrow(
        () => new vm.Script(script, { filename: `${name}#script-${index + 1}` }),
        `${name} inline script ${index + 1} parses`,
      );
    }
  }
});
