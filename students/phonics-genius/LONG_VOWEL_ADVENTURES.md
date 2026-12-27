# Phonics Genius — Long Vowel Adventure Concepts

**Status:** Magic E Planet is a three-encounter prototype on the shared exploration engine, with cap→cape gliding across a real gorge, kit→kite lifting to an upper ledge, and pin→pine growing a traversable alien branch. It uses existing Bunny Fox recordings and explicitly tests the short and long spellings before each power is unlocked. Twin Vowel Islands was implemented and deployed December 27, 2026 (KST). Its initial six-word adventure was completed in real browser QA on portrait phone, landscape phone and tablet layouts; reload/resume, repeated E, explore, and the finale passed.

The aim is to teach reading through a physical change in the world, rather than placing phonics quiz choices on an unrelated platformer. These are two separate adventures that can share one learning and movement engine. Bunny Fox is the lead character.

## 1. Magic E — The Kingdom of Transformations

### Learning objective

A final silent e often changes a short vowel to a long vowel in a consonant-vowel-consonant-e word. Show both spellings and pronunciations so the child can hear and see the contrast. The final e is not pronounced. Teach this as a useful pattern, **not** an unconditional rule; exceptions such as *have* and *give* can wait until later. Long e is primarily taught in the vowel-team adventure.

### Core loop

1. Bunny Fox encounters an ordinary word and its object or action.
2. The child hears the short-vowel word. The word's letters are visible, with room for a glowing E.
3. Bunny Fox collects the silent E orb and brings it to the word or transformation pedestal.
4. E joins the word. A resonant energy wave highlights the changed middle vowel; play the long vowel and then the whole new word, never a separate final-E sound.
5. The object or scene transforms and opens a new route. Let the child use the resulting power, not just watch a quiz reward.
6. Separately, give the child a listening choice between the old and new spelling (and later a mixed review) to verify that they learned the distinction rather than always collecting E.

### Example transformations

| Short | Long | Visual payoff / potential use |
| --- | --- | --- |
| cap | cape | Hat becomes a cape that lets Bunny Fox glide across a gap. |
| kit | kite | A kit unfolds into a kite; wind carries Bunny Fox upward. |
| pin | pine | A pin becomes a pine tree, providing a route or branch. |
| cub | cube | A friendly cub becomes a playful magical cube that can slide or weigh down a switch; keep the animal unharmed and playful. |
| tap | tape | A tap becomes a roll of tape; a reusable binding/repair action. |
| hop | hope | Abstract contrast: use audio and a magical light, rather than forcing a misleading object illustration. |
| cod | code | A fish becomes a glowing code/gate clue; suitable for a later, more advanced pair. |
| cut | cute | Useful sound contrast, but not every pair requires a bespoke power. Use simple expressive animation if appropriate. |

The examples are suggested, not fixed. Prefer common, easily illustrated words and sensible pronunciations. The recorded pairs support long A, I, O and U; introduce long U with clear /juː/ examples such as *cube* and *cute*. Do not force a contrived magic-e pair for long E.

### Make the idea reusable

The distinctive transformation is what makes this fun, but creating entirely new game logic per word will not scale. Use a data-driven effect system:

- A word pair stores spelling before/after, vowel sound IDs, verified whole-word audio, object SVG/sprite references, a power/effect ID and optional parameters.
- Implement a small number of reusable actions: **glide**, **fly/lift**, **grow a route**, **move/weight an object**, **freeze/unfreeze water**, and optional **repair/open a gate**.
- A pair may use a simple morph animation or a generic glow plus word audio where bespoke artwork has little value. Do not make every word a new physics system.
- Keep progression and phonics validation independent of the effect. A power is earned only after a correct response, not simply from touching the object.
- Start with one polished encounter, preferably *cap → cape*, then use the same architecture to add *kit → kite*, *pin → pine* and the other pairs.

## 2. Twin Vowel Islands — Build the Bridge

