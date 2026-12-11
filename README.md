# raisaab_system — Frameflow

**New device? Start with [SETUP.md](SETUP.md)** for clone, Git LFS media download, dependency installation and running the existing edits.

Direct edits in chat; preview and download at http://127.0.0.1:3400. The web app stays a minimal light-theme player. Client briefs, references and approval history live in `clients/<client>/CONTEXT.md`; media lives in `public/assets/clients/<client>/`.

## Editing workflow

Read the [editorial standard](docs/editing-system/EDITORIAL-STANDARD.md) and [style menu](docs/editing-system/README.md). Inspect footage and references, author actual narration-timed graphics, then preview before rendering. References inform motion principles rather than copied scenes. Existing voice, local tools and free assets come first; no other LLM or paid generation runs by default.

For talking-head reels, use `clients/<client>/<reel>/reel.json`, `project.json`, `edl.json` and `Root.tsx`. Shared animation/graphics live in `remotion/reel`, `remotion/mg` and `remotion/director`. Start new work from `clients/_template/reel/`; see the [reel recipe](remotion/reel/README.md).

```sh
tools/videoctl styles
tools/videoctl style-check clients/CLIENT/REEL
tools/videoctl stills clients/CLIENT/REEL 2,12,24
tools/videoctl render clients/CLIENT/REEL --deliver public/assets/clients/CLIENT/deliverables/REEL/NAME-final.mp4
tools/videoctl clean
```

Run one media-heavy job at a time. The chunked renderer uses one worker, masters sound, checks QA and preserves the previous delivery if checks fail. Keep the optional browser suite off on this laptop. Deliver final video, clean edit and clean voice in the client's `deliverables/<reel>/` folder; record user approval and verified file hashes.

Legacy short-form composition rendering and paid voice/SFX tools remain available for explicitly authorized work; they are not the default talking-head workflow. Provider credentials stay server-side and must never enter public files.

## Current deliveries

- [Coach TAF Reel 05](http://127.0.0.1:3400/?video=f6d94c1f-efb0-431c-969e-cdadb8b48d55): latest corner-logo removal; ending logo retained. Exactly three files in `public/assets/clients/coachtaf/deliverables/reel05/`.
- [SA Embroidery bobbin-case reel](http://127.0.0.1:3400/?video=6215d134-3849-4b8c-9398-ba8c6fde7db0): user-approved, English Sarah voice and supplied B-roll. See `clients/saembroidery/CONTEXT.md`.

Run the local app after following SETUP.md to use these preview links.
