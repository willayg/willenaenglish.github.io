# Exam Trap — mandatory new-level checklist

**Applies to every agent, every playable level, every character route and every change to an existing level.** This is a release gate, not optional design inspiration. Read repository `AGENTS.md` and this directory's `SHARED-ELEMENTS.md` first. The repository-wide rules take precedence. Baseline audit: students branch, 2026-12-13. This document does not authorize a campaign launch, new rewards, new backend writes or changes to scoring.

## 1. Before writing code

- [ ] Read the story plan and adjacent missions; identify the story beat, protagonist, companions, time, location, grammar target, game mode and expected ending. Do not invent story decisions or overwrite approved art.
- [ ] Inspect the actual existing mission and shared owners, not just screenshots. Use a comparable active level: sunrise/villa for movement, review-walk for dialogue, bus-chase/runaway-bus for action, killer-exam for fixed-camera fixed-attempt questions.
- [ ] Identify canonical components, assets and APIs before adding a file. Reuse or extend them; never copy them into a level. Similar appearance is not enough.
- [ ] Write a short reuse plan: owner, existing callers, required configuration, genuinely local behavior, any missing shared capability, and planned regression tests.
- [ ] Confirm whether this is a standalone preview, an approved campaign mission, or an authorized admin playtest. Preview does not mean public integration.
- [ ] If a shared capability is genuinely absent, propose one canonical owner and document the incompatibility. Do not build a one-off workaround or another engine. Keep changes scoped and preserve unrelated work.

## 2. Shared ownership map (inspect current signatures)

| Responsibility | Canonical owner under this directory |
|---|---|
| Campaign launch, character confirmation, animal establishing shot and fade | story/map-splash.js — ExamTrapMapLaunch.launch |
| D-0 loading, ready and load failure/retry | shared/story-loading.js |
| Automatic launch, fullscreen offer, return navigation | story/state.js — ExamTrapStory.installLaunch / installGame as appropriate |
| Chapter 1 metadata and progress | story/state.js |
| Chapter 2 metadata, prerequisites, auth and progress | story/chapter-two.js — ExamTrapCentral |
| Map pins, zoom, map layout, progress, admin | shared/map-ui.js, map-ui.css, map-progress.js, map-admin.js |
| Opening, time/location overlay, common timing/skip | shared/ui.js — ExamTrapUI.createOpening, introPan |
| Speech bubbles, quiz UI, feedback presentation | shared/ui.js, ui.css, question.css; ExamTrapUI.speechBubble/mount/renderQuestion |
| Dialogue sequence, timing, skip | shared/review-data.js — ExamTrapReviewConversation |
| English text policy | english-guard.js |
| HUD, timer display, controls, fullscreen | shared/hud.js, shared/core.js |
| Question shuffling, answers, retry, scoring, result screen/fade | shared/core.js — ExamTrapCore |
| SFX | shared/audio.js |
| Voice, ambience, cue lifecycle, ducking, mute | shared/voice.js — ExamTrapVoice.createTimeline for new work |
| Reusable character art | approved Yerin/Jihoon/Jimin/Subin atlases and sequences; sprite-polish.js; lab models |
| Shared scenery and vehicle art | shared/neighbourhood-art.js; lab/bus-chase-model.js and existing approved art |
| Level/Character Designer | lab/index.html and actual game model adapters; inspect design/index.html where relevant |

If an owner has changed, verify the current source and update the inventory. Never assume a shared file is authoritative solely because it exists.

## 3. Mandatory player journey

- [ ] Campaign: select an unlocked mission from the shared map; canonical character confirmation, animal splash, fade, D-0 loading and authorized automatic launch. No intermediate custom start menus.
- [ ] Standalone: use the common loader and explicit start/return mode where applicable; visibly identify preview and do not unlock or persist campaign completion.
- [ ] Every mission has approved intro artwork/establishing-shot treatment and an actual-world opening using the shared 3.8-second eased cinematic, canonical time/location metadata and text-only Skip. A static camera is valid for the classroom; do not force camera pans.
- [ ] Hide HUD and questions during the opening. Start timing at the correct gameplay boundary, not during loading or opening. Make dialogue timing intentional.
- [ ] Show an understandable objective, appropriate instructions, and the standard HUD. Keep controls in the same locations and use the shared typography, sizing, colors and interaction states.
- [ ] Use the shared answer UI and feedback. No local question renderer, new score formula or custom HUD.
- [ ] Give the final action/story beat time to resolve; then freeze the scene, call finishMission once, and let the shared owner fade to black and animate results.
- [ ] Show shared score, stars, elapsed/adjusted time as applicable, ranking state, and Continue back to the correct district map. Replay uses the existing flow; no dead-end or custom extra completion screen.
- [ ] Actual rankings/top five depend on an authorized provider; show honest unavailable/empty state otherwise. No fabricated rows, points, jelly, backend or leaderboard writes.