**Implemented, revised direction:** `twin-vowel-islands.html` now uses the shared `sleeping-forest.js` exploration engine and extends the Forgotten River desert with a waterfall and 1400-unit gorge. Ten deliveries use fixed sandstone locations and etched vowel teams; Bunny Fox demonstrates the first stone near the bridge; then discover a single matching stone among five distractors using the whole-word cue, carry it to the bridge foundation, and place it before the next mission appears. Each placement animates the actual stone flying into its socket and growing the next portion of the living U-shaped vine bridge. The far bank cannot be reached until every block is laid. The previous small stationary orb prototype was superseded. Keep the original two-orb assembly mechanic as an option for future beginner activities; this chapter is intentionally a more challenging find-and-build adventure.

### Learning objective

Some vowel teams make one long-vowel sound despite having two written letters. Teach the grapheme as a whole unit, not two isolated vowel sounds joined by guesswork. Begin with predictable examples:

| Sound | Team | Example |
| --- | --- | --- |
| long A | ai, ay | rain, play |
| long E | ee, ea | tree, leaf |
| long O | oa, ow | boat, snow |

Later extend the data to common long-I and long-U patterns as appropriate. Alternative sounds such as *cow* versus *snow*, *bread* versus *bead*, and less regular spellings belong in a later Trickster Forest, not in the beginner core game.

### Core loop

1. A broken bridge spans a beautiful ravine or island chain. The child hears a target word (e.g., *boat*).
2. A brief mission card shows the word once. The child finds the relevant team letters (O and A) as two orbs in the world. The rest of the word can already be shown in a frame, e.g., b __ t, to focus on the intended grapheme.
3. Bring the two orbs to a joining point. They float together, resonate and become one larger glowing **oa** orb. Play the /oʊ/ sound and the word *boat*.
4. The combined orb changes into a real bridge section. Bunny Fox can cross it. One completed word creates one section; several words build a continuous bridge to the destination.
5. Progress is visible in the environment itself. The child hears another word and continues building. At the end the bridge becomes fully alive with light, plants or other scenery, then a short themed celebration.
6. Later review the team in a new context: hear *rain* and choose between *ai* and *ay*, with carefully selected words and distractors. Avoid arbitrary same-sound spelling quizzes until the relevant word has been taught.

### Make the bridge reusable

- The bridge is a modular world object with N sockets, not a different drawing or level per word. Each solved learning objective unlocks exactly one segment.
- Separate orb inventory, grapheme assembly, learning validation, bridge placement and movement. The exact same system can be reused for digraphs, consonant blends, word families, sentence construction or other games.
- A grapheme module supplies ordered letter IDs, audio for the complete grapheme, whole-word audio, distractors and difficulty.
- Reusable bridge segment styles can include stone arches, crystalline beams, grown branches, ice or stepping platforms. Choose by realm theme; each should feel physically connected to the landscape.
- Permit revisiting earlier sections. Wrong combinations gently dissipate or return to their positions without deaths, countdowns or forced restarts. Never accidentally consume an orb just because Bunny Fox passes it.

## Shared art, gameplay and architecture

