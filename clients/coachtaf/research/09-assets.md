# 09. Asset inventory

All paths are relative to `clients/coachtaf/assets/`, which is `public/assets/clients/coachtaf/`.

## Real photos of Taf (`web/coach-photos/`)
| File | Look | Size note |
|---|---|---|
| `coach-alley-waistcoat.jpg` | Burgundy shirt and grey waistcoat, alley, colour | Website |
| `coach-bw-portrait.webp` | Black-and-white portrait, waistcoat | Website |
| `coach-navy-polo-table.jpeg` | Navy polo, seated at a table, smiling | Small |
| `coach-seated-scarf-1.png`, `-2.jpg` | Seated on a stool, dark jacket, scarf (profile-photo shoot) | Website |
| `coach-hand-on-head-closeup.png` | Hand on head, reflective (the Instagram/Facebook avatar) | Website |
| `youtube-thumb-rebirth.png` | "Rebirth" interview thumbnail | Website |
| `man-on-rock-sunset-UNVERIFIED.png` | Man on rock at sunset; possibly AI ❓ | Do not use as Taf until confirmed |

- **Best source for sharp frames:** `videos/main_video_need_to_be_edit_cuts.MOV` (1440×2560), which is real footage in a navy sweater.

## Book (`web/book/`)
`book-cover-3d`, `book-cover-flat`, `book-with-tea-flatlay`, `companion-journal-cover`, `rose-wilted`, `rose-alive` (the cover artwork motif).

## Brand
- `logo-animation/`: phoenix, COACH, TAF, wordmark, full lockup SVGs, `BRIEF.txt`, and a reference animation.
- `web/brand/`: logo on a dark background (PNG).
- `logos/logo_taf.png`: old low-resolution logo, kept for measurement only.

## Site graphics (`web/site-graphics/`)
- The five Pressure Pattern icons (anchor, vault, hibernator, sensor, architect).
- The RESET Compass visual.
- Icons (mind, process, speaking) and a dark texture.

## Press logos (`web/press/`)
- `as-seen-on-strip`: Islam Channel, British Muslim TV, TMV, Single Muslim and other small logos.
- `islam-channel`, `single-muslim`.

## Not Taf (`web/stock-ai/`)
Stock or AI men from the website. **Never present them as Taf**, and avoid them per [M §14].

## Video and audio
- `videos/main_video_need_to_be_edit_cuts.MOV`: raw Reel 01 footage, 183.7s.
- `videos/book-trailer-official.mp4`: book trailer.
- `videos/refrence_video_text_zoom_effect.mp4`: edit style reference.
- `videos/coachtaf-edit2.mp4`, `coachtaf-person3.webm`, and the voice file in `audio/`: Reel 01 working files.
- `audio/luminary.m4a`: music for Reel 01. Taf said it is "perfect".

## Documents
- `Coach_Taf_Master_Manual_V2.1.docx.pdf`: the strategy manual (current).
- `Coach_Taf_Manual_V2.0_superseded.pdf`: the earlier V2.0 (50 pages), sent first and later deleted by Taf. For comparison only; see `research/13`.
- `Copy%2Bof%2BDODM%2BJournal%2BUPD.pdf`: Companion Journal (copyrighted).

## Assets to request from Taf [M §7, §14]
- Approved photo of Taf aged about 9 (Reel 01 plan).
- Family photos (approved).
- Speaking and book-signing footage.
- Reader reviews.
- Award details.
- Approved client testimonials (video if possible).
- The final manuscript PDF for verifying quotes.
- Brand fonts and colour sign-off.

## Dec 9, 2026 — Motion-engine reference audit

User requested fixing the shared creation tool after comparing it with the Coach Taf references, including web research. Inspected timestamped frames from both `refrence_vioes_reel1/WhatsApp…` videos and `videos/examples/example_video_3.mp4`, plus the existing Reel 04 delivery. Saved local contact sheets here as `reference-a-sheet.jpg`, `reference-a-detail.jpg`, `reference-b-sheet.jpg` and `reference-3-sheet.jpg`.

- Reference A: the edited panel uses typography behind the subject, a small supporting line with a larger keyword, and chalkboard diagrams with sequential drawing. Its before/after frame and sales copy are not part of the desired reel.
- Reference B: clean teal/white fields, speaker pushed into a rounded card, one explanatory object or label at a time, generous spacing. The promo's surrounding comparison UI is not part of the desired reel.
- Example 3: depth typography, blur-to-focus reveals, background patterns occluded by the subject, rounded media cards and labels. These require coherent scene direction and a valid person matte, not merely more easing effects.
- Current Reel 04 source explicitly uses `wallMode: top` and has no `person` asset or `reel04-person.webm`. The earlier log describes a matte that is no longer present. Above-head mode remains explicit; do not claim current output has true subject occlusion.

Verified technical sources:
- https://www.remotion.dev/docs/animating-properties — animation derives from `useCurrentFrame`; independent CSS transitions can flicker in renders.
- https://gsap.com/docs/v3/GSAP/gsap.parseEase()/ — easing strings return numeric easing functions, suitable for the existing frame-driven renderer.
- https://gsap.com/docs/v3/GSAP/Timeline/seek()/ — seek sets a paused timeline's playhead; useful if adding DOM timelines, not required for current numeric animation.

