import {stageRoute,routeCheckpoint,saveRouteCheckpoint} from './phonics-navigation.js?v=nav1';
import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {firstIncompleteStage} from './journey-progress.js?v=starsgate1';
import {recordPractice} from './achievement-ledger.js?v=account1';
import {bindJourneyHud} from './journey-hud.js?v=1';
import {createBunnyAudio} from '../bunny-fox/audio.js?v=clockwork-mix-20261220';
const effects=createBunnyAudio();
const victoryClips=["bunny-fox-victory-1--d4b30e5af398bd4e5952b57d09f05a320a6b74d64a6bbad9ab83058eeffb2722.mp3","bunny-fox-victory-2--6282a38ea5b62a768fea9b2fc4ce7635a4d3bcd32004f8aae6c4d87ef5a75313.mp3","bunny-fox-victory-3--31367dacaf77c242eb5569a2a335e37f79421b730b558441480272af86fd3e31.mp3","bunny-fox-victory-4--c27a9ab62d0b467b6bb44103b06aa1fbe70e6591c152a846e1d742149ea00124.mp3"].map(key=>'https://get-audio-urls.willena.workers.dev/audio/'+key);
function victorySound(){
 let previous=-1;
 try{previous=Number(sessionStorage.getItem('phonics-victory-last')??-1)}catch{}
 const choices=victoryClips.map((_,i)=>i).filter(i=>i!==previous);
 const next=choices[Math.floor(Math.random()*choices.length)];
 try{sessionStorage.setItem('phonics-victory-last',String(next))}catch{}
 return victoryClips[next];
}

