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

Level 12A Subin action import: `yerin/subin-school-escape-approved-atlas.png` contains the exact 12 user-approved chat poses, extracted with a single scale into 96px transparent cells (384×288). The existing shared school character loader now loads both girls' atlases through one parameterized helper. Subin's previous idle, walking, talking, listening and worry frames/indices are unchanged. Nine new short sequences: sprintBurst, brace, duckCover, startled, reachOut, longLeap, boardingReach, skidHang, climbUp. These are authored pose transitions, not a complete new run cycle or full helicopter boarding sequence. Level Designer previews selected entrance/retreat/leap poses; the same rig is available to the future mission. Approximate grip anchors require final helicopter contact tuning. No campaign, rewards or other character changes. Checklist: source pixels/transparent cell extraction visually inspected at enlarged game resolution; syntax, loader dimensions, original frame identity, sequence indices and grip attachment tested; live visual/choreography approval outstanding.


Level 12 school Jihoon sprint: `jihoon/school-sprint-approved-atlas.png` is the 16-frame user-approved chat sheet, extracted at a single scale into transparent 96×96 cells (4×4, 384×384). The shared school rig appends these full-body frames and replaces only Jihoon's run sequence; his walk, idle and other assets are unchanged. Level 12B uses distance-based sprint playback. The school Character Designer reads the same rig. Earlier missions' run sequences are unchanged. Atlas dimensions, frame count and exact uploaded Git blob checked; live animation review outstanding.


12B redesign (Find Jimin): prior exterior/UFO route retained in Git history, replaced by 12 room searches plus shared crossover, east stairs, breached lobby and outdoor argument. The scene renderer caches local rooms using canonical school drawing primitives; shared ExamTrapSchoolDamage and ExamTrapSchoolCrossover are owned by the Yerin scene model and consumed by both routes. 16 Can/Could/Be Able To questions, standalone/no rewards, shared HUD, quiz, cinematic, conversation and report card. Room changes use a 480ms scene-only black cut. No new art for named characters. Level Designer school-search loads the real model. Voices, animal splash integration and browser visual review remain open.


12B hub revision: each search beat travels the canonical school floor/stair graph, enters a cached side room via a brief black cut and exits the same door. Initial 2F bathroom visit separates the boys; 3F reunion is outside the bathroom. Existing approved whole-frame run and brief legacy stunt sequences are reused (no new character art). Shared distant battle cue scheduler and school-escape recording bank replace 12B ambience profile entirely; 12A keeps equivalent cue cadence. Crossover exact normalized choreography, questions/rewards remain unchanged. Browser visual and audio review outstanding.


## Chapter 1 school finale integration (2026-12-14)
Authorized campaign missions school11, school12a, school12b are registered in story/chapter-two.js; existing home and central save keys remain unchanged. Both school approach routes unlock the fixed exam, which unlocks both escape routes. All thirteen missions are required for Chapter 1 clear. Three approved WebP openings under story/art are used by canonical map-splash; school map uses shared map markers, progress, admin and launcher. Standalone previews and admin tests do not save progress or rewards. Shared report cards retain existing score policies and display Chapter 1 clear after the last escape. Verified: asset signatures, changed JavaScript syntax, progression and playtest no-save logic in isolated tests. NOT TESTED: browser full-run, mobile, audio and live deployment. No new reward/ranking backend.


## Blocking-dialogue scoring clock (2026-12-14)
`shared/core.js` owns the opt-in `createMissionClock`. `shared/review-data.js` conversation lifecycle accepts an optional clock and holds a pause lease from start through natural completion, Skip, or stop. Review walks y5/j5, killer exam school11 (only dialogue while the answer gate is locked), and school escapes school12a/b use this clock for HUD and final raw milliseconds; opening/outro already excluded. Background speech, motion outside blocking conversation, independent classroom beat/phone gates, question time and ordinary retry penalties stay timed. Other eight missions retain their current clocks. No art, audio, question, launch or database scoring changes.


### Willena rewards (Chapter 1 pilot)
- Five stars for zero mistakes; subtract one per mistake, minimum zero. Grade remains the existing accuracy percentage; points are separate.
- Two points per distinct correct question in each completed mission attempt (retry levels: all required questions; fixed exam: questions minus mistakes). Restarted checkpoints within a run do not increase the reward. Completed replays earn points; retrying the same save never duplicates the reward. Best stars per mission follow existing Willena aggregation.
- Pilot save uses `exam_trap_ch1_record_reward` to atomically save the record and existing Willena progress ledger. No jelly or public rollout. Client-reported performance remains pilot-only, not validated for general release. Previous completions are not backfilled automatically.


