# Coach TAF: Client Context

Read this first for any Coach TAF work. Update it, and the matching `research/` file, whenever the client sends new direction, approves something or a piece of work is delivered.

## Current delivery — Reel 05 logo-only revision (v6)

User explicitly approved v5 otherwise as perfect and requested removal of ONLY the small upper-right corner logo. Completed: `cornerLogo.show=false`; large ending logo retained. All other reel values match the v5 snapshot. Soundtrack is a bit-identical copy of v5 AAC. Final QA passed; 2466 frames, -14.0 LUFS / -1.3 dBTP. Preview: http://127.0.0.1:3400/?video=f6d94c1f-efb0-431c-969e-cdadb8b48d55. Actual frames at 12, 31.7 and 80.4 s inspected. HTTP preview/range streaming verified. No full realtime viewing/listening claim.

Only final edited MP4 was replaced. Delivery contains exactly three media files; clean muted video and clean voice hashes remain identical to v5. QA/hash manifests live in `reel05/`, outside delivery. Evidence: `reel05/review-v6/`; baseline in `baseline-v5/`. Requested change is complete and ready for review; no separate v6 user approval is assumed. Do not redesign the approved edit.

## Active request — Reel 05 latest revision (v5, supersedes v4)

User says coach still appears off-centre and now explicitly wants large words ABOVE the head, not behind hair. Reframe the coach, retain controlled zooms and existing grade/music, preview and render quickly with one worker. No subject matte needed for these words. User explicitly requests removal of v2/v3/etc folders from the Reel 05 delivery: exactly THREE media files only — final edited reel, clean muted video without graphics/music/voice, and separate clean voice. Keep QA/manifests in the reel's working folder, not delivery. Status: completed and technically verified. Latest preview: http://127.0.0.1:3400/?video=9f32fd61-c23c-4378-8cd6-674d8a6af2cd. Delivery cleanup is complete: exactly three media files; version folders and extra manifests removed from delivery. Manifest/QA now in `reel05/`. Ten actual output frames inspected; no full realtime playback/listening claim. User approved v5 except for the corner-logo removal now queued above. GitHub initial upload continues independently; sync this revision afterward. Earlier delivery descriptions below are historical and do not describe the current three-file folder.

## Active request — Reel 05 v4

User wants the coach centred, deliberate zoom-in/out around cuts, large words slightly lower and sharply masked behind hair (v3 text too high), and music research on Instagram for this coaching format. Keep Hable/soft highlight grade and speech-safe v3 cut; make a small mask/framing preview, then render sequentially. Prior v3 delivery remains preserved. Status: v4 complete and packaged, ready for review. Preview: http://127.0.0.1:3400/?video=5d72099c-d8f1-4d26-8a34-21de4fda780b. Final framing/matte/text move together; words at y750 with max width810 and sharp entrance. Existing Echo Sax End replaces Snowfall from 48.9 s. Clean speech masters unchanged from v3; earlier deliveries preserved.

## Active request — Reel 05 v3 revision

User requested another edit after v2 approval: retain Hable but slightly lower brightness/highlights because the coach looks shiny; keep the reduction subtle. Tighten excessive pauses without clipping speech/breaths, improve cut/transition rhythm, integrate restrained bass accents with the music. Add selected readable large words partly behind the head using a real aligned person matte. Fix duplicate headline/word captions (screenshots: YOUR WIFE then wife.) and audit typography/timing. Re-read guides and references, web research, small previews before one-worker render. No vignette, chess or generic black cards. Prior v2 media and plan are preserved in the reel/delivery `v2/` folders until v3 passes QA. Status: v3 completed and packaged, ready for user review. Current preview: http://127.0.0.1:3400/?video=5953d0b9-ba84-4c1d-ade5-72f8f061e085. Primary delivery media now contain v3; v2 remains preserved.

## Latest completed revision — Reel 05 v3

