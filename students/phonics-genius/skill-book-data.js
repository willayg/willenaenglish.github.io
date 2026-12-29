// Shared reference catalogue for the Living Tree's sound book.
// The source MP3s are the actual phonics course recordings. An example-only
// blend recording is explicitly marked: do not pretend it is an isolated sound.
import {letters,sounds} from './phonics.js?v=magic-words1';
import {registeredWordAudio,wordAudio} from './voices.js?v=book1';
import {blendClip} from './blend-audio.js?v=3';
import {GLYPHS,EXAMPLES,soundClip,wordClip as lostWord} from './lost-isles-data.js?v=1';
import {DIGRAPHS} from './whispering-woods-data.js?v=2';
import {COURSE as wind} from './windcliff-data.js?v=5';
import {ALIEN_WORD_AUDIO} from './word-hunt-course.js?v=1';

const pictures={"apple":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-apple--79a9ad35fd0173f96fe1efcd63103d3e55c5436d398dc6959e54257e5015fed7.webp","ball":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-ball--8583d95e8a9cb7dfb69998e003c0ee2dd9e61949d513a9a83941c4357968eb1f.webp","cat":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-cat--bc39d8fed38218c5dbb982c285dedfcebbee02585db659e0781ea46381172448.webp","dog":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-dog--937ca22494bb5254db5e86e9c157098ac7cb8f523757235c315d937b5199f4b8.webp","egg":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-egg--867601ef7c9def2950b1b1cc2c0807bbcbc1a5e1be4c6d9023fbb0a265c877dd.webp","fish":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-fish--c51080fadba499105cd83547fd53ba3561bccfcd9e831e846dc1e73c88b66779.webp","goat":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-goat--c1e22f78787080691ecca874ce5b57660086b2f7c419ef36fc6d95d98f3c1126.webp","hat":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-hat--2c389fc2024c52f0cdf1f5f718be61faf3f23694096272c927dea291b3510107.webp","igloo":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-igloo--da34f5416e437d49dad6f0833ba5dbacdd87a3efa2978287ab2de71629e2d47e.webp","jam":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-jam--aa3b357a5b3b26bba5a24e435f34567beb336d79f5921ee592190d9db12144b0.webp","kite":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-kite--3a2698fba45a23012cbc6d2a950ffea5656a58e208af562a3fc35a2401f3e1ab.webp","lion":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-lion--1f89cf943a92939e9784330853082e0c75cdf1ca768d370d078f56e1782c83f0.webp","moon":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-moon--3496602fd7aef98d907241f24de250741d561798fe12b47b1d063bfd4cf74e35.webp","nest":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-nest--fc15b64312a3995897d5c505a9e8a6a6bee643e3ae7341f7c65b80dfa37b01e3.webp","octopus":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-octopus--3b7e90090894ecdc37ad981cf4e27f3c1353ba88efe2f77a4505ea946cd6f088.webp","pig":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-pig--2a9b7c84511e8711503bfc6e65a24c4b957a50fbd0c652cdfc24f971631d20e3.webp","queen":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-queen--275d847f89bcf952aa4ebfc4aa00dc135378d26f1347e02d4ef8717c7abed0dc.webp","rabbit":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-rabbit--7d019edd9a07dd120c7e34fd64cd01e01a515833c8b23fb490ddd7b6a71d5abb.webp","sun":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-sun--424442245fe28e4b2d2a815ae58b2d77c3be6abf2c53d0cc5a1a2814010f61d6.webp","tiger":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-tiger--3884b3347c7b8f488b1509ee8e04f8c0e3b169a8021735e36c35f108935e1570.webp","umbrella":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-umbrella--b4680eef2f1b0b70cf2ab346a34607969d78c793fd3e467eda40be7fb352a2d2.webp","van":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-van--f5ca553d6e3756c47209732ba864c0d6b35065fea0f9d6cba7de55a067a7462e.webp","web":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-web--ad34df08626de43c2a803bc69dd9a6091ce1bee181376b54eb44fe7d580c3d70.webp","x-ray":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-x-ray--3a578e819aa43b8845ea7cad9b5c7e3a060fcaf822a96f99981f641f7b5f4036.webp","yo-yo":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-yo-yo--14d8a7c0a2821b0fd2b284a90f1e959e65ce00706018e07a4ae0d483049102ca.webp","zebra":"https://willena-learning-audio.willena.workers.dev/published/images/phonics-alphabet-zebra--d69e8e28a60274e1fbb73485f7954cbbaadf8b993093b9037f23f29f6042f34e.webp"};
const hiero=new Set(["apple","at","bat","bed","beg","big","bike","bin","bit","bite","bone","bug","cab","cake","can","cane","cap","cape","cat","cave","cod","code","coke","con","cone","cop","cope","cot","cove","cub","cube","cup","cut","cute","dam","dig","dog","dot","fan","fig","fin","fit","fog","fun","fuse","game","gap","gate","get","hat","hen","hide","hit","home","hop","hope","hot","hug","hut","jam","jet","jog","jug","kid","kit","kite","lack","lad","lake","leg","like","lip","lock","log","lot","mad","man","map","mat","mate","men","met","mop","mug","mule","nap","net","nose","not","note","nut","pan","pat","peg","pen","pet","pig","pin","pine","pit","pop","pot","rat","red","ride","rock","rope","rose","rub","rug","run","sat","sit","sock","sun","tag","tap","tape","ten","time","tin","tip","tub","tube","tune","type","wet","wig","win"]);
const forest='satpmindgocke';
const registered=w=>registeredWordAudio(w)||ALIEN_WORD_AUDIO[w]||wordAudio(w);
const image=w=>pictures[w]||(hiero.has(w)?'./hiero/'+w+'.svg':null);
const example=(w,a)=>({word:w,audio:a||registered(w),image:image(w)});
const unit=(id,text,realm,word,audio,options={})=>({
 id,text,realm,example:word,sound:audio,wordAudio:options.exampleAudio||registered(word),
 examples:[example(word,options.exampleAudio),...(options.more||[]).map(w=>typeof w==='string'?example(w):example(w.word,w.audio))],...options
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
const extras=Object.values(sounds).filter(s=>s.family==='r_controlled'||s.family==='vowel_extra'&&!s.id.startsWith('vowel_extra_oo')||s.id==='digraph_zh').map(s=>unit(s.id,s.text,null,({about:'around',hair:'chair',vision:'measure'})[s.example]||s.example,s.audio,{extra:true}));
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
