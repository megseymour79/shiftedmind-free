# ShiftedMind restoration and release-validation audit

**Repository:** `megseymour79/shiftedmind-free`  
**Merged PR:** [#66 — Integrate the original attached animated exercise experiences](https://github.com/megseymour79/shiftedmind-free/pull/66)  
**Merge commit:** `6577a29ea46f785d024c9d383da09fb0b9f55167`  
**Status:** Merged to `main`; Cloudflare Pages production deployment succeeded.

## Verified after merge

- GitHub Actions run `51868597134` completed successfully on the merge commit.
- The regression workflow reports **116 tests, 116 passed, 0 failed**.
- Cloudflare Pages production deployment `9f9f3d51-f399-4713-b30b-a2ef7db73fbd` completed its deploy stage successfully from the merge commit.
- The feature preview deployment was previously confirmed on commit `f3cc295fe799d4df9c6ff56eb5cbdd3e4b7edbe1`.
- The merged implementation includes the five main navigation destinations, footer/safe-area adjustments, guided-stage visual cues, audio completion gating, reduced-motion preference handling, and standalone exercise return links.
- The repository test suite includes checks for all ten standalone exercise paths and their canvas/animation code, local link integrity, offline precache references, motion-asset dispositions, navigation, and guided audio/visual behavior.

## Ten standalone exercise experiences

- Thought Detective — `thought-detective.html`
- Name It to Tame It — `name-it-to-tame-it.html`
- Through a Friend’s Eyes — `through-a-friends-eyes.html`
- Five Senses — `five-senses.html`
- Physiological Sigh — `physiological-sigh.html`
- Release, Shift and Let Go — `release-shift-let-go.html`
- Reset, Shift, Anchor — `reset-shift-anchor.html`
- Weigh the Thought — `weigh-the-thought.html`
- Word Alchemy — `word-alchemy.html`
- Zoom Out — `zoom-out.html`

The source files are expected at the repository-root deployment path `exercises/original/`, matching the app's `/exercises/original/` links and service-worker precache.

## Motion-graphics archive

The supplied archive contains 37 GIF and 37 PNG assets. The GIFs are 1200 × 1000, two frames, 300 ms per frame, and loop continuously. This is a short repeating animation, not a multi-stage guided animation. A GIF file itself does not synchronize with spoken cues. The usage map records explicit dispositions, including assets left unassigned where no suitable active practice match was established.

The six breathing practices have dedicated mapped still artwork and visible stage labels. Other guided practices have mapped practice artwork and step guides in the application. Asset presence or mapping alone does not establish visual suitability; visual inspection of every asset in context remains outstanding.

## Remaining validation — not marked complete

- Visual inspection of every one of the 37 asset pairs in the actual app.
- Real-device testing on iOS Safari and Android Chrome at narrow and wide phone sizes, tablet, and desktop; orientation changes and safe-area behavior.
- Real playback tests for speech/audio, pause/resume/replay/skip/mute, screen lock, and app switching across supported devices.
- Offline behavior tested in a real browser after cache population and during loss of connectivity.
- Accessibility review using assistive technology, including keyboard navigation, focus order, contrast, text scaling, and screen-reader labels.
- Performance measurements (LCP, CLS, INP) on representative mobile devices and network conditions.

Automated CI success is not a substitute for these manual/browser/device checks. No claim of full launch verification is made until they are completed.

## Current release references

- Production: https://shiftedmindapp.pages.dev/
- Feature preview: https://feature-original-attached-an.shiftedmindapp.pages.dev/
- PR #66: https://github.com/megseymour79/shiftedmind-free/pull/66
