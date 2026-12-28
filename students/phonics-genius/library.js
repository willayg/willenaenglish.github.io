import {firstIncompleteRealm,getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=magic-words1';
import {families,letters,words} from './phonics.js?v=magic-words1';
import {modules} from './modules.js?v=vowel-words2';
import {icon} from './icons.js?v=3';

const names={short_vowel:'Short vowels',long_vowel:'Long vowels',vowel_extra:'Other vowels',r_controlled:'R vowels',consonant:'Consonants',digraph:'Digraphs',letter_combo:'x and qu',initial_blend:'Start blends',final_blend:'End blends'};
const alphabet=Object.keys(letters).map(c=>({...modules['letter:'+c],example:modules['sound:'+letters[c].id].example}));
const builds=Object.values(words);
const chunks=builds.filter(w=>w.text.length===3&&w.text.endsWith('at')).map(w=>({
 ...w,id:'blend:'+w.text+':at',units:[w.units[0],{id:'chunk:at',text:'at',audio:words.at.audio}]
}));
const groups=[
 ['Alphabet',alphabet],
 ...Object.entries(families).map(([key,ids])=>[names[key],ids.map(id=>modules['sound:'+id])]),
 ['Blending',[...builds,...chunks]],['First world',null]
];
export function library({show,screen,play,levels,passed,pager},group=-1,page=0){
 const open=(g,p=0)=>library({show,screen,play,levels,passed,pager},g,p);
 if(group===groups.length-1)return levels('garden');
 const [name,list]=groups[group]||['Sound map',null];
 const water=name==='Blending';
 show('library',water?'reef':'garden',name);
 const size=9,items=list?list.slice(page*size,page*size+size):groups;
 const card=(title,caption,done)=>`<button class="topic">${done?icon('star'):''}<strong>${title}</strong><small>${caption}</small></button>`;
 screen.innerHTML=`<div class="book ${list?'inside':''}"><div class="topics">${items.map(u=>{
  if(!list){
   const [title,set]=u;
   const preview=set?[...new Set(set.map(u=>u.text))].slice(0,3).join('  '):'s a t p';
   return card(title+'<span class="sample-set" style="display:block;margin-top:.25em">'+preview+'</span>',set?set.filter(passed).length+' / '+set.length:'Play',set?.every(passed));
  }
  const face=water?u.units.map(x=>x.text).join(' · '):u.kind==='letter'?u.text.toUpperCase()+' '+u.text:u.text;
  return card(face,water?u.text:u.example,passed(u));
 }).join('')}${name==='Blending'?'<button class="topic" id="tombs-link"><strong>Fairy Light Tombs</strong><small>Long-vowel word hunt</small></button><button class="topic" id="alien-hunt-link"><strong>Alien Sporelands</strong><small>Consonant blends • 10 words</small></button>':''}${name==='Long vowels'?'<button class="topic" id="bridge-link"><strong>Twin Vowel Islands</strong><small>Build the bridge</small></button><button class="topic" id="echo-temple-link"><strong>Echo Temple</strong><small>Mix long vowels</small></button><button class="topic" id="crystal-lake-link"><strong>Crystal Caverns</strong><small>Magic E • 20 stages</small></button>':''}${name==='Digraphs'?'<button class="topic" id="whispering-link"><strong>Whispering Woods</strong><small>Two letters, one sound • 5 stages</small></button>':''}${name==='Start blends'||name==='End blends'?'<button class="topic" id="windcliff-link"><strong>Windcliff Peaks</strong><small>Ride the winds • 5 stages</small></button>':''}</div>${list?`<footer><button id="allSounds">${icon('map')} Map</button>${list.length>size?pager(page,Math.ceil(list.length/size)):''}</footer>`:''}</div>`;
 screen.querySelectorAll('.topic').forEach((b,i)=>b.onclick=()=>{
  if(b.id==='tombs-link'){location.assign('./fairy-light-tombs.html');return}
  if(b.id==='alien-hunt-link'){location.assign('./alien-sporelands.html');return}
  if(b.id==='whispering-link'){location.assign('./whispering-woods.html');return}
  if(b.id==='windcliff-link'){location.assign('./windcliff-peaks.html');return}
  if(b.id==='echo-temple-link'){location.assign('./echo-temple.html');return}
  if(b.id==='bridge-link'){location.assign('./twin-vowel-islands.html');return}
  if(b.id==='magic-e-link'){location.assign('./magic-e.html');return}
  if(b.id==='crystal-lake-link'){const v=firstIncompleteRealm()||'u';location.assign(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''));return}
  if(!list)return open(i);
  const unit=items[i];
  play(unit,{pool:water?builds:list,back:()=>open(group,page),library:true});
 });
 if(list)screen.querySelector('#allSounds').onclick=()=>open(-1);
 screen.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(group,page+Number(b.dataset.page)));
}
export const blendPage=groups.length-2;

