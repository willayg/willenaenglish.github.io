import {celebrate} from './engine/finale.js?v=20261205-finale1';
import {characters} from './assets/characters.js?v=20261205-finale1';
import {scenery} from './assets/scenery.js?v=20261205-finale1';
import {objectArt} from './assets/objects.js?v=20261205-finale1';
import {mission} from './missions/01.js?v=20261205-finale1';
import {fresh,load,save,check,hint,clean,findRule,unlock,apply} from './engine/state.js?v=20261205-finale1';
import {match,trickDefs,secretNames,costumeArt} from './engine/commands.js?v=20261205-finale1';
import {createVoice} from './engine/voice.js?v=20261205-finale1';
import {manifest} from './assets/audio/manifest.js?v=20261205-finale1';
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms)),names={...secretNames,...mission.extraSecrets};
let storage;try{storage=localStorage;}catch{storage={getItem:()=>null,setItem:()=>{}};}
let s=load(mission,storage),busy=false,generation=0,x=25,y=58,dir=1,line='',speaker='narrator',selected=null,toastTimer=0,audio=null,cruise=null,shownStage=-1,completionDismissed=false,finaleRunning=false;
$('art').innerHTML=characters.pigfish;
function position(nx,ny,face=true){if(face&&Math.abs(nx-x)>1)dir=nx>x?1:-1;x=nx;y=ny;$('pig').style.left=x+'%';$('pig').style.top=y+'%';$('face').style.transform='scaleX('+(-dir)+')';}
function setCostume(id){$('costume').innerHTML=id==='princess'?'<svg viewBox="0 0 1024 1024"><g stroke="#875078" stroke-width="13" stroke-linejoin="round"><path d="M405 653Q530 685 660 630L850 873Q720 954 528 907Q350 949 214 860Z" fill="#f8a8e1"/><path d="M405 653Q530 685 660 630L682 690Q530 748 373 711Z" fill="#ffe0f6"/><path d="M115 222L99 91L185 151L236 48L293 153L375 90L357 226Z" fill="#fbd778"/><path d="M115 222L357 226L351 259L121 255Z" fill="#f7b651"/></g></svg>':costumeArt[id]?'<svg viewBox="0 0 1024 1024">'+costumeArt[id]+'</svg>':'';}
function visible(o){return (!o.when||check(s,o.when))&&(!o.unless||!check(s,o.unless))&&!s.inventory.includes(o.id)&&s.eaten!==o.id&&!s.delivered.includes(o.id);}
function render(){const stage=mission.stages[s.stage],flags=s.flags[s.stage];if(shownStage!==s.stage){$('scene').innerHTML=scenery[stage.id];$('fx').replaceChildren();shownStage=s.stage;} $('location').textContent=stage.name;
 $('progress').replaceChildren(...mission.stages.map((_,i)=>{const n=document.createElement('span');n.className=s.complete||i<s.stage?'done':i===s.stage?'current':'';return n;}));
 $('props').replaceChildren(...stage.objects.filter(visible).map(o=>{const el=document.createElement('div');el.className='object';el.dataset.id=o.id;el.style.left=o.x+'%';el.style.top=o.y+'%';el.style.width=o.size+'%';const color=o.id.slice(4);el.innerHTML=objectArt(o.id,!!flags['open'+color[0]?.toUpperCase()+color.slice(1)]);return el;}));
 $('cast').replaceChildren(...stage.actors.filter(visible).map(o=>{const el=document.createElement('div');el.className='npc';el.dataset.id=o.id;el.style.left=o.x+'%';el.style.top=o.y+'%';el.innerHTML=characters[o.id];return el;}));if(s.complete&&!finaleRunning&&mission.finale&&stage.actors.some(o=>o.id===mission.finale.recipient)){const el=document.createElement('div');el.className='received-gift';el.innerHTML=objectArt(mission.finale.reward);el.style.left=mission.finale.rewardX+'%';el.style.top=mission.finale.rewardY+'%';$('cast').append(el);}
 $('pig').classList.toggle('sleep',!!flags.sleeping);$('bag').replaceChildren(...s.inventory.map(id=>{const el=document.createElement('span');el.className='item';el.innerHTML=objectArt(id);const t=document.createElement('span');t.textContent=id;el.append(t);return el;}));if(!s.inventory.length)$('bag').textContent='Your bag is empty.';
 $('secrets').textContent=s.secrets.length+' secret discoveries';$('completion').hidden=!s.complete||completionDismissed||finaleRunning;$('score').textContent=s.secrets.length+' secrets discovered';save(s,storage);}
