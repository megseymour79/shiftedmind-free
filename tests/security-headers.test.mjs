import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const headers = await readFile(new URL("../_headers", import.meta.url), "utf8");

test("static site sends baseline browser security headers on every route", () => {
  const globalBlock = headers.split("\n").slice(0, 5).join("\n");
  assert.match(globalBlock, /^\/\*\s*$/m);
  assert.match(globalBlock, /X-Content-Type-Options:\s*nosniff/i);
  assert.match(globalBlock, /Referrer-Policy:\s*strict-origin-when-cross-origin/i);
  assert.match(globalBlock, /Permissions-Policy:\s*camera=\(\), microphone=\(\), geolocation=\(\)/i);
});

test("security headers do not replace the existing static asset cache policy", () => {
  assert.match(headers, /\/sw\.js[\s\S]*?Cache-Control: no-cache, must-revalidate/);
  assert.match(headers, /\/sky\/\*[\s\S]*?Cache-Control: no-cache, must-revalidate/);
});