### Subway portrait opening framing (2026-12-14)
- Both y3/j3 use the same subway page. Its opening camera now sizes the canvas backing to the actual portrait world viewport (maximum 1440 px), reusing the shared opening progress/ease and title/Skip. A tall world view reveals the stacked entrance/escalators with a gentle push and downward drift, clamped to the existing scene's sky/ground bounds. No stretched canvas, new art, duplicate opening engine, or timing changes. Landscape intro and ordinary gameplay retain existing 800×450 framing. Backing dimensions reset on return to gameplay/menu.
- Verified: inline script syntax; camera geometry at 886×1465, 390×844, 360×800, 320×740, 768×1024 (aspect match, camera bounds, actor visible, gradual zoom and down-pan). Actual mobile browser appearance and live deployment are not verified.


### Next-mission wayfinding (2026-12-14)
Shared map-ui.js/css own the stationary badge plus an animated, non-interactive outer ring. Existing `story-next` status highlights eligible unfinished missions on Garam-dong, Jungang-dong and school maps; parallel unlocked routes both receive guidance. Forward exits get `is-recommended` only after actual prerequisites are complete and before chapter completion; reverse exits remain still. Admin playtest overrides suppress mission/forward-exit guidance. CSS respects reduced motion and pauses during pinch. No unlocking, scoring, artwork or navigation changes.


### Voice preference (2026-12-14)
Character voices default ON in shared/voice.js for all 13 missions. Explicit saved OFF remains respected across levels; missing/blocked storage defaults ON. Removed review-walk's redundant default override. Master sound mute, browser audio unlock restrictions, recorded cue lifecycle and timer policy unchanged. Cache versions updated on all 11 mission pages. Preference and script syntax tested; real mobile audio playback not verified.


### Yerin review pronunciation correction (2026-12-14)
Cue `y5-09-after-01` uses `lab/voices/y5-09-after-01-v2.mp3`, regenerated with the existing approved Yerin voice and explicit careful English enunciation. Direct importer job succeeded and the new MP3 was verified present in Git. Subtitle, question and all other cue mappings unchanged; live listening verification pending.


### Map performance trial (2026-12-14)
Shared map camera defaults to `pinchEnabled:false` (including Ctrl-wheel/trackpad pinch), with a retained opt-in implementation for later. Two-finger gestures are ignored until release and cannot trigger mission clicks. Single-pointer pan, +/−, fit and keyboard panning remain. Initial map width is scaled to 85% of its previous value, clamped to fit; the existing fit-first city overview is unchanged. Existing next-mission rings, progress, art and unlocks are unchanged. Mocked camera and input tests passed; actual mobile frame rate not measured.


### Shared answer-button feedback (2026-12-14)
All 13 registered missions pass their existing audio adapter to `ExamTrapCore.answerState`, which calls the shared `feedback` API exactly once per accepted answer. `shared/audio.js` owns the existing correct/wrong/select tones and resumes blocked audio directly from the answer gesture; `shared/voice.js` forwards this API through the existing timeline and recovers preload if needed. Removed redundant local correct/wrong cues, preserving motion, story speech, music, and ambience. All mission adapters read and persist the same `examtrap-sfx` preference, with audible select on unmute. Existing voice preference is independent. No extra sounds added to navigation/Skip. Cache versions updated on all 11 mission pages. Mocked audio and syntax verification passed; physical mobile playback still requires acceptance testing.


### Quiet Chapter 1 music (2026-12-14)
Original 60-second instrumental felt piano loop at `lab/voices/chapter1-quiet-piano.mp3` (ElevenLabs Music generation, permanent importer). All 13 missions have music coverage: the six home/subway missions use their existing audio adapter and the shared score API, four bus/review missions use the timeline's configurable default score, classroom retains existing thematic music at reduced gain during questions, and both school escapes preserve their action tracks and deliberate silent moments with soft piano before action. One recorded source per score; preload is deduplicated, gain targets update only when necessary, dialogue ducks music to one quarter, and mute/pagehide/visibility/mission end stop the loop. No new audio engine, timer/score change, or voice/ambience replacement. Shared mixer mock tests and syntax checks passed; actual listening, loop seam and mobile playback require acceptance testing.
