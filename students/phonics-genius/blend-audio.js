// Isolated two-consonant clusters, distinct from catalogue example words.
// Bunny Fox voice; recordings chosen from direct phonetic generation or isolated natural word segments.
export const BLEND_AUDIO=Object.freeze({
  "bl": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6056a69a027ee3d244ae5dbe45d5cc4b1e64a579.mp3",
  "cl": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3b2d4192488f7ff131f5f8cdcd104e57d288a6be.mp3",
  "st": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-windcliff-st-isolated-v2--bd7fe729571a6f9a9b1c04a010eb63aaa96c4148753d77e0b5253b5e9317a104.mp3",
  "fr": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_22109574b84f76a118a4be6a38f69d9aeabf6dfe.mp3",
  "fl": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a0f83cb5df647890208a6760d874e425a12e343f.mp3",
  "dr": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-windcliff-dr-isolated-v2--a08ae5e1d9f8143ecd82d56ff3c079c051f7d34619889e8eecfedeab0551f6db.mp3",
  "sp": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-windcliff-sp-isolated-v2--f4e4bee1869a8d2ed769322324f5022bedc64253a3476a265548cc7c0bbf4cbe.mp3",
  "sw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_43c7c49183b85b9dc405d83930b29e04cb5d2cff.mp3",
  "nt": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_90e43c3831bd7f7b45ba2d11deeb416c0a15e68d.mp3",
  "mp": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-windcliff-mp-isolated-v2--5508eba8e5e0d2bef5d1968bb61982a07f2750848de446ba109121092a6f94d3.mp3",
  "nd": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d7c2698417d59fbb5509cd6ede11e8253c403896.mp3"
});
export const blendClip=blend=>BLEND_AUDIO[blend]||null;
