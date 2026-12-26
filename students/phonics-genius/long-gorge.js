// Long a Gorge prototype: Echo Gorge mechanics, long-vowel content.
// Short sound = short jump, long sound = long jump. Reuses the gorge
// trail/runner/audio/vistas; only the questions are new.
import {landscape} from './vistas.js?v=22';
import {createTrail} from './trail.js?v=5';
import {mountRunner} from './runner.js?v=3';
import {speak,chime,warm,setSound,silence} from './audio.js?v=3';
import {letters,sounds,wordAudio} from './phonics.js?v=phoneme-fresh-xq-20261226';
import {icon} from './icons.js?v=3';
import {shuffle} from './modules.js?v=phoneme-fresh-xq-20261226';

const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const field=$('.field'),bank=$('.choices'),runner=mountRunner($('.actor'),'');
const trail=createTrail(field,false,reduced,runner,landscape('a'));
const longA=sounds.long_a.audio,shortA=sounds.short_a.audio;

// Each question: prompt audio, display word (optional), answer, choices.
const pair=(short,long)=>({audio:[wordAudio(long)],show:short+' → ?',answer:long,choices:[short,long],long:true});
const stages=[
 {title:'Short or long?',questions:[
   {audio:[longA],show:'a',answer:'a_e',choices:['a','a_e'],long:true},
   {audio:[wordAudio('cape')],answer:'cape',choices:['cap','cape'],long:true},
   {audio:[wordAudio('hat')],answer:'hat',choices:['hat','hate']},
   {audio:[wordAudio('name')],answer:'name',choices:['nam','name'],long:true}]},
 {title:'Magic e',questions:[
   pair('cap','cape'),pair('hat','hate'),pair('tap','tape'),pair('can','cane')]},
 {title:'Vowel teams',questions:[
   {audio:[wordAudio('rain')],show:'r _ n',answer:'ai',choices:['ai','ay','ee'],long:true},
   {audio:[wordAudio('day')],show:'d _',answer:'ay',choices:['ai','ay','a_e'],long:true},
   {audio:[wordAudio('train')],show:'tr _ n',answer:'ai',choices:['ay','ai','ea'],long:true},
   {audio:[wordAudio('play')],show:'pl _',answer:'ay',choices:['ai','ay','ee'],long:true}]},
 {title:'Cross the wide gorge',questions:[
   {audio:[wordAudio('cake')],answer:'cake',choices:['cak','cake','caik'],long:true},
   {audio:[wordAudio('snake')],answer:'snake',choices:['snaik','snake','snak'],long:true},
   {audio:[wordAudio('plane')],answer:'plane',choices:['plane','plain','plan'],long:true},
   {audio:[wordAudio('whale')],answer:'whale',choices:['whail','whale','whal'],long:true}]},
 {title:'Crack the code',questions:'cake'.split('').map((c,i)=>({
   audio:[i===1?longA:letters[c].sound],show:'cake'.slice(0,i)+'_'.repeat(4-i),
   answer:c,choices:shuffle([...new Set([c,'aeiou'[i],'tpmn'[i]])]),long:i===1}))}
];

