# Pigfish Adventures — living game design document
Updated: 6 December 2026 · V2
Status: Working design, not a specification to implement all at once.

## Direction (agreed)
- Build a proper adventure game using the existing shared engine and the five upgraded scenes and characters.
- Voice-driven play is the main experience. A simple command should be enough to complete the story.
- Eventually, no AI model should be required to interpret commands. Keep the deterministic engine as the source of truth.
- Richer English should reward optional discovery and replayability, not block lower-level learners.
- Keep developing UI and engine in small, testable increments.

## Current implementation
- Separate V2 entry point; original game and progress are preserved.
- Opening menu: Start adventure, Continue when progress exists, play without microphone.
- Narrator/action state uses the original washed-out world; listening restores full colour. The playtest full-colour override is optional.
- Text diagnostics remain explicitly opt-in. Local recording (latest 700 events) and authorized cloud recording are available; consent/preferences persist on the device. Existing original-game authorization is inherited automatically unless V2 recording was explicitly stopped. V2 uploads use a separate game ID, an existing private invitation, and a retry queue. No raw audio.
- Current engine, scene rules, voice recognition, contextual interpreter and secret discoveries are shared.

## Proposed command model
Separate **what the player wants Pigfish to do** from **how they expressed it**.

Example encounter: opening the bedroom door.

| Player utterance | Intended action | Optional achievement |
| --- | --- | --- |
| Open door | open(door) | None required |
| Couldn't you open the door? | open(door) | Polite request / polite medal |
| I want to open the door. | open(door) | Want + to infinitive / personal intention |
| Pigfish opens the door. | open(door) | Third-person singular (3인칭 단수) |

These are illustrative examples; achievement names and precise grammar criteria are not final.
A recognized verb + target should be sufficient for normal progression. Accept natural variants, speech recognition errors where meaning is clear, and contextually unique targets. Preserve negation, questions about the story, and ambiguity; don't treat every occurrence of a word as a command.

## Training-phase AI (proposal, not implemented)
- Temporarily use an AI interpreter as a fallback or shadow evaluator alongside the deterministic matcher.
- Record the recognized utterance, scene/state, rule-based candidate, AI candidate, selected action, and result with explicit authorization. No raw audio by default.
- The AI should return structured candidate actions from an allowlist, never execute arbitrary state changes. Shared engine validates prerequisites and executes actions.
- Review disagreements and unanswered phrases; convert validated examples into deterministic rules, aliases and regression tests.
- Keep an AI off switch and measure coverage before removing the interpreter. Browser speech recognition is a separate capability from AI command interpretation.
- Cloud diagnostic recording uses explicit device authorization, the existing private database and a 30-day retention policy. Before AI interpretation is enabled, agree on consent, access, cost, and child privacy safeguards. Do not silently upload student speech.

## Achievements (proposal, not implemented)
- Separate story completion from grammar achievements and the existing humour/exploration secrets.
- Award a medal for demonstrating a target language construction naturally while completing a valid action.
- Core story remains passable using short commands. Hard-core completionists can replay and collect grammar medals.
- Consider an achievement book with categories and optional hints, a completion percentage, and replay opportunities for already-completed actions.
- Avoid awarding a third-person singular medal for an incorrect verb form or a politeness medal for unrelated words. Use recognized text with tolerance for STT uncertainty; define specific criteria later.
- Achievement names, tiers, repetition policy, counts and UI are still open.

## Development roadmap — playtest of 6 December, 20:11–20:18 KST
Source: authorized V2 session, 158 events including 57 recognition events. This section is a proposed implementation sequence, not a claim that the changes have shipped. Opening menu, narration colour transition and automatic recording on authorized devices are already implemented.

### Phase 1 — Movement, depth and collisions
- Shared interaction-distance and movement rules, with character-specific bounds and safe approach points. Pigfish must not obscure NPC faces or bodies unnecessarily.
- Depth sorting using each actor/object's ground or visual anchor, while preserving background, foreground, scenery, costume, crown and UI layers. Fix poop rendering in front of Pigfish when he swims in front of it.
- Test every location, normal swimming, approach, reactions, pickups, crown return and celebration. Preserve existing progress and mission rules.

