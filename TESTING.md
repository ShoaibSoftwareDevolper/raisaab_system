# Verification

## Current agent-driven workflow

- Light preview-only page: playback, download, responsive layout, no forms and no badges passed the browser test.
- Production build, TypeScript, and five security/provider tests passed.
- Agent-authored `video/Root.tsx` rendered a 1920 × 1080 MP4 with audio, lasting 29.013 seconds. Existing narration was reused; Groq was not called.
- ElevenLabs generated a 1.045-second transition sound. The timed sound cue was included in the agent render.
- Fixed asset folders are present under `public/assets/`.
- Automatic Groq storyboarding is disabled in background jobs. It remains available only through the explicit helper command.

## Earlier pipeline checks

Verified on 24 November 2026.

- Production build and TypeScript checks passed.
- Five automated security/provider-contract tests passed.
- Public browser capture recorded Books to Scrape, internal navigation, scrolling, screenshots, and original recordings.
- Live Groq Qwen generated a four-scene storyboard with the configured key. The request fits the account's output-token limit.
- Live ElevenLabs generated voice previews and scene narration with character timings.
- Landscape MP4: 1920 × 1080, audio present, 29.013 seconds, real Groq/ElevenLabs workflow.
- Portrait MP4: 1080 × 1920, audio present, 14 seconds, public website footage with local test narration.
- An additional 36.416-second render verified uploaded reference images, background, logo, ambient backing audio, captions, zoom, and slow motion.
- Corrected loading gaps and visually inspected both final formats.
- Desktop/mobile UI, live voice-preview button, storyboard editing, approval, playback/download ranges, and private-file restrictions passed.
- Cancellation, retry, login-required detection, the manual-login window, continuation, session permissions, and forgetting a session passed with a local fixture. Authentication to a third-party account was not exercised.
- `/settings` and the key-editing API were removed and return 404.
- Neither API key was found in the compiled browser assets.

The long-running smoke test originally closed Chromium before its asynchronous approval request finished. The test now explicitly awaits that response. Final UI and rendering were subsequently verified with the focused `final-ui.ts`, `verify-render.ts`, and `edge-tests.ts` checks.

The configured ElevenLabs key allows speech generation but lacks `voices_read`. Standard voice choices are available; fetching custom account voices requires that permission.

The real AI-generated project remains in Projects. Temporary local test projects were removed from the dashboard; verification images and test MP4s are retained in `test-results/`.
