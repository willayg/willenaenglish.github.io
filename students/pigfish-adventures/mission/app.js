import {installFloorLighting} from './assets/floor-caustics.js?v=light1';
import {installIllustratedBedroom} from './assets/illustrated-bedroom.js?v=game2';
import {installRetroBedroom} from './assets/retro-bedroom.js?v=20261206-bedroom1';
import {installPixelSkin} from './assets/pixel-skin.js?v=20261206-pixel1';
import {createNarrativeGuide,repairJoinedWords,likelyAttempt} from '../../shared/voice-games/narrative-guide.js?v=20261206-release1';
import {createContextMemory,conversationalText,parseContextSpeech,resolveContextSpeech,splitActionClauses} from '../../shared/voice-games/context-engine.js?v=20261206-release1';
import {recoverKeywordIntent,recoverEmbeddedCommand} from '../../shared/voice-games/keyword-intent.js?v=2';
import {keywordTargets,getKeywordSpecs} from './engine/keyword-config.js?v=1';
import {createCloudPlaytest} from '../../shared/voice-games/cloud-playtest.js?v=20261208-retention';
import {resolveReaction,reactionNames} from '../../shared/voice-games/interactions.js?v=1';
import {language,speechAliases,allowCorrection} from './engine/language-config.js?v=2';
import {resolveAffirmation} from '../../shared/voice-games/language.js?v=2';
import {chooseSpeech} from '../../shared/voice-games/speech-match.js?v=2';
import {createPlaytest} from '../../shared/voice-games/playtest.js?v=20261208-retention';
import {celebrate} from './engine/finale.js?v=cast1';
import {installCastSprites} from './assets/cast-renderer.js?v=cast22';
import {guardSVG} from './assets/royal-guard.js?v=1';
import {characters} from './assets/characters.js?v=20261206-ocean1';
import {scenery,homeBedCover} from './assets/flat-scenery.js?v=palace1';
import {objectArt} from './assets/objects.js?v=20261206-ocean1';
import {mission} from './missions/01.js?v=20261206-ocean1';
import {fresh,load,save,check,hint,clean,findRule,unlock,apply} from './engine/state.js?v=20261205-reactions1';
import {match,trickDefs,secretNames,costumeArt} from './engine/commands.js?v=20261205-reactions1';
import {createVoice} from '../../shared/voice-games/voice.js?v=20261208-audio-stable1';
import {manifest} from './assets/audio/manifest.js?v=20261207-hints-pig1';
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms)),names={...secretNames,...mission.extraSecrets,...reactionNames};
import {depth,approachPoint,achievementIcon,configureV2,migrateV2,mapArt,actorPosition,objectDepth,contactPoint,mapLandmarks,mapRoute,adventureMap,guardArt} from './v2/world.js?v=10';
import {languageMedals,storyMedals,routeMedals,doorLanguage,createCollection,storyAwardFor,catalog,actionLanguage,grammarRule,socialMedal} from './v2/achievements.js?v=4';
import {parsePickupGroup,pickupPlan} from './v2/pickup-group.js?v=1';
import {playerCommand,nextCommand,blockerText} from './v2/player-commands.js?v=3';
import {createRunScope,readRun} from './v2/run-scope.js?v=2';
import {npcConversation,dismissal} from './v2/npc-conversation.js?v=1';
import {worldIntent} from './v2/world-intents.js?v=1';
import {chatPlan,unsafeCommand,sceneAside} from './v2/chatty-intent.js?v=2';
import {behaviorIntent,developerComment} from './v2/behavior-patches.js?v=2';
import {beginnerIntent} from './v2/beginner-intent.js?v=1';
import {groundItems,groundItem,sceneGround,sceneObjects,removeGround,expelItem,groundRule,groundAllows,strandedItem,sharkNotices,claimSock,alternativeIntent,distractWithDuck} from './v2/alternative-routes.js?v=3';
const gameV2=document.body.dataset.gameVersion==='2';
const studentRelease=gameV2&&document.documentElement.classList.contains('pf-release');
const tapHints=gameV2&&(studentRelease||new URLSearchParams(location.search).get('hints')!=='1');
let touchClues=null;
if(tapHints)document.body.classList.add('tap-hints');
let studentApi=null,studentAccount=null;
if(studentRelease){
 studentApi=await import('./v2/student-playtest.js?v=20261208-retention');
 studentAccount=await studentApi.initializeStudentPlaytest();
 if(!studentAccount)throw Error('Student playtest access unavailable');
 const sceneWrap=$('stage').parentElement,frame=sceneWrap.parentElement,controls=document.createElement('div');controls.className='pf-controls';
 const inventory=document.querySelector('.inventory-panel'),speech=$('speechPanel'),said=document.querySelector('.speech-transcript'),voiceButtons=document.querySelector('.primary-adventure-controls');
 sceneWrap.append(inventory,said);controls.append(speech,voiceButtons,$('v2Typing'));frame.append(controls);
 const count=$('inventoryCount');new MutationObserver(()=>{count.dataset.empty=String(count.textContent==='0')}).observe(count,{childList:true,characterData:true,subtree:true});count.dataset.empty=String(count.textContent==='0');
}
const releasePrefix=studentRelease?'pigfish-student:'+studentAccount.id+':':'pigfish-v2:';
const studentRewardQueue=[];let rewardShowing=false;
function rewardPopup(reward){
 if(!studentRelease)return;studentRewardQueue.push(reward);if(rewardShowing)return;
 const next=()=>{const v=studentRewardQueue.shift();if(!v){rewardShowing=false;return}rewardShowing=true;
 const node=document.createElement('div'),small=document.createElement('span');node.className='pf-reward-pop';node.setAttribute('role','status');node.textContent='+'+v.points+' Points';small.textContent='+'+v.energy+' Jelly Energy';node.append(small);$('stage').parentElement.append(node);
 setTimeout(()=>{node.remove();next()},2800)};
 next();
}
const cheatMode=gameV2&&!studentRelease&&new URLSearchParams(location.search).get('cheat')==='1';
if(gameV2){configureV2(mission);mission.stages[0].rules.find(r=>r.id==='door').set.messengerDismissed=false;mission.stages[0].intro='This is Pigfish. Pigfish is sleeping. Again. You can talk to him.';for(const [id,m] of Object.entries({...languageMedals,...storyMedals,...routeMedals}))names[id]=m.title;}
let storage;try{const local=localStorage;storage=gameV2?{getItem:k=>local.getItem(releasePrefix+k),setItem:(k,v)=>local.setItem(releasePrefix+k,v),removeItem:k=>local.removeItem(releasePrefix+k)}:local;}catch{storage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};}

const runs=gameV2?createRunScope({storage,tab:{getItem:k=>sessionStorage.getItem(studentRelease?releasePrefix+k:k),setItem:(k,v)=>sessionStorage.setItem(studentRelease?releasePrefix+k:k,v)},keys:()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(releasePrefix)).map(k=>k.slice(releasePrefix.length));}catch{return [];}}}):null;
const scopedProgress=gameV2?{getItem:k=>runs.current().getItem(k),setItem:(k,v)=>runs.current().setItem(k,v)}:storage;
// Legacy recovery remains read-only, never merged into a newly scoped run.
const gameId=studentRelease?'pigfish-student-mission-01':gameV2?'pigfish-mission-01-v2':'pigfish-mission-01';
const recoveryKeys=['pigfish-playtest-transcript-v1',gameId+'-cloud-outbox-v1','pigfish-mission-01'];
function readRecovery(){
 const result={};
 for(const key of recoveryKeys){try{const raw=storage.getItem(key);result[key]=raw===null?null:JSON.parse(raw);}catch{result[key]=null;}}
 return result;
}
const recoveryBefore=readRecovery();
function recoverySnapshot(){
 const current=readRecovery(),old=recoveryBefore;
 const entries=Array.isArray(old[recoveryKeys[0]])?old[recoveryKeys[0]]:[];
 const pending=Array.isArray(old[recoveryKeys[1]])?old[recoveryKeys[1]]:[];
 return {format:'pigfish-playtest-recovery-v1',exportedAt:new Date().toISOString(),entries,pending,progress:old[recoveryKeys[2]],currentEntries:Array.isArray(current[recoveryKeys[0]])?current[recoveryKeys[0]]:[],currentPending:Array.isArray(current[recoveryKeys[1]])?current[recoveryKeys[1]]:[]};
}

const illustratedMode=gameV2||new URLSearchParams(location.search).get('art')==='illustrated';
let castSprites=null;
const bedroomMode=!gameV2&&new URLSearchParams(location.search).get('art')==='bedroom';
const testMode=!studentRelease&&(illustratedMode||bedroomMode||new URLSearchParams(location.search).get('test')==='1');
const pixelMode=!gameV2&&new URLSearchParams(location.search).get('art')==='pixel';
const progressStorage=testMode&&!gameV2?{getItem:()=>null,setItem:()=>{}}:scopedProgress;
let s=load(mission,progressStorage),busy=false,generation=0,x=25,y=58,dir=1,line='',speaker='narrator',selected=null,toastTimer=0,audio=null,cruise=null,shownStage=-1,completionDismissed=false,finaleRunning=false,lastSpoken=new Map(),lastBlockedAt=0,lastAssistAt=0,lastHeard='',voiceStarted=false,voiceState=null,pendingOffer=null;
if(gameV2)migrateV2(s);
let activePlays=0,pendingInterruption=null,interruptTimer=0,openingExchangeGeneration=null;
const achievementCatalog=gameV2?catalog(names):{},collection=gameV2?createCollection(storage,achievementCatalog,s.secrets):null;
if(studentRelease)collection.merge(studentAccount.earned.filter(k=>k.startsWith('achievement:')).map(k=>k.slice(12)));if(gameV2&&s.complete)collection.add('story:hero');
const contextMemory=createContextMemory(),guide=createNarrativeGuide();
function guideSync(){guide.sync(JSON.stringify([s.stage,s.flags[s.stage],s.inventory.slice().sort(),s.eaten,s.complete]));}
let cloudStatus={active:false,pending:0,message:''};
let updateLoggingUI=()=>{};
let cloud,transcript;
const cloudTransports=new Map();
function installRunRecorder(){
 const id=gameV2?runs.id:null,store=gameV2?runs.at(id):storage;
 const c=studentRelease?studentApi.createStudentTransport({storage:store,gameId,sessionId:id,onReward:rewardPopup,onStatus:v=>{if(id!==runs.id)return;cloudStatus=v;updateLoggingUI();}}):createCloudPlaytest({storage:store,gameId,maxAgeMs:86400000,version:gameV2?'game2':'ocean1',sessionId:id,endpoint:'https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/voice-game-playtest',onStatus:v=>{if(gameV2&&id!==runs.id)return;cloudStatus=v;const el=$('playtestStatus');el.textContent=gameV2?v.message+(v.pending?' · '+v.pending+' queued':''):/invalid|unavailable|buffer full/i.test(v.message)?v.message:'';el.hidden=!el.textContent;updateLoggingUI();}});
 cloud=c;if(gameV2)cloudTransports.set(id,c);
 transcript=createPlaytest({maxAgeMs:86400000,storage:studentRelease?studentApi.transcriptStorage(store,gameId):store,gameId,storageKey:'pigfish-playtest-transcript-v1',format:'pigfish-playtest-v1',version:gameV2?'game2':'ocean1',onEntry:e=>c.add(e),onChange:()=>updateLoggingUI(),context:()=>({...(id?{runId:id}:{}),testMode,art:gameV2?'illustrated-v2':illustratedMode?'bedroom-illustrated':bedroomMode?'bedroom-native':pixelMode?'pixel':'vector',stage:mission.stages[s.stage].id,stageNumber:s.stage+1,inventory:[...s.inventory],eaten:s.eaten,complete:s.complete})});
}
installRunRecorder();
function newRunRecording(){
 if(!gameV2)return;
 const enabled=transcript.enabled,authorized=cloud.active&&validCode(testCode)&&!/invalid test code/i.test(cloudStatus.message);
 if(enabled)transcript.add('run-ended');
 cloud.stop();void cloud.flush();runs.newRun();s=fresh(mission);cloudStatus={active:false,pending:0,message:''};installRunRecorder();
 if(studentRelease)cloud.start();else if(authorized)cloud.start(testCode);
 if((enabled||studentRelease)&&!transcript.enabled)transcript.toggle();
 $('recoveryRun').value='current';updateLoggingUI();
}