### Phase 2 — Interactive objects
- Present the letter as an illustrated readable overlay on open/read; narration and replay should remain available. Allow revisiting the letter.
- Present the map as an illustrated overlay on take/read; consider a tappable cave destination with the same validated travel prerequisites as the voice action. Preserve voice-first play.
- Upgrade crown, key, sock, duck and other item artwork as a consistent set, reused in world, bag and inspection overlays. Exact list can be confirmed in the next asset pass (inventory feedback was partly garbled by STT).
- Add object interaction reactions, starting with punching the boxes; examine/shake and other interactions only where supported by the artwork and scene.
- Acceptance: pickups, reading, overlays, and navigation work with voice and touch; no accidental mission skips.

### Phase 3 — Character personalities and consequences
- Shared, bounded mood state for NPCs (neutral/friendly/annoyed/angry as proposed initial states). Mood can affect dialogue, reactions and conditions, and must be reversible.
- Messenger: if sent away, insist that the message is important rather than say "Very well" and leave progression unclear.
- Shark: punching may provoke a bite attempt and Pigfish swimming away; nearby poop can prompt a context-sensitive comment.
- Octopus: asleep → awake and still visible → conversation/request → moves aside. Punching can make her angry and require repair (e.g. apology), rather than instantly remove the obstacle. Support simple ways to progress.
- King: contextual responses to disrespect or courtesy; specific behaviours to agree later. Apply the same spacing/depth fixes as other characters.
- Shared NPC reaction to nearby poop; avoid incessant repeat comments.
- Acceptance: no softlocks, no required elaborate English, mood recovery tested, prerequisite scene-jump checkpoints updated; old saved states migrated safely if new flags are introduced.

### Phase 4 — Language engine and temporary AI training
- Define one action/target schema with optional recipient, object, modifiers and context. Simple target words should remain sufficient; distinguish actual commands from negation, questions, incidental speech, ambiguous and hypothetical commentary.
- Fix observed gaps: "punch the boxes", "here's the key"; preserve successful multi-object commands ("open all the boxes") and robust recognition corrections. Treat accidental commands embedded in developer commentary as regression cases.
- First use AI in shadow mode on authorized development playthroughs, compare structured candidates with deterministic outcomes. Consider validated fallback control only after review. The existing engine alone enforces allowed actions, prerequisites, state transitions and animations.
- Capture recognition alternatives, raw recognized text, deterministic and AI decisions, outcomes, and errors; no raw audio by default. Keep the AI off switch. Human-reviewed examples become rule updates and regression tests.
- Acceptance: no invalid state transitions, compare match/false-positive rates against recorded examples, preserve deterministic-only play, and measure when AI interpretation can be removed.

### Phase 5 — Achievement presentation and collection
- Redesign the existing secret/achievement splash as a compact royal-treasure-style notification: deep ocean-blue or muted dark panel, restrained gold rim, light high-contrast text, unmistakable icon, title, short achievement category. Do not use pale lettering on a yellow background.
- Give every achievement (including existing humour, trick and exploration discoveries) its own original small SVG emblem/logo with a consistent visual family, distinct silhouette and sensible size. Reuse the same icons in notifications, collection book and completion view.
- Keep the splash short and non-blocking, avoid obscuring actors/objects; queue successive unlocks, respect reduced motion, preserve the existing discovery sound/animation only where it helps. Test readability at phone and desktop sizes.
- Add grammar achievement detection separately from action matching: polite requests, want + infinitive, third-person singular (3인칭 단수), starting with the bedroom door. One action can accept different constructions; do not penalize short valid commands.
- Build an achievement book with story, language, humour/exploration categories, earned/locked states and optional hints, separate collection progress from story completion. Ensure opportunities to replay interactions and collect medals without corrupting story state. Names, icons and medal criteria remain proposals until approved.
- Acceptance: each defined achievement has an icon, text contrast is readable, one-time unlocks are persisted, repeated legitimate commands can earn different language achievements, and normal story completion is unchanged.

### Phase 6 — Integration, replay and balancing
- Playtest the whole mission as a beginner and a completionist. Include missed commands, negation, multi-actions, NPC hostility/recovery, reading overlays, map navigation, item inspection, achievement chains and save/resume.
- Compare authorized transcripts before/after each engine change; add deterministic regression cases rather than guess user intent.
- Keep story missions as data and shared behaviours reusable; identify what needs a second adventure rather than adding hardcoded exceptions to Mission 01.
- Track story completion separately from optional achievement completion. Continue incremental UI polish and prepare to remove temporary AI once evidence supports it.

