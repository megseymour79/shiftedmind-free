import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("feedback action says save because it stores locally until the user emails it", async () => {
  const ui = await readFile(new URL("../sky/ui.js", import.meta.url), "utf8");
  const feedback = ui.slice(ui.indexOf("function mountFeedback()"));
  assert.ok(feedback.includes('data-fb-save>Save feedback</button>'));
  assert.ok(feedback.includes("localStorage.setItem(FKEY"));
  assert.ok(feedback.includes("Email it to me instead"));
  assert.ok(!feedback.includes('data-fb-save>Send feedback</button>'));
});
