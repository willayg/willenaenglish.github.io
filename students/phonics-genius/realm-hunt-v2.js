import {rewardAnswer,rewardFinish,resetStageRewards,markRewardPractice,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {FROZEN_LEGACY,getFrozenRun,chooseFrozenWords,validFrozenWords,legacyFrozenWords,explicitFrozenWords} from './frozen-course.js?v=batfix1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {recordPractice,readPractice} from './achievement-ledger.js?v=account1';
import {carryGuideStep,createCarryGuide} from './carry-guide.js?v=finale2';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=word-hunt-score1';
import {letters,wordAudio,sounds as phonemeSounds} from './phonics.js?v=batfix1';
import {bridgeWorld,bridgeRounds,legacyBridgeSequence,bridgeStones,BRIDGE_START,BRIDGE_END,BRIDGE_DOCK,BRIDGE_GOAL,BRIDGE_DECK_ID,BRIDGE_BANK_ID,bridgePlatformEnabled,currentBridgeStone,validBridgeState,drawBridgeConstruction,drawBridgeStone,drawBridgeFlight,bridgeStoneMotion} from './bridge-stone-world.js?v=12';
import {OASIS_ARRIVAL,drawOasisGate} from './bridge-oasis.js?v=6';
import {BRIDGE_OPENING,BRIDGE_ENDING,BRIDGE_DELIVERY,BRIDGE_READY} from './bridge-opening.js?v=3';
import {readWords,wordOrbs,routeToGround,drawPortal,clearPortalDepth,PORTAL_X,PORTAL_Y} from './word-portal.js?v=oasis-hint1';
import {drawForestLife,skyColors,interactForestLife,resetForestLife} from './forest-life.js?v=2';
import {createLetterTrace,drawHandwrittenGlyph} from './letter-trace.js?v=2';
import {missionGrowth} from './forest-mission-growth.js?v=2';
import {drawForestResonance} from './forest-resonance.js?v=1';
import {FOREST_OPENING,FOREST_ENDING} from './forest-opening.js?v=3';
import {drawForestFinaleBurst} from './forest-finale-effects.js?v=2';
import {realmFinaleEmblem} from './realm-finale.js?v=sky1';
import {riverWorld} from './river-world.js?v=stone-springs1';
import {createBankSplash} from './bank-water.js?v=powder1';
import {tombWorld,alienWorld,huntWordOrbs,TOMB_INTRO,TOMB_END,ALIEN_INTRO,ALIEN_END} from './word-hunt-worlds.js?v=4';
// Only the selected expansion loads its new art and vocabulary. Existing
// adventures keep their original boot request graph and asset footprint.
const newRealmId=document.body.dataset.realm;
const [newRealmWorld,newRealmCourse]=newRealmId==='sky'?await Promise.all([import('./sky-kingdom-world.js?v=magnum1'),import('./sky-kingdom-course.js?v=magnum1')]):newRealmId==='roaring'?await Promise.all([import('./roaring-canyons-world.js?v=endingvoice1'),import('./roaring-canyons-course.js?v=1')]):newRealmId==='dunes'?await Promise.all([import('./shifting-dunes-world.js?v=narration2'),import('./shifting-dunes-course.js?v=1')]):newRealmId==='lost-isles'?await Promise.all([import('./lost-isles-platform-world.js?v=water2'),import('./lost-isles-platform-course.js?v=1')]):[{},{}];
const {skyWorld,SKY_INTRO,SKY_TRANSITIONS,SKY_END,roaringWorld,ROARING_INTRO,ROARING_END,duneWorld,DUNE_INTRO,DUNE_END,islesWorld,islesWordOrbs,ISLES_INTRO,ISLES_END}=newRealmWorld;
const {SKY_DEFAULT,SKY_GROUPS,SKY_WORD_AUDIO,SKY_SYLLABLES,SKY_SYLLABLE_AUDIO,SKY_DECOYS,ROARING_DEFAULT,ROARING_GROUPS,ROARING_WORD_AUDIO,ROARING_FOCUS,DUNE_DEFAULT,DUNE_GROUPS,DUNE_WORD_AUDIO,DUNE_FOCUS,ISLES_DEFAULT,ISLES_GROUPS,ISLES_WORD_AUDIO,ISLES_FOCUS}=newRealmCourse;
import {TOMB_DEFAULT,ALIEN_DEFAULT,TOMB_GROUPS,ALIEN_GROUPS,ALIEN_WORD_AUDIO,explicitHuntWords,chooseHuntWords,getHuntRun,validatedTaken} from './word-hunt-course.js?v=blends2';
import {huntFocus,huntUnits,huntDecoys,validatedUnitTaken} from './phonics-hunt-graphemes.js?v=1';
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
import {FROZEN_OPENING,FROZEN_ENDING} from './frozen-opening.js?v=ice-portal1';
import {RIVER_OPENING,RIVER_ENDING} from './river-opening.js?v=2';
import {createForestScenery} from './forest-scenery.js?v=6';
import {mountRunner} from './runner.js?v=jump4';
import {icon} from './icons.js?v=3';
import {magicWorld,MAGIC_PAIRS,MAGIC_INTRO,MAGIC_GOAL,MAGIC_FINAL_PLATFORM,MAGIC_CUBE_X,MAGIC_SOCKETS,magicPlatformEnabled,magicCanTraverse,magicPowerForJump,magicAction,magicQuestObjects,triggerMagicTransform,drawMagicTravel,drawMagicQuest,drawMagicAirRing} from './magic-e-world.js?v=6';
const options=new URLSearchParams(location.search);
// One shared engine, three environments. Each realm supplies its world module
// (platforms/links/locations/scenery/life), narration scenes, growth names,
// sky and copy; gameplay, camera, HUD, missions, resonance, finale and saves
// below are common. The letter sequence is configurable per environment:
// ?letters=... overrides the page's data-letters, which overrides the realm
// default, so a realm can serve words or other phonics modules later.
const ENVIRONMENTS={
 forest:{name:'forest',label:'forest',world:null,sequence:'satpmindgocke',directDefault:true,
  opening:FOREST_OPENING,ending:FOREST_ENDING,signalX:335,surface:'Jump to its branch',
  prompt:'Tap a branch to jump. Tap a letter to collect.',
  finaleTitle:'Forest awake!',
  awakened:'Forest awakened, all thirteen letters found'},
 river:{name:'river',label:'river',world:riverWorld,sequence:'urhbfljvwxyzq',directDefault:true,
  opening:RIVER_OPENING,ending:RIVER_ENDING,signalX:300,surface:'Jump to its ledge',
  prompt:'Tap a rock ledge to jump. Tap a letter to collect.',
  finaleTitle:'River alive!',
  awakened:'River awakened, all thirteen letters found'},
 frozen:{name:'frozen',label:'frozen forest',world:frozenWorld,sequence:'snowmelt',learningMode:'words',directDefault:true,
  opening:FROZEN_OPENING,ending:FROZEN_ENDING,signalX:335,surface:'Jump to its branch',
  prompt:'Find letters. Bring the word to the magic portal.',
  finaleTitle:'Spring is here!',
  awakened:'The valley has awakened, all words restored'},
 tombs:{name:'tombs',label:'fairy light tombs',world:tombWorld,learningMode:'words',wordSet:TOMB_DEFAULT,wordGroups:TOMB_GROUPS,wordOrbs:huntWordOrbs,letterNames:true,directDefault:true,opening:TOMB_INTRO,ending:TOMB_END,sequence:'fairy-tombs',signalX:335,surface:'Jump to its stone ledge',prompt:'Find letters. Bring each word to the enchanted gate.',finaleTitle:'The lights are awake!',awakened:'All words restored, the fairy lights are dancing'},
 alien:{name:'alien',label:'alien sporelands',world:alienWorld,learningMode:'words',wordSet:ALIEN_DEFAULT,wordGroups:ALIEN_GROUPS,wordRunVersion:'v3',wordAudio:ALIEN_WORD_AUDIO,wordOrbs:huntWordOrbs,letterNames:true,directDefault:true,opening:ALIEN_INTRO,ending:ALIEN_END,sequence:'alien-sporelands',signalX:335,surface:'Jump to its living shelf',prompt:'Find ten words with consonant blends. Bring them to the living gate.',finaleTitle:'The world is alive!',awakened:'All words restored, the sporelands are awake'},
 roaring:{name:'roaring',label:'roaring canyons',world:roaringWorld,learningMode:'words',wordSet:ROARING_DEFAULT,wordGroups:ROARING_GROUPS,wordAudio:ROARING_WORD_AUDIO,focus:ROARING_FOCUS,wordOrbs:huntWordOrbs,letterNames:false,wordRunVersion:'v2',directDefault:true,opening:ROARING_INTRO,ending:ROARING_END,sequence:'roaring-canyons',signalX:335,surface:'Tap a rock shelf',prompt:'Listen. Find the letters. Bring the word to the echo gate.',finaleTitle:'The canyon sings!',awakened:'The canyon springs are alive',musicTheme:'river'},
 dunes:{name:'dunes',label:'shifting dunes',world:duneWorld,learningMode:'words',wordSet:DUNE_DEFAULT,wordGroups:DUNE_GROUPS,wordAudio:DUNE_WORD_AUDIO,focus:DUNE_FOCUS,wordOrbs:huntWordOrbs,letterNames:false,wordRunVersion:'v2',directDefault:true,opening:DUNE_INTRO,ending:DUNE_END,sequence:'shifting-dunes',signalX:335,surface:'Tap a sandstone shelf',prompt:'Listen. Find the letters. Bring the word to the gate.',finaleTitle:'The sands awaken!',awakened:'The dunes are full of light',musicTheme:'river'},
 'lost-isles':{name:'lost-isles',label:'lost isles',world:islesWorld,learningMode:'words',wordSet:ISLES_DEFAULT,wordGroups:ISLES_GROUPS,wordAudio:ISLES_WORD_AUDIO,focus:ISLES_FOCUS,wordOrbs:islesWordOrbs,letterNames:false,wordRunVersion:'v2',directDefault:true,opening:ISLES_INTRO,ending:ISLES_END,sequence:'lost-isles-platforms',signalX:335,surface:'Tap an island or boat',prompt:'Listen. Find the letters across the islands. Bring each word to the tide gate.',finaleTitle:'The islands awaken!',awakened:'The winds and tides are alive',musicTheme:'isles'},
 sky:{name:'sky',label:'sky kingdom',world:skyWorld,learningMode:'words',wordSet:SKY_DEFAULT,wordGroups:SKY_GROUPS,wordAudio:SKY_WORD_AUDIO,syllables:SKY_SYLLABLES,syllableAudio:SKY_SYLLABLE_AUDIO,syllableDecoys:SKY_DECOYS,focus:[],wordOrbs:huntWordOrbs,letterNames:false,wordRunVersion:'v3',directDefault:true,opening:SKY_INTRO,transitions:SKY_TRANSITIONS,ending:SKY_END,sequence:'sky-kingdom',signalX:335,surface:'Tap a floating island',prompt:'Listen to the syllables. Join them to light the sky gate.',finaleTitle:'The kingdom shines!',awakened:'The sky kingdom is alive with fireflies',musicTheme:'isles'},
 bridge:{name:'bridge',label:'stone bridge',world:bridgeWorld,sequence:'vowel-blocks-10',learningMode:'blocks',directDefault:true,
  opening:BRIDGE_OPENING,ending:BRIDGE_ENDING,signalX:335,surface:'Jump to the stone',
  prompt:'Find ten carved stones. Build a bridge across the river gorge.',finaleTitle:'Secret garden!',awakened:'The secret garden is open'},
 magic:{name:'magic',label:'Magic E planet',world:magicWorld,sequence:'eeee',learningMode:'magic',directDefault:true,
  opening:[{en:'Find magic E! It stays quiet, but it can change the vowel sound.',ko:'마법의 E를 찾아요! 소리 나지 않지만 모음 소리를 바꿀 수 있어요.',from:[110,845],to:[340,880],ms:4700,audio:MAGIC_INTRO}],ending:[],signalX:285,surface:'Tap a glowing ledge',prompt:'Find the words. Add magic E. Explore the orange planet.',finaleTitle:'Magic unlocked!',awakened:'All four Magic E powers unlocked'}
};
const env=ENVIRONMENTS[document.body.dataset.realm]||ENVIRONMENTS.forest,realmName=env.name,wordMode=env.learningMode==='words',bridgeMode=env.learningMode==='blocks',magicMode=env.learningMode==='magic';
const WORLD_WIDTH=env.world?.width||2300,WORLD_HEIGHT=env.world?.worldHeight||1100,WORLD_MIN_Y=Number.isFinite(env.world?.minY)?env.world.minY:-160;
const lifts=['roaring','dunes','sky'].includes(realmName)&&Array.isArray(env.world?.lifts)?env.world.lifts:[];
const liftUnlocked=f=>wordDone>=Math.max(0,f.unlockWords||0);
const liftShelf=id=>lifts.find(f=>f.b===id);
const normalJumpAllowed=(from,to)=>env.world?.canJump?env.world.canJump(from,to):!liftShelf(from)&&!liftShelf(to);
// Start on the open snowbank, not inside the first foreground pine.
const START_X=realmName==='frozen'?65:120;
let bridgePlaced=0,bridgeCollected=[],bridgeCrossed=false,bridgePanX=BRIDGE_DOCK,bridgeHeldWrong=null,bridgeCrumble=null,bridgeBuildAnim=null,bridgeEntrance=null,bridgeArea='bridge';
const bridgeReady=()=>bridgeMode&&(bridgePlaced<round||bridgeHeldWrong!==null);
let bridgeTutorial='',bridgeTutorialTimer=0,bridgeTutorialSeen=false,bridgeGuideUntil=0;
function bridgeProgressMessage(){return bridgeReady()?'Carry the stone to the bridge':round===TOTAL?'Cross the bridge':'Find the carved stone'}
function bridgeStartAtDock(){bridgeArea='bridge';on=0;x=tx=BRIDGE_DOCK;y=height(P[0],x);face=-1;cx=clamp(x-W/S*.42,0,Math.max(0,WORLD_WIDTH-W/S));cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))}