Engine repairs: measured/fitted typography, configured reference headline font, font-load failure reporting, continuous gallery text placement, single graph layer, measured chalkboard reveals, missing-matte validation, FPS-correct preview times and failed-QA delivery protection. New `videoctl reference` supports timestamped inspection and optional crop. No LLM or paid generation API was used.


## Dec 11: Reel 05, The Coach

- Source inspected: `videos/03. The Coach.MP4`, 96.9 s, 1080×1920, 30 fps. Pink shirt/navy waistcoat, stand microphone, bright room with space above the head. No matte needed; keep top/headline and chest areas separate from the face.
- Reference selected: `public/refrence_videos/WhatsApp Video 2026-12-09 at 5.28.21 PM.mp4`. Borrow speaker push-back and narration-led explanatory layouts. Replace its medical/teal styling with Coach TAF's dark/brass treatment; do not reuse source footage or audio. Detailed adaptation: `../reel05/reference-notes.json`.
- New generated asset: `images/reel05/brass-compass.png`, real RGBA transparency. Built-in image_gen, inspected. Symbol for navigating separation, not a personal-memory image. Exact prompt and method: `../reel05/README.md`. Shared dice/lighter/sunglasses/ghost assets were not relevant.
- Stock research considered a real [two-chair interior](https://www.pexels.com/photo/two-chairs-and-blank-frame-hanging-on-the-wall-8490251/), but it was not downloaded or used. No external-stock licence claim applies to this edit.
- Existing music: `audio/snowfall.mp3`; existing local beat map in `../reel03/beats.json` (95.7 BPM). Soft instrumental opening, quieter personal-story and warning passages, slightly fuller coaching section.
- Pipeline: single-cut encode then concat demuxer replaced simultaneous FFmpeg trim/concat branches after RAM growth was observed; see [official FFmpeg documentation](https://ffmpeg.org/ffmpeg-all.html#concat-1). No other LLM service or paid voice/SFX API used.

- Follow-up: user requested related images explicitly. Inspected true-alpha shared PNGs `Tilted Black and White Chess Rooks.png` and `Embroidered Heart Mended with a Bandage.png`; client copies are `images/reel05/decision-rooks.png` and `repair-heart.png`. Use only on business decisions and repairing marriage respectively. No additional generated asset needed.


## Reel 05 v2 — superseding asset direction

The latest user clarification removes chess, the embroidered heart, compass, full-photo scenes and simple black text cards from this revision. Keep the coach full-frame. Use narration-timed authored diagrams above his head: consequence branches, two circles joining/separating, and a drawn rebuilding path. Transparent PNG objects remain an option for future edits when relevant and visually convincing, but none are used in this revision. Three generated editorial photos remain unused; two generated ring cutouts were rejected for visible halos. Prompts and rejection reasons are recorded in `../reel05/review-v2/asset-provenance.json` and `rejected-ring.json`. Earlier asset descriptions above are historical v1 records.

Re-reviewed the reference motion in `../reel05/review-v2/reference-motion.jpg`. Borrow its deliberate reveals and narration timing, while keeping Coach TAF's actual footage and subject matter. Source is BT.2020 HLG; the v2 source is explicitly tone-mapped with Hable to BT.709 SDR before neutral grading and modest sharpening.


## Reel 05 v2 approval and cleanup, Dec 11

User approved the edit. Current final/clean/voice package: `../assets/deliverables/reel05/`, with `delivery.json` approval and SHA-256 hashes. Unused generated room/rings/path photos were moved out of public assets to `../reel05/review-v2/unused-assets/`; exact provenance paths were updated. Supplied original assets and v1 dependencies remain intact. Active reel data and all three approved delivery media files were hash-verified unchanged. Previous editing history now lives in `14-edit-history.md`.


## Reel 05 v3 revision

Current revised media: `videos/reel05-edit-v3.mp4`, `videos/reel05-person-v3.webm`, `audio/reel05-voice-master-v3.wav`. The subject matte is local RVM/MediaPipe, 720 px wide with 2316 aligned frames; inference covers three text windows only. `audio/reel05-soft-bass.wav` is a 0.9-second high/low-pass filtered and faded derivative of shared `audio/bass-boom-hit.mp3`. No new paid service or image generation used. Music remains Snowfall, offset 3.271333 s to align its detected beat with the authored consequence reveal. All actual source metadata, trims, assets, reference observations and web links are in `../reel05/review-v3/`. V3 primary final/clean/voice files are complete and ready for user review; v2 is preserved.


## Reel 05 v4

Reuses the exact v3 cut/grade/person matte/voice, with shared centred crop and controlled camera zooms. Keyword positioning/masking corrected without new generation. Music switches to existing user-provided `audio/echo-sax-end.mp3` (330.79 s; start 48.9 s), previously used in Reel 04. Instagram-domain searches did not yield indexed coaching examples; indirect Reels usage evidence and exact URLs are saved in `../reel05/review-v4/revision-notes.json`. Current v4 delivery is technically verified and ready for review.


## Reel 05 corner-logo-only revision

User approved v5 otherwise and asked to remove only its small upper-right mark. No new assets or audio are needed. Retain the shared logo art for the large ending reveal; add the opt-in `cornerLogo.show=false` flag. V5 baseline and unchanged clean/voice SHA-256 records are saved in `../reel05/review-v6/`. Logo-only render is complete. Actual final frames confirm no corner mark and retained ending logo; exact v5 AAC stream reused. Clean/voice hashes unchanged and only final delivery MP4 replaced. See `../reel05/review-v6/` for evidence.
