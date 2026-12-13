# Exam Trap shared-element contract

Audit baseline: classroom killer-exam, review-walk (both routes), bus chase, runaway bus, subway, district maps and current shared modules. Read repository AGENTS.md before work. This document is a reuse checklist, not permission to fork an engine. Only the classroom scene, animation assets, choreography, question bank, fixed-attempt rule and dialogue content are level-specific.

| Responsibility | Canonical existing owner | Classroom status / rule |
|---|---|---|
| Speech bubbles, wrapping, tail, colours, clamping | shared/ui.js — ExamTrapUI.speechBubble | Reused directly; scene supplies world-space speaker anchor. No visual DOM caption. |
| Dialogue sequence, reading time, recorded cue timing, skip | shared/review-data.js — ExamTrapReviewConversation | Reused; classroom supplies events only. Keep hidden live region for accessibility. |
| Question and option UI | shared/ui.js + shared/question.css | Reuse mount/renderQuestion; no alternate renderer. |
| English text guard | english-guard.js | Reused. |
| Shuffle, answer state, grading presentation | shared/core.js | Reused; question bank and one-attempt policy stay local. |
| HUD, sound/voice/fullscreen/map controls, timer formatting | shared/hud.js + shared/core.js | Reused; no separate controls renderer. |
| Loading and failure/retry screen | shared/story-loading.js | Reused with playtest flag. |
| Opening overlay, time/location, ease, skip | shared/ui.js — createOpening | Reused; camera path is scene-specific. Classroom currently static establishing shot; actual pan remains a prerequisite for campaign integration. |
| Map launch, animal splash, fade, character confirmation | story/map-splash.js | Campaign only; standalone preview deliberately bypasses it. Must use when registered. |
| Launch authorization, automatic launch, return | story/state.js — installLaunch | Campaign only; standalone preview keeps explicit start and city return. Must adopt for live integration. |
| Mission registry, access, completion | story/state.js / story/chapter-two.js | Not registered; no progression or writes until authorized. Temporary local school11 opening metadata is standalone only. |
| Map pins, controls, camera, progress/unlocks | shared/map-ui.js, shared/map-ui.css, shared/map-progress.js | District maps own this; do not introduce classroom map logic. |
| SFX synthesis | shared/audio.js | Reused; new named exam sounds added to owner, not level audio graph. |
| Ambience, voice lifecycle, cue deduplication, mute, ducking | shared/voice.js — createTimeline | Reused; school ambience profile centralized. Voice manifest/recordings still absent. No TTS fallback. |
| Results, score, stars, fade, ranking display | shared/core.js — finishMission | Reused with fixed-attempt scoring mode; existing retry missions unchanged. Standalone no rewards/rank writes. |
| Character source, sprite quality | existing approved Yerin/Jihoon/Jimin/Subin art and sprite-polish.js; lab Character Designer | New seated sprites are classroom-only poses of those identities, no copies of named characters. Dedicated new classmates pending. |
| Shared scenery/assets | shared/neighbourhood-art.js, lab/bus-chase-model.js scenery and existing vehicle/character atlases | Reuse helicopter art; genuinely new classroom/alien art is local. No separate global scene engine. |
| Pose animations | existing per-character atlases and lab model APIs | Whole-frame seated/teacher poses are local assets; no procedural body parts. Designer integration for new atlas pending. |
| Level designer / character designer | lab/index.html and scene model adapters | Must integrate classroom as same renderer when exposing in designer; do not make duplicate viewer. |
| General UI CSS and map CSS | shared/ui.css, shared/question.css, shared/map-ui.css | Question/map styling canonical. Classroom layout remains local (fixed world and responsive exam layout); common layout/skip styles should be consolidated before campaign integration. |
| Results / return / persistence | shared/core.js + story owners | Standalone only. No account writes; no new leaderboard or reward path. |

## Mandatory gate before any new level work
1. Identify the existing owner and inspect representative callers.
2. Reuse existing component or extend its interface; do not reproduce visuals or behavior locally.
3. Document any genuine incompatible requirement and scope; do not use a similar-looking implementation.
4. Test both the new caller and any affected existing callers.
5. Do not integrate the classroom into the campaign until launch, metadata, actual opening camera pan, designer support, progression and asset/voice checks are complete.

The fixed exam's accuracy is correct / total (one attempt, no time penalty), unlike retry-based story missions. The shared result engine supports this as an explicit mode; story mission defaults remain unchanged. The introduction is outside the exam timer. The level owns only its story timing/events and scene positions, not shared UI/audio implementations.
