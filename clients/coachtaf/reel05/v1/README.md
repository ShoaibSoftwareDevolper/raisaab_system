# Reel 05: The Coach

Source: `assets/videos/03. The Coach.MP4`, 96.9 seconds. The edit keeps the third complete take of “And when your marriage begins to deteriorate…”, removes the two earlier takes, and tightens only long pauses. Original speech remains intact. The cut is 78.8667 seconds; the moving fade and established logo ending add 5 seconds.

## Direction

Selected reference: `public/refrence_videos/WhatsApp Video 2026-12-09 at 5.28.21 PM.mp4` (edita.club explainer). We adapt its speaker push-back, explanatory layout and timed object entrances. Coach TAF keeps a charcoal/brass palette, Inter bold, natural footage and a restrained pace. No reference footage, branding or audio is copied. Observations and adaptations are in `reference-notes.json`.

- Opening contrast: successful / powerless; clear space above the head and on the waistcoat.
- Marriage consequences branch into sleep, focus, health and children as they are spoken.
- Personal experience returns to the full speaker, with minimal graphics.
- Repair, navigate and rebuild reveal as three coaching paths.
- A realistic compass accompanies “navigating separation”. It is symbolic, not a representation of a real personal event.
- Direct invitation, then the existing animated brand lockup.

`reel.json` controls the actual motion and audio. `project.json` records the real narrative sections, original speech, assets and timed SFX. `Root.tsx` uses the shared engine. No additional LLM or narration API is used.

## Music and sound

Selected existing client track: `audio/snowfall.mp3`, previously used in Reel 03. Its reflective instrumental tone suits marriage difficulties and rebuilding; it does not add competing lyrics. Existing rhythm analysis: `../reel03/beats.json`, approximately 95.7 BPM. It starts at the track's beginning: the instrumental develops while the consequences diagram appears. This is an editorial choice, not a claim that beat analysis understands the subject matter.

Word-timed ducking keeps the cleaned real voice forward. Personal experience and the closing warning get a quieter bed; the coaching section opens slightly. Sparse soft whooshes and quiet node ticks follow graphics, with a low impact on “life breakdown”. No end-logo boom.

## Generated asset provenance

File: `public/assets/clients/coachtaf/images/reel05/brass-compass.png` (1312×1199, RGBA, real transparent alpha). Created with the built-in `image_gen` tool, inspected visually, and copied into the client asset folder. No generated people, fabricated family memories or unrelated stock images. Web stock options were researched but not selected.

Exact prompt:

> Create ONE photorealistic isolated object asset for a premium, understated men's coaching video. A real, modest vintage brass pocket compass, lid open and tilted slightly backward, photographed at a three-quarter angle from slightly above. Accurate physical geometry: circular cream compass dial, simple delicate cardinal direction marks, one plausible dark magnetic needle, softly brushed aged brass with restrained natural patina. No ornate engraving, no excessive shine, no glow, no fantasy elements, no extra objects, no text outside the dial. Warm large-window light from upper left, soft truthful reflections, subtle contact shadow close to the object only, documentary product-photography quality, not a plastic 3D icon. Entire object uncropped, centered with 15 percent clear padding, perspective suitable for a slow subtle parallax move on a dark charcoal background. The file itself must have genuine transparent alpha everywhere outside the compass; no checkerboard drawn into the image. No people. This is a symbolic supporting asset for navigating a difficult life transition, not the hero of the reel. Save the generated asset locally for use in the current project.

## Laptop-safe processing

One media job at a time. Single-thread encoders and filters. EDL cuts encode individually, then picture joins without another encode; PCM intermediates keep audio continuous across joins. This replaced the trim/concat graph after that graph reached approximately 7.5 GB resident memory on this source. The replacement was observed at approximately 0.5 GB. Tiny integration regression verifies frame counts, source-frame alignment and voice samples across a cut. See [FFmpeg concat documentation](https://ffmpeg.org/ffmpeg-all.html#concat-1).

Final Remotion renders use one worker in 15-second chunks. Frame previews are reviewed before rendering. The large browser comparison suite remains disabled following the earlier crash.

## Validation and delivery

Completed Dec 11, 2026. [Watch/download](http://127.0.0.1:3400/?video=43ff5424-ad0c-4f71-a374-9a3f6ddd9f9b). Final is 83.87 s, 2516 frames, 1080×1920 at 30 fps. Technical QA passed: −14.0 LUFS, −1.4 dBTP; no decode, dimension or frame-count failures. The review flags at 80.13–83.83 s are the intended black logo background and logo hold, confirmed in the final MP4. Actual output contact sheet: `final-review.jpg`. Detailed machine-readable record: `qa-report.json`.

Typecheck, style validation, nine JS tests and seven Python tests passed. Two frame-preview rounds corrected the speaker crop and text contrast before the full render. The large browser comparison suite was not run. The preview page responds HTTP 200 and video range requests stream successfully.

Three files in `public/assets/clients/coachtaf/deliverables/reel05/`:
- `Coach-TAF-Reel05-final.mp4`: graphics, captions, music, SFX and branded ending.
- `Coach-TAF-Reel05-clean.mp4`: 78.87 s edited/graded footage with cleaned voice, no text/music/graphics; 2366 frames.
- `Coach-TAF-Reel05-voice-clean.wav`: 78.87 s mastered original voice (−16.9 LUFS, −1.5 dBTP).

### Additional user-supplied image assets

The user asked again to use relevant image assets. Inspected and copied from `public/assets_for videos/`:
- `Tilted Black and White Chess Rooks.png` → `images/reel05/decision-rooks.png`, accompanying business problem solving / difficult decisions.
- `Embroidered Heart Mended with a Bandage.png` → `images/reel05/repair-heart.png`, accompanying repairing the marriage.

Both have true alpha and were visually reviewed. They are supplied symbolic assets, not real personal-event photographs. No edit to their source pixels.
