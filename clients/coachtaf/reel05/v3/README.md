# Reel 05: The Coach — v3 ready for review

The user requested another revision after approving v2. The previous delivery and plan are preserved in `v2/`; delivery media also have a `v2/` subfolder. V3 export, QA and three-file packaging are complete. [Watch/download v3](http://127.0.0.1:3400/?video=5953d0b9-ba84-4c1d-ade5-72f8f061e085). This revision awaits user review; v2 approval does not apply to v3.

## Changes

- Retain the Hable base, then gently lower the highlight shoulder (`0.75 → 0.705`, white `1 → 0.93`) without vignette, skin smoothing or extra sharpening.
- Trim 2.1667 seconds from eight measured quiet pause interiors. All 188 retained spoken words remain; keep the audible concentration/health breath. New clean duration: 77.2 seconds / 2316 frames; final with established ending: 82.2 seconds / 2466 frames.
- Fix caption ownership: a word represented by a headline cannot reappear when its headline fades. Update the phrase to “a conversation with / YOUR OWN WIFE”; shorten trailing word-caption holds to 0.32 seconds. Wall text suppresses only its matching keyword, not the surrounding sentence.
- Add three readable words partly behind the head: SUCCESSFUL, POWERLESS, REBUILDING. Use a real local RVM/MediaPipe matte from this exact source cut, at 720 px width and only the required time windows; hair and text compositing were inspected in previews and sampled final frames. The final keywords are raised 65 px above the initial preview position for readability.
- Behind-head word readability fix (Dec 11 review): at y 755–760 the head covered 50–75% of the middle letters (SUCC_SSFUL, POW_RLESS, REBU_LDING). Lifted to y 690/695/690 so hair overlaps only the lower edge of the middle letters; the depth effect stays and every word reads in full. Checked with stills at 0.9–7.5 s and 43.4–44.8 s. Previous values: `review-v3/reel.before-wall-lift.json`.
- Keep narration-specific consequence and relationship diagrams, full-frame coach and gentle camera. Add three short focus transitions at narrative cuts, rather than a transition on every word.
- Existing Snowfall bed, with its first detected beat aligned to the marriage-consequences reveal. Soft bass accents on selected key words, quiet whooshes on diagram changes. The bass is a filtered/faded derivative of the existing local effect, not a paid generation. Original voice: −16.8 LUFS / −1.5 dBTP.

## Rebuild and review

`review-v3/build-cut.py` records pause trims and applies the mild grade to the existing Hable-processed v2 source, avoiding a second HDR conversion. It records the original raw-source segments too. `review-v3/author.py` writes the actual project assets, narration, timeline and sound cues after the cut completes. `review-v3/reference-notes.json` records reference observations and official web sources. `review-v3/grade-comparison.jpg` contains two before/after samples. Progress: `review-v3/status.json`.

Current checks: 14 JavaScript tests, 10 Python tests, typecheck and style validation passed. Final MP4 QA passed at −14.0 LUFS / −1.3 dBTP, 2466 frames and 1080×1920/30 fps. Twelve actual final-export frames inspected, including the wife boundary and intentional logo hold. Preview HTTP 200 and streaming HTTP 206 verified. An eight-second motion preview was rendered and its entrance/hold/exit frames sampled; full realtime playback and subjective listening were not performed. One media-heavy job at a time; browser comparison suite stays disabled.

## Current delivery

Primary files in `public/assets/clients/coachtaf/deliverables/reel05/` now contain v3; the `v3/` subfolder also contains this version. Final, clean video and clean voice are checked and listed with SHA-256 hashes in `delivery.json`. Approved v2 remains in `v2/`. V3 is ready for user review, not externally sent. Final picture duration is 82.2 s; its audio container is 82.3 s. Clean picture and voice are 77.2 s.

See `qa-report.json`, `review-v3/final-review.jpg` and `review-v3/delivery-inspection.json` for actual export evidence. Final matrix is tagged full-range BT.601 from Remotion, while clean output is limited-range BT.709; do not relabel without pixel conversion.