let magicCubeX=MAGIC_CUBE_X,magicCubeSolved=false;
const platformEnabled=id=>{if(env.world?.platformUnlocked&&!env.world.platformUnlocked(id,wordDone))return false;const high=liftShelf(id);if(high&&!liftUnlocked(high))return false;return magicMode?magicPlatformEnabled(id,round,magicCubeSolved):!bridgeMode||bridgePlatformEnabled(id,bridgePlaced)};
const deliveryReady=()=>wordReady()||bridgeReady();
const wordGate=()=>env.world?.portalSite?.(wordDone)||{id:0,x:PORTAL_X,y:PORTAL_Y};
const deliveryId=()=>bridgeMode?0:wordGate().id;
const deliveryX=()=>bridgeMode?BRIDGE_DOCK:wordGate().x;
const deliveryY=()=>bridgeMode?980:wordGate().y-75;
if(wordMode)document.body.classList.add('word-hunt');
if(bridgeMode)document.body.classList.add('block-hunt');
if(magicMode)document.body.classList.add('magic-e-hunt');
// One persistent random draw per local learner per realm. Explicit word sets
// remain deterministic for teachers, demos and links. Old saves are migrated.
function huntProfile(){if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'}
function readHuntSave(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const frozenRandom=realmName==='frozen';
const explicitWords=frozenRandom?explicitFrozenWords(options.get('words')):env.wordSet?explicitHuntWords(options.get('words'),env.wordGroups):null;
const randomHunt=(frozenRandom||!!env.wordGroups)&&!explicitWords&&options.get('ending')!=='1';
const randomScope=frozenRandom?'words-cvc-v1':'words-random-'+(env.wordRunVersion||'v2');
const randomKey='willena:'+realmName+':'+randomScope+':'+huntProfile();
const oldKey='willena:'+realmName+':words-v1:'+(frozenRandom?FROZEN_LEGACY:(env.wordSet||[])).join('-')+':'+huntProfile();
const huntSaved=readHuntSave(randomKey);
 const groupsValid=(!env.focus||!huntSaved?.words||huntSaved.words.length===env.wordGroups.length&&huntSaved.words.every((w,i)=>env.wordGroups[i].includes(w)));
 const run=randomHunt?(frozenRandom?getFrozenRun(huntSaved,readHuntSave(oldKey)):getHuntRun(groupsValid?huntSaved:null,readHuntSave(oldKey),env.wordGroups,env.wordSet)):null;
const words=wordMode?(frozenRandom?(explicitWords||run?.words||FROZEN_LEGACY.slice()):env.wordSet?(explicitWords||run?.words||env.wordSet.slice()):readWords(options.get('words'))):[];
const frozenScored=!frozenRandom||validFrozenWords(words);
let wordDone=0,wordTaken=[],returning=false,portalRoute=false,portalDeposit=false;
const huntWordAudio=w=>env.wordAudio?.[w]||wordAudio(w);
const focusHunt=!!env.focus;
const focusFor=w=>focusHunt?huntFocus(realmName,w,env.wordGroups.findIndex(g=>g.includes(w))):null;
const unitsFor=w=>env.syllables?.[w]||huntUnits(w,focusFor(w));
const allWordUnits=()=>words.flatMap(unitsFor);
const currentWord=()=>words[wordDone]||words.at(-1),currentUnits=()=>unitsFor(currentWord()),wordStart=()=>words.slice(0,wordDone).reduce((n,w)=>n+unitsFor(w).length,0),wordReady=()=>wordMode&&wordDone<words.length&&round-wordStart()>=currentUnits().length;
function syllableClip(w,i){return env.syllableAudio?.[w]?.[i]}
function playUnitClip(unit,i=round-wordStart()){if(env.syllables){playClip(syllableClip(currentWord(),i));return}const f=focusFor(currentWord());if(f&&unit===f.glyph){playClip(phonemeSounds[f.id]?.audio);return}playClip(letters[unit]?.[env.letterNames?'name':'sound'])}
function focusOrbs(w,index){
 const units=unitsFor(w),pool=env.syllableDecoys?.filter(x=>!units.includes(x)),labels=[...units,...(pool?Array.from({length:4},(_,i)=>pool[(index*5+i)%pool.length]):huntDecoys(units,focusFor(w),env.focus,index))];
 const proxy=units.map(u=>u[0]).join(''),custom=env.world?.wordOrbs;
 if(env.syllables)return env.world.syllableSites(index,labels);
 let sites=custom?custom(units,index,height,P):env.wordOrbs(realmName==='lost-isles'?units:proxy,index,height,P);
 // A future course edit must not place a necessary orb on a lift shelf before
 // its unlock. Fall back to the original ordinary-site layout in that case.
 if(lifts.length&&sites.some(o=>!platformEnabled(o.id)))sites=env.wordOrbs(proxy,index,height,P);
 return sites.slice(0,labels.length).map((orb,i)=>({...orb,letter:labels[i],slot:i}));
}
const directControls=options.get('controls')==='classic'?false:options.get('controls')==='direct'?true:env.directDefault!==false,storyPreview=options.get('story')==='1',storyEnabled=options.get('story')!=='0',endingPreview=options.get('ending')==='1';
const $=s=>document.querySelector(s),field=$('.field'),actor=$('.actor'),runner=mountRunner(actor,'');
document.body.dataset.vowel='a';
const css=document.createElement('style');css.textContent='#sky{display:none}.field.forest{position:fixed;inset:0;overflow:hidden;touch-action:none;background:#24383e;container-type:size}.forest canvas.world{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.forest .actor{position:absolute!important;width:54px!important;height:54px!important;bottom:auto!important;right:auto!important;transform:translate(-50%,-96.56%)!important;translate:none!important;transition:none!important;z-index:5;pointer-events:none}.forest .actor-cover{position:absolute;pointer-events:none;z-index:6;display:block}.forest .actor-cover[hidden]{display:none!important}.forest .actor canvas,.forest .actor img{width:100%;height:100%;object-fit:contain;transform:scaleX(var(--fox-facing,1));transform-origin:center;animation:none}.forest .choices,.forest .prize{display:none}header{position:fixed!important;z-index:10!important;pointer-events:none}header button{pointer-events:auto}#hud,#meter{display:none!important}#sound{position:fixed!important;right:10px;top:10px;display:grid!important;place-items:center;width:44px;height:44px;border:1px solid #9ac8b9;background:#24384eea;color:#e1f5ef;border-radius:50%;pointer-events:auto}#sound svg{width:25px;height:25px}';document.head.append(css);field.classList.add('forest');
const canvas=document.createElement('canvas');canvas.className='world';field.prepend(canvas);let g=canvas.getContext('2d');
const actorCover=document.createElement('canvas');actorCover.className='actor-cover';actorCover.hidden=true;field.append(actorCover);const coverG=actorCover.getContext('2d');const depthMask=document.createElement('canvas'),depthG=depthMask.getContext('2d');
const P=env.world?env.world.platforms:[{a:0,b:2300,y:1000,k:'earth'},{a:180,b:650,y:865,k:'root'},{a:690,b:1010,y:730,k:'stone'},{a:1050,b:1460,y:850,k:'root'},{a:1470,b:1790,y:700,k:'stone'},{a:900,b:1450,y:570,k:'branch'},{a:640,b:940,y:450,k:'branch'},{a:35,b:560,y:315,k:'branch'},{a:1060,b:1410,y:310,k:'stone'},{a:1480,b:1960,y:440,k:'branch'},{a:1850,b:2150,y:580,k:'stone'},{a:1390,b:1840,y:170,k:'branch'},{a:255,b:345,y:730,k:'branch'},{a:480,b:640,y:585,k:'branch'},{a:760,b:1200,y:185,k:'branch'},{a:1900,b:2010,y:300,k:'branch'},{a:2140,b:2260,y:820,k:'root'},{a:90,b:175,y:510,k:'branch'},{a:650,b:735,y:300,k:'branch'}];
const rawLinks=env.world?env.world.links:[[0,1,220,350],[0,3,1010,1180],[0,4,1800,1580],[1,2,570,740],[2,3,960,1160],[2,5,960,1100],[3,4,1400,1520],[4,5,1510,1320],[5,6,1100,890],[6,7,690,490],[6,8,890,1110],[5,8,1120,1350],[8,9,1360,1560],[9,10,1780,1900],[4,10,1740,1900],[8,11,1360,1480],[9,11,1760,1500],[0,12,130,300],[12,1,300,480],[12,13,300,520],[13,6,600,820],[7,14,490,900],[14,8,1100,1300],[14,11,1100,1500],[11,15,1720,1950],[15,10,1950,2110],[10,16,2050,2200],[16,0,2180,1850],[12,17,300,135],[17,7,135,350],[7,18,490,690],[18,14,690,900],[18,6,690,890]];
function height(p,x){if(env.world)return env.world.height(p,x);if(p.k==='earth'||p.k==='stone')return p.y;const u=Math.max(0,Math.min(1,(x-p.a)/(p.b-p.a))),dir=P.indexOf(p)%2?1:-1;return p.y+Math.min(1,(p.b-p.a)/220)*(dir*34*(u-.5)-22*Math.sin(Math.PI*u)+7*Math.sin(2*Math.PI*u))}
const links=rawLinks.filter(([a,b,ax,bx])=>Math.abs(ax-bx)>=100||lifts.some(f=>f.a===a&&f.b===b&&f.ax===ax&&f.bx===bx||f.b===a&&f.a===b&&f.bx===ax&&f.ax===bx));const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let W=1,H=1,S=1,cx=0,cy=0,x=START_X,y=1000,on=0,tx=x,face=1,active=false,jump=null,pending=null,last=0,targets=[];
let stage=0,round=0,orbs=[],orbHits=[],collect=null,finished=false,wave=null,previous=0,lastWrongTap=null;
// Ferries and high lifts are explicit two-way graph links, never airborne
// jumps. Only their authored worlds supply these transport hooks. At either
// landing a ride is always available once the gate has unlocked.
const ferries=realmName==='lost-isles'&&Array.isArray(env.world?.ferries)?env.world.ferries:[];
let ferryRide=null;
const ferryEdge=(from,to)=>{const f=ferries.find(f=>f.a===from&&f.b===to||f.b===from&&f.a===to);if(!f)return null;const outward=from===f.a,departure=outward?f.ax:f.bx,arrival=outward?f.bx:f.ax;return {ferry:f.id,to,from:departure,x:arrival,y:height(P[to],arrival),direction:outward?1:-1}};
const liftEdge=(from,to)=>{const f=lifts.find(f=>(f.a===from&&f.b===to||f.b===from&&f.a===to)&&liftUnlocked(f));if(!f)return null;const up=from===f.a,departure=up?f.ax:f.bx,arrival=up?f.bx:f.ax;return {lift:f.id,kind:f.kind,to,from:departure,x:arrival,y:height(P[to],arrival),direction:up?1:-1}};
const transportEdge=(from,to)=>ferryEdge(from,to)||liftEdge(from,to);
const transportLinks=()=>lifts.length?links.filter(([a,b])=>platformEnabled(a)&&platformEnabled(b)):links;
const dockEdges=()=>[...ferries,...lifts.filter(liftUnlocked)].flatMap(f=>on===f.a?[transportEdge(on,f.b)]:on===f.b?[transportEdge(on,f.a)]:[]).filter(Boolean);
function beginTransport(edge){
 pending=null;collect=null;lastBranchTap=null;jump=null;tx=x;
 if(Math.abs(x-edge.from)>2){pending=edge;tx=edge.from;return}
 const isLift=edge.lift!==undefined;face=isLift?(Math.sign(edge.x-edge.from)||face):edge.direction;const destY=height(P[edge.to],edge.x),deckY=height(P[on],edge.from);
 const duration=isLift?clamp(Math.hypot(edge.x-edge.from,destY-deckY)/220,3.4,5.2):clamp(Math.abs(edge.x-edge.from)/425,3.2,4.8);
 ferryRide={...edge,ax:edge.from,ay:deckY,by:destY,travelX:edge.from,travelY:deckY,travelFace:face,u:0,d:reduceStory?1.45:duration};
 x=tx=edge.from;y=deckY;soundscape.play(isLift?'tap':'splash');status(isLift?(edge.kind==='kite'?'Riding the kite':edge.kind==='fireflies'?'Riding the fireflies':'Riding the stone lift'):'Sailing between islands');
}
function moveTransport(dt){
 const f=ferryRide;if(!f)return false;
 f.u=Math.min(1,f.u+dt/f.d);const smooth=f.u*f.u*(3-2*f.u);
 // A smooth departure and arrival, but a mostly linear crossing, to keep
 // the camera tracking and the fox's feet fixed to the deck throughout.
 const u=.32*smooth+.68*f.u;x=tx=f.ax+(f.x-f.ax)*u;y=f.ay+(f.by-f.ay)*u;f.travelX=x;f.travelY=y;face=f.travelFace;
 if(f.u>=1){on=f.to;x=tx=f.x;y=height(P[on],x);ferryRide=null;soundscape.play('land');if(!finished)status(portalRoute?'Returning to the portal':wordReady()?'Return to the portal':'Find the sound')}
 return true
}
function drawTransportDockGuide(){
 if(!ferries.length&&!lifts.length||!active||jump||ferryRide||portalRoute||portalDeposit||pending||collect||storyActive)return;
 for(const edge of dockEdges()){
  const skyHere=realmName==='sky'&&env.world.platforms[on].zone,skyGoal=realmName==='sky'&&env.world.platforms[wordGate().id].zone;
  const requiredSkyLift=realmName==='sky'&&!finished&&skyHere!==skyGoal&&edge.direction===Math.sign(skyGoal-skyHere);
  if(realmName==='sky'&&!finished&&!requiredSkyLift)continue;
  if(Math.abs(edge.from-x)>360&&!requiredSkyLift)continue;
  const isLift=edge.lift!==undefined,wx=edge.from,wy=height(P[on],wx)-83,rawX=(wx-cx)*S,rawY=(wy-cy)*S,sx=clamp(rawX,29,W-29),sy=clamp(rawY,116,H-32),offset=rawX!==sx;
  g.save();g.translate(sx,sy);g.shadowBlur=8;g.shadowColor='#9be1d6';g.fillStyle='#203f58ed';g.strokeStyle='#b5f2df';g.lineWidth=1.6;g.beginPath();g.arc(0,0,22,0,Math.PI*2);g.fill();g.stroke();g.shadowBlur=0;
  if(isLift){g.fillStyle='#eedda6';g.beginPath();if(edge.kind==='kite'){g.moveTo(-3,-14);g.lineTo(12,-3);g.lineTo(-3,9);g.lineTo(-13,-3);g.closePath();g.fill();g.strokeStyle='#f1fff0';g.lineWidth=1.8;g.beginPath();g.moveTo(-3,9);g.quadraticCurveTo(3,14,-4,17);g.stroke()}else{g.moveTo(-12,5);g.lineTo(-9,-7);g.lineTo(8,-7);g.lineTo(13,5);g.lineTo(7,10);g.lineTo(-8,10);g.closePath();g.fill();g.strokeStyle='#f1fff0';g.lineWidth=2;g.beginPath();g.moveTo(0,2);g.lineTo(0,-11*edge.direction);g.moveTo(-5,-6*edge.direction);g.lineTo(0,-11*edge.direction);g.lineTo(5,-6*edge.direction);g.stroke()}}
  else{g.fillStyle='#f4df9c';g.beginPath();g.moveTo(-7,4);g.lineTo(-1,-12);g.lineTo(10,4);g.closePath();g.fill();g.strokeStyle='#e9fff1';g.lineWidth=1.8;g.beginPath();g.moveTo(-1,-12);g.lineTo(-1,7);g.moveTo(-12,7);g.quadraticCurveTo(-3,17,11,7);g.stroke()}
  if(edge.kind==='fireflies'){g.save();g.fillStyle='#ffe3a0';for(let j=0;j<7;j++){let a=j*Math.PI*2/7;g.beginPath();g.arc(Math.cos(a)*11,Math.sin(a)*3+8,1.9,0,Math.PI*2);g.fill()}g.restore()}
  if(offset){const dir=rawX>sx?1:-1;g.strokeStyle='#fff4ce';g.lineWidth=2;g.beginPath();g.moveTo(dir*12,-4);g.lineTo(dir*17,0);g.lineTo(dir*12,4);g.stroke()}
  g.restore();targets.push({...edge,sx,sy,...(isLift?{liftDock:true}:{ferryDock:true})});
 }
}
let wordHintUntil=0,wordHintNext=0;
// The later word-hunt worlds assume the child already knows the controls.
const WORD_GUIDE_DELAY=8000,EXPANSION_HINT_DELAY=10000,EXPANSION_HINT_DURATION=4000;let wordGuideAfter=Infinity;
// Expansion hunters know the controls. A single location hint is available for
// each uncollected sound after ten seconds, not a recurring tutorial.
const resetWordGuide=()=>{wordGuideAfter=performance.now()+(focusHunt?EXPANSION_HINT_DELAY:WORD_GUIDE_DELAY);if(focusHunt)wordHintUntil=0};
// The level's learning sequence is separate from the growth renderer.
const soundscape=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});const startRealmAudio=stage=>soundscape.startForest(stage,env.musicTheme||(bridgeMode||magicMode?'river':realmName));
let soundStarted=false,nextStepSound=0,speechTimer=0,wrongHearTimer=0,nextMissionTimer=0,missionOpenTimer=0;
const requestedSequence=(options.get('letters')||document.body.dataset.letters||'').toLowerCase();
const sequenceUsable=/^[a-z]{1,26}$/.test(requestedSequence)&&[...requestedSequence].every(letter=>!env.world||env.world.locations[letter]);
const sounds=[...(magicMode?MAGIC_PAIRS.map(q=>q.long):bridgeMode?bridgeRounds.map(q=>q.team):wordMode?allWordUnits():sequenceUsable?requestedSequence:env.sequence)],pool=[...sounds],audio=new Audio();let TOTAL=sounds.length;
let sequenceKey=bridgeMode||focusHunt?sounds.join('|'):sounds.join('');
// Growth stage stays on the shared 0..13 scale whatever the sequence length,
// so scenery, music and mission art need no per-sequence variants. A wrong
// answer steps the stage back (the thaw reverses); a correct one restores it.
const growthStageForRound=r=>r>=TOTAL?13:Math.floor(r*13/TOTAL);let wrongStageStep=Math.ceil(13/TOTAL);
const growthNames=env.world?env.world.growth:['Sleeping Forest','Moss awakens','Grass returns','Ferns unfurl','First green leaves','Young shoots','Vines climb','Hanging gardens','Flower buds','Blossoms open','Canopies flourish','Rosy leaves','Golden branches','Forest awakened!'];
// Standalone adventure saves are scoped to the active Phonics profile, not
// school accounts or the course mastery records. Never reset course progress.
const saveScope=randomHunt?randomScope:magicMode?'magic-v2':bridgeMode?'blocks-v2':wordMode?'words-v1:'+words.join('-'):sounds.join('')===env.sequence?'13':sounds.join('');
function forestSaveKey(){if(globalThis.__phonicsAccount?.id)return 'willena:'+realmName+':'+saveScope+':'+globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return 'willena:'+realmName+':'+saveScope+':'+p.active}catch{}return 'willena:'+realmName+':'+saveScope+':guest'}
const bridgeTest=bridgeMode&&options.get('qa')==='1'&&['delivery','crossing','tutorial','reject'].includes(options.get('bridgeTest'))?options.get('bridgeTest'):'';
const earnedExplore=options.get('explore')==='1'&&['forest','river','bridge','frozen','tombs','alien','roaring','dunes','lost-isles','sky'].includes(realmName)&&(globalThis.__phonicsAccount?.preview===true||readPractice(huntProfile()).worlds.includes(realmName));
// Preserve legacy five-word and explicit teacher practice saves; label them before play.
// The next Replay selects the current ten-word scored course.
if(!earnedExplore&&!endingPreview&&!frozenScored)markRewardPractice(realmName,1);
const storageKey=forestSaveKey()+(earnedExplore?':earned-explore':'')+(endingPreview?':ending-preview':magicMode&&options.get('qa')==='1'?':qa':bridgeMode&&options.get('qa')==='1'?':qa'+(bridgeTest?':'+bridgeTest:''):options.get('traceqa')==='1'&&(realmName==='forest'||realmName==='river')?':trace-qa':directControls&&realmName==='forest'?':direct-preview':'');
function saveForest(){if(earnedExplore)return;try{localStorage.setItem(storageKey,JSON.stringify({round,stage,sequence:sequenceKey,...(wordMode?{wordDone,...(env.wordSet?{wordTaken:wordTaken.slice()}:{}),...(randomHunt?{words:words.slice()}: {}),...(realmName==='sky'?{skyPos:{on,x}}:{})}: {}),...(magicMode?{finished,cubeX:magicCubeX,cubeSolved:magicCubeSolved,pos:{on,x}}:{}),...(bridgeMode?{placed:bridgePlaced,collected:bridgeCollected,crossed:bridgeCrossed,area:bridgeArea,heldWrong:bridgeHeldWrong,pos:{on,x}}:{})}))}catch{}recordRealmPractice()}
function recordRealmPractice(){if(earnedExplore||endingPreview||options.get('qa')==='1'||options.get('traceqa')==='1'||magicMode)return;
 const realm=realmName;if(wordMode){const canonical=frozenRandom?randomHunt&&(frozenScored||(!globalThis.__phonicsAccount?.reward_eligible&&legacyFrozenWords(words))):env.wordSet?randomHunt&&words.length===env.wordGroups.length:words.join('-')==='cat-bed-pig-dog-sun';const done=canonical&&wordDone===words.length;recordPractice({realm,words:words.slice(0,wordDone),done,stages:done?[1]:[],progress:wordDone,total:words.length});}
 else if(bridgeMode){const done=bridgeCrossed&&bridgePlaced===TOTAL;recordPractice({realm,words:bridgeRounds.slice(0,bridgePlaced).map(q=>q.word),done,stages:done?[1]:[],progress:bridgePlaced,total:TOTAL});}
 else{const done=finished&&sounds.join('')===env.sequence;recordPractice({realm,letters:sounds.slice(0,round),done,stages:done?[1]:[],progress:round,total:TOTAL});}
}