- Stay within the existing `willayg/willenaenglish.github.io` repository on branch `students` under `students/phonics-genius/`.
- Inspect `sleeping-forest.js`, the environment modules (`river-world.js`, `frozen-world.js`), `word-portal.js`, `trail.js`, `gorge.js`, `runner.js`, `phonics.js`, `voices.js`, `modules.js` and `course.js`. Reuse the relevant established movement, sound, local-profile and course infrastructure. Do not copy or fork the whole engine for each realm.
- Keep phonics modules and mastery IDs independent of course order, so the experiences can align with different phonics textbooks.
- Composed, handcrafted-looking vector art: restrained colour, deliberate silhouettes and coherent planes inspired by the Willena / Monument Valley direction. Do not simply reskin the same landscape or scatter polygons. Integrated objects, natural depth/occlusion, no floating architectural clutter. Each realm has its own visual payoff and themed ending.
- Mobile-first, no scrolling in gameplay, touch-friendly, minimal words, existing Poppins font and custom SVGs. Use authored Bunny Fox assets and existing audio rather than emojis or expensive new raster illustrations. Keep narration short and skippable; the child should be able to play by listening and exploring.
- Retain the softly guided approach: no lives, failure timers or punishments that reset progress. Use sound, subtle hints and visible environmental transformation.
- Verify phone portrait, landscape and tablet. Check each answer path, audio file/voice, cancellation, replay/progress persistence, wrong-answer behaviour, accessible controls, and no effect on school/student records.
- Work incrementally: a genuinely playable prototype of the first encounter in each concept is a better starting point than a huge new course.

## Existing audio and assets (do not regenerate)

All recordings below were generated using the registered Bunny Fox voice and ElevenLabs `eleven_v4`, published to R2 with unique names and byte-verified. Existing short-vowel words, *kite* and *cube* are already mapped in `voices.js`; isolated vowel phonemes are in `phonics.js`. The following seven whole-word clips and introduction were prepared for the Magic E concept, but are **not yet registered in the game**. Reuse them and add their catalogue entries when implementing.

| Word / purpose | Production R2 key |
| --- | --- |
| cape | `bunny-fox-phonics-word-cape--67deffe3b46e566c5c18ed4fd39b2e03f9757dfc04ffd48ab43da571676e735d.mp3` |
| tape | `bunny-fox-phonics-word-tape--517cce5353c30cecbf4c6f88c4a4a0b7a515e2c09a22faff16c701ad72d721ff.mp3` |
| pine | `bunny-fox-phonics-word-pine--ca15958fbb9639945c1e2f2df639d431cec7d2f1efdea833eb77d3b37584c016.mp3` |
| hope | `bunny-fox-phonics-word-hope--3ef6a44dc99cb9b0fe4b1550491820766ab87ca433cf83ecf9f38a8a1a5ad0c7.mp3` |
| cod | `bunny-fox-phonics-word-cod--1dd9417d21fa7215f3fba60531c76777de2ffea4ef55fae4dfabe8c03229104b.mp3` |
| code | `bunny-fox-phonics-word-code--01cf99d6383c9cca08524b5901bf940277cb417ad1a087d6622f139f3af79517.mp3` |
| cute | `bunny-fox-phonics-word-cute--68887cd1cb000c58c3ab7e28ddf4c0e8406a91a5440627fc092422fbb20feecd.mp3` |
| Intro: Find magic E! It stays quiet, but it can change the vowel sound. | `bunny-fox-phonics-magic-e-intro--607972338deba989aa6db91abeb162777736127a67d2f3d0206ab6b6aba6afb8.mp3` |

Provider-reported usage was **42 credits total**. No further generation is needed for these examples. For the bridge adventure, first use the Toolbox asset finder and the existing catalogue before generating additional words. The audio gateway is `https://get-audio-urls.willena.workers.dev/audio/`.

## Deferred ideas

- **Trickster Forest:** useful for later spelling and reading, where words that share letters may have different sounds or the same sound may have different spellings. Not a core beginner game.
- **R-controlled vowels:** a later teaching module for *car*, *her*, *bird*, *fork*, *turn*. No specific adventure mechanic agreed yet.


### Alien Planet: four physical set pieces (prototype 2)

The original two-button contrast is now an in-world listening hunt: three similar short words, three loose letter runes, carry silent E to the correct object, and hear the long-vowel result. The child must actually cross two gliding chasms with a wind pulse, hold to ride two kite updrafts, climb three real growing alien-pine limbs, and move a transformed cube onto its matching socket. The triangle socket repels the cube; only the square socket opens the final route. The previous prototype save is independent; this new layout uses its own profile save. Existing recordings are reused.