function cue(name){
 if(!on)return;
 if(effects.muted){if(name.startsWith('spell-'))chime(name==='spell-word'?'complete':'star')}
 else effects.play(name);
}
import {endings as locks,puzzle} from './locks.js?v=repair2';
import {landscape} from './vistas.js?v=seam1';
import {createTrail} from './trail.js?v=5';
import {mountRunner} from './runner.js?v=3';
import {speak,chime,warm,setSound,silence} from './audio.js?v=3';
import {wordAudio} from './voices.js?v=batfix1';
import {letters,guide} from './phonics.js?v=batfix1';
import {icon} from './icons.js?v=3';
import {picture} from './art.js?v=3';
import {shuffle} from './modules.js?v=vowel-words2';
const $=s=>document.querySelector(s),sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const field=$('.field'),bank=$('.choices'),runner=mountRunner($('.actor'),'');
const worlds={
 a:['Orchard Heights','atnmps',['sat','man','tap'],['sat','pat','tap'],['sat bat mat pat cat hat rat','man pan fan can','jam dam','map cap tap gap nap']],
 e:['Mushroom Vale','etndgp',['pet','ten','pen'],['pet'],['pet net jet wet','ten men den hen pen','bed red led','leg peg beg']],
 i:['Crystal Fjord','itngps',['sit','pin','pig'],['sit','pit'],['sit hit pit fit bit kit','pin bin fin win tin','pig big dig wig fig','lip tip']],
 o:['Ember Canyon','otgphm',['pot','hop','hot'],['pot'],['pot dot hot cot lot','dog fog log jog','hop mop pop','rock sock lock']],
 u:['Moonlit Spires','utngbs',['sun','bug','tub'],['tub'],['sun run fun','bug hug mug jug rug','cut hut nut','tub cub rub']]
};
const query=new URLSearchParams(location.search).get('v');
const vowel=Object.prototype.hasOwnProperty.call(worlds,query)?query:'a';
const [title,introLetters,combos,codes,rows]=worlds[vowel];
document.title='Bunny Fox • '+title;
document.body.dataset.vowel=vowel;
$('#cover h1').textContent=title;
$('#cover p').textContent='Short '+vowel;
$('#vowels').innerHTML=Object.entries(worlds).map(([v,[name]])=>`<a href="?v=${v}" aria-label="Short ${v} · ${name}" aria-current="${vowel===v}">${v}</a>`).join('');
const trail=createTrail(field,false,reduced,runner,landscape(vowel));
const sound=c=>letters[c].sound;
const families=Object.fromEntries(rows.map(row=>[row.split(' ')[0].slice(1),row.split(' ')]));
const all=Object.values(families).flat(),pick=a=>shuffle(a)[0];
const endings=Object.keys(families);
const first=endings.map(e=>pick(families[e]));
const savedRoute=routeCheckpoint();const crossing=Array.isArray(savedRoute?.crossing)&&savedRoute.crossing.length===first.length+2&&savedRoute.crossing.every(w=>all.includes(w))?savedRoute.crossing:shuffle([...first,...shuffle(all.filter(w=>!first.includes(w))).slice(0,2)]);
const clues={s:'sun',a:'apple',t:'tent',p:'pig'};
const code=codes.includes(savedRoute?.code)?savedRoute.code:pick(codes);
const requested=new URLSearchParams(location.search).get('lock');
const kind=Object.values(locks).includes(requested)?requested:locks[vowel];
// A resumed repair must play the same word even after a wrong guess.
const priorWords=savedRoute?.repairWords;
const repairWords=kind==='repair'?(Array.isArray(priorWords)&&priorWords.length===combos.length&&combos.every(w=>priorWords.includes(w))?priorWords:shuffle(combos)):undefined;
const puzzleStep=puzzle(kind,{code,all,combos,repairWords,clues,picture,icon,sound,wordAudio,shuffle});
let lock;
const stages=[[...introLetters],endings,combos,crossing,[...code]];
const titles=['Find the sound','Join the sounds','Three jumps','Cross the gorge','First sound • Crack the code'];
let intro=false,queued;
let stage=Math.max(0,Math.min(4,(Number(new URLSearchParams(location.search).get('stage'))||firstIncompleteStage('short-'+vowel))-1)),index=0,part=0,busy=true,on=true,hintTimer,listenTimer,turn=0,answer,options,repeat=()=>{},last=-1;
const checkpointValid=savedRoute?.stage===stage&&Number.isInteger(savedRoute.index)&&savedRoute.index>=0&&savedRoute.index<=stages[stage].length&&Number.isInteger(savedRoute.part)&&savedRoute.part>=0&&savedRoute.part<=2;
 if(checkpointValid){index=savedRoute.index;part=savedRoute.part}
 function checkpoint(i=index,p=part,finished=false){saveRouteCheckpoint({stage,index:i,part:p,crossing,code,repairWords,finished})}
 function nextStageHref(n){const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('stage-nav','1');return u}
 const slots=()=>[...$('#slots').children];
