# Reel 05: The Coach — v4 ready for review

Latest user request: centre the coach, use controlled zoom-in/out at cuts, lower the large words with clean hair occlusion and sharp edges, and select background music after Instagram research. Previous v3 is preserved in `v3/`; its media remains in delivery `v3/`.

## Current revision

- Reuse the v3 speech-safe cut and mild Hable highlight grade: 77.2 s / 2316 source frames; final with ending is 82.2 s / 2466 picture frames.
- Shared base framing: zoom 1.12, x −32, y −75. Source footage, wall typography and exact-cut subject matte use the same camera transform. Ten narrated camera moments ease between 1.02–1.075 additional zoom and back; no focus-blur flashes.
- Background keywords: y 750, requested size 190, max width 810 in the source coordinate system. Fit before zooming, with a crisp short shadow. No entrance blur or ongoing type scale drift. The lower central edges overlap real hair while the words remain readable. Three final mask positions inspected after correcting crop-edge clipping and excessive overlap.
- Keep the local 720 px RVM/MediaPipe matte aligned to the unchanged cut. It is only composited within the text band; this revision fixes placement/camera alignment rather than claiming a newly generated mask.
- Music changed to the existing user-supplied `audio/echo-sax-end.mp3`, from 48.9 s, with restrained section levels and speech ducking. Existing timed soft bass and whoosh cues remain. Track duration verified at 330.79 s, enough for this edit.
- Instagram-domain searches returned no matching indexed coaching reels. Broader sources document Echo Sax End usage on Reels; that is not proof of a current trend or an audition of a particular coaching reel. Exact links and limitations are in `review-v4/revision-notes.json`. No Instagram audio was ripped or paid generation used.

## Checks and render

15 JavaScript tests, TypeScript and style checks passed. Nine first-pass frames and three corrected mask positions inspected. Full render completed sequentially in 15-second chunks with one worker/encoder thread. `RENDER_FAST=1` selects x264 fast at the same CRF 14 and full 1080×1920 output; it does not lower resolution or add workers. Final QA passed; twelve actual exported frames inspected. Preview and range streaming verified. No full realtime playback or subjective listening review claimed.

Current evidence: `review-v4/mask-preview.jpg`, `review-v4/revision-notes.json`, `render-progress.json`. Primary delivery now contains v4. Earlier v2/v3 are preserved. [Preview/download](http://127.0.0.1:3400/?video=5d72099c-d8f1-4d26-8a34-21de4fda780b). V4 awaits user review.

## Packaged output

Final, clean video and voice are in `public/assets/clients/coachtaf/deliverables/reel05/` and `v4/`, with SHA-256 manifests. Final has centred/animated framing; clean video and voice are the unchanged 77.2 s graded speech masters without camera effects. QA and metadata: `qa-report.json`.