let stage=Math.max(0,Math.min(4,Number(new URLSearchParams(location.search).get('stage'))-1||0));
let index=0,busy=true,on=true,turn=0,answer,options,repeat=()=>{},hintTimer;
function hud(){
 document.body.dataset.stage=stage+1;
 $('#meter').innerHTML=stages.map((s,i)=>`<i class="${i<=stage?'lit':''} ${i===stage?'now':''}" role="button" tabindex="0" aria-label="${s.title}">${i+1}</i>`).join('');
 [...$('#meter').children].forEach((el,i)=>{el.style.cursor='pointer';el.style.pointerEvents='auto';
  el.onclick=()=>{const u=new URL(location.href);u.searchParams.set('stage',i+1);location.href=u.href}});
 $('#task').textContent=stages[stage].title;
 $('#slots').innerHTML=stages[stage].questions.map((_,i)=>`<i class="${i<index?'full':''}"></i>`).join('');
}
function hint(){if(!busy)options.find(el=>el.dataset.value===answer)?.classList.add('hint')}
async function splash(){
 const el=document.createElement('div');
 el.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;pointer-events:none;background:radial-gradient(ellipse,#102a48aa,transparent 85%)';
 el.innerHTML=`<div style="text-align:center;color:#fff3bc;text-shadow:0 3px 8px #10263c;font-weight:800;padding:1em 1.5em;background:linear-gradient(90deg,transparent,#153653ed 18%,#153653ed 82%,transparent);width:min(100%,720px);border-block:1px solid #ffe6a866"><div style="font-size:clamp(12px,3vmin,20px);letter-spacing:.25em">STAGE ${stage+1}</div><div style="font-size:clamp(26px,7vmin,60px)">${stages[stage].title}</div></div>`;
 document.body.append(el);
 await sleep(reduced?300:900);
 el.style.transition='opacity 300ms';el.style.opacity='0';await sleep(320);el.remove();
}
function ask(){
 const id=++turn,q=stages[stage].questions[index];
 hud();answer=q.answer;
 if(q.show)$('#task').textContent=stages[stage].title+' · '+q.show;
 const values=shuffle([...q.choices]);
 bank.classList.remove('solved');
 bank.innerHTML=values.map(v=>`<button class="orb ${v.length>1?'long':''}" data-value="${v}"><span class="${v.length>3?'wide ':''}${v.length>1?'long':''}">${v}</span></button>`).join('');
 options=[...bank.children];
 options.forEach((b,i)=>b.onclick=()=>choose(i,id));
 // Long answers sit on a farther island: long sound, long jump.
 trail.layout(q.long?{platforms:values.map((_,i)=>[.42+i*.24,[.38,.62,.34][i%3]])}:{});
 busy=false;
 repeat=async()=>{const ok=await speak(q.audio);if(id===turn&&!busy&&ok===false)hint()};
 clearTimeout(hintTimer);hintTimer=setTimeout(hint,9000);
 repeat();
}
async function choose(i,id){
 if(id!==turn||busy||options[i].disabled)return;
 busy=true;clearTimeout(hintTimer);silence();
 const b=options[i],correct=b.dataset.value===answer;
 if(!correct){
  b.classList.add('soft');chime('fall');
  await trail.take(i,false);
  b.disabled=true;busy=false;void repeat();hint();return;
 }
 b.classList.add('chosen');bank.classList.add('solved');
 await trail.take(i,true);
 bank.replaceChildren();
 chime('spell-note');
 index++;
 if(index===stages[stage].questions.length){
  if(stage===3)await trail.bankJump(true);
  stage++;index=0;
  if(stage===stages.length){
   $('#task').textContent='Portal open!';
   await trail.advance(true);chime('spell-word');
   document.body.classList.add('victory-screen');
   $('#cover h1').textContent='Portal open!';
   $('#cover p').textContent='Long a · cake · rain · day';
   $('#go').textContent='Play again';$('#go').onclick=()=>location.reload();
   $('#cover').hidden=false;return;
  }
  hud();await splash();
  if(stage===3){await trail.bankJump(false);chime('land')}
 }else await trail.advance(false);
 ask();
}
$('#home').innerHTML=icon('home');$('#home').onclick=()=>location.assign('/students/phonics-genius/short-a');
$('#sound').innerHTML=icon('sound');$('#sound').onclick=()=>{
 on=!on;setSound(on);$('#sound').innerHTML=icon(on?'sound':'mute');
 if(!busy){if(on)repeat();else hint()}
};
$('#hear').onclick=()=>{if(!busy)repeat()};
$('#vowels').innerHTML='<a href="?stage=1" aria-current="true" aria-label="Long a">a</a>';
$('#go').onclick=async()=>{
 $('#cover').hidden=true;hud();
 warm([longA,shortA,...['cape','hat','name','cake','rain','day','snake','plane','whale'].map(wordAudio)]);
 await Promise.all([trail.enter(),splash()]);
 if(stage===3)await trail.bankJump(false);
 ask();
};
if(new URLSearchParams(location.search).has('stage')){hud();$('#go').textContent='Start stage '+(stage+1);$('#go').click()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else if(!busy)repeat()});
window.__longGorgeQA={get state(){return{stage,index,answer,busy}},
 chooseCorrect(){const i=options.findIndex(b=>b.dataset.value===answer);return choose(i,turn)}};