function hud(){
 document.body.dataset.stage=stage+1;
 const complete=stages.slice(0,stage).reduce((sum,s)=>sum+s.length,0)+index;
 journey.update({labels:titles,stage,total:stages.reduce((sum,s)=>sum+s.length,0),completed:complete});if(index>=stages[stage].length)return;
  $('#task').textContent=titles[stage]+(stage===2?'  '+(index+1)+'/3':'');
 $('#slots').innerHTML=stage===2||stage===4?Array.from({length:3},(_,i)=>`<b>${stage===2?combos[index][i]&&i<part?combos[index][i]:'·':i<index?(lock?.mark||code[i]):'?'}</b>`).join(''):stages[stage].map((_,i)=>`<i class="${i<index?'full':''}"></i>`).join('');
}
// A reminder to listen is not a correct-answer reveal. Allow time to think.
function clearHelp(){
 clearTimeout(listenTimer);clearTimeout(hintTimer);
}
function listenReminder(){
 if(busy||intro||document.hidden)return;
 if(!reduced)$('#hear').animate([{scale:1},{scale:1.12},{scale:1}],{duration:850,iterations:2});
}
function armHelp(id=turn){
 clearHelp();
 options?.forEach(el=>el.classList.remove('hint'));
 listenTimer=setTimeout(()=>{if(id===turn)listenReminder()},12000);
 hintTimer=setTimeout(()=>{
  if(id!==turn||busy||intro||document.hidden||!on)return;
  options.find(el=>el.dataset.value===answer&&!el.disabled)?.classList.add('hint');
 },24000);
}
// IP is the isolated /ɪp/ segment from Bunny Fox's natural 'tip' take; embedded to avoid a cold media fetch.
const blendClips={"an":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_178dbf9e42390e43c0a038eed4f1455a81037e7b.mp3","am":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e867273b6de560e48a994a352dad7dc782b12f2b.mp3","ap":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9c5f225e79c90e744fe3764d7359ac1e93a2a0b9.mp3","et":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_26d7972d125747e19fe094f993930d3008bb49b4.mp3","en":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_5d811632c9b23d22feaf58e3d36f1d746c53270f.mp3","ed":"https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-ed--0b60d86182adff28d9bb81f636aa5e8ea7be020afcd16abba36c1d27d0740657.mp3","eg":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8f7cb8069ac298721b8b4ca7ecfe4975ea0e555b.mp3","it":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_521ddb4cc619f17f400e79dfb09d61e9287a212f.mp3","in":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e721b0e1c3ee47671216dd977db26db2e0e0b2ad.mp3","ig":"https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-ig--47297b4be23eb085bd5e6410e5e520386e1f3d4c4a2242e109307c46d2bdb04d.mp3","ip":"data:audio/mpeg;base64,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64gZade7LbKvnubtj1WYajyH0U1b9vX9+1/vNqTXmspmf0EUfRussMOZ/5rt/cut6r96ZX9/era8Ezdi//jU/TTtqOrjUbXLI6S07KJmK7jbU0yGsN4NpbGtTEEQZEkFK6mh47rbJJInJ3hfvnKVKknLdyMJASe6dqPMdmUSWoo1POcsXhWpPCVIDG03gZIrf00E0DBw5Zz/84TE8y1ENgDKwZh8jaJ8nGBsW0v7am4pLxpSMX0ZRC9ajsSaXw7J2X6OcGKZPwSvZZsc2cw0vFoscszdnMed1/hec7l9mJGkUQ+yju4jP7djZfOWgdhdU+zvucLgwsxmZ1w+tm5DvCMvLM+YdeYZIzF5OidKXxAI5MmKlAglcZCZXd6Nvqy1yg8QV8KMk9z0nifLpLJruRDCazUIFsyUJ0omkyh1FFVmcRKSY3UcRQWLldmuSLswWbs+REsETur/84TE7yikGgFqwIwBm6tclIztRMTBYjdrBRKBLJysWVbgfZoPoW4Zk2LZebYESsNYYhSCSrKbeCZHDMM37cpR02hMnvj5RV6ROsn1Ys5kpImmoRjGLl0aNEtHZT6UVdXImk2I5mLZKa3ucrTtheS2zdkbI/BzcctOUEp1TEFNRTMuMTAwVVVVVVVVVQCBXaZpkwJD8ChJRLZ00jBKzZOI4SSsjlack8scKq0BJmPsVAJqAifh6l0KJarHUmDAIlX/84TE/y6cOfQAyZIcdgIwrMzbMzKsAhVUSrVWZgIVaqkGFVWUKJ+fhhVVcMBCurszHszM1AQETlxtSDKWpewEJjMzBgIVsx8ZmjNV9gyrhgJtVZul8ZVVVARKr7AQExwMAiSY1VVZjX1UKBCjUozU1ATsskxBTUUzLjEwErQhIjwupGCZkoLeaB1rayrk6pkimFOpF5dsD9wcnr5tYW5tbGN5HmnjPX0Fua2yHAgQ6bi2gwpYMksC9N63auM4zTf/84TE5yasIfmUYYYcrVq2zjNL3pvVoMKWFCbW6WBDgOhH9lls/////qsrWWWyyx0e/9ljWWVHk//////MmVqCB2WVHLdmpOLKPMKdrzcp3Z/871UnGlFlHmFFlFlFxcRublPRpEkCihIELECwMw8xNSRp1UxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/84TE9yqcORAMeM3MVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=","ot":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9cfc19119923b126088d72c01e5e76dce63fbddf.mp3","og":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3bb5e89510db57b49709cb29d9cb90482ab5b1e4.mp3","op":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d8b2b9f33a668d79b29b5f155ec8b54e53d626d2.mp3","ock":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_91c2674eb79c798ba57b52713e81eaff7eaa9f3a.mp3","un":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a97b8bfd82ae2dc9d25e668875e7c74c11021351.mp3","ug":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7e3fe2da0c5afb159db715c680bb5352256bc101.mp3","ut":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c5c7fd5f8f7527077542ab3c64b6a60f2a0d1601.mp3","ub":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_247e094aea40b6a4f262a63f5bcae91c8fd66379.mp3"};
const blendAudio=ending=>ending==='at'?wordAudio('at'):blendClips[ending];
function sequence(){
 const item=stages[stage][index];
 if(stage===0)return [sound(item)];
 if(stage===1)return [...[...item.replace('ck','k')].map(sound),blendAudio(item)];
 if(stage===2)return [...item].map((c,i)=>({src:sound(c),el:slots()[i]}));
 if(stage===3)return [wordAudio(item)];
 return lock.flash?lock.audio.map((src,j)=>({src,el:options.find(b=>b.dataset.value===code[j])})):lock.audio;
}
async function demonstrateBlend(){
 const item=endings[0], chars=[...item];
 const demo=document.createElement('div');
 demo.style.cssText='position:absolute;inset:0;z-index:7;display:grid;place-items:center;background:radial-gradient(ellipse,#102b4566,transparent 75%)';
 const row=document.createElement('div');
 row.style.cssText='display:flex;align-items:center;gap:5vmin;position:absolute;top:20%;left:50%;transform:translateX(-50%)';
 const make=c=>{const b=document.createElement('div');b.textContent=c;b.style.cssText='display:grid;place-items:center;width:clamp(52px,15vmin,100px);aspect-ratio:1;border-radius:50%;background:radial-gradient(ellipse at 36% 9%,#ffffffbd,transparent 48%),radial-gradient(at 47% 22%,color-mix(in srgb,var(--jewel) 60%,transparent),color-mix(in srgb,var(--base) 78%,transparent));border:2px solid color-mix(in srgb,var(--rim) 75%,#ffffff75);color:white;font:inherit;font-weight:800;font-size:clamp(30px,8vmin,55px);box-shadow:inset 0 0 14px #ffffff75,0 4px 0 color-mix(in srgb,var(--base) 65%,transparent),0 0 18px color-mix(in srgb,var(--rim) 54%,transparent);backdrop-filter:blur(3px)';return b};
 const pieces=chars.map(make);row.append(...pieces);demo.append(row);
 const skip=document.createElement('button');skip.textContent='Skip ›';skip.style.cssText='position:absolute;right:12px;bottom:12px;padding:10px 18px;background:#173956;color:white;border-radius:20px';demo.append(skip);field.append(demo);
 let skipped=false,finish;const cancelled=new Promise(r=>finish=r);
 skip.onclick=()=>{skipped=true;silence();finish()};
 const wait=ms=>Promise.race([sleep(ms),cancelled]);
 const say=src=>Promise.race([speak([src]),cancelled]);
 try{
  if(!reduced){field.animate([{translate:'0 0'},{translate:'-5px 2px'},{translate:'5px -2px'},{translate:'-3px 1px'},{translate:'0 0'}],{duration:420});try{navigator.vibrate?.([70,40,90])}catch{}}
  await wait(400);
  for(let i=0;i<chars.length&&!skipped;i++){
   pieces[i].style.outline='4px solid var(--rim)';await say(sound(chars[i]));pieces[i].style.outline='';await wait(120);
  }
  if(skipped)return;
  if(!reduced)row.animate([{gap:'5vmin'},{gap:'0px'}],{duration:450,fill:'forwards'});
  await wait(450);if(skipped)return;
  const joined=make(item);joined.style.borderColor='var(--rim)';row.replaceChildren(joined);
  await say(blendAudio(item));if(skipped)return;
  cue('spell-word');await wait(350);
 }finally{demo.remove()}
}
async function demonstrateJumps(){
 const word=({a:'cat',e:'net',i:'pit',o:'dot',u:'run'})[vowel];
 let skipped=false;
 const skip=document.createElement('button');
 skip.textContent='Skip ›';
 skip.style.cssText='position:absolute;right:12px;bottom:12px;z-index:9;padding:10px 18px;background:#173956;color:white;border-radius:20px';
 field.append(skip);
 skip.onclick=()=>{skipped=true;silence()};
 try{
  if(!reduced){field.animate([{translate:'0 0'},{translate:'-4px 2px'},{translate:'4px -2px'},{translate:'0 0'}],{duration:350});try{navigator.vibrate?.(80)}catch{}}
  $('#task').textContent='Three jumps';
  await sleep(reduced?30:350);
  for(let j=0;j<word.length&&!skipped;j++){
   const values=shuffle([...word]);
   bank.classList.remove('solved');
   bank.innerHTML=values.map(v=>'<button class="orb" tabindex="-1" aria-disabled="true" data-value="'+v+'"><span>'+v+'</span></button>').join('');
   trail.layout({});
   const k=values.indexOf(word[j]),b=bank.children[k];
   await speak([sound(word[j])]);
   if(skipped)break;
   b.classList.add('chosen');
   bank.classList.add('solved');
   await trail.take(k,true);
   bank.replaceChildren();
   slots()[j].textContent=word[j];
   cue(j===2?'spell-word':'spell-note');
   await trail.advance(false);
  }
  if(!skipped){
   await speak([wordAudio(word)]);
   if(!reduced)$('#slots').animate([{scale:'1'},{scale:'1.15'},{scale:'1'}],{duration:450});
   await sleep(reduced?30:450);
  }
 }finally{
  bank.replaceChildren();bank.classList.remove('solved');skip.remove();hud();
 }
}
function ask(){
 const id=++turn,item=stages[stage][index];
 hud();
 answer=stage===2?item[part]:item;
 let pool=[...introLetters],n=stage===0&&index<2?2:3;
 if(stage===1)pool=endings;
 if(stage===3){
  const near=all.filter(x=>x!==item&&x.slice(1)===item.slice(1));
  const other=all.filter(x=>x[0]===item[0]&&x!==item);
  pool=[pick(near),pick(other.length?other:all.filter(x=>x.slice(1)!==item.slice(1)))];
 }
 if(stage===4){
  $('#lock').hidden=false;
  lock=puzzleStep(index);
  answer=lock.answer;
  $('#lock').dataset.kind=kind;
  $('#task').textContent=lock.title;
  $('#dial').innerHTML=lock.face;
  if(!reduced)$('#dial').animate([{transform:'rotate(-100deg) scale(.65)'},{transform:'none'}],{duration:450});
 }
 const values=stage===4?lock.values:stage===2?shuffle([...item]):shuffle([answer,...shuffle(pool.filter(x=>x!==answer)).slice(0,n-1)]);
 if(stage!==4&&n===3&&values.indexOf(answer)===last&&Math.random()<.5)values.push(values.shift());
 last=values.indexOf(answer);
 const holder=stage===4?$('#keys'):bank;
 holder.classList.remove('solved');
 holder.innerHTML=values.map(v=>`<button class="${stage===4?'key':'orb'} ${v.length>1?'long':''}" data-value="${v}"><span class="${v.length>3?'wide ':''}${v.length>1?'long':''}">${v}</span></button>`).join('');
 options=[...holder.children];
 options.forEach((b,i)=>b.onclick=()=>choose(i,id));
 if(stage===4&&lock.wheel){
  let pos=0;
  holder.innerHTML=[...code].map((c,j)=>'<button '+(j===index?'class="wheel"':'disabled')+'>'+(j<index?c:j===index?values[0]:'?')+'</button>').join('');
  const wheel=holder.children[index];
  options=[wheel];wheel.dataset.value=answer;
  wheel.onclick=()=>{
   if(busy)return;
   wheel.innerText=values[++pos];
   if(values[pos]===answer)choose(0,id);
   else void speak([sound(values[pos])]);
  };
 }
 if(stage!==4)trail.layout(stage===3?{platforms:[[.46,.39],[.65,.65],[.86,.34]]}:{});
 busy=false;
 repeat=async()=>{
  const ok=await speak(sequence());
  if(id===turn&&!busy&&ok===false)listenReminder();
 };
 armHelp(id);
 if((stage===2&&!part||stage===4&&lock.flash)&&on){
  intro=true;queued=null;
  repeat().then(()=>{
   intro=false;
   if(queued!==null&&id===turn)choose(queued,id);
  });
 }else if(stage!==2)repeat();
 else if(!on)listenReminder();
}
async function choose(i,id){
 if(id!==turn||busy||options[i].disabled)return;
 if(intro){
  queued=i;
  options.forEach((el,k)=>el.classList.toggle('pending',k===i));
  return;
 }
 options.forEach(el=>el.classList.remove('pending'));
 busy=true;clearHelp();silence();
 const b=options[i],correct=b.dataset.value===answer;
 const rewardKey=stage===3?stages[stage][index]:stage===4?kind==='repair'?lock.face.replace('_',lock.answer):kind==='rhyme'?lock.face:code:String(index);
 rewardAnswer('short-'+vowel,stage+1,index,stage===2?part:0,rewardKey,b.dataset.value,answer,stage===2?3:1);
 if(correct){if(stage===2&&part<2)checkpoint(index,part+1);else checkpoint(index+1,0)}
 if(!correct){
  b.classList.add('soft');
  cue('fall');
  if(stage!==4)await trail.take(i,false);
  b.disabled=true;busy=false;
  if(stage===2)void speak([sound(answer)]);
  else void repeat();
  armHelp(id);return;
 }
 b.classList.add('chosen');
 const echo=stage===1?Promise.resolve():speak([answer.length===1?sound(answer):wordAudio(answer)]);
 if(stage!==4){
  bank.classList.add('solved');
  await trail.take(i,true);
  bank.replaceChildren();
 }
 cue(stage===3||stage===2&&part===2?'spell-word':'spell-note');
 await echo;
 if(stage===1){
  const model=document.createElement('div');
  model.className='model';
  model.innerHTML=[...answer].map(c=>'<b>'+c+'</b>').join('');
  field.append(model);
  await sleep(reduced?30:180);model.classList.add('joined');
  await Promise.all([sleep(reduced?50:530),speak([blendAudio(answer)])]);model.remove();
 }
 if(stage===2){
  slots()[part].textContent=answer;
  if(++part===3){
   await speak([wordAudio(combos[index])]);recordPractice({realm:'short-'+vowel,words:[combos[index]]});part=0;index++;
  }
 }else {if(stage===0)recordPractice({realm:'short-'+vowel,letters:[answer]});if(stage===3)recordPractice({realm:'short-'+vowel,words:[answer]});index++;}
 if(stage===4){
  slots()[index-1].textContent=lock.mark||answer;
  await sleep(240);
  if(index===3){
   rewardFinish('short-'+vowel,5);recordPractice({realm:'short-'+vowel,stages:[5],totalStages:5,words:lock.mark?[]:[code]});checkpoint(index,0,true);
   $('#keys').replaceChildren();$('#task').textContent='Unlocked!';
   if(!lock.mark)await speak([wordAudio(code)]);
   $('#lock').hidden=true;
   await trail.advance(true);
   cue('spell-word');await sleep(500);
   document.body.classList.add('victory-screen');
   $('#cover h1').textContent='Portal open!';
   $('#cover p').textContent=lock.mark?title:code.split('').join(' · ')+'  →  '+code;
   $('#go').textContent='Play again';$('#go').onclick=()=>location.reload();
   $('#cover').hidden=false;void speak([victorySound()]);return;
  }
 }else await trail.advance(false);
 if(index===stages[stage].length){
  rewardFinish('short-'+vowel,stage+1);recordPractice({realm:'short-'+vowel,stages:[stage+1],totalStages:5});checkpoint(index,0,true);
  if(stage===3)await trail.bankJump(true);
  stage++;index=0;resetStageRewards('short-'+vowel,stage+1);stageRoute(nextStageHref(stage+1),{inPlace:true});checkpoint();hud();
  if(stage===2)warm(combos.map(wordAudio));
  if(stage===3)warm(crossing.map(wordAudio));
  if(stage===1)await demonstrateBlend();
  if(stage===2)await demonstrateJumps();
  if(stage===3){await trail.bankJump(false);cue('land')}
  if(!reduced)$('#hud').animate([{scale:'.85'},{scale:'1.03'},{scale:'1'}],{duration:650});
  await sleep(reduced?30:100);
 }
 ask();
}
const journey=bindJourneyHud({header:$('header'),home:$('#home'),listenWrap:$('#gorge-listen-wrap'),listen:$('#hear'),chapters:$('#meter'),utilities:$('#gorge-utilities'),mute:$('#sound'),fullscreen:$('#fullscreen'),theme:'gorge',onHome:()=>location.assign('/students/phonics-genius/'),onListen:()=>{if(!busy&&!intro){armHelp();repeat()}},onStage:n=>{const url=new URL(location.href);url.searchParams.set('stage',n);url.searchParams.set('stage-nav','1');stageRoute(url)}});
$('#sound').innerHTML=icon('sound');$('#sound').onclick=()=>{
 on=!on;setSound(on);$('#sound').innerHTML=icon(on?'sound':'mute');
 if(!busy){armHelp();if(on){effects.unlock();repeat()}else listenReminder()}
};
registerStageRecovery('short-'+vowel,n=>{resetStageRewards('short-'+vowel,n);const url=new URL(location.href);url.searchParams.set('stage',String(n));url.searchParams.set('stage-nav','1');stageRoute(url.href)});
$('#go').onclick=async()=>{
 if(!checkpointValid){resetStageRewards('short-'+vowel,stage+1);checkpoint()}
 if(checkpointValid&&index>=stages[stage].length){
  if(!savedRoute.finished){rewardFinish('short-'+vowel,stage+1);recordPractice({realm:'short-'+vowel,stages:[stage+1],totalStages:5});checkpoint(index,0,true)}
  if(stage===4){document.body.classList.add('victory-screen');$('#cover h1').textContent='Portal open!';$('#cover p').textContent=title;$('#go').textContent='Play again';$('#go').onclick=()=>{const u=nextStageHref(1);u.searchParams.delete('pg-play');stageRoute(u)};$('#cover').hidden=false;return}
  $('#cover h1').textContent='Stage '+(stage+1)+' complete';$('#cover p').textContent='잘했어요!';$('#go').textContent='Continue';$('#go').onclick=()=>stageRoute(nextStageHref(stage+2));$('#cover').hidden=false;return
 }
 effects.unlock();
 $('#cover').hidden=true;hud();
 warm([...introLetters].map(sound));
 warm(victoryClips);
 await trail.enter();
 if(!checkpointValid){if(stage===1)await demonstrateBlend();
 if(stage===2)await demonstrateJumps();
 if(stage===3)await trail.bankJump(false)}
 ask();
};
hud();
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else if(!busy){armHelp();repeat()}});

export const lessonTargets=()=>[...introLetters].map(c=>letterCard(c,c===vowel?combos[0]:undefined)).concat(endings.map(e=>comboCard(e,blendAudio(e),families[e][0],wordAudio(families[e][0]))),[...new Set([...combos,...crossing])].map(w=>wordCard(w,wordAudio(w))));
