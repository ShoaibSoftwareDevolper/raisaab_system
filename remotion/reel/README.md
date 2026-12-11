# Talking-head reel engine (`remotion/reel`)

You write `reel.json`; the engine draws the video. Each reel folder holds only data:
- `project.json`: the asset plan;
- `edl.json`: the cut;
- `reel.json`: what happens when;
- a five-line `Root.tsx`.

Historical validation reproduced seven Reel 02 frames exactly. That result is specific to that earlier version; use the current reel's QA report for current delivery evidence. Read the [editorial standard](../../docs/editing-system/EDITORIAL-STANDARD.md) before authoring.

## Recipe: raw clip to delivered reel (about 8 commands)

```sh
cp -r clients/_template/reel clients/<c>/reelNN                       # then fix names and paths in project.json
tools/videoctl transcribe public/assets/clients/<c>/videos/RAW.MP4 clients/<c>/reelNN/transcript.json
tools/videoctl edl public/assets/clients/<c>/videos/RAW.MP4 clients/<c>/reelNN/transcript.json clients/<c>/reelNN \
   --takes A-B,C-D --video public/assets/clients/<c>/videos/reelNN-edit.mp4        # use the retake hints to pick takes
tools/videoctl voice clients/<c>/reelNN/voice-edit.wav public/assets/clients/<c>/audio/reelNN-voice-master.wav
# Optional: only when graphics go behind the subject, generate a matte from this exact edit.
# tools/videoctl matte public/assets/clients/<c>/videos/reelNN-edit.mp4 public/assets/clients/<c>/videos/reelNN-person.webm
tools/videoctl beats public/assets/clients/<c>/audio/TRACK.mp3 clients/<c>/reelNN/beats.json  # biggest_rises_s → music.trackAt
#   write reel.json (bigwords, captions.key, scenes, music levels, sfx) from the transcript
tools/videoctl stills clients/<c>/reelNN 1.5,9,18,30,44,50,57                  # look before rendering
tools/videoctl render clients/<c>/reelNN --deliver public/assets/clients/<c>/deliverables/reelNN/<Name>-final.mp4
```

Each command prints one JSON line. A full 60-second render takes about 15 minutes on this laptop and includes QA, publishing to :3400, and pruning old versions.

## reel.json fields

**Times** are seconds or word expressions:
- `"the grief"` is the start of a phrase;
- `"because#2"` is the 2nd occurrence;
- `"end:my divorce"` is the end of a phrase;
- an offset can be added, as in `"apart +0.02"`;
- `"$end"` is speech end, and takes offsets too: `"$end +0.5"`.

An unknown phrase stops the render with a clear error.

**Fields:**

| Field | What it sets |
|---|---|
| `brand` | Font family and files in `public/assets/fonts`, `accent` and `text` colours. |
| `camera` | `shots` (punch-in per EDL segment, cycled), `strength`, `push` (slow zoom over the edit), `blurEvery` (stronger blur on every Nth cut). |
| `bigwords[]` | Big words on the chest. Each has `at`, `until`, `y`, `style` and `lines`, given as `[text, "accent"\|"text"\|#hex, size]`. Styles: `stack` (pop), `punch` (GSAP back.out overshoot with blur), `rise` (expo.out from below). |
| `captions` | One word at a time on the chest. `key` words show in the accent colour; `spell` maps US to UK spellings; `off` hides them. Captions hide while a big word shows. |
| `scenes[]` | Motion graphics behind the speaker, using the presets below. Each needs a `glow` colour for the backdrop; `glowAfter: {at, color}` switches it later. |
| `sceneOpacity` | Opacity of the scene layer. |
| `outro` | Brand reveal: `bg`, `width`, and image `layers` with `src` (under `public/`), `x`, `y`, `w`, `h` in a 1709-wide design space, `at` and `dur` (seconds after the fade-in), `from: up \| rise-scale`, and `clipRight`. |
| `audio.voice` | Asset id of the voice. |
| `audio.music` | `asset`; `trackAt` (a second in the track, e.g. from `beats`) lined up with `alignTo` (a word); `levels` as `[at, underVoice, between]`, ducked by word activity; `outroLevel`. |
| `audio.auto` | Automatic SFX: `cutWhoosh` (every Nth cut), `bigwordPop`, `sceneEnter`. |
| `audio.sfx[]` | Extra SFX, each `{asset, at, v}`. |

**Scene presets** (from `remotion/mg/scenes.tsx`), with their time keys:

| Preset | Time keys | What happens |
|---|---|---|
| `rings` | `at`, `break`, `until` | Two linked gold rings. They unlink and open at `break`. |
| `house` | `at`, `break`, `until` | A blueprint house. It dissolves at `break`. |
| `pillars` | `at`, `press`, `until` | Pillars that crack under weight at `press`. |
| `chart` | `at`, `peak`, `numb`, `until` | A glass line chart that climbs to red at `peak` and greys at `numb`. |
| `heart` | `at`, `crack`, `dim`, `heal`, `until` | A line-art heart with an ECG. It cracks, splits, dims, then heals in gold. |