function restoreForest(){try{let s=JSON.parse(localStorage.getItem(storageKey));if(magicMode){if(s?.sequence===sequenceKey&&Number.isInteger(s.round)&&s.round>=0&&s.round<=TOTAL){round=s.round;stage=growthStageForRound(round);magicCubeSolved=round===TOTAL&&s.cubeSolved===true;magicCubeX=round===TOTAL&&Number.isFinite(s.cubeX)?clamp(s.cubeX,MAGIC_CUBE_X,MAGIC_SOCKETS[1].x):MAGIC_CUBE_X;finished=s.finished===true&&round===TOTAL&&magicCubeSolved;if(Number.isInteger(s.pos?.on)&&P[s.pos.on]&&platformEnabled(s.pos.on)&&Number.isFinite(s.pos.x)){on=s.pos.on;x=tx=clamp(s.pos.x,P[on].a+18,P[on].b-18);y=height(P[on],x);cx=Math.max(0,x-200);cy=Math.max(WORLD_MIN_Y,y-425)}}return}if(bridgeMode){if(s?.sequence===legacyBridgeSequence&&Number.isInteger(s.round)&&Number.isInteger(s.placed)&&Array.isArray(s.collected)){const shortenedRound=Math.min(s.round,TOTAL),shortenedPlaced=Math.min(s.placed,TOTAL);s={...s,sequence:sequenceKey,round:shortenedRound,placed:shortenedPlaced,collected:s.collected.slice(0,shortenedRound),heldWrong:s.round<TOTAL?s.heldWrong:null}}if(s?.sequence===sequenceKey&&validBridgeState(s.round,s.placed,s.collected)){round=s.round;bridgePlaced=s.placed;bridgeCollected=s.collected.slice();if(round===bridgePlaced&&round<TOTAL&&s.heldWrong?.letter!==bridgeRounds[round].team&&bridgeRounds.some(q=>q.team===s.heldWrong?.letter)&&typeof s.heldWrong?.brick==='string')bridgeHeldWrong={letter:s.heldWrong.letter,brick:s.heldWrong.brick};bridgeCrossed=s.crossed===true&&bridgePlaced===TOTAL;finished=bridgeCrossed;stage=growthStageForRound(bridgePlaced);if(Number.isInteger(s.pos?.on)&&P[s.pos.on]&&platformEnabled(s.pos.on)&&Number.isFinite(s.pos.x)){on=s.pos.on;x=tx=clamp(s.pos.x,P[on].a+18,P[on].b-18);y=height(P[on],x);cx=Math.max(0,x-200);cy=Math.max(WORLD_MIN_Y,y-425)}bridgeArea=bridgeCrossed&&(s.area==='oasis'||(s.area!=='bridge'&&x>BRIDGE_GOAL))?'oasis':'bridge'}return}if(s?.sequence===sequenceKey&&Number.isInteger(s.round)&&s.round>=0&&s.round<=TOTAL&&Number.isInteger(s.stage)){round=s.round;stage=clamp(s.stage,0,13);if(wordMode){wordDone=clamp(Number.isInteger(s.wordDone)?s.wordDone:0,0,words.length);if(round<wordStart()||round>wordStart()+(words[wordDone]?unitsFor(words[wordDone]).length:0)){round=wordStart()}returning=wordReady();finished=wordDone===words.length;if(realmName==='sky'&&Number.isInteger(s.skyPos?.on)&&P[s.skyPos.on]&&platformEnabled(s.skyPos.on)&&Number.isFinite(s.skyPos.x)){on=s.skyPos.on;x=tx=clamp(s.skyPos.x,P[on].a+18,P[on].b-18);y=height(P[on],x);cx=Math.max(0,x-200);cy=Math.max(WORLD_MIN_Y,y-425)}}else finished=round===TOTAL;if(finished)stage=13}}catch{}}
if(bridgeMode){bridgeStartAtDock();try{bridgeTutorialSeen=localStorage.getItem(storageKey+':tutorial')==='1'}catch{}}
// Preserve existing fixed-run progress on first launch after the upgrade.
// A single JSON record contains both the selected words and all progress.
if(randomHunt&&run?.progress&&!readHuntSave(randomKey)?.words){try{localStorage.setItem(storageKey,JSON.stringify({...run.progress,words:words.slice()}))}catch{}}
// Changing from letter-by-letter preview to a focus-unit run starts with a fresh tracker.
if(env.focus&&randomHunt&&!readHuntSave(randomKey)?.words&&(readHuntSave('willena:'+realmName+':words-random-v1:'+huntProfile())?.words||(realmName==='sky'&&readHuntSave('willena:sky:words-random-v2:'+huntProfile())?.words)))resetStageRewards(realmName,1);
restoreForest();
if(env.wordSet&&!finished){const old=readHuntSave(storageKey);wordTaken=focusHunt?validatedUnitTaken(currentUnits(),Math.max(0,round-wordStart()),old?.wordTaken):validatedTaken(currentWord(),Math.max(0,round-wordStart()),old?.wordTaken)}
if(randomHunt&&!readHuntSave(storageKey)?.words)saveForest();
// Isolated deterministic QA scenarios never affect ordinary guest progress.
if(bridgeTest==='reject'&&round===0&&!bridgeHeldWrong){bridgeHeldWrong={letter:'ee',brick:'decoy-0-4'};bridgeStartAtDock()}else if(bridgeTest&&bridgeTest!=='tutorial'&&bridgeTest!=='reject'&&round===0){round=bridgeTest==='crossing'?TOTAL:1;bridgePlaced=bridgeTest==='crossing'?TOTAL:0;bridgeCollected=[];for(const q of bridgeRounds.slice(0,round)){const b=bridgeStones.find(b=>b.letter===q.team&&!bridgeCollected.includes(b.brick));bridgeCollected.push(b.brick)}stage=growthStageForRound(bridgePlaced);x=tx=BRIDGE_DOCK;on=0;y=height(P[0],x);cx=Math.max(0,x-200);cy=400;}
// The whole circular listening button is also the unobtrusive growth meter.
const panel=document.createElement('div');panel.id='forest-crystal-hud';panel.style.cssText='position:fixed;z-index:20;top:7px;left:50%;transform:translateX(-50%);display:none;align-items:center;justify-content:center;pointer-events:auto';
const crystalColors=['#73b9f5','#61cdf1','#78d8de','#7bded3','#88d6ac','#98d78f','#b8d787','#d7dca0','#edc791','#f5b9cc','#ef8eb4','#e78093','#ec6b78'];
const gemCount=wordMode?words.length:TOTAL;const gems=Array.from({length:gemCount},(_,i)=>{const color=crystalColors[Math.round(i*12/Math.max(1,gemCount-1))%crystalColors.length],a=(i/gemCount*2*Math.PI)-Math.PI/2,xx=50+39*Math.cos(a),yy=50+39*Math.sin(a);return '<g class="forest-crystal" data-index="'+i+'" style="--gem:'+color+'" transform="translate('+xx.toFixed(2)+' '+yy.toFixed(2)+') rotate('+(i*360/gemCount)+')"><path class="gem-body" d="M0 -6.2L4 -2.7L3.9 2.9L0 6.1L-3.9 2.9L-4 -2.7Z"/><path class="gem-facet" d="M0 -6.2L1 0L-3.9 2.9L0 6.1L3.9 2.9L1 0L4 -2.7Z"/></g>'}).join('');
panel.innerHTML='<button type="button" id="forest-listen" aria-label="Listen again"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#263d4fe6" stroke="#93c6b4" stroke-width="1"/><circle cx="50" cy="50" r="30" fill="#253b4a" stroke="#629d9a" stroke-width=".9"/>'+gems+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#a8e4dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1z"/><path d="M6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg></button><span class="forest-sr" aria-live="polite"></span>';document.body.append(panel);
const hudStyle=document.createElement('style');hudStyle.textContent=`#forest-listen{display:block;width:96px;height:96px;border:0;border-radius:50%;background:none;padding:0;touch-action:manipulation;cursor:pointer;box-shadow:none}#forest-listen svg{display:block;width:100%;height:100%;overflow:visible}#forest-listen:focus-visible{outline:2px solid #b6f1de;outline-offset:2px}#forest-listen:disabled{opacity:1;cursor:default}.forest-crystal .gem-body{fill:#435b6e;stroke:#83b3b3;stroke-width:.7;opacity:.66;transition:fill .45s,opacity .45s}.forest-crystal .gem-facet{fill:#bcdde0;opacity:.08;transition:opacity .45s}.forest-crystal.is-lit .gem-body{fill:var(--gem);stroke:var(--gem);opacity:1;filter:drop-shadow(0 0 3px var(--gem))}.forest-crystal.is-lit .gem-facet{fill:#fff;opacity:.32}.forest-crystal.is-lit.new-gem .gem-body{animation:gemGlow .65s ease-out}@keyframes gemGlow{0%{opacity:.18}55%{opacity:1;filter:drop-shadow(0 0 6px var(--gem))}100%{opacity:1}}.forest-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}@media(max-height:440px){#forest-listen{width:84px;height:84px}}@media(prefers-reduced-motion:reduce){.forest-crystal *{animation:none!important;transition:none!important}}`;document.head.append(hudStyle);
if(wordMode){const wordStyle=document.createElement('style');wordStyle.textContent=`#word-hud{display:flex;align-items:center;gap:7px;pointer-events:auto}#word-hud[hidden],#word-hud .portal-home[hidden]{display:none!important}
#forest-crystal-hud{gap:7px;top:max(7px,env(safe-area-inset-top))!important;padding:3px 7px 3px 2px;background:#182e49b5;border:1px solid #bce2fd65;border-radius:50px;box-shadow:0 3px 15px #122a444a}
#forest-listen{width:66px!important;height:66px!important;flex:0 0 auto}
.word-slots{display:flex;gap:4px}.word-slots button{display:grid;place-items:center;width:38px;height:40px;border-radius:12px;background:#213a58cc;border:1px solid #9dd0ef55;color:#d7eafa88;font:600 26px Poppins,sans-serif;padding:0;min-width:0;box-shadow:none}
.word-slots .needed{border:2px solid #9be9f1;color:#e7faff;box-shadow:0 0 12px #69e9f15a}.word-slots .collected{background:#82c9bd;color:#133b49;box-shadow:0 0 9px #b5ffdb66;border-color:#d9ffef}
.portal-home{border:1px solid #d5f8ff;background:#1e6476;color:#e6fff6;border-radius:18px;display:flex;align-items:center;gap:3px;min-height:42px;font:600 12px Poppins,sans-serif;padding:4px 8px;box-shadow:0 0 16px #a0fbdf77}.portal-home svg{width:24px;height:24px}.portal-home.ready{animation:portal-glow 1.7s ease-in-out infinite alternate}@keyframes portal-glow{to{box-shadow:0 0 22px #9bffe7c9}}
body.word-hunt .mission-scene button.mission-letter{width:65%;font-size:clamp(34px,12vw,56px);text-shadow:0 0 14px #9bfff7}
@media(max-width:540px) and (orientation:portrait){#forest-crystal-hud{top:65px!important}#forest-listen{width:58px!important;height:58px!important}.word-slots button{width:34px;height:38px;font-size:24px}.portal-home{padding:3px 6px}.portal-home span{display:none}.portal-home svg{width:27px;height:27px}}
@media(prefers-reduced-motion:reduce){.portal-home.ready{animation:none}}

.word-slots .uncollected{opacity:.7;cursor:default}.word-slots .needed svg{width:18px;height:18px;opacity:.85}.word-hunt .mission-scene button.mission-letter svg{width:56%;height:56%;filter:drop-shadow(0 0 10px #9bfff744)}
`;document.head.append(wordStyle)}
const listenBtn=panel.querySelector('#forest-listen'),crystals=[...panel.querySelectorAll('.forest-crystal')],srStatus=panel.querySelector('.forest-sr');
// Duck music while the actual phoneme is playing. Keep educational audio
// available even when the optional background music/effects are muted.
function releaseSpeech(){clearTimeout(speechTimer);soundscape.setSpeechActive(false)}
audio.onplaying=()=>soundscape.setSpeechActive(true);
audio.onended=audio.onerror=releaseSpeech;
audio.onpause=()=>{if(audio.paused)releaseSpeech()};
function playClip(src){if(!src)return;clearTimeout(wrongHearTimer);audio.pause();soundscape.unlock();soundscape.setSpeechActive(true);clearTimeout(speechTimer);speechTimer=setTimeout(releaseSpeech,10000);audio.src=src;audio.play().catch(releaseSpeech)}
function hearSound(){if(magicMode){hearMagicWord();return}if(bridgeMode){if(!finished&&round<TOTAL)playClip(phonemeSounds[bridgeRounds[round].sound].audio);return}if(!finished&&!wordReady()){if(focusHunt)playUnitClip(sounds[round%sounds.length]);else playClip(letters[sounds[round%sounds.length]][env.letterNames?'name':'sound'])}}
function hear(){if(magicMode){hearMagicWord();return}if(bridgeMode){if(finished)return;if(bridgeReady())playClip(BRIDGE_DELIVERY);else if(round===TOTAL)playClip(BRIDGE_READY);else playClip(wordAudio(bridgeRounds[round].word));return}if(wordMode){if(!finished)playClip(huntWordAudio(currentWord()));return}
 if(finished)return;clearTimeout(wrongHearTimer);wrongHearTimer=0;audio.pause();soundscape.unlock();soundscape.setSpeechActive(true);
 clearTimeout(speechTimer);speechTimer=setTimeout(releaseSpeech,10000);
 audio.src=letters[sounds[round%sounds.length]].sound;
 audio.play().catch(releaseSpeech)
}
listenBtn.onclick=hear;
let bridgeButton=null,wordReturnButton=null;
if(bridgeMode){bridgeButton=document.createElement('button');bridgeButton.id='bridge-deliver';bridgeButton.className='carry-return';bridgeButton.type='button';bridgeButton.hidden=true;bridgeButton.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10h26v6H3ZM5 16v9m22-9v9M8 25v-3a8 8 0 0 1 16 0v3"/></svg><span>Return to bridge</span>';document.body.append(bridgeButton);bridgeButton.onclick=()=>{if(!active||!bridgeReady()||jump||portalDeposit||bridgeTutorial)return;if(on===0&&Math.abs(x-BRIDGE_DOCK)<45)depositBridge();else if(bridgePlaced<2){playClip(BRIDGE_DELIVERY);goPortal()}else{playClip(BRIDGE_DELIVERY);status(bridgeProgressMessage());bridgeGuideUntil=performance.now()+12000}};const style=document.createElement('style');style.textContent='.block-hunt .mission-scene button.mission-letter{width:72%;font-size:clamp(34px,12vw,57px);text-shadow:0 0 14px #a9edce}.block-hunt .mission-letter .team{color:#ffe4a7}.block-hunt .forest-crystal .gem-body{stroke-width:.6}';document.head.append(style)}
if(focusHunt){const focusStyle=document.createElement('style');focusStyle.textContent='.word-slots .focused-unit{min-width:42px;font-size:18px}.word-slots .focused-unit.uncollected,.word-slots .focused-unit.needed{min-width:42px}.mission-focus-word{display:inline-block;white-space:nowrap;line-height:1.1}.mission-focus-unit{color:#ffe5a2;text-shadow:0 0 14px #ffd491}.word-hunt .mission-letter .mission-focus-unit{display:inline} @media(max-width:340px){.word-slots .focused-unit{min-width:37px;font-size:16px}.word-slots button{width:30px!important}.word-slots .focused-unit.uncollected,.word-slots .focused-unit.needed{min-width:37px}}';document.head.append(focusStyle)}
if(realmName==='sky'){const skyCss=document.createElement('style');skyCss.textContent='body[data-realm=sky] .mission-scene button.mission-letter{width:94%;font-size:clamp(24px,6.8vw,34px);white-space:normal;line-height:1.2;height:45%;text-wrap:balance}body[data-realm=sky] .word-slots .focused-unit{font-size:clamp(14px,3.4vw,18px);width:auto;max-width:58px;min-width:40px}body[data-realm=sky] #word-return{max-width:180px}';document.head.append(skyCss)}
const wordHud=document.createElement('div');wordHud.id='word-hud';wordHud.hidden=true;
if(wordMode){wordHud.innerHTML='<div class="word-slots" aria-label="Letters to collect"></div>';panel.append(wordHud);wordReturnButton=document.createElement('button');wordReturnButton.type='button';wordReturnButton.id='word-return';wordReturnButton.className='carry-return';wordReturnButton.hidden=true;wordReturnButton.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 28V13L16 3L26 13V28Z"/><path d="M12 28V16Q16 10 20 16V28"/></svg><span>Return to portal</span>';document.body.append(wordReturnButton);wordReturnButton.onclick=()=>goPortal();}
function drawWordHud(){
 if(!wordMode)return;
 wordHud.hidden=finished;const slots=wordHud.querySelector('.word-slots'),collected=round-wordStart();
 slots.replaceChildren(...currentUnits().map((c,i)=>{const b=document.createElement('button');b.type='button';const found=i<collected,next=i===collected;b.className=found?'collected':next?'needed':'uncollected';if(focusHunt&&c.length>1)b.classList.add('focused-unit');
   if(found){b.textContent=c;b.setAttribute('aria-label',c+' collected');b.onclick=()=>focusHunt?playUnitClip(c,i):playClip(letters[c][env.letterNames?'name':'sound'])}
   else if(next){b.innerHTML=icon('sound');b.setAttribute('aria-label',focusHunt&&c.length>1?'Listen to the next sound':env.letterNames?'Listen to the next letter':'Listen to the next sound');b.onclick=()=>{hearSound();if(!focusHunt){wordHintUntil=performance.now()+4500;wordHintNext=wordHintUntil+16000}}}
   else{b.textContent='';b.disabled=true;b.setAttribute('aria-label','Uncollected letter '+(i+1))};return b}));
 syncReturnButton();
}

const fontReady=document.fonts.load('600 30px Poppins','abcdefghijklmnopqrstuvwxyz').catch(()=>[]);
const mission=document.createElement('div');mission.style.cssText='position:fixed;inset:0;z-index:100;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,#192b4066,#142338dd);touch-action:none';mission.innerHTML="<div class=\"mission-scene\" role=\"dialog\" aria-modal=\"true\" aria-label=\"New sound mission\"><svg class=\"mission-art\" viewBox=\"0 0 360 360\" aria-hidden=\"true\"><defs><radialGradient id=\"missionMist\"><stop stop-color=\"#426e70\" stop-opacity=\".55\"/><stop offset=\"1\" stop-color=\"#192b40\" stop-opacity=\"0\"/></radialGradient><radialGradient id=\"missionOrb\"><stop stop-color=\"#8adbd0\" stop-opacity=\".48\"/><stop offset=\".65\" stop-color=\"#459fa7\" stop-opacity=\".24\"/><stop offset=\"1\" stop-color=\"#75cfc5\" stop-opacity=\".06\"/></radialGradient></defs><rect width=\"360\" height=\"360\" fill=\"url(#missionMist)\"/><g class=\"mission-motes\" fill=\"#a6e6cb\"><circle cx=\"20\" cy=\"20\" r=\"1.8\" opacity=\"0.18\"/><circle cx=\"91\" cy=\"67\" r=\"0.8\" opacity=\"0.31\"/><circle cx=\"162\" cy=\"114\" r=\"0.8\" opacity=\"0.44\"/><circle cx=\"233\" cy=\"161\" r=\"1.8\" opacity=\"0.5700000000000001\"/><circle cx=\"304\" cy=\"208\" r=\"0.8\" opacity=\"0.18\"/><circle cx=\"55\" cy=\"255\" r=\"0.8\" opacity=\"0.31\"/><circle cx=\"126\" cy=\"302\" r=\"1.8\" opacity=\"0.44\"/><circle cx=\"197\" cy=\"29\" r=\"0.8\" opacity=\"0.5700000000000001\"/><circle cx=\"268\" cy=\"76\" r=\"0.8\" opacity=\"0.18\"/><circle cx=\"339\" cy=\"123\" r=\"1.8\" opacity=\"0.31\"/><circle cx=\"90\" cy=\"170\" r=\"0.8\" opacity=\"0.44\"/><circle cx=\"161\" cy=\"217\" r=\"0.8\" opacity=\"0.5700000000000001\"/><circle cx=\"232\" cy=\"264\" r=\"1.8\" opacity=\"0.18\"/><circle cx=\"303\" cy=\"311\" r=\"0.8\" opacity=\"0.31\"/><circle cx=\"54\" cy=\"38\" r=\"0.8\" opacity=\"0.44\"/><circle cx=\"125\" cy=\"85\" r=\"1.8\" opacity=\"0.5700000000000001\"/><circle cx=\"196\" cy=\"132\" r=\"0.8\" opacity=\"0.18\"/><circle cx=\"267\" cy=\"179\" r=\"0.8\" opacity=\"0.31\"/><circle cx=\"338\" cy=\"226\" r=\"1.8\" opacity=\"0.44\"/><circle cx=\"89\" cy=\"273\" r=\"0.8\" opacity=\"0.5700000000000001\"/><circle cx=\"160\" cy=\"320\" r=\"0.8\" opacity=\"0.18\"/><circle cx=\"231\" cy=\"47\" r=\"1.8\" opacity=\"0.31\"/><circle cx=\"302\" cy=\"94\" r=\"0.8\" opacity=\"0.44\"/><circle cx=\"53\" cy=\"141\" r=\"0.8\" opacity=\"0.5700000000000001\"/><circle cx=\"124\" cy=\"188\" r=\"1.8\" opacity=\"0.18\"/><circle cx=\"195\" cy=\"235\" r=\"0.8\" opacity=\"0.31\"/><circle cx=\"266\" cy=\"282\" r=\"0.8\" opacity=\"0.44\"/><circle cx=\"337\" cy=\"329\" r=\"1.8\" opacity=\"0.5700000000000001\"/></g><g class=\"mission-runes\"><circle cx=\"180\" cy=\"151\" r=\"86\" fill=\"none\" stroke=\"#9ddacb\" stroke-opacity=\".23\" stroke-dasharray=\"1 9\" stroke-width=\"2\"/><circle cx=\"180\" cy=\"151\" r=\"74\" fill=\"none\" stroke=\"#9ddacb\" stroke-opacity=\".19\"/><path d=\"M180 79l4 7-4 7-4-7ZM180 209l4 7-4 7-4-7ZM108 151l7-4 7 4-7 4ZM238 151l7-4 7 4-7 4Z\" fill=\"#b0e8d4\" opacity=\".8\"/></g><circle cx=\"180\" cy=\"151\" r=\"62\" fill=\"url(#missionOrb)\" stroke=\"#a0dfd4\" stroke-opacity=\".5\"/></svg><div class=\"mission-number\"></div><button type=\"button\" class=\"mission-letter\"></button><div class=\"mission-instruction\">Tap the letter</div><div class=\"mission-growth-caption\"></div></div>";document.body.append(mission);const magicStyle=document.createElement('style');magicStyle.textContent=".mission-scene{position:relative;width:min(360px,94vw,90dvh);aspect-ratio:1;color:#d9e9df;text-align:center;font-family:Poppins,sans-serif}.mission-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.mission-number,.mission-letter,.mission-instruction,.mission-scene button{position:absolute;left:50%;transform:translate(-50%,-50%);white-space:nowrap}.mission-number{top:12%;font-size:clamp(10px,2.8vw,12px);letter-spacing:4px;color:#a3c7bf}.mission-letter{top:42%;font:600 clamp(55px,19vw,91px) Poppins,sans-serif;color:#dcf5e9;text-shadow:0 0 18px #9de5d655;animation:missionReveal .65s ease-out both}.mission-instruction{top:70%;font-size:clamp(15px,4vw,20px)}.mission-scene button.mission-letter{top:42%;width:36%;height:36%;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:transparent;color:#dcf5e9;font:600 clamp(48px,min(19vw,24dvh),91px) Poppins,sans-serif;text-shadow:0 0 18px #9de5d655;cursor:pointer;touch-action:manipulation;animation:missionReveal .65s ease-out both}.mission-scene button.mission-letter:focus-visible{outline:2px solid #adecdf;outline-offset:5px}.mission-instruction{pointer-events:none;color:#d8f5dc}.mission-growth-caption{position:absolute;left:50%;top:84%;transform:translate(-50%,-50%);font:600 clamp(11px,3vw,14px) Poppins,sans-serif;color:#c7e3ba;white-space:nowrap}.forest-growth-fresh{transform-box:fill-box;transform-origin:center bottom;animation:missionGrow 1.05s cubic-bezier(.2,.83,.4,1) both}@keyframes missionGrow{from{transform:scale(.08);opacity:.08}to{transform:scale(1);opacity:1}}.mission-opening .mission-scene{transform:scale(1.14);opacity:0;transition:transform .22s ease-out,opacity .22s ease-in}.mission-opening{opacity:0;transition:opacity .22s ease-in}.mission-runes{transform-origin:180px 151px;animation:missionRotate 48s linear infinite}.mission-motes{animation:missionDrift 4s ease-in-out infinite alternate}@keyframes missionRotate{to{transform:rotate(360deg)}}@keyframes missionDrift{from{opacity:.45;transform:translateY(5px)}to{opacity:1;transform:translateY(-7px)}}@keyframes missionReveal{from{opacity:0;filter:blur(5px)}to{opacity:1;filter:blur(0)}}@media(prefers-reduced-motion:reduce){.mission-scene *{animation:none!important}}";document.head.append(magicStyle);
// Four narrated shots using the real, cached forest artwork. Each clip
// owns a pan and fade; the final shot brings Bunny Fox on-screen.
const intro=document.createElement('div');intro.id='forest-intro';intro.style.display='none';
intro.innerHTML='<div class="story-letterbox" aria-hidden="true"></div><div id="forest-story-fade" aria-hidden="true"></div><div class="forest-story-copy" aria-live="polite"><p id="forest-story-en" lang="en"></p><p id="forest-story-ko" lang="ko"></p></div><button type="button" id="forest-intro-skip" aria-label="Skip story">Skip <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3l7 6-7 6M11 3v12" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';document.body.append(intro);
const storyStyle=document.createElement('style');storyStyle.textContent=`
#forest-intro{position:fixed;inset:0;z-index:110;pointer-events:none;overflow:hidden}
.story-letterbox{position:absolute;inset:0;background:linear-gradient(180deg,#101c354a 0%,transparent 17%,transparent 66%,#0e1b309c 100%)}#forest-story-fade{position:absolute;inset:0;background:#121e35;opacity:1;will-change:opacity}
#forest-intro-skip{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));pointer-events:auto;display:flex;gap:7px;align-items:center;justify-content:center;min-height:44px;border:1px solid #a0c9c6;border-radius:24px;padding:8px 16px;font:600 14px Poppins,sans-serif;background:#23394ae8;color:#d9f0df;cursor:pointer}
.forest-story-copy{position:absolute;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 57px);left:5%;right:5%;text-align:center;color:#f0f7e6;text-shadow:0 2px 7px #0d192a,0 0 15px #18243b;font:600 clamp(15px,4vw,22px) Poppins,sans-serif;line-height:1.4}.forest-story-copy p{margin:0}.forest-story-copy p[lang=ko]{font:500 clamp(13px,3.5vw,17px)/1.45 "Noto Sans KR",system-ui,sans-serif;color:#e2eee4;margin-top:4px}
body.forest-story-playing header,body.forest-story-playing #forest-restart,body.forest-story-playing #forest-fullscreen{visibility:hidden}
@media(max-height:440px){.forest-story-copy{bottom:52px;font-size:clamp(14px,3.6dvh,17px)}.forest-story-copy p[lang=ko]{font-size:clamp(12px,3.4dvh,15px)}}
`;document.head.append(storyStyle);
const fadeScreen=intro.querySelector('#forest-story-fade'),storyCopy=intro.querySelector('.forest-story-copy'),storyEn=intro.querySelector('#forest-story-en'),storyKo=intro.querySelector('#forest-story-ko');
const storyNarration=new Audio();storyNarration.preload='auto';if(storyEnabled&&env.opening[0]?.audio)storyNarration.src=env.opening[0].audio;
const STORY_FADE=420,STORY_ENTRANCE=1850,reduceStory=matchMedia('(prefers-reduced-motion: reduce)').matches;
let storyTimer=0,storyActive=false,storyStart=0,storySaved=null,storyIndex=0,storyFadeStart=0,storyShotLength=0,storyGeneration=0,storyKind='intro';
const storyScenes=()=>storyKind==='outro'?env.ending:storyKind.startsWith('sky-')?(env.transitions?.[Number(storyKind.slice(4))]||[]):env.opening;
function isStoryShot(i,g){return storyActive&&storyIndex===i&&storyGeneration===g}
function endStoryScene(){
 clearTimeout(storyTimer);storyTimer=0;intro.style.display='none';document.body.classList.remove('forest-story-playing');
 if(!storyActive)return;
 storyGeneration++;storyActive=false;storyNarration.onended=storyNarration.onerror=storyNarration.onplaying=null;storyNarration.pause();soundscape.setSpeechActive(false);
 actor.style.visibility='visible';
 if(storySaved&&(storyKind==='outro'||round>0||bridgeMode||magicMode)){({x,y,cx,cy,on,tx,face}=storySaved)}else{x=tx=Math.max(120,x);on=0;y=height(P[0],x);cx=clamp(x-W/S*.42,0,Math.max(0,WORLD_WIDTH-W/S));cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))}
 storySaved=null;tiles.clear();
}
function finishStory(){if(!storyActive)return;const outro=storyKind==='outro';endStoryScene();if(outro)showCelebration();else if(bridgeMode)beginBridgeRound();else if(magicMode)beginMagicRound();else showMission()}
function fadeToNext(i,g){
 if(!isStoryShot(i,g)||storyFadeStart)return;
 clearTimeout(storyTimer);storyFadeStart=performance.now();storyNarration.pause();
 storyTimer=setTimeout(()=>{if(isStoryShot(i,g))startStoryShot(i+1)},STORY_FADE)
}
function startStoryShot(i){
 if(!storyActive)return;clearTimeout(storyTimer);
 storyIndex=i;storyStart=performance.now();storyFadeStart=0;fadeScreen.style.opacity='1';storyCopy.style.opacity='0';
 const generation=storyGeneration,scene=storyScenes()[i];
 if(!scene){
  if(storyKind!=='intro'||bridgeMode||magicMode){finishStory();return}
  // Only after the final narrated pan has faded out does Bunny Fox enter.
  storyNarration.onended=storyNarration.onerror=storyNarration.onplaying=null;storyNarration.pause();soundscape.setSpeechActive(false);
  storyCopy.style.visibility='hidden';actor.style.visibility='visible';x=tx=-65;on=0;y=height(P[0],0);cx=0;cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));face=1;storyShotLength=STORY_ENTRANCE;
  storyTimer=setTimeout(()=>{if(isStoryShot(i,generation))finishStory()},STORY_ENTRANCE);return
 }
 actor.style.visibility='hidden';actorCover.hidden=true;storyShotLength=scene.ms+240;storyCopy.style.visibility='visible';storyEn.textContent=scene.en;storyKo.textContent=scene.ko;
 const fallback=ms=>{clearTimeout(storyTimer);storyTimer=setTimeout(()=>fadeToNext(i,generation),ms)};
 storyNarration.onended=()=>fadeToNext(i,generation);
 storyNarration.onerror=()=>{if(isStoryShot(i,generation))fallback(Math.max(200,scene.ms-(performance.now()-storyStart)))};
 storyNarration.onplaying=()=>{if(isStoryShot(i,generation)){soundscape.setSpeechActive(true);const d=Number.isFinite(storyNarration.duration)?storyNarration.duration*1000:scene.ms;storyShotLength=performance.now()-storyStart+d+STORY_FADE;fallback(d+1200)}};
 if(!scene.audio){storyNarration.pause();soundscape.setSpeechActive(false);fallback(scene.ms);return}
 // Allow slow mobile/R2 cold starts to load the narration before advancing.
 // Once playback starts, onplaying resets this to the actual clip duration.
 fallback(Math.max(18000,scene.ms+1900));
 try{
  if(storyNarration.src!==scene.audio)storyNarration.src=scene.audio;else storyNarration.currentTime=0;
  soundscape.setSpeechActive(true);storyNarration.play().catch(()=>{if(isStoryShot(i,generation))fallback(scene.ms)})
 }catch{fallback(scene.ms)}
}
function startStory(kind='intro'){
 clearTimeout(storyTimer);active=false;pending=collect=null;jump=null;ferryRide=null;storySaved={x,y,cx,cy,on,tx,face};storyKind=kind;storyActive=true;storyGeneration++;if(kind==='intro'){if(bridgeMode)bridgeStartAtDock();else{x=tx=START_X;on=0;y=height(P[0],x);face=1}}tiles.clear();
 panel.style.visibility='hidden';document.body.classList.add('forest-story-playing');intro.style.display='block';startStoryShot(0)
}
intro.querySelector('button').onclick=finishStory;
function storyMotion(t){
 const elapsed=Math.max(0,t-storyStart),fadeIn=1-clamp(elapsed/STORY_FADE,0,1),fadeOut=storyFadeStart?clamp((t-storyFadeStart)/STORY_FADE,0,1):0,fade=Math.max(fadeIn,fadeOut);
 fadeScreen.style.opacity=String(fade);storyCopy.style.opacity=String(1-fade);
 const scene=storyScenes()[storyIndex];
 if(!scene){const walking=clamp((elapsed-120)/(STORY_ENTRANCE-300),0,1);x=-65+225*walking;y=height(P[0],0);tx=x;face=1;cx=0;cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));return walking>0&&walking<1}
 const p=reduceStory?.5:clamp(elapsed/Math.max(1000,storyShotLength),0,1),ease=p*p*(3-2*p);
 const focusX=scene.from[0]+(scene.to[0]-scene.from[0])*ease,focusY=scene.from[1]+(scene.to[1]-scene.from[1])*ease;
 cx=areaCameraX(focusX,.5);cy=clamp(focusY-H/S*.5,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));
 return false
}
function drawIntroSignal(t){
 if(storyKind!=='intro'||storyIndex!==3)return;const elapsed=t-storyStart,p=clamp(elapsed/Math.max(1000,storyShotLength),0,1),u=clamp((p-.22)/.45,0,1);if(!u)return;
 const xx=env.signalX,yy=height(P[1],xx)-44+Math.sin(t/700)*2,r=43+6*Math.sin(t/430);
 g.save();g.globalAlpha=u;const halo=g.createRadialGradient(xx,yy,4,xx,yy,r);halo.addColorStop(0,'#a8eee9a8');halo.addColorStop(.52,'#5fbfc34a');halo.addColorStop(1,'#69cfcb00');g.fillStyle=halo;g.beginPath();g.arc(xx,yy,r,0,Math.PI*2);g.fill();
 g.fillStyle='#6dbac04d';g.strokeStyle='#b6e9da';g.lineWidth=1.3;g.beginPath();g.arc(xx,yy,25,0,Math.PI*2);g.fill();g.stroke();
 g.globalAlpha=clamp((p-.36)/.40,0,1);g.fillStyle='#dcfff1';g.font='600 30px Poppins,Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(sounds[0],xx,yy);g.restore()
}
// Magic E learning controller. Short and long forms are both tested before
// the traversal power is unlocked; the shared movement engine then takes over.
const magicGuide=magicMode?document.createElement('div'):null;
let magicPhase='hunt',magicHeld=false,magicTask=null,magicAnnounced=-1,magicCubeSelected=false,magicPush=null,magicLockUntil=0,magicLiftHeld=false;
if(magicGuide){
 magicGuide.id='magic-quest-guide';magicGuide.setAttribute('aria-live','polite');magicGuide.hidden=true;document.body.append(magicGuide);
 const css=document.createElement('style');css.textContent='#magic-quest-guide[hidden]{display:none!important}#magic-quest-guide{position:fixed;z-index:9;top:108px;left:50%;transform:translateX(-50%);white-space:nowrap;max-width:76vw;text-align:center;color:#fff4d7;font:600 clamp(12px,2.8vw,18px) Poppins,sans-serif;letter-spacing:.01em;background:#493e55cc;border:1px solid #e8c79888;border-radius:24px;padding:7px 18px;pointer-events:none;box-shadow:0 5px 16px #46365133}@media(max-height:520px){#magic-quest-guide{top:87px;padding:5px 12px;font-size:12px}}';document.head.append(css)
}
function magicNote(label){if(!magicMode)return;if(magicGuide){magicGuide.textContent=label;magicGuide.hidden=false}status(label)}
function resetMagicPanel(){
 magicPhase='hunt';magicHeld=false;magicTask=null;magicAnnounced=-1;magicCubeSelected=false;magicPush=null;magicLockUntil=0;magicLiftHeld=false;magicCubeX=MAGIC_CUBE_X;magicCubeSolved=false;if(magicGuide)magicGuide.hidden=true
}
function hearMagicWord(){if(!magicMode||finished||storyActive)return;const q=MAGIC_PAIRS[Math.min(round,TOTAL-1)];if(q)playClip(magicPhase==='hunt'?q.shortAudio:q.longAudio)}
function magicPhasePrompt(){const q=MAGIC_PAIRS[Math.min(round,TOTAL-1)];if(!q)return 'Explore';return magicPhase==='hunt'?`Find “${q.short}”`:magicPhase==='fetch'?`Find magic E for ${q.short}`:`Bring E to ${q.short} → ${q.long}!`}
function magicTravelPrompt(){return round===1?'Your cape can glide! Tap a ledge across the canyon — catch the stars':round===2?'Your kite lifts you! Tap up the cliffs — hold to rise':round===3?'Climb the alien pine':magicCubeSolved?'Reach the portal':'Move the cube to its matching socket'}
function magicAnnounce(){if(magicAnnounced===round)return;const q=MAGIC_PAIRS[round];if(q&&on===q.platform){magicAnnounced=round;magicNote(magicPhasePrompt());hearMagicWord()}}
function beginMagicRound(){if(!magicMode)return;active=true;panel.style.visibility='visible';spawn();magicAnnounce();if(magicAnnounced!==round)magicNote(magicTravelPrompt())}
function magicInput(wx,wy){
 if(!magicMode||finished||!active)return false;
 if(jump&&(jump.magicPower==='glide'&&jump.u>=.5||jump.magicPower==='lift'&&jump.u>=.34)&&!jump.charged){
  if(Math.hypot(wx-x,wy-(y-77))<95||Math.hypot(wx-x,wy-y)<70){if(jump.magicPower==='lift'){magicLiftHeld=true;magicNote('Hold to rise')}else{jump.charged=true;magicNote(magicTravelPrompt())}soundscape.play('forest-orb',.7);wave={x,y:y-54,start:performance.now(),correct:true,extent:200};return true}
  return true
 }
 if(jump)return false;
 if(magicLockUntil>performance.now())return true;
 if(on===8&&round===TOTAL&&!magicCubeSolved){
  if(magicPush)return true;
  if(Math.hypot(wx-magicCubeX,wy-99)<64){magicCubeSelected=true;magicNote('Choose a socket');soundscape.play('tap',.75);return true}
  const sock=MAGIC_SOCKETS.find(q=>Math.abs(wx-q.x)<65&&Math.abs(wy-105)<70);
  if(sock){
   if(!magicCubeSelected){magicNote('Tap the cube first');return true}
   if(sock.x<magicCubeX-2){magicNote('Try the other socket');return true}
   magicPush={socket:sock,started:false};magicCubeSelected=false;pending=collect=null;tx=clamp(magicCubeX-39,P[on].a+18,P[on].b-18);magicNote('Push the cube');return true
  }
 }
 if(magicPush)return true;
 const q=MAGIC_PAIRS[round];if(!q||on!==q.platform)return false;
 const objects=magicQuestObjects(round,magicPhase);
 const o=objects.filter(a=>Math.abs(wx-a.x)<58&&Math.abs(wy-a.y)<75).sort((a,b)=>Math.hypot(wx-a.x,wy-a.y)-Math.hypot(wx-b.x,wy-b.y))[0];
 if(o){magicTask=o;pending=collect=null;tx=o.x;soundscape.play('tap',.7);return true}
 magicTask=null;return false
}
function magicCheckArrival(){
 if(!magicMode||finished||jump)return;
 // The moving cube really occupies the chosen socket. A wrong socket cannot unlock the gate.
 if(magicPush){
  const p=magicPush;
  if(!p.started&&Math.abs(x-tx)<2){p.started=true;tx=p.socket.x-39}
  if(p.started){magicCubeX=Math.min(p.socket.x,Math.max(magicCubeX,x+39));
   if(Math.abs(x-tx)<2){magicCubeX=p.socket.x;magicPush=null;magicCubeSolved=p.socket.correct;
    wave={x:magicCubeX,y:85,start:performance.now(),correct:magicCubeSolved,extent:225};
    soundscape.play(magicCubeSolved?'forest-orb':'forest-wither',.8);magicNote(magicCubeSolved?'Portal unlocked':'Try the other socket');tiles.clear();saveForest()
   }
  }
  return
 }
 if(round===TOTAL){if(magicCubeSolved&&on===MAGIC_FINAL_PLATFORM&&x>=MAGIC_GOAL-70){if(magicGuide)magicGuide.hidden=true;complete(true)}return}
 const q=MAGIC_PAIRS[round];if(on!==q.platform)return;
 magicAnnounce();
 if(!magicTask||Math.abs(x-magicTask.x)>3)return;
 const task=magicTask;magicTask=null;const outcome=magicAction(round,magicPhase,task.label);
 const good=outcome!=='wrong';wave={x:task.x,y:task.y,start:performance.now(),correct:good,extent:good?260:140};
 if(!good){soundscape.play('forest-wither',.65);magicNote('Try again');magicLockUntil=performance.now()+380;hearMagicWord();return}
 soundscape.play('forest-orb',.7);
 if(outcome==='found'){magicPhase='fetch';magicNote(`Find magic E for ${q.short}`);playClip(q.longAudio)}
 else if(outcome==='carried'){magicHeld=true;magicPhase='return';magicNote(`Bring E to ${q.short} → ${q.long}!`);playClip(q.longAudio)}
 else if(outcome==='transformed'){
  triggerMagicTransform(round);round++;stage=growthStageForRound(round);magicHeld=false;magicPhase='hunt';magicAnnounced=-1;magicLockUntil=performance.now()+1000;soundscape.setForestGrowth(stage);tiles.clear();
  if(round===TOTAL)magicCubeX=MAGIC_CUBE_X;
  magicNote(`${q.short} → ${q.long}! ${magicTravelPrompt()}`);playClip(q.longAudio);saveForest()
 }
}

