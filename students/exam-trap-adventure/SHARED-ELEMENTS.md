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
| In-mission skip control (opening, dialogue, outro) | shared/ui.js — claimSkip | One actual persistent button per mission world; phases lease/release its callback. No local skip markup, styling, or event bindings. Review Walk and classroom use the same control. |
| Opening overlay, time/location, ease, skip | shared/ui.js — createOpening | Reused; camera path is scene-specific. Static classroom shot is explicitly valid; the shared overlay/timing/skip are identical. |
| Map launch, animal splash, fade, character confirmation | story/map-splash.js | Campaign only; standalone preview deliberately bypasses it. Must use when registered. |
| Launch authorization, automatic launch, return | story/state.js — installLaunch | Shared installLaunch manual mode keeps explicit standalone start and city return; automatic map launch remains for campaign. |
| Mission registry, access, completion | story/state.js / story/chapter-two.js | Not registered; no progression or writes until authorized. school11 metadata is centralized in chapter-two previewStages (excluded from progression). |
| Map pins, controls, camera, progress/unlocks | shared/map-ui.js, shared/map-ui.css, shared/map-progress.js | District maps own this; do not introduce classroom map logic. |
| SFX synthesis | shared/audio.js | Reused; new named exam sounds added to owner, not level audio graph. |
| Ambience, voice lifecycle, cue deduplication, mute, ducking | shared/voice.js — createTimeline | Reused; school ambience profile centralized. Teacher voice and recorded sound effects use the existing direct ElevenLabs API importer (no Flows), with permanent MP3s in lab/voices; recorded effects are optional and fall back to shared synthesis; deployment of recordings requires successful import. No browser TTS fallback. |
| Results, score, stars, fade, ranking display | shared/core.js — finishMission | Reused with fixed-attempt scoring mode, shared return/replay configuration and sole scene-to-black fade; existing retry missions unchanged. Standalone no rewards/rank writes. |
| Character source, sprite quality | existing approved Yerin/Jihoon/Jimin/Subin art and sprite-polish.js; lab Character Designer | New seated sprites are classroom-only poses of those identities, no copies of named characters. Eight dedicated classmates, each with an eight-frame writing cycle; all 12 students appear exactly once. |
| Shared scenery/assets | shared/neighbourhood-art.js, lab/bus-chase-model.js scenery and existing vehicle/character atlases | Reuse helicopter art; genuinely new classroom/alien art is local. No separate global scene engine. |
| Pose animations | existing per-character atlases and lab model APIs | Whole-frame seated/teacher poses are local assets; no procedural body parts. Character Designer reads the actual game frames and sequences. |
| Level designer / character designer | lab/index.html and scene model adapters | Both designers now use the actual classroom renderer / atlas through a read-only adapter. |
| General UI CSS and map CSS | shared/ui.css, shared/question.css, shared/map-ui.css | Question/map styling canonical. Shared long-question layout preset, cinematic shell, live region; skip button and its styling are owned solely by shared/ui.js; local fixed-world and menu styling only. |
| Results / return / persistence | shared/core.js + story owners | Standalone only. No account writes; no new leaderboard or reward path. |

## Mandatory gate before any new level work
1. Identify the existing owner and inspect representative callers.
2. Reuse existing component or extend its interface; do not reproduce visuals or behavior locally.
3. Document any genuine incompatible requirement and scope; do not use a similar-looking implementation.
4. Test both the new caller and any affected existing callers.
5. Do not integrate the classroom into the campaign until launch, metadata, explicit progression authorization and asset/voice checks are complete.

The fixed exam's accuracy is correct / total (one attempt, no time penalty), unlike retry-based story missions. The shared result engine supports this as an explicit mode; story mission defaults remain unchanged. The introduction is outside the exam timer. The level owns only its story timing/events and scene positions, not shared UI/audio implementations.

The classroom's mandatory question-driven beats use scene-owned durations and the shared `ExamTrapUI.setAnswersEnabled` control. Question 13 holds the blackout until the teacher's shared recorded dialogue ends, then reveals the twelve phone lights sequentially. No local answer renderer or skip control; ambient effects do not hold the gate indefinitely.

Level 11 exterior direction: grounded schoolyard action, civilian evacuation, small illustrated military/alien actors and persistent field impacts; no apartment attacks or floating hagwon signage. Close invaders appear only at questions 14–15. Shared renderer, audio and answer gate remain unchanged; classroom lighting and battle choreography are scene assets/data. Teacher v2 uses the existing direct MP3 importer with performance direction and two additional muttered lines.

