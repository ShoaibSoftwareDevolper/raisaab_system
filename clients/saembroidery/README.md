# SA Embroidery — bobbin-case reel

33-second vertical editorial reel, 1080×1920/30 fps. Sarah / ElevenLabs v3 voice is already generated and aligned at 0.3 s; do not regenerate it during render.

## Current build

- `Composition.tsx` authors the complete picture and soundtrack; `Root.tsx` registers `AgentVideo`.
- `timeline.json` contains real ElevenLabs word/scene timestamps; `project.json` imports the exact four user-provided clips and audio/assets.
- Product, machine/model, gentle cleaning and scrap-fabric clips are used muted. Each is 5.013 s, 1080×1920/24 fps; the 30 fps composition plays excerpts naturally. No looping or invented hands-on assembly.
- Above-head text is not relevant to this client: this reel uses large Inter headings over upper negative space, ivory/deep-green editorial SVG power/disconnection, conceptual latch/removal and model-specific threading cues. Restrained 0.18 s dissolves join shots.
- Match-part scene uses the same product B-roll, not a comparison between mismatched generated objects. The generated cutout is an illustrative end-card accessory only; it is not a verified Juki SKU.
- The supplied fabric clip contains uneven/chain-like stitches; it is shown only as an inspection example, without a quality/success claim.
- Original `precision-groove.wav` is ducked under speech; four quiet soft-whoosh cues accompany transitions. No subjective audio audition has been claimed.

## Preview / render

Wait for any other media-heavy job to finish. Then run one worker:

```sh
tools/videoctl stills clients/saembroidery 1,3,6,10,13.8,16,20,25,29
env RENDER_FAST=1 RENDER_CONCURRENCY=1 RENDER_THREADS=1 tools/videoctl render clients/saembroidery --keep-old
```

Final export and technical QA passed; ten actual export frames inspected. Preview and byte-range streaming verified. Do not use the legacy `video:render` without `--prepare`: it would narrate the plan again unnecessarily.

## Evidence

`research/clips-contact.jpg` and `clips-inspection.json` record three inspected frames from each user clip. Read `CONTEXT.md` and `research/article-notes.txt` for source/technical scope. Exact mechanical installation varies by model; the reel is an overview and does not repeat the article's unreliable compatibility table or universal rotation/teardown claims. `VIDEO-PROMPTS.md` is retained as the brief that produced the supplied B-roll.

## Delivered

[Watch/download](http://127.0.0.1:3400/?video=6215d134-3849-4b8c-9398-ba8c6fde7db0). Final MP4: `assets/deliverables/bobbin-guide/SA-Embroidery-Bobbin-Guide-final.mp4`. 989 frames, 1080×1920/30 fps, −13.9 LUFS / −3.4 dBTP. See `qa-report.json` and `delivery.json`; User-approved on 2026-12-11 (“sa wali sahi”).
