// R2 catalogue, independent of any textbook, world, game or learner.
// The blend files pronounce WHOLE examples. Never use them as isolated units.
const base = 'https://get-audio-urls.willena.workers.dev/audio/';
import {wordAudio as bunnyFoxWordAudio} from './voices.js?v=bridge-words1';
// Prefer the verified character recordings. Legacy vocabulary is a fallback only.
export const wordAudio = bunnyFoxWordAudio;
export const guideAudio = {
  "What is it?": "bunny_v4_bbff7b98d6da70612cb94badd2dde68a.mp3",
  "Off we go!": "pigfish_narrator_v1_5d8c7057e5107beb0c697260f94c92b0.mp3",
  "Time to go!": "pigfish_narrator_v1_4fc93477e54b75d1bd7c959492b5e461.mp3",
  "On we go.": "pigfish_narrator_v1_8292d92bbb51acebc9a819fb0bf8a718.mp3",
  "There it is!": "pigfish_narrator_v1_db973013b2606774937c775b74b40e17.mp3",
  "There is something shiny inside.": "pigfish_narrator_v1_b9efe634e892c5fa9d435a3673f11fda.mp3",
  "You saved the day. Well done!": "pigfish_narrator_v1_8505ea21ccefcca392ace5a34e07437b.mp3",
  "Wonderful.": "pigfish_narrator_v1_839ba35c3f0ab13360f4f0c8395b4f04.mp3",
  "You completed the mission!": "pigfish_narrator_v1_927cf5c6190d2357c1018584e995fb31.mp3"
};
export const guide = line => base + guideAudio[line];
const catalogue = [
  ["short_a","short_vowel","æ","cat","isolated"],
  ["short_e","short_vowel","ɛ","bed","isolated"],
  ["short_i","short_vowel","ɪ","sit","isolated"],
  ["short_o","short_vowel","ɑ","hot","isolated"],
  ["short_u","short_vowel","ʌ","cup","isolated"],
  ["long_a","long_vowel","eɪ","cake","isolated"],
  ["long_e","long_vowel","iː","feet","isolated"],
  ["long_i","long_vowel","aɪ","kite","isolated"],
  ["long_o","long_vowel","oʊ","home","isolated"],
  ["long_u","long_vowel","juː","cube","isolated"],
  ["vowel_extra_oo_short","vowel_extra","ʊ","book","isolated"],
  ["vowel_extra_oo_long","vowel_extra","uː","moon","isolated"],
  ["vowel_extra_aw","vowel_extra","ɔ","saw","isolated"],
  ["vowel_extra_oi","vowel_extra","ɔɪ","coin","isolated"],
  ["vowel_extra_ou","vowel_extra","aʊ","out","isolated"],
  ["vowel_extra_schwa","vowel_extra","ə","about","isolated"],
  ["r_controlled_ar","r_controlled","ɑɹ","car","isolated"],
  ["r_controlled_or","r_controlled","ɔɹ","fork","isolated"],
  ["r_controlled_er","r_controlled","ɝ","bird","isolated"],
  ["r_controlled_unstressed_er","r_controlled","ɚ","teacher","isolated"],
  ["r_controlled_air","r_controlled","ɛɹ","hair","isolated"],
  ["r_controlled_ear","r_controlled","ɪɹ","near","isolated"],
  ["consonant_p","consonant","p","pig","isolated"],
  ["consonant_b","consonant","b","bat","isolated"],
  ["consonant_t","consonant","t","top","isolated"],
  ["consonant_d","consonant","d","dog","isolated"],
  ["consonant_k","consonant","k","cat","isolated"],
  ["consonant_g","consonant","ɡ","go","isolated"],
  ["consonant_f","consonant","f","fish","isolated"],
  ["consonant_v","consonant","v","van","isolated"],
  ["consonant_s","consonant","s","sun","isolated"],
  ["consonant_z","consonant","z","zip","isolated"],
  ["consonant_m","consonant","m","map","isolated"],
  ["consonant_n","consonant","n","net","isolated"],
  ["consonant_l","consonant","l","leg","isolated"],
  ["consonant_r","consonant","ɹ","red","isolated"],
  ["consonant_h","consonant","h","hat","isolated"],
  ["consonant_w","consonant","w","wet","isolated"],
  ["consonant_y","consonant","j","yes","isolated"],
  ["consonant_j","consonant","dʒ","jet","isolated"],
  ["digraph_sh","digraph","ʃ","ship","isolated"],
  ["digraph_ch","digraph","tʃ","chin","isolated"],
  ["digraph_th_voiceless","digraph","θ","thin","isolated"],
  ["digraph_th_voiced","digraph","ð","this","isolated"],
  ["digraph_ng","digraph","ŋ","sing","isolated"],
  ["digraph_zh","digraph","ʒ","vision","isolated"],
  ["letter_combo_x","letter_combo","ks","fox","isolated"],
  ["letter_combo_qu","letter_combo","kw","queen","isolated"],
  ["initial_blend_bl","initial_blend","bl","black","example_word"],
  ["initial_blend_cl","initial_blend","kl","clap","example_word"],
  ["initial_blend_fl","initial_blend","fl","flag","example_word"],
  ["initial_blend_gl","initial_blend","ɡl","glad","example_word"],
  ["initial_blend_pl","initial_blend","pl","plant","example_word"],
  ["initial_blend_sl","initial_blend","sl","slide","example_word"],
  ["initial_blend_br","initial_blend","bɹ","brush","example_word"],
  ["initial_blend_cr","initial_blend","kɹ","crab","example_word"],
  ["initial_blend_dr","initial_blend","dɹ","drum","example_word"],
  ["initial_blend_fr","initial_blend","fɹ","frog","example_word"],
  ["initial_blend_gr","initial_blend","ɡɹ","grin","example_word"],
  ["initial_blend_pr","initial_blend","pɹ","press","example_word"],
  ["initial_blend_tr","initial_blend","tɹ","trip","example_word"],
  ["initial_blend_sc","initial_blend","sk","scab","example_word"],
  ["initial_blend_sk","initial_blend","sk","skip","example_word"],
  ["initial_blend_sm","initial_blend","sm","smile","example_word"],
  ["initial_blend_sn","initial_blend","sn","snail","example_word"],
  ["initial_blend_sp","initial_blend","sp","spin","example_word"],
  ["initial_blend_st","initial_blend","st","stop","example_word"],
  ["initial_blend_sw","initial_blend","sw","swim","example_word"],
  ["initial_blend_tw","initial_blend","tw","twin","example_word"],
  ["initial_blend_scr","initial_blend","skɹ","scrub","example_word"],
  ["initial_blend_spl","initial_blend","spl","splash","example_word"],
  ["initial_blend_spr","initial_blend","spɹ","spring","example_word"],
  ["initial_blend_str","initial_blend","stɹ","street","example_word"],
  ["initial_blend_squ","initial_blend","skw","squid","example_word"],
  ["initial_blend_shr","initial_blend","ʃɹ","shrimp","example_word"],
  ["initial_blend_thr","initial_blend","θɹ","three","example_word"],
  ["final_blend_ct","final_blend","kt","act","example_word"],
  ["final_blend_ft","final_blend","ft","lift","example_word"],
  ["final_blend_lb","final_blend","lb","bulb","example_word"],
  ["final_blend_ld","final_blend","ld","cold","example_word"],
  ["final_blend_lf","final_blend","lf","elf","example_word"],
  ["final_blend_lk","final_blend","lk","milk","example_word"],
  ["final_blend_lm","final_blend","lm","film","example_word"],
  ["final_blend_lp","final_blend","lp","help","example_word"],
  ["final_blend_lt","final_blend","lt","belt","example_word"],
  ["final_blend_mp","final_blend","mp","jump","example_word"],
  ["final_blend_nd","final_blend","nd","hand","example_word"],
  ["final_blend_nk","final_blend","ŋk","sink","example_word"],
  ["final_blend_nt","final_blend","nt","tent","example_word"],
  ["final_blend_pt","final_blend","pt","kept","example_word"],
  ["final_blend_sk","final_blend","sk","desk","example_word"],
  ["final_blend_sp","final_blend","sp","crisp","example_word"],
  ["final_blend_st","final_blend","st","nest","example_word"],
  ["final_blend_nch","final_blend","ntʃ","bench","example_word"],
  ["final_blend_lch","final_blend","ltʃ","belch","example_word"],
  ["final_blend_nths","final_blend","nθs","tenths","example_word"],
];
// Individually auditionable, versioned phoneme corrections; retain original R2 keys for rollback.
const phonemeOverrides = {
  "letter_combo_x": "bunny_fox_v4_phonics_x_fresh--1648fa103fa2e1a35528df06878677955e32dd51b5d8ea6953f9672ff3af4689.mp3",
  "letter_combo_qu": "bunny_fox_v4_phonics_qu_fresh--f49d292cc06e2846b1aa8418b195995b11b3b48868642b6f68f65f68de1f36de.mp3",
  "consonant_r": "bunny_fox_v4_phonics_consonant_r--fa63688598455d7dab9c9e7ea4c626ed19e6e8e4f77d53b1875c66ba95763ac5.mp3",
  "short_o": "bunny_fox_v4_phonics_short_o-dog-rounded-20261226--40b144552d4902e2a752d50ac1f12ff34864f5cca73c0aa47942c1c576a0f886.mp3",
  "consonant_w": "bunny_fox_v4_phonics_consonant_w-clear-20261226--acd120dd613d7fa2a5e21a3cfbffcb8f9d6ed6bbd91fe84fa8e5234506b5228a.mp3",
  "consonant_b": "bunny_fox_v4_phonics_consonant_b-clear-20261226--977831ef135983a133d8635e1d7b9260e1e9d0d0870c9f4fa49a7ba11cc176c5.mp3",
  "consonant_g": "bunny_fox_v4_phonics_consonant_g-clear-20261226--d51681c2f7aaeedb8be9e42ad472d685b108ac0614acc632f5acbae07a0809d6.mp3"
};
export const sounds = Object.fromEntries(catalogue.map(([id,family,ipa,example,kind]) => [
  id, {id, family, ipa, example, kind, ...(family==='short_vowel'||family==='long_vowel'?{exampleAudio:wordAudio(example)}:{}), audio:base+(phonemeOverrides[id] || 'bunny_fox_v4_phonics_'+id+'.mp3')}
]));
const spelling = {
  vowel_extra_oo_long:'oo', vowel_extra_oo_short:'oo', vowel_extra_schwa:'a',
  r_controlled_unstressed_er:'er', digraph_th_voiceless:'th', digraph_th_voiced:'th',
  digraph_zh:'s'
};
export const families = {};
for (const sound of Object.values(sounds)) {
  sound.text = spelling[sound.id] || sound.id.split('_').at(-1);
  (families[sound.family] ||= []).push(sound.id);
}
const firstSound = {a:'short_a',e:'short_e',i:'short_i',o:'short_o',u:'short_u',
  c:'consonant_k',q:'letter_combo_qu',x:'letter_combo_x'};
