import {stageRoute,routeCheckpoint,saveRouteCheckpoint} from './phonics-navigation.js?v=nav1';
import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=finale2';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {firstIncompleteStage} from './journey-progress.js?v=sky1';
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
import {endings as locks,puzzle} from './locks.js';
import {landscape} from './vistas.js?v=seam1';
import {createTrail} from './trail.js?v=5';
import {mountRunner} from './runner.js?v=3';
import {speak,chime,warm,setSound,silence} from './audio.js?v=3';
import {wordAudio} from './voices.js?v=vowel-words2';
import {letters,guide} from './phonics.js?v=vowel-words2';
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
const puzzleStep=puzzle(kind,{code,all,combos,clues,picture,icon,sound,wordAudio,shuffle});
let lock;
const stages=[[...introLetters],endings,combos,crossing,[...code]];
const titles=['Find the sound','Join the sounds','Three jumps','Cross the gorge','First sound • Crack the code'];
let intro=false,queued;
let stage=Math.max(0,Math.min(4,(Number(new URLSearchParams(location.search).get('stage'))||firstIncompleteStage('short-'+vowel))-1)),index=0,part=0,busy=true,on=true,hintTimer,listenTimer,turn=0,answer,options,repeat=()=>{},last=-1;
const checkpointValid=savedRoute?.stage===stage&&Number.isInteger(savedRoute.index)&&savedRoute.index>=0&&savedRoute.index<=stages[stage].length&&Number.isInteger(savedRoute.part)&&savedRoute.part>=0&&savedRoute.part<=2;
 if(checkpointValid){index=savedRoute.index;part=savedRoute.part}
 function checkpoint(i=index,p=part,finished=false){saveRouteCheckpoint({stage,index:i,part:p,crossing,code,finished})}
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
const blendClips={"an":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_178dbf9e42390e43c0a038eed4f1455a81037e7b.mp3","am":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e867273b6de560e48a994a352dad7dc782b12f2b.mp3","ap":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9c5f225e79c90e744fe3764d7359ac1e93a2a0b9.mp3","et":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_26d7972d125747e19fe094f993930d3008bb49b4.mp3","en":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_5d811632c9b23d22feaf58e3d36f1d746c53270f.mp3","ed":"https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-ed--0b60d86182adff28d9bb81f636aa5e8ea7be020afcd16abba36c1d27d0740657.mp3","eg":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_8f7cb8069ac298721b8b4ca7ecfe4975ea0e555b.mp3","it":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_521ddb4cc619f17f400e79dfb09d61e9287a212f.mp3","in":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_e721b0e1c3ee47671216dd977db26db2e0e0b2ad.mp3","ig":"https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-ig--47297b4be23eb085bd5e6410e5e520386e1f3d4c4a2242e109307c46d2bdb04d.mp3","ip":"https://willena-learning-audio.willena.workers.dev/published/audio/bunny-fox-phonics-ip-rime--929e070fbdfaefa28f4a3e0729a952f5c7625530de3128ebe9828ca981993153.wav","ot":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_9cfc19119923b126088d72c01e5e76dce63fbddf.mp3","og":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3bb5e89510db57b49709cb29d9cb90482ab5b1e4.mp3","op":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d8b2b9f33a668d79b29b5f155ec8b54e53d626d2.mp3","ock":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_91c2674eb79c798ba57b52713e81eaff7eaa9f3a.mp3","un":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a97b8bfd82ae2dc9d25e668875e7c74c11021351.mp3","ug":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_7e3fe2da0c5afb159db715c680bb5352256bc101.mp3","ut":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_c5c7fd5f8f7527077542ab3c64b6a60f2a0d1601.mp3","ub":"https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_247e094aea40b6a4f262a63f5bcae91c8fd66379.mp3"};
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
 const rewardKey=stage===3?stages[stage][index]:stage===4?kind==='repair'||kind==='rhyme'?lock.face:code:String(index);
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
