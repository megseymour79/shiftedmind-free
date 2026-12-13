# ShiftedMind — free site

This repository holds the files of the free ShiftedMind site that is live at
<https://shiftedmindapp.pages.dev>.

It is a static site: plain HTML, CSS, JavaScript, images, films and audio. There
is no build step. Open any file to edit it, or open the repository in an online
editor.

## Folders

- `index.html` — the home page
- `sky/` — the shared scripts, styles, films, audio and practice images
- `dashboard/`, `journal/`, `studio/`, `explore/`, `reset/`, `connect/` … — one
  folder per page, each with its own `index.html`
- `sw.js`, `sw-manifest.js`, `manifest.webmanifest` — offline support and install
  details
- `_headers`, `_redirects` — Cloudflare Pages settings (cache rules and the
  assessment address)

## Publishing

The live site is a Cloudflare Pages project named `shiftedmindapp`. To publish a
change, upload the site folder again from the Cloudflare dashboard (Workers &
Pages → `shiftedmindapp` → Create new deployment), or connect this repository to
the Pages project so each push deploys by itself.

Visit the live site: <https://shiftedmindapp.pages.dev>