const examples = {s:['sun','snake'],a:['apple','ant'],t:['tiger','tent'],p:['pig','pan']};
export const letters = Object.fromEntries(Array.from('abcdefghijklmnopqrstuvwxyz', letter => {
  const sound = sounds[firstSound[letter] || 'consonant_'+letter];
  return [letter, {
    letter, id:sound.id, ipa:sound.ipa, sound:sound.audio,
    name:base+'bunny_fox_v4_letter_'+letter+'.mp3',
    examples:(examples[letter] || []).map(word=>({word,audio:wordAudio(word)}))
  }];
}));

// A grapheme can be multiple letters. The teacher supplies segmentation when
// spelling differs from the basic letter mapping, e.g. ['sh','digraph_sh'].
export function segment(spec) {
  const [text,id] = Array.isArray(spec) ? spec : [spec,letters[spec]?.id];
  if (!text || !sounds[id] || sounds[id].kind !== 'isolated') throw Error('Expected an isolated sound for '+text);
  return {text,id,audio:sounds[id].audio};
}
export function makeWord(text, parts, audio=wordAudio(text)) {
  const units=parts.map(segment);
  if (units.map(u=>u.text).join('') !== text) throw Error('Check segmentation for '+text);
  return {id:'word:'+text, kind:'word', text, units, audio};
}
export const words = Object.fromEntries(['at','sat','tap','pat'].map(text=>[text,makeWord(text,[...text])]));
