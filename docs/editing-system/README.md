# Selectable editing system

Choose a style in chat by number or name, then describe the mood and reference. The agent authors a real timeline from the transcript. The selected style supplies consistent visual, motion, camera and sound defaults. It does not invent a storyboard or automatically understand the story.

Current approved coaching baseline: full-frame speaker, crisp Inter typography, narration-led diagrams, relevant animated objects, subtle camera, no vignette and restrained authored sound. Read [the editorial standard](EDITORIAL-STANDARD.md) first; the chosen brief overrides generic style options.

## Style menu

| # | Style ID | Look | Best use |
|---|---|---|---|
| 1 | `cinematic-depth` | Depth typography, dark panels, focus pulls and slow camera pushes | Premium ads and emotional stories |
| 2 | `clean-explainer` | Full-frame speaker, clear diagrams and purposeful object animation | Coaching, education and services |
| 3 | `kinetic-editorial` | Large keywords, staggered lines and controlled punch-ins | Hooks, opinion and business reels |
| 4 | `chalk-story` | Sequential arrows, diagrams and clocks on a dark board | Explaining processes and ideas |
| 5 | `object-pop` | Transparent objects, gentle floating, tilt and parallax | Creative ads, fashion and playful concepts |
| 6 | `photo-documentary` | Photo cutaways, slow drift, restrained text and dissolves | Interviews and reflective stories |
| 7 | `minimal-authority` | Sparse typography, subtle camera and sparse sound effects | Serious coaching and sensitive topics |

Example choice: **“Style 2, warm mood, slow transitions, quiet instrumental.”** Or **“Style 5, energetic; dice only on the risk sentence.”** Existing client branding remains respected; new templates use Inter. Behind-head type requires a person matte from the same edit. The 3D-looking PNG assets are flat cutouts: perspective gives 2.5D motion, not rigged 3D animation.

## Work in small steps on this laptop

- One media-heavy job at a time. `videoctl` uses a non-blocking lock; a second job reports busy rather than adding load.
- Rendering defaults to one worker and one video decoder thread, with 128 MiB video and media caches each. Encoding runs separately and uses one thread.
- Audio numerical libraries, transcription and matte inference default to one thread. ffmpeg filters/encoding are also capped. CLI tasks run at reduced process priority.
- These settings reduce load; processing takes longer. They do not guarantee a system-wide memory or CPU ceiling for every third-party library.
- Start with static/unit checks, then one small preview when a video is requested. Do not run audio analysis, browser tests and rendering together.
- The optional browser integration test is disabled by default. Coach TAF Reel 05 v2 was rendered, technically checked and approved by the user; its exact settings remain in its reel folder.

## Each tool has a defined job

| Tool | Responsibility |
|---|---|
| Agent in chat | Understand the narrative and reference, select relevant assets, author timing and judge mood |
| `videoctl reference` | Timestamped reference inspection; optional crop for before/after promos |
| `styles`, `style`, `style-check` | List/select grammar, preview changes, validate layout and sound cues |
| Remotion + `remotion/director` | Graphics, typography, camera cues, transitions and audio envelopes evaluated from frame time |
| GSAP numeric easing | Smooth motion curves without an independent browser animation clock |
| `videoctl matte` | Real subject occlusion; missing required mattes produce a clear error |
| `library-index`, `asset-find` | Inspect files and match reviewed concept tags in the right client scope |
| `audio-map`, `music-plan`, `music-pick` | Beat/energy analysis, candidate offsets and alignment to an authored reveal |
| ffmpeg / voice / QA | Edit media, clean/master audio and check technical delivery quality |

## Authoring workflow

1. Read client context; inspect references and the actual narration. Identify the hook, shifts of idea and payoff.
2. Choose the style. Author only meaningful visual moments, normally one main graphic idea at a time.
3. Write real content into `reel.json`: existing captions, big words, gallery, board and scene presets, plus the new camera/graphic/transition controls when useful.
4. Match and visually inspect assets. No match means no decoration; never force an unrelated object into the story.
5. Tag music role, mood and known vocals. Analyze rhythm, shortlist offsets, then audition against the voice. Emotional fit is the agent's editorial decision, not something inferred from BPM alone.
6. Validate, inspect boundary frames and perform a small preview before an authorized full render. The existing chunked render/master/QA pipeline remains in use.

