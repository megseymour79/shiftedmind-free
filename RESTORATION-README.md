# ShiftedMind exercise restoration and release status

This repository includes ten standalone interactive exercise experiences and a catalogue of 37 supplied motion-graphic GIF/PNG pairs.

## Exercise pages

The ten exercise pages are stored under `exercises/original/` and are linked from the Guided Reflections library. Each standalone experience includes a visible route back to Guided Reflections.

## Motion assets

- `assets/37-motion-graphics/GIF/` — supplied animated GIF assets.
- `assets/37-motion-graphics/PNG/` — corresponding still PNG assets.
- `assets/37-motion-graphics/manifest.json` — asset inventory.
- `assets/37-motion-graphics/usage-map.json` — practice assignment and unassigned dispositions.

The GIFs are two-frame loops at 300 ms per frame. They are not multi-stage audio-synchronized animations. Guided cue synchronization is handled by application code; do not treat an asset's presence as proof that it is synchronized or visually suitable.

## Release status

PR #66 is merged to `main` at commit `6577a29ea46f785d024c9d383da09fb0b9f55167`. The post-merge GitHub Actions regression run passed **116/116 tests**, and the Cloudflare Pages production deployment completed successfully.

Production: https://shiftedmindapp.pages.dev/

## Remaining manual validation

Real-device iOS/Android testing, visual review of every asset in context, speech/audio interaction testing, offline testing, assistive-technology checks, and mobile performance measurements remain necessary. Automated tests and a successful deployment do not prove those behaviors. See [RESTORATION-AUDIT.md](./RESTORATION-AUDIT.md) for the detailed validation record.
