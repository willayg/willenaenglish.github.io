// Spell complete spoken words to distinguish vowel teams that sound alike.
// Existing verified Bunny Fox book clips are preferred, with verified legacy
// word recordings only where no dedicated Bunny Fox reading exists.
export const DUNE_GROUPS=Object.freeze([
 [
  "saw",
  "paw",
  "jaw"
 ],
 [
  "draw",
  "claw",
  "straw"
 ],
 [
  "cause",
  "launch",
  "autumn"
 ],
 [
  "coin",
  "boil",
  "soil",
  "oil"
 ],
 [
  "boy",
  "toy",
  "joy"
 ],
 [
  "out",
  "shout",
  "cloud"
 ],
 [
  "cow",
  "owl",
  "town",
  "now"
 ],
 [
  "house",
  "mouse",
  "round",
  "sound"
 ],
 [
  "brown",
  "crown",
  "flower"
 ],
 [
  "point",
  "enjoy"
 ]
].map(Object.freeze));
export const DUNE_DEFAULT=Object.freeze(["saw","draw","cause","coin","boy","out","cow","house","brown","point"]);
export const DUNE_WORD_AUDIO=Object.freeze({
 "saw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_605d9e9096b20daaaa7556fb8261ead230039d8e.mp3",
 "paw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_31c31facfd1170c00a70a152fc898ebce5dec96a.mp3",
 "jaw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d0185a68fc25312d8297bb10aa8bd4d8468ab8d6.mp3",
 "draw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3c8c8eccca0d1855ce6d60fac14e4edfa51e0a09.mp3",
 "claw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_cdd2c59ba6b0feba48e87117c5f5808212c8da40.mp3",
 "straw": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_941a4f2b2660855179dba9cb275636937ec9c75b.mp3",
 "cause": "https://get-audio-urls.willena.workers.dev/audio/cause.mp3",
 "launch": "https://get-audio-urls.willena.workers.dev/audio/launch.mp3",
 "autumn": "https://get-audio-urls.willena.workers.dev/audio/autumn.mp3",
 "coin": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_410dd7fed7c0cb17013b7d407896a02d133d4d6b.mp3",
 "boil": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_13878cee1facf4e17c44062fef46ebf91d5e6ff5.mp3",
 "soil": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_ed460f1d2bb9dc05d9956c55441b584bd54daa06.mp3",
 "oil": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_f1ca00e500fe9794ae7ae52c1876654917009905.mp3",
 "boy": "https://get-audio-urls.willena.workers.dev/audio/boy.mp3",
 "toy": "https://get-audio-urls.willena.workers.dev/audio/toy.mp3",
 "joy": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_81af2660091a910f60092cbd4b4529c9b970ec65.mp3",
 "out": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7027b0ce6eb609e4e7e9612f17afba8df0322512.mp3",
 "shout": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d4e33ca34b77f7cced096c715f22101995e343e9.mp3",
 "cloud": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_bffcdaa806890ceefc518d8f4529fdde67653018.mp3",
 "cow": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3039cfe21f6fe150dbe701596409b74eab38c4f1.mp3",
 "owl": "https://get-audio-urls.willena.workers.dev/audio/owl.mp3",
 "town": "https://get-audio-urls.willena.workers.dev/audio/town.mp3",
 "now": "https://get-audio-urls.willena.workers.dev/audio/now.mp3",
 "house": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_32ed1d0d535dd03d3316b3e54b62d132399d9cbe.mp3",
 "mouse": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a970793dee51ddbeced67e42a1b1a6ebd7908ec7.mp3",
 "round": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_4d59c29cbebd58e92a5ef01adf1ba97a8f17d81a.mp3",
 "sound": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e479e0b912a038db441b104f2e8623431da5ee95.mp3",
 "brown": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_6caaa4247e2dff4ee972ec1e7cc8d63cb97cd2f6.mp3",
 "crown": "https://get-audio-urls.willena.workers.dev/audio/crown.mp3",
 "flower": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a2e19d80d9f0de76b9f4ee45159fd93f811659fc.mp3",
 "point": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_bf180d342153c3fc8c64d8cb4d6a14bac319e8fb.mp3",
 "enjoy": "https://get-audio-urls.willena.workers.dev/audio/enjoy.mp3"
});
export const DUNE_FOCUS=Object.freeze([
 {id:'vowel_extra_aw',label:'aw',example:'saw'},
 {id:'vowel_extra_aw',label:'au',example:'cause'},
 {id:'vowel_extra_oi',label:'oi',example:'coin'},
 {id:'vowel_extra_oi',label:'oy',example:'boy'},
 {id:'vowel_extra_ou',label:'ou',example:'out'},
 {id:'vowel_extra_ou',label:'ow',example:'cow'}
]);