## 4. Story, questions and timing

- [ ] Story dialogue and Korean language match the established characters, age and setting. English learning content is accurate and within the declared target; no ambiguous or duplicate correct answers. Verify every answer key and question count.
- [ ] Distinguish retry/action, quiet review, and fixed-attempt exam explicitly through shared configuration. Do not force an action scene onto a conversation or exam.
- [ ] Retry missions preserve canonical five-second wrong-answer penalty exactly once, shared accuracy and star policy. Pass raw gameplay time and actual counts to finishMission; do not double-penalize or inflate correct answers after restarts.
- [ ] Fixed exam uses the shared fixed-attempt mode (one attempt per question, correct/total, no mistake time penalty). Preserve that distinction.
- [ ] Story/environment cues are reproducible and bound to appropriate milestones; do not let slow/fast players miss required events. Skip resolves necessary state without skipping a scored question.
- [ ] Use stable IDs, not displayed labels, for mission, scene, question/cue and character identity where relevant. Restart restores question, character, camera, scene, timers and audio state.

## 5. Art and character continuity

- [ ] Use the actual approved in-game references and Character Designer before drawing. Match established pixel-art/16-bit-inspired style, effective sprite resolution, palette, outline, proportions and detail density. No uncontrolled style drift, vector substitute for established sprites, or new look for an approved character.
- [ ] Preserve named character identity, relative height, head/body ratio, clothes, bags and orientation across idle, walk, talk, gestures, action and special poses. No duplicate named character within a scene.
- [ ] Jimin's visible standing height is 108% of Jihoon's at the same depth. Use `ExamTrapBoyScale.jiminSize` (owned by `lab/bus-chase-model.js`) with the canonical standing reference frames and the same base scene scale for both boys. Do not compare padded atlas cell sizes or add pose-specific shrink multipliers. Seated compositions retain their own perspective and desk registration.
- [ ] Main character body animation should normally use approved whole-frame sprite sequences, especially for walking, running, idle, talking and other sustained or repeating movements. Procedural limbs are permitted for very quick, transient actions or effects where they are visually convincing and preserve character identity, proportions and continuity. Other procedural body animation requires Will's explicit approval. Never use warped/scaled body parts or a different character design as a shortcut. Preview new actions and any procedural exceptions in the designer and at actual gameplay speed; document the exception and approval where required.
- [ ] Check frame registration, foot contact, leg crossing in walking cycles, no head/body separation, no sudden size jumps, no changing bag shape, no ghost pixels, no cropped limbs, no visible sheet edges.
- [ ] NPCs match the same style/scale; give them a purpose, plausible path, idle or action loop. No clones masquerading as named cast; no floating, loitering unintentionally, or sprite transparency artifacts.
- [ ] Match Korean environmental details, character-to-object scale, perspective, camera and lighting. Ground feet and vehicle wheels; respect depth/occlusion and foreground/background layers.
- [ ] Reuse existing vehicles, character poses, props and scenery when suitable. New scene art and level-specific choreography are valid local assets. Do not reuse inappropriate assets just to tick a box.
- [ ] Inspect the actual animation in motion at gameplay speed, in normal and mobile layouts. Compare screenshots against adjacent levels, not only an asset sheet.

## 6. Sound, voices and dialogue

- [ ] Every level has an intentional ambient profile appropriate to time/location (or documented deliberate silence), relevant SFX, and a cue list. No silent default simply because audio was forgotten.
- [ ] Use approved character voices and recorded assets for dialogue; no browser TTS fallback. Missing recordings are explicitly reported as incomplete, not hidden behind substitute voices.
- [ ] Use shared speech bubbles anchored to the correct speaker and shared conversation timing/skip. No custom visible DOM captions or duplicate canvas bubble drawing. Preserve hidden accessibility announcements.
- [ ] Use shared audio timeline for new work. Keep SFX/voice enabled settings consistent, respect mute/ducking, no doubled cues, cut-off speech, overlapping unintended playback or audio continuing after leaving.
- [ ] Test voice and ambience on first play, skip, mute/unmute, retry, replay, browser background/return and map navigation. Audio must start from a valid user interaction where browser policies require it.

## 7. Designer and integration