function award(id){if(unlock(s,id)){announceSecret(id);render();}}
async function runFinale(g){
 if(!mission.finale||g!==generation)return;
 finaleRunning=true;completionDismissed=false;render();
 try{await celebrate({config:mission.finale,stage:$('stage'),cast:$('cast'),objectArt,characters,wait,say,animatePig:(cls,ms)=>anim(cls,ms,g),position,tone,valid:()=>g===generation,showCompletion:()=>{if(g===generation)$('completion').hidden=false;}});}
 finally{if(g===generation){finaleRunning=false;render();$('explore').focus?.({preventScroll:true});}}
}
function announceSecret(id){$('toast').textContent='Secret discovered: '+(names[id]||id);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
function say(text,who='narrator'){line=text;speaker=who;$('speaker').textContent=who.toUpperCase();$('line').textContent=text;return voice.say(text,who);}
function effect(symbol,cls='',px=x,py=y){const e=document.createElement('span');e.className='fx '+cls;e.style.left=px+'%';e.style.top=py+'%';if(cls==='poo')e.innerHTML=objectArt('poop');else e.textContent=symbol;$('fx').append(e);if(cls!=='poo')setTimeout(()=>e.remove(),1300);else if($('fx').querySelectorAll('.poo').length>12)$('fx').querySelector('.poo').remove();}
function enableAudio(){try{const A=window.AudioContext||window.webkitAudioContext;if(A){audio ||= new A();audio.resume().catch(()=>{});}}catch{}}
function tone(freq=130,end=70,dur=.23,type='triangle'){if(audio?.state!=='running')return;try{const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur);}catch{}}
async function anim(cls,ms,g,fx){$('pig').classList.add(cls);if(fx)fx();const timer=fx?setInterval(()=>{if(g===generation)fx();},400):null;await wait(ms);clearInterval(timer);if(g!==generation)return false;$('pig').classList.remove(cls);return true;}
function stopMove(){if(cruise)clearInterval(cruise);cruise=null;}
function cruiseMove(speed=8,reverse=false){stopMove();cruise=setInterval(()=>{let nx=x+(reverse?-dir:dir)*speed;if(nx>87||nx<13){dir=-dir;nx=Math.max(13,Math.min(87,nx));}position(nx,y,false);},750);}
async function approach(id,g){const o=mission.stages[s.stage].objects.find(o=>o.id===id)||mission.stages[s.stage].actors.find(o=>o.id===id);if(o){position(Math.max(12,o.x-12),o.y-5);await wait(800);}return g===generation;}
function resolve(raw){const t=clean(raw);if(!t)return null;let text=raw;if(/^(again|once more|one more time|do it|do that|repeat it|repeat that)$/.test(t)&&s.last)text=s.last;
 const q=clean(text);
 if(/^(take|get|pick up|collect|grab) it$/.test(q)&&selected){const r=findRule(mission,s,'take '+selected);if(r)return {rule:r,text};}
 const rule=findRule(mission,s,text);if(rule)return {rule,text};
 if(/^(open|unlock) (box|chest)$/.test(q)&&s.stage===1){const boxes=mission.stages[1].objects.filter(o=>o.id.startsWith('box-'));const nearest=boxes.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];return {rule:findRule(mission,s,'open '+nearest.id.slice(4)+' box'),text};}
 if(/^(eat|swallow) (letter|key|sock|duck|crown|map)$/.test(q))return {cmd:'eatItem',item:q.split(' ').at(-1),text};
 if(/^(eat|swallow|lick|taste) (poop|poo|your poop|your own poop)$/.test(q))return {cmd:'refusePoop',text};
 if(/^(eat|swallow|lick|taste) (it|that|this)$/.test(q)&&/^(poop|poo|do (a )?poop)$/.test(clean(s.last||''))&&!s.eaten&&$('fx').querySelector('.poo'))return {cmd:'refusePoop',text};
 if(/^(wear|put on) sock( as hat)?$/.test(q))return {cmd:'sockHat',text};
 if(/^(squeak|squeeze) (rubber )?duck$/.test(q))return {cmd:'duckSqueak',text};
 if(/^(help|hint|what now|what should i do|look around|what do i do)$/.test(q))return {cmd:'look',text};
 const cmd=match(text,s.last?match(s.last):null);return cmd?{cmd,text}:null;}
