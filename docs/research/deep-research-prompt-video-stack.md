# Deep research brief: best-in-class, agent-driven short-form video production stack (Dec 2026)

## Who we are and what we need
We are a small agency. An AI coding agent (Claude Code) produces short-form vertical videos (Instagram Reels / TikTok, 1080x1920, 30–90 s) for clients. Most of the work is **talking-head coaching reels**: we cut the speaker's raw recording, then add captions, big kinetic words, motion-graphics illustrations **behind the speaker** (person matte on top), music, SFX and a brand outro. We also make product ads from screen recordings and photos.

We want **agency-grade, "100%" results**: the motion graphics should look like After Effects work, the mattes should be clean, the audio should sound pro, and the pacing should hold attention. The whole system should be driven by the agent **with low token use**: the agent writes short specs or JSON, and tools, templates and presets do the heavy lifting.

Research the current state of the art (2025–2026), compare options, and recommend a concrete stack and build plan that fits the constraints below.

## Current system (what exists today)
- **Rendering and composition:** Remotion 4.0.x (React → MP4), per-client compositions, and a small in-house SVG motion-graphics kit using `@remotion/paths` (`evolvePath`) and `@remotion/noise`. Final renders are done in 4 chunks plus a separate audio pass, because long single renders crashed (the root cause was the disk filling up).
- **Editing:** a Python EDL builder: word timestamps from ElevenLabs speech-to-text, then silence tightening, then a frame-exact ffmpeg cut.
- **Person matte:** RVM (MobileNetV3, ONNX, CPU), gated by a dilated MediaPipe selfie-multiclass mask, with green-spill removal and a 2 px choke, exported as VP9-alpha WebM.
- **Audio:**
  - ElevenLabs: TTS (v3), Voice Isolator, sound-effect generation;
  - two-pass ffmpeg `loudnorm` to −14 LUFS;
  - music ducking by per-frame volume curves.
- **Other:** Groq (an optional LLM helper) and the Higgsfield API for image and video generation.