const traceEnabled=realmName==='forest'||realmName==='river';
const trace=traceEnabled?createLetterTrace(mission.querySelector('.mission-scene'),{onHear:hear,onComplete:()=>{hear();openMission()}}):null;
function showMission(){endStoryScene();clearTimeout(wrongHearTimer);wrongHearTimer=0;lastBranchTap=null;clearTimeout(missionOpenTimer);mission.classList.remove('mission-opening');active=false;pending=null;collect=null;tx=x;mission.querySelector('.mission-number').textContent=bridgeMode?'STONE '+(round+1)+' / '+TOTAL:wordMode?'WORD '+(wordDone+1)+' / '+words.length:'AWAKENING '+(round+1)+' / '+TOTAL;const art=mission.querySelector('.mission-art');art.querySelector('.mission-growth')?.remove();art.insertAdjacentHTML('beforeend',(env.world?env.world.missionGrowth:missionGrowth)(stage));mission.querySelector('.mission-growth-caption').textContent=stage===1&&realmName==='forest'?'First grass shoots':stage?growthNames[stage]:'';const letter=mission.querySelector('.mission-letter');if(bridgeMode){const q=bridgeRounds[round];letter.innerHTML='<span>'+q.word.replace(q.team,'<span class="team">'+q.team+'</span>')+'</span>';letter.setAttribute('aria-label','Start stone hunt: '+q.word);mission.querySelector('.mission-instruction').textContent='Find the carved stone'}else if(wordMode){letter.textContent=currentWord();if(env.syllables){letter.textContent=currentUnits().join(' · ')}else if(focusHunt){const f=focusFor(currentWord()),w=currentWord();const line=document.createElement('span');line.className='mission-focus-word';line.append(document.createTextNode(w.slice(0,f.at)),Object.assign(document.createElement('span'),{className:'mission-focus-unit',textContent:f.glyph}),document.createTextNode(w.slice(f.at+f.glyph.length)));letter.replaceChildren(line)}letter.setAttribute('aria-label','Start word hunt: '+currentWord());mission.querySelector('.mission-instruction').textContent=env.syllables?'Join the syllables':focusHunt?'Find the sounds':env.letterNames?'Find the letters':'Find the sounds'}else{letter.textContent=sounds[round%sounds.length];letter.setAttribute('aria-label','Explore letter '+letter.textContent);if(trace?.show(letter.textContent)){mission.querySelector('.mission-instruction').textContent='Trace the letter';}else mission.querySelector('.mission-instruction').textContent='Tap the letter'}panel.style.visibility='hidden';mission.style.display='flex';hear()}
function openMission(){if(mission.classList.contains('mission-opening'))return;mission.classList.add('mission-opening');soundscape.play('tap',1);missionOpenTimer=setTimeout(()=>{missionOpenTimer=0;mission.style.display='none';mission.classList.remove('mission-opening');panel.style.visibility='visible';active=true;if(env.wordSet)resetWordGuide();status(env.letterNames?'Find the letter':'Find the sound');if(bridgeMode)hear();else if(wordMode){if(wordReady())goPortal();else hearSound()}},220)}
mission.querySelector('.mission-letter').onclick=()=>{if(!traceEnabled)openMission()};
function status(msg){const note=msg+' · '+(magicMode?round+' of '+TOTAL+' powers unlocked':bridgeMode?round+' of '+TOTAL+' stones found · '+bridgePlaced+' laid':wordMode?wordDone+' of '+words.length+' words':round+' of '+TOTAL+' letters found')+' · '+growthNames[stage];srStatus.textContent=note;listenBtn.setAttribute('aria-label',finished?env.awakened:'Listen again; '+note);listenBtn.title=note;for(let i=0;i<crystals.length;i++){const el=crystals[i],lit=bridgeMode?i<bridgePlaced:wordMode?i<wordDone:i<stage*TOTAL/13,was=el.classList.contains('is-lit');el.classList.toggle('is-lit',lit);if(lit&&!was){el.classList.remove('new-gem');void el.getBoundingClientRect();el.classList.add('new-gem')}else if(!lit)el.classList.remove('new-gem')}drawWordHud();if(bridgeButton)syncReturnButton()}