## Open decisions
- Whether AI should only suggest in shadow mode at first or execute validated fallback actions.
- Which recognition and dialogue data to retain and for how long; authorized cloud diagnostics versus local export.
- Which achievements are visible in advance and which are secret.
- How to distinguish a request, a statement, negation and a story question.
- Whether returning to the menu starts a fresh run or continues by default.

### Implementation log — first increment
- V2 depth ordering and shared NPC approach spacing implemented; original game preserved.
- Compact high-contrast royal achievement splash with themed SVG medals and queued notifications implemented. Medals use themed pictograms, palette and engraving variants; individually hand-drawn unique artwork is still a polish task.
- Browser visual verification remains required.

### Implementation log — second increment
- V2 letter and map inspection overlays, validated map travel, clickable inventory, and collective box-punch reactions implemented.
- Octopus awakening, apology and movement separated; legacy unlocked cave saves migrate. Messenger insists on delivering the letter. NPC anger flags, pirate retreat reaction and nearby poop comments added. Shark bite animation is still a polish item.
- Original mission remains unchanged. Browser and live microphone testing required.

### Recording reliability correction
- Keep persisted V2 authorization independent of the original game after successful inheritance. Preserve explicit V2 opt-out. A missing or invalid credential is visibly labeled as local backup, with a restore control outside the hidden settings; do not report cloud sync until acknowledged by the server. No public credential or unauthorized student recording.

### Latest playtest and story-first interface (20:39–20:45 KST)
- Cloud confirmed 148 events / 39 recognition events. Letter/map inspection, apology and octopus move, and final crown return completed.
- Remove the gameplay dashboard header; put narration in a connected story dock; short onscreen NPC speech in cream speech bubbles, with dock retaining text for accessibility and longer narration. Small menu opens progress/settings; mic controls below scene.
- Further playtest feedback: box occlusion, contact animation, clickable map landmarks, octopus movement behind Pigfish, crown fit, royal guards/game-over. These are addressed in the next increment.

### Latest playtest corrections — implemented in V2
- Box and small prop depth offsets, closer contact animation followed by normal interaction spacing, octopus moves to a persistent background position rather than vanishing, crown coordinates adjusted to the hand-authored king sprite's head.
- Five clickable map landmarks; currently permitted travel uses existing mission actions. Locked and current locations explain availability instead of bypassing prerequisites.
- Punching the King before completion triggers a two-guard escort and game-over overlay. Retry palace retains the crown; restart uses existing reset. Guard art is a first-pass SVG.
- Common development-commentary phrases excluded from command recovery while recognition logs remain available; narrow deterministic filter, not general AI intent detection.
- Code-level validation only; visual tuning of contact, bubbles, guard animation and crown placement requires live play.

### Royal guard character
- Royal crab guard: armoured navy-and-gold helmet, burgundy royal trim, crown breastplate, broad pincers and stern brows. Shared vector geometry is used for editable SVG and animated raster frames.
- Added to character workshop and art viewer (base, idle, walk, arrest, escort, salute, talk, blink, angry). Palace arrest reuses the same guard assets. Workshop draft edits remain local until published as code.

### Game-over controls correction
- Game-over overlay moved outside the non-interactive scene art layers. Retry and restart invoke their own reset paths, clear action/animation locks, preserve or reset mission progress respectively, and resume voice only if it was active before capture. No second confirmation on the explicit game-over restart button. Cloud authorization and transcript queues remain untouched.

### Achievement book and first grammar medals
- Persistent per-device collection, separate from current mission progress; old saved secrets imported and story restarts keep collected medals. No changes to cloud recording.
- Opening menu, game menu and completion screen link to the collection. Story/language medals have visible hints; undiscovered optional interactions remain secret. Duplicate awards do not repeat the splash.
- Bedroom door accepts three independent grammatical constructions (polite requests including `Couldn’t you open the door?`, want + to, third person singular). Repeat a successful door request in the bedroom to collect another medal without replaying the animation. Basic `Open door` still progresses, and sleeping prerequisite remains. Exact recognized wording is checked, not a generic grammar grader.
- Five story milestones award medals on successful engine actions. Test jumps do not automatically grant them. Collection is local, not a cross-device account service.

