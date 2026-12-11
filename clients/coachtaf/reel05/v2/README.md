# Reel 05: The Coach — v2

**User-approved v2, Dec 11, 2026; packaged in deliverables.** [Watch/download v2](http://127.0.0.1:3400/?video=59dc0ee3-275e-4c3d-aa09-0359d84335b5). V1 notes and plan remain in `v1/`; its prior project is preserved. Not sent to the external client. Approval and SHA-256 file hashes: `assets/deliverables/reel05/delivery.json` (under the client asset root).

## Direction and source

Source: `assets/videos/03. The Coach.MP4`, 96.9 seconds, BT.2020 HLG. Keep the third complete “And when your marriage begins to deteriorate…” take; remove the two retakes. The v2 clean edit is 79.3667 seconds / 2381 frames across nine source segments. Concentration through health now stays continuous to preserve an audible breath. The moving fade and established logo ending add five seconds: 84.3667 seconds / 2531 frames total.

The user confirmed the shown Hable colour grade. Convert HLG through linear-light Hable tone mapping to BT.709 SDR, then correct colour and add modest luma sharpening. No vignette, skin smoothing or face glow. Current source: `assets/videos/reel05-edit-v2-sdr.mp4`. Processing details and comparisons are in `review-v2/`; the reusable conversion is `tools/color_pipeline.py`.

Keep the coach full-frame. Inter bold, white/brass lettering, gentle emphasis zooms and chest captions. Consequences branch above the head as sleep, focus, health and children are spoken. Animated circles join for repair and separate for navigation; an ascending line draws for rebuilding. These illustrate ideas, without invented statistics. Shared presets live in `remotion/mg`; reel timing remains data-driven in `reel.json`.

Selected reference: `public/refrence_videos/WhatsApp Video 2026-12-09 at 5.28.21 PM.mp4`. Adapt its deliberate object reveals, timing and hierarchy to the coach's actual speech. Do not copy its scenes, branding or sound. Latest user direction excludes speaker cards, chess, black text boxes and full-photo scenes. Reference observations: `reference-notes.json`; motion samples: `review-v2/reference-motion.jpg`.

## Sound

Original voice cleaned locally with RNNoise and mastering; no voice or other LLM API. Voice master: `assets/audio/reel05-voice-master-v2.wav`, −16.9 LUFS / −1.5 dBTP. Existing Snowfall instrumental stays low under speech, with word-timed ducking and smooth 1.5-second section-level ramps. Four quiet whooshes accompany meaningful graphic entrances; repetitive ticks/pops and impacts are removed. Beat analysis is a timing aid, not semantic music understanding.

## Assets and provenance

No raster PNG or full-photo overlays are used in v2. The earlier chess, heart and compass belong only to v1. Generated conversation-room, separate-rings and morning-path photographs are archived under `review-v2/unused-assets/` and unused after the user's clarification; attempted ring cutouts were rejected for halos. Exact prompts and decisions: `review-v2/asset-provenance.json` and `review-v2/rejected-ring.json`. Future PNG objects must be relevant, cleanly cut out and meaningfully animated, rather than forced into a scene.

## Validation and laptop limits

Eight composition frames inspected before full rendering. Typecheck, style validation and ten Python regression tests passed. Full render runs one worker in 15-second picture chunks, with only one media-heavy job at a time. Source cuts encode sequentially. The browser comparison suite remains disabled after the earlier crash. Final technical QA passed: 2531 frames, 1080×1920/30 fps, −14.0 LUFS and −1.3 dBTP. Twelve frames from the actual final MP4 were inspected, including circle entrance/settle, later graphics and the ending. The black-background/hold review flags at 80.67–84.33 seconds match the intended logo ending. Review sheet: `final-review-v2.jpg`; details: `qa-report.json`. Local preview returned HTTP 200 and a video range request returned HTTP 206. Full realtime playback and listening review were not performed.

## Deliverables

All three current v2 files are saved under `public/assets/clients/coachtaf/deliverables/reel05/`:

- `Coach-TAF-Reel05-final.mp4`: 84.37-second picture, 2531 frames; graphics, captions, music and logo ending. AAC container duration is 84.40 seconds.
- `Coach-TAF-Reel05-clean.mp4`: 79.37 seconds, 2381 frames; approved Hable-graded picture and cleaned voice, without graphics or music.
- `Coach-TAF-Reel05-voice-clean.wav`: 79.37-second clean original voice.

Hable processing is baked into both videos. Clean export uses limited-range BT.709; Remotion's composed export uses tagged full-range BT.601. Retain those actual matrix/range tags unless converting pixel values; simply relabelling them would shift colours.

For future agents: read `../../../docs/editing-system/EDITORIAL-STANDARD.md`, the client `CONTEXT.md`, and this revision's `review-v2/` records before editing. User preferences supersede the earlier v1 notes.

## Housekeeping after approval

Approved `reel.json`, `project.json`, `edl.json` and all three delivery media files were fingerprinted and verified unchanged. Superseded voice working data and the old final contact sheet are in `v1/`; unused v2 photos are outside `public/`. Shared presets needed by older reels remain available. Cleanup did not re-render or alter this edit.
