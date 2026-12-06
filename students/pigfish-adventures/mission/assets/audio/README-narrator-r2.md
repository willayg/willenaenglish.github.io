# Pigfish narrator audio — R2 build

Voice: Pigfish Adventures – Narrator (`fDnWqYNe2jfdZtQoHsEb`). Approved energetic voice #1. Model: eleven_multilingual_v2; MP3 44.1 kHz / 128 kbps.

## Build and rollout

From the repo root, using Node 20+:

1. Run `node scripts/prepare-pigfish-narrator-r2.mjs` for a free dry-run inventory. At implementation time the authored extraction returned 105 distinct strings, 3,462 characters, across the five mission stages plus curated V2 responses.
2. Install repo dependencies (`npm ci`). Use the existing server-side ELEVENLABS_API_KEY (or ELEVEN_LABS_API_KEY), R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME (defaults to tts-audio), and PIGFISH_AUDIO_PUBLIC_BASE (or R2_PUBLIC_BASE). The public base must serve the nested object key directly over HTTPS. Do not expose credentials in the client.
3. Run `node scripts/prepare-pigfish-narrator-r2.mjs --apply --limit=1` as a smoke test. Verify the returned URL and audition in V2. This spends credits only if an object is missing.
4. Run `node scripts/prepare-pigfish-narrator-r2.mjs --apply` to complete the library. This is resumable: HEAD checks R2 first, and only verified public audio URLs are published in the manifest. Run serially, not concurrently.
5. Review generated `assets/audio/manifest.js` and `narrator-index.json`, under the mission directory. Bump the manifest import version in app.js and the app.js version in both mission index.html files whenever the manifest changes. Commit the generated index and manifest; deploy through the normal students branch pipeline.

## Cache and playback

Keys: `pigfish/voices/narrator/v1/<sha256>.mp3`. Hash covers voice ID, model, format, voice settings and exact text. The existing shared voice controller accepts relative local assets and absolute R2 URLs. Its error/cancel/interrupt and browser speech fallback are retained. No API secrets or synthesis requests are made in the student browser.

Coverage is not exhaustive: other dialogue, dynamic hints, variations, and character voices remain on the current fallback. Supply additional curated authored narrator lines via `--extra=path/to/lines.json` (JSON array of strings). Never feed unreviewed student transcripts or personal data into the public asset cache. A future authenticated, rate-limited server-side dynamic synthesis route can handle safe cache misses if needed; it is not included here.

## Validation required before merge

- Verify R2 serving for nested object keys and MIME audio/mpeg.
- Play the opening narration, replay, skip, interrupt, pause, restart and change rooms on desktop and mobile; test a missing URL to confirm fallback.
- Confirm NPC voices and typing-mode behavior are unchanged.
- Check repeated build reports existing assets rather than regenerating.
- Keep current production source untouched until the verified manifest is populated and tested.
