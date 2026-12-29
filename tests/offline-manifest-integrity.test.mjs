import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const manifest = readFileSync(new URL("../sw-manifest.js", import.meta.url), "utf8");
const paths = [...manifest.matchAll(/^\s*"([^"]+)"\s*,?$/gm)].map((match) => match[1]);

test("offline precache entries resolve to real app files or route index documents", () => {
  assert.ok(paths.length >= 100, "offline manifest contains the expected app shell");
  const missing = paths.filter((path) => {
    const relative = path.replace(/^\//, "");
    if (!relative) return !existsSync(new URL("../index.html", import.meta.url));
    if (relative.endsWith("/")) {
      return !existsSync(new URL("../" + relative + "index.html", import.meta.url));
    }
    return !existsSync(new URL("../" + relative, import.meta.url));
  });
  assert.deepEqual(missing, [], "every offline route and asset must exist");
});

test("offline build identifier is refreshed for the current release", () => {
  assert.match(manifest, /self\.__BUILD\s*=\s*"20261229T2200practiceart"/);
});

test("settings display the same release date as the offline build identifier", async () => {
  const ui = readFileSync(new URL("../sky/ui.js", import.meta.url), "utf8");
  assert.match(ui, /const BUILD = "29 December 2026 at 22:00 UTC"/);
  assert.match(manifest, /20261229T2200practiceart/);
});