### Latest recorded playtest — 21:28 onward, 6 December
- Messenger now responds appropriately even after the letter is read: crown is still missing and the adventure matters. Explicit development-commentary phrases are ignored, still retained in authorized transcript.
- Collective item pickup: `collect all the items`, `collect the key and the sock`, repeated verbs and polite forms. Only visible available pickups, using existing validated mission rules; inaccessible named items produce a useful response rather than silently collecting the wrong object.
- V2-only narration interruption: skip button during interruptible narration, plus browser speech recognition during narration when enabled. Recognized playback echo is filtered, unclear commands do not cancel speech, valid commands are queued until the current action/sequence completes and revalidated in the current scene. Final celebration/guard capture remain non-interruptible. Browser playback echo cancellation varies by device; live test needed. Other games retain the existing half-duplex behavior. Cloud consent and recording unchanged.

### Blind playtest handoff — gameplay and feedback
- Six synthetic UI-only testers; not a ten-round completed study or real student evidence. Exact reproduced movement, colour shorthand, offered sock and help-the-King phrases now resolve before generic movement. Cave through-requests respect awakening, apology, movement, lock and crown prerequisites.
- Latest submitted text echoes even if unrecognized; separate command feedback explains blockers and provides a concrete next command. Escalated hints provide an actual state-specific command. Clicking unread letter in bag uses the real read action. Menu separates new/continue from voice/typing. Original game unaffected. Browser acceptance checks remain required.

### Blind QA transcript isolation
- Each fresh adventure receives a UUID. The tab keeps its active ID across reload, and current-run progress, recorder and upload outbox use run-specific local keys. Fresh starts/restarts rotate the ID; palace retry/continue retain it. Same-origin tabs starting distinct runs no longer overwrite each other. Legacy mixed data is exportable separately, never merged into a new transcript.
- Dedicated feedback form explicitly saves a feedback event to the current run even if continuous recording is off; cloud upload requires active authorization. Current and archived run selector, counts/last-save refresh on open, copy fallback and download filenames. Cloud session UUID aligns with adventure ID; previously authorized queued uploads are retried separately. No new authorization, credentials or database policy changes.
- Local storage and browser permission remain browser-dependent. Test with separate tabs and reload; copied/duplicated tabs that intentionally continue the same active run are not independent new adventures. Legacy mixed data cannot be safely separated retroactively.

- Archived upload retry is restricted to retired runs owned by the current tab, preventing a new tab from writing another live tab's pending queue. Runs started before ownership tracking remain exportable; their queues are not automatically retried from another tab. New recording session metadata now reflects the fresh bedroom state.

### 22:20 playtest — conversation and language
- Natural NPC greetings, follow-up answers, character names, mission questions, gratitude, apologies and farewells. Character-specific responses reflect story and angry/friendly state. Exact dismissal after `I don't care about the King` is recognized without weakening general negation protection. `Get out of bed`, letter questions, move-over requests and cave-entry intent accepted. Mixed cave request plus greeting prioritizes the actionable request.
- Grammar awards use explicit rule-aligned sentence patterns across scenes; four new conversation medals. No grammar gate or general AI service. Crab reacts angrily, lunges briefly and Pigfish retreats; apology clears the mood. No violent injury. Live playtest remains required.

- Shark's new `putSock` pose is shared with the animation viewer. The offered sock moves to the bare fin while the pectoral fin moves; the second sock remains fitted afterward. Triggered once on successful sock handover, before the shark's thank-you line. The animation is a first-pass vector motion, not yet visually reviewed.
- Short courtesy replies after narration ends (e.g. thank you) are no longer suppressed just because they overlap with the previous spoken line. Active narration echo protection remains enabled. Browser acoustic behavior still requires live testing.

