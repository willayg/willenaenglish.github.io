import {COURSE,CHAPTERS,countParts,targets,wordClip,phoneme,BASES,origin,berth} from './windcliff-data.js?v=1';
import {paintCliffs,choicePose,CLUES} from './windcliff-art.js?v=1';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {icon} from './icons.js?v=3';

const $=s=>document.querySelector(s),param=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const introClip="https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_b1afdd27e8f66c3cd5c35aebd3e7f2bd7e6f30f8.mp3",outroClip="https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_e7f3c22507fd0bb839cda0f9d0ad52b5972f31a6.mp3";
const board=$('#wind-stones'),canvas=$('#wind-scene'),g=canvas.getContext('2d'),fox=$('#wind-fox'),runner=mountRunner(fox,''),music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u),sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const profile=()=>{try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'};
const preview=Number(param.get('stage'))||0,previewRow=preview>=1&&preview<=5?COURSE.findIndex(r=>r.chapter===preview-1):0;
const key='willena:windcliff:v1:'+profile()+(preview?':preview-'+preview:'');
let row=previewRow;
try{const s=JSON.parse(localStorage.getItem(key));if(Number.isInteger(s?.row)&&s.row>=previewRow&&s.row<=COURSE.length)row=s.row}catch{}
let part=0,actor=berth(Math.min(row,COURSE.length)),camera=origin(Math.min(row,COURSE.length)),chapter=COURSE[Math.min(row,COURSE.length-1)].chapter,mode='cover',busy=true,active=false,choices=[],chosen=[],pose='idle',clipProgress,face=1,wind=null,gateLit=COURSE.slice(0,row).filter(r=>r.chapter===4).length,gateOpen=row===COURSE.length,storyTime=0,storyBase=0,storySkip=null,speechSerial=0,W=1,H=1,D=1,metric={x:1,y:1},unit=1,lastFrame=0,hintTimer=0;
function save(){try{localStorage.setItem(key,JSON.stringify({row,version:1}))}catch{}}
function setMode(m){mode=m;Object.assign(document.body.dataset,{mode:m,row:String(row),part:String(part),chapter:String(chapter+1)})}
function hud(){
 const r=COURSE[row];setMode(mode);
 $('#wind-chapters').innerHTML=CHAPTERS.map((s,i)=>'<i class="'+(i<chapter?'done':i===chapter?'current':'')+'" title="'+s.title+'">'+(i+1)+'</i>').join('');
 const gem=COURSE.map((_,i)=>{const a=i*TAU/COURSE.length-Math.PI/2,c=i<row?'#d9f3b8':i===row?'#c1f2ef':'#536e85';return '<path d="M0 -5L3.4 -2.2L3.4 2.2 0 5 -3.4 2.2 -3.4 -2.2Z" transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/COURSE.length)+')" fill="'+c+'" stroke="#abd8d9" stroke-width=".55"/>'}).join('');
 $('#wind-listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#293f59e8" stroke="#abd4d3"/><circle cx="50" cy="50" r="29" fill="#27475c" stroke="#86acb8"/>'+gem+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#e2fff2" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 $('#wind-caption').textContent=mode==='wrong'?'Listen again':mode==='wind'?'Ride the wind!':r?.mode==='pair'?(r.where==='initial'?(part?'Second starting sound':'First starting sound'):(part?'Last sound':'Next-to-last sound')):r?.mode==='recognize'?'Find the first two sounds':r?.mode==='picture'?'Find the picture word':'Find the word';
 $('#wind-slots').innerHTML=r?.mode==='pair'?[0,1].map(i=>'<span class="'+(chosen[i]?'filled':'')+'">'+(chosen[i]||'·')+'</span>').join(''):'';
 $('#wind-clue').hidden=r?.mode!=='picture'||mode==='wind';$('#wind-clue').innerHTML=r?.mode==='picture'?(CLUES[r.word]||''):'';
}
function shuffle(values,salt){const a=[...values];let seed=(row+1)*8123+part*131+salt*97;for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;let j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function resize(){W=canvas.clientWidth||1;H=canvas.clientHeight||1;D=Math.min(devicePixelRatio||1,2);canvas.width=W*D;canvas.height=H*D;unit=Math.max(.58,Math.min(1.05,W/1000,H/700));metric={x:unit/(W/1000),y:unit/(H/700)}}
new ResizeObserver(resize).observe(canvas);resize();
function buttonPositions(t){for(const c of choices){const p=choicePose(COURSE[row],part,c.i,t,row);const b=c.el;b.style.left=(p.x-camera)*W/1000+'px';b.style.top=p.y*H/700-24*unit+'px';b.style.width=Math.max(64,157*unit)+'px';b.style.height=Math.max(48,92*unit)+'px';b.disabled=busy}}
function frame(t){lastFrame=t;
 if(mode==='story'&&storyTime){const d=(t-storyTime)/1000;camera=storyBase+(reduced?0:180*Math.sin(Math.min(1,d/9)*Math.PI));}
 g.setTransform(D*W/1000,0,0,D*H/700,0,0);g.clearRect(0,0,1000,700);
 paintCliffs(g,{camera,time:t,chapter,metric,activeRound:row,activePart:part,choices,actor,wind,gateLit,gateOpen});buttonPositions(t);
 const size=clamp(Math.min(W,H)*.13,52,93);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-camera)*W/1000+'px';fox.style.top=actor.y*H/700+'px';fox.style.setProperty('--facing',face);runner.frame(pose,t/1000,clipProgress);
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
async function say(steps){const gen=++speechSerial;music.setSpeechActive(true);try{return await speak(steps)}finally{if(gen===speechSerial)music.setSpeechActive(false)}}
function cue(){const r=COURSE[row];if(!r)return [];
 if(r.mode==='recognize')return [...r.blend].map(phoneme).concat(wordClip(r));
 if(r.mode==='pair')return [phoneme(r.blend[part])];
 return [wordClip(r)];
}
function hear(){if(active&&!busy&&row<COURSE.length){music.unlock();void say(cue())}}
function clearChoices(){clearTimeout(hintTimer);choices=[];board.replaceChildren()}
function makeChoices(){
 let r=COURSE[row];clearChoices();if(!r)return;
 const {answer,options}=targets(r,part);const arr=shuffle(options,0);
 choices=arr.map((value,i)=>{const b=document.createElement('button');b.className='wind-stone';b.type='button';b.dataset.value=value;b.setAttribute('aria-label',value);const c={value,i,el:b,state:'idle',start:performance.now()};b.onclick=()=>choose(c);board.append(b);return c});
 busy=false;setMode('choose');hud();buttonPositions(performance.now());
 hintTimer=setTimeout(()=>{if(!busy&&row<COURSE.length){const c=choices.find(x=>x.value===answer);if(c)c.state='correct'}},12500);
 hear()
}
async function teach(r){
 const lesson=$('#wind-lesson'),pieces=$('#wind-pieces'),word=$('#wind-model-word');
 busy=true;setMode('teaching');hud();pieces.classList.remove('joined');pieces.replaceChildren();word.textContent='';
 $('#wind-model-label').textContent=r.where==='initial'?'Two starting sounds':'Two ending sounds';
 for(const c of r.blend){const e=document.createElement('span');e.textContent=c;pieces.append(e)}
 lesson.hidden=false;await sleep(reduced?80:350);
 const cells=[...pieces.children];await say([...r.blend].map((c,i)=>({src:phoneme(c),el:cells[i]})));
 await sleep(180);pieces.classList.add('joined');
 const index=r.where==='initial'?0:r.word.length-r.blend.length;
 word.innerHTML=r.word.slice(0,index)+'<b>'+r.word.slice(index,index+r.blend.length)+'</b>'+r.word.slice(index+r.blend.length);
 music.play('forest-orb',.23);await say([{src:wordClip(r),el:word}]);await sleep(700);lesson.hidden=true;
}
async function beginRound(){
 if(row>=COURSE.length){await finish();return}
 busy=true;chosen=[];part=0;chapter=COURSE[row].chapter;clearChoices();hud();
 const r=COURSE[row];warm([wordClip(r),...r.blend].filter(Boolean).map((v,i)=>i===0?v:phoneme(v)));
 if(r.mode==='recognize'||r.mode==='pair')await teach(r);
 makeChoices()
}
function animate(ms,callback){return new Promise(resolve=>{const start=performance.now();function tick(t){const u=clamp((t-start)/ms,0,1);callback(u,t);if(u<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})}
async function leap(c){const from={...actor};pose='jump';music.play('jump');await animate(reduced?250:650,(v,t)=>{const dest=choicePose(COURSE[row],part,c.i,t,row),u=ease(v);actor={x:mix(from.x,dest.x,u),y:mix(from.y,dest.y,u)-Math.sin(Math.PI*v)*100};clipProgress=v});actor=choicePose(COURSE[row],part,c.i,performance.now(),row);pose='idle';clipProgress=undefined;music.play('land')}
async function flyToNext(){
 const from={...actor},to=berth(row+1),cam=camera,nextCam=origin(row+1),duration=reduced?430:2050;
 setMode('wind');hud();wind={start:performance.now(),duration};pose='jump';face=1;music.play('forest-orb',.45);
 await animate(duration,u=>{const v=ease(u),lift=Math.pow(Math.sin(Math.PI*u),.85)*(chapter===3?197:245);actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v)-lift+Math.sin(u*TAU*2)*9*Math.sin(Math.PI*u)};camera=mix(cam,nextCam,v);clipProgress=clamp(u*.65,.12,.8)});
 actor=to;camera=nextCam;wind=null;pose='idle';clipProgress=undefined;music.play('land',.65);await sleep(180)
}
async function choose(c){
 if(!active||busy||!choices.includes(c))return;clearTimeout(hintTimer);busy=true;silence();const r=COURSE[row],a=targets(r,part).answer;
 if(c.value!==a){c.start=performance.now();c.state='wrong';setMode('wrong');hud();music.play('forest-wither');try{navigator.vibrate?.([45,35,65])}catch{};await sleep(800);c.state='idle';busy=false;setMode('choose');hud();hear();return}
 c.state='correct';c.start=performance.now();setMode('jump');hud();music.play('forest-orb',.4);await leap(c);
 if(r.mode==='pair'){chosen[part]=a;hud();await say([phoneme(a)])}else await say([wordClip(r)]);
 if(part<countParts(r)-1){const cam=camera;clearChoices();part++;setMode('transition');await animate(reduced?120:500,u=>{camera=mix(cam,origin(row,part),ease(u))});makeChoices();return}
 if(r.mode==='pair'){// Both distinct consonants have now been articulated.
  await say([...r.blend].map(phoneme).concat(wordClip(r)));
 }
 clearChoices();if(r.chapter===4)gateLit++;
 music.setForestGrowth(Math.min(13,Math.round((row+1)/COURSE.length*13)));await flyToNext();
 row++;save();chapter=COURSE[Math.min(row,COURSE.length-1)].chapter;part=0;setMode('transition');hud();
 if(row>=COURSE.length){await finish();return}await beginRound()
}
async function story(kind){
 busy=true;setMode('story');hud();const el=$('#wind-story');el.hidden=false;storyBase=camera;storyTime=performance.now();const isIntro=kind==='intro';
 $('#wind-story-en').textContent=isIntro?'Beyond the ravine lies Windcliff Peaks. Two sounds together can wake the winds. Listen carefully, and ride them to the summit.':'The winds have returned. The peaks are singing again. Well done, little explorer!';
 $('#wind-story-ko').textContent=isIntro?'협곡 너머 바람 봉우리가 있어요. 두 소리가 모이면 바람이 깨어나요. 잘 듣고 정상까지 날아가요.':'바람이 돌아왔어요. 봉우리들이 다시 노래해요. 잘했어요!';
 let done;const skip=new Promise(r=>done=r);storySkip=()=>{silence();done()};
 await Promise.race([(async()=>{await say([isIntro?introClip:outroClip]);await sleep(800)})(),skip]);
 storySkip=null;el.hidden=true;storyTime=0;camera=storyBase;
}
async function finish(){
 row=COURSE.length;gateOpen=true;gateLit=3;active=false;busy=true;clearChoices();setMode('transition');hud();save();music.play('forest-complete');await sleep(600);
 await story('outro');setMode('finished');$('#wind-finish').hidden=false;
}
$('#wind-home').innerHTML=icon('home');$('#wind-fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#wind-fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
$('#wind-listen').onclick=hear;$('#wind-skip').onclick=()=>storySkip?.();setSound(!music.muted);bindBunnyMute($('#wind-mute'),music,muted=>setSound(!muted));
async function start(){
 if(active)return;active=true;busy=true;$('#wind-cover').hidden=true;music.unlock();music.startForest(Math.round(row/COURSE.length*13),'frozen');warm([introClip,outroClip]);
 if(row>=COURSE.length){await finish();return}
 if(row===0&&param.get('story')!=='0')await story('intro');await beginRound()
}
function restart(){try{localStorage.removeItem(key)}catch{}location.reload()}
$('#wind-start').onclick=start;$('#wind-restart').onclick=restart;$('#wind-again').onclick=restart;if(row>previewRow){$('#wind-start').textContent=row===COURSE.length?'Visit summit':'Continue';$('#wind-restart').hidden=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else hear()});window.addEventListener('pagehide',()=>{silence();music.stop?.()});
hud();