## CLI

Each command returns one compact JSON result. Run commands sequentially.

```sh
tools/videoctl styles
tools/videoctl styles clean-explainer
# Dry-run: no file writes or rendering.
tools/videoctl style clients/CLIENT/REEL clean-explainer
# Apply a chosen style; preserves copy, timings, assets and authored camera moves.
tools/videoctl style clients/CLIENT/REEL clean-explainer --use-defaults --write
tools/videoctl style-check clients/CLIENT/REEL

tools/videoctl reference 'public/refrence_videos/REFERENCE.mp4' --out /tmp/reference.jpg
tools/videoctl library-index --out data/media/library.json
tools/videoctl asset-find data/media/library.json 'risk decision' --style object-pop
# Include only this client's audio alongside shared assets.
tools/videoctl library-index --client CLIENT --out data/media/CLIENT-library.json
tools/videoctl media-tag data/media/CLIENT-library.json ASSET_ID --role music --moods warm,reflective --vocals none
tools/videoctl audio-map MUSIC_FILE data/media/analysis/TRACK.json
tools/videoctl music-pick data/media/CLIENT-library.json data/media/analysis --client CLIENT --style photo-documentary --duration 60 --reveal 22
tools/videoctl music-plan data/media/analysis/TRACK.json --style photo-documentary --duration 60 --reveal 22 --moods warm --vocals none
```

`--use-defaults` replaces per-scene headline styles, panel tones and basic motion/camera defaults. Without it, explicit existing settings win. An explicit automatic-sound enable/disable choice survives either mode; authored manual cues remain intact. Every style write creates a timestamped backup. The main preview website remains unchanged; selection happens in chat.

`music-pick` considers only audio tagged `role: music` in the selected scope, with analysis matching the current file hash. Voice and SFX are excluded. It reports music requiring analysis. Add the selected real file to `project.json` as asset id `music`, then copy the proposed `reelMusic` settings into the reel. It never silently changes a client's song.

The shared library currently includes 14 inspected PNG cutouts, 5 supplied references and 6 generic sound effects. Originals remain in `public/assets_for videos/`, `public/refrence_videos/` and `public/assets/audio/`. Reviewed tags are in `remotion/director/assets.json`; generated indexes and audio maps are under `data/media/`. Client audio is indexed only with `--client`.

## Data controls

API example only, not a client storyboard:

```json
{
  "editStyle": {"id": "object-pop", "intensity": "balanced"},
  "camera": {"moves": [{"at": "risk", "until": "end:decision", "zoom": 1.12, "ramp": 0.8}]},
  "graphics": [{
    "id": "risk-dice", "kind": "object",
    "src": "assets_for videos/Glossy Blue Glass Dice.png",
    "at": "risk", "until": "end:decision",
    "x": 660, "y": 1160, "w": 300, "h": 300,
    "entrance": "rise", "tilt": 14, "float": 6
  }],
  "transitions": [{"at": "next point", "kind": "focus", "duration": 0.5}],
  "audio": {"voice": "voice", "design": {"enabled": true, "cooldown": 0.9, "volume": 0.12}}
}
```

- `graphics.kind`: object, card, text, line, counter. Supports fade/rise/slide/scale entrances, drift, tilt and floating. Text and values must come from the brief.
- `camera.moves`: eased push-in, hold and pull-back to the base crop; optional pan constrained to available crop coverage. Cues cannot overlap.
- `transitions.kind`: focus pull, colour dip, travelling wipe or dissolve. The dissolve blends an outgoing last-frame hold into incoming footage; it is not an overlap of two independently moving raw clips. Place it at a real cut.
- `motion.galleryIn/galleryOut/ease`: controls speaker pushback timing.
- `audio.design`: sparse shared cues on graphic/gallery/transition starts. Manual and existing automatic cues take priority. Explicit `audio.sfx` may use `@bass`, `@soft`, `@click`, `@cut`.
- `audio.music.levelRamp`: smooth changes between section levels; word-based voice ducking remains active.
- The default face exclusion area is conservative layout validation, not face detection. Only use `allowFaceOverlap` after inspecting the frame, such as for a full-screen cutaway.

