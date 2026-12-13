import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("closest-relationships worksheet preserves the source title, role-play prompts and safety pause", async () => {
  const page = await read("../connect/relationships/index.html");
  const module = await read("../sky/relationships.js");
  for (const phrase of [
    "Exploration of My Closest Relationships: Getting Closer to Myself and Others",
    "What I like least about them",
    "What I like most about them",
    "Something I worry about them",
    "Something I'm excited for them to experience",
    "Something I'm proud of them for / admire about them",
    "A favorite memory I have of them",
    "How they support me",
    "How I would like them to support me",
    "Something I would like to say to them",
    "If that doesn't feel safe to say to them in real life, is there anything that does?",
    "What do you like least about (you)?",
    "What do you like most about (you)?",
    "Something you worry about (you)",
    "Something you're excited for (you) to experience",
    "Something you're proud of or admire about (you)",
    "A favorite memory of (you)",
    "How you try to support (you)",
    "Something you want to say to (you)",
    "Check in With Your Body",
    "Further reflection"
  ]) assert.ok(page.includes(phrase) || module.includes(phrase), "missing source prompt: " + phrase);
  assert.match(page, /Shift Your Perspective/);
  assert.match(module, /localStorage|sky\.load\(\)/);
});

test("relationship worksheet saves locally and appears in the Journal without sending responses", async () => {
  const module = await read("../sky/relationships.js");
  const journal = await read("../sky/journal.js");
  const reflect = await read("../connect/reflect/index.html");
  assert.match(module, /relationshipExplorations/);
  assert.match(module, /sky\.save\(/);
  assert.match(journal, /relationshipExplorations/);
  assert.match(reflect, /\/connect\/relationships/);
  assert.doesNotMatch(module, /fetch\(|XMLHttpRequest|sendBeacon/);
});