- [ ] Add/update an adapter or registry entry so Level Designer previews the actual production scene, not a copy. Provide stage/beat selection where needed to inspect each meaningful state.
- [ ] Character Designer exposes actual game frames, named sequences, timing and approved assets. Preserve existing editable/published animation workflow; verify the game uses the published sequence.
- [ ] Register production mission metadata only when authorized: unique ID, character, path, time, location, name, grammar, dependencies, artwork and correct destination.
- [ ] Use shared district map pin and unlock components. Complete only the correct route, preserve replay access and existing lifetime progress, and verify locked missions stay locked.
- [ ] Admin playtest must rely on existing verified admin access; a URL parameter alone never grants privilege. Test mode does not write completion, rewards or ranking records.
- [ ] Preview IDs stay in preview metadata and excluded from campaign counts until explicit approval. School finale IDs school11, school12a and school12b are authorized campaign missions as of 2026-12-14; verify prerequisites and shared launch.
- [ ] Keep Cloudflare/Supabase architecture; no Netlify infrastructure, new service, duplicated auth, direct account updates or uncontrolled persistence.

## 8. Technical and device acceptance

- [ ] Load all images, atlas frames, audio and scripts; no 404s, broken URLs, uncaught exceptions, blank screens or loading loops. Handle genuine load errors using the common retry UI.
- [ ] Test portrait and landscape mobile, desktop, touch, keyboard where applicable, small screen readability, fullscreen support/denial and safe areas. Keep answer choices tappable and text unobscured; avoid layout jumps.
- [ ] Verify expected camera framing, ground/occlusion, readable quiz and dialogue, animation speed, reduced motion/flash sensitivity where applicable. Lightning/explosion effects must not create rapid repeated strobing.
- [ ] Clean up animation frames, timers, observers, event listeners and sound on leave, restart and completion. Prevent double-click/double-finish, overlapping runs and stale callbacks. Avoid new unnecessary network requests.
- [ ] Test a full clean run, mistakes, retry/restart, skip, return, replay, locked/direct URL, admin preview, and actual unlock progression when authorized. Test both character routes when a module is shared.
- [ ] If touching a shared module, test the new caller plus representative older and newer callers. Do not silently break other levels; keep compatibility or migrate deliberately. Validate production URL/build after deployment if deployment is in scope.

## 9. Known audit findings / consolidation backlog

These are findings from source inspection, not proof that every level passes runtime QA.

- Active sunrise, villa, danji and market-arcade missions already reference common HUD, quiz, opening, scoring, and voice modules, but use the older ExamTrapVoice.create interface; newer review-walk, bus-chase, runaway-bus and killer-exam use createTimeline. Inspect semantic differences and consolidate into the canonical lifecycle without breaking existing recordings.
- Subway references shared quiz/HUD/opening/results and has a local sfx.js; inspect whether those sound effects are uniquely level-specific or should move to the common audio owner. Its legacy completion configuration should be compared with the newer results configuration.
- Several newer missions share similar dependency lists and mounting code. Audit whether a reusable level shell/bootstrap can eliminate repetition; avoid a new monolithic engine or duplicate loader. Retain scene-specific modules.
- Review-walk already shares one lifecycle/model across two routes. Use it as the precedent for route variation via data rather than a second implementation.
- Classroom uses fixed-attempt scoring and static opening through shared owners; it has a different legitimate game mode, not an exception to shared presentation. Recorded classroom voice manifest/assets still need verification.
- Chapter 1 and Chapter 2 have separate progress owners; preserve existing save format, auth and shared launch lifecycle. Do not merge them casually.
- Results contain a ranking provider hook and unavailable state. A top-five UI is not evidence of working persisted rankings; do not invent records or write a new leaderboard without authorization.
- Older prototypes and alternative art builds exist alongside active routes. Identify the mission-registry path before making changes; do not mistake a prototype for production.
- Backfill this checklist across all active missions; record per-mission PASS/FAIL/NOT TESTED and consolidate real duplicates only after finding owners. Do not claim all levels are compliant based on imports alone.

## 10. Definition of done — every agent must report

Use the following handoff on every level task. Check only verified items; mark N/A with a reason and NOT TESTED with the blocker. A preview may have clearly disclosed missing polish; a release is blocked by mandatory failures.

```md
Mission ID / route / branch:
Scope: preview | campaign | admin playtest
Story / question target:
Shared modules reused (paths and APIs):
Shared modules changed + existing callers regression-tested:
Local assets / scene logic added and why:
Opening / HUD / question / audio / dialogue / results:
Character and Level Designer verification:
Map / unlock / replay / auth / persistence verification:
Device and full-run tests (actual results):
Missing assets / known bugs / untested checks / exceptions:
Files changed / commit / test URL (if deployed):
Release status: PASS | BLOCKED | PREVIEW ONLY
```

**Non-negotiable:** New story, new art, new characters, new questions or a different camera are not excuses for new shared logic. Make the level feel distinctive; make its underlying game systems identical.
