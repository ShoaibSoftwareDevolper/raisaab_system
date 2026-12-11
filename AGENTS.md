<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## User's video workflow

- The user gives the creative prompt in this chat. The agent directs and writes the video in Remotion code.
- **The agent in this chat directs the edit.** Do not call Groq, Gemini or any other LLM API. Leave `video:assist` unused unless the user asks for it by name.
- **Free and local first.** Use local and free tools by default: `tools/videoctl`, ffmpeg, faster-whisper, librosa, the RVM/mediapipe matte, `remotion/mg` and GSAP (free for client work). Paid APIs (ElevenLabs, Higgsfield) are used only when the user asks, or for assets a plan already uses.
- Keep the web application a minimal, light-theme video preview with playback and download. Do not restore the prompt form, API-key settings, badges, sample cards, or promotional text.
- Work is organised per client. Each client has `clients/<client>/` (`Composition.tsx`, `Root.tsx`, `project.json`, `README.md` and `CONTEXT.md`: client brief, brand rules, strategy, delivered work, open requests and log; read `CONTEXT.md` before any work for that client and update it when the client gives new direction or work is delivered) and its files in `public/assets/clients/<client>/` (videos, audio, images, logos), linked as `clients/<client>/assets`. Start a new client by copying `clients/_template/`. Shared fonts and generic SFX stay in `public/assets/fonts` and `public/assets/audio`.
- User-provided files for a client go in `public/assets/clients/<client>/`. Inspect relevant files before using them. Chat attachments should be copied there when available.
- Author visuals, animation, transitions, and effects in `clients/<client>/Composition.tsx`. `Root.tsx` next to it registers the composition. Edit `clients/<client>/project.json` for the real scene timeline, narration, asset references (relative to `public/assets/`, e.g. `clients/<client>/videos/x.mp4`), and timed sound cues. Do not invent a brief or fill it with dummy scenes.
- **Pipeline CLI: `tools/videoctl <cmd>`.** Every command prints one compact JSON line; read that line, not logs. Commands:
  - `doctor`;
  - `transcribe IN OUT.json`: free local word timestamps, ElevenLabs-compatible format;
  - `matte EDIT.mp4 OUT.webm`: person matte;
  - `voice IN OUT.wav [--denoise]`: speech mastering chain;
  - `beats MUSIC OUT.json`: tempo, beats, and the biggest musical rises, for placing reveals;
  - `stills REEL_DIR t1,t2`: contact sheet; always preview before a full render;
  - `render REEL_DIR [--deliver PATH]`: prepare, render in 15 s chunks, stitch, master to −14 LUFS / −1.5 dBTP, QA, publish to :3400, and prune superseded renders;
  - `qa FILE`;
  - `clean`.

  `render` replaces long single renders. A single render bundle copies all of `public/` into /tmp and fills the disk. Code: `tools/videoctl.py`, `tools/render_range.ts`, `tools/matte.py`. Models are in `tools/models/`; the venv is `tools/.venv`.
