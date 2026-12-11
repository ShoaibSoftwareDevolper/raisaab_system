# Editorial standard and handoff

Read `AGENTS.md`, the client's `CONTEXT.md`, and the reel's revision notes before editing. Latest user instructions override earlier creative directions.

## Current visual direction

Keep the coach as the main subject. Explain spoken ideas with deliberate animation over the available background space. Use realistic transparent PNG objects only when they have a meaningful role; animate their relationship, position, scale or reveal. Otherwise use authored line diagrams. No chess, generic black text boxes, checklist cards, artificial bandage-heart icons, forced stock decoration or full-photo replacements. No vignette, dark corner overlay, face glow or skin smoothing. Inspect alpha, edges and any generated halo before accepting an asset. Rejected generated assets must not quietly return in later edits.

## Work order

1. Inspect the actual raw video and colour metadata. Read the transcript, remove duplicate takes, preserve the speaker's meaning and natural breaths.
2. Audit each cut using word handles and the waveform. Keep a continuous take when a cut lands in an audible breath or sustained word. Maintain picture/audio alignment, record source and edit times, use short edge fades in quiet handles. Crossfades must not overlap different spoken words.
3. Convert tagged HLG/PQ to SDR before grading for Rec.709 delivery. `tools/color_pipeline.py` provides a metadata-aware, linear-light Hable conversion; untagged sources require inspection. Compare frames before choosing creative adjustments. See [Adobe colour management](https://helpx.adobe.com/premiere/desktop/correct-color/set-up-color-management/how-color-management-works.html) and [FFmpeg tonemap](https://www.ffmpeg.org/ffmpeg-filters.html#tonemap).
4. Correct exposure and white balance while preserving skin. Use modest luma sharpening after conversion; never oversharpen hair/beard edges or claim to restore missing detail. Start with `videoctl edl ... --grade editorial`, then compare representative frames. This is a starting treatment, not a universal grade.
5. Study reference entrances, settled layouts and exits. Adapt hierarchy, scale and timing, never unrelated reference content. One clear idea at a time; meaningful motion, smooth settle, readable hold. Keep text away from faces. Avoid making the speaker tiny.
6. Author timings against transcript words; make presets reusable in `remotion/mg`. No arbitrary numerical claims. Keep typography consistent. Use quiet, short SFX only on meaningful movements; preserve pauses and avoid repeated clicks on every word.
7. Duck music under the actual voice and ramp section levels smoothly. Inspect audio joins and peak/loudness metrics. [Adobe crossfade guidance](https://helpx.adobe.com/premiere/desktop/add-audio-effects/apply-audio-transitions/audio-crossfade-transitions.html) explains why transition curves matter; this code pipeline applies appropriate envelopes without requiring Premiere.
8. Render a few stills first, inspect composition and alpha, then a short motion check when the transition itself changed. Full render uses one worker and 15 s chunks. Never run media-heavy jobs in parallel on this laptop. Inspect final MP4 frames and QA results, including intentional ending flags.
9. Save final, clean edit and clean voice. Update context with the active version, exact asset sources/prompts, cut changes, grade, validation evidence and remaining limitations. Do not describe a render as complete until it passes checks.

## Approved Reel 05 v2

Source is BT.2020 HLG, not ordinary SDR. V1 omitted explicit tone mapping. V2 merges the concentration/health source segments to preserve an audible breath. New room/rings/park photographs were generated but excluded after the user's clarification; attempted ring PNGs failed the halo review and are excluded too. The active design uses diagrams over the full-frame coach. `review-v2/` contains source metadata, cut audit, grade comparison, reference motion study and generated-asset provenance. `v1/` preserves previous data and the prior project remains available. V2 passed technical QA and the user approved it on Dec 11, 2026. Its three delivery files and approval/hash manifest are in `public/assets/clients/coachtaf/deliverables/reel05/`. Unused generated photos are archived outside public assets in `review-v2/unused-assets/`. Housekeeping must preserve the approved media and timeline.

## Active Reel 05 v3 request

A later request supersedes the v2 housekeeping freeze: slightly lower highlights over the approved Hable base, tighten measured quiet pauses, add restrained bass accents with music and selected readable behind-head words. Preserve v2 while revising. Use a real aligned matte and inspect occlusion; never fake depth with a head-shaped mask. Audit the final frame before/after each headline so captions do not repeat an already represented word. Preserve speech and breaths when trimming pauses.