Level 11 audiovisual pass: three authored alien silhouettes, staged jet/airstrike animation, a shared explosion light envelope, darker exterior after blackout. Sound effects and original three-state procedural BGM are provided by the shared audio engine, with voice ducking and timed cue IDs. ElevenLabs direct sound-generation returned missing_permissions; synthesized effects are the working fallback. No Flows.

Approved Alien A artwork: `killer-exam/alien-a-atlas.png` is the single illustrated source for alien idle, run, walk, hit, defeat, window approach and saucer. Field sprites are approximately 1.6–1.8 times the human sprite height at the same depth. The final approach is one continuous invader from Q14 to Q15, not two separate monsters. The Character Designer reads these same frames. Source labels overstated some strip lengths; use actual extracted counts. No generated storyboard backgrounds are baked into the gameplay renderer.

Alien A atlas v2 includes the additional illustrated alert, swipe, beam-charge and saucer hover strips; cropped frames with visible guide/adjacent sprite contamination are omitted. The large saucer retains the detailed original art and animated engine glow. The field renderer uses run/idle/alert/beam sequences; the designer exposes the remaining extracted poses.

Level 11 revision: Q10 uses a ten-minute announcement; Q13 has Jimin and Jihoon complain before the existing permission dialogue and phone sequence. Two saucers are lost and both tanks become persistent wrecks. Q14–15 uses one fixed-scale alien pose rising from below the window mask. The fighter sprite is an original fixed silhouette. Existing shared speech, audio, gate, and designers remain owners.

Level 11 question selection: 60 authored questions across five prior-campaign grammar pools (be, simple present, present progressive, imperatives, must/have to), three per pool per attempt, shuffled through shared core. The attempt is selected once at Start; question IDs are independent of the 15 fixed cinematic milestones. Session storage remembers only the last set of question IDs to avoid overlap on the next replay in the same tab; unavailable storage falls back to in-memory history/random selection. Fixed-attempt result scoring is unchanged (15 questions, one chance each).

Level 11 perfect ending: only a completed 15/15 run triggers the final saucer crash during OMR collection. The last craft comes down onto the pitch, remains a smoking wreck and never resumes hovering. The standard ending leaves it intact. The shared Skip is available after the crash has finished. The menu includes an explicit perfect-ending preview; results scoring and randomized question selection remain unchanged.

Level 12A Phase 1: `shared/school-map.js` is the canonical school geometry owner extracted from `v6/index.html`; v6 uses legacy mode and the new `school-escape/map-model.js` uses invasion mode. The Level Designer loads the same map renderer. Shared coordinates remain 1800 wide, 244 floor spacing and east/west staircase anchors; new lighting and breached-door state are environmental parameters. The pink route is a development-only blocking overlay, not player UI. No campaign registration or rewards.

Level 12A Phase 2 initial character integration: `school-escape/characters.js` consumes the exact review-walk and subway/action model frame objects (approved school uniform, backpack, walking, gestures, and full-body action poses). No generated replacement sheet, pixel-level body edits, or borrowed identity. Map and Character Designer share the rig. Subin's actual walk/idle/worry/talk/listen are present; sprint, jumping, crouching, stair-specific actions and boarding need dedicated matching drawings, not relabeled existing frames. Yerin-specific helicopter grip and new rescue poses are still outstanding. This is a preview, not a complete gameplay route.

Level 12A Yerin rescue draft: `yerin/school-rescue-atlas.png` (480×192, ten 96px frames) uses exact original `yerin/gestures-bag-v27.js` cells 16/20 as the source. Eight full-body frames were manually raster-edited offline: fixed jacket sleeves, hands and lower-body poses from the approved running artwork. No image-generator artwork, baked helicopter or runtime limb animation. `school-escape/characters.js` loads the fixed atlas alongside the unchanged original animations and exposes rescueReach, skidGrab, skidHang, plus an explicit grip anchor for the final five frames. Designer and future mission choreography use the same frames. Art review and actual helicopter staging remain open; no Subin changes.

Level 12A approved Yerin action import: `yerin/school-escape-approved-atlas.png` contains 24 transparent 96px cells extracted from the three user-approved chat sheets (rescue, escape actions, flying spin kick). Fixed nearest-neighbor scale per source sheet, background removed, hand anchor metadata for overhead poses. Supersedes the rejected hand-edited rescue draft; the earlier file remains historical and is no longer loaded. Original review and action assets are unchanged. New sequences: rescueReach, skidGrab, skidHang, escapeSprintBurst, suddenStop, duckCover, longLeap, beckon, combatReady, flyingSpinKick. Available through the existing Level 12 character rig in Character Designer; not yet staged in gameplay. A future character-first catalog should reference canonical asset owners, retaining mission-specific animation settings as overrides rather than duplicating atlases.
