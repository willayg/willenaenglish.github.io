import {landscape} from './vistas.js?v=22';
import {createTrail} from './trail.js?v=5';
import {mountRunner} from './runner.js?v=3';
import {speak,chime,warm,setSound,silence} from './audio.js?v=3';
import {letters} from './phonics.js?v=r-20261225';
import {icon} from './icons.js?v=3';
import {shuffle} from './modules.js?v=r-20261225';
import {createBunnyAudio} from '../bunny-fox/audio.js?v=clockwork-mix-20261220';
const $=s=>document.querySelector(s), sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const sounds=[...'satpm'], names=['Stream','Blossoms','Towers','Flowers','Mushrooms'];
document.body.dataset.vowel='a';
const sky=$('#sky'), field=$('.field'), bank=$('.choices'), pan=landscape('a');
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
svg.id='awakening';svg.setAttribute('viewBox','0 0 1000 600');svg.setAttribute('preserveAspectRatio','none');
svg.innerHTML='<g class="reward"><path d="M520 340 Q440 390 560 435 T410 600" fill="none" stroke="#205a68" stroke-width="48"/><path d="M520 340 Q440 390 560 435 T410 600" fill="none" stroke="#75dce0" stroke-width="34"/><path class="water" d="M520 340 Q440 390 560 435 T410 600" fill="none" stroke="#e4ffff" stroke-width="3"/></g>'+
'<g class="reward">'+[100,220,780,890].map((x,i)=>'<g transform="translate('+x+' '+(410+i%2*30)+')"><path d="M0 0 Q-8 -65 4 -130 M0 -55 L-35 -95 M0 -70 L35 -105" stroke="#74543a" stroke-width="13" fill="none"/><ellipse cy="-125" rx="48" ry="39" fill="#71b36a"/><circle cx="-29" cy="-125" r="23" fill="#ffb9ce"/><circle cx="25" cy="-145" r="26" fill="#f7d5a3"/><circle cy="-104" r="24" fill="#f9a7bd"/></g>').join('')+'</g>'+
'<g class="reward">'+[330,660].map((x,i)=>'<g transform="translate('+x+' 365)"><path d="M-37 0 L-27 -112 -40 -112 -40 -130 -20 -130 -20 -118 0 -118 0 -130 20 -130 20 -118 40 -118 28 0Z" fill="#839b9c" stroke="#4d6c70" stroke-width="4"/><path d="M-10 0 V-35 Q0 -54 10 -35 V0" fill="#294e57"/><path d="M-7 -90h14v23h-14z" fill="#ffe8a0"/></g>').join('')+'</g>'+
'<g class="reward">'+[70,160,720,950].map((x,i)=>'<g transform="translate('+x+' '+(520+i%2*35)+')"><path d="M0 0 Q-12 -50 0 -85" stroke="#428b59" stroke-width="8" fill="none"/><ellipse cx="-17" cy="-32" rx="22" ry="8" fill="#7ab66a" transform="rotate(25 -17 -32)"/>'+Array.from({length:6},(_,j)=>'<ellipse cy="-105" rx="12" ry="25" fill="'+(i%2?'#f6b46f':'#e98bb7')+'" transform="rotate('+j*60+' 0 -85)"/>').join('')+'<circle cy="-85" r="12" fill="#ffe87e"/></g>').join('')+'</g>'+
'<g class="reward mushroom">'+[40,280,610,830,970].map((x,i)=>'<g transform="translate('+x+' '+(570-i%2*35)+')"><path d="M-6 0 L-4 -35 H5 L9 0Z" fill="#fff0c6"/><path d="M-28 -30 Q-20 -70 0 -67 Q24 -64 29 -30Z" fill="#b6f19b"/><circle cx="-9" cy="-46" r="5" fill="#fffbd5"/><circle cx="12" cy="-42" r="4" fill="#fffbd5"/></g>').join('')+'</g>';
sky.append(svg);
const trail=createTrail(field,false,reduced,mountRunner($('.actor'),''),cam=>{pan(cam);svg.style.transform='translateX('+(-Math.sin(cam*.3)*12)+'px)'});
const effects=createBunnyAudio();
let count=0,busy=true,on=true,answer='',hintTimer,turn=0;
const sound=c=>letters[c].sound;
function cue(n){if(on){if(effects.muted)chime(n==='spell-word'?'complete':'star');else effects.play(n)}}
function hud(){const level=Math.min(4,Math.floor(count/3));$('#meter').innerHTML=sounds.map((c,i)=>'<i class="'+(count>=3*(i+1)?'lit':i===level?'now':'')+'">'+c+'</i>').join('');$('#task').textContent='Wake the '+names[level].toLowerCase();$('#slots').innerHTML=[0,1,2].map(i=>'<i class="'+(count%3>i?'full':'')+'"></i>').join('')}
function repeat(){return speak([sound(answer)])}
function ask(){hud();answer=sounds[Math.floor(count/3)];const id=++turn;const values=shuffle([answer,...shuffle(sounds.filter(c=>c!==answer)).slice(0,count<3?1:2)]);bank.classList.remove('solved');bank.innerHTML=values.map(c=>'<button class="orb" data-value="'+c+'"><span>'+c+'</span></button>').join('');[...bank.children].forEach((b,i)=>b.onclick=()=>choose(i,id));trail.layout({});busy=false;void repeat();clearTimeout(hintTimer);hintTimer=setTimeout(()=>{if(!busy&&id===turn)bank.querySelector('[data-value="'+answer+'"]')?.classList.add('hint')},7000)}
async function choose(i,id){if(busy||id!==turn)return;const b=bank.children[i];if(!b||b.disabled)return;busy=true;clearTimeout(hintTimer);silence();if(b.dataset.value!==answer){cue('fall');await trail.take(i,false);b.disabled=true;busy=false;void repeat();return}b.classList.add('chosen');bank.classList.add('solved');const echo=repeat();await trail.take(i,true);bank.replaceChildren();cue('spell-note');await echo;count++;await trail.advance(false);if(count%3===0){const k=count/3-1;svg.children[k].classList.add('live');sky.classList.add('awake');$('#task').textContent=names[k]+' awakened!';$('#slots').innerHTML='<i class="full"></i>'.repeat(3);cue('spell-word');await sleep(reduced?100:1500)}if(count===15){await trail.advance(true);document.body.classList.add('victory-screen');$('#cover h1').textContent='Forest awakened!';$('#cover p').textContent='15 sounds found';$('#go').textContent='Play again';$('#go').onclick=()=>location.reload();$('#cover').hidden=false;void speak(['https://get-audio-urls.willena.workers.dev/audio/bunny-fox-victory-1--d4b30e5af398bd4e5952b57d09f05a320a6b74d64a6bbad9ab83058eeffb2722.mp3']);return}ask()}
$('#home').innerHTML=icon('home');$('#home').onclick=()=>location.assign('/students/phonics-genius/');
$('#sound').innerHTML=icon('sound');$('#sound').onclick=()=>{on=!on;setSound(on);$('#sound').innerHTML=icon(on?'sound':'mute');if(on&&!busy)void repeat()};
$('#hear').onclick=()=>{if(!busy)void repeat()};
$('#go').onclick=async()=>{effects.unlock();$('#cover').hidden=true;warm(sounds.map(sound));hud();await trail.enter();ask()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
