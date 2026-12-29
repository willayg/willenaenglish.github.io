# Phonics Genius

Open `/students/phonics-genius/` on the students site. The guest experience uses no student account, database, homework, reward or dashboard writes. Play the first world with sound enabled. The first tap starts the recordings.

* The opening map follows S, A, T, P, Letter Run, at, sat, tap, pat and Word Hunt. The avatar island resumes the next lesson or challenge. Tap any stop along the bottom to replay it. The arrows turn pages. Guided play returns to the map after each reward.
* Letter sounds skips straight to listening practice. Words includes individual building lessons and a whole-word listening review. Earlier Jewel Hunt scores remain separate under the original letter-based review ID in classic mode.
* Letters and Words open individual levels directly. Bunny Fox waits for a tap, leaps onto the selected orb and travels through a portal. Pigfish swims automatically and waits at each fork. Tap the guide on a selection screen to preview all visible sounds or words. Tap a letter, picture, jewel or whole word. The headphones repeat the cue. Tap the player badge in the corner to swap between Bunny Fox and the saved avatar.
* Each child has a local profile. The device sound switch is shared. The existing `willena-phonics-genius:v1` record keeps its profile IDs, avatar settings, learned letters and runner/swim flags. Completion counts live under stable module IDs in each profile's mastery map. Reordering the course never reassigns a score. Clearing browser data removes these local profiles.

## Content and progression

The R2 catalogue in `phonics.js` separates alphabet names, 96 sound records, illustrated examples and segmented words. The group name distinguishes short and long vowels, consonants, digraphs and initial/final blends. Example-word recordings demonstrate a sound in context. They cannot be used as isolated segments. Supply the intended spelling and recording for each unit of a word, e.g. `makeWord('ship',[['sh','digraph_sh'],'i','p'])` after verifying its whole-word recording.

In `modules.js`, letter, sound and word objectives are independent of level numbers. In `course.js`, configure an ordered array of module IDs and review objects. The optional `?course=vowels` example starts with A, T and at, using the same saves. For future sets use IDs such as `sound:short_a`, `sound:long_a`, `sound:digraph_sh` or spread `familyIds('initial_blend')`. Include contrasts with different spellings and audio. Only the first world's letters and words have been curated for play. The remaining worlds are planning data.

## Ownership and verification

The old runner and swim loops independently generated rounds, graded and handled movement. The same hearing task now runs in both places. `journey.js` owns prompts, hints, input, timing and cleanup. `trail.js` adapts the inline Worlds Beyond spelling and cave mechanics to guest play. The course supplies each sound and blend task. The previous movement and menus remain available with `?classic=1`. `runner.js` and `swim.js` retain the distinct jump and swim motion, Sprite Studio and Royal Delivery art. Neither the signed-in Worlds Beyond practice pipeline nor Royal Delivery's quest state can safely own guest progress. The app consumes existing HUD, round listening styles, headphones, character art, published animation decoder, student effects and reward display directly. Reward stars are local feedback only.

Use `node course.test.mjs` for catalogue, route, word segmentation and save regression tests. Use `qa.html` on the same origin to exercise the responsive game at different sizes. The preview uses the current browser's local profiles. Check rotation, hints without audio, prompt cancellation, repeated taps, switching players and saved avatar changes. No audio or images are generated at runtime.

## Sound map

Open Sound map to explore the alphabet, nine recording families, blending and first-world practice. The map uses the catalogue family IDs and reports each child's saved mastery independently from the guided route. Example-word entries play complete recorded words. In Words → Blending, the individual sound sequence and the onset plus “at” sequence use separate objectives. The latter plays the existing “at” recording as a whole chunk. No recording is synthesized or sliced.


## Future long-vowel adventures

See [Long Vowel Adventure Concepts](./LONG_VOWEL_ADVENTURES.md) for Magic E transformations and the reusable vowel-team bridge mechanic, including existing audio assets.


## Twin Vowel Islands — The Broken Bridge

Open `twin-vowel-islands.html` or Sound map → Long vowels → Twin Vowel Islands. This adventure now extends the Forgotten River's original desert scenery using the **same `realm-hunt-v2.js` hunt engine, HUD, sound and finale**. Search for ten carved stones across the desert (twenty reusable locations); Bunny Fox starts at the bridge and demonstrates finding, carrying and placing the first stone. After that, only one correct carved stone appears at a time alongside five wrong vowel-team distractors; each correct stone must be carried back and placed before the next appears. The 1400-world-unit gorge is too wide for the ordinary jump. Each collected stone flies into its socket, and woven vines grow into sagging U-shaped supports around the masonry; only the completed bridge and the far plateau are navigable. Cross to the destination gate to finish. Save state preserves each collected stone, placed count and position per local profile. `bridge-stone-world.js` owns authored geometry, block rendering and learning content; `bridge-opening.js` supplies short narration. `qa.html?game=bridge` isolates test progress. The earlier stationary bridge prototype remains in Git history, and its audio is reused.


## Windcliff Peaks — consonant blends

Open `windcliff-peaks.html` or Sound map → Start blends / End blends → Windcliff Peaks. Five connected sections (19 missions, 27 choices): hear the initial blend, jump onto each of two initial consonants, build final blends, recognize complete spoken words, and open the summit gate from picture clues. An animated wind lift moves Bunny Fox to each new cliff after correct answers. The separate `windcliff-data.js` course uses the existing isolated consonant recordings and complete example-word recordings without treating the latter as isolated blends. `windcliff-art.js` draws the bounded vector world; `windcliff-peaks.js` uses the shared published Bunny Fox sprite and audio engine. Progress is local to the active guest profile; `?stage=1..5` enters a separately saved stage preview. No production learning records are modified.


## Whispering Woods — digraphs

Open `whispering-woods.html` or Sound map → Digraphs. Five continuous sections: six isolated grapheme sounds (both pronunciations of th and ck as /k/), three-phoneme word construction, missing-digraph seed carrying, floating alien spore word rides, and picture-first reading at the voice tree. Uses the existing shared sprite, HUD, speech engine and guest save. Stages can be previewed independently with `?stage=1..5`. The six isolated prompts reuse the phonics catalogue; full words prefer known Bunny Fox entries and otherwise use existing Word Genius audio. No production learning records are modified.


## Lost Isles — additional vowel teams

Open `lost-isles.html` or the Living Tree → Long vowels → Lost Isles. Five continuous island sections practise igh/ie, ue/ew and the distinct OO sounds in *book* and *moon*: sound recognition, carry-back stones, moving lily pads, segmented word locks, and picture/word recognition. The active child's randomized run, progress and errors are saved locally; the final accuracy rating (one to five stars) and completion are recorded in the shared achievement ledger. Stage previews have isolated saves. The restored island garden unlocks after completion. The local Turtle King narration and Bunny Fox readings use 32 verified R2 clips. No school accounts or database writes.


### Authenticated preview rollout

All adventure entry points now use the existing Willena sign-in. There is no class restriction and no student-dashboard link. Previous local guest profiles are kept but cannot be used as signed-in progress. Staff can play locally without school rewards. Lost Isles is the first server-backed reward realm: 2 points for a correct newly mastered question, 0 for wrong, unlimited retries, best 1–5-star accuracy rating. The database validates ordered answers, isolates accounts, and writes to Willena’s progress sessions and attempts. Preview stages do not issue school rewards. Further worlds will use the same catalogue/RPC and reward adapter; their local gameplay remains intact.
