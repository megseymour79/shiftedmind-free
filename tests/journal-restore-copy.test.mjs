import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("journal restore confirmation accurately describes what replacement changes", async () => {
  const journal = await readFile(new URL("../sky/journal.js", import.meta.url), "utf8");
  assert.match(journal, /This replaces the current profile, stars, journal entries and reflections with the backup/);
  assert.match(journal, /Your sound, voice and motion preferences are not changed/);
  assert.doesNotMatch(journal, /This deletes everything currently in this browser/);
});
