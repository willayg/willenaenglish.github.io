// Shared reference catalogue for the Living Tree's sound book.
// The source MP3s are the actual phonics course recordings. An example-only
// blend recording is explicitly marked: do not pretend it is an isolated sound.
import {BOOK_EXAMPLES,CVC_EXAMPLES} from './skill-book-examples.js?v=pages1';
import {BOOK_RASTER_ART} from './skill-book-raster-art.js?v=art1';
import {BOOK_PRONUNCIATIONS} from './skill-book-pronunciations.js?v=batfix1';
import {letters,sounds} from './phonics.js?v=batfix1';
import {registeredWordAudio,wordAudio} from './voices.js?v=batfix1';
import {blendClip} from './blend-audio.js?v=3';
import {GLYPHS,EXAMPLES,soundClip,wordClip as lostWord} from './lost-isles-data.js?v=1';
import {DIGRAPHS} from './whispering-woods-data.js?v=2';
import {COURSE as wind} from './windcliff-data.js?v=5';
import {ALIEN_WORD_AUDIO} from './word-hunt-course.js?v=1';

const forest='satpmindgocke';
const registered=w=>registeredWordAudio(w)||ALIEN_WORD_AUDIO[w]||wordAudio(w);
import {bookWordPicture as image,approvedWordPicture} from './word-pictures.js?v=wordart2';
const example=(w,a)=>{const replacement=approvedWordPicture(w),art=replacement?{src:replacement}:BOOK_RASTER_ART[w];return {word:w,audio:BOOK_PRONUNCIATIONS[w]||a||registered(w),image:art?.src||image(w),crop:art?.crop,sheet:art?.sheet}};
const unit=(id,text,realm,word,audio,options={})=>({
 id,text,realm,example:word,sound:audio,wordAudio:options.exampleAudio||registered(word),
 ...options,examples:BOOK_EXAMPLES[id]?BOOK_EXAMPLES[id].map(w=>example(w,w===word?options.exampleAudio:undefined)):[example(word,options.exampleAudio),...(options.more||[]).map(w=>typeof w==='string'?example(w):example(w.word,w.audio))]
});
const chapter=(id,title,ko,icon,accent,entries)=>({id,title,ko,icon,accent,entries});
const alphabetWords={a:'apple',b:'ball',c:'cat',d:'dog',e:'egg',f:'fish',g:'goat',h:'hat',i:'igloo',j:'jam',k:'kite',l:'lion',m:'moon',n:'nest',o:'octopus',p:'pig',q:'queen',r:'rabbit',s:'sun',t:'tiger',u:'umbrella',v:'van',w:'web',x:'fox',y:'yo-yo',z:'zebra'};
const alphabet=Object.entries(alphabetWords).map(([c,w])=>unit('letter:'+c,c,forest.includes(c)?'forest':'river',w,letters[c].sound,{letter:c,name:letters[c].name}));
const shortWords={a:['cat','sat','tap','man'],e:['bed','pet','pen','ten'],i:['sit','pin','pig','pit'],o:['dog','pot','hot','hop'],u:['cup','sun','bug','tub']};
const short=Object.entries(shortWords).map(([v,ws])=>unit('short:'+v,v,'short-'+v,ws[0],sounds['short_'+v].audio,{more:ws.slice(1)}));
const cvc=['cat','dog','cup','bed','pig','sun','hat','map','sit','pen','pot','bug'].map(w=>unit('cvc:'+w,w,'frozen',w,registered(w),{wordOnly:true,actualWord:true}));
const magic=[['a','cape',['cake','lake']],['i','kite',['pine','bike']],['o','hope',['home','nose']],['u','cube',['cute','mule']]].map(([v,w,more])=>unit('magic:'+v,v+'–e','long-'+v,w,sounds['long_'+v].audio,{more}));
magic.push(unit('magic:u-oo','u–e','long-u','tube',sounds.vowel_extra_oo_long.audio,{more:['tune']}));
const teams=[['ai','long_a','rain',['sail','train']],['ay','long_a','play',['day','stay']],['ee','long_e','tree',['green','feet']],['ea','long_e','leaf',['eat','sea']],['oa','long_o','boat',['coat','road']],['ow','long_o','snow',['grow','show']]].map(([text,sid,w,more])=>unit('team:'+text,text,'bridge',w,sounds[sid].audio,{more}));
const lostExamples={igh:['night','right'],ie:['tie','lie'],ue:['glue','clue'],ew:['new','flew'],ooShort:['foot','look'],ooLong:['pool','room']};
const island=Object.keys(GLYPHS).map(f=>unit('island:'+f,GLYPHS[f],'lost-isles',EXAMPLES[f],soundClip(f),{exampleAudio:lostWord(EXAMPLES[f]),more:lostExamples[f].map(w=>({word:w,audio:lostWord(w)})),disambiguation:f==='ooShort'?'book':f==='ooLong'?'moon':null}));
const digMore={sh:['fish','shop'],ch:['chat','chip'],thin:[],this:[],ng:['ring','sing'],ck:['duck','rock']};
const digraph=Object.entries(DIGRAPHS).map(([key,p])=>unit('digraph:'+key,p.text,'whisper',p.example,sounds[p.id].audio,{more:digMore[key],disambiguation:key==='thin'?'thin':key==='this'?'this':null}));
const windFocus=new Set(wind.map(r=>r.clip));
const blendEntries=(family)=>Object.values(sounds).filter(s=>s.family===family).map(s=>{
 const exampleAudio=registeredWordAudio(s.example)||ALIEN_WORD_AUDIO[s.example]||s.audio;
 const isolated=family==='initial_blend'||!Object.values(sounds).some(x=>x.family==='initial_blend'&&x.text===s.text)?blendClip(s.text):null;
 // A sequence of known component sounds plus the genuine example offers
 // meaningful listening even where no isolated cluster recording exists.
 // Use example as the main audio instead of inventing an isolated cluster.
 return unit(s.id,s.text,windFocus.has(s.id)?'windcliff':'alien',s.example,isolated||exampleAudio,{wordOnly:!isolated,exampleAudio,actualWord:!windFocus.has(s.id)});
});
const extras=Object.values(sounds).filter(s=>s.family==='r_controlled'||s.family==='vowel_extra'&&!s.id.startsWith('vowel_extra_oo')||s.id==='digraph_zh').map(s=>unit(s.id,s.text,s.family==='r_controlled'?'roaring':['vowel_extra_aw','vowel_extra_oi','vowel_extra_ou'].includes(s.id)?'dunes':null,({about:'around',hair:'chair',vision:'measure'})[s.example]||s.example,s.audio,{extra:true}));
export const SKILL_CHAPTERS=[
 chapter('alphabet','Alphabet','알파벳','leaf','#76c5a8',alphabet),
 chapter('short','Short vowels','짧은 모음','sun','#f4c276',short),
 chapter('cvc','Little words','짧은 단어','book','#9ed6e5',cvc),
 chapter('magic','Magic E','마법의 e','crystal','#c6a7ef',magic),
 chapter('teams','Twin vowels','두 모음','bridge','#edbf9d',teams),
 chapter('island','Lost Isles','소리 섬','wave','#7ddbd0',island),
 chapter('digraph','Two-letter sounds','두 글자 소리','mushroom','#dcb2e7',digraph),
 chapter('initial','Starting blends','첫소리 묶음','wind','#abcfed',blendEntries('initial_blend')),
 chapter('final','Ending blends','끝소리 묶음','wind','#8dcad9',blendEntries('final_blend')),
 chapter('extras','More sounds','더 많은 소리','stars','#e5c895',extras)
];
export const skillById=Object.fromEntries(SKILL_CHAPTERS.flatMap(c=>c.entries).map(e=>[e.id,e]));
export const skillLearned=(entry,stats)=>{
 if(!entry.realm||!stats.worldIds.includes(entry.realm))return false;
 if(entry.actualWord)return (stats.words||[]).includes(entry.example);
 return true;
};

// CVC revision pages grouped by vowel. Original mastery entries stay intact.
export const CVC_PAGES=Object.entries(CVC_EXAMPLES).map(([v,ws])=>({id:'cvc-page:'+v,text:v,realm:'frozen',example:ws[0],sound:sounds['short_'+v].audio,examples:ws.map(w=>example(w))}));