let bridgeTutorialCard=null;
if(bridgeMode){
 bridgeTutorialCard=document.createElement('div');bridgeTutorialCard.id='bridge-tutorial';bridgeTutorialCard.hidden=true;
 bridgeTutorialCard.innerHTML='<div role="status"><strong></strong><small lang="ko"></small></div><button type="button">Skip</button>';
 document.body.append(bridgeTutorialCard);
 const style=document.createElement('style');style.textContent='#bridge-tutorial{position:fixed;z-index:45;bottom:max(16px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:18px;padding:10px 16px;background:#263c49e8;border:1px solid #a0d5c4;border-radius:16px;color:#e5f4df;max-width:90vw;font:600 clamp(13px,3.5vw,18px) Poppins,sans-serif;pointer-events:none;text-align:center}#bridge-tutorial[hidden]{display:none}#bridge-tutorial small{font:500 13px system-ui,sans-serif;display:block;color:#cadfd4;margin-top:2px}#bridge-tutorial button{pointer-events:auto;color:#ffedc5;border:1px solid #e8c99c;background:#536b6b;border-radius:22px;padding:8px 15px;min-height:44px;font:inherit;cursor:pointer}';document.head.append(style);
 bridgeTutorialCard.querySelector('button').onclick=skipBridgeTutorial;
}
function bridgeTutorialCaption(en,ko){if(!bridgeTutorialCard)return;bridgeTutorialCard.hidden=false;bridgeTutorialCard.querySelector('strong').textContent=en;bridgeTutorialCard.querySelector('small').textContent=ko}
function rememberBridgeTutorial(){bridgeTutorialSeen=true;try{localStorage.setItem(storageKey+':tutorial','1')}catch{}}
function clearBridgeTutorial(){clearTimeout(bridgeTutorialTimer);bridgeTutorialTimer=0;bridgeTutorial='';if(bridgeTutorialCard){bridgeTutorialCard.hidden=true;bridgeTutorialCard.querySelector('button').hidden=false}}
function skipBridgeTutorial(){
 if(!bridgeTutorial||portalDeposit)return;
 rememberBridgeTutorial();const carrying=bridgeReady();clearBridgeTutorial();portalRoute=false;pending=collect=jump=null;tx=x;
 if(carrying){active=true;status(bridgeProgressMessage());return}
 bridgeStartAtDock();spawn();showMission()
}
// The first real piece is placed by Bunny Fox herself, using normal movement,
// inventory and placement. Subsequent rounds are entirely player-controlled.
function beginBridgeRound(){
 if(!bridgeMode)return;
 if(round===0&&!bridgeTutorialSeen&&(!bridgeTest||bridgeTest==='tutorial')){
  bridgeStartAtDock();spawn();bridgeTutorial='find';active=true;panel.style.visibility='visible';status('Watch Bunny Fox');
  bridgeTutorialCaption('Watch Bunny Fox find a stone','버니폭스가 돌을 찾는 모습을 보세요');hear();
  bridgeTutorialTimer=setTimeout(()=>{if(bridgeTutorial!=='find')return;const o=orbs[0];if(!o){skipBridgeTutorial();return}collect=o;tx=o.x},1450);
 }else if(bridgeReady()||round===TOTAL){spawn();active=true;panel.style.visibility='visible';status(bridgeProgressMessage())}else showMission()
}
// First delivery is explicit and child-controlled after the existing bridge demo.
const carryGuide=(wordMode||bridgeMode)?createCarryGuide(step=>{
 if(!active||finished||storyActive||bridgeTutorial||jump||ferryRide||portalDeposit||portalRoute)return;
 pending=collect=null;
 if(step.kind==='jump'){pending={to:step.to,from:step.from,x:step.x,y:step.y};tx=step.from}
 else if(step.kind==='pickup'&&orbs.includes(step.orb)){collect=step.orb;tx=step.orb.x}
 else if(step.kind==='return')goPortal();
}):null;
function syncReturnButton(){
 const button=bridgeMode?bridgeButton:wordReturnButton;if(!button)return;
 const carrying=deliveryReady(),atDock=on===deliveryId()&&Math.abs(x-deliveryX())<45;
 button.hidden=!carrying||finished||!!bridgeTutorial||portalDeposit||storyActive||!active;
 button.disabled=portalRoute||portalDeposit||!!jump||!!ferryRide;
 button.classList.toggle('first',!focusHunt&&(bridgeMode?bridgePlaced<2:wordDone===0));
 const copy=portalRoute?'Returning…':atDock?(bridgeMode?'Place stone':'Open portal'):(bridgeMode?(bridgePlaced<2?'Return to bridge':'Show bridge'):'Return to portal');
 if(button.querySelector('span').textContent!==copy){button.querySelector('span').textContent=copy;button.setAttribute('aria-label',copy)}
}
function drawCarryGuide(t){
 if(!carryGuide)return;syncReturnButton();
 if(focusHunt){carryGuide.hide();return}
 const demo=bridgeTutorial==='find'||bridgeTutorial==='carry';
 if(!active||finished||storyActive||portalDeposit||(!demo&&(portalRoute||jump||ferryRide||pending||collect))){carryGuide.hide();return}
 const carrying=deliveryReady(),liftQuest=lifts.length&&(liftShelf(on)||(!carrying&&orbs.some(o=>liftShelf(o.id)&&o.letter===sounds[round]))),first=bridgeMode?bridgePlaced<2:wordDone===0||!!liftQuest;
 if(!first&&!(bridgeMode&&carrying&&t<bridgeGuideUntil)){carryGuide.hide();return}
 // Delay the pink 여기 guide after the mission opens and after every correct
 // letter; never offer it on subsequent words. Frozen/Bridge stay unchanged.
 if(env.wordSet&&t<wordGuideAfter){carryGuide.hide();return}
 let target;
 if(carrying)target={id:deliveryId(),x:deliveryX(),y:bridgeMode?height(P[0],BRIDGE_DOCK)-25:deliveryY(),kind:'return'};
 else{
  const o=bridgeMode?orbs.find(o=>!o.decoy):orbs.find(o=>env.wordSet?o.letter===sounds[round]:o.slot===round-wordStart());
  if(o)target={id:o.id,x:o.x,y:o.y,orb:o,kind:'pickup'};
 }
 const next=carryGuideStep({on,x,y,target,links,enabled:platformEnabled,height:(id,xx)=>height(P[id],xx)});
 if(!next){carryGuide.hide();return}
 const crossing=next.kind==='jump'?transportEdge(on,next.to):null;
 const copy=crossing?(crossing.lift!==undefined?(crossing.kind==='kite'?'Ride the kite!':'Ride the stone!'):'Take the boat!'):next.kind==='jump'?'This way!':next.kind==='pickup'?'Tap here!':bridgeMode?'Place here!':'Open the portal!';
 const ko=crossing?(crossing.lift!==undefined?(crossing.kind==='kite'?'연을 타요!':'돌 승강기를 타요!'):'배를 타요!'):next.kind==='jump'?'이쪽으로!':next.kind==='pickup'?'여기를 눌러요!':bridgeMode?'여기에 놓아요!':'문을 열어요!';
 const objectRadius=next.kind==='return'?60*S:next.kind==='pickup'?36*S:18*S;
 const obstacles=orbs.map(o=>({x:(o.x-cx)*S,y:(o.y-cy)*S,r:34*S}));
 obstacles.push({x:(x-cx)*S,y:(y-27-cy)*S,r:29*S});
 carryGuide.show({next,sx:((crossing?crossing.from:next.x)-cx)*S,sy:((crossing?height(P[on],crossing.from)-83:next.y)-cy)*S,W,H,copy,ko,objectRadius,obstacles,disabled:!!bridgeTutorial});
}
const celebration=document.createElement('div');celebration.id='forest-celebration';celebration.dataset.realm=bridgeMode?'river':realmName;celebration.style.display='none';
celebration.innerHTML=`<section class="forest-finale" role="dialog" aria-modal="true" aria-labelledby="forest-finale-title">
<div class="finale-emblem">${realmFinaleEmblem(bridgeMode?'bridge':realmName,`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="finaleHalo"><stop stop-color="#e5c885" stop-opacity=".48"/><stop offset="1" stop-color="#e5c885" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="url(#finaleHalo)"/><circle cx="100" cy="100" r="65" fill="#4c746275" stroke="#f3dfab" stroke-width="1.5"/><circle cx="100" cy="100" r="75" fill="none" stroke="#e6c58e" stroke-opacity=".7" stroke-dasharray="1 6" stroke-width="2"/><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(173.0 100.0) rotate(0)" fill="#dcab77" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(38.8 156.1) rotate(47)" fill="#e2bd6b" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(108.1 7.4) rotate(94)" fill="#e596a9" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(144.4 157.9) rotate(141)" fill="#eeae97" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(18.3 85.5) rotate(188)" fill="#a6d7b5" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(178.5 50.1) rotate(235)" fill="#dcab77" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(81.0 170.5) rotate(282)" fill="#e2bd6b" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(61.7 26.3) rotate(329)" fill="#e596a9" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(187.4 131.9) rotate(376)" fill="#eeae97" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(32.5 127.9) rotate(423)" fill="#a6d7b5" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(135.2 24.8) rotate(470)" fill="#dcab77" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(127.8 188.7) rotate(517)" fill="#e2bd6b" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(36.8 63.4) rotate(564)" fill="#e596a9" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(181.1 82.2) rotate(611)" fill="#eeae97" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(46.5 176.1) rotate(658)" fill="#a6d7b5" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(90.6 27.6) rotate(705)" fill="#dcab77" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(163.5 153.5) rotate(752)" fill="#e2bd6b" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(7.1 103.8) rotate(799)" fill="#e596a9" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(151.7 48.5) rotate(846)" fill="#eeae97" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(96.2 182.9) rotate(893)" fill="#a6d7b5" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(40.4 28.6) rotate(940)" fill="#dcab77" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(172.3 109.7) rotate(987)" fill="#e2bd6b" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(31.9 147.4) rotate(1034)" fill="#e596a9" opacity=".9" /><path class="celebration-leaf" d="M-4 0Q-1 -8 7 -5Q8 3 0 6Z" transform="translate(120.4 9.3) rotate(1081)" fill="#eeae97" opacity=".9" /><path d="M47 139Q24 113 40 79M153 139Q176 113 160 79" fill="none" stroke="#b7d3a7" stroke-width="2.2" stroke-linecap="round"/><path d="M39 90q-17 -2 -16 -14q16 -1 16 14M40 112q-19 3 -23 -9q18 -7 23 9M161 90q17 -2 16 -14q-16 -1 -16 14M160 112q19 3 23 -9q-18 -7 -23 9" fill="#b8c794"/></svg>`)}<img src="bunny-fox.png" alt=""></div>
<h1 id="forest-finale-title">${env.finaleTitle}</h1>
<div class="finale-actions"><button type="button" id="finale-explore" aria-label="Explore the ${env.label}">${icon('map')}<span>Explore</span></button><button type="button" id="finale-replay">${icon('again')}<span>Play again</span></button></div>
</section>`;document.body.append(celebration);
const finaleStyle=document.createElement('style');finaleStyle.textContent=`
#forest-celebration{position:fixed;inset:0;z-index:102;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 46%,#ecb08f29,#2c3c4b95 78%);touch-action:none;padding:12px;box-sizing:border-box}
.forest-finale{box-sizing:border-box;width:min(374px,92vw);max-height:94dvh;display:flex;flex-direction:column;align-items:center;gap:clamp(9px,2dvh,17px);padding:clamp(13px,3dvh,26px) clamp(14px,4vw,26px);border:1.5px solid #ffd8ad;border-radius:32px;background:radial-gradient(ellipse at 50% 26%,#e9b48370 0%,#d18a7145 35%,transparent 65%),linear-gradient(150deg,#a95f79 0%,#82576a 44%,#56775c 100%);box-shadow:0 14px 65px #10222a87,inset 0 0 32px #f7bd9a3b;color:#fff4dd;font-family:Poppins,sans-serif;text-align:center;animation:finaleReveal .6s ease-out both}
.finale-emblem{width:min(218px,36dvh);aspect-ratio:1;position:relative;flex:none}.finale-emblem svg{position:absolute;inset:0;width:100%;height:100%;animation:finaleGlow 3s ease-in-out infinite alternate}.finale-emblem img{position:absolute;width:46%;height:49%;object-fit:contain;top:26%;left:27%;filter:drop-shadow(0 0 9px #e3c99099)}
.forest-finale h1{position:static;inset:auto;transform:none;translate:none;rotate:none;max-width:100%;color:#fff4dc;letter-spacing:-.025em;-webkit-text-stroke:0;paint-order:normal;font-size:clamp(24px,5.4dvh,36px);line-height:1.1;margin:0 0 4px;font-weight:600;text-shadow:0 2px 8px #683d4c66}
.finale-actions{display:flex;gap:9px;width:100%;margin-top:1px}.finale-actions button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid #dff0bf;background:#527c58;color:#fff9e9;border-radius:20px;font:600 clamp(12px,2.8dvh,15px) Poppins,sans-serif;padding:12px 8px;min-height:50px;cursor:pointer;box-shadow:0 3px 9px #273b3b33}.finale-actions #finale-replay{background:#f4b5a0;border-color:#ffe1c0;color:#633d4b}.finale-actions .icon{width:21px;height:21px;flex:0 0 21px}.finale-actions button:focus-visible{outline:2px solid #f9dca1;outline-offset:3px}
#forest-celebration[data-realm="river"]{background:radial-gradient(ellipse at 50% 46%,#efc17f30,#133f46b0 78%)}#forest-celebration[data-realm="river"] .forest-finale{border-color:#ffe1a2;background:radial-gradient(ellipse at 50% 23%,#ffdaaa80 0%,#cc82584a 34%,transparent 67%),linear-gradient(150deg,#b66c4c,#8e7958 47%,#397e79);box-shadow:0 14px 65px #10222a87,inset 0 0 32px #ffdc973b}#forest-celebration[data-realm="river"] #finale-explore{background:#397f79;border-color:#b9e8d6}#forest-celebration[data-realm="river"] #finale-replay{background:#f5d391;border-color:#ffe5b0;color:#624730}
#forest-celebration[data-realm="frozen"]{background:radial-gradient(ellipse at 50% 46%,#b4e6e638,#273d54af 78%)}#forest-celebration[data-realm="frozen"] .forest-finale{border-color:#dfefe0;background:radial-gradient(ellipse at 50% 15%,#c9eff880,#e8abd747 42%,transparent 71%),linear-gradient(150deg,#618da8,#8b7399 50%,#477d6c);box-shadow:0 14px 65px #10222a87,inset 0 0 32px #b8ecf83b}#forest-celebration[data-realm="frozen"] #finale-explore{background:#427868;border-color:#c7ead5}#forest-celebration[data-realm="frozen"] #finale-replay{background:#f6c9df;border-color:#ffe1e8;color:#60445f}
@media(max-height:440px){.forest-finale{gap:7px;padding:10px 16px}.finale-emblem{width:min(146px,34dvh)}.finale-actions button{min-height:44px;padding:7px}.forest-finale h1{font-size:clamp(20px,6dvh,28px)}}@keyframes finaleReveal{from{opacity:0;transform:scale(.91) translateY(14px)}to{opacity:1;transform:scale(1) translateY(0)}}@keyframes finaleGlow{from{filter:drop-shadow(0 0 3px #e3c99045)}to{filter:drop-shadow(0 0 13px #e3c9908c)}}@media(prefers-reduced-motion:reduce){.forest-finale,.finale-emblem svg{animation:none}.mission-opening,.mission-opening .mission-scene{transition:none}}
`;document.head.append(finaleStyle);
const finalBubble=document.createElement('button');finalBubble.id='forest-final-bubble';finalBubble.type='button';finalBubble.setAttribute('aria-label','Tap Bunny Fox’s magical bubble');finalBubble.style.display='none';
finalBubble.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="finalBubbleTint" cx="33%" cy="23%" r="76%"><stop stop-color="#edfff2" stop-opacity=".28"/><stop offset=".58" stop-color="#9bdacb" stop-opacity=".10"/><stop offset="1" stop-color="#e9c9a0" stop-opacity=".18"/></radialGradient><linearGradient id="finalBubbleRim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c7f8e8"/><stop offset=".4" stop-color="#83cce2"/><stop offset=".72" stop-color="#f6c2d4"/><stop offset="1" stop-color="#f2d59a"/></linearGradient></defs><circle class="bubble-halo" cx="60" cy="60" r="54" fill="none" stroke="#a4e3d3" stroke-opacity=".24" stroke-width="1.8"/><circle cx="60" cy="60" r="49" fill="url(#finalBubbleTint)" stroke="url(#finalBubbleRim)" stroke-width="2.7"/><path d="M24 45Q29 25 48 19M85 98Q100 89 106 74" stroke="#e8ffed" stroke-opacity=".83" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M29 52Q34 36 44 30" stroke="#fff" stroke-opacity=".37" stroke-width="1.8" stroke-linecap="round" fill="none"/><g class="bubble-sparks" fill="#f8e4c1"><path d="M18 23l3 6 6 3-6 3-3 6-3-6-6-3 6-3Z M101 29l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z M98 87l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><circle cx="24" cy="84" r="2.2"/><circle cx="79" cy="13" r="1.8"/></g></svg>';document.body.append(finalBubble);
const bubbleStyle=document.createElement('style');bubbleStyle.textContent=`
#forest-final-bubble{position:fixed;z-index:30;place-items:center;border:0;padding:0;background:none;border-radius:50%;box-shadow:none;transform:translate(-50%,-50%);cursor:pointer;touch-action:manipulation;animation:bubbleAppear .7s cubic-bezier(.12,.7,.25,1.2) both}#forest-final-bubble svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 13px #a6e5da66)}#forest-final-bubble:focus-visible{outline:2px solid #f9dca1;outline-offset:4px}.bubble-halo{transform-box:fill-box;transform-origin:center;animation:bubbleBreathe 1.45s ease-in-out infinite}.bubble-sparks{animation:bubbleSparkle 1.5s ease-in-out infinite alternate}
@keyframes bubbleAppear{from{opacity:0;transform:translate(-50%,-50%) scale(.3)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}@keyframes bubbleBreathe{0%,100%{transform:scale(.94);opacity:.7}50%{transform:scale(1.08);opacity:1}}@keyframes bubbleSparkle{from{opacity:.35}to{opacity:1}}@media(prefers-reduced-motion:reduce){#forest-final-bubble,.bubble-halo,.bubble-sparks{animation:none}}
`;document.head.append(bubbleStyle);
let finalePhase='',finaleStarted=0,finaleBurst=null;
function resetFinale(){clearTimeout(nextMissionTimer);nextMissionTimer=0;finalePhase='';finaleStarted=0;finaleBurst=null;finalBubble.style.display='none';setBridgeFade(0)}
function finaleLift(t){
 if(finalePhase==='bubble'){const u=clamp((t-finaleStarted)/700,0,1);return (reduceStory?0:26*u+Math.sin(t/450)*2)}
 if(finalePhase==='burst'&&finaleBurst)return finaleBurst.lift*(1-clamp((t-finaleBurst.start)/650,0,1));
 return 0
}
function layoutFinalBubble(t,lift){
 if(finalePhase!=='bubble')return;
 const elapsed=t-finaleStarted,swell=reduceStory?0:clamp((elapsed-3000)/650,0,1);
 const size=Math.max(84,120*S)*(1+.42*swell*swell);
 finalBubble.style.width=finalBubble.style.height=size+'px';finalBubble.style.left=(x-cx)*S+'px';finalBubble.style.top=(y-cy-27-lift)*S+'px';
 if(elapsed>=(reduceStory?3000:3650))burstFinalBubble()
}
function startBubble(){
 nextMissionTimer=0;finalePhase='bubble';finaleStarted=performance.now();actor.style.visibility='visible';finalBubble.style.display='grid';layoutFinalBubble(finaleStarted,0)
}
function startOutro(){
 resetFinale();if(magicMode){showCelebration();return}startStory('outro')
}
function burstFinalBubble(){
 if(finalePhase!=='bubble')return;
 const now=performance.now(),lift=finaleLift(now);finalePhase='burst';finaleBurst={x,y:y-27-lift,start:now,lift,extent:clamp(Math.max(W/S,H/S)*.60,240,450)};
 finalBubble.style.display='none';wave=null;soundscape.play('forest-burst');
 nextMissionTimer=setTimeout(startOutro,1800)
}
finalBubble.onclick=burstFinalBubble;
function showCelebration(){resetFinale();panel.style.visibility='visible';celebration.style.display='flex'}
// Crossing leads into a real garden. Open the gate first, then let Bunny Fox walk through it.
const bridgeFade=bridgeMode?document.createElement('div'):null;
if(bridgeFade){bridgeFade.id='bridge-door-fade';bridgeFade.setAttribute('aria-hidden','true');bridgeFade.style.cssText='position:fixed;inset:0;background:#000;opacity:0;visibility:hidden;pointer-events:none;z-index:130;will-change:opacity';document.body.append(bridgeFade)}
function setBridgeFade(amount){if(!bridgeFade)return;bridgeFade.style.opacity=String(amount);bridgeFade.style.visibility=amount>0?'visible':'hidden'}
// Keep each side of the door as its own cinematic space. The bridge
// camera stops before the garden, and the garden camera never exposes the bridge.
function areaCameraX(focus,anchor=.42){
 const view=W/S,max=Math.max(0,WORLD_WIDTH-view);
 let lo=magicMode?-520:0,hi=max;
 if(bridgeMode){
  if(bridgeArea==='oasis')lo=Math.min(max,BRIDGE_GOAL-82);
  else hi=Math.max(0,Math.min(max,BRIDGE_GOAL+82-view));
 }
 return clamp(focus-view*anchor,lo,hi)
}
function beginBridgeEntrance(direction=1){
 if(bridgeEntrance||bridgePlaced!==TOTAL||(!bridgeCrossed&&direction<0))return;
 const first=!bridgeCrossed,arrival=direction<0?BRIDGE_GOAL-265:first?OASIS_ARRIVAL:BRIDGE_GOAL+265;
 bridgeArea=direction>0?'bridge':'oasis';active=false;pending=collect=jump=null;tx=x;on=BRIDGE_BANK_ID;face=direction;setBridgeFade(0);
 const from=direction>0?Math.min(x,BRIDGE_GOAL-18):Math.max(x,BRIDGE_GOAL+18);
 bridgeEntrance={start:performance.now(),from,direction,first,arrival,openMs:first?(reduceStory?350:920):0,inMs:reduceStory?400:680,blackMs:reduceStory?180:350,outFadeMs:reduceStory?400:680,walkMs:reduceStory?850:Math.max(1200,Math.abs(arrival-BRIDGE_GOAL)/195*1000),reframed:false};
 status(direction<0?'Returning to the bridge':first?'The secret gate is opening':'Entering the secret garden');soundscape.play(first?'forest-orb':'tap',.8)
}
function bridgeEntranceMotion(t){
 const a=bridgeEntrance;if(!a)return false;
 const elapsed=t-a.start,into=elapsed-a.openMs;
 if(into<=0){setBridgeFade(0);return false}
 if(into<a.inMs){
  const u=clamp(into/a.inMs,0,1);x=tx=a.from+(BRIDGE_GOAL-a.from)*u;y=height(P[on],x);face=a.direction;
  setBridgeFade(clamp((u-.32)/.68,0,1));return true
 }
 const after=into-a.inMs-a.blackMs,u=clamp(after/a.walkMs,0,1);
 x=tx=BRIDGE_GOAL+(a.arrival-BRIDGE_GOAL)*u;y=height(P[on],x);face=a.direction;
 // Switch sides, camera limits and camera framing only under full black.
 if(!a.reframed){a.reframed=true;bridgeArea=a.direction>0?'oasis':'bridge';cx=areaCameraX(BRIDGE_GOAL+a.direction*65,a.direction>0?.24:.76);cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))}
 setBridgeFade(1-clamp(after/a.outFadeMs,0,1));
 if(u>=1){setBridgeFade(0);bridgeEntrance=null;if(a.first)complete(true);else{active=true;status(bridgeArea==='oasis'?'The secret garden is open':'Back at the bridge');saveForest()}return false}
 return after>0
}
function bridgeGateAmount(t){if(bridgeCrossed)return 1;if(!bridgeEntrance)return 0;const u=clamp((t-bridgeEntrance.start)/bridgeEntrance.openMs,0,1);return u*u*(3-2*u)}
function complete(animate=false){if(!earnedExplore&&!endingPreview&&!magicMode&&frozenScored)rewardFinish(realmName,1);if(bridgeMode)bridgeCrossed=true;finished=true;active=false;pending=null;collect=null;jump=null;ferryRide=null;tx=x;orbs=[];resetFinale();status(growthNames[13]);listenBtn.disabled=true;saveForest();if(animate)nextMissionTimer=setTimeout(startBubble,850);else showCelebration()}
$('#finale-explore').onclick=()=>{celebration.style.display='none';active=true};
$('#finale-replay').onclick=()=>restartForest();
registerStageRecovery(realmName,()=>restartForest());
function restartForest(){resetStageRewards(realmName,1);
 // A new CVC course is a new mini-lesson too. Reload so the HUD, chosen words
 // and the first carry-back tutorial match even when migrating a five-word save.
 if(frozenRandom&&(randomHunt||!frozenScored)){const url=new URL(location.href);if(!earnedExplore){const chosen=chooseFrozenWords(words);try{if(legacyFrozenWords(words)){const prior=readHuntSave(storageKey);if(prior)localStorage.setItem(randomKey+':legacy-archive',JSON.stringify(prior))}localStorage.setItem(randomKey,JSON.stringify({words:chosen,round:0,stage:0,wordDone:0,sequence:chosen.join('')}))}catch{}url.searchParams.delete('words')}else url.searchParams.delete('explore');location.assign(url.href);return}
 if(randomHunt){
  const next=chooseHuntWords(env.wordGroups,words);
  words.splice(0,words.length,...next);sounds.splice(0,sounds.length,...allWordUnits());pool.splice(0,pool.length,...sounds);
  TOTAL=sounds.length;sequenceKey=focusHunt?sounds.join('|'):sounds.join('');wrongStageStep=Math.ceil(13/TOTAL);
 }
 wordTaken=[];
 trace?.hide();mission.style.display='none';
 clearBridgeTutorial();resetMagicPanel();resetFinale();clearTimeout(nextMissionTimer);nextMissionTimer=0;endStoryScene();clearTimeout(wrongHearTimer);wrongHearTimer=0;clearTimeout(missionOpenTimer);missionOpenTimer=0;celebration.style.display='none';audio.pause();releaseSpeech();
 active=false;finished=false;stage=round=0;wordDone=0;bridgePlaced=0;bridgeCollected=[];bridgeCrossed=false;bridgeArea='bridge';bridgeHeldWrong=bridgeCrumble=bridgeBuildAnim=bridgeEntrance=null;returning=portalRoute=portalDeposit=false;previous=0;lastWrongTap=null;bankSplash.reset();(env.world?env.world.resetLife:resetForestLife)();wave=null;pending=collect=jump=ferryRide=null;on=0;x=tx=START_X;y=height(P[0],x);face=1;cx=0;cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));if(bridgeMode)bridgeStartAtDock();nextStepSound=0;tiles.clear();
 if(!soundStarted){soundStarted=true;startRealmAudio(0)}else soundscape.setForestGrowth(0);
 $('#cover').hidden=true;panel.style.display='flex';listenBtn.disabled=false;saveForest();spawn();if(storyEnabled)startStory();else if(bridgeMode)beginBridgeRound();else if(magicMode)beginMagicRound();else showMission()
}

const restart=document.createElement('button');restart.type='button';restart.id='forest-restart';restart.setAttribute('aria-label','Restart '+env.label);restart.title='Restart '+env.label;restart.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2 8M3 10V4m0 6h6"/></svg>';
restart.style.cssText='position:fixed;right:10px;top:62px;z-index:101;width:44px;height:44px;display:grid;place-items:center;border:1px solid #9ac8b9;background:#24384eea;color:#e1f5ef;border-radius:50%;padding:0;touch-action:manipulation';
restart.onclick=()=>{if(round>0&&!finished&&!window.confirm('Restart the '+env.label+(randomHunt?' with new words?':' from the first letter?')+''))return;restartForest()};
document.body.append(restart);
// Match the existing round HUD controls. Fullscreen is always user-initiated
// and leaves the current mission, audio and local progress untouched.
const fullscreen=document.createElement('button');fullscreen.id='forest-fullscreen';fullscreen.type='button';
fullscreen.style.cssText='position:fixed;left:10px;top:62px;z-index:101;width:44px;height:44px;display:grid;place-items:center;border:1px solid #9ac8b9;background:#24384eea;color:#e1f5ef;border-radius:50%;padding:0;touch-action:manipulation';
const fullRoot=document.documentElement,enterFull=fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen,leaveFull=document.exitFullscreen||document.webkitExitFullscreen;
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function syncFull(){const on=isFull();fullscreen.setAttribute('aria-label',on?'Exit fullscreen':'Enter fullscreen');fullscreen.setAttribute('aria-pressed',String(on));fullscreen.title=fullscreen.getAttribute('aria-label');fullscreen.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(on?'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5':'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5')+'"/></svg>'}
fullscreen.onclick=async()=>{try{if(isFull()){await leaveFull.call(document)}else if(fullRoot.requestFullscreen){await fullRoot.requestFullscreen({navigationUI:'hide'})}else{await enterFull.call(fullRoot)}syncFull()}catch{fullscreen.title='Fullscreen unavailable in this browser';if(panel.style.display!=='none'&&!finished)status('Fullscreen unavailable')}};
if(enterFull&&leaveFull&&(document.fullscreenEnabled!==false||document.webkitFullscreenEnabled)){document.body.append(fullscreen);document.addEventListener('fullscreenchange',syncFull);document.addEventListener('webkitfullscreenchange',syncFull);syncFull()}

// Every letter has its own two permanent addresses. The world is the
// child's map: no re-shuffling, no new orbs underfoot, no moving distractors.
const FOREST_LETTER_LOCATIONS={"s":[[5,1020],[1,520]],"a":[[7,420],[9,1570]],"t":[[14,1095],[16,2200]],"p":[[4,1700],[3,1140]],"m":[[15,1955],[6,715]],"i":[[12,300],[8,1315]],"n":[[6,860],[9,1825]],"d":[[5,1340],[17,132]],"g":[[10,1990],[2,780]],"o":[[7,175],[11,1735]],"c":[[13,560],[4,1550]],"k":[[11,1500],[8,1145]],"e":[[2,920],[1,335]]};
const RIVER_LETTER_LOCATIONS={"u":[[9,1620],[17,162]],"r":[[2,855],[6,725]],"h":[[10,1995],[5,1320]],"b":[[12,430],[11,1650]],"f":[[6,885],[8,1190]],"l":[[1,475],[7,390]],"j":[[14,860],[16,2200]],"v":[[11,1810],[8,1340]],"w":[[1,300],[4,1750]],"x":[[7,215],[5,1225]],"y":[[2,680],[15,2000]],"z":[[4,1590],[14,1030]],"q":[[13,560],[3,1110]]};
// One collectible and one decoy per other vowel team. Decoys may reuse
// earlier stone locations, but cannot fill the bridge or advance the word.
function bridgeMissionStones(round,collected,placed,demo=false){
 const target=currentBridgeStone(round,collected,placed);
 if(!target)return [];
 if(demo)return [target];
 const teams=[...new Set(bridgeRounds.map(q=>q.team))].filter(team=>team!==target.letter);
 const decoys=teams.map((team,i)=>{
  const candidates=bridgeStones.filter(b=>b.letter===team&&b.brick!==target.brick);
  const b=candidates[(round*7+i*3)%candidates.length];
  return {...b,brick:'decoy-'+round+'-'+b.brick.split('-').at(-1),decoy:true};
 });
 return [target,...decoys];
}
function spawn(){
 if(magicMode){orbs=[];orbHits=[];collect=null;lastWrongTap=null;status('Find the word');return}
 if(bridgeMode){const demo=!bridgeTutorialSeen&&round===0&&(!bridgeTest||bridgeTest==='tutorial');orbs=(bridgeReady()?[]:bridgeMissionStones(round,bridgeCollected,bridgePlaced,demo)).map(b=>({...b,y:height(P[b.id],b.x)-23}));orbHits=[];collect=null;lastWrongTap=null;status(bridgeProgressMessage());return}
 if(wordMode){orbs=wordReady()?[]:(focusHunt?focusOrbs(currentWord(),wordDone):(env.wordOrbs||wordOrbs)(currentWord(),wordDone,height,P)).filter(o=>env.wordSet?!wordTaken.includes(o.slot):o.slot>=round-wordStart());wordHintUntil=0;wordHintNext=performance.now()+15000;returning=wordReady();orbHits=[];collect=null;lastWrongTap=null;status(returning?'Return to the portal':env.letterNames?'Find the letter':'Find the sound');return}
 const remaining=[...new Set(sounds.slice(round))];
 orbs=remaining.flatMap(letter=>(realmName==='river'?RIVER_LETTER_LOCATIONS:env.world?env.world.locations:FOREST_LETTER_LOCATIONS)[letter].map(([id,xx])=>({letter,id,x:xx,y:height(P[id],xx)-44})));
 orbHits=[];collect=null;lastWrongTap=null;status('Find the sound')
}
function take(o){
 if(!orbs.includes(o)||finished)return;
 if(bridgeMode){takeBridgeStone(o);return}
 if(wordMode){takeWordLetter(o);return}
 const target=sounds[round],correct=o.letter===target,now=performance.now();
 collect=null;
 // C and K share the same /k/ recording; show the expected glyph again
 // without taking away growth for a genuinely equivalent sound.
 if(!correct&&letters[o.letter].id===letters[target].id){status('Find '+target);showMission();return}
 if(!correct&&lastWrongTap?.orb===o&&now-lastWrongTap.time<1000)return;
 if(!earnedExplore)rewardAnswer(realmName,1,round,0,String(round),o.letter,target);
 previous=stage;
 if(correct){round++;stage=growthStageForRound(round);orbs=orbs.filter(a=>a.letter!==target);lastWrongTap=null}
 else{stage=Math.max(0,stage-wrongStageStep);lastWrongTap={orb:o,time:now}}
 wave={x:o.x,y:o.y,start:now,correct,extent:clamp(Math.max(W/S,H/S)*.94,480,950)};if(previous!==stage)tiles.clear();soundscape.setForestGrowth(stage);
 soundscape.play(correct?(round===TOTAL?'forest-complete':'forest-orb'):'forest-wither');saveForest();
 if(correct){
  if(round===TOTAL){complete(true);return}
  active=false;pending=null;tx=x;status(growthNames[stage]);nextMissionTimer=setTimeout(()=>{nextMissionTimer=0;spawn();showMission()},950)
 }else{status('Try again');try{navigator.vibrate?.([45,30,65])}catch{}clearTimeout(wrongHearTimer);const missedRound=round;wrongHearTimer=setTimeout(()=>{wrongHearTimer=0;if(active&&!finished&&round===missedRound)hear()},430)}
}

function takeBridgeStone(o){
 if(bridgeReady()||portalRoute||finished||round>=TOTAL||bridgeCollected.includes(o.brick))return;
 const correct=!o.decoy&&o.brick===currentBridgeStone(round,bridgeCollected,bridgePlaced)?.brick;
 collect=null;lastWrongTap=null;orbs=[];pending=null;tx=x;
 if(correct){bridgeCollected.push(o.brick);round++}
 else bridgeHeldWrong={letter:o.letter,brick:o.brick};
 // Gathering a block is not an answer yet. Every block feels identical
 // until it is tried at the bridge. No cue gives away the right choice.
 soundscape.play('tap',1);saveForest();
 if(bridgeTutorial==='find'){bridgeTutorial='carry';bridgeTutorialCaption('Carry it to the bridge','돌을 다리로 가져가요');status(bridgeProgressMessage());playClip(BRIDGE_DELIVERY);goPortal();return}
 bridgeGuideUntil=performance.now()+5000;status(bridgeProgressMessage());playClip(BRIDGE_DELIVERY)
}
function depositBridge(){
 if(!bridgeReady()||portalDeposit||on!==0||Math.abs(x-BRIDGE_DOCK)>45)return;
 if(bridgeHeldWrong){rejectBridgeStone();return}
 portalDeposit=true;portalRoute=false;active=false;tx=x;pending=collect=null;bridgePanX=BRIDGE_DOCK;
 const index=bridgePlaced,pos=BRIDGE_START+(BRIDGE_END-BRIDGE_START)*(index+.5)/TOTAL;
 const flight=reduceStory?260:Math.min(1350,620+Math.abs(pos-x)*.52),grow=reduceStory?400:1150;
 const anim=bridgeBuildAnim={index,brick:bridgeCollected[index],start:performance.now(),fromX:x-face*30,fromY:y-39,toX:pos,flight,grow,returnAt:flight+grow,returnMs:reduceStory?250:750};
 if(bridgeTutorial){bridgeTutorial='place';bridgeTutorialCaption('Watch the bridge grow','다리가 자라는 모습을 보세요');bridgeTutorialCard.querySelector('button').hidden=true}
 status('Building the bridge');
 const next=()=>{
  nextMissionTimer=0;bridgeBuildAnim=null;portalDeposit=false;active=true;
  if(bridgeTutorial){rememberBridgeTutorial();clearBridgeTutorial()}
  spawn();if(bridgePlaced===TOTAL){status('Cross the bridge');playClip(BRIDGE_READY)}else showMission()
 };
 nextMissionTimer=setTimeout(()=>{
  if(bridgeBuildAnim!==anim||!portalDeposit)return;
  if(!earnedExplore)rewardAnswer(realmName,1,index,0,String(index),bridgeRounds[index].team,bridgeRounds[index].team,1,!!bridgeTutorial);
  bridgePlaced=index+1;stage=growthStageForRound(bridgePlaced);tiles.clear();soundscape.setForestGrowth(stage);bridgePanX=pos;
  wave={x:pos,y:1000,start:performance.now(),correct:true,extent:300};soundscape.play('forest-orb');saveForest();status('Vines growing');
  // Finish the visible tendrils and settle the camera before continuing.
  nextMissionTimer=setTimeout(()=>{
   if(bridgeBuildAnim!==anim)return;
   if(bridgeTutorial){
    rememberBridgeTutorial();bridgeTutorialCaption('One stone placed!','첫 번째 돌 완성!');
    nextMissionTimer=setTimeout(()=>{bridgeTutorialCaption('Your turn!','이제 네 차례야!');nextMissionTimer=setTimeout(next,1600)},1500);
   }else next();
  },grow+anim.returnMs)
 },flight)
}
// A wrong block is tested at the abutment, not at pickup. The stone
// slides out, breaks against the lip, and falls into the water without
// changing mission progress or the parts already laid.
function rejectBridgeStone(){
 if(!bridgeHeldWrong||portalDeposit)return;
 if(!earnedExplore)rewardAnswer(realmName,1,bridgePlaced,0,String(bridgePlaced),bridgeHeldWrong.letter,bridgeRounds[bridgePlaced].team);
 portalDeposit=true;portalRoute=false;active=false;pending=collect=null;tx=x;
 bridgePanX=BRIDGE_START+18;bridgeCrumble={...bridgeHeldWrong,start:performance.now(),sounded:false,splashed:false};
 status('Testing the stone');
 nextMissionTimer=setTimeout(()=>{
  nextMissionTimer=0;bridgeCrumble=null;bridgeHeldWrong=null;portalDeposit=false;active=true;
  saveForest();spawn();showMission()
 },2420)
}
function drawBridgeCrumble(g,t){
 if(!bridgeCrumble)return;
 const c=bridgeCrumble,ms=Math.max(0,t-c.start),p=clamp(ms/380,0,1);
 const X=BRIDGE_START+18,Y=1005;
 if(ms<380){
  g.save();g.translate(BRIDGE_DOCK+(X-BRIDGE_DOCK)*p,968+(Y-968)*p);g.rotate(p*.48);drawBridgeStone(g,{x:0,y:0,letter:c.letter,brick:c.brick},t);g.restore();return
 }
 if(!c.sounded){c.sounded=true;status('Try another stone');soundscape.play('forest-wither');try{navigator.vibrate?.([45,30,60])}catch{}wave={x:X,y:Y,start:t,correct:false,extent:340}}
 const u=(ms-380)/1000,fall=Math.min(465,140*u+330*u*u);
 for(let i=0;i<16;i++){
  const dx=Math.sin(i*2.399)*28,drift=Math.cos(i*3.18)*42*u,xx=X+dx+drift+16*u,yy=Y+fall+Math.cos(i*1.8)*13;
  if(yy>1470)continue;
  const size=4+(i%4)*2.4;g.save();g.translate(xx,yy);g.rotate(i*.77+u*(i%2?4:-3));g.globalAlpha=1-clamp((u-1.1)*1.3,0,.8);g.fillStyle=['#c79a70','#d8b183','#a56e54','#e7cca2'][i%4];g.beginPath();g.moveTo(-size,-size*.6);g.lineTo(size*.75,-size);g.lineTo(size,size*.52);g.lineTo(-size*.2,size);g.lineTo(-size,size*.3);g.closePath();g.fill();g.restore()
 }
 if(fall>=415){
  if(!c.splashed){c.splashed=true;soundscape.play('splash')}
  const v=clamp((u-0.92)/.7,0,1);g.save();g.globalAlpha=(1-v)*.8;g.strokeStyle='#d6f6e8';g.lineWidth=2.4;g.beginPath();g.ellipse(X+22,1472,10+v*48,3+v*12,0,0,Math.PI*2);g.stroke();for(let i=0;i<7;i++){const ang=Math.PI+i*Math.PI/6;g.fillStyle='#bce9e0';g.beginPath();g.arc(X+22+Math.cos(ang)*v*50,1472-Math.sin(i*Math.PI/6)*v*(1-v)*115,2.2,0,Math.PI*2);g.fill()}g.restore()
 }
}
function takeWordLetter(o){
 if(wordReady()||portalRoute||finished)return;
 const target=sounds[round],idx=round-wordStart(),now=performance.now();
 collect=null;
 if(o.letter!==target||(!env.wordSet&&o.slot!==idx)){
  if(lastWrongTap?.orb===o&&now-lastWrongTap.time<900)return;
  if(!earnedExplore&&frozenScored&&o.letter!==target)rewardAnswer(realmName,1,wordDone,idx,currentWord(),o.letter,target,currentUnits().length);
  lastWrongTap={orb:o,time:now};wave={x:o.x,y:o.y,start:now,correct:false,extent:420};
  soundscape.play('forest-wither');try{navigator.vibrate?.([35,25,45])}catch{}status('Try again');
  clearTimeout(wrongHearTimer);wrongHearTimer=setTimeout(hearSound,420);return
 }
 if(!earnedExplore&&frozenScored)rewardAnswer(realmName,1,wordDone,idx,currentWord(),o.letter,target,currentUnits().length);
 if(env.wordSet){wordTaken.push(o.slot);resetWordGuide()}round++;orbs=orbs.filter(a=>a!==o);lastWrongTap=null;wordHintUntil=0;wordHintNext=now+15000;
 wave={x:o.x,y:o.y,start:now,correct:true,extent:430};soundscape.play('forest-orb');saveForest();
 if(wordReady()){returning=true;orbs=[];status('Bring the word to the portal');playClip(huntWordAudio(currentWord()));}
 else {status(focusHunt||!env.letterNames?'Find the next sound':'Find the next letter');clearTimeout(wrongHearTimer);wrongHearTimer=setTimeout(hearSound,500)}
}
function goPortal(){
 if(!active||finished||!deliveryReady()||jump||ferryRide||portalDeposit||portalRoute)return;
 if(on===deliveryId()&&Math.abs(x-deliveryX())<45){if(bridgeMode)depositBridge();else depositWord();return}
 portalRoute=true;pending=collect=null;tx=x;status(bridgeMode?'Returning to the bridge':'Returning to the portal');advancePortal()
}
function advancePortal(){
 if(!portalRoute||jump||ferryRide||pending||Math.abs(tx-x)>1)return;
 if(on===deliveryId()){if(Math.abs(x-deliveryX())>2)tx=deliveryX();else{portalRoute=false;if(bridgeTutorial==='carry'){depositBridge();return}status(bridgeMode?'Tap the bridge foundation':'Tap the portal to open it')}return}
 const edge=(deliveryId()===0?routeToGround(on,transportLinks()):routeToDock(on,deliveryId(),transportLinks()))[0];if(!edge){portalRoute=false;status('Jump down to the portal');return}
 pending={...edge,y:height(P[edge.to],edge.x)};tx=edge.from;
}
// Only Sky supplies stage-local docks. Use exactly the shared graph and
// transport movement, never a teleport through an unearned tier.
function routeToDock(from,goal,graph){const q=[[from,[]]],seen=new Set([from]);while(q.length){const [id,route]=q.shift();if(id===goal)return route;for(const [a,b,ax,bx] of graph){const step=a===id?{to:b,from:ax,x:bx}:b===id?{to:a,from:bx,x:ax}:null;if(!step||seen.has(step.to))continue;seen.add(step.to);q.push([step.to,[...route,step]])}}return []}
function depositWord(){
 const gate=wordGate();if(!wordReady()||portalDeposit||on!==gate.id||Math.abs(x-gate.x)>45)return;
 portalDeposit=true;portalRoute=false;active=false;pending=collect=null;tx=x;
 const spoken=currentWord();wordDone++;wordTaken=[];returning=false;previous=stage;stage=Math.round(wordDone*13/words.length);
 tiles.clear();soundscape.setForestGrowth(stage);wave={x:gate.x,y:gate.y-85,start:performance.now(),correct:true,extent:850};soundscape.play(wordDone===words.length?'forest-complete':'forest-orb');
 status('Word restored');playClip(huntWordAudio(spoken));saveForest();
 nextMissionTimer=setTimeout(()=>{portalDeposit=false;if(wordDone===words.length){complete(true)}else{spawn();if(storyEnabled&&env.transitions?.[wordDone])startStory('sky-'+wordDone);else showMission()}},1700)
}
// Keep the clear, tappable orb and label size when the portrait camera widens.
function orbDrawScale(o){return (focusHunt&&W<H?Math.max(1,22/(25*S)):1)*(env.syllables?1.42:focusHunt&&o.letter.length>1?1.20:1)}
function drawOrbs(t){orbHits=[];for(const o of orbs){const yy=bridgeMode?o.y:o.y+Math.sin(t/620+o.x)*3,scale=orbDrawScale(o),margin=Math.max(50,48*scale);if(o.x<cx-margin||o.x>cx+W/S+margin||yy<cy-margin||yy>cy+H/S+margin)continue;if(bridgeMode){drawBridgeStone(g,o,t);orbHits.push({o,sx:(o.x-cx)*S,sy:(yy-cy)*S});continue}g.save();if(scale!==1){g.translate(o.x,yy);g.scale(scale,scale);g.translate(-o.x,-yy)}const halo=g.createRadialGradient(o.x,yy,8,o.x,yy,48);halo.addColorStop(0,'#65e5df35');halo.addColorStop(.5,'#53d6db20');halo.addColorStop(1,'#55f5ff00');g.fillStyle=halo;g.beginPath();g.arc(o.x,yy,48,0,Math.PI*2);g.fill();const grad=g.createRadialGradient(o.x,yy+5,2,o.x,yy,26);grad.addColorStop(0,wordMode?'#3b9caedc':'#76e3db88');grad.addColorStop(.55,wordMode?'#286a8cdb':'#3fa9bb66');grad.addColorStop(1,wordMode?'#1b5976ba':'#70d7df33');g.fillStyle=grad;g.beginPath();g.arc(o.x,yy,25,0,Math.PI*2);g.fill();g.strokeStyle='#9be9e77a';g.lineWidth=1.2;g.stroke();for(let j=0;j<7;j++){const angle=t/2200+j*2.399+o.x,rr=29+j%3*5;g.globalAlpha=.25+.35*(.5+.5*Math.sin(t/650+j));g.fillStyle='#b8fff0';g.beginPath();g.arc(o.x+Math.cos(angle)*rr,yy+Math.sin(angle)*rr,1+j%2*.65,0,Math.PI*2);g.fill()}g.globalAlpha=1;g.fillStyle='#d9fff3';g.shadowColor='#65e5df';g.shadowBlur=5;g.font='600 '+(env.syllables?Math.min(23,74/o.letter.length):focusHunt&&o.letter.length>2?'23':focusHunt&&o.letter.length>1?'26':'30')+'px Poppins, Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';if(!traceEnabled||!drawHandwrittenGlyph(g,o.letter,o.x,yy))g.fillText(o.letter,o.x,yy);g.restore();orbHits.push({o,sx:(o.x-cx)*S,sy:(yy-cy)*S})}}
function resize(){W=field.clientWidth;H=field.clientHeight;const standardScale=clamp(H/650,.55,1.5);
 // The three expansion hunts are free exploration with widely spaced sites.
 // In portrait, frame about one island/rock face rather than a 300px sliver.
 // Keep the vertical view within the authored world and preserve the old
 // scale in landscape and every other realm.
 S=focusHunt&&W<H?Math.min(standardScale,Math.max(.55,W/570,H/(WORLD_HEIGHT-WORLD_MIN_Y))):standardScale;const d=Math.min(devicePixelRatio,2);canvas.width=W*d;canvas.height=H*d;g.setTransform(d,0,0,d,0,0);actor.style.setProperty('width',54*S+'px','important');actor.style.setProperty('height',54*S+'px','important');if(bridgeMode)cx=areaCameraX(x);else if(focusHunt&&!storyActive){cx=areaCameraX(x);cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))}}new ResizeObserver(resize).observe(field);resize();
function exits(){return links.filter(([a,b])=>platformEnabled(a)&&platformEnabled(b)).flatMap(([a,b,ax,bx])=>a===on?[{to:b,from:ax,x:bx,y:height(P[b],bx)}]:b===on?[{to:a,from:bx,x:ax,y:height(P[a],ax)}]:[])}
// Double-tap a real, visible walkable surface to jump directly there.
// A single tap still walks/collects/uses the existing glowing waypoints.
let lastBranchTap=null;
function beginJump(p){
 const crossing=transportEdge(on,p.to);if(crossing){beginTransport(crossing);return}
 if(!normalJumpAllowed(on,p.to)){pending=collect=null;tx=x;status('Use the lift');return}
 pending=null;collect=null;lastBranchTap=null;tx=x;face=Math.sign(p.x-x)||face;if(magicMode)magicLiftHeld=false;
 const magicPower=magicMode?magicPowerForJump(on,p.to,round):'';soundscape.play('jump');jump={...p,magicPower,charged:false,ax:x,ay:y,u:0,d:magicPower==='glide'?2.6:magicPower==='lift'?2.3:clamp(.65+Math.hypot(p.x-x,p.y-y)/550,.75,p.distance!=null?1.75:1.55),h:magicPower==='glide'?83:magicPower==='lift'?26:clamp(55+Math.abs(p.x-x)*.18,65,150)}
}
function branchDestination(px,py,orb){
 const wx=cx+px/S,wy=cy+py/S,candidates=[];
 for(let id=0;id<P.length;id++){
  if(id===on||!normalJumpAllowed(on,id)||!platformEnabled(id)||magicMode&&!magicCanTraverse(on,id,round,magicCubeSolved))continue;
  const p=P[id],xx=clamp(orb?.id===id?orb.x:wx,p.a+18,p.b-18),yy=height(p,xx),dx=xx-x,dy=yy-y;
  const power=magicMode?magicPowerForJump(on,id,round):'';if(Math.abs(dx)>(power==='glide'?1050:520)||dy< -405||dy>560)continue;
  const sx=(xx-cx)*S,sy=(yy-cy)*S;
  if(sx<0||sx>W||sy<0||sy>H)continue;
  const distance=orb?.id===id?0:Math.hypot((xx-wx)*S,(yy-wy)*S);
  if(distance<=43)candidates.push({to:id,from:x,x:xx,y:yy,distance})
 }
 return candidates.sort((a,b)=>a.distance-b.distance)[0]
}
// A tap in the space underneath the current ledge means "go down."
// Search real reachable surfaces even beyond the camera, not just visible
// landing points. Prefer the first ledge in the requested vertical column.
function findDropSurface(platforms,height,on,x,y,wx,wy,threshold,enabled=()=>true){
 if(on===0||!platforms[on]||Math.abs(wx-x)>520)return null;
 const p=platforms[on],at=Math.max(p.a+18,Math.min(p.b-18,wx));
 if(wy-height(p,at)<threshold)return null;
 const candidates=[];
 for(let id=0;id<platforms.length;id++){
  if(id===on||!enabled(id))continue;
  const shelf=platforms[id],xx=Math.max(shelf.a+18,Math.min(shelf.b-18,wx)),yy=height(shelf,xx);
  const dy=yy-y,dx=Math.abs(xx-x),miss=Math.abs(xx-wx);
  if(dy<38||dy>560||dx>520||miss>220)continue;
  // Prefer a ledge straight below the finger; choose the nearest lower
  // ledge in that column rather than falling past several stories.
  const score=dy+miss*3.5+Math.abs(yy-wy)*.06;
  candidates.push({to:id,from:x,x:xx,y:yy,distance:score,drop:true});
 }
 return candidates.sort((a,b)=>a.distance-b.distance)[0]||null;
}
function dropDestination(px,py){
 return findDropSurface(P,height,on,x,y,cx+px/S,cy+py/S,Math.max(38,48/S),id=>normalJumpAllowed(on,id)&&platformEnabled(id)&&(!magicMode||magicCanTraverse(on,id,round,magicCubeSolved)));
}
function currentBranchDistance(px,py){const p=P[on],xx=clamp(cx+px/S,p.a+18,p.b-18);return Math.hypot((xx-cx)*S-px,(height(p,xx)-cy)*S-py)}
function directSurfaceVisible(only=null){
 for(let id=0;id<P.length;id++){
  if(id===on||!normalJumpAllowed(on,id)||!platformEnabled(id)||only!==null&&id!==only||magicMode&&!magicCanTraverse(on,id,round,magicCubeSolved))continue;
  const reach=magicMode&&magicPowerForJump(on,id,round)==='glide'?1050:520,p=P[id],l=Math.max(p.a+18,cx+22/S,x-reach),r=Math.min(p.b-18,cx+(W-22)/S,x+reach);
  if(r<l)continue;
  for(const xx of [l,(l+r)/2,r]){
   const yy=height(p,xx),sy=(yy-cy)*S;
   if(yy-y>=-405&&yy-y<=560&&sy>=95&&sy<=H-24)return true
  }
 }
 return false
}
function input(e){
 if(!active||portalRoute||portalDeposit||bridgeTutorial||ferryRide)return;
 const r=field.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,dist=q=>Math.hypot(px-q.sx,py-q.sy);
 if(magicMode&&e.type==='pointerdown'&&magicInput(cx+px/S,cy+py/S))return;
 if(jump||magicMode&&magicPush)return;
 const hit=targets.filter(t=>dist(t)<24).sort((a,b)=>dist(a)-dist(b))[0];
 if(e.type==='pointerdown'){
  if(deliveryReady()&&Math.hypot(cx+px/S-deliveryX(),cy+py/S-deliveryY())<85){goPortal();return}
  const now=performance.now(),hitOrb=orbHits.filter(q=>dist(q)<Math.max(24,(bridgeMode?34:focusHunt&&q.o.letter.length>1?34:27)*S,focusHunt&&W<H?25*orbDrawScale(q.o)*S:0)).sort((a,b)=>dist(a)-dist(b))[0];
  if(hit?.ferryDock||hit?.liftDock){lastBranchTap=null;pending=hit;collect=null;tx=hit.from;return}
  if(hitOrb&&hitOrb.o.id===on&&(!hit||dist(hitOrb)<dist(hit))){lastBranchTap=null;pending=null;collect=hitOrb.o;tx=collect.x;return}
  if(!hitOrb&&(ferries.length||lifts.length)){const wx=cx+px/S,wy=cy+py/S,dock=dockEdges().find(q=>Math.abs(wx-q.from)<82&&wy>=height(P[on],q.from)-(q.lift!==undefined?170:125)&&wy<=height(P[on],q.from)+48);if(dock){lastBranchTap=null;collect=null;pending=dock;tx=dock.from;status(dock.lift!==undefined?'Board the lift':'Board the boat');return}}
  const lifeHit=!hit&&(!directControls||!hitOrb)&&(env.world?env.world.interactLife:interactForestLife)(cx+px/S,cy+py/S,stage);
  if(lifeHit){lastBranchTap=null;pending=collect=null;tx=x;soundscape.play(bridgeMode&&typeof lifeHit==='string'?lifeHit:'tap',.7);return}
  if(!hit){
   const dest=branchDestination(px,py,hitOrb?.o);
   if(directControls){
    if(dest&&(hitOrb?dest.to===hitOrb.o.id:dest.distance+5<currentBranchDistance(px,py))){beginJump(dest);if(!finished)status(bridgeMode?bridgeProgressMessage():'Find the sound');return}
    if(hitOrb){if(!finished)status('Move closer');return}
    const down=dropDestination(px,py);if(down){beginJump(down);if(!finished)status('Jumping down');return}
    // Other empty-space taps walk along the current branch.
   }else if(dest){
    if(lastBranchTap&&lastBranchTap.to===dest.to&&now-lastBranchTap.time<=650&&Math.hypot(px-lastBranchTap.px,py-lastBranchTap.py)<=48){beginJump(dest);if(!finished)status(bridgeMode?bridgeProgressMessage():'Find the sound');return}
    lastBranchTap={to:dest.to,px,py,time:now};pending=collect=null;tx=x;if(!finished)status('Tap twice to jump');return
   }
   if(hitOrb){lastBranchTap=null;status(env.surface);return}
  }
  lastBranchTap=null
 }else if(lastBranchTap&&Math.hypot(px-lastBranchTap.px,py-lastBranchTap.py)>16)lastBranchTap=null;
 collect=null;
 if(hit){soundscape.play('tap',1);pending=hit;tx=hit.from;return}
 pending=null;tx=clamp(cx+px/S,P[on].a+18,magicMode&&round===TOTAL&&on===8&&!magicCubeSolved?MAGIC_SOCKETS[1].x-30:P[on].b-18)
}
field.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;field.setPointerCapture(e.pointerId);input(e)});
field.addEventListener('pointermove',e=>{if(e.isPrimary&&e.buttons&&!pending&&!jump&&!collect&&(!magicMode||!magicTask&&!magicPush))input(e)});
field.addEventListener('pointerup',()=>{if(magicMode)magicLiftHeld=false});field.addEventListener('pointercancel',()=>{lastBranchTap=null;if(magicMode)magicLiftHeld=false});
// Portrait cameras can hide every authored jump destination. If that
// happens, show one neutral edge arrow to the nearest ordinary waypoint.
function drawEdgeWaypoint(){
 if(!active||jump||ferryRide||(ferries.length||lifts.length)&&portalRoute||pending||collect||magicMode&&(magicTask||magicPush))return;
 const onward=magicMode?exits().find(q=>q.to===on+1):null;
 if(magicMode&&!finished&&!onward)return;
 if(directControls?directSurfaceVisible(onward?.to??null):targets.some(t=>t.sx>=23&&t.sx<=W-23&&t.sy>=95&&t.sy<=H-23))return;
 const route=onward||exits().sort((a,b)=>(Math.abs(a.from-x)+.32*Math.hypot(a.x-x,a.y-y))-(Math.abs(b.from-x)+.32*Math.hypot(b.x-x,b.y-y)))[0];if(!route)return;
 const ax=(route.x-cx)*S,ay=(route.y-17-cy)*S,sx=clamp(ax,28,W-28),sy=clamp(ay,116,H-28),angle=Math.atan2(ay-sy,ax-sx);
 g.save();g.translate(sx,sy);g.shadowBlur=9;g.shadowColor='#78d7cb';g.fillStyle='#223e50dd';g.strokeStyle='#a8e9d6';g.lineWidth=1.6;g.beginPath();g.arc(0,0,20,0,Math.PI*2);g.fill();g.stroke();g.rotate(angle);g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-7,-8);g.lineTo(3,0);g.lineTo(-7,8);g.stroke();g.restore();
 targets.push({...route,sx,sy,edge:true})
}
// When the target is off-screen, a brief directional hint helps children
// recover from a narrow viewport. Nothing is moved or automatically collected.
function drawWordHint(t){
 if(!wordMode||(!focusHunt&&wordDone===0)||!active||finished||wordReady()||storyActive||jump||ferryRide||portalRoute||(focusHunt&&(pending||collect||portalDeposit)))return;
 const o=orbs.find(a=>env.wordSet?a.letter===sounds[round]:a.slot===round-wordStart());
 if(!o)return;
 if(focusHunt){if(t>=wordGuideAfter){wordGuideAfter=Infinity;wordHintUntil=t+EXPANSION_HINT_DURATION}if(t>=wordHintUntil)return}
 // Point to the dock rather than an impossible jump when the needed letter
 // is across a transport edge directly reachable from this platform.
 let hintX=o.x,hintY=o.y+Math.sin(t/620+o.x)*3;
 if(focusHunt&&o.id!==on){const next=carryGuideStep({on,x,y,target:{id:o.id,x:o.x,y:o.y,orb:o,kind:'pickup'},links:transportLinks(),enabled:platformEnabled,height:(id,xx)=>height(P[id],xx)}),crossing=next?.kind==='jump'?transportEdge(on,next.to):null;if(crossing){hintX=crossing.from;hintY=height(P[on],hintX)-83}}
 const sx=(hintX-cx)*S,sy=(hintY-cy)*S;
 const margin=Math.max(30,30*S),top=Math.min(148,H*.38),bottom=H-margin;
 const visible=sx>=margin&&sx<=W-margin&&sy>=top&&sy<=bottom;
 if(!focusHunt){if(t>=wordHintNext){if(!env.wordSet&&!visible){wordHintUntil=t+3500}wordHintNext=t+16000}if(t>=wordHintUntil)return;}
 g.save();g.shadowColor='#a4efd7';g.shadowBlur=8;g.strokeStyle='#c1ffdf';g.lineWidth=2;
 if(visible){
  g.globalAlpha=.65+.3*Math.sin(t/190);g.beginPath();g.arc(sx,sy,(30+3*Math.sin(t/190))*S,0,Math.PI*2);g.stroke()
 }else{
  const px=clamp(sx,margin,W-margin),py=clamp(sy,top,bottom),a=Math.atan2(sy-py,sx-px);
  g.translate(px,py);g.fillStyle='#204153ef';g.beginPath();g.arc(0,0,22,0,Math.PI*2);g.fill();g.stroke();
  g.fillStyle='#eafff2';g.beginPath();g.moveTo(0,-8);g.lineTo(6,0);g.lineTo(0,8);g.lineTo(-6,0);g.closePath();g.fill();
  g.rotate(a);g.fillStyle='#c1ffdf';g.beginPath();g.moveTo(29,0);g.lineTo(17,-8);g.lineTo(17,8);g.closePath();g.fill()
 }
 g.restore()
}
// Geometry is painted in world coordinates and cached in bounded reusable
// raster chunks. Keep movement/waypoint geometry independent of artwork.
const TILE=512,MAX_TILES=48,tiles=new Map(),bankSplash=createBankSplash();
const scenery=env.world?env.world.createScenery():createForestScenery(P,height);
// Foreground art is a mask on the sprite, not a rectangular repaint
// of the scene. Orbs, ripples, particles and foliage already drawn behind
// the sprite therefore stay intact even when all three intersect.
function clearActorCover(){actorCover.hidden=true;actor.style.opacity=''}
function renderActorCover(){
 const to=jump?.to;
 if(!soundStarted||!scenery.coverNear(x,y,on,to)){clearActorCover();return}
 const source=actor.querySelector('canvas:not([hidden]),img:not([hidden])');
 const sw=source?.naturalWidth??source?.width,sh=source?.naturalHeight??source?.height;
 if(!source||!sw||!sh||!coverG||!depthG){clearActorCover();return}
 const size=54*S,d=Math.min(devicePixelRatio,2),pixels=Math.ceil(size*d);
 if(actorCover.width!==pixels||actorCover.height!==pixels){actorCover.width=actorCover.height=pixels;depthMask.width=depthMask.height=pixels}
 if(depthMask.width!==pixels||depthMask.height!==pixels){depthMask.width=depthMask.height=pixels}
 actorCover.style.width=actorCover.style.height=size+'px';
 const left=x-27,top=y-54*.9656;
 actorCover.style.left=(left-cx)*S+'px';actorCover.style.top=(top-cy)*S+'px';
 const k=pixels/54;
 // Render the original foreground silhouettes into the tiny alpha mask.
 depthG.setTransform(1,0,0,1,0,0);depthG.globalCompositeOperation='source-over';depthG.clearRect(0,0,pixels,pixels);
 depthG.setTransform(k,0,0,k,-left*k,-top*k);
 scenery.actorForeground(depthG,storyActive&&storyKind==='intro'?0:stage,x,y,on,to);
 if(wordMode&&Math.abs(x-PORTAL_X)<125&&y>=PORTAL_Y-210)clearPortalDepth(depthG);
 // Draw the current frame at its exact DOM size, mirrored around its own
 // center. Subtract ONLY the foreground alpha from this frame.
 coverG.setTransform(1,0,0,1,0,0);coverG.globalCompositeOperation='source-over';coverG.clearRect(0,0,pixels,pixels);
 const fit=Math.min(pixels/sw,pixels/sh),dw=sw*fit,dh=sh*fit;
 coverG.save();if(face<0){coverG.translate(pixels,0);coverG.scale(-1,1)}
 coverG.drawImage(source,(pixels-dw)/2,(pixels-dh)/2,dw,dh);coverG.restore();
 coverG.globalCompositeOperation='destination-out';coverG.drawImage(depthMask,0,0);
 coverG.globalCompositeOperation='source-over';
 actor.style.opacity='0';actorCover.hidden=false;
}

// Optional per-realm foreground contact FX. Only worlds with a water contact
// hook allocate a tiny transparent sprite-sized canvas; navigation is untouched.
let actorWaterCanvas=null,actorWaterG=null,wetContact=false,lastWaterSound=-1e9;
function renderActorWater(t){
 const world=env.world,contact=world?.waterContact&&world?.drawActorWaterSplash&&soundStarted&&active&&!storyActive&&!finalePhase?world.waterContact(x,y,on):0;
 if(!(contact>0.08)){wetContact=false;if(actorWaterCanvas)actorWaterCanvas.hidden=true;return}
 if(!wetContact&&t-lastWaterSound>750){soundscape.play('splash',.68);lastWaterSound=t}wetContact=true;
 if(!actorWaterCanvas){actorWaterCanvas=document.createElement('canvas');actorWaterCanvas.className='realm-actor-water';actorWaterCanvas.setAttribute('aria-hidden','true');actorWaterCanvas.style.cssText='position:absolute;z-index:7;pointer-events:none;';field.append(actorWaterCanvas);actorWaterG=actorWaterCanvas.getContext('2d')}
 if(!actorWaterG)return;
 const width=108,height=94,dpr=Math.min(devicePixelRatio||1,1.5),k=S*dpr,ww=Math.max(1,Math.ceil(width*k)),hh=Math.max(1,Math.ceil(height*k));
 if(actorWaterCanvas.width!==ww||actorWaterCanvas.height!==hh){actorWaterCanvas.width=ww;actorWaterCanvas.height=hh}
 actorWaterCanvas.hidden=false;actorWaterCanvas.style.width=width*S+'px';actorWaterCanvas.style.height=height*S+'px';actorWaterCanvas.style.left=(x-width*.5-cx)*S+'px';actorWaterCanvas.style.top=(y-78-cy)*S+'px';
 actorWaterG.setTransform(1,0,0,1,0,0);actorWaterG.clearRect(0,0,ww,hh);actorWaterG.setTransform(k,0,0,k,width*.5*k,78*k);
 world.drawActorWaterSplash(actorWaterG,t,contact,face,!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
}

function drawStatic(layer,l,t,r,b){scenery(g,layer,l,t,r,b,storyActive&&storyKind==='intro'?0:stage)}
function drawChunks(layer,x,y){const right=x+W/S,bottom=y+H/S;for(let iy=Math.floor(y/TILE);iy<=Math.floor(bottom/TILE);iy++)for(let ix=Math.floor(x/TILE);ix<=Math.floor(right/TILE);ix++){const key=layer+':'+ix+':'+iy;let tile=tiles.get(key);if(tile){tiles.delete(key);tiles.set(key,tile)}else{tile=document.createElement('canvas');tile.width=tile.height=TILE;const main=g;g=tile.getContext('2d');try{g.translate(-ix*TILE,-iy*TILE);drawStatic(layer,ix*TILE,iy*TILE,(ix+1)*TILE,(iy+1)*TILE)}finally{g=main}tiles.set(key,tile);while(tiles.size>MAX_TILES){const oldest=tiles.keys().next().value;tiles.delete(oldest)}}g.drawImage(tile,ix*TILE,iy*TILE)}}
let raf=0;function schedule(){if(!document.hidden&&!raf)raf=requestAnimationFrame(render)}document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;last=0}else{if(focusHunt&&active){wordHintUntil=0;if(wordGuideAfter!==Infinity)resetWordGuide()}else if(env.wordSet&&active&&wordDone===0)resetWordGuide();schedule()}});
function render(t){raf=0;let dt=Math.min(.04,(t-(last||t))/1000);last=t;let walking=false,landed=false;if(storyActive){walking=storyMotion(t)}else if(bridgeEntrance){walking=bridgeEntranceMotion(t);cx+=(areaCameraX(x)-cx)*Math.min(1,dt*5);cy+=(clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))-cy)*Math.min(1,dt*4)}else if(active){if(ferryRide){moveTransport(dt)}else if(jump){const glide=magicMode&&jump.magicPower==='glide',lift=magicMode&&jump.magicPower==='lift',stop=!jump.charged&&!finished?(glide?.5:lift&&!magicLiftHeld?Math.max(.34,jump.u):1):1;const prevU=jump.u;jump.u=Math.min(stop,jump.u+dt/jump.d);if(glide&&prevU<.5&&jump.u===.5&&!jump.charged&&!finished)magicNote('Tap the wind ring to boost!');if(lift&&prevU<.34&&jump.u===.34&&!jump.charged&&!finished)magicNote('Hold anywhere — ride the wind up!');if(lift&&jump.u>=.84&&!jump.charged){jump.charged=true;magicLiftHeld=false;if(!finished)magicNote(magicTravelPrompt())}let u=clamp((jump.u-.1)/.8,0,1);x=jump.ax+(jump.x-jump.ax)*u;y=jump.ay+(jump.y-jump.ay)*u-jump.h*4*u*(1-u);if(jump.u===1){on=jump.to;x=jump.x;y=height(P[on],x);tx=x;jump=null;landed=true;soundscape.play(on===0&&(env.world?.bankWetness?.(x,y,stage)||0)>.18?'splash':'land')}}else{let dx=tx-x;walking=Math.abs(dx)>1;if(walking){face=Math.sign(dx);x+=face*Math.min(Math.abs(dx),dt*210);y=height(P[on],x);if(t>=nextStepSound){soundscape.play('run');nextStepSound=t+310}}else if(collect){take(collect)}else if(pending){beginJump(pending)}else if((wordMode||bridgeMode)&&portalRoute){advancePortal()}}if(magicMode){magicCheckArrival();if(landed)saveForest()}if(bridgeMode&&bridgePlaced===TOTAL&&on===BRIDGE_BANK_ID&&!jump){if(bridgeArea==='bridge'&&x>=BRIDGE_GOAL-65&&(!finished||face>0))beginBridgeEntrance(1);else if(bridgeCrossed&&bridgeArea==='oasis'&&x<=BRIDGE_GOAL+65&&face<0)beginBridgeEntrance(-1)}cx+=(areaCameraX(x)-cx)*Math.min(1,dt*5);cy+=(clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))-cy)*Math.min(1,dt*4)}
if(bridgeMode&&portalDeposit&&!storyActive){if(bridgeBuildAnim){const a=bridgeBuildAnim,p=bridgeStoneMotion(a,t),back=clamp((t-a.start-a.returnAt)/a.returnMs,0,1),ease=back*back*(3-2*back);bridgePanX=p.x+(BRIDGE_DOCK-p.x)*ease}cx+=(areaCameraX(bridgePanX,.57)-cx)*Math.min(1,dt*5);if(bridgeCrumble){const elapsed=t-bridgeCrumble.start,u=clamp((elapsed-380)/1100,0,1),back=clamp((elapsed-1750)/600,0,1);const fy=1000+465*u*(1-back);cy+=(clamp(fy-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S))-cy)*Math.min(1,dt*4)}}
let bg=g.createLinearGradient(0,0,0,H);const enchantedSky=bridgeMode&&bridgeArea==='oasis';bg.addColorStop(0,enchantedSky?'#514f78':env.world?(env.world.skyTopStages?.[storyActive&&storyKind==='intro'?0:stage]||env.world.skyTop):'#25244d');bg.addColorStop(.48,enchantedSky?'#a2809a':env.world?(env.world.skyMiddleStages?.[storyActive&&storyKind==='intro'?0:stage]||env.world.skyMiddle):'#416d80');bg.addColorStop(1,enchantedSky?'#d9b39b':(env.world?env.world.sky:skyColors)[storyActive&&storyKind==='intro'?0:stage]);g.fillStyle=bg;g.fillRect(0,0,W,H);g.save();g.scale(S,S);for(let layer=0;layer<3;layer++){g.save();const lx=cx*(.18+layer*.19),ly=cy*(.13+layer*.18);g.translate(-lx,-ly);drawChunks(layer,lx,ly);g.restore()}g.translate(-cx,-cy);
drawChunks(3,cx,cy);
const wet=on===0?(env.world?.bankWetness?.(x,y,stage)||0):0,snow=env.world?.snowDepth?.(on,x,y,stage)||0;
bankSplash.update(dt,{x,y,depth:wet,snow,walking,landed,face,enabled:!!env.world&&active&&!storyActive&&!jump&&!ferryRide&&(on===0||snow>.12)});
bankSplash.draw(g,cx,cy,cx+W/S,cy+H/S);
(env.world?env.world.drawLife:drawForestLife)(g,storyActive&&storyKind==='intro'?0:stage,t,cx,cy,W/S,H/S);
if(ferries.length)env.world.drawFerries?.(g,storyActive&&storyKind==='intro'?0:stage,t,cx,cy,W/S,H/S,ferryRide?{id:ferryRide.ferry,x:ferryRide.travelX,direction:ferryRide.direction,active:true}:{active:false});
if(lifts.length)env.world.drawLifts?.(g,storyActive&&storyKind==='intro'?0:stage,t,cx,cy,W/S,H/S,ferryRide?.lift!==undefined?{id:ferryRide.lift,x:ferryRide.travelX,y:ferryRide.travelY,direction:ferryRide.direction,progress:ferryRide.u,active:true,wordDone,unlocked:true}:{active:false,wordDone,unlocked:lifts.some(liftUnlocked)});
if(magicMode&&soundStarted&&!storyActive){drawMagicQuest(g,round,magicPhase,t,cx,cy,W/S,H/S,magicHeld,magicCubeX,magicCubeSolved,magicCubeSelected||!!magicPush);if(jump&&(jump.magicPower==='glide'||jump.magicPower==='lift')&&!jump.charged&&jump.u>=(jump.magicPower==='lift'?.34:.5)&&!finished)drawMagicAirRing(g,x,y-77,t,jump.magicPower);drawMagicTravel(g,x,y,face,jump,t,finished,magicHeld)}
if(bridgeMode){drawBridgeConstruction(g,bridgePlaced,cx,cy,W/S,H/S,t,bridgeBuildAnim,bridgeCollected);drawBridgeFlight(g,bridgeBuildAnim,t);drawBridgeCrumble(g,t);if(cx+W/S>BRIDGE_GOAL-75&&cx<BRIDGE_GOAL+75)drawOasisGate(g,BRIDGE_GOAL,bridgeGateAmount(t),t,bridgePlaced===TOTAL,bridgeArea==='oasis');if(active&&bridgeReady()&&!storyActive){g.save();g.translate(x-face*30,y-39+(walking?Math.sin(t/90)*2:0));g.scale(.56,.56);drawBridgeStone(g,{x:0,y:0,letter:bridgeHeldWrong?.letter||bridgeRounds[round-1].team,brick:bridgeHeldWrong?.brick||bridgeCollected.at(-1)},t);g.restore()}}
if(directControls&&jump){g.save();g.globalAlpha=.33*Math.sin(Math.PI*jump.u);g.strokeStyle='#adead4';g.lineWidth=2;g.beginPath();g.ellipse(jump.x,jump.y-2,18,4,0,0,Math.PI*2);g.stroke();g.restore()}
if(wordMode)(env.world?.drawPortal||drawPortal)(g,t,storyActive&&storyKind==='intro'?0:stage,!storyActive&&wordReady(),currentWord(),wordDone);if(storyActive){if(!wordMode)drawIntroSignal(t)}else if(soundStarted&&!finished)drawOrbs(t);if(wave&&!drawForestResonance(g,wave,t,stage))wave=null;if(finaleBurst)drawForestFinaleBurst(g,finaleBurst,t,bridgeMode?'river':realmName);targets=[];if(active&&!jump&&!ferryRide&&!directControls){for(const p of exits()){const yy=p.y-17,rad=13+2*Math.sin(t/450);if(p.x<cx-45||p.x>cx+W/S+45||yy<cy-45||yy>cy+H/S+45)continue;const halo=g.createRadialGradient(p.x,yy,1,p.x,yy,rad*2.7);halo.addColorStop(0,'#b9ffdf99');halo.addColorStop(.38,'#62ffd85c');halo.addColorStop(1,'#62ffd800');g.fillStyle=halo;g.beginPath();g.arc(p.x,yy,rad*2.7,0,Math.PI*2);g.fill();g.save();g.shadowColor='#76ffdb';g.shadowBlur=12;g.strokeStyle='#c9fff1';g.globalAlpha=.95;g.lineWidth=2.2;for(const rr of [rad,rad*.52]){g.beginPath();g.arc(p.x,yy,rr,0,Math.PI*2);g.stroke()}g.fillStyle='#d8fff0';g.beginPath();g.arc(p.x,yy,2.5,0,Math.PI*2);g.fill();g.restore();g.globalAlpha=1;targets.push({...p,sx:(p.x-cx)*S,sy:(yy-cy)*S})}}g.restore();drawEdgeWaypoint();drawTransportDockGuide();drawWordHint(t);drawCarryGuide(t);actor.style.left=(x-cx)*S+'px';const lift=finaleLift(t);actor.style.top=(y-cy-lift)*S+'px';actor.style.setProperty('--fox-facing',face);layoutFinalBubble(t,lift);runner.frame(jump?'jump':walking?'run':'idle',t/1000,jump?jump.u:undefined);if(ferryRide||(storyActive&&(storyKind==='outro'||storyIndex<storyScenes().length))||finalePhase)clearActorCover();else renderActorCover();renderActorWater(t);schedule()}schedule();
const snd=$('#sound');bindBunnyMute(snd,soundscape,()=>labelSound());function labelSound(){snd.setAttribute('aria-label',soundscape.muted?'Unmute music and effects':'Mute music and effects');snd.title=snd.getAttribute('aria-label')}labelSound();
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();releaseSpeech()}});
window.addEventListener('pagehide',()=>{if(storyActive){storyNarration.pause();clearTimeout(storyTimer)}audio.pause();releaseSpeech();soundscape.stop()});
window.addEventListener('pageshow',e=>{if(e.persisted&&soundStarted){startRealmAudio(stage);if(storyActive)finishStory()}});
$('#home').innerHTML=icon('home')+((wordMode&&!env.wordSet)||bridgeMode?'<span>Home</span>':'');$('#home').onclick=()=>location.assign('/students/phonics-genius/');$('#cover p').textContent=directControls?env.prompt:'Tap to walk, double-tap a branch to jump, and find the matching letter';if(earnedExplore)$('#go').textContent='Explore';
$('#go').onclick=()=>{if(earnedExplore){round=TOTAL;stage=13;wordDone=words.length;finished=true;soundStarted=true;startRealmAudio(13);$('#cover').hidden=true;active=true;panel.style.display='flex';orbs=[];collect=pending=jump=null;listenBtn.disabled=true;
 if(bridgeMode){bridgePlaced=TOTAL;bridgeCollected=[];for(const round of bridgeRounds){const b=bridgeStones.find(b=>b.letter===round.team&&!bridgeCollected.includes(b.brick));if(b)bridgeCollected.push(b.brick)}bridgeCrossed=true;bridgeArea='oasis';on=BRIDGE_BANK_ID;x=tx=OASIS_ARRIVAL;face=1}
 else{on=0;x=tx=START_X;face=1}
 y=height(P[on],x);cx=areaCameraX(x);cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));soundscape.setForestGrowth(13);tiles.clear();status(growthNames[13]);return}
if(bridgeMode&&round===0)bridgeStartAtDock();soundStarted=true;startRealmAudio(stage);$('#cover').hidden=true;active=true;panel.style.display='flex';if(endingPreview){round=TOTAL;stage=13;wordDone=words.length;finished=true;if(magicMode){magicCubeSolved=true;magicCubeX=MAGIC_SOCKETS[1].x;on=MAGIC_FINAL_PLATFORM;x=tx=MAGIC_GOAL}else if(bridgeMode){bridgePlaced=TOTAL;bridgeCollected=[];for(const q of bridgeRounds){const b=bridgeStones.find(b=>b.letter===q.team&&!bridgeCollected.includes(b.brick));bridgeCollected.push(b.brick)}bridgeCrossed=false;bridgeArea='bridge';finished=false;on=BRIDGE_BANK_ID;x=tx=BRIDGE_GOAL-65}else if(realmName==='sky'){const dock=wordGate();on=dock.id;x=tx=dock.x}else if(ferries.length){on=ferries[0].b;x=tx=ferries[0].bx}else{on=8;x=tx=1145}y=height(P[on],x);cx=areaCameraX(x);cy=clamp(y-H/S*.65,WORLD_MIN_Y,Math.max(WORLD_MIN_Y,WORLD_HEIGHT-H/S));soundscape.setForestGrowth(13);tiles.clear();if(bridgeMode)beginBridgeEntrance();else complete(true)}else if(finished){complete()}else{spawn();if(storyEnabled&&(round===0||storyPreview))startStory();else if(bridgeMode){beginBridgeRound()}else if(magicMode){beginMagicRound()}else if(wordMode&&wordReady()){active=true;if(env.wordSet)resetWordGuide();status('Bring the word to the portal')}else showMission()}};


export const lessonTargets=()=>wordMode?[...(env.focus||[]).map(f=>soundCard(f.id,f.label,f.example,huntWordAudio(f.example))),...words.map(w=>env.syllables?{...wordCard(w,huntWordAudio(w)),parts:unitsFor(w).map((text,i)=>({text,src:syllableClip(w,i)}))}:wordCard(w,huntWordAudio(w)))]:bridgeMode?[...new Map(bridgeRounds.map(q=>[q.team,soundCard(q.sound,q.team,q.word,wordAudio(q.word))])).values(),...bridgeRounds.map(q=>wordCard(q.word,wordAudio(q.word)))]:sounds.map(c=>letterCard(c));