### Chatty-player handoff, rounds 11–15
- All five synthetic typed players finished; no claim of voice validation. Explicit clause planner supports commands before/after harmless chatter, repeated action phrases, clear handover/permission requests, and sequential story actions. Matching uses anchored scene-specific grammar, not arbitrary substring keywords. Negated, quoted and hypothetical action clauses are excluded; actual engine readiness is rechecked before each action. No inventory or locked-door bypass.
- Common duck, food, treasure-map and crown questions receive short authored asides. Clipboard export always exposes JSON, and the message distinguishes accepted write from independently verified clipboard contents. No new cloud permission.

- Side-question fallback is available for voice as well as typing, and explicit crown questions can receive a short response before the finale. Clause detection also handles a few common punctuation-free speech continuations. Additional state-machine regression checks verify multi-step letter reading, cave permission, key and crown handover prerequisites. This remains bounded authored parsing rather than free-form AI; ambiguous utterances can still need clarification.

### 22:46 playtest personality fixes
- Closed-door messenger now has an anchored speech bubble and greets Pigfish after waking. Angry messenger's narrowed eyes and brows persist while speaking using combined angryTalk pose.
- Direct rude octopus demands (including censored profanity in a clear move demand) trigger an angry refusal, not scene travel. Apology clears the mood; lock and palace progression check anger. Polite and ordinary short commands remain valid. Explicit scream/yell/loud noise and recognized nonlexical screams wake her; no added audio capture or microphone amplitude sensing.
- Added bounded recognition for `look in all the boxes`, `get out of bed` with playful insult, crab/crap actor repair, cave destination, and development commentary filtering.

- Redesigned sock dressing as a hand-authored articulated fin reach, cuff grasp, slide and release. Shared sock geometry moves with the gripping fin; no detached floating sock. Added reversible cosmetic remove/put-on commands and poses; inventory ownership and map eligibility unchanged. Both sock count and post-animation appearance persist. Reduced-motion mode uses final frame. Character viewer shares updated atlas. Code-level geometry checks only, visual quality requires player review.

### Beginner chatty rounds 16–18
- Scene-scoped beginner phrases with missing articles, simple pronouns, repeated words and short explanations map to validated mission actions. Quiet/sneak proposals receive an explanation without waking the octopus automatically. Passage requests while asleep, angry, locked, open or holding the crown receive appropriate state-specific responses. The octopus's permission line identifies the key step, rather than saying the door is already passable. Feedback remains local unless authorized; status no longer describes a never-authorized session as synced.

### Alternative routes and physical item recovery
- V2 swallowed items land as persisted scene objects, not bag contents. Voice/typing or tap collects them; original spawn is suppressed while a ground item exists. The player can eat the recovered object again; no duplication. Essential dropped keys are protected against accidental forward abandonment. Existing original-version behavior unchanged.
- Poop the sock near the shark (or explicitly `poop the sock in front of the shark`): he notices, swims over, claims it and becomes distracted, revealing the map. The child can take the map and advance normally or use `sneak past the shark` to collect the map and make a quick exit. No real-time deadline; prerequisites are still checked. `Sock Surprise` is awarded only after leaving via the alternate route. `Second Chance` is awarded on physical recovery. New hidden Alternative Routes book category and distinct medallions. Visual verification pending.

- Optional `Quack Distraction` cave route: showing/squeaking the collected rubber duck wakes and distracts the guardian, who moves aside to investigate. An angry guardian still requires an apology; unlocking and taking the crown are still necessary. Award is earned only on reaching the palace. Named poop commands eject the requested swallowed item, never another item. Ground recovery hints prioritize real objects; earned route book entries reveal descriptions. The shark's surprise mode persists during the surprised speech.

- 23:28 playtest: both `poop the sock` commands succeeded but landed at x=12, outside the old 37-unit shark detection radius. Shark now notices his missing sock anywhere on the ship; named and ordinary poop commands automatically approach him when the sock is swallowed. Continuing a saved ship scene with the missing sock already on the floor also runs the discovery sequence. Added explicit noticed/claimed diagnostic events. This does not require replaying the earlier scenes.

### Direct cheat-mode scene navigation
- Add `?cheat=1` to V2 URL for an always-visible five-scene selector and replay-current-scene button. Each click restores the scene's starting state with prerequisites and the optional rubber duck for alternate route testing. Persistent achievement collection is not reset; playtest transcript records scene jump. Ordinary URL has no extra toolbar. No new cloud permissions.
