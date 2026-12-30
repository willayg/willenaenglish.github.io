// Lesson cards use the same recordings as the actual challenge engines.
import {letters,sounds,wordAudio} from './phonics.js?v=bridge-hunt1';
export const alphabetExamples=Object.freeze({"a":"apple","b":"ball","c":"cat","d":"dog","e":"egg","f":"fish","g":"goat","h":"hat","i":"igloo","j":"jam","k":"kite","l":"lion","m":"moon","n":"nest","o":"octopus","p":"pig","q":"queen","r":"rabbit","s":"sun","t":"tiger","u":"umbrella","v":"van","w":"web","x":"fox","y":"yo-yo","z":"zebra"});
const examples=alphabetExamples;
export const wordCard=(w,audio=wordAudio(w))=>({label:w,kind:'word',audio});
export function letterCard(c,example=examples[c],clip=letters[c]?.sound){
 return {label:c,audio:clip,kind:'sound',example,exampleAudio:example?wordAudio(example):null}
}
export function soundCard(id,label=sounds[id]?.text,example=sounds[id]?.example,exampleAudio=example?wordAudio(example):null){
 return {label,audio:sounds[id]?.audio,kind:'sound',example,exampleAudio}
}
export function comboCard(label,clip,example,exampleAudio=example?wordAudio(example):null){
 return {label,audio:clip,kind:'sound',example,exampleAudio}
}
export const lessonTitles=Object.freeze({
 forest:['Sleeping Forest','잠자는 숲','#81e7c4','#183d48'],river:['Forgotten River','잊혀진 강','#f4cc9d','#53435a'],
 'short-a':['Orchard Heights','과수원','#b6e7ae','#244a43'],'short-e':['Mushroom Vale','버섯 계곡','#f6c5e7','#453657'],'short-i':['Crystal Fjord','수정 협곡','#b4eaff','#18364e'],'short-o':['Ember Canyon','불꽃 협곡','#ffd3a0','#573544'],'short-u':['Moonlit Spires','달빛 탑','#ced2fb','#3d335b'],
 frozen:['Frozen Portal','얼어붙은 문','#bddfff','#203f58'],'long-a':['Crystal Lake','수정 호수','#d6bafa','#2e3658'],'long-i':['Amethyst Depths','에메랄드 강','#b1efb4','#1b4947'],'long-o':['Ember Hollows','루비 동굴','#ffae96','#502b42'],'long-u':['Sapphire Sanctuary','사파이어 폭포','#9dddfc','#233858'],bridge:['The Broken Bridge','부서진 다리','#f3d39c','#5b4b4c'],'lost-isles':['Lost Isles','잃어버린 섬','#abe6d9','#1e5361'],tombs:['Fairy Light Tombs','요정 빛의 무덤','#f2cfef','#33335c'],'echo-long':['Echo Temple','메아리 신전','#ffe4ad','#3b4d49'],'echo-review':['Echo Temple','메아리 신전','#ffe4ad','#3b4d49'],whisper:['Whispering Woods','속삭이는 숲','#d6e89e','#413657'],windcliff:['Windcliff Peaks','바람 절벽','#c8eff1','#275269'],alien:['Alien Sporelands','외계 포자 지대','#b5edce','#3c3661'],roaring:['Roaring Canyons','울리는 협곡','#ffd2ad','#573b49'],dunes:['Shifting Dunes','움직이는 모래 언덕','#f6d4a2','#66506d'],sky:['Sky Kingdom','하늘 왕국','#f2e2b6','#39486e']
});
export const intros=Object.freeze({
  "short-a": {
    "en": "Bunny Fox, find the short A sounds hidden among the orchard's branches.",
    "ko": "바니 폭스, 과수원 나뭇가지에 숨은 짧은 a 소리를 찾아요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_bc5f699ebe2c3b26a9e4d3d5d6c9b5b439458186.mp3"
  },
  "short-e": {
    "en": "Listen for the short E sounds to cross the mushroom valley, Bunny Fox.",
    "ko": "바니 폭스, 짧은 e 소리를 듣고 버섯 계곡을 건너요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_6fbcfbf36403e8e8b2d9d33dab5e8c242f0396f7.mp3"
  },
  "short-i": {
    "en": "Follow the short I sounds over the glittering ice, Bunny Fox.",
    "ko": "바니 폭스, 짧은 i 소리를 따라 반짝이는 얼음을 건너요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_cea76f118383470e10bb7d597ea0e505e8629e4c.mp3"
  },
  "short-o": {
    "en": "Bunny Fox, the short O sounds will guide you through the fiery canyon.",
    "ko": "바니 폭스, 짧은 o 소리가 불타는 협곡으로 안내할 거예요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_49033f6134caee3d79bae5d4ce330d0e95fd3976.mp3"
  },
  "short-u": {
    "en": "Listen for the short U sounds to reach the moonlit spires, Bunny Fox.",
    "ko": "바니 폭스, 짧은 u 소리를 듣고 달빛 탑에 도착해요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_90469864bff4fcdcd9d6248f15f82936ecdb897e.mp3"
  },
  "long-a": {
    "en": "Deep in the crystal cave, magic E will change the sounds and light the way.",
    "ko": "깊은 수정 동굴에서 마법의 e가 소리를 바꾸고 길을 밝혀요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_ab1b83ce7a531c51e79e78e6aa1186a92e55c6ae.mp3"
  },
  "long-i": {
    "en": "Beyond the amethyst door, follow the long I sounds along the river.",
    "ko": "자수정 문 너머 긴 i 소리를 따라 강을 건너요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_5d52081a37982754963f14016bf3e6c3b38ee3ba.mp3"
  },
  "long-o": {
    "en": "Find the long O sounds to travel safely through the steaming cavern.",
    "ko": "긴 o 소리를 찾아 뜨거운 동굴을 안전하게 지나가요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_57caac6a8ceb06a38313547a689b36e4dd90de05.mp3"
  },
  "long-u": {
    "en": "The long U sounds will open the sapphire door to the crystal garden.",
    "ko": "긴 u 소리가 수정 정원으로 가는 사파이어 문을 열어 줄 거예요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_97007ea95a2a81d85e88e2690aef02f88106b64a.mp3"
  },
  "echo-long": {
    "en": "Bunny Fox, listen for the long vowel words hidden inside the ancient temple.",
    "ko": "바니 폭스, 오래된 신전에 숨은 긴 모음 단어를 찾아요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_feb8912a7e6b8cae8789bbc8b0f1b4964202dddd.mp3"
  },
  "echo-review": {
    "en": "Listen closely to the words to awaken the ancient temple once more, Bunny Fox.",
    "ko": "바니 폭스, 단어를 잘 듣고 오래된 신전을 다시 깨워요.",
    "url": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_a11e42a6ac4f1275401463112644019f989f3f44.mp3"
  }
});
