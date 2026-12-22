# Guided reflections and motion guidance

The Explore > Guided reflections room brings the separately supplied reflective activities into one consistent, local-first experience.

## Integrated guided reflections
- Zoom out
- Weigh the thought
- Through a friend's eyes
- Thought detective
- Shifting perspectives
- Releasing control
- Who Are You When No One Is Watching?
- Name it to tame it
- Word alchemy
- Understanding Your Chosen Journey
- Release, shift and let go (four stages: Release, Shift, Let go, Settle)

The Five Senses and Physiological Sigh practices remain in Calm Studio and are linked rather than duplicated. The three-stage Reset remains its own app experience.

## Privacy and interaction
- Reflection responses are saved in browser localStorage under a separate exercise-specific key.
- Responses are not sent to an application server.
- Users can leave prompts blank, skip, go back, exit, and export a JSON copy.
- The motion on the four-stage release activity respects prefers-reduced-motion.

## Existing motion system
The main Calm Studio library already has one purpose-built animated scene mapping for each of its 34 practice IDs in sky/motion.js; the Reset has separate Release, Shift and Anchor scenes. The external 37-GIF package is a separate asset set and is not yet included in the repository. Before adding it, each GIF needs an explicit ID mapping, mobile legibility/clipping checks, file-size/performance checks, and voiceover cue timing validation. The supplied asset notes state that the GIFs are not synchronized to the spoken guidance yet.

## Release checks still required
- Browser-based end-to-end QA at phone, tablet and desktop breakpoints.
- Verify audio pause/resume, tab visibility pause, voice guidance and animation stage timing on actual devices.
- Verify storage behavior in private browsing, quota errors, and export/download behavior.
- Review the supplied original HTML animation experiences against the integrated flows for any interaction details that still need porting.