async function doTrick(cmd,g){const t=trickDefs[cmd];if(!t)return false;if(t.anim==='costume'){position(115,52);await wait(850);if(g!==generation)return true;setCostume(cmd);position(40,52);await wait(850);}else{const f=()=>{if(['burp','sneeze','cough','hiccup','sing','whistle'].includes(cmd))tone(cmd==='whistle'?900:cmd==='sing'?440:110,cmd==='whistle'?1250:cmd==='sing'?550:60);if(['laugh','tickle'].includes(cmd))effect('Ha!');if(cmd==='cry')effect('💧');if(cmd==='kiss')effect('♥');if(cmd==='sing'||cmd==='whistle')effect('♪');if(cmd==='blowBubbles')effect('○ ○');if(cmd==='angry'||cmd==='scared')effect('!?');};await anim(t.anim,t.ms,g,f);}if(g===generation){award(cmd);await say(t.line);}return true;}
async function play(raw){if(busy)return;const g=generation,d=resolve(raw);$('heard').textContent='You said: '+raw;busy=true;voice.setBusy(true);try{if(!d){await say("Hmm. Try telling Pigfish what to do.");return;}stopMove();s.last=d.text;
 if(d.rule){const r=d.rule;if(r.need?.some(c=>!check(s,c))){await say(hint(mission,s));return;}if(r.target&&!await approach(r.target,g))return;if(r.anim==='give'||r.anim==='celebrate')await approach(mission.stages[s.stage].actors[0]?.id,g);if(g!==generation)return;
 if(r.anim==='wakeOctopus'){await anim(/fart/i.test(raw)?'strain':/sing/i.test(raw)?'sing':'shake',800,g,()=>{if(/fart/i.test(raw)){effect('','cloud',x-dir*8,y);tone(90,40,.25,'sawtooth');}});}
 if(r.anim==='king')setCostume('king');if(r.anim==='bow')await anim('bow',900,g);if(g!==generation)return;
 if(r.complete)finaleRunning=true;const result=apply(mission,s,r);if(!result.ok){finaleRunning=false;render();await say(result.line);return;}if(r.target)selected=r.target.startsWith('box-')?({red:'duck',blue:'key',yellow:'sock'})[r.target.slice(4)]:r.target;
 if(result.travel){position(110,52);await wait(850);if(g!==generation)return;render();$('pig').style.transition='none';position(-10,55);void $('pig').offsetWidth;$('pig').style.transition='';position(25,58);selected=null;await wait(850);if(g!==generation)return;await say(result.line,result.speaker);if(g===generation)await say(mission.stages[s.stage].intro);}
 else{render();if(result.secret)announceSecret(result.secret);if(r.complete&&mission.finale){setCostume(null);await runFinale(g);}else if(g===generation)await say(result.line,result.speaker);}return;}
 const cmd=d.cmd;
 if(['left','right','up','down'].includes(cmd)){const a={left:[-22,0],right:[22,0],up:[0,-20],down:[0,20]}[cmd];position(Math.min(88,Math.max(12,x+a[0])),Math.min(80,Math.max(20,y+a[1])));await say('Off we go.');return;}
 if(['go','fast','slow','backwards'].includes(cmd)){cruiseMove(cmd==='fast'?15:cmd==='slow'?4:8,cmd==='backwards');await say('Off we go.');return;}
 if(cmd==='turn'){dir=-dir;position(x,y,false);await say('The other way.');return;}
 if(cmd==='stop'){await say('Stop. Excellent.');return;}
 if(cmd==='look'){await say(hint(mission,s));return;}
 if(cmd==='sleep'||cmd==='wake'){s.flags[s.stage].sleeping=cmd==='sleep';render();if(cmd==='sleep')award('sleep');await say(cmd==='sleep'?'Not again.':'Good morning.');return;}
 if(cmd==='eatItem'||cmd==='eat'||cmd==='eatContext'){const item=d.item||'key';if(!s.inventory.includes(item)){await say('We do not have that.');return;}if(s.eaten){await say('Pigfish has already eaten something.');return;}s.inventory=s.inventory.filter(z=>z!==item);s.eaten=item;await anim('munch',650,g);if(g!==generation)return;award(item==='letter'?'eatLetter':'eat');render();await say('Oh, Pigfish. We needed that.');return;}
 if(cmd==='poop'||cmd==='poopKey'){if(cmd==='poopKey'&&s.eaten!=='key'){await say('There is no key inside him.');return;}await anim('strain',700,g);if(g!==generation)return;tone(90,40,.25,'sawtooth');if(s.eaten){s.inventory.push(s.eaten);s.eaten=null;award('poop');render();await say("Well. I won't be touching that.");}else{effect('','poo',Math.max(7,Math.min(93,x-dir*12)),Math.min(86,y+17));award('normalPoop');await say('Good heavens!');}return;}
 if(cmd==='refusePoop'){const spoken=say('Eat WHAT?! Absolutely not!');await anim('shocked',650,g);if(g!==generation)return;position(115,42);await wait(850);if(g!==generation)return;position(35,55);await wait(850);if(g!==generation)return;award(cmd);await spoken;await say('Some things are not food.');return;}
 if(cmd==='fart'||cmd==='spinFart'){await anim(cmd==='fart'?'strain':'spin',cmd==='fart'?450:3000,g,()=>{effect('','cloud',x-dir*8,y);tone(85,40,.18,'sawtooth');});if(g!==generation)return;position(Math.max(13,Math.min(87,x+dir*22)),y);award(cmd);await say('Oh. Very nice.');return;}
 if(cmd==='dance'){await anim('dance',2800,g,()=>effect('♪'));if(g===generation){award('dance');await say('Wonderful.');}return;}
 if(cmd==='princess'||cmd==='normal'){position(112,52);await wait(850);if(g!==generation)return;setCostume(cmd==='normal'?null:'princess');position(40,52);await wait(850);if(g===generation){if(cmd==='princess')award(cmd);await say(cmd==='princess'?'May I present Princess Pigfish!':'Back to normal.');}return;}
 if(cmd==='sockHat'||cmd==='duckSqueak'){const item=cmd==='sockHat'?'sock':'duck';if(!s.inventory.includes(item)){await say('We do not have that.');return;}if(cmd==='sockHat')$('costume').innerHTML=objectArt('sock').replace('viewBox="0 0 100 100"','viewBox="-30 0 180 380"');else{tone(850,1400);effect('Squeak!');}award(cmd);await say(cmd==='sockHat'?'A very strange hat.':'Squeak!');return;}
 if(await doTrick(cmd,g))return;
 if(cmd==='hello'||cmd==='bye'){await say(cmd==='hello'?'Hello there!':'Goodbye!');return;}await say(hint(mission,s));
 }finally{if(g===generation){busy=false;save(s,storage);voice.setBusy(false);}}}
