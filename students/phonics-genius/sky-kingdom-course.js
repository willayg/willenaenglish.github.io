// Compound words introduce two spoken syllables before more complex syllable types.
// All whole-word and component recordings are verified existing assets.
export const SKY_GROUPS=Object.freeze([["sunset","daytime"],["cupcake","pancake"],["bedroom","classroom"],["popcorn"],["backpack"],["starfish"],["lighthouse"],["notebook","bookcase","bookshelf"],["airport"],["raincoat"]].map(Object.freeze));
export const SKY_DEFAULT=Object.freeze(SKY_GROUPS.map(g=>g[0]));
export const SKY_SYLLABLES=Object.freeze({"sunset":["sun","set"],"daytime":["day","time"],"cupcake":["cup","cake"],"pancake":["pan","cake"],"bedroom":["bed","room"],"classroom":["class","room"],"popcorn":["pop","corn"],"backpack":["back","pack"],"starfish":["star","fish"],"lighthouse":["light","house"],"notebook":["note","book"],"bookcase":["book","case"],"bookshelf":["book","shelf"],"airport":["air","port"],"raincoat":["rain","coat"]});
export const SKY_WORD_AUDIO=Object.freeze({
  "sunset": "https://get-audio-urls.willena.workers.dev/audio/sunset.mp3",
  "daytime": "https://get-audio-urls.willena.workers.dev/audio/daytime.mp3",
  "cupcake": "https://get-audio-urls.willena.workers.dev/audio/cupcake.mp3",
  "pancake": "https://get-audio-urls.willena.workers.dev/audio/pancake.mp3",
  "bedroom": "https://get-audio-urls.willena.workers.dev/audio/bedroom.mp3",
  "classroom": "https://get-audio-urls.willena.workers.dev/audio/classroom.mp3",
  "popcorn": "https://get-audio-urls.willena.workers.dev/audio/popcorn.mp3",
  "backpack": "https://get-audio-urls.willena.workers.dev/audio/backpack.mp3",
  "starfish": "https://get-audio-urls.willena.workers.dev/audio/starfish.mp3",
  "lighthouse": "https://get-audio-urls.willena.workers.dev/audio/lighthouse.mp3",
  "notebook": "https://get-audio-urls.willena.workers.dev/audio/notebook.mp3",
  "bookcase": "https://get-audio-urls.willena.workers.dev/audio/bookcase.mp3",
  "bookshelf": "https://get-audio-urls.willena.workers.dev/audio/bookshelf.mp3",
  "airport": "https://get-audio-urls.willena.workers.dev/audio/airport.mp3",
  "raincoat": "https://get-audio-urls.willena.workers.dev/audio/raincoat.mp3",
  "sun": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_1cf0b894a6b28e744196857b27e87ed2205cdb44.mp3",
  "set": "https://get-audio-urls.willena.workers.dev/audio/set.mp3",
  "day": "https://get-audio-urls.willena.workers.dev/audio/day.mp3",
  "time": "https://get-audio-urls.willena.workers.dev/audio/time.mp3",
  "cup": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-cup--a820cc1fd2c41cd5d975fc5ab9df10c7cf722928d46fba1e562b7666d09203df.mp3",
  "cake": "https://get-audio-urls.willena.workers.dev/audio/cake.mp3",
  "pan": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_1bebbbfdde1aacac7f68f835ba3b169f3f1754ca.mp3",
  "bed": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e0994d717b25f6c655e80a5cde25883267c4ba9b.mp3",
  "room": "https://get-audio-urls.willena.workers.dev/audio/room.mp3",
  "class": "https://get-audio-urls.willena.workers.dev/audio/class.mp3",
  "pop": "https://get-audio-urls.willena.workers.dev/audio/pop.mp3",
  "corn": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8c2134e2dc9102c9108d0cf512b371c0d7a9738b.mp3",
  "back": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_40bf9a1456f26dbb19be341f57ad975583b3261f.mp3",
  "pack": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f7c07f9c53f3bfd016c1b7c97289a5e78e6c3342.mp3",
  "star": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c4ede5c87ef6f6ee70264f1d80d68f19ff306c52.mp3",
  "fish": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_71f0c4056a8f123412ef41f5c1e37fc01bc45e17.mp3",
  "light": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_50d67fffcbd13b3419ce0bf6059f6b34bc868887.mp3",
  "house": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_32ed1d0d535dd03d3316b3e54b62d132399d9cbe.mp3",
  "note": "https://get-audio-urls.willena.workers.dev/audio/note.mp3",
  "book": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_506cfac760c2a6d92733a2be71d341f0835c452b.mp3",
  "case": "https://get-audio-urls.willena.workers.dev/audio/case.mp3",
  "shelf": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_453a12f223351ed2fcd5221ccf6545ce2d7cc44a.mp3",
  "air": "https://get-audio-urls.willena.workers.dev/audio/air.mp3",
  "port": "https://get-audio-urls.willena.workers.dev/audio/port.mp3",
  "rain": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-rain--66bad10dda303fe2faf21c849303c7ed848311fa083d73841f8df6be56801adb.mp3",
  "coat": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a6998cf26b72789cd5cc884651d1e230e93ffad1.mp3"
});
export const SKY_DECOYS=Object.freeze([...new Set(Object.values(SKY_SYLLABLES).flat())]);
