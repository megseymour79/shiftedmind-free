# ShiftedMind exercise restoration bundle

## Contents

- `exercises/original/` — all 10 recovered original standalone HTML exercise experiences. Their embedded canvas, JavaScript animation loops, interaction logic and audio synthesis are preserved byte-for-byte from the recovered source files.
- `assets/37-motion-graphics/GIF/` — 37 animated GIF assets from the latest equal-margin package.
- `assets/37-motion-graphics/PNG/` — 37 corresponding still PNG assets.
- `assets/37-motion-graphics/manifest.json` — filename-to-asset index.
- `tests/original-animated-exercises.test.mjs` — regression test for the 10 original HTML experiences.
- `RESTORATION-AUDIT.json` — source hashes and media validation summary.

## Deployment path correction

The Cloudflare Pages project `shiftedmindapp` currently has an empty build command and empty destination directory, so the repository root is the deployed output. The existing PR stores the exercise pages under `public/exercises/original/`, while the app links and service-worker precache use `/exercises/original/`. Those paths do not match under the current Pages configuration. This bundle stages the originals at the correct root path: `exercises/original/`. The regression test is also adjusted to that root path.

Do not change the Pages destination directory to `public`: the rest of the site is already at the repository root.

## Important status

This bundle is a verified restoration package, not a live GitHub commit or deployment. The GitHub connector available in this session can create commits from inline text, but it cannot transfer the raw mounted file bytes from the attached/library files into GitHub. No source files have been committed and no production deployment has been changed. Keep PR #66 in Draft.

## GIF validation note

The latest `ShiftedMind_37_Equal_Margin_PNG_GIF.zip` contains exactly 37 GIFs and 37 PNGs. The GIFs are 1200 × 1000 and each contains two frames with 300 ms frame delays (a 600 ms loop). They are animated, but they are short two-frame loops, not long, multi-stage exercise animations. They should not be substituted for the original canvas/audio experiences or described as audio-synchronized without additional integration and timing tests.
