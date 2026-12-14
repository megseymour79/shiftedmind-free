import test from "node:test";
import assert from "node:assert/strict";
import { readdir, stat, readFile } from "node:fs/promises";
import { dirname, join, resolve, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await htmlFiles(path));
    else if (entry.isFile() && entry.name.endsWith(".html")) found.push(path);
  }
  return found;
}

async function exists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

test("static same-site navigation links resolve to published pages or files", async () => {
  const pages = await htmlFiles(root);
  const broken = [];
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const links = [...html.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
    for (const href of links) {
      if (!href.startsWith("/") || href.startsWith("//") || href.includes("${")) continue;
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(href, "https://shiftedmind.invalid").pathname);
      } catch {
        continue;
      }
      const relative = pathname.replace(/^\/+/, "");
      const candidates = pathname.endsWith("/")
        ? [join(root, relative, "index.html")]
        : extname(relative)
          ? [join(root, relative)]
          : [join(root, relative), join(root, relative, "index.html"), join(root, relative + ".html")];
      let found = false;
      for (const candidate of candidates) {
        if (await exists(candidate)) { found = true; break; }
      }
      if (!found) broken.push(`${page.slice(root.length + 1)} → ${href}`);
    }
  }
  assert.deepEqual(broken, [], `broken same-site links:\n${broken.join("\n")}`);
});


test("static same-site media sources and posters resolve to published assets", async () => {
  const pages = await htmlFiles(root);
  const broken = [];
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const sources = [...html.matchAll(/\b(?:src|poster)\s*=\s*["']([^"']+)["']/gi)].map((match) => match[1]);
    for (const source of sources) {
      if (!source.startsWith("/") || source.startsWith("//") || source.includes("${")) continue;
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(source, "https://shiftedmind.invalid").pathname);
      } catch {
        continue;
      }
      const relative = pathname.replace(/^\/+/, "");
      const candidates = pathname.endsWith("/")
        ? [join(root, relative, "index.html")]
        : extname(relative)
          ? [join(root, relative)]
          : [join(root, relative), join(root, relative, "index.html")];
      let found = false;
      for (const candidate of candidates) {
        if (await exists(candidate)) { found = true; break; }
      }
      if (!found) broken.push(`${page.slice(root.length + 1)} → ${source}`);
    }
  }
  assert.deepEqual(broken, [], `broken same-site media assets:\n${broken.join("\n")}`);
});
