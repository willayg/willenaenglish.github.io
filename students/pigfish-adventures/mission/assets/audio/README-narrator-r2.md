# Pigfish narrator audio — shared Free Talking R2 Worker

Voice: Pigfish Adventures – Narrator (`fDnWqYNe2jfdZtQoHsEb`).
Model: `eleven_v3`, stability 0.5, matching the established Free Talking ElevenLabs path.

## Existing infrastructure

Reuse `cloudflare-workers/get-audio-urls` and its existing `AUDIO_BUCKET` binding to `tts-audio`. No new bucket, R2 API keys, or Pages R2 binding required. Pigfish gets a separate route (`/pigfish-narrator`) on the same Worker; Free Talking's existing endpoint and storage keys remain unchanged.

The Worker uses the existing ElevenLabs environment key if present or the same configured Netlify synthesis proxy used by Free Talking. The narrator voice is fixed in the allowlist. GET/HEAD only serve known authored lines; POST warm requires an authenticated teacher/admin. No arbitrary student text can enter this asset library.

## Build and rollout

1. Inspect the reviewed 105 lines in `cloudflare-workers/get-audio-urls/src/pigfish-narrator-lines.js`. Dry run: `node scripts/prepare-pigfish-narrator-r2.mjs`.
2. Deploy the existing audio Worker from the feature branch after review: `cd cloudflare-workers/get-audio-urls && npx wrangler deploy`. Confirm the existing binding and unchanged Free Talking responses.
3. In an authorized staff environment, supply an existing teacher/admin access token via the environment variable `PIGFISH_STAFF_ACCESS_TOKEN` (never commit it or paste it in chat). Run `node scripts/prepare-pigfish-narrator-r2.mjs --apply --limit=1` from repo root; audition the opening clip.
4. Run `node scripts/prepare-pigfish-narrator-r2.mjs --apply` serially. It checks each existing object before synthesis and verifies playback readiness after writing. No R2 keys are required on the runner.
5. Merge and deploy the students game through its usual pipeline after checking browser playback, interrupt, replay, skip, pause, restart and character voice regression.

The Worker generates a SHA-256 key covering the exact text, voice, model, format and settings under `pigfish/voices/narrator/v1/`. Its conditional write prevents overwriting a cached file; serial warming avoids duplicate generation across worker isolates. Public requests cannot trigger paid synthesis. If a recorded clip is unavailable, the game falls back to its existing browser narration.

To extend the library, add reviewed authored lines to the Worker allowlist and the game's corresponding manifest. Do not include unreviewed player speech. Dynamic narration and characters outside the allowlist are unchanged.