## Research and limits

The WhatsApp references are often before/after advertisements. Use their edited panel's motion grammar, not the surrounding badges and sales text. The Dec 11 reference also uses multi-panel footage and UI demonstrations; these require authored content rather than arbitrary effects.

Official sources used:

- [Remotion frame-based animation](https://www.remotion.dev/docs/animating-properties) and [transition timing](https://www.remotion.dev/docs/transitions/transitionseries).
- [GSAP numeric easing](https://gsap.com/docs/v3/GSAP/gsap.parseEase()/) and [timeline seeking](https://gsap.com/docs/v3/GSAP/Timeline/seek()/).
- [librosa beat tracking](https://librosa.org/doc/0.11.0/generated/librosa.beat.beat_track.html) and [energy features](https://librosa.org/doc/0.11.0/feature.html).
- [Remotion audio volume](https://www.remotion.dev/docs/audio/volume).

The installed Remotion remains 4.0.484. Newer documentation includes unavailable APIs; no mismatched transition package was installed. Local analysis provides energy rises, quiet sections and beat estimates, including half/double-time ranking hints. Every eighth beat is only a phrase candidate, not a verified downbeat. Mood, lyrics and narrative fit still require audition and editorial judgement.

## Validation status

The style/compiler/motion tests, music/asset tests, QA protection tests and TypeScript checks passed during implementation. A real instrumental track was analyzed and offset planning was exercised. The browser integration test did not complete successfully before the laptop crash; do not describe that suite as passed. Separately, the user approved Coach TAF Reel 05 v2 after delivery. Its twelve exported-frame samples and technical QA are recorded in `clients/coachtaf/reel05/qa-report.json`; that approval does not validate every library preset.

Historical recovery check: 9 JavaScript and 6 Python tests passed after the crash. Later Reel 05 validation included 10 Python tests, typecheck, style-check and final-media QA. Consult the reel report for delivery-specific evidence.

Lightweight checks, one at a time:

```sh
python3 -m unittest discover -s tests -p '*_test.py'
npm test
```

Run typecheck separately when resources permit. `tests/director-browser.mjs` requires an explicit `--allow-browser` flag and is not part of the default checks. Its image comparison uses hashes rather than formatting large binary differences.

### Sequential source cuts (Dec 11)

Single-threading alone does not bound a multi-branch FFmpeg trim/concat graph's memory. On the 97-second Coach TAF source, that graph reached roughly 7.5 GB RSS. `videoctl edl` now seeks/grades one segment at a time (observed roughly 0.5 GB), stores PCM audio in temporary MOVs, then stream-copies the joined picture. Its temporary folder is removed when the job finishes or raises an error. It validates each segment and final frame count before replacing output. `edit-progress.json` records the current segment. A tiny integration test checks source-frame alignment and audio continuity across a cut. Reference: [FFmpeg concat demuxer](https://ffmpeg.org/ffmpeg-all.html#concat-1).

Narration-led overlays: `cause-map` draws consequences; `relationships` animates repair, separation and rebuilding over the coach. Both use authored, word-timed cues without invented data. Approved example: `clients/coachtaf/reel05/reel.json`. The older `pathway` card preset remains for historical reel compatibility; it is not part of the current coaching style.

`gallery.crop` can tighten the source within its moving panel (`zoom`, `x`, `y`); its transform follows the same smooth gallery clock. Keep crop translation within the zoomed frame coverage. `captions.weight` can set the ordinary caption weight (for example, 800 for Inter bold).

A render writes `REEL/render-progress.json` with picture/audio/master/QA/done stages. Read it to report progress; do not start another heavy process just to inspect a running render.

### Approval and cleanup check, Dec 11

Coach TAF Reel 05 v2 is user-approved and packaged locally. Ten JavaScript tests, typecheck and reel style validation passed after housekeeping. The approved reel data and all three delivery media files are SHA-256 identical to the pre-cleanup copies. Forty-eight regenerable render folders were removed. New templates disable automatic sound, cut blur and dark overlays; `style --use-defaults` retains an explicit automatic-sound choice. Historical presets remain available for older reels.