**To add a preset:**
1. Build it with the `remotion/mg` kit.
2. Export it from `scenes.tsx`.
3. Register it in `SCENE_TIMES` and `SCENE_COMP` in `Reel.tsx`.
4. Preview it with `videoctl stills`.

## Rules (the user's taste)
- The speaker's voice stays clean, with no FX.
- Graphics explain the narration: crisp animated diagrams or relevant, inspected transparent objects. Above-head graphics need no matte; actual behind-subject compositing does. No decorative glow, vignette, shakes or flashes.
- The new-reel template starts without automatic SFX, cut blur, dark overlays or invented scenes. Author deliberate camera/graphic/sound cues from the transcript.
- Use one main graphic idea at a time, about one major visual change every 4–8 s for calm coaching content.
- Never put text over the face. Big words and captions stay at y ≈ 1040–1450, inside the Reels safe area.

## Reference inspection and render checks (Dec 9, 2026)

Inspect supplied footage before authoring a timeline. This command is free/local and returns a timestamped contact sheet, duration and dimensions as one JSON line:

```sh
tools/videoctl reference public/assets/clients/<client>/reference.mp4 --out clients/<client>/research/reference-sheet.jpg
# A before/after promo includes marketing UI. Crop to its edited-video panel, using source pixels:
tools/videoctl reference reference.mp4 --crop 55:225:440:250 --out /tmp/reference-detail.jpg
```

The contact sheet samples eight times; inspect additional nearby frames for fast motion. Match the edited content's hierarchy, timing and layer order, not the promo's badges, borders or captions. References inform direction; they do not automatically author scenes.

- All animation must derive from the composition frame. GSAP `parseEase()` is appropriate for pure numeric animation. Never use an autonomous GSAP ticker, CSS animation or timers for video motion. If adding a DOM timeline, pause it and seek to frame/fps, including when rendering frames out of order.
- `brand.bigFont` and `brand.bigWeight` now apply to `ref` headlines and wall words. Text is measured after fonts load and shrinks to its available width. Missing fonts fail the render instead of silently changing typography.
- `wallMode: "behind"` and scene presets require a project asset with id `person`, generated from the same edited video. Missing mattes now fail clearly. `wallMode: "top"` is an explicit above-head alternative; it does not create depth.
- Gallery text position follows the gallery transition continuously. Charts render once in the foreground. Board text is measured against the panel width before its reveal is clipped.
- `stills` uses the composition's actual FPS and rejects out-of-range times.
- Failed final QA stops publishing, delivery replacement and pruning. Review the reported issues and rerender. Use `--keep-old` for comparison renders.

Verification: `npm run typecheck`, `npm test`, `python3 -m unittest discover -s tests -p '*_test.py'`, followed by `videoctl stills` and visual inspection before a full render.

## Current above-head overlays

`overlays` supports `cause-map` (`at`, `until`, `title`, `y`, timed `items`) and `relationships` (`at`, `separateAt`, `rebuildAt`, `until`). The approved example is `clients/coachtaf/reel05/reel.json`. Do not add a matte or speaker card to use these. Older scene/card presets remain available for existing reels.

## Selectable style system

See [the editing-system guide](../../docs/editing-system/README.md) for seven style choices, graphic layers, camera cues, transitions, sound choreography, asset matching and local music placement. The director is integrated into `makeReel`; existing explicit client art direction takes priority. On this laptop run one media step at a time and keep the optional browser suite disabled by default.

## Caption holds and sparse depth layers

Headline-covered words are suppressed for the remainder of their word-caption hold, so a headline such as YOUR WIFE does not disappear into a repeated wife caption. `captions.hold` sets the maximum trailing word hold in seconds (legacy default 0.8; Reel 05 v3 uses 0.32). Wall keywords suppress only their matching spoken token, leaving the rest of the sentence captioned.

For sparse behind-head words, `tools/videoctl matte EDIT.mp4 PERSON.webm --width 720 --ranges 0-8,40-44` creates a frame-aligned transparent video and runs inference only inside selected second ranges. Include warm-up before each visible word and the exit tail afterward. The source must be the exact final cut and grade. Outside ranges the matte is transparent; the complete output still has the source frame count. Inspect hair, colours and sync before rendering. Do not use a sparse matte for other full-length behind-subject graphics.

## Shared framing and sharp wall typography

`camera.framing: {zoom, x, y}` sets a fixed crop beneath authored camera moves. Source, wall text and person matte share this transform, avoiding layer drift. Validate pan within crop coverage. `walls[].maxWidth` fits type to the safe source-space width before camera zoom; `sharp: true` uses a short translation reveal without entrance blur or continual scale drift. Inspect actual hair overlap and letter clipping at all camera extremes. `RENDER_FAST=1` optionally selects x264 fast at the existing CRF and resolution; keep one worker on this laptop.
