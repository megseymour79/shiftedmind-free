# ShiftedMind — free site

ShiftedMind is a static, browser-based reflection and emotional-wellbeing experience. The live site is <https://shiftedmindapp.pages.dev>.

The site uses HTML, CSS, JavaScript, images, animations and audio. There is no application build step or server-side user account system. Personal activity and preferences are designed to remain in the visitor's browser on that device.

## Folders

- `index.html` — home page
- `sky/` — shared scripts, styles, motion artwork, audio and visual assets
- `dashboard/`, `journal/`, `studio/`, `explore/`, `reset/`, `connect/` and other page folders — individual app experiences
- `sw.js`, `sw-manifest.js`, `manifest.webmanifest` — offline support and install details
- `_headers`, `_redirects` — Cloudflare Pages response headers and route handling
- `tests/` — automated regression checks

## Publishing and previews

The GitHub repository is connected to the Cloudflare Pages project `shiftedmindapp`.

- The `main` branch is the production branch. A successful push or merge to `main` triggers a production deployment.
- Pull requests receive Cloudflare Pages preview deployments when the integration is available.
- No manual upload or separate build command is required for the current static-site configuration.

Check the Cloudflare Pages deployment status before treating a change as live. A successful preview deployment is not the same as a production deployment.

## Quality checks

Run the repository's regression tests from the project root using the test command defined in the GitHub Actions workflow. Review changes in a deployed preview on mobile and desktop before merging. Automated tests do not replace real-device checks for layout, audio, animation, accessibility or offline behavior.

## Privacy and wellbeing scope

ShiftedMind is a self-guided reflection and wellbeing tool, not medical care, diagnosis or crisis support. Do not use it as a substitute for professional assessment or treatment. Review the Privacy and Terms pages in the app for the visitor-facing explanations and limitations.

Visit the live site: <https://shiftedmindapp.pages.dev>
