# ShiftedMind motion-graphics restoration audit

**Repository:** `megseymour79/shiftedmind-free`  
**Pull request:** [#66 — Integrate the original attached animated exercise experiences](https://github.com/megseymour79/shiftedmind-free/pull/66)  
**Status:** Open, Draft; not merged. Production remains on `main`.

## Original exercise source recovery

All ten original standalone HTML files were recovered. Every file contains a canvas, a `requestAnimationFrame` animation loop, and embedded JavaScript interaction/audio logic. All 16 inline JavaScript blocks passed `node --check`. The adapted Node regression test passed (1 suite, 1 test, 0 failures).

| Exercise | Original source |
|---|---|
| Thought Detective | `thought-detective.html` |
| Name It to Tame It | `name-it-to-tame-it.html` |
| Through a Friend’s Eyes | `through-a-friends-eyes.html` |
| Five Senses | `five-senses.html` |
| Physiological Sigh | `physiological-sigh.html` |
| Release, Shift and Let Go | `release-shift-let-go.html` |
| Reset, Shift, Anchor | `reset-shift-anchor.html` |
| Weigh the Thought | `weigh-the-thought.html` |
| Word Alchemy | `word-alchemy.html` |
| Zoom Out | `zoom-out.html` |

The current PR branch has full original code for Five Senses, but the other nine copies are text-only extracts.

## Deployment path issue found

Cloudflare Pages project `shiftedmindapp` has an empty build command and empty destination directory, so the repository root is the deployment output. The PR currently stores exercise pages under `public/exercises/original/`, while the hub links and service-worker precache point to `/exercises/original/`. The correct repository path is therefore `exercises/original/` at the root, and the regression test should read from that path. Do not set the Pages output directory to `public`, because the rest of the app is already rooted at the repository root.

## 37 motion graphics archive review

The latest equal-margin archive contains exactly 37 GIFs and 37 PNGs. All GIFs are 1200 × 1000, two frames, 300 ms per frame, looping continuously. They are animated but are short two-frame loops rather than long, multi-stage exercise animations. They are not synchronized to the guided audio by the file itself. The visual set also includes human figures, so it should be checked against the intended visual direction before being applied indiscriminately.

## GitHub / deployment status

The PR description has been updated with these recovery findings and required corrections. The latest GitHub Actions regression workflow for the PR head failed. The recovered source package and local checks are ready, but the raw files have not been committed to GitHub and no new Cloudflare deployment has been made. PR #66 remains Draft and must not be merged until the actual files are transferred, paths fixed, and full browser/offline/audio regression checks pass.

## Latest full CI run — 23 December 2026

GitHub Actions run `51055287716` executed 102 tests: 97 passed and 5 failed. The failures are actionable and all point to the incomplete restoration in the PR branch:

1. `tests/offline-asset-refresh.test.mjs`: the offline precache cannot find `/exercises/original/zoom-out.html`.
2. `tests/original-animated-exercises.test.mjs`: `zoom-out.html` is a text-only extract and does not contain its original canvas animation.
3. `tests/static-local-link-integrity.test.mjs`: links to `/exercises/original/physiological-sigh.html`, `/reset-shift-anchor.html`, and `/five-senses.html` are unresolved at the repository-root deployment paths.

The run therefore confirms that the full source set is not in the branch at the locations the app expects. The 97 passing tests are not a substitute for fixing these five failures. The remaining work is to transfer the ten recovered original HTML files into repository-root `exercises/original/`, remove/replace the incorrect `public/exercises/original/` copies as appropriate, correct the test path, then rerun all 102 tests and perform browser/device/audio/offline checks.

## Transfer limitation encountered

The working container has the complete 41 MB restoration bundle and the original source files, but its network cannot resolve `github.com`; a local Git checkout could not be created. The connected GitHub integration can edit UTF-8 text files only when their full contents are supplied, and it cannot read the working container's files. As a result, the raw originals could not be committed through the available connection in this session. No production settings or deployments were changed.