$('art').innerHTML=characters.pigfish;
function position(nx,ny,face=true){if(face&&Math.abs(nx-x)>1)dir=nx>x?1:-1;x=nx;y=ny;$('pig').style.left=x+'%';$('pig').style.top=y+'%';$('face').style.transform='scaleX('+(-dir)+')';if(gameV2)$('pig').style.zIndex=depth(y,6);}
function setCostume(id){$('costume').innerHTML=id==='princess'?'<svg viewBox="0 0 1024 1024"><g stroke="#875078" stroke-width="13" stroke-linejoin="round"><path d="M405 653Q530 685 660 630L850 873Q720 954 528 907Q350 949 214 860Z" fill="#f8a8e1"/><path d="M405 653Q530 685 660 630L682 690Q530 748 373 711Z" fill="#ffe0f6"/><path d="M115 222L99 91L185 151L236 48L293 153L375 90L357 226Z" fill="#fbd778"/><path d="M115 222L357 226L351 259L121 255Z" fill="#f7b651"/></g></svg>':costumeArt[id]?'<svg viewBox="0 0 1024 1024">'+costumeArt[id]+'</svg>':'';}
function visibleObjects(){const stage=mission.stages[s.stage];return gameV2?sceneObjects(stage,s,visible):stage.objects.filter(visible);}
function visible(o){if(gameV2&&s.stage===0&&o.id==='messenger'&&s.flags[0].messengerDismissed)return false;return (!o.when||check(s,o.when))&&(!o.unless||!check(s,o.unless))&&!s.inventory.includes(o.id)&&s.eaten!==o.id&&!s.delivered.includes(o.id);}
function render(){touchClues?.clear();const stage=mission.stages[s.stage],flags=s.flags[s.stage];contextMemory.sync(stage.id);guideSync();if(shownStage!==s.stage){$('scene').innerHTML=scenery[stage.id];$('fx').replaceChildren();shownStage=s.stage;$('stage').dataset.scene=stage.id;if(gameV2)closeInspection();} $('location').textContent=stage.name;$('stage').dataset.pirateFriend=String(!!s.flags[2]?.friend);if(gameV2)$('stage').dataset.pirateSocksOff=String(!!s.flags[2]?.pirateSocksOff);
 if(illustratedMode)$('retroNotice').textContent=gameV2?'Version 2 · shared mission engine · playtest':'Illustrated character sprites · playtest';
 if(gameV2){$('chapterCount').textContent='Scene '+(s.stage+1)+' of '+mission.stages.length;$('chapterTitle').textContent=stage.name;$('inventoryCount').textContent=String(s.inventory.length);$('secretCount').textContent=String(s.secrets.length);updateAchievementCounts();$('bag').setAttribute('aria-label','Inventory: '+s.inventory.length+' items');}
 if(bedroomMode)$('retroNotice').textContent=stage.id==='home'?'Native pixel bedroom · playtest':'Native pixel bedroom only · this scene uses vector art';
 if(cheatMode){$('cheatLevels').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('current',i===s.stage);b.setAttribute('aria-current',i===s.stage?'step':'false');});$('cheatReplay').textContent='↻ Replay '+(s.stage+1);}
 if(testMode){$('testPrev').disabled=s.stage===0;$('testNext').disabled=s.stage===mission.stages.length-1;$('testLevels').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('current',i===s.stage);b.setAttribute('aria-current',i===s.stage?'step':'false');});}
 $('progress').replaceChildren(...mission.stages.map((_,i)=>{const n=document.createElement('span');n.className=s.complete||i<s.stage?'done':i===s.stage?'current':'';return n;}));
 $('props').replaceChildren(...visibleObjects().map(o=>{const el=document.createElement('div');el.className='object';if(gameV2&&o.ground&&!tapHints){el.classList.add('ground-item');el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label','Pick up '+o.id+' from the floor');const take=()=>{if(!busy)void play('take '+o.id,{source:'touch',method:'ground-pickup',decision:{rule:groundRule(s,o.id),text:'take '+o.id}});};el.onclick=take;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();take();}};}el.dataset.id=o.id;if(tapHints){el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Discover '+o.id.replace(/-/g,' '));}el.style.left=o.x+'%';el.style.top=o.y+'%';el.style.width=o.size+'%';if(gameV2)el.style.zIndex=objectDepth(o);if(o.height)el.style.height=o.height+'%';const color=o.id.slice(4);el.innerHTML=objectArt(o.id,!!flags['open'+color[0]?.toUpperCase()+color.slice(1)]);return el;}));
 $('cast').replaceChildren(...stage.actors.filter(visible).map(original=>{const o=gameV2?actorPosition(original,flags):original;const el=document.createElement('div');el.className='npc';el.dataset.id=o.id;if(tapHints){el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label','Discover '+o.id);}el.style.left=o.x+'%';el.style.top=o.y+'%';el.innerHTML=characters[o.id];if(gameV2){el.style.zIndex=depth(o.y,o.id==='octopus'&&flags.octopusMoved?-12:0);if(o.id==='octopus')el.dataset.awake=String(!!flags.octopusAwake);if(flags[o.id+'Angry'])el.dataset.mood='angry';}return el;}));if(s.complete&&!finaleRunning&&mission.finale&&stage.actors.some(o=>o.id===mission.finale.recipient)){const el=document.createElement('div');el.className='received-gift';el.innerHTML=objectArt(mission.finale.reward);el.style.left=mission.finale.rewardX+'%';el.style.top=mission.finale.rewardY+'%';$('cast').append(el);}
 $('pig').classList.toggle('sleep',!!flags.sleeping);const oldCover=$('fx').querySelector('.bed-cover');if(stage.id==='home'&&flags.sleeping){if(!oldCover){const cover=document.createElement('div');cover.className='bed-cover';cover.innerHTML=homeBedCover;$('fx').append(cover);}}else oldCover?.remove();$('bag').replaceChildren(...s.inventory.map(id=>{const el=document.createElement(gameV2?'button':'span');el.className='item';if(gameV2){el.type='button';el.setAttribute('aria-label','Inspect '+id);el.onclick=()=>{if(tapHints&&id==='letter'&&s.stage===0&&!s.flags[0].read){touchClues?.reveal(id,el);}else if(id==='letter'&&s.stage===0&&!s.flags[0].read&&!busy){void play('read the letter',{source:'touch',method:'bag-read'});}else inspectItem(id);};}el.innerHTML=objectArt(id);const t=document.createElement('span');t.textContent=id;el.append(t);return el;}));if(!s.inventory.length)$('bag').textContent=studentRelease?'':'Your bag is empty.';
 if(gameV2){$('pig').style.zIndex=depth(y,6);$('royalGameOver').hidden=!(s.stage===4&&s.flags[4].royalGuardCaught&&!s.complete);}$('secrets').textContent=s.secrets.length+' secret discoveries';$('completion').hidden=!s.complete||completionDismissed||finaleRunning;$('score').textContent=s.secrets.length+' secrets discovered';save(s,progressStorage);}
function award(id){if(unlock(s,id)){announceSecret(id);render();}}
async function runFinale(g){
 if(!mission.finale||g!==generation)return;
 finaleRunning=true;completionDismissed=false;render();
 try{await celebrate({config:mission.finale,stage:$('stage'),cast:$('cast'),objectArt,characters,wait,say,animatePig:(cls,ms)=>anim(cls,ms,g),position,tone,valid:()=>g===generation,showCompletion:()=>{if(g===generation)$('completion').hidden=false;}});}
 finally{if(g===generation){finaleRunning=false;render();$('explore').focus?.({preventScroll:true});}}
}
let medalQueue=[],medalShowing=false,medalGeneration=-1;
function announceSecret(id){
 if(gameV2){const isNew=collection.add(id);if(studentRelease&&Object.hasOwn(achievementCatalog,id))transcript.add('secret-discovery',{secret:id,title:names[id]||id});if(!isNew)return;updateAchievementCounts();if(!studentRelease)transcript.add('secret-discovery',{secret:id,title:names[id]||id});if(medalGeneration!==generation){medalGeneration=generation;medalQueue=[];medalShowing=false;clearTimeout(toastTimer);}medalQueue.push(id);showNextMedal();return;}
 const toast=$('toast');toast.replaceChildren();const star=document.createElement('span'),label=document.createElement('small'),title=document.createElement('strong');star.className='discovery-medal';star.textContent='★';label.textContent='SECRET DISCOVERED!';title.textContent=names[id]||id;toast.append(star,label,title);toast.hidden=false;toast.classList.remove('discovery-pop');void toast.offsetWidth;toast.classList.add('discovery-pop');clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;toast.classList.remove('discovery-pop');},2800);
 for(let i=0;i<18;i++){const a=i*Math.PI/9,e=document.createElement('span');e.className='discovery-spark';e.textContent=i%3===0?'✦':'•';e.style.setProperty('--dx',Math.cos(a)*(60+i%4*15)+'px');e.style.setProperty('--dy',Math.sin(a)*(38+i%4*12)+'px');e.style.setProperty('--h',String((i*43+30)%360));$('stage').append(e);setTimeout(()=>e.remove(),1250);}
 tone(660,880,.16,'sine');setTimeout(()=>tone(880,1320,.22,'sine'),170);transcript.add('secret-discovery',{secret:id,title:names[id]||id});
}
function collectMedal(id){if(gameV2&&id)announceSecret(id);}
function updateAchievementCounts(){if(!gameV2)return;const n=collection.count(),total=Object.keys(achievementCatalog).length;$('menuAchievementCount').textContent=n+' / '+total;$('gameAchievementCount').textContent=n+' / '+total;$('completionAchievementCount').textContent=n+' / '+total+' achievements collected';}
function openAchievementBook(){if(!gameV2)return;const book=$('achievementBook'),list=$('achievementGrid');updateAchievementCounts();$('bookProgress').textContent=collection.count()+' of '+Object.keys(achievementCatalog).length+' collected';list.replaceChildren();for(const category of ['Story','Alternative Routes','Language','Interactions','Tricks & secrets']){const entries=Object.entries(achievementCatalog).filter(([,v])=>v.category===category);const section=document.createElement('section'),heading=document.createElement('h3'),grid=document.createElement('div');grid.className='achievement-grid';heading.textContent=category+' · '+entries.filter(([id])=>collection.has(id)).length+' / '+entries.length;section.append(heading,grid);for(const [id,m] of entries){const earned=collection.has(id),hint=category==='Language'||category==='Story',cell=document.createElement('div'),icon=document.createElement('span'),title=document.createElement('strong'),description=document.createElement('small');cell.className='achievement-cell';cell.dataset.earned=String(earned);icon.className='achievement-emblem';icon.innerHTML=earned||hint?achievementIcon(id):'<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="#2f4559" stroke="#728895" stroke-width="3"/><path d="M37 45V36a13 13 0 0 1 26 0v9M32 45H68V72H32Z" fill="none" stroke="#b0c2c6" stroke-width="5" stroke-linejoin="round"/></svg>';title.textContent=earned||hint?m.title:'Undiscovered';description.textContent=earned?(category==='Alternative Routes'?m.description:'Collected'):hint?(m.example||m.description):'Secret achievement';cell.append(icon,title,description);grid.append(cell);}list.append(section);}book.showModal();}
function showNextMedal(){if(medalShowing||!medalQueue.length)return;medalShowing=true;const id=medalQueue.shift(),g=generation,toast=$('toast');toast.replaceChildren();const medal=document.createElement('span'),body=document.createElement('div'),label=document.createElement('small'),title=document.createElement('strong');medal.className='discovery-medal';medal.innerHTML=achievementIcon(id);label.textContent=id.startsWith('language:')?'LANGUAGE ACHIEVEMENT':id.startsWith('route:')?'ALTERNATIVE ROUTE':'ACHIEVEMENT UNLOCKED';title.textContent=names[id]||id;body.append(label,title);toast.append(medal,body);toast.hidden=false;toast.classList.remove('discovery-pop');void toast.offsetWidth;toast.classList.add('discovery-pop');tone(660,880,.16,'sine');toastTimer=setTimeout(()=>{toast.hidden=true;toast.classList.remove('discovery-pop');medalShowing=false;if(g===generation)showNextMedal();else medalQueue=[];},2600);}
function closeInspection(){if(gameV2){$('inspection').hidden=true;syncSceneSpeech();}}
function inspectItem(id){
 if(!gameV2||!s.inventory.includes(id))return;
 const panel=$('inspection'),body=$('inspectionBody');$('inspectionTitle').textContent=id==='letter'?'A letter from the King':id==='map'?'The pirate’s map':id[0].toUpperCase()+id.slice(1);body.replaceChildren();
 if(id==='letter'){const paper=document.createElement('div');paper.className='letter-paper';paper.innerHTML='<div class="letter-seal">'+objectArt('crown')+'</div><p>Dear Pigfish,</p><p>Help! I cannot find my crown. Please find it!</p><p class="letter-signature">The King</p>';body.append(paper);}
 else if(id==='map'){const map=document.createElement('div');map.className='map-paper adventure-map';map.innerHTML=adventureMap();const note=document.createElement('p');note.className='map-note';note.textContent='Tap a destination.';for(const place of mapLandmarks){const b=document.createElement('button');b.type='button';b.className='map-landmark';b.style.left=place.x+'%';b.style.top=place.y+'%';const route=mapRoute(s.stage,s.flags,s.inventory,place.id);b.dataset.available=String(!!route);const pin=document.createElement('span');pin.className='map-pin';pin.textContent={home:'⌂',kelp:'≋',ship:'⚓',cave:'◆',palace:'♛'}[place.id];const label=document.createElement('span');label.textContent=place.name;b.append(pin,label);b.onclick=()=>{if(busy)return;const command=mapRoute(s.stage,s.flags,s.inventory,place.id);if(command){closeInspection();void play(command);}else note.textContent=mission.stages[s.stage].id===place.id?'You are here: '+place.name:place.name+' — not available from here yet.';};map.append(b);}body.append(map,note);}
 else{const art=document.createElement('div');art.className='item-preview';art.innerHTML=objectArt(id);body.append(art);}
 panel.hidden=false;syncSceneSpeech();transcript.add('item-inspected',{item:id});
}
function syncSceneSpeech(){
 if(!gameV2)return;
 const bubble=$('sceneSpeech'),actor=$('cast').querySelector('[data-id="'+speaker+'"]'),atDoor=s.stage===0&&speaker==='messenger'&&!s.flags[0].doorOpen,visibleSpeaker=!!actor||speaker==='pigfish'||atDoor;
 const show=visibleSpeaker&&line.length<=120&&!!voiceState?.speaking&&$('inspection').hidden&&!s.complete;
 // The inspection and completion overlays take precedence.
 bubble.hidden=!show;
 if(!show)return;
 bubble.classList.toggle('door-speaker',atDoor);const node=actor||$('pig'),ax=atDoor?79.5:parseFloat(node.style.left)||50,ay=atDoor?48:parseFloat(node.style.top)||55;
 const center=Math.max(23,Math.min(77,ax));bubble.style.left=center+'%';bubble.style.top=Math.max(5,ay-33)+'%';bubble.style.setProperty('--tail',Math.max(12,Math.min(88,50+(ax-center)*2.5))+'%');$('sceneSpeechText').textContent=line;
}
// Keep the full blocker on screen, but read only its recorded next step if the full sentence has no clip.
function recordedHintText(text,who,recordings){
 if(who!=='narrator'||recordings['narrator|'+text])return text;
 const command=text.match(/\sTry: ([^.!?]+)\.$/)?.[1];
 const line=command?'Try saying: '+command+'.':'';
 return line&&recordings['narrator|'+line]?line:text;
}
const pigfishPickupLines=Object.freeze({"takeLetter":"A letter from the King! I'd better read it.","takeKey":"I think this key might come in handy.","takeSock":"Phew! That sock smells!","takeCrown":"I found the crown!"});
function pigfishSays(text,legacyText){return gameV2?say(text,'pigfish'):say(legacyText);}
function say(text,who='narrator',force=false){
 const key=who+'|'+text,now=Date.now();
 // Leave the current story subtitle alone for repeat chatter; explicit replay and hints bypass this.
 if(!force&&who==='narrator'&&lastSpoken.has(key)&&now-lastSpoken.get(key)<12000){transcript.add('narration-suppressed',{text,speaker:who,reason:'recent repeat'});return Promise.resolve();}
 lastSpoken.set(key,now);if(lastSpoken.size>100)lastSpoken.delete(lastSpoken.keys().next().value);
 if(gameV2&&pendingInterruption?.generation===generation){transcript.add('narration-suppressed',{text,speaker:who,reason:'queued spoken interruption'});return Promise.resolve();}
 const offer=mission.stages[s.stage].promptOffers?.find(o=>o.line===text);if(offer)pendingOffer={stage:s.stage,rule:offer.rule,until:Date.now()+60000};
 guideSync();const question=mission.stages[s.stage].questions?.find(o=>o.line===text);if(question)guide.ask(question);
 if(!text.startsWith('Which one?'))rememberNarration(text,who);line=text;speaker=who;$('speaker').textContent=who.toUpperCase();$('line').textContent=text;if(gameV2)syncSceneSpeech();transcript.add('narration',{speaker:who,text});castSprites?.speak(who);return Promise.resolve(voice.say(gameV2?recordedHintText(text,who,manifest):text,who)).finally(()=>castSprites?.speak(''));
}
function storyHint(){if(s.eaten)return hint(mission,s);const stage=mission.stages[s.stage];const recovery=stage.recovery?.find(r=>r.need.every(c=>check(s,c)));return recovery?.line||hint(mission,s);}
function currentGuidance(){
 if(s.complete)return null;
 if(gameV2&&!s.eaten){const dropped=sceneGround(s).find(o=>['key','crown','map','letter','sock'].includes(o.id));if(dropped)return {lines:['The '+dropped.id+' is on the floor. Pick it up.','Try saying: take the '+dropped.id+'.'],target:dropped.id};}
 if(s.eaten)return {lines:['Something is inside Pigfish. Can you get it back?','Pigfish swallowed something useful. How could he get it out?','Pigfish might need to go to the toilet.'],target:'pig'};
 return mission.stages[s.stage].guidance?.find(r=>r.need.every(c=>check(s,c)))||null;
}
async function giveGuidance(explicit=false){
 if(tapHints)return;
 guideSync();const level=guide.hint(explicit);if(level===null)return;
 const entry=currentGuidance(),text=gameV2&&level>=1?'Try saying: '+(sceneGround(s).find(o=>['key','crown','map','letter','sock'].includes(o.id))&&!s.eaten?'take the '+sceneGround(s).find(o=>['key','crown','map','letter','sock'].includes(o.id)).id:nextCommand(s))+'.':entry?.lines[Math.min(level,entry.lines.length-1)]||storyHint();
 if(!text)return;lastAssistAt=Date.now();transcript.add('guidance',{level:level+1,explicit,text,target:entry?.target||null});
 if(level>=1&&entry?.target){const id=entry.target,el=id==='pig'?$('pig'):$('props').querySelector('[data-id="'+id+'"]')||$('cast').querySelector('[data-id="'+id+'"]');el?.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.35) drop-shadow(0 0 12px #fff1a6)'},{filter:'brightness(1)'}],{duration:1150,iterations:2});}
 await say(text,'narrator',true);
}
function blockedFeedback(reason){
 transcript.add('blocked-feedback',{reason});if(tapHints){commandFeedback('Not yet.');return;}
 guideSync();guide.miss();return giveGuidance(false);
}
function effect(symbol,cls='',px=x,py=y){const e=document.createElement('span');e.className='fx '+cls;e.style.left=px+'%';e.style.top=py+'%';if(cls==='poo')e.innerHTML=objectArt('poop');else e.textContent=symbol;if(gameV2)e.style.zIndex=cls==='poo'?depth(py,-10):250;$('fx').append(e);if(cls!=='poo')setTimeout(()=>e.remove(),1300);else if($('fx').querySelectorAll('.poo').length>12)$('fx').querySelector('.poo').remove();}
function enableAudio(){try{const A=window.AudioContext||window.webkitAudioContext;if(A){audio ||= new A();audio.resume().catch(()=>{});}}catch{}}
function tone(freq=130,end=70,dur=.23,type='triangle'){if(audio?.state!=='running')return;try{const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur);}catch{}}
async function anim(cls,ms,g,fx){$('pig').classList.add(cls);if(fx)fx();const timer=fx?setInterval(()=>{if(g===generation)fx();},400):null;await wait(ms);clearInterval(timer);if(g!==generation)return false;$('pig').classList.remove(cls);return true;}
function stopMove(){if(cruise)clearInterval(cruise);cruise=null;}
function cruiseMove(speed=8,reverse=false){stopMove();cruise=setInterval(()=>{let nx=x+(reverse?-dir:dir)*speed;if(nx>87||nx<13){dir=-dir;nx=Math.max(13,Math.min(87,nx));}position(nx,y,false);},750);}
async function approach(id,g){const stage=mission.stages[s.stage],original=visibleObjects().find(o=>o.id===id)||stage.actors.find(o=>o.id===id)||stage.objects.find(o=>o.id===id);if(original){const actor=stage.actors.includes(original),o=gameV2&&actor?actorPosition(original,s.flags[s.stage]):original;const p=gameV2?approachPoint(o,actor,x):{x:Math.max(12,o.x-12),y:o.y-5};position(p.x,p.y);await wait(800);}return g===generation;}
function availableItem(id){return s.inventory.includes(id)||visibleObjects().some(o=>o.id===id);}
function speechContext(){
 const stage=mission.stages[s.stage];const words=new Set(s.inventory);
 for(const o of visibleObjects())words.add(o.id.startsWith('box-')?'box':o.id);
 for(const o of stage.actors.filter(visible)){words.add(o.id);if(['pirate','messenger'].includes(o.id))words.add('crab');}
 return [...words];
}
function ready(d){
 if(d.cmd==='chatPlan'){const first=d.hits[0],rule=mission.stages[s.stage].rules.find(r=>r.id===first.rule);return first.stage===s.stage&&!!rule&&ready({rule});}
 if(d.rule){const r=d.rule;if(gameV2&&(!groundAllows(s,r)||strandedItem(s,r)||r.groundPickup&&!groundRule(s,r.give[0])))return false;return !r.need?.some(c=>!check(s,c))&&!r.give?.some(i=>s.eaten===i||s.delivered.includes(i));}
 if(gameV2&&d.cmd==='duckDistraction')return s.stage===3&&s.inventory.includes('duck')&&!s.flags[3].octopusAngry&&!s.flags[3].octopusMoved;
 if(d.cmd==='eatItem')return !s.eaten&&availableItem(d.item);
 if(d.cmd==='eat'||d.cmd==='eatContext')return !s.eaten&&availableItem('key');
 if(d.cmd==='sockHat'||d.cmd==='duckSqueak')return availableItem(d.cmd==='sockHat'?'sock':'duck');
 return true;
}
function reactionContext(){
 const stage=mission.stages[s.stage];
 return {actors:stage.actors.filter(visible).map(original=>{const o=gameV2?actorPosition(original,s.flags[s.stage]):original;return {...o,kind:'actor',aliases:({messenger:['crab','messenger crab','visitor'],pirate:['crab','pirate crab','captain'],octopus:['big octopus','sleeping octopus'],king:['fish king','royal fish']})[o.id]||[]};}),objects:visibleObjects().map(o=>({...o,kind:'object',aliases:o.id.startsWith('box-')?[o.id.slice(4)+' box',o.id.slice(4)+' chest']:[]})),clean,offer:!!(pendingOffer?.stage===s.stage&&pendingOffer.until>=Date.now())};
}
function reactionDecision(raw){const r=resolveReaction(raw,reactionContext());return r?{cmd:'reaction',...r,text:raw,contextual:'character interaction'}:null;}

const contextAliases={letter:['letter','envelope','note','message'],map:['map','chart'],sock:['sock','stocking','smelly sock'],duck:['duck','rubber duck','toy'],key:['key','golden key'],crown:['crown','golden crown'],door:['door','entrance'],octopus:['octopus','big octopus'],king:['king','turtle','sea turtle'],pirate:['pirate','shark','shark pirate'],messenger:['messenger','crab'], 'box-red':['red box','red chest','big box','large box','red','big','large','box','chest'],'box-blue':['blue box','blue chest','small box','little box','blue','small','little','box','chest'],'box-yellow':['yellow box','yellow chest','gold box','golden box','medium box','yellow','gold','golden','medium','middle','box','chest']};
function contextCandidates(){
 const stage=mission.stages[s.stage],out=[];
 const add=(r,id,intents,extra={})=>{if(!r||!ready({rule:r}))return;out.push({key:r.id,id,aliases:contextAliases[id]||[id],intents,decision:{rule:r},...extra});};
 for(const r of stage.rules){
  const id=r.target||r.give?.[0]||r.take?.[0]||r.intent?.target?.[0];
  if(r.give?.length&&!r.give.every(i=>s.inventory.includes(i))&&availableItem(r.give[0])&&(!gameV2||groundAllows(s,r))){
   add(r,r.give[0],r.id==='takeMap'?['acquire','inspect']:['acquire']);
  }
  if(r.intent?.verb==='open'&&id&&id!=='self'){
   const done=Object.entries(r.set||{}).every(([k,v])=>s.flags[s.stage][k]===v);
   add(r,id,['open',...(id.startsWith('box-')?['inspect']:[])],{group:id.startsWith('box-')?'box':null,done});
  }
  if(r.intent?.verb==='read'&&s.inventory.includes(id))add(r,id,['inspect']);
  if(r.take?.length&&r.intent?.verb==='give')add(r,r.take[0],['transfer'],{recipients:r.intent.recipient});
  if(r.intent?.verb==='wear'&&availableItem(id))add(r,id,['wear']);
  if(r.id==='wakeOctopus'&&!s.flags[s.stage].octopusAwake)add(r,'octopus',['wake']);
  if(r.id==='goBack')add(r,'forest',['travel']);
 }
 if(gameV2)for(const o of sceneGround(s)){const r=groundRule(s,o.id);if(r)add(r,o.id,['acquire']);}
 // Inspect an offered readable object by taking it and then reading it.
 const acquire=out.find(c=>c.id==='letter'&&c.intents.includes('acquire')),read=stage.rules.find(r=>r.intent?.verb==='read'&&r.intent.target.includes('letter'));
 if(acquire&&read)out.push({key:'inspect-letter',id:'letter',aliases:contextAliases.letter,intents:['inspect'],decision:{cmd:'sequence',steps:[acquire.decision,{rule:read}]}});
 for(const id of [...new Set([...s.inventory,...visibleObjects().map(o=>o.id)])]){
  if(['letter','key','sock','duck','crown','map'].includes(id)&&!s.eaten)out.push({key:'eat-'+id,id,aliases:contextAliases[id],intents:['eat'],decision:{cmd:'eatItem',item:id}});
 }
 return out;
}
function rememberNarration(text,who){
 const ids=[...new Set([...s.inventory,...visibleObjects().map(o=>o.id),...mission.stages[s.stage].actors.filter(visible).map(o=>o.id)])];
 const normalized=String(text).toLowerCase().replace(/[^\w\s]/g,' ');
 const mentions=ids.flatMap(id=>(contextAliases[id]||[id]).filter(a=>!['box','chest','big','little','small','medium','large','middle','red','blue','yellow','gold','golden','crab'].includes(a)&&(' '+normalized+' ').includes(' '+a+' ')).map(a=>({id,index:normalized.lastIndexOf(a)})));
 contextMemory.mention(mentions.sort((a,b)=>a.index-b.index).map(m=>m.id),who);
}
function contextResolve(raw){
 contextMemory.sync(mission.stages[s.stage].id);
 return resolveContextSpeech(raw,{memory:contextMemory,candidates:contextCandidates(),group:(options,text)=>({cmd:'sequence',steps:options.map(c=>c.decision),text,contextual:'collective action',emptyLine:'They are all open.'}),clarify:(options,text)=>({cmd:'clarify',options,text,contextual:'ambiguous reference'})});
}

function interpret(alternatives){
 if(gameV2&&developerComment(alternatives[0]?.text))return {method:'ignored',reason:'development commentary'};
 const original=alternatives;const adjusted=alternatives.map(a=>{const fixed=repairJoinedWords(a.text);return {...a,text:/\bwhy don['’]?t (?:we|you)\b/i.test(fixed)&&conversationalText(fixed)?conversationalText(fixed):fixed};});
 let d=chooseSpeech(adjusted,{resolve,ready,context:speechContext(),aliases:speechAliases,allowCorrection});if(d.decision&&adjusted[d.index]?.text!==original[d.index]?.text)d={...d,text:original[d.index]?.text||d.text,from:original[d.index]?.text,to:adjusted[d.index]?.text,method:'context-correction'};
 if(d.reason==='negated'&&gameV2){const b=beginnerIntent(original[0]?.text,s);if(b?.hint)return {text:original[0].text,method:'context-intent',decision:{cmd:'commandHelp',help:b.hint,helpSpeaker:b.speaker,text:original[0].text}};}
 if(d.reason==='negated'&&gameV2){const p=chatPlan(original[0]?.text||'',s,{duckVisible:availableItem('duck')});if(p?.hits?.length&&!p.unsafe){const decision=resolve(original[0].text);if(decision?.cmd==='chatPlan'||decision?.rule)return {text:original[0].text,method:'context-intent',decision};}}
 if(d.reason==='negated'&&gameV2&&dismissal(original[0]?.text,s)){const chat=npcConversation(original[0].text,s);if(chat)return {text:original[0].text,method:'context-intent',decision:{cmd:'npcChat',chat,text:original[0].text}};}
 if(d.reason==='negated'){const reaction=reactionDecision(alternatives[0]?.text||'');if(reaction?.reaction.id==='refuse')return {text:alternatives[0].text,method:'context-intent',decision:reaction};}
 if(d.decision||d.reason!=='unrecognized')return d.method!=='context-correction'&&d.decision?.contextual?{...d,method:d.decision.contextual==='keyword intent'?'keyword-intent':d.decision.contextual==='embedded command'?'embedded-command':'context-intent'}:d;
 const text=alternatives[0]?.text||'';
 // Only plausible attempted commands count toward automatic hints; incidental conversation does not.
 guideSync();if(!tapHints&&!s.complete&&likelyAttempt(text)&&guide.miss())
 return {text,method:'context-help',decision:{cmd:'assist',text}};
 return d;
}
function showSpeech(text,interim=false){
 const el=$('heard');el.textContent=text||'Your words will appear here.';el.classList.toggle('interim',interim);el.classList.toggle('empty',!text);
}
function commandFeedback(message){if(gameV2){$('commandFeedback').textContent=message;$('commandFeedback').hidden=!message;}}
function recognitionFeedback(info){
 if(info?.reason==='playback echo')return;
 const raw=info?.alternatives?.[0]?.text;if(!raw)return;
 lastHeard=raw.trim();showSpeech(lastHeard);if(gameV2&&!info.action&&!voiceState?.speaking)commandFeedback(tapHints?'Not understood.':'Not understood. Try: '+nextCommand(s)+'.');
}
function canSkipNarration(){return gameV2&&!finaleRunning&&!s.complete&&!s.flags[4]?.royalGuardCaught&&!pendingInterruption&&!$('stage').querySelector('.royal-guards')&&!$('achievementBook').open;}
// Restore normal conversational interruption, except for the protected opening sequence.
function canInterruptNarration(){return openingExchangeGeneration!==generation&&canSkipNarration();}
// Do not reopen speech recognition between the wake-up narrator and the Crab.
async function sayOpeningExchange(text,who,g){
 openingExchangeGeneration=g;
 try{
  await say(text,who);
  if(g===generation&&!document.hidden&&s.stage===0&&!s.flags[0].doorOpen)await say('Hello? Pigfish! I have a letter for you.','messenger',true);
 }finally{if(openingExchangeGeneration===g)openingExchangeGeneration=null;}
}
function interpretInterruption(alternatives){for(let i=0;i<alternatives.length;i++){const text=alternatives[i].text,d=resolve(text);if(d&&ready(d)&&!['assist','look','clarify','dialogue','commandHelp','npcChat','worldHelp','worldClarify'].includes(d.cmd)&&!['embedded command','keyword intent'].includes(d.contextual))return {text,decision:d,method:'spoken-interruption',index:i};}return {method:'ignored',reason:'not a clear interruption'};}
function drainInterruption(){clearTimeout(interruptTimer);if(!pendingInterruption)return;if(pendingInterruption.generation!==generation){pendingInterruption=null;return;}if(busy||activePlays||voiceState?.busy||voiceState?.speaking)return;interruptTimer=setTimeout(()=>{const p=pendingInterruption;if(!p||p.generation!==generation||busy||activePlays||voiceState?.busy||voiceState?.speaking)return;pendingInterruption=null;const d=resolve(p.text);if(d&&ready(d))void play(p.text,{...p.meta,decision:d});else transcript.add('interruption-discarded',{text:p.text,reason:'scene or prerequisites changed'});},0);}
function queueInterruption(meta){if(!canInterruptNarration())return false;pendingInterruption={text:meta.text,meta,generation};transcript.add('narration-interrupted',{text:meta.text,speaker,line,source:'speech'});return true;}
function voiceTurn(v){
 voiceState=v;if(gameV2){syncSceneSpeech();$('skipNarration').hidden=!v.speaking||!canSkipNarration();drainInterruption();}
 const canSpeak=!!(v.enabled&&v.active&&!v.speaking&&!v.busy&&!v.starting&&!v.error);
 const mode=v.speaking?'story':v.busy?'action':canSpeak?'listen':v.error?'error':v.enabled?'connect':'off';
 $('stage').dataset.turn=mode;$('speechPanel').dataset.turn=mode;if(gameV2){$('v2Turn').dataset.turn=mode;$('v2Turn').textContent=canSpeak?'Your turn':mode==='story'?'Story':mode==='action'?'Action':mode==='connect'?'Connecting':mode==='error'?'Voice unavailable':'Ready';}
 $('turnLabel').textContent=v.speaking?(canSkipNarration()?(v.active&&canInterruptNarration()?'Speak to interrupt, or tap skip':'Listen or tap skip'):'Listen to the story'):v.busy?'Pigfish is doing it…':canSpeak?(v.detecting?'Keep talking…':'Your turn — speak!'):v.error?'Voice unavailable':!v.supported?'Type below to play':v.enabled?'Getting ready…':'Ready to talk?';
 $('voiceStart').hidden=!!v.enabled||!v.supported;$('voiceStart').disabled=!!(v.speaking||v.busy);$('voiceStart').textContent=v.error?'Try voice again':voiceStarted?'Resume voice':gameV2?'Enable voice':'Start adventure';
 $('voicePause').hidden=!v.enabled;$('voiceNotice').textContent=v.error||(!v.supported?'Voice is not supported in this browser. Use typing below.':'');
 $('turnDot').hidden=!canSpeak;
}
function resolveCore(raw){const t=clean(raw);if(!t)return reactionDecision(raw);let text=raw;if(/^(again|once more|one more time|do it|do that|repeat it|repeat that)$/.test(t)&&s.last)text=s.last;
 let q=clean(text);
 // Descriptions of ordinary pickups are not grammar tests.
 q=q.replace(/\b(?:smelly|stinky|dirty|golden|rubber|old|little|big|shiny|nice)\s+(?=(?:sock|key|duck|letter|map|crown)\b)/g,'');
 const literal=String(text).toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
 const stage=mission.stages[s.stage];
 if(gameV2){if(/^(?:close|put away) (?:the )?(?:letter|map|item)$/.test(q))return {cmd:'closeInspection',text};const i=q.match(/^(?:read|look at|examine|inspect|show|open) (?:the )?(letter|map|sock|duck|key|crown)$/);if(i&&s.inventory.includes(i[1])&&!(i[1]==='letter'&&s.stage===0&&!s.flags[0].read))return {cmd:'inspectItem',item:i[1],text};if(s.stage===1&&/^(?:punch|hit|kick|shake) (?:all (?:the )?)?(?:boxes|chests)$/.test(q))return {cmd:'sequence',steps:stage.objects.filter(o=>o.id.startsWith('box-')).map(o=>reactionDecision('punch '+o.id.slice(4)+' box')).filter(Boolean),text,contextual:'collective reaction'};if(s.stage===3&&s.flags[3].octopusAngry&&/^(?:please )?(?:move|move aside|let me pass|let us pass|i want to get in|i want to open door)$/.test(q))return {cmd:'dialogue',dialogue:{line:'Not until you say sorry!',speaker:'octopus'},text};}
 // Reverse-perspective requests: "give me X" means acquire an available object, never give away an item.
 const request=q.match(/^(?:give|hand|pass|bring|show|send) (?:me|us) (letter|map|key|sock|duck|crown)$/)||q.match(/^(?:give|hand|pass|bring|show|send) (letter|map|key|sock|duck|crown) to (?:me|us)$/)||q.match(/^(?:i want|i need|can i have|may i have) (letter|map|key|sock|duck|crown)$/);
 if(request){const r=findRule(mission,s,'take '+request[1]);if(r?.give?.includes(request[1]))return {rule:r,text,contextual:'request pickup'};}
 // A clearly named box can be opened in this scene without insisting on a verb.
 if(s.stage===1&&/^(red|blue|yellow|golden|gold) (box|chest)$/.test(q)){const c=q.split(' ')[0],id=['gold','golden'].includes(c)?'yellow':c;return {rule:stage.rules.find(r=>r.id===id),text,contextual:'named box'};}
 // A vague reference can only select a single currently visible uncollected pickup.
 if(/^(?:get|take|grab|pick up|collect|fetch) (?:stuff|thing|things|item|it|one)$/.test(q)){
 const candidates=stage.objects.filter(o=>visible(o)&&!o.id.startsWith('box-')&&!s.inventory.includes(o.id)&&o.id!==s.eaten&&!s.delivered.includes(o.id)).map(o=>findRule(mission,s,'take '+o.id)).filter(r=>r?.give?.length&&ready({rule:r}));
 if(candidates.length===1)return {rule:candidates[0],text,contextual:'unique visible pickup'};
 }
 const affirmative=resolveAffirmation(text,pendingOffer,{stage:s.stage,findRule:id=>stage.rules.find(r=>r.id===id),ready});if(affirmative)return affirmative;
 if(/^(thank you(?: very much)?|thanks(?: a lot)?|thankyou)$/.test(q))return {cmd:'thanks',text};
 if(/^(?:pig|pick|big)\s*fish$/.test(literal))return {cmd:'attention',text};
 if(s.stage===1&&/^(?:open|unlock) (?:(?:all (?:of )?)?(?:other|remaining|rest of|all) |all )(?:box|boxes|chest|chests)$/.test(q))return {cmd:'openRemaining',text};
 if(s.stage===1&&/^(?:open|unlock) (?:another|next|other|different) (?:box|chest)$/.test(q)){
 const r=stage.rules.find(r=>['red','blue','yellow'].includes(r.id)&&!s.flags[s.stage]['open'+r.id[0].toUpperCase()+r.id.slice(1)]);if(r)return {rule:r,text};return {cmd:'openRemaining',text};}
 if(s.stage===1&&/\b(?:open|unlock)\b/.test(q)&&/\b(?:box|chest)\b/.test(q)){
 const words=q.split(' '),colors=[...new Set(words.filter(w=>['red','blue','yellow','gold','golden','green','purple','pink','black','white','orange','brown'].includes(w)).map(w=>['gold','golden'].includes(w)?'yellow':w))];
 if(colors.length===1&&['red','blue','yellow'].includes(colors[0])&&words.every(w=>/^(open|unlock|box|chest|red|blue|yellow|gold|golden|big|large|medium|middle|little|small|tiny|huge|treasure|please|one)$/.test(w)))return {rule:stage.rules.find(r=>r.id===colors[0]),text};
 if(colors.length>1||colors.length===1&&!['red','blue','yellow'].includes(colors[0]))return null;
 }
 const dialogue=mission.stages[s.stage].conversation?.find(r=>!(gameV2&&s.stage===0&&s.flags[0].messengerDismissed&&r.speaker==='messenger')&&new RegExp('^(?:'+r.p+')$').test(q)&&!r.need?.some(c=>!check(s,c)));
 if(dialogue)return {cmd:'dialogue',dialogue,text};
 if(/^(take|get|pick up|collect|grab) it$/.test(q)&&selected){const r=findRule(mission,s,'take '+selected);if(r)return {rule:r,text};}
 const rule=findRule(mission,s,text)||findRule(mission,s,q);if(rule)return {rule,text};
 if(/^(open|unlock) (box|chest)$/.test(q)&&s.stage===1){const boxes=mission.stages[1].objects.filter(o=>o.id.startsWith('box-'));const nearest=boxes.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];return {rule:findRule(mission,s,'open '+nearest.id.slice(4)+' box'),text};}
 if(/^(eat|swallow) (letter|key|sock|duck|crown|map)$/.test(q))return {cmd:'eatItem',item:q.split(' ').at(-1),text};
 if(/^(eat|swallow|lick|taste) (poop|poo|your poop|your own poop)$/.test(q))return {cmd:'refusePoop',text};
 if(/^(eat|swallow|lick|taste) (it|that|this)$/.test(q)&&/^(poop|poo|do (a )?poop)$/.test(clean(s.last||''))&&!s.eaten&&$('fx').querySelector('.poo'))return {cmd:'refusePoop',text};
 if(/^(wear|put on) sock( as hat)?$/.test(q))return {cmd:'sockHat',text};
 if(/^(squeak|squeeze) (rubber )?duck$/.test(q))return {cmd:'duckSqueak',text};
 if(/^(help|hint|what now|what should i do|look around|what do i do)$/.test(q))return {cmd:'look',text};
 const interaction=reactionDecision(q)||reactionDecision(raw);if(interaction&&(interaction.target||!['dance','sing','kiss','flip','cry','laugh','dead','whistle','burp','sneeze','hello','bye'].includes(interaction.reaction.id)))return interaction;
 const cmd=match(text,s.last?match(s.last):null);
 // A playground-only command is not a successful mission match.
 const supported=['left','right','up','down','go','fast','slow','backwards','turn','stop','look','sleep','wake','eat','eatContext','poop','poopKey','refusePoop','fart','spinFart','dance','princess','normal','hello','bye'];
 return cmd&&(supported.includes(cmd)||Object.hasOwn(trickDefs,cmd))?{cmd,text}:interaction;}
// Recover addressed and repeated commands without blindly executing arbitrary substrings.
function resolve(raw,allowPlan=true){
 if(gameV2&&!s.complete){
  const objects=[...visibleObjects(),...mission.stages[s.stage].actors.filter(visible)];
  const world=worldIntent(raw,s,objects,{selected});
  if(world){
   if(world.cmd==='readOfferedLetter'){
    const take=groundRule(s,'letter')||mission.stages[0].rules.find(r=>r.id==='takeLetter'),read=mission.stages[0].rules.find(r=>r.id==='readLetter');
    if(take&&read&&ready({rule:take}))return {cmd:'sequence',steps:[{rule:take},{rule:read}],text:raw,contextual:'inspect offered item'};
   }else if(world.ruleId){
    const rule=mission.stages[s.stage].rules.find(r=>r.id===world.ruleId);
    if(rule)return {rule,text:raw,contextual:'world target reference'};
   }else return {...world,text:raw,contextual:'world interaction'};
  }
 }
 if(gameV2){const alt=alternativeIntent(raw,s);if(alt)return {...alt,text:raw,contextual:'alternative route'};}
 if(gameV2){const b=behaviorIntent(raw,s);if(b?.ignore)return null;if(b?.repair){const d=reactionDecision(b.repair);if(d)return {...d,text:raw,contextual:'actor speech repair'};}if(b?.rule){const rule=mission.stages[s.stage].rules.find(r=>r.id===b.rule);if(rule)return {rule,text:raw,noise:b.noise,contextual:'scene behavior'};}if(b?.hint)return {cmd:'commandHelp',help:b.hint,helpSpeaker:b.speaker,text:raw};if(b?.cmd)return {...b,text:raw,contextual:'scene behavior'};}
 if(gameV2){const b=beginnerIntent(raw,s);if(b?.rule){const rule=mission.stages[s.stage].rules.find(r=>r.id===b.rule);if(rule)return {rule,text:raw,contextual:'beginner intent'};}if(b?.hint)return {cmd:'commandHelp',help:b.hint,helpSpeaker:b.speaker,text:raw};}
 if(gameV2&&allowPlan){const duckVisible=availableItem('duck'),plan=chatPlan(raw,s,{duckVisible});if(plan?.unsafe&&!dismissal(raw,s))return null;if(plan?.hits?.length){const hits=plan.hits,first=hits[0],r=mission.stages[first.stage]?.rules.find(r=>r.id===first.rule);if(r&&first.stage===s.stage){if(hits.length===1&&first.phrase.trim()===String(raw).trim().toLowerCase().replace(/[.!?]+$/,'').trim())return {rule:r,text:raw,contextual:'explicit action clause'};return {cmd:'chatPlan',hits,text:raw,contextual:'chatty action clauses'};}}}
 if(gameV2){const q=playerCommand(raw,s);if(q?.rule){const rule=mission.stages[s.stage].rules.find(r=>r.id===q.rule);if(rule)return {rule,text:raw,contextual:'player phrase'};}if(q?.hint)return {cmd:'commandHelp',text:raw,help:q.hint};}
 if(gameV2&&/\b(?:should go away at this point|should just go away|should not say|should say something like|that kind of multiple items)\b/i.test(String(raw)))return null;
 if(gameV2&&allowPlan){const request=parsePickupGroup(raw);if(request){const candidates=contextCandidates().filter(c=>c.intents.includes('acquire')&&c.decision.rule?.give?.length);const plan=pickupPlan(request,candidates);if(plan?.missing?.length)return {cmd:'dialogue',dialogue:{line:'We cannot collect '+plan.missing.join(' and ')+' right now.',speaker:'narrator'},text:raw,contextual:'unavailable collective pickup'};if(plan)return {cmd:'sequence',steps:plan.steps,text:raw,contextual:'collective pickup',emptyLine:'There is nothing else to pick up.'};}}
 if(gameV2){const hit=grammarRule(raw,mission.stages[s.stage]);if(hit)return {rule:hit.rule,text:raw,languageMedal:hit.medal,contextual:'grammar action'};const chat=!(s.stage===0&&s.flags[0].messengerDismissed)?npcConversation(raw,s):null;if(chat)return {cmd:'npcChat',chat,text:raw,contextual:'NPC conversation'};}
 if(gameV2&&/\b(?:maybe we should design|we should design|you should (?:change|adjust|fix)|should be (?:a |an |more )?|z[ -]?index|the interaction with|when he punches|crown doesn.t fit)\b/i.test(String(raw)))return null;
 const sceneId=mission.stages[s.stage].id;
 const species=sceneId==='ship'?String(raw).replace(/\b(?:shark pirate|pirate shark|shark)\b/gi,'pirate'):['cave','palace'].includes(sceneId)?String(raw).replace(/\b(?:turtle king|king turtle|sea turtle|old turtle|turtle)\b/gi,'king'):raw;
 if(species!==raw){const d=resolve(species,allowPlan);if(d)return {...d,text:raw,contextual:'species alias'};}
 const fixed=repairJoinedWords(raw);if(fixed!==raw){const d=resolve(fixed,allowPlan);if(d)return {...d,text:raw,contextual:'joined word repair'};}
 const answer=guide.answer(raw);if(answer&&(!answer.need||answer.need.every(c=>check(s,c))))return {cmd:'dialogue',dialogue:{line:answer.line,speaker:answer.speaker||'narrator'},text:raw,contextual:'question answer'};
 const natural=conversationalText(raw);if(natural){
  if(s.stage===0&&/^(?:go|get|climb|hop) (?:back )?(?:to|into|in) (?:your |the )?bed(?: (?:really|again|now|please))?$|^(?:go|fall) back to sleep(?: again)?$/.test(natural))return {cmd:'sleep',text:raw,contextual:'sleep intent'};
  if(/^(?:run|swim|escape|flee)(?: away| off| from here)(?: (?:now|quickly|please))?$|^(?:escape|flee)$/.test(natural))return {cmd:'flee',text:raw,contextual:'local movement'};
  const past=natural.match(/^(?:pigfish )?(punched|kicked|hugged|kissed|tickled|poked) (.+)$/);if(past){const verb={punched:'punch',kicked:'kick',hugged:'hug',kissed:'kiss',tickled:'tickle',poked:'poke'}[past[1]],d=reactionDecision(verb+' '+past[2]);if(d?.target?.kind==='actor')return {...d,text:raw,contextual:'narrated interaction'};}
 }
 const clauses=allowPlan?splitActionClauses(raw):null;if(clauses){const first=resolve(clauses[0],false);if(first&&ready(first)&&!['clarify','assist','look','dialogue'].includes(first.cmd))return {cmd:'sequence',clauses,text:raw,contextual:'multi-action request'};}
 const q0=parseContextSpeech(raw);
 // Resolve discourse references before legacy rules like "take it" can guess a target.
 const context=contextResolve(raw);if(context)return context;
 const direct=resolveCore(raw);if(direct)return direct;
 const normalized=conversationalText(raw);if(normalized&&normalized!==String(raw).trim().toLowerCase()){const d=resolveCore(normalized);if(d)return {...d,text:raw,contextual:'conversational phrasing'};}
 const recovered=language.resolveAddressed(raw,resolveCore,ready);if(recovered)return recovered;
 // Recovery of a self-correction from an object that is not in this scene.
 if(s.stage===1&&/^open door open (?:another|next|other) (?:box|chest)$/.test(clean(raw)))return resolveCore('open another box');
 // Only extract a trailing repeated object request if the entire utterance resolves to one action.
 const q=clean(raw);
 const eatRepeat=q.match(/^(?:eat|swallow) (?:(?:it|that|this) )?(?:eat|swallow) (.+)$/);if(eatRepeat){const d=resolveCore('eat '+eatRepeat[1]);if(d?.cmd==='eatItem'&&ready(d))return {...d,contextual:'repeated object request'};}
 if(/^(?:golden )?key (?:you have to|you should|you can) (?:take|get|pick up) (?:golden )?key$/.test(q))return resolveCore('take key');
 const keyword=recoverKeywordIntent(raw,{specs:getKeywordSpecs(mission.stages[s.stage].id),resolve:resolveCore,ready,targets:keywordTargets,clean});
 if(keyword?.ambiguous)return null;
 if(keyword?.decision)return keyword.decision;
 // Also accept known playful interactions and performances embedded in longer utterances.
 // Never strip a different explicitly named object or infer a story command from one word.
 const hasWord=(t,w)=>(' '+t+' ').includes(' '+w+' ');
 const solo=new Set(['dance','sing','burp','sneeze','cough','hiccup','laugh','cry','whistle','jump','spin','fart','poop','poo','wink','smile','hide','sleep']);
 const embedded=recoverEmbeddedCommand(raw,{resolve:resolveCore,ready,clean,signature:d=>d.rule?'rule:'+d.rule.id:d.cmd==='reaction'?'reaction:'+d.reaction.id+':'+(d.target?.id||''):d.cmd+':'+(d.item||''),accept:({decision:d,phrase,full,before,after})=>{
  if(d.rule)return false;
  if(['assist','look','attention','hello','bye','thanks','dialogue','go','left','right','up','down','stop','eat','eatContext','openRemaining'].includes(d.cmd))return false;
  if(keywordTargets.some(w=>hasWord(full,w)&&!hasWord(phrase,w)))return false;
  if(phrase.split(' ').length===1&&(!solo.has(phrase)||before&& !/^(?:i want to|i want you to|you should|you need to|you must|lets|let us|do|make|start|try to)$/.test(before)))return false;
  return true;
 }});
 if(embedded)return embedded;
 if(gameV2){const aside=sceneAside(raw,s,availableItem('duck'));if(aside)return {cmd:'npcChat',chat:aside,text:raw,contextual:'scene conversation'};}
 return null;
}
async function sharkFindsSock(item,g){if(!sharkNotices(s,item,mission.stages[2].actors[0]))return;transcript.add('pirate-noticed-sock',{item:'sock',x:item.x,y:item.y});const el=$('cast').querySelector('[data-id="pirate"]');el?.classList.add('react-shake');if(el)el.dataset.surprised='true';await say('Oh! That’s my sock!','pirate',true);if(g!==generation)return;el?.classList.remove('react-shake');if(el){delete el.dataset.surprised;el.classList.add('react-swim');el.style.transition='left .8s ease,top .8s ease';el.style.left=Math.max(16,Math.min(84,item.x-5))+'%';el.style.top=Math.max(29,Math.min(73,item.y-14))+'%';el.style.zIndex=depth(item.y,-3);}await wait(850);if(g!==generation)return;if(!claimSock(s,item))return;transcript.add('pirate-claimed-sock',{item:'sock'});render();await say('My precious sock! I had better wash it.','pirate',true);if(g!==generation)return;await say('The shark is distracted. Take the map and swim past him!','narrator',true);}
async function animatePirateSocks(kind,g){const shark=$('cast').querySelector('[data-id="pirate"]');if(!shark)return;shark.dataset.sockAnimation=kind;await wait(2750);if(g===generation)delete shark.dataset.sockAnimation;}
async function playReaction(d,g){
 const r=d.reaction,o=d.target,actor=o?.kind==='actor',prop=o?.kind==='object';
 if(o&&!await approach(o.id,g))return;
 const standing={x,y};if(gameV2&&o&&['block','break','poke','knock','push','hug','kiss','tickle'].includes(r.id)){const p=contactPoint(o,x);position(p.x,p.y);await wait(650);if(g!==generation)return;}
 const el=o?(actor?$('cast'):$('props')).querySelector('[data-id="'+o.id+'"]'):null;
 const px=o?.x??x,py=o?.y??y,klass='react-'+r.other;
 const duration=['dance','guitar','drums','ballet','party','sing','race'].includes(r.id)?2000:1300;
 const fx=()=>{effect(r.icon,'reaction-symbol',px,Math.max(13,py-17));};
 if(el)el.classList.add(klass);
 if(r.id==='photo'){$('stage').classList.add('camera-flash');setTimeout(()=>$('stage').classList.remove('camera-flash'),450);}
 if(['guitar','drums','sing','whistle','party','dance','clap','birthday'].includes(r.id)){tone(330,490,.22,'triangle');setTimeout(()=>tone(440,660,.18,'triangle'),250);setTimeout(()=>tone(550,830,.2,'triangle'),520);}
 else if(['block','break','poke','knock'].includes(r.id))tone(130,65,.15,'triangle');
 else if(r.id==='fart')tone(90,35,.4,'sawtooth');
 else tone(350,500,.18,'sine');
 try{await anim(r.pig,duration,g,fx);}finally{el?.classList.remove(klass);}
 if(g!==generation)return;
 if(gameV2&&o&&['block','break','poke','knock','push','hug','kiss','tickle'].includes(r.id)){position(standing.x,standing.y);await wait(550);if(g!==generation)return;}
 if(r.title)award('reaction:'+r.id);
 if(gameV2&&actor){const flags=s.flags[s.stage];if(r.id==='block'||r.id==='insult'){flags[o.id+'Angry']=true;if(o.id==='king'&&r.id==='block'&&!s.complete){await royalGuardGameOver(g);return;}if(o.id==='messenger'&&r.id==='block'){render();const crab=$('cast').querySelector('[data-id="messenger"]');await say('Ow! That was rude! Keep your fins to yourself.',o.id,true);if(g!==generation)return;const px=x<o.x?o.x-12:o.x+12;crab?.classList.add('react-angry');if(crab){crab.style.transition='left .35s ease';crab.style.left=px+'%';}position(x<o.x?Math.max(12,x-22):Math.min(88,x+22),Math.max(24,y-6));await anim('scared',700,g);if(g!==generation)return;render();return;}if(o.id==='octopus'){flags.octopusAwake=true;render();await say('Ow! That was rude. You had better say sorry.',o.id,true);return;}if(o.id==='pirate'&&r.id==='block'){render();const shark=$('cast').querySelector('[data-id="pirate"]');shark?.classList.add('react-angry');await say('Come here, you little fish!',o.id,true);if(g!==generation)return;position(x<o.x?12:88,Math.max(20,y-15));await anim('scared',850,g);shark?.classList.remove('react-angry');return;}}else if(['sorry','friends','compliment'].includes(r.id)&&!(o.id==='octopus'&&flags.octopusAngry&&r.id!=='sorry')){flags[o.id+'Angry']=false;render();}if(o.id==='messenger'&&r.id==='away'){await say(flags.read?'The King’s crown is still missing. We need to find it!': 'Wait! This is really important. I have a letter from the King.',o.id,true);return;}}
 // Friendly reactions are optional; quiet requests really do stay quiet.
 const who=actor?o.id:'narrator';
 const response=r.id==='name'&&actor?'I am '+({messenger:'the messenger',pirate:'the pirate',octopus:'the octopus',king:'the King'}[o.id]||o.id)+'.':r.line;
 if(response)await say(response,who);
}
async function royalGuardGameOver(g){
 const stage=$('stage'),guards=document.createElement('div');guards.className='royal-guards';guards.innerHTML='<div class="royal-guard left" data-cast-id="guard" data-guard-mode="walk">'+guardSVG()+'</div><div class="royal-guard right" data-cast-id="guard" data-guard-mode="walk">'+guardSVG()+'</div>';stage.append(guards);
 try{await say('Guards! Take him away!', 'king',true);if(g!==generation)return;for(const guard of guards.children)guard.dataset.guardMode='arrest';position(50,69);await wait(850);if(g!==generation)return;for(const guard of guards.children)guard.dataset.guardMode='escort';guards.classList.add('escort');position(-12,69);await wait(850);if(g!==generation)return;s.flags[4].royalGuardCaught=true;s.flags[4].royalRetryVoice=!!voiceState?.enabled;save(s,progressStorage);transcript.add('game-over',{reason:'punched king'});voice.stop();$('royalGameOver').hidden=false;}finally{guards.remove();}
}
function resetAdventureV2(retryPalace=false){
 if(!gameV2)return;
 const resumeVoice=!!(voiceState?.enabled||s.flags[4]?.royalRetryVoice);
 generation++;const g=generation;stopMove();voice.stop();voice.cancel();voice.setBusy(true);busy=true;
 closeInspection();lastSpoken.clear();lastBlockedAt=0;lastAssistAt=0;pendingOffer=null;contextMemory.clear();guide.clear();lastHeard='';showSpeech('');
 if(retryPalace){s.flags[4].royalGuardCaught=false;s.flags[4].royalRetryVoice=false;s.flags[4].kingAngry=false;s.last=null;transcript.add('palace-retry');}
 else{newRunRecording();transcript.add('mission-restart',{source:'game-over'});}
 selected=null;shownStage=-1;completionDismissed=false;finaleRunning=false;
 $('stage').classList.remove('celebrating');$('stage').querySelectorAll('.finale-effects,.discovery-spark,.royal-guards').forEach(e=>e.remove());
 clearTimeout(toastTimer);$('toast').hidden=true;medalQueue=[];medalShowing=false;medalGeneration=g;
 $('royalGameOver').hidden=true;$('pig').className='pig';setCostume(null);position(25,58);render();enableAudio();
 // Resume voice within the user's actual button gesture; typed-only play stays typed.
 if(resumeVoice&&voiceState?.supported){voiceStarted=true;voice.listen();}
 const text=retryPalace?'Let us try that again. We have a crown to return.':mission.stages[0].intro;
 Promise.resolve(say(text,'narrator',true)).finally(()=>{if(g===generation){busy=false;voice.setBusy(false);}});
}
function retryRoyalScene(){resetAdventureV2(true);}
async function doTrick(cmd,g){const t=trickDefs[cmd];if(!t)return false;if(t.anim==='costume'){position(115,52);await wait(850);if(g!==generation)return true;setCostume(cmd);position(40,52);await wait(850);}else{const f=()=>{if(['burp','sneeze','cough','hiccup','sing','whistle'].includes(cmd))tone(cmd==='whistle'?900:cmd==='sing'?440:110,cmd==='whistle'?1250:cmd==='sing'?550:60);if(['laugh','tickle'].includes(cmd))effect('Ha!');if(cmd==='cry')effect('💧');if(cmd==='kiss')effect('♥');if(cmd==='sing'||cmd==='whistle')effect('♪');if(cmd==='blowBubbles')effect('○ ○');if(cmd==='angry'||cmd==='scared')effect('!?');};await anim(t.anim,t.ms,g,f);}if(g===generation){award(cmd);await say(t.line);}return true;}
async function play(raw,meta=null){activePlays++;try{return await playAction(raw,meta);}finally{activePlays--;if(gameV2)drainInterruption();}}
async function playAction(raw,meta=null){
 touchClues?.clear();
 if(gameV2){if(!meta||meta.source==='touch'){lastHeard=String(raw).trim();showSpeech(lastHeard);}commandFeedback('');}if(busy||gameV2&&s.flags[4]?.royalGuardCaught&&!s.complete)return;const g=generation;let d=meta?.decision||resolve(raw);if(gameV2&&d?.rule?.give?.length===1){const pick=groundRule(s,d.rule.give[0]);if(pick)d={...d,rule:pick};}
 if(!d&&gameV2&&!unsafeCommand(raw)){const aside=sceneAside(raw,s,availableItem('duck'));if(aside){transcript.add('side-conversation',{text:raw,reply:aside.line});await say(aside.line,aside.speaker,true);return;}}
 if(!d){transcript.add('ignored-input',{text:raw,source:meta?'speech':'typed'});if(gameV2&&!meta){commandFeedback(tapHints?'Not understood.':'Not understood. Try: '+nextCommand(s)+'.');return;}guideSync();if(!tapHints&&!s.complete&&likelyAttempt(raw)&&guide.miss())await giveGuidance(false);return;}
 if(gameV2&&d.cmd==='chatPlan'){transcript.add('action-plan',{text:raw,actions:d.hits.map(h=>h.rule),method:'chatty clauses'});for(const h of d.hits){if(g!==generation||s.complete)break;const r=mission.stages[s.stage].rules.find(r=>r.id===h.rule);if(h.stage!==s.stage||!r){commandFeedback(tapHints?'Not yet.':'We still have another action to do. Try: '+nextCommand(s)+'.');break;}if(r.complete){const aside=sceneAside(raw,s,availableItem('duck'));if(aside){await say(aside.line,aside.speaker,true);if(g!==generation)return;}}const ok=ready({rule:r});await play(h.phrase,{...meta,source:meta?.source||(meta?'speech':'typed'),method:'chatty-clause',decision:{rule:r,text:h.phrase}});if(!ok||g!==generation)break;}if(g===generation&&!s.complete&&d.hits.every(h=>h.rule!=='moveOctopus')){const aside=sceneAside(raw,s,availableItem('duck'));if(aside)await say(aside.line,aside.speaker,true);}return;}
 if(d.cmd==='sequence'){const steps=d.steps||[];transcript.add('action-plan',{text:raw,actions:steps.map(v=>v.rule?.id||v.cmd),clauses:d.clauses||null,method:d.contextual});if(d.clauses){for(const clause of d.clauses){if(g!==generation)break;const next=resolve(clause,false);if(!next){transcript.add('plan-stopped',{clause,reason:'unrecognized'});break;}if(!ready(next)){await play(clause,{...meta,decision:next});break;}await play(clause,{...meta,method:'sequential-context',decision:next});if(next.cmd==='clarify'||s.complete)break;}return;}if(!steps.length){busy=true;voice.setBusy(true);try{await say(d.emptyLine||'Already done.');}finally{busy=false;voice.setBusy(false);}return;}for(const step of steps){if(g!==generation||!ready(step))break;await play(raw,{...meta,method:d.contextual||'sequence',decision:{...step,text:raw}});}return;}
 if(!meta){lastHeard=String(raw).trim();showSpeech(lastHeard);}
 const action=d.rule?.id||d.cmd;const event=transcript.add('action',{recognitionId:meta?.id??null,text:raw,source:meta?.source||(meta?'speech':'typed'),method:meta?.method||'typed',action,item:d.item||null,reaction:d.reaction?.id||null,target:d.targetId||d.target?.id||null,matchedIntent:d.matchedIntent||null,matchedPhrase:d.matchedPhrase||null,status:ready(d)&&d.cmd!=='commandHelp'?'accepted':'blocked'});
 busy=true;voice.setBusy(true);let outcome='completed';try{if(!ready(d)){outcome='blocked';if(gameV2){const stranded=strandedItem(s,d.rule),message=stranded?'We need the '+stranded.id+' on the floor. Pick it up first.':d.rule?.give?.some(id=>groundItem(s,id))?'That item is on the ground. Go back and collect it.':blockerText(d.rule,s,check)+' Try: '+nextCommand(s)+'.';if(tapHints){commandFeedback(d.rule?blockerText(d.rule,s,check):'Not yet.');}else{commandFeedback(message);await say(message,'narrator',true);}}else await blockedFeedback('unavailable object or prerequisite');return;}stopMove();if(gameV2&&d.cmd!=='inspectItem'&&d.cmd!=='closeInspection')closeInspection();if(d.cmd!=='clarify')contextMemory.clarify(null);if(d.cmd!=='assist'&&d.cmd!=='look')guide.ask(null);if(d.rule||!['dialogue','assist','thanks','attention','clarify'].includes(d.cmd)){pendingOffer=null;s.last=d.text;}
 if(d.rule){const r=d.rule;if(r.need?.some(c=>!check(s,c))){outcome='blocked';await blockedFeedback('prerequisite');return;}if(gameV2&&s.stage===0&&r.id==='door'&&s.flags[0].doorOpen){collectMedal(doorLanguage(raw));await say('The door is already open.','narrator',true);return;}if(r.target&&!await approach(r.target,g))return;if(r.anim==='give'||r.anim==='celebrate')await approach(mission.stages[s.stage].actors[0]?.id,g);if(g!==generation)return;
 if(r.anim==='wakeOctopus'){castSprites?.wake(true);await anim(/fart/i.test(raw)?'strain':/sing/i.test(raw)?'sing':d.noise?'mouth':'shake',1050,g,()=>{if(/fart/i.test(raw)){effect('','cloud',x-dir*8,y);tone(90,40,.25,'sawtooth');}else if(d.noise){effect('AH!','reaction-symbol',x,y-18);tone(390,740,.2,'triangle');}});castSprites?.wake(false);}
 if(gameV2&&r.anim==='moveOctopus'){const oct=$('cast').querySelector('[data-id="octopus"]');if(oct){oct.classList.add('react-swim');oct.style.transition='left 1s ease,top 1s ease';oct.style.zIndex=depth(35,-12);oct.style.left='31%';oct.style.top='35%';await wait(1050);if(g!==generation)return;}}
 if(r.anim==='door'){const door=$('props').querySelector('[data-id="door"]');if(door){door.classList.add('door-opening');tone(220,390,.28);await wait(580);if(g!==generation)return;}}if(r.anim==='king')setCostume('king');if(r.anim==='wake')await anim('hop',650,g);if(r.anim==='bow')await anim('bow',900,g);if(g!==generation)return;
 if(r.complete)finaleRunning=true;const result=apply(mission,s,r);if(!result.ok){outcome='blocked';finaleRunning=false;render();await blockedFeedback(result.line);return;}if(gameV2){if(r.groundPickup){removeGround(s,r.give[0]);collectMedal('route:secondChance');transcript.add('ground-item-recovered',{item:r.give[0]});if(r.give[0]==='crown')collectMedal('story:crown');}if(r.id==='leave'&&s.stage===4&&s.flags[3].duckDistraction){collectMedal('route:quackDistraction');transcript.add('alternative-route',{route:'quackDistraction'});}if(r.id==='leave'&&s.stage===3&&s.flags[2].sockDistraction){collectMedal('route:sockSurprise');transcript.add('alternative-route',{route:'sockSurprise'});}collectMedal(actionLanguage(raw,r.id));if(r.id==='apologizeOctopus')collectMedal('language:apology');collectMedal(storyAwardFor(r.id,s));}if(r.target)contextMemory.mention([r.target]);if(r.give?.length)contextMemory.mention(r.give);if(r.target)selected=r.target.startsWith('box-')?({red:'duck',blue:'key',yellow:'sock'})[r.target.slice(4)]:r.target;
 if(result.travel){position(110,52);await wait(850);if(g!==generation)return;render();$('pig').style.transition='none';position(-10,55);void $('pig').offsetWidth;$('pig').style.transition='';position(25,58);selected=null;await wait(850);if(g!==generation)return;await say(result.line,result.speaker);if(g===generation){await say(mission.stages[s.stage].intro);const rec=mission.stages[s.stage].recovery?.find(r=>r.need.every(c=>check(s,c)));if(rec&&g===generation&&!s.eaten)await say(rec.line);}}
 else{render();if(gameV2&&r.id==='giveSock'){const wasBare=!!s.flags[2].pirateSocksOff;await animatePirateSocks(wasBare?'redress':'dress',g);if(g!==generation)return;s.flags[2].pirateSocksOff=false;s.flags[2].pirateAngry=false;render();}if(gameV2&&['readLetter','takeMap'].includes(r.id))inspectItem(r.id==='readLetter'?'letter':'map');if(result.secret)announceSecret(result.secret);if(r.complete&&mission.finale){if(studentRelease){transcript.add('mission-complete',{mission:'01'});void cloud.flush();}setCostume(null);await runFinale(g);}else if(g===generation){const spoken=gameV2&&r.id==='moveOctopus'?(s.flags[3].doorOpen?'Of course! The door is open. Look inside.':s.inventory.includes('key')?'Of course! The door is locked. Try your key.':'Of course! The door is locked. We need the golden key.'):result.line;if(gameV2&&r.id==='wake'&&s.stage===0&&!s.flags[0].doorOpen)await sayOpeningExchange(spoken,result.speaker,g);else if(gameV2&&pigfishPickupLines[r.id])await say(pigfishPickupLines[r.id],'pigfish');else await say(spoken,result.speaker);}}return;}
 const cmd=d.cmd;
 if(gameV2&&cmd==='commandHelp'){outcome='blocked';if(tapHints){commandFeedback('Not quite. Tap an object to explore.');return;}commandFeedback(d.help);await say(d.help,d.helpSpeaker||'narrator',true);return;}
 if(gameV2&&cmd==='resumeSockDiscovery'){const item=groundItem(s,'sock');if(sharkNotices(s,item,mission.stages[2].actors[0]))await sharkFindsSock(item,g);return;}
 if(gameV2&&cmd==='duckDistraction'){if(!await approach('octopus',g))return;const el=$('cast').querySelector('[data-id="octopus"]');effect('Squeak!','reaction-symbol',x,y-17);tone(850,1400,.25,'triangle');castSprites?.wake(true);await anim('hop',700,g);castSprites?.wake(false);if(g!==generation)return;if(el){el.dataset.awake='true';el.classList.add('react-shake');}await say('Oh! What a delightful little duck! Let me have a closer look.','octopus',true);if(g!==generation)return;if(el){el.classList.remove('react-shake');el.classList.add('react-swim');el.style.transition='left 1s ease,top 1s ease';el.style.left='31%';el.style.top='35%';}await wait(1050);if(g!==generation)return;if(!distractWithDuck(s)){outcome='blocked';return;}render();await say(s.flags[3].doorOpen?'The door is open. Look inside!':s.inventory.includes('key')?'The octopus has moved. Use the key!':'The octopus has moved. We still need the key.','narrator',true);return;}
 if(gameV2&&cmd==='sneakPastPirate'){if(!s.flags[2].sockDistraction){outcome='blocked';await say('The shark is still watching us.');return;}if(!s.inventory.includes('map')){const mapRule=mission.stages[2].rules.find(r=>r.id==='takeMap');if(s.eaten==='map'||groundItem(s,'map')&&!groundRule(s,'map')){outcome='blocked';await say('We need the map first.');return;}if(!await approach('map',g))return;const recovery=groundRule(s,'map');const res=apply(mission,s,recovery||mapRule);if(!res.ok){outcome='blocked';await say('We need the map first.');return;}if(recovery)removeGround(s,'map');render();}if(strandedItem(s,mission.stages[2].rules.find(r=>r.id==='leave'))){outcome='blocked';await say('Pick up the key from the floor first.');return;}const res=apply(mission,s,mission.stages[2].rules.find(r=>r.id==='leave'));if(!res.ok){outcome='blocked';return;}collectMedal('route:sockSurprise');transcript.add('alternative-route',{route:'sockSurprise'});position(110,52);await wait(550);if(g!==generation)return;render();$('pig').style.transition='none';position(-10,55);void $('pig').offsetWidth;$('pig').style.transition='';position(25,58);await wait(500);if(g!==generation)return;await say('We slipped past the shark! Follow the map.','narrator',true);if(g===generation)await say(mission.stages[s.stage].intro);return;}
 if(gameV2&&cmd==='pirateSocks'){const f=s.flags[2],wear=d.wear;if(wear&&!f.pirateSocksOff){await say('My socks are already on!','pirate',true);return;}if(!wear&&f.pirateSocksOff){await say('They are already off, little fish.','pirate',true);return;}await animatePirateSocks(wear?'redress':'remove',g);if(g!==generation)return;f.pirateSocksOff=!wear;render();await say(wear?'Ah, warm fins again!':'Phew! A little fresh water for my fins.','pirate',true);return;}
 if(gameV2&&cmd==='octopusRude'){const f=s.flags[3];f.octopusAngry=true;f.octopusAwake=true;render();await say('That is no way to speak to me! Say sorry first.','octopus',true);return;}
 if(gameV2&&cmd==='inspectItem'){inspectItem(d.item);return;}if(gameV2&&cmd==='closeInspection'){closeInspection();return;}
 if(cmd==='clarify'){contextMemory.clarify({options:d.options});await say('Which one? '+d.options.map(o=>o.aliases[0]).join(' or ')+'?', 'narrator',true);return;}
 if(gameV2&&cmd==='npcChat'){const chat=d.chat;if(chat.clearAnger){s.flags[s.stage][chat.speaker+'Angry']=false;render();}collectMedal(socialMedal(chat.kind));await say(chat.line,chat.speaker,true);return;}
 if(cmd==='dialogue'){await say(d.dialogue.line,d.dialogue.speaker,true);return;}
 if(gameV2&&cmd==='approachTarget'){
  if(s.flags[s.stage].sleeping){outcome='blocked';commandFeedback('Pigfish is sleeping.');return;}
  if(!await approach(d.targetId,g))return;
  selected=d.targetId;contextMemory.mention([selected]);
  transcript.add('world-target-selected',{target:selected});
  return;
 }
 if(gameV2&&cmd==='worldHelp'){
  const clue=currentGuidance()?.lines?.[0]||storyHint();
  commandFeedback(clue||'Tap something in the scene to explore.');
  transcript.add('requested-help',{text:raw,clue:clue||null});
  return;
 }
 if(gameV2&&cmd==='worldClarify'){commandFeedback(d.message);outcome='blocked';return;}
 if(gameV2&&cmd==='tryBoxKey'){
  if(!await approach(d.targetId,g))return;selected=d.targetId;contextMemory.mention([selected]);
  commandFeedback(s.inventory.includes('key')?'This box does not need a key.':'We do not have the key in our bag yet.');
  return;
 }
 if(gameV2&&cmd==='closeHomeDoor'){
  const f=s.flags[0];if(f.doorOpen){if(!await approach('door',g))return;f.doorOpen=false;f.messengerDismissed=false;render();}
  commandFeedback('The door is closed.');return;
 }
 if(gameV2&&cmd==='dismissMessenger'){
  const f=s.flags[0];
  if(!f.read&&!s.inventory.includes('letter')){
   await say('Hello, Pigfish! I have a letter for you.','messenger',true);return;
  }
  await say('Goodbye, Pigfish. Safe travels!','messenger',true);
  if(g!==generation)return;
  const crab=$('cast').querySelector('[data-id="messenger"]');if(crab){crab.style.transition='left .7s ease';crab.style.left='115%';await wait(750);}
  if(g!==generation)return;f.messengerDismissed=true;render();return;
 }
 if(gameV2&&cmd==='smellTarget'){
  if(!s.inventory.includes(d.targetId)&&!await approach(d.targetId,g))return;
  selected=d.targetId;contextMemory.mention([selected]);effect(d.targetId==='sock'?'Phew!':'Sniff!','reaction-symbol',x,y-18);
  await anim(d.targetId==='sock'?'shake':'mouth',650,g);
  if(g===generation)commandFeedback(d.targetId==='sock'?'That sock smells!':'Sniff, sniff!');
  return;
 }
 if(cmd==='reaction'){await playReaction(d,g);return;}
 if(cmd==='thanks'){effect('♥','',x,y-12);await say('You are welcome.');return;}
 if(cmd==='attention'){await anim('hop',500,g);return;}
 if(cmd==='openRemaining'){
 const remaining=mission.stages[s.stage].rules.filter(r=>['red','blue','yellow'].includes(r.id)&&!s.flags[s.stage]['open'+r.id[0].toUpperCase()+r.id.slice(1)]);
 if(!remaining.length){await say('They are all open.');return;}
 for(const r of remaining){if(!await approach(r.target,g))return;const res=apply(mission,s,r);if(!res.ok)continue;if(gameV2)collectMedal(storyAwardFor(r.id,s));selected=({red:'duck',blue:'key',yellow:'sock'})[r.id];render();await say(res.line,res.speaker);if(g!==generation)return;}
 return;
 }
 if(cmd==='assist'){await giveGuidance(false);return;}
 if(cmd==='flee'){const actor=mission.stages[s.stage].actors.filter(visible)[0];position(actor&&actor.x<x?87:13,Math.max(20,y-8));await anim('shake',850,g);if(g===generation)await say('A tactical retreat.');return;}
 if(['left','right','up','down'].includes(cmd)){const a={left:[-22,0],right:[22,0],up:[0,-20],down:[0,20]}[cmd];position(Math.min(88,Math.max(12,x+a[0])),Math.min(80,Math.max(20,y+a[1])));return;}
 if(['go','fast','slow','backwards'].includes(cmd)){cruiseMove(cmd==='fast'?15:cmd==='slow'?4:8,cmd==='backwards');return;}
 if(cmd==='turn'){dir=-dir;position(x,y,false);return;}
 if(cmd==='stop'){return;}
 if(cmd==='look'){if(tapHints){commandFeedback('Tap something to explore.');return;}await giveGuidance(true);return;}
 if(cmd==='sleep'||cmd==='wake'){s.flags[s.stage].sleeping=cmd==='sleep';render();if(cmd==='sleep')award('sleep');await pigfishSays(cmd==='sleep'?"I'm getting sleepy.":"I'm awake!",cmd==='sleep'?'Not again.':'Good morning.');return;}
 if(cmd==='eatItem'||cmd==='eat'||cmd==='eatContext'){const item=d.item||'key';if(!availableItem(item)||s.eaten){outcome='blocked';await blockedFeedback('item unavailable');return;}if(!s.inventory.includes(item)&&!await approach(item,g))return;if(gameV2)removeGround(s,item);s.inventory=s.inventory.filter(z=>z!==item);s.eaten=item;await anim('munch',650,g);if(g!==generation)return;award(item==='letter'?'eatLetter':'eat');render();await pigfishSays("Oops! I swallowed it.",'Oh, Pigfish. We needed that.');return;}
 if(cmd==='poop'||cmd==='poopKey'){if(gameV2&&s.stage===2&&s.eaten&&(d.nearPirate||s.eaten==='sock'&&!s.flags[2].friend)){const shark=actorPosition(mission.stages[2].actors[0],s.flags[2]);position(Math.max(15,shark.x-17),Math.max(30,shark.y-3));await wait(750);if(g!==generation)return;dir=-1;position(x,y,false);}if(cmd==='poopKey'&&s.eaten!=='key'){await say('There is no key inside him.');return;}await anim('strain',700,g);if(g!==generation)return;tone(90,40,.25,'sawtooth');if(s.eaten){if(gameV2){const item=expelItem(s,x,y,dir);if(item){award('poop');render();const dropped=$('props').querySelector('[data-id="'+item.id+'"]');dropped?.animate?.([{transform:'translate(-50%,-50%) translate('+((x-item.x)*8)+'px,-45px) scale(.55)'},{transform:'translate(-50%,-50%) translateY(5px) scale(1.08)'},{transform:'translate(-50%,-50%) scale(1)'}],{duration:650,easing:'cubic-bezier(.2,.6,.4,1)'});transcript.add('ground-item-dropped',{item:item.id,x:item.x,y:item.y});contextMemory.mention([item.id]);selected=item.id;await wait(650);if(g!==generation)return;const pirate=s.stage===2?actorPosition(mission.stages[2].actors[0],s.flags[2]):null;if(sharkNotices(s,item,pirate)){await sharkFindsSock(item,g);return;}await say('There it is! Pick up the '+item.id+' from the floor.','narrator',true);return;}}s.inventory.push(s.eaten);s.eaten=null;award('poop');render();await say("Well. I won't be touching that.");}else{effect('','poo',Math.max(7,Math.min(93,x-dir*12)),Math.min(86,y+17));award('normalPoop');const nearby=gameV2?mission.stages[s.stage].actors.filter(visible).find(o=>Math.hypot(o.x-x,(o.y-y)*.6)<37):null;await say(nearby?({pirate:'Oh, disgusting! Not on my ship!',octopus:'Really? Right in front of me?',king:'Such behaviour in my palace!',messenger:'Oh dear. How very unpleasant.'}[nearby.id]||'Good heavens!'):'Good heavens!',nearby?.id||'narrator');}return;}
 if(cmd==='refusePoop'){const spoken=pigfishSays("Eat WHAT?! Absolutely not!",'Eat WHAT?! Absolutely not!');await anim('shocked',650,g);if(g!==generation)return;position(115,42);await wait(850);if(g!==generation)return;position(35,55);await wait(850);if(g!==generation)return;award(cmd);await spoken;await say('Some things are not food.');return;}
 if(cmd==='fart'||cmd==='spinFart'){await anim(cmd==='fart'?'strain':'spin',cmd==='fart'?450:3000,g,()=>{effect('','cloud',x-dir*8,y);tone(85,40,.18,'sawtooth');});if(g!==generation)return;position(Math.max(13,Math.min(87,x+dir*22)),y);award(cmd);await say('Oh. Very nice.');return;}
 if(cmd==='dance'){await anim('dance',2800,g,()=>effect('♪'));if(g===generation){award('dance');await pigfishSays("I love to dance!",'Wonderful.');}return;}
 if(cmd==='princess'||cmd==='normal'){position(112,52);await wait(850);if(g!==generation)return;setCostume(cmd==='normal'?null:'princess');position(40,52);await wait(850);if(g===generation){if(cmd==='princess')award(cmd);await say(cmd==='princess'?'May I present Princess Pigfish!':'Back to normal.');}return;}
 if(cmd==='sockHat'||cmd==='duckSqueak'){const item=cmd==='sockHat'?'sock':'duck';if(!availableItem(item)){outcome='blocked';await blockedFeedback('item unavailable');return;}if(!s.inventory.includes(item)){if(!await approach(item,g))return;if(gameV2&&groundItem(s,item)){removeGround(s,item);collectMedal('route:secondChance');transcript.add('ground-item-recovered',{item});}s.inventory.push(item);render();}if(cmd==='sockHat')$('costume').innerHTML=objectArt('sock').replace('viewBox="0 0 100 100"','viewBox="-30 0 180 380"');else{tone(850,1400);effect('Squeak!');}award(cmd);await say(cmd==='sockHat'?'A very strange hat.':'Squeak!');return;}
 if(await doTrick(cmd,g))return;
 if(cmd==='hello'||cmd==='bye'){await pigfishSays(cmd==='hello'?'Hello there!':'Goodbye!',cmd==='hello'?'Hello there!':'Goodbye!');return;}outcome='ignored';
 }catch(e){outcome='error';transcript.add('execution-error',{action,message:String(e?.message||e)});throw e;}finally{if(g===generation){transcript.add('action-result',{actionId:event,action,outcome});busy=false;save(s,progressStorage);voice.setBusy(false);}}}
const voice=createVoice({onText:play,interpret,utteranceDelay:gameV2?1100:0,protectRecordedAudio:gameV2,bargeIn:gameV2?{canInterrupt:canInterruptNarration,interpret:interpretInterruption,onInterrupt:queueInterruption}:null,onInterim:text=>showSpeech(text||lastHeard,!!text),onDiagnostic:(type,data)=>{if(type==='recognition')recognitionFeedback(data);return transcript.add(type,data);},manifest:gameV2?manifest:{},audioBase:gameV2?'https://get-audio-urls.willena.workers.dev/audio/':'./assets/audio/',speakerPitches:{narrator:.88,messenger:1.22,pirate:.7,octopus:.68,king:.82},onState:voiceTurn});
$('voiceStart').onclick=()=>{enableAudio();const first=!voiceStarted;voiceStarted=true;transcript.add('mic-tap',{enabled:!!voiceState?.enabled,control:'start-adventure'});if(first&&!s.complete){const openingGeneration=generation;const dropped=gameV2&&sharkNotices(s,groundItem(s,'sock'),mission.stages[2].actors[0]);if(dropped){voice.listen();void play('Shark notices the sock',{source:'system',method:'resume-ground-event',decision:{cmd:'resumeSockDiscovery',text:'Shark notices the sock'}});}else{const protectIntro=gameV2&&s.stage===0;if(protectIntro)openingExchangeGeneration=openingGeneration;voice.setBusy(true);voice.listen();Promise.resolve(say(line,speaker,true)).finally(()=>{if(protectIntro&&openingExchangeGeneration===openingGeneration)openingExchangeGeneration=null;if(openingGeneration===generation)voice.setBusy(false);});}}else voice.listen();};
$('voicePause').onclick=()=>{transcript.add('mic-stop');voice.stop();};
$('replay').onclick=()=>{if(!busy)say(line,speaker,true);};$('hint').onclick=()=>{if(!busy)giveGuidance(true);};if(tapHints){$('hint').hidden=true;$('pig').tabIndex=0;$('pig').setAttribute('role','button');$('pig').setAttribute('aria-label','Discover Pigfish');const {createTapClues}=await import('./v2/tap-clues.js?v=1');touchClues=createTapClues({stage:$('stage'),readState:()=>s,fallback:()=>[currentGuidance()?.lines?.[0]||storyHint(),'Try saying: '+nextCommand(s)+'.'],canReveal:()=>!busy&&!voiceState?.speaking&&$('inspection').hidden&&!s.flags[4]?.royalGuardCaught&&!s.complete,onReveal:entry=>transcript.add('tap-clue',entry)});}$('form').onsubmit=e=>{e.preventDefault();enableAudio();const v=$('typed').value.trim();if(v&&!busy){$('typed').value='';play(v);}else if(gameV2&&v){commandFeedback('Pigfish is busy. Your command is still in the box.');}};

// Replay the prerequisite path through the actual story rules, leaving the selected scene untouched.
function testSceneState(index){
 if(!Number.isInteger(index)||index<0||index>=mission.stages.length)return null;
 const checkpoint=fresh(mission);
 const paths=[['wake','door','takeLetter','readLetter','leave'],[...(cheatMode?['red','takeDuck']:[]),'blue','takeKey','yellow','takeSock','leave'],['giveSock','takeMap','leave'],(gameV2?['wakeOctopus','moveOctopus','unlock','takeCrown','leave']:['wakeOctopus','unlock','takeCrown','leave'])];
 for(let i=0;i<index;i++)for(const id of paths[i]){
  const rule=mission.stages[checkpoint.stage].rules.find(r=>r.id===id);
  if(!rule||!apply(mission,checkpoint,rule).ok)throw Error('Invalid test checkpoint: '+id);
 }
 checkpoint.secrets=[];checkpoint.last=null;
 return checkpoint;
}
function jumpTestScene(index){
 if(!testMode)return;
 const checkpoint=testSceneState(index);if(!checkpoint)return;
 const from=s.stage;const restoreVoice=gameV2&&!!s.flags[4]?.royalGuardCaught&&!!s.flags[4]?.royalRetryVoice;generation++;const g=generation;stopMove();voice.setBusy(true);voice.cancel();busy=true;if(gameV2){pendingInterruption=null;clearTimeout(interruptTimer);medalQueue=[];medalShowing=false;}
 lastSpoken.clear();lastBlockedAt=0;lastAssistAt=0;pendingOffer=null;contextMemory.clear();guide.clear();lastHeard='';showSpeech('');
 s=checkpoint;selected=null;shownStage=-1;completionDismissed=false;finaleRunning=false;$('stage').classList.remove('celebrating');
 $('stage').querySelectorAll('.finale-effects,.discovery-spark').forEach(e=>e.remove());$('toast').hidden=true;clearTimeout(toastTimer);$('pig').className='pig';setCostume(null);position(25,58);
 transcript.add('test-scene-jump',{from:from+1,to:index+1,cheat:cheatMode});render();if(restoreVoice)voice.listen();
 Promise.resolve(say(mission.stages[index].intro,'narrator',true)).finally(()=>{if(g===generation){busy=false;voice.setBusy(false);}});
}
if(cheatMode){$('cheatBar').hidden=false;document.body.classList.add('cheat-mode');const labels=['Bedroom','Boxes','Shark','Octopus','King'];$('cheatLevels').replaceChildren(...labels.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' '+label;b.setAttribute('aria-label','Jump to '+mission.stages[i].name);b.onclick=()=>{enableAudio();jumpTestScene(i);};return b;}));$('cheatReplay').onclick=()=>{enableAudio();jumpTestScene(s.stage);};}
if(testMode){
 $('testNav').hidden=false;
 $('testLevels').replaceChildren(...mission.stages.map((_,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.setAttribute('aria-label','Test scene '+(i+1));b.onclick=()=>jumpTestScene(i);return b;}));
 $('testPrev').onclick=()=>jumpTestScene(s.stage-1);$('testNext').onclick=()=>jumpTestScene(s.stage+1);const color=$('testFullColor');if(color){color.onchange=()=>{$('stage').dataset.fullColor=String(color.checked);};color.onchange();}
}

$('reset').onclick=()=>{if(!confirm('Start the mission again?'))return;if(gameV2){resetAdventureV2(false);return;}transcript.add('mission-restart');lastSpoken.clear();lastBlockedAt=0;lastAssistAt=0;pendingOffer=null;contextMemory.clear();guide.clear();generation++;stopMove();voice.setBusy(true);voice.cancel();busy=false;lastHeard='';showSpeech('');s=fresh(mission);selected=null;shownStage=-1;completionDismissed=false;finaleRunning=false;$('stage').classList.remove('celebrating');$('stage').querySelectorAll('.finale-effects,.discovery-spark').forEach(e=>e.remove());$('toast').hidden=true;clearTimeout(toastTimer);$('pig').className='pig';setCostume(null);position(25,58);render();const resetGeneration=generation;Promise.resolve(say(mission.stages[0].intro)).finally(()=>{if(resetGeneration===generation)voice.setBusy(false);});};
$('explore').onclick=()=>{completionDismissed=true;$('completion').hidden=true;};$('replayFinale').onclick=async()=>{if(busy||!s.complete)return;enableAudio();const g=generation;busy=true;voice.setBusy(true);try{await runFinale(g);}finally{if(g===generation){busy=false;voice.setBusy(false);}}};render();if(!pixelMode)installFloorLighting($('stage'));if(illustratedMode){castSprites=installCastSprites($('stage'));installIllustratedBedroom({allScenes:gameV2}).catch(error=>{console.error('Illustrated bedroom unavailable',error);$('retroNotice').textContent='Illustrated artwork unavailable. Using vector art instead.';$('retroNotice').hidden=false;});}else if(bedroomMode){try{installRetroBedroom();}catch(error){console.error('Native bedroom renderer unavailable',error);$('retroNotice').textContent='Pixel artwork unavailable. Using vector art instead.';$('retroNotice').hidden=false;}}else if(pixelMode)installPixelSkin();voice.state();line=s.complete?'You completed the mission!':mission.stages[s.stage].intro;$('line').textContent=line;

// Switch visual modes using the same mission URL and preserve test-mode isolation.
const artLink=$('artMode');artLink.textContent=pixelMode||bedroomMode||illustratedMode?'Vector art':'16-bit art';const artQuery=new URLSearchParams(location.search);if(pixelMode||bedroomMode||illustratedMode)artQuery.delete('art');else artQuery.set('art','pixel');artQuery.set('v','20261206-pixel1');if(bedroomMode||illustratedMode)artQuery.set('test','1');artLink.href=location.pathname+'?'+artQuery.toString();
if(bedroomMode||illustratedMode){$('retroNotice').hidden=gameV2;}
if(gameV2){$('artMode').hidden=true;$('inspectionClose').onclick=closeInspection;$('skipNarration').onclick=()=>{if(voiceState?.speaking&&canSkipNarration()){transcript.add('narration-interrupted',{speaker,line,source:'tap'});voice.interrupt();}};$('menuAchievementBook').onclick=openAchievementBook;$('gameAchievementBook').onclick=openAchievementBook;$('completionAchievementBook').onclick=openAchievementBook;$('achievementClose').onclick=()=>$('achievementBook').close();$('royalRetry').onclick=retryRoyalScene;$('royalRestart').onclick=()=>resetAdventureV2(false);const settings=$('gameSettings'),quick=$('quickMenu');quick.onclick=()=>{const open=settings.hidden;settings.hidden=!open;settings.open=open;quick.setAttribute('aria-expanded',String(open));if(open)settings.scrollIntoView({block:'nearest',behavior:'smooth'});};settings.addEventListener('toggle',()=>{if(!settings.open){settings.hidden=true;quick.setAttribute('aria-expanded','false');}});
 const shell=$('gameShell'),menu=$('openingMenu'),menuStart=$('menuStart'),menuContinue=$('menuContinue'),menuType=$('menuType'),menuLogging=$('menuLogging');
 // Menu is independent of the live stage; background comes from the same art.
 $('openingScene').innerHTML=scenery.kelp;
 // Avoid duplicating document-wide SVG clip IDs when the playable scene is kelp.
 const titleSvg=$('openingScene').querySelector('svg');
 if(titleSvg){const idMap=new Map();for(const el of titleSvg.querySelectorAll('[id]')){const old=el.id;el.id='opening-'+old;idMap.set(old,el.id);}
 for(const el of titleSvg.querySelectorAll('*'))for(const attr of [...el.attributes]){const val=attr.value.replace(/url\(#([^)]+)\)/g,(m,id)=>idMap.has(id)?'url(#'+idMap.get(id)+')':m);if(val!==attr.value)el.setAttribute(attr.name,val);}}
 const hasProgress=()=>s.stage>0||s.complete||s.inventory.length>0||s.secrets.length>0||Object.entries(s.flags[0]||{}).some(([k,v])=>v!==(mission.stages[0].initial||{})[k]);
 function syncMenu(){const progress=hasProgress();menuContinue.hidden=!progress;$('menuContinueType').hidden=!progress;menuContinue.textContent=s.complete?'Continue exploring · voice':'Continue adventure · voice';menuLogging.checked=transcript.enabled;}
 function syncLog(){updateLoggingUI();}
 function setMenuLogging(){if(studentRelease){if(!transcript.enabled)transcript.toggle();return;}if(menuLogging.checked!==transcript.enabled){if(!menuLogging.checked&&cloud.active){if(!confirm('Stop authorized cloud and local recording?')){menuLogging.checked=true;return;}stopV2Cloud();}else{transcript.toggle();persistLocalRecording();}}syncLog();}
 menuLogging.onchange=setMenuLogging;
 function enterMenuGame({resume=false,typing=false}={}){
  // Starting a new adventure may replace V2 progress, never original progress.
  if(!resume&&hasProgress()&&!confirm('Start a new adventure? Your current V2 progress will be replaced.'))return;
  setMenuLogging();
  if(!resume){closeInspection();generation++;stopMove();voice.cancel();busy=false;voice.setBusy(false);newRunRecording();selected=null;shownStage=-1;completionDismissed=false;finaleRunning=false;lastSpoken.clear();lastBlockedAt=0;lastAssistAt=0;pendingOffer=null;contextMemory.clear();guide.clear();lastHeard='';showSpeech('');$('stage').classList.remove('celebrating');$('stage').querySelectorAll('.finale-effects,.discovery-spark').forEach(e=>e.remove());$('toast').hidden=true;clearTimeout(toastTimer);$('pig').className='pig';setCostume(null);position(25,58);render();}
  menu.hidden=true;shell.hidden=false;document.body.classList.remove('menu-open');$('stage').dataset.fullColor=String($('testFullColor').checked);
  line=s.complete?'You completed the mission!':mission.stages[s.stage].intro;speaker='narrator';$('line').textContent=line;$('speaker').textContent='NARRATOR';
  voiceStarted=false;
  // Call the existing start handler in the real click event to preserve the
  // browser's microphone permission and audio user-gesture semantics.
  if(s.flags[4]?.royalGuardCaught&&!s.complete){voice.stop();return;}
  if(!typing&&voiceState?.supported){$('voiceStart').click();}
  else{enableAudio();$('v2Typing').open=true;$('typeToggle').setAttribute('aria-expanded','true');$('typed').focus();if(!s.complete){if(gameV2&&sharkNotices(s,groundItem(s,'sock'),mission.stages[2].actors[0]))void play('Shark notices the sock',{source:'system',method:'resume-ground-event',decision:{cmd:'resumeSockDiscovery',text:'Shark notices the sock'}});else say(line,'narrator',true);}}
 }
 menuStart.onclick=()=>enterMenuGame();menuContinue.onclick=()=>enterMenuGame({resume:true});menuType.onclick=()=>enterMenuGame({resume:false,typing:true});$('menuContinueType').onclick=()=>enterMenuGame({resume:true,typing:true});
 $('returnMenu').onclick=()=>{settings.open=false;settings.hidden=true;quick.setAttribute('aria-expanded','false');closeInspection();generation++;stopMove();voice.cancel();voice.stop();busy=false;voice.setBusy(false);save(s,progressStorage);shell.hidden=true;menu.hidden=false;document.body.classList.add('menu-open');syncMenu();menuStart.focus();};
 syncMenu();syncLog();
 if(!voiceState?.supported)$('menuStatus').textContent='Voice is unavailable in this browser. You can still play by typing.';
 const typePanel=$('v2Typing');const typeBtn=$('typeToggle');typeBtn.onclick=()=>{typePanel.open=!typePanel.open;if(typePanel.open)$('typed').focus();};typePanel.addEventListener('toggle',()=>typeBtn.setAttribute('aria-expanded',String(typePanel.open)));$('voicePause').textContent='Pause voice';$('localLog').onclick=()=>{menuLogging.checked=!transcript.enabled;setMenuLogging();};}
// Authorized recording is opt-in. V2 uses its own stored consent and session
// identity, but can reuse the existing private invitation on this device.
const consentKey='pigfish-playtest-authorization-v1';
const localRecordKey='pigfish-local-recording-v2';
const cloudOffKey='pigfish-cloud-recording-disabled-v2';
const validCode=code=>typeof code==='string'&&/^[a-f0-9]{48}$/.test(code);
let testCode='';
function readConsent(store){try{const saved=JSON.parse(store.getItem(consentKey)||'null');return saved?.accepted===true&&validCode(saved.code)?saved.code:'';}catch{return '';}}
function persistLocalRecording(){if(gameV2)try{storage.setItem(localRecordKey,transcript.enabled?'yes':'no');}catch{}}
const invite=new URLSearchParams(location.hash.slice(1)).get('playtest')||'';
function authorize(code){
 if(!validCode(code))return false;
 if(!confirm('Enable automatic playtest recording on this device? Recognized speech (including incidental background speech), commands, actions and errors will be sent to the private Willena test database for up to 24 hours. No raw audio is saved. For children, a parent or guardian must authorize testing. You can stop recording at any time.'))return false;
 testCode=code;try{storage.setItem(consentKey,JSON.stringify({accepted:true,code:testCode}));if(gameV2)storage.removeItem(cloudOffKey);}catch{}return true;
}
testCode=studentRelease?'':readConsent(storage);
// A valid persisted V2 authorization is independent of the original game's key.
// Refreshes, game resets and changes to the original game must not delete it.
// The original playtest authorization covers this game's text/event diagnostics.
// Both versions share the same origin, retention policy and private endpoint.
// Honor an explicit V2 stop preference; never silently re-enable after opt-out.
if(gameV2&&!studentRelease&&!testCode){try{if(storage.getItem(cloudOffKey)!=='yes'){const prior=readConsent(localStorage);if(validCode(prior)){testCode=prior;storage.setItem(consentKey,JSON.stringify({accepted:true,code:testCode,source:'inherited-v2'}));}}}catch{}}
if(!studentRelease&&validCode(invite)){
 if(invite!==testCode)authorize(invite);
 history.replaceState(null,'',location.pathname+location.search);
}
function stopV2Cloud(){
 if(transcript.enabled)transcript.toggle();
 cloud.stop();void cloud.flush();testCode='';
 try{storage.removeItem(consentKey);if(gameV2)storage.setItem(cloudOffKey,'yes');}catch{}
 persistLocalRecording();$('playtestPrivacy').hidden=true;updateLoggingUI();
}
if(gameV2){
 updateLoggingUI=()=>{
  const enabled=transcript.enabled,invalid=/invalid test code/i.test(cloudStatus.message),remote=cloud.active&&!invalid;
  const failed=/offline|unavailable|buffer full/i.test(cloudStatus.message);const label=transcript.lastSaveOk===false?'Local save failed · export or check storage':remote?(failed?'Cloud upload failed · '+cloudStatus.pending+' pending':cloudStatus.pending?'Recording · '+cloudStatus.pending+' queued':cloudStatus.message==='Synced to private test database'?'Recording · cloud synced':'Recording · cloud enabled') : enabled?(invalid?'Local backup · cloud code invalid':'Local recording · cloud not authorized'):'Recording off';
  $('recordingStatus').textContent=label;$('recordingStatus').dataset.recording=String(enabled);
  $('menuRecordStatus').textContent=label;$('menuRecordStatus').dataset.recording=String(enabled);$('menuCloudWarning').hidden=remote||!enabled;$('gameCloudWarning').hidden=remote||!enabled;document.body.dataset.cloudBackup=String(!remote&&enabled);
  $('menuLogging').checked=enabled;$('localLog').textContent=enabled?'Stop recording':'Start local logging';$('localLog').setAttribute('aria-pressed',String(enabled));
  $('menuCloud').textContent=remote?'Stop cloud recording':'Enable cloud recording';
  $('cloudLog').textContent=$('menuCloud').textContent;
  const msg=remote?cloudStatus.message+(cloudStatus.pending?' · '+cloudStatus.pending+' pending uploads':''):invalid?'Cloud authorization invalid':cloudStatus.pending?cloudStatus.pending+' pending uploads · cloud recording off':'Cloud recording off';$('playtestStatus').textContent=msg;$('playtestStatus').hidden=false;
  $('menuCloudStatus').textContent=msg;$('playtestPrivacy').hidden=!cloud.active;if($('recoveryPanel').open)showRecovery();
 };
 function changeCloud(){
  if(cloud.active&&!/invalid test code/i.test(cloudStatus.message)){if(confirm('Stop authorized playtest recording?'))stopV2Cloud();return;}
  let code=testCode;
  if(!validCode(code))try{code=readConsent(localStorage);}catch{}
  if(/invalid test code/i.test(cloudStatus.message))code='';
  if(!validCode(code)){code=(prompt('Enter your private playtest invitation code (48 characters).')||'').trim();if(!validCode(code)){$('menuCloudStatus').textContent='A valid private invitation is required.';$('playtestStatus').textContent='A valid private invitation is required.';$('playtestStatus').hidden=false;return;}}
  if(!authorize(code))return;
  if(cloud.start(testCode)){if(!transcript.enabled)transcript.toggle();else transcript.add('cloud-recording-start');persistLocalRecording();updateLoggingUI();}
 }
 $('menuCloud').onclick=changeCloud;$('cloudLog').onclick=changeCloud;$('menuCloudWarning').onclick=changeCloud;$('gameCloudWarning').onclick=changeCloud;
 // Once explicitly enabled, recording survives reloads on this device.
 if(studentRelease){cloud.start();if(!transcript.enabled)transcript.toggle();}
 else if(validCode(testCode)&&cloud.start(testCode)){if(!transcript.enabled)transcript.toggle();persistLocalRecording();}
 else{let local=false;try{local=storage.getItem(localRecordKey)==='yes';}catch{}if(local&&!transcript.enabled)transcript.toggle();}
 updateLoggingUI();
}else if(validCode(testCode)&&cloud.start(testCode)){transcript.toggle();$('playtestPrivacy').hidden=false;}
$('endPlaytest').onclick=()=>{
 if(!confirm('End automatic playtesting on this device? Previously uploaded test records will expire within 24 hours.'))return;
 stopV2Cloud();
};
window.addEventListener('pagehide',()=>{if(gameV2){for(const c of cloudTransports.values())void c.flush();}else if(cloud.active)void cloud.flush();});
window.addEventListener('online',()=>{if(gameV2){for(const c of cloudTransports.values())void c.flush();}else void cloud.flush();});
transcript.refresh();
if(studentRelease){$('studentWithdraw').onclick=async()=>{if(!confirm('플레이테스트 참여를 중단하시겠어요?'))return;try{await studentApi.withdraw();voice.stop();for(const c of cloudTransports.values()){c.clear();c.stop()}location.href='/students/dashboard.html';}catch(e){alert('연결을 확인한 후 다시 시도해 주세요.')}};}

function showRecovery(){
 if(gameV2){const select=$('recoveryRun'),selected=select.value||'current';select.replaceChildren(new Option('Current adventure · '+runs.id.slice(0,8),'current'),...runs.list().filter(r=>r.id!==runs.id).map(r=>new Option('Archived · '+r.created.slice(0,16).replace('T',' ')+' UTC · '+r.id.slice(0,8),r.id)),new Option('Legacy mixed transcript (before isolation)','legacy'));select.value=[...select.options].some(o=>o.value===selected)?selected:'current';const id=select.value==='current'?runs.id:select.value;const snapshot=id==='legacy'?recoverySnapshot():readRun(runs.at(id),id,gameId);const entries=id==='legacy'?snapshot.currentEntries:snapshot.entries,pending=id==='legacy'?snapshot.currentPending:snapshot.pending;$('recoveryCount').textContent=(id==='legacy'?'Legacy mixed export':'Run '+id.slice(0,8))+' · '+entries.length+' events · '+pending.length+' pending uploads · last save: '+(entries.at(-1)?.time||'none');return JSON.stringify(snapshot,null,2);}
 const snapshot=recoverySnapshot();
 $('recoveryCount').textContent='Current: '+snapshot.currentEntries.length+' transcript entries · '+snapshot.currentPending.length+' pending uploads. Latest entry: '+(snapshot.currentEntries.at(-1)?.time||'none')+'. Before refresh: '+snapshot.entries.length+' entries.';
 return JSON.stringify(snapshot,null,2);
}
$('copyRecovery').onclick=async()=>{
 const json=showRecovery();
 if(gameV2){$('recoveryText').hidden=false;$('recoveryText').value=json;}try{await navigator.clipboard.writeText(json);$('recoveryStatus').textContent=gameV2?'Clipboard write accepted. If pasting is empty, select the JSON below or Download.':'Copied. Paste into ChatGPT.';}catch{$('recoveryText').hidden=false;$('recoveryText').value=json;$('recoveryText').focus();$('recoveryText').select();$('recoveryStatus').textContent='Select and copy the JSON manually, or Download.';}
};
$('downloadRecovery').onclick=()=>{
 const blob=new Blob([showRecovery()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='pigfish-recovery-'+(gameV2?($('recoveryRun').value==='current'?runs.id:$('recoveryRun').value):Date.now())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
showRecovery();

if(gameV2){
 $('recoveryPanel').addEventListener('toggle',()=>{if($('recoveryPanel').open)showRecovery();});
 $('recoveryRun').onchange=()=>{$('recoveryStatus').textContent='';$('recoveryText').hidden=true;showRecovery();};
 const feedback=$('feedbackDialog');$('leaveFeedback').onclick=()=>{$('feedbackStatus').textContent='';feedback.showModal();$('feedbackInput').focus();};$('feedbackClose').onclick=()=>feedback.close();
 $('feedbackForm').onsubmit=e=>{e.preventDefault();const text=$('feedbackInput').value.trim();if(!text)return;const saved=transcript.addExplicit('playtest-feedback',{text,source:'feedback-form'});$('feedbackStatus').textContent=saved&&transcript.lastSaveOk?'Saved to this adventure’s transcript.':'Could not save locally. Please copy your feedback before closing.';if(saved&&transcript.lastSaveOk){$('feedbackInput').value='';$('recoveryRun').value='current';showRecovery();}};
 // Retry already-authorized pending queues for archived runs, without mixing them into the current run.
 if(studentRelease){for(const run of runs.list()){if(run.id===runs.id)continue;const store=runs.at(run.id),c=studentApi.createStudentTransport({storage:store,gameId,sessionId:run.id,onReward:rewardPopup});if(!c.pending)continue;cloudTransports.set(run.id,c);c.start();c.stop();void c.flush();}}
 if(!studentRelease&&validCode(testCode)&&cloud.active)for(const run of runs.list()){if(run.id===runs.id||!runs.canRetry(run.id))continue;const store=runs.at(run.id),snapshot=readRun(store,run.id,gameId);if(!snapshot.pending.length)continue;const c=createCloudPlaytest({storage:store,gameId,maxAgeMs:86400000,version:'game2',sessionId:run.id,endpoint:'https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/voice-game-playtest'});cloudTransports.set(run.id,c);c.start(testCode);c.stop();void c.flush();}
}