- V3 is ready for user review; no new approval is assumed. Primary `assets/deliverables/reel05/` files and `v3/` contain the revision, with a hash/QA manifest. Approved v2 is preserved in `v2/`.
- Hable base with mild highlight shoulder; eight measured silent interiors shortened by 2.1667 s, all 188 retained spoken words preserved. Clean 77.2 s / 2316 frames; final 82.2 s / 2466 frames (container 82.3 s).
- Fixed headline/caption repetition; “YOUR OWN WIFE” exits without a repeated “wife”. Three raised keywords use a real aligned sparse matte; final y positions 690/695/690, higher than the first preview to preserve readability. Full-resolution face remains outside the overlay band. Quiet bass accents, music timing and three subtle 0.22-second focus transitions added.
- QA pass: −14 LUFS / −1.3 dBTP. Twelve actual final frames inspected, including logo hold. HTTP preview/stream checks pass. Fourteen JS and ten Python tests, typecheck and style-check pass. No full realtime playback or subjective listening review claimed.
- Exact scripts and evidence: `reel05/review-v3/`, `reel05/qa-report.json`, `reel05/README.md`. Do not rerun the old v2 authoring scripts over this revision.

## Prior approved v2 — retained as history

- **Reel 05, The Coach, v2 is user-approved and packaged for delivery.** User: “good edit… this reel is fine… put it in deliverables.” Do not redesign or re-render it during tool cleanup.
- [Preview](http://127.0.0.1:3400/?video=59dc0ee3-275e-4c3d-aa09-0359d84335b5). Final, clean video and clean voice: `assets/deliverables/reel05/`. `delivery.json` records approval, QA and verified SHA-256 hashes. Ready locally; not sent to the external client.
- Approved direction: full-frame coach, crisp Inter white/brass type, narrated consequence branches, joining/separating circles and rebuilding path, subtle camera, restrained music/SFX. No chess, black checklist cards, full-photo replacements, vignette, face glow or skin smoothing. Relevant transparent objects may be used in future work only when inspected and meaningfully animated.
- User explicitly approved the shown **Hable colour grade**. Source is BT.2020 HLG: convert correctly before natural grading and modest sharpening. Original voice stays authentic. Final cut is 79.37 seconds / 2381 frames; with ending 84.37 seconds / 2531 frames. Preserve the concentration/health breath.
- All three media files passed the recorded delivery checks. Final: 1080×1920/30 fps, −14 LUFS / −1.3 dBTP. Twelve actual export frames inspected; user subsequently approved the edit. Detailed limits and colour tags: `reel05/qa-report.json`; no full realtime playback/listening review by the agent claimed.
- Rejected generated photographs are archived in `reel05/review-v2/unused-assets/`; ring cutouts were rejected for halos. No raster object overlays are used in approved v2. Older chess/heart/compass usage belongs only to v1 and must not return by accident.
- One media-heavy job at a time. New-reel template starts without automatic SFX, cut blur or dark overlays. Style resets preserve explicit automatic-sound choices. Preview and inspect before a full chunked render.
- Read `reel05/README.md`, `docs/editing-system/EDITORIAL-STANDARD.md` (repo root), and `research/09-assets.md`. Previous reel changes and completed checkpoints are archived in [14-edit-history.md](research/14-edit-history.md); consult only when relevant.

## Snapshot
- **Client:** Tafazal Mohammed ("Coach Taf"). He is an author, mentor, coach and speaker, a Gottman Seven Principles Leader, and co-founder of Tea For Two with his wife Victoria Matesky.
- **Book:** *Diary of a Divorced Muslim Man* (published Nov 2026). There is also a Companion Journal (£6.99).
- **Positioning:** "I coach successful Muslim men through marriage difficulties, divorce and life beyond it."
- **Philosophy:** "Building authority through visibility. Build influence at scale. Deliver coaching selectively."
- **Paying client:** the successful Muslim man (executive, founder, professional) facing marriage strain, divorce or life after it. Speak *to* him, not only *about* him.
- **Brand standard (manual):** #59594B, Montserrat or Poppins, authentic photos, British spelling, no gimmicks.
- **Communication:** project comments on the card. Use a warm, formal tone with "InshaAllah" and "JazakAllah khair".

## CURRENT AGREEMENT: one-month trial (agreed Dec 5–6, 2026, project comments)
- **Scope Taf proposed and we accepted:**
  1. **Original reels:** 4 a month. He sends raw videos; we edit each one to the same standard as Reel 01.
  2. **Reels from existing recordings:** up to 4 a month, from his Islam Channel interviews, podcasts, book events and speaking. He chooses the moments for the first batch (he also has Minvo for clip selection).
- **Per original reel we deliver 3 files:**
  1. the final edited video;
  2. a clean edited version with no subtitles, graphics or music;
  3. the separate clean voice audio.
- **Taf manages himself:** scripts, hooks, thumbnails, captions and CTAs.
- **Price:** $10 per reel, minimum 4 and up to 8 a month ($40–80). This is a one-month trial; we review at the end of the month.
- **Taf, Dec 6:** "I've got my next three video clips shot and I'd like you to edit them". He offered a Google Drive link. The clips are now in `assets/videos/coach_new1.MP4`, `coach_new2.MP4` and `coach_mew_3.MP4`.
- **Effect on the strategy review:** the big proposal (v1/v2 PDFs, $320/$580 options) is **on hold, not sent**. The current work is editing.

### Style references the user supplied (Dec 7)
- `assets/videos/examples/example_video_3.mp4` is **the target style for Reel 02**:
  - kinetic text, with serif small words and bold gold uppercase keywords around the speaker;
  - text and a white zig-zag pattern behind the head;
  - b-roll cards with pill labels on a textured background;
  - folder/phone UI animations with a cursor, and light-leak flashes;
  - an Instagram end card.
- `example_video1.mp4` and `example_video_2.mp4` are further style references.
- `examplesounds.mp4` is a promo for a paid SFX pack (button clicks, combo, sparkle, deep whoosh, typing). Use it only as a **reference for the types of sound**; do not rip the sounds. We make our own.
- **Music for Reel 02:** `assets/audio/three-sticks-no-time-for-caution.aac` ("Three Sticks – No Time for Caution", Interstellar). It will be changed later if it doesn't fit.

## Research library (`research/`), organised by category
| File | What's inside |
|---|---|
| [00-sources.md](research/00-sources.md) | Source tags, confidence key, saved copies |
| [01-profile.md](research/01-profile.md) | Identity, life story, career, credentials, personality |
| [02-brand.md](research/02-brand.md) | Positioning lines, principles, soundbites, vocabulary, faith refs, visual identity |
| [03-offers.md](research/03-offers.md) | Every offer and price, funnel, divorce mentorship scope, Tea For Two |
| [04-audience.md](research/04-audience.md) | Public vs paying audience, pain points in his words, speak-to-him table |
| [05-proof-and-media.md](research/05-proof-and-media.md) | Endorsements, testimonials, podcasts, TV, follower numbers, insights |
| [06-channels.md](research/06-channels.md) | Each platform, current content style, book timeline |
| [07-book.md](research/07-book.md) | Book facts, blurb, 5 parts and 14 entries, excerpts, entry→pillar map, journal |
| [08-strategy.md](research/08-strategy.md) | Master Manual V2.1 summary: pillars, six stages, hooks, standards, rules |
| [09-assets.md](research/09-assets.md) | Every photo, logo, video and document we hold, plus what to request |
| [10-gaps-and-questions.md](research/10-gaps-and-questions.md) | Conflicts in public info, opportunities, questions for Taf |
| [11-ai-research.md](research/11-ai-research.md) | Questions for GPT, Gemini and Grok, their answers, and the synthesis mapped to Taf's 8 questions |
| [12-decisions-v1.md](research/12-decisions-v1.md) | Our decisions for the strategy review (D1–D19), answer map for Taf's 8 questions, 90-day roadmap, manual edits, PDF plan |
| [14-edit-history.md](research/14-edit-history.md) | Archived reel revisions, prior deliveries and superseded implementation checkpoints |
| [13-manual-v2.0-vs-v2.1.md](research/13-manual-v2.0-vs-v2.1.md) | What Taf changed from the deleted V2.0 to V2.1 (six stages, three hooks, 24/month research, pilot reels, team ownership) |
| [strategy-review/](strategy-review/) | `build.py` + `style.css` (run `python3 clients/coachtaf/strategy-review/build.py` to rebuild), `report.html`, `higgsfield-brief.md` (optional). PDF: `assets/docs/Coach-Taf-Strategy-Review-v1.pdf` |
| `website/`, `web/` | Raw saved text of every page used |

---

## Reel 01: We Tell Boys Not to Cry

**Status:** delivered, with music and without music (v2, including the crying-boy scene). Client reply: "MashaAllah brilliant! This has taken my videos to a whole new level." He also said the music is perfect.

**Renders:**
- With music: http://127.0.0.1:3400/?video=494dad8f-456f-40da-83fa-1ef930f6fa56
- Without music: http://127.0.0.1:3400/?video=fa4cc08e-ce80-44ab-992d-4de0c736f2d9

**What we built:**
- best takes and frame-exact cuts;
- cleaned voice;
- word captions;
- smooth zooms;
- low-opacity illustrations behind him with parallax;
- WhatsApp "What's wrong? / Nothing." chat;
- HD logo top-right;
- logo reveal at the end;
- music "Luminary" (Joel Sunny);
- SFX.

**Character rules he gave:**
- the same man in a navy sweater every time;
- the wife wears a hijab;
- half-body figures, low opacity like a shade;
- no kids except the crying boy (~8) for "we tell boys not to cry".

**Differences from the manual (raise before Reel 02):**
- We used Inter and gold; the manual says Montserrat or Poppins with #59594B.
- We used AI illustrations; the manual prefers authentic photos. Its Reel 01 plan uses an approved photo of Taf aged nine at 9–20s.
- Subtitle spelling has not been checked for British spelling.

### Reel 01 thumbnail brief (from the client, Dec 2026)
- **Headline:** `NOBODY TAUGHT / YOU HOW / TO FEEL.`, with "TO FEEL" emphasised by type or a subtle colour.
- **Image:** a real screenshot from the video. Taf looks into the camera, serious and reflective, face well lit, mouth closed, with room for text that does not cover the face.
- **Design:** 1080×1920, **Montserrat Bold**, #59594B, white or warm ivory text, subtle dark gradient if needed, centre crop-safe. Premium, understated, masculine, editorial. **No book cover** and no extra graphics.
- **Alignment:**
  - thumbnail: "NOBODY TAUGHT YOU HOW TO FEEL."
  - first-frame text: "WE TELL BOYS NOT TO CRY."
  - spoken hook: "We tell boys not to cry. Then we complain that men don't communicate."
- **Deliverables:**
  - **Version A:** full-screen screenshot with bold type and gradient.
  - **Version B:** tighter portrait crop with an understated editorial treatment.
  - Check both for mobile readability and grid crop.

---

## Earlier client requests — status not reverified in this edit
1. **Thumbnail for Reel 01.** Both versions A and B, per the brief above. Status: promised, not started.
2. **Strategy review.** He asked for candid feedback on the manual and offered to pay for it. His 8 questions:
   1. Our understanding of the new direction.
   2. Strongest aspects.
   3. What is missing or could improve.
   4. Creative approaches they haven't considered.
   5. Practical challenges.
   6. Info, resources or assets we need from him.
   7. How to make production more efficient without losing quality.
   8. What we would personally contribute to build his authority.

   Status: we told him the team is working on it and will update once it is finalised.
3. **Add "Speak to Him, Not Merely About Him" to manual Section 5.** Status: pending.
4. **Next reels (02–05)** from the manual scripts, after the strategy is finalised.

## Latest maintenance

Dec 11: user approved Reel 05 v2 and requested tool cleanup. Removed 48 regenerable render folders; archived unused generated photos and superseded working files; aligned agent/animation/reel guides and new-reel defaults. Approved media and edit data remain byte-identical. Delivery manifest records final approval and file hashes.

Maintenance validation: ten JavaScript tests, TypeScript and Reel 05 style-check passed. No full render or browser suite was needed; approved media and timeline fingerprints remain unchanged.


V4 delivery checks: 2466 frames, 1080×1920/30 fps, -14.0 LUFS / -1.3 dBTP, QA passed. Twelve actual output frames inspected; local preview and streaming verified. Fifteen JS tests, typecheck and style validation passed. See `reel05/review-v4/` for reference/music limitations, mask preview and final evidence. Not yet user-approved or sent externally.