- **Talking-head reels are data-driven.** Author `clients/<c>/<reel>/reel.json`; keep its actual asset/narration plan in `project.json`, source cuts in `edl.json` and notes in sync. The engine is `remotion/reel`; reusable graphics live in `remotion/mg`. Start from `clients/_template/reel/`: inspect/reference → transcribe → cut/colour → voice → optional matte (only for subject occlusion) → music → reel.json → stills → render → delivery. Add new looks as shared presets, never one-off reel components.
- `npm run video:render -- clients/<client>/project.json` is the legacy single-pass render. Use it only for short pieces. `--capture` records a website for subsequent scene authoring; use its actual capture IDs. `--prepare` validates/imports a plan without paid generation or rendering.
- `npm run video:sound -- "description" filename.mp3 seconds` creates an ElevenLabs effect in `public/assets/audio/` (add `--client <client>` to save it in that client's audio folder). Use these actual files as timed `sounds` in the plan. Existing matching narration is reused to avoid unnecessary API charges.
- `npm run video:assist -- PROJECT_ID` obtains optional Groq suggestions only. It never writes the storyboard or starts a render.
- Read provider keys through `lib/store.ts`. They are already configured server-side. Never print them or copy them into `public/` or client code.
- Rendered output appears automatically at http://127.0.0.1:3400. Verify the output before claiming completion.

## User's ad style (default for every new video)

- Font: Inter only, bold (800–900). No serif or mixed display fonts.
- Big headlines with depth parallax: a giant word sits behind the model cutout's head, smaller text in front, each layer moving at its own speed.
- Premium slow-motion animation: blur-to-focus line reveals, soft dissolves, focus pull at shot start. Never place text over faces.
- No extra text: no badges, numbering, em dashes, small caption lines, "concept/portfolio" labels, or price unless asked.
- Full-bleed backgrounds appropriate to the footage; no vignette or letterbox bars. Keep the coach full-frame for the current approved coaching style.
- Play real screen recordings inside the supplied laptop/phone photos (`scripts/mockup-overlays.py`), pre-scaled so they stay sharp.
- Talking-head reels keep the original cleaned voice. Select music for the narration and duck it under speech; use restrained, timed SFX. For separately requested narrated ads, the established paid voice preference is Sarah / ElevenLabs v3, only when authorized. No automatic booms or pops by default.

## Lemo-Opuscar style library (installed Dec 8, 2026)

- **What it is.** A clone of github.com/lemomo-ai/lemo-opuscar lives at `/home/gtechsources/Desktop/lemo-opuscar`, outside this repo. It has 99 film styles in 15 categories. Each style has a `styles/<slug>/STYLE.md` and a demo made entirely in code. It also has guides (`DIRECTOR.md`, `TECHNIQUE.md`) and a renderer: HTML pages with `window.render(t)`, drawn frame by frame by headless Chromium (`core/render/still.mjs`, `video.mjs`; use `--size 1080x1920` for Reels).
- **Install state.** The core tier is installed (npm packages, chromium-headless-shell, `.venv`). The voice and music tiers are not; add them with `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps voice music` when needed. It needs ffmpeg 7+. A static ffmpeg 7.0.2 is in `lemo-opuscar/.ffmpeg/`; prefix `PATH=/home/gtechsources/Desktop/lemo-opuscar/.ffmpeg:$PATH` for its tools only. The system ffmpeg 6.1 stays in place for this repo.
- **Licence.**
  - Code is MIT.
  - The `.md` docs and style prompts are CC BY-NC 4.0, with an extra permission: we may read, follow and adapt them to make our own and client films, and the films are ours, commercial use included. We may not resell or redistribute the docs, or build them into a product; that needs their commercial licence.
  - Third-party samples and footage keep their own terms (see each demo's CREDITS).
- **How we use it.**
  - Read a style's STYLE.md for its look, motion and sound grammar, and borrow techniques into `remotion/mg` or our compositions.
  - Or render a style piece as a layer with its renderer at 1080x1920.
  - A full film in their workflow costs 30–60 minutes and a lot of tokens, so use it for picked styles, not by default.

## Selectable editing system and laptop limits (Dec 11, 2026)

- Use `docs/editing-system/README.md` and `tools/videoctl styles` to offer seven editing styles. The user selects in chat. Save the choice as `reel.json.editStyle`; author real transcript-timed scenes, not dummy content. Keep the web app a minimal preview/download page.
- Reusable PNG assets are in `public/assets_for videos/`; references are in `public/refrence_videos/`. Inspect them, then use `library-index` and `asset-find` for relevant concepts. Do not force unrelated assets into a story.
- For music, tag the track's role/mood/known vocals, use `audio-map` and `music-plan`/`music-pick`, and audition against narration. The agent decides emotional relevance; numerical rhythm analysis only suggests timing. No external LLM APIs or paid generation by default.
- This laptop has crashed during a browser test. Work step by step with one heavy process at a time. Use the low-resource CLI defaults and fast static/unit checks first. Browser suites stay off by default. Do not launch concurrent renders, browser checks or audio analysis. Do not repeat a failed heavy test unchanged. When the user asks for a faster render and RAM is free, opt in for that one render with `RENDER_CONCURRENCY=4 RENDER_THREADS=4 VIDEOCTL_CPU_THREADS=4 tools/videoctl render ...` (the output is identical; measured about 2.4× faster on Reel 05: 4.9 vs 2 fps). It is still one render job, never parallel jobs.
- `style` is dry-run unless `--write`; `--use-defaults` replaces look overrides while preserving scene copy, timings, assets and authored camera cues. Writes create backups. Run `style-check` before an authorized render.

## Reference learning and asset direction (Dec 11, 2026)

- Learn reusable principles from supplied references: pacing, hierarchy, motion curves, transitions, camera, compositing and sound placement. Record useful observations in repository/client context. Do not copy their exact scenes, words, branded UI, sales framing or unrelated objects.
- Adapt graphics to the current narration and client. Every asset must serve the story. Prefer realistic, well-cut PNGs, authentic photographs and deliberate code/SVG motion; avoid generic AI-looking decoration.
- Relevant existing assets, appropriately sourced web assets and newly generated assets may be used when the task calls for them. Inspect them, record provenance and keep client files in the client's asset directory. Never fabricate claims or present generated imagery as a real personal memory.

## Editorial quality standard (Dec 11 revision)

- User wants professional editing quality: speech-safe cuts, natural skin colour, correct source colour management, controlled sharpening, smooth deliberate motion and restrained sound design. Never promise to recover detail absent from the source.
- **No vignette, dark corner mask, facial glow or artificial skin smoothing.** This overrides older default vignette directions for this workflow. Inspect HDR/HLG/PQ metadata and convert properly for Rec.709 delivery before grading; do not grade unconverted HDR as if it were SDR.
- Reel 05 v2 is approved. Its prior pathway/checklist cards and bandage-heart style were rejected as artificial. Use narration-specific editorial motion and realistic assets with coherent light/materials. A library asset is optional; generate a suitable original asset if existing ones do not fit. Avoid random floating symbols and generic dashboard cards.
- Reinspect supplied references, including entrance/settle/exit sequences. Record principles, timings, source observations, exact asset prompts and final choices so another agent can continue from files.
- Follow `docs/editing-system/EDITORIAL-STANDARD.md`. Keep source, old delivered output and prior revision data available; test small grade/transition previews before the full single-worker render.

- **Approved Coach TAF direction:** Full-frame coach, Hable colour treatment for the inspected HLG source, animated explanatory diagrams and relevant animated PNG objects only when visually suitable. No chess, simple black text boxes/checklist cards, full-photo replacements or vignette. Read `clients/coachtaf/CONTEXT.md` for the current approved reel and rejected-asset history. Do not re-render an approved reel during housekeeping.
- Keep active instructions concise and consistent. Move superseded revision notes/assets out of the active authoring path, preserve originals and prior deliveries, and remove regenerable render caches with `tools/videoctl clean` when idle. Approved delivery folders contain final, clean video, clean voice and a file manifest.