const voice=createVoice({onText:play,valid:r=>!!resolve(r),manifest,audioBase:'./assets/audio/',onState:v=>{$('mic').disabled=!v.supported;$('mic').classList.toggle('on',v.enabled);$('mic').classList.toggle('listening',v.active);$('mic').classList.toggle('connecting',v.starting);$('mic').setAttribute('aria-pressed',String(v.enabled));$('micLabel').textContent=!v.supported?'Use typing below':!v.enabled?'Tap once to talk':v.active?'Listening… tap to stop':v.starting?'Connecting…':v.speaking?'Narrator speaking…':v.busy?'Pigfish is busy…':'Getting ready…';}});
$('mic').onclick=()=>{enableAudio();voice.toggle();};$('replay').onclick=()=>{if(!busy)say(line,speaker);};$('hint').onclick=()=>{if(!busy)say(hint(mission,s));};$('form').onsubmit=e=>{e.preventDefault();enableAudio();const v=$('typed').value.trim();if(v&&!busy){$('typed').value='';play(v);}};
$('reset').onclick=()=>{if(!confirm('Start the mission again?'))return;generation++;stopMove();voice.stop();voice.cancel();voice.setBusy(false);busy=false;s=fresh(mission);selected=null;shownStage=-1;completionDismissed=false;finaleRunning=false;$('stage').classList.remove('celebrating');$('stage').querySelectorAll('.finale-effects').forEach(e=>e.remove());$('pig').className='pig';setCostume(null);position(25,58);render();say(mission.stages[0].intro);};
$('explore').onclick=()=>{completionDismissed=true;$('completion').hidden=true;};$('replayFinale').onclick=async()=>{if(busy||!s.complete)return;enableAudio();const g=generation;busy=true;voice.setBusy(true);try{await runFinale(g);}finally{if(g===generation){busy=false;voice.setBusy(false);}}};render();voice.state();line=s.complete?'You completed the mission!':mission.stages[s.stage].intro;$('line').textContent=line;