## Hard constraints
- **Hardware:** a laptop with an AMD Ryzen 5 7430U (6 cores / 12 threads), 14 GB RAM, **integrated Radeon graphics only, so no CUDA GPU**, and about 190 GB of disk. Linux (Ubuntu 24.04), Node 22, Python 3.12, ffmpeg 6.1.
- Anything that needs an NVIDIA GPU must be either (a) available as a cheap cloud API or serverless GPU with a per-minute price, or (b) clearly flagged as not feasible locally.
- **Licensing:** everything must be usable commercially for client work. Flag AGPL, non-commercial, or "company licence required" terms (for example Remotion's company licence).
- **Budget:** prefer free or open-source tools. Paid APIs are fine when they clearly beat the open-source options. Give approximate costs per 60-second reel.

## Questions to answer

### 1. Composition and rendering engine
1. **Engines.** Compare these for agent-authored motion graphics plus talking-head editing:
   - Remotion;
   - **HyperFrames** (HeyGen, HTML→video for agents);
   - Revideo / Motion Canvas;
   - VEED **OpenEdit**;
   - OpenMontage / OpenCut;
   - plain ffmpeg-based pipelines.

   Compare them on: output quality, determinism, CPU render speed at 1080x1920 at 30 fps, memory stability on long renders, ease for an LLM to author with few tokens, ecosystem, and licence. Which should be our core, and should we use more than one?
2. **Remotion setup.** How do we render fast and stably on a CPU-only machine?
   - concurrency, the `--gl` options, `OffthreadVideo` vs `Video`, transparent WebM vs ProRes 4444 for alpha layers;
   - chunked or distributed rendering;
   - Remotion Lambda or Cloud Run costs.
3. **AE-grade motion design in code.** What are the best libraries and patterns? Consider Lottie or dotLottie (`@remotion/lottie`), Rive, GSAP (in Remotion or HyperFrames), three.js / React-Three-Fiber, Skia (`@remotion/skia`), shaders (GLSL), `@remotion/motion-blur`, `@remotion/transitions`, and SVG path morphing. Include concrete techniques: easing curves, motion blur, depth of field, light leaks, glow, grain, parallax and camera moves. Which give the biggest quality jump for the least code?
4. **Ready-made assets that are commercially safe.** Where can we get them, and under what licence terms?
   - Lottie or motion-graphics packs (LottieFiles, IconScout and others);
   - SFX libraries;
   - LUTs;
   - overlays such as light leaks, film grain and dust.

   Can an agent search and fetch them through an API?

### 2. Transcription and smart editing
5. **Word-level transcription.** Which gives the most accurate word timestamps for English with UK and South-Asian accents? Compare WhisperX, faster-whisper, whisper.cpp, NVIDIA Parakeet / Canary, ElevenLabs Scribe, Deepgram and AssemblyAI, on CPU speed, accuracy, timestamp precision and price.
6. **Automatic rough cut.** What are the best tools or methods for:
   - filler-word and stutter removal;
   - silence and breath trimming (auto-editor and others);
   - detecting retakes and duplicate lines;
   - picking the best take;
   - jump-cut smoothing (morph cuts / frame interpolation)?
7. **Edit decisions.** How should an LLM choose emphasis words, B-roll moments, punch-ins and graphic beats from the transcript? Are there published prompts, schemas or open-source "editor agents" whose design we should copy?

### 3. Person matting, segmentation and depth (CPU reality)
8. **Mattes for talking heads.** What gives the cleanest edges (hair, ears, beard) and the best temporal stability, while excluding nearby objects such as plants and microphones? Candidates:
   - MatAnyone and MatAnyone 2;
   - SAM2 / SAM2-Matte;
   - RVM;
   - BiRefNet;
   - BackgroundMattingV2;
   - MODNet;
   - Robust Video Matting variants;
   - commercial APIs such as Runway, Unscreen, Cutout.pro and Higgsfield.

   For each, give the realistic speed on our CPU or the cloud cost per 60 seconds of 1080p video, and a recommended pipeline (for example, SAM2 mask → MatAnyone matte).
9. **Depth for parallax.** What is the best depth estimation (Depth Anything V2 / V3, Video Depth Anything) for "text behind the head" and 2.5D parallax? Is it feasible on CPU?

### 4. Audio
10. **Voice enhancement.** Which tools make phone or USB-mic speech sound like studio audio? Compare ElevenLabs Voice Isolator, Adobe Podcast Enhance (API?), DeepFilterNet, Resemble Enhance, Auphonic and others, and include the ideal mastering chain (EQ, compression, de-ess, loudness target for Reels).
11. **Music.** Which tools handle beat and downbeat detection for cutting to music (librosa, madmom, Essentia, BeatNet), automatic ducking or sidechain, stem separation (HT-Demucs / Demucs v4), and loudness matching? Where can we get licensed music via API (Epidemic, Artlist, Musicbed)? Also: what are the rules for using commercial tracks in client Reels?
12. **SFX.** What are best practices for sound design on motion graphics (whooshes, risers, impacts, UI ticks), and what are the best generators (ElevenLabs SFX, Stable Audio and others) and their licence terms?

### 5. Image and video enhancement and generation
13. **Enhancement.** Which tools are best for upscaling (Real-ESRGAN, Topaz alternatives), frame interpolation (RIFE / FILM), stabilisation, denoise, skin retouch, and colour grading with LUTs in ffmpeg? Which run acceptably on CPU?
14. **Reframing.** What is the best way to auto-reframe a face to 9:16 with face tracking?
15. **Generated B-roll.** Which image and video models give the best quality, consistency and price for short B-roll (Kling, Veo, Runway, Seedance, Higgsfield and others)? What are the licence terms for commercial client work?

### 6. System design for a low-token agent
16. **Architecture.** How should we structure the repo and tools so the agent spends few tokens per video? Cover:
    - a scene spec or JSON schema;
    - a preset and template library;
    - reusable components;
    - skills (Claude Code skills / HyperFrames-style agent skills);
    - MCP servers;
    - caching of transcripts and mattes;
    - quick still previews before full renders.

    Point to existing open-source agent video systems (OpenMontage, OpenEdit, OpenChatCut, HyperFrames skills) and say what to borrow from each.
17. **Automated QA.** How do we catch problems before the client sees them? Specifically:
    - text over faces (face-box overlap);
    - matte holes;
    - caption timing drift;
    - loudness and true-peak;
    - black or frozen frames;
    - A/V sync;
    - safe zones for the Reels UI.

    Name tools or methods for each check.
18. **What premium means in 2025–2026.** For high-retention talking-head reels, what are the current norms for caption styles, pacing (cuts per second), hook structure, and graphic density? Give references to top creators or agencies whose edits are considered best-in-class.

## Output format we want back
- An **executive recommendation**: the stack we should adopt, in priority order, with versions and install commands.
- **Comparison tables** for each area. Columns: tool | quality | CPU feasibility (with numbers) | cloud cost | licence | agent-friendliness | verdict.
- A **build plan**: about 5–10 concrete steps, ordered by quality gain per hour of work, each with an acceptance test.
- A **"do not use" list** with the reason for each (licence, quality, abandoned project).
- **Sources** with URLs and dates for every non-obvious claim. Prefer official docs, GitHub repos and papers. Mark anything you could not verify.
