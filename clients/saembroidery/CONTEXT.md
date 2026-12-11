# SA Embroidery — client context

## Current status — user-approved

User approved the delivered reel on 2026-12-11: “sa wali sahi”. Keep the approved media unchanged. Preview: http://127.0.0.1:3400/?video=6215d134-3849-4b8c-9398-ba8c6fde7db0. Current delivery and QA are recorded in `delivery.json` and `qa-report.json`.

## Original brief (2026-12-11)

Create a polished vertical reel from https://saembroidery.com/blogs/how-to-replace-bobbin-case-juki, with relevant SVG motion graphics, music/SFX and generated assets. User will generate video clips from supplied prompts. User explicitly authorized ElevenLabs and selected English / Sarah voice. Target 30–40 seconds, subject to measured narration. Preserve the other active jobs: Coach TAF latest revision/delivery cleanup, and the repository push.

## Direction

Use authentic site branding, Inter bold type, restrained deep green/ivory with accurate metal-product imagery, crisp explanatory SVGs and gentle camera movement. No generic black text boxes or unrelated icons. A generated product cutout is an illustrative adaptation of the supplied site's reference; do not claim it is a verified Juki SKU or use it to demonstrate exact installation geometry.

## Technical scope

This is a short, model-aware replacement overview for machines with a removable bobbin case, not a universal Juki teardown. The supplied article mixes models; its compatibility table, blanket needle/plate removal, oiling and universal thread-rotation directions are not reliable enough to repeat. Check the exact model/manual. Juki DDL-8700 official manual, section 9, gives the thread-slit/tension-spring path and diagram-specific bobbin rotation; power-off cautions recur. Keep the script general, including power disconnection, gentle removal, cleaning loose lint, matching the part and a scrap-fabric test. No promises about prices, stock, shipping or authorised-dealer status.

## Assets and pending footage

`assets/` links to `public/assets/clients/saembroidery/`. Site logo and article product reference downloaded and inspected. `images/bobbin-case-cutout-v1.png` generated from that reference with imagegen, transparent PNG; treat as product illustration. Generated B-roll should provide workshop/product/fabric atmosphere; actual hands-on installation must preserve the exact machine geometry and be checked against a real reference. Prompts and import slots will be in `VIDEO-PROMPTS.md`.

## Status

Building script/voice/graphics. No finished reel claimed yet. New media render waits for Coach TAF's single-worker job. Four user-generated clips arrived and were inspected at 0.5, 2.5 and 4.5 seconds. All are 5.013 s at 1080×1920/24 fps, with embedded audio muted in the edit. Composition now integrates product/model/cleaning/test excerpts, original SVG cues and the already-generated Sarah voice (31.634 s; full timeline 32.967 s). Product B-roll and generated cutout differ, so no same-SKU comparison is made; cutout appears only as an illustrative end-card accessory. Fabric footage shows imperfect/chain-like stitches and is labelled only for inspection, never as a perfect finished result. Final typecheck and all eight asset-path checks passed; parent will preview then render sequentially. No final export claimed yet.

## Completed draft — 2026-12-11

Four supplied generated B-roll clips integrated after inspection; original SVGs, imagegen product cutout, Sarah/ElevenLabs v3 narration, locally composed 96 BPM music and timed quiet whooshes. Final http://127.0.0.1:3400/?video=6215d134-3849-4b8c-9398-ba8c6fde7db0. 32.967 s / 989 frames, 1080×1920/30 fps; QA passed at −13.9 LUFS / −3.4 dBTP. Ten actual export frames and HTTP playback route inspected. No full realtime playback or subjective listening claim. Delivery/manifests in the README; this draft awaits user review. No external client message sent.

## User approval — 2026-12-11

User: “sa wali sahi baki 2 kaam jaldi kro”. SA reel is approved as delivered. Do not change or re-render it during the remaining Coach corner-logo revision or GitHub upload.
