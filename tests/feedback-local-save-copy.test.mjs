import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("feedback action says save because it stores locally until the user emails it", async () => {
  const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");
  const feedback = ui.slice(ui.indexOf("function mountFeedback()"));
  assert.match(feedback, /data-fb-save>Save feedback<\\/button>/);
  assert.match(feedback, /localStorage\\.setItem\\(FKEY/);
  assert.match(feedback, /Email it to me instead/);
  assert.doesNotMatch(feedback, /data-fb-save>Send feedback<\\/button>/);
});
