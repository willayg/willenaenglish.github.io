# Pigfish Adventures — The Eight Seals

## Concept
A reusable Sentence Genius adventure set in the Crystal Caverns. A shark has discovered an ancient treasure door but cannot open it without eight magic sentences. Pigfish must explore the caves, collect the correct sentence fragments, return them to the shark and reconstruct each sentence.

## Existing environment
Reuse the current playable cave system in `students/pigfish-adventures/royal-delivery/caves.html` and `caves.js` on the `students` branch of `willayg/willenaenglish.github.io`. Preserve the swimming physics, camera, collision mask, secret passages, wall-mounted crystals and local lighting. Keep tunnel entrances unobstructed.

## Mission flow
1. Pigfish meets the shark beside a massive stone door bearing eight unlit seals.
2. The shark introduces the problem and tells Pigfish which fragments to collect for the current magic sentence.
3. Pigfish explores the caves. Correct fragments and plausible distractors are distributed among chambers and passages.
4. Pigfish returns to the shark with the collected fragments. The shark checks the delivery; incorrect or missing fragments must be corrected before proceeding.
5. The student unscrambles the correct fragments into the original sentence.
6. A correct sentence activates one seal. Show magical energy travelling from the sentence to the door.
7. Repeat until all eight seals are activated.
8. Open the door and allow Pigfish and the shark to enter the treasure chamber.

## Educational content
- Select eight sentences from the student's assigned Sentence Genius book and unit.
- Reuse the existing canonical sentence fragments and answer validation where possible. Inspect the existing Sentence Genius implementation before integrating; do not invent database tables or content IDs.
- Preserve original wording, punctuation and capitalization.
- Use plausible distractors drawn from similar vocabulary or grammar structures. Ensure the correct fragment set is always obtainable.
- Example target: `My brother usually plays football after school.`
- Example fragments: `My brother` / `usually` / `plays` / `football` / `after school`.
- Example distractors: `My brothers`, `yesterday`, `play`, `basketball`, `before school`.
- Use hardcoded sample sentences for the initial standalone prototype only. Do not modify live curriculum data.

## Shark and door
The shark is large and intimidating but comically incapable of opening the door. He is frustrated with the door, not the student. He occasionally bites, rams or shouts at it. His excitement increases with each successful seal. Reuse an existing shark asset where suitable; give the mission shark a distinct silhouette or accessory.

The door should be embedded in a substantial cavern wall, with eight individually animated seals. It remains closed until all eight sentences are solved. Keep the shark and door in a consistent location that students can return to easily.

## Exploration and collection
- One active sentence at a time; show collected fragments in a compact inventory.
- The shark's collection instructions are available again on return. Initially present them clearly; optional memory-only difficulty can be added later.
- Do not immediately reveal whether a collected fragment is correct. Allow students to discard unwanted fragments and retry deliveries without losing completed seals.
- Place early fragments near the mission hub; progressively use deeper chambers and secret passages.
- Avoid placing required fragments inside inaccessible rock, crystal formations or blocked tunnels. Verify every required pickup has a traversable route from the hub.
- Secret passages can provide shortcuts and optional discoveries. Never require guessing an invisible entrance without a clue.
- Keep completed seals and collected progress when moving between areas or reopening the mission. For the prototype, local session persistence is sufficient; integrate shared student progress later.

## Sentence assembly
On successful delivery, open a mobile-friendly sentence assembly panel. Shuffle the collected fragments and allow tap-to-place, tap-to-remove and reorder. Pause swimming while the panel is open. Validate against the canonical sentence. Incorrect attempts should permit retry without recollecting the correct fragments. On success, close the panel and play the seal activation sequence.

## Finale
After the eighth seal, briefly shake the cavern, illuminate all seals and nearby crystals, and slowly open the stone door. Use a controlled camera pan to reveal a large hidden treasure chamber containing gold, gemstones and chests. The shark swims inside with Pigfish and shares the treasure. Return control to the player for exploration. Avoid excessive screen shake or flashing.

## Implementation phases
1. Build the shark mission hub, door, eight seals and treasure chamber in the existing cave environment.
2. Implement one complete sample sentence loop: instructions, exploration, inventory, delivery, assembly and seal activation.
3. Extend to eight sample sentences, progressively deeper placement and persistent mission state.
4. Implement the door-opening finale and treasure collection.
5. Integrate real Sentence Genius book/unit content and existing reward/progress systems after verifying their contracts. No live rewards during prototype testing.

## Acceptance checks
- All eight sentences can be completed on a touch-screen phone.
- Correct and incorrect deliveries behave as intended; no softlocks or duplicate seal activation.
- Every required fragment is reachable; secret passages and ordinary entrances remain navigable.
- Camera, lighting and swimming remain smooth, including near the mission hub.
- The treasure door opens only after eight correct sentences.
- Existing ocean, palace and other Pigfish Adventures modes remain unchanged.

## Open decisions
Exact shark dialogue, treasure rewards, final difficulty rules, and production curriculum integration are not yet approved. Use reversible prototype defaults and do not change live assets or student records without approval.
