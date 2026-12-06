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

## Next increments (proposed order)
1. Opening menu and narration/listening state — implemented in current increment.
2. Agree on a simple action/target schema and validation; collect representative playtest examples with consent.
3. Prototype temporary AI shadow/fallback interpreter and review process.
4. Define first small grammar achievement set (door interaction), then add more scenes.
5. Build achievement collection and replay UX once rules are stable.

## Open decisions
- Whether AI should only suggest in shadow mode at first or execute validated fallback actions.
- Which recognition and dialogue data to retain and for how long; authorized cloud diagnostics versus local export.
- Which achievements are visible in advance and which are secret.
- How to distinguish a request, a statement, negation and a story question.
- Whether returning to the menu starts a fresh run or continues by default.
