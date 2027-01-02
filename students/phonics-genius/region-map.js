import {mountHallOfFame,trophy} from './phonics-hall-of-fame.js?v=hall1';
import {hubRoute,changeHub,backHub,onNavigation,goAdventure} from './phonics-navigation.js?v=nav1';
import {createCarryGuide} from './carry-guide.js?v=journey3';
import {mountGardenAlbum} from './garden-album.js?v=nav1';
import {recordPractice} from './achievement-ledger.js?v=account1';
import {showSkillBook} from './skill-book.js?v=storylands1';
import {ORDER,isRealmOpen,isTest,passedRealms,PREVIEW_CODE} from './journey-progress.js?v=starsgate1';
import {STOPS} from './garden-data.js?v=sky1';
import {gardenIcons as icons} from './garden.js?v=sky1';
import {achievementsFor} from './observatory-achievements.js?v=sky1';
import {getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=progress1';
import {regionGeometry,routePoint,hubGeometry,paintRegion,paintHub} from './region-map-art.js?v=abc-chamber1';
import * as classicTemple from './temple-hub-art.js?v=1';
import * as lanternTemple from './lantern-hub-art.js?v=1';
import * as originalTree from './living-tree-hub.js?v=1';
import * as tallTreeArt from './living-tree-tall.js?v=finaldoor2';
import {mountCachedTree} from './living-tree-render.js?v=smooth2';
import {mountRunner} from './runner.js?v=jump4';
import {mountAlphabetChamber,ABC_W,ABC_H,ABC_PORTALS,ABC_START,abcHeight} from './abc-chamber.js?v=renderguard1';
import {chamberLayout,mountRegionalChamber} from './regional-chamber.js?v=renderguard1';
const groups=[
 {id:'alphabet',label:'ABC',title:'Learn the alphabet sounds',ids:['forest','river'],color:'#83b991'},
 {id:'short',label:'a e i o u',title:'Short vowels',ids:['short-a','short-e','short-i','short-o','short-u','frozen'],color:'#e2b487'},
 {id:'long',label:'a–e · ee · oa',title:'Long vowels',ids:['long-a','long-i','long-o','long-u','bridge','tombs','echo-long'],color:'#bea3d7'},
 {id:'clusters',label:'sh · bl · str',title:'Consonant clusters',ids:['whisper','windcliff','alien','echo-review'],color:'#96c6ce'},
 {id:'more',label:'igh · ar · ow',title:'More adventures',ids:['lost-isles','roaring','dunes','sky'],color:'#d7c397'}
];
const marks={sky:'sun · set',forest:'ABC 1',river:'ABC 2',frozen:'cat',bridge:'ai · oa',tombs:'ee · ea','lost-isles':'igh · oo','echo-long':'cake',whisper:'sh · ch',windcliff:'bl · tr',alien:'str · spr','echo-review':'ship'};
const all={...Object.fromEntries(STOPS.map(p=>[p.id,p])),'lost-isles':{id:'lost-isles',title:'Lost Isles',glyph:'igh · oo',color:'#9cddc6',href:'lost-isles.html?v=explore2',kind:'isles'}};
const byId=id=>groups.find(g=>g.id===id);
const authLessonHref=href=>{const url=new URL(href,location.href);url.searchParams.set('auth','1');return url.href};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// The same ORDER used by account and entry gating drives the next pink cue.
// Completed/replayable worlds never outrank the first incomplete adventure.
const nextRealmFor=done=>ORDER.find(id=>!done.has(id))||null;
function journeyDestination({done,hub,group,chamber,actorX}){
 const realm=nextRealmFor(done);if(!realm)return null;
 if(hub){const index=groups.findIndex(g=>g.ids.includes(realm));return index<0?null:{realm,index,kind:'region',copy:'Continue to '+groups[index].title}}
 if(group?.ids.includes(realm)){const index=chamber.points.findIndex(p=>p.id===realm);return index<0?null:{realm,index,kind:'realm',copy:'Continue to '+chamber.points[index].title}}
 const homes=chamber.points.map((p,index)=>({p,index})).filter(({p})=>p.home).sort((a,b)=>Math.abs(a.p.x-actorX)-Math.abs(b.p.x-actorX));return homes.length?{realm,index:homes[0].index,kind:'return',copy:'Return to Living Tree to continue'}:null
}
const dirs=[270,300,330,0,30,60,90,120,150,180,210,240];
function direction(dx,dy){const a=(Math.atan2(dy,dx)*180/Math.PI+360)%360;return dirs.reduce((best,b,i)=>Math.abs((a-b+540)%360-180)<Math.abs((a-dirs[best]+540)%360-180)?i:best,3)}
const backIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 4 12l7 7M4 12h16"/></svg>';
export function mountRegionMap(screen,{profile,route,next,passed,play,soundMap,levels,designer,switchAccount,motionSound=()=>{},soundEnabled=()=>true,toggleSound=()=>true}){
 document.body.dataset.phonicsRegions='1';
 // Seed the owner's isolated preview only, never a signed-in student or rewards.
 if(isTest()&&profile.id==='phonics-test-preview-v1'&&globalThis.__phonicsAccount?.id===profile.id){
  const key='willena:phonics-preview-forest3:v1';let seeded=false;try{seeded=localStorage.getItem(key)==='1'}catch{}
  if(!seeded){recordPractice({realm:'forest',letters:[...'satpmindgocke'],done:true,stages:[1],progress:13,total:13,stars:3},profile.id);try{localStorage.setItem(key,'1')}catch{}}
 }
 const stats=achievementsFor(profile),done=new Set(passedRealms(stats.worldIds)),stars=stats.stars||{};
 const openRealm=id=>isRealmOpen(id,done),openGroup=g=>isTest()||!g?.ids?.length||openRealm(g.ids[0]);
 const lockSvg='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M9 14V10a7 7 0 0 1 14 0v4"/><rect x="6" y="14" width="20" height="15" rx="4"/><path d="M16 20v4" stroke-linecap="round"/></svg>';
 function decorateLock(b,locked){if(!locked)return;b.classList.add('progress-locked');b.setAttribute('aria-disabled','true');b.setAttribute('aria-label',(b.getAttribute('aria-label')||'Adventure')+' · Locked');const mark=document.createElement('i');mark.className='progress-lock';mark.innerHTML=lockSvg;b.append(mark)}
 function lockedNotice(){const next=ORDER.find(id=>!done.has(id));openPanel('locked');open('아직 잠겨 있어요','<p>앞의 모험에서 별 3개를 모아요!</p><p>'+ (all[next]?.title||'Finish the previous adventure')+'</p>')}
 const q=new URLSearchParams(location.search),saveKey='willena:phonics-regions:'+profile.id;
 const classic=isTest()&&q.get('classic')==='1',tree=!classic&&(!isTest()||q.get('lantern')!=='1'),tallTree=tree&&(!isTest()||q.get('treeclassic')!=='1');
 const livingTree=tallTree?tallTreeArt:originalTree;
 const {paintTemple,TEMPLE_W,TEMPLE_H,TEMPLE_POINTS,TEMPLE_START,templeHeight}=classic?classicTemple:tree?livingTree:lanternTemple;
 const treeGates=[...groups,{id:'records',label:'',title:'My learning records',ids:[],color:'#e8c17d'},{id:'gardens',label:'',title:'Unlocked gardens',ids:[],color:'#95d8bf'}];
 let temple=!isTest()||q.get('temple')==='1';try{if(q.get('regions')!=='1'&&sessionStorage.getItem('willena:phonics-home')==='temple')temple=true}catch{}
 let stored={};try{stored=JSON.parse(localStorage.getItem(saveKey))||{}}catch{}
 let returnRegion=q.get('region');try{sessionStorage.removeItem('willena:phonics-region-return')}catch{}
 const explicit=byId(q.get('region'));if(explicit)returnRegion=explicit.id;
 let group=byId(returnRegion);if(group&&!openGroup(group))group=null;let hub=!group;
 screen.innerHTML='<section class="region-map" aria-label="Phonics adventures"><div class="region-view"><svg class="region-paint" aria-hidden="true"></svg><div class="region-targets"></div><div class="region-fox"><div></div></div></div><nav class="region-bottom region-utilities" aria-label="Game controls"><div class="region-left-tools"><a id="region-home" class="region-tool" href="/students/dashboard" aria-label="Willena home" title="윌레나 홈"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"/></svg></a><button id="region-back" class="region-tool" aria-label="Back to entrances" title="큰 나무로 돌아가기">'+backIcon+'</button><button id="region-hof" class="region-tool region-hof-button" type="button" aria-label="Hall of Fame" title="명예의 전당">'+trophy+'</button></div><span class="region-hint sr" aria-live="polite"></span><button id="region-account" class="region-tool region-account" type="button" aria-label="Switch student"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg><span></span></button><button id="region-mute" class="region-tool" type="button"></button></nav><div class="garden-pop region-pop" hidden role="dialog" aria-modal="true"></div><div class="region-fade"></div></section>';
 const root=screen.querySelector('.region-map'),view=root.querySelector('.region-view'),svg=root.querySelector('.region-paint'),targets=root.querySelector('.region-targets'),fox=root.querySelector('.region-fox'),sprite=fox.firstElementChild,pop=root.querySelector('.region-pop'),fade=root.querySelector('.region-fade'),hint=root.querySelector('.region-hint'),back=root.querySelector('#region-back'),accountButton=root.querySelector('#region-account'),hofButton=root.querySelector('#region-hof');
 accountButton.querySelector('span').textContent=profile.name;accountButton.title='학생 변경 · '+profile.name;accountButton.setAttribute('aria-label','Switch student: '+profile.name);
 const cue=createCarryGuide(step=>{if(leaving||!pop.hidden||suppress||!geo)return;const i=step.index;if(hub){if(!openGroup(groups[i]))return;if(temple&&tree){hubTarget=null;goTree(geo.points[i]);update()}else walkGate(i)}else goABC(i,false)},{container:view,variant:'journey'});
 const side=document.createElement('div');side.className='temple-runner';fox.append(side);let runner=temple&&!classic?mountRunner(side,''):null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const atlas=new Image();atlas.onload=()=>sprite.classList.add('atlas');let atlasStarted=false;function ensureAtlas(){if(!atlasStarted){atlasStarted=true;atlas.src='./bunny-fox-iso-atlas.webp'}}
 let treePath=[],treeLeg=null,treeOpening=null,cameraY=0,treeScene=null,treeViewKey='',lastFoxTransform='',lastSideTransform='',lastRunnerDraw=0,lastTreeFrame=0;
 let abcScene=null,abcX=ABC_START.x,abcTarget=null,abcDoor=null,abcOpening=null,abcEdges=[],hubEdges=[],abcFresh=true,chamber=null,returnHubGate=null;
 let hubIntroPending=true,hubZoomStart=null,hubZoomBegun=false,hubZoomTarget=1,hubZoomWide=1;
 const isABC=()=>!hub;
 const isAlphabet=()=>!hub&&group?.id==='alphabet';
 const touchDisplay=matchMedia('(pointer:coarse)').matches||devicePixelRatio>1.7;
 let geo=null,stops=[],buttons=[],selected=0,armed=null,follow=true,camera=0,pos=0,target=0,frame=0,dir=3,scale=1,ox=0,oy=0,vw=1,vh=1,active=true,last=performance.now(),raf=0,leaving=false,arrival=null,hubActor=null,hubGoal=null,hubTarget=null,drag=null,suppress=false,timer=0;
 function save(){try{localStorage.setItem(saveKey,JSON.stringify(stored))}catch{}}
 function setHint(){hint.textContent=(hub||isABC())?'가고 싶은 문을 눌러요':armed===null?'가고 싶은 곳을 눌러요':'한 번 더 눌러 시작!'}
 function setup(to){
  cue.hide();if(abcScene){abcScene.dispose();abcScene=null}group=to;hub=!to;chamber=to?(to.id==='alphabet'?{W:ABC_W,H:ABC_H,points:ABC_PORTALS.map((p,i)=>({...p,...(p.home?{}:{title:all[p.id].title,lessonIndex:i})})),height:abcHeight,start:{x:ABC_START.x+125,y:ABC_START.y}}:chamberLayout(to.id,to.ids.map(id=>all[id]))):null;abcX=chamber?.start.x??ABC_START.x;abcTarget=null;abcDoor=null;abcOpening=null;abcEdges=[];hubEdges=[];abcFresh=true;treePath=[];treeLeg=null;treeOpening=null;cameraY=0;treeViewKey='';lastFoxTransform='';lastSideTransform='';arrival=null;hubTarget=null;hubActor=null;hubGoal=null;leaving=false;drag=null;follow=true;camera=0;armed=null;targets.replaceChildren();buttons=[];
  root.classList.toggle('hub',hub);root.classList.toggle('temple-hub',hub&&temple);root.classList.toggle('lantern-hub',hub&&temple&&!classic);root.classList.toggle('living-tree-hub',hub&&temple&&tree);root.classList.toggle('tall-tree-hub',hub&&temple&&tallTree);root.classList.toggle('abc-chamber',isABC());if(!isABC())abcScene?.show(false);if(isABC()&&!runner)runner=mountRunner(side,'');if(!(hub&&temple&&!classic)&&!isABC())ensureAtlas();if(!(hub&&temple&&tallTree)){treeScene?.show(false);svg.hidden=false;fox.style.transform='';}back.hidden=hub;hofButton.hidden=!hub;accountButton.hidden=!hub||typeof switchAccount!=='function';setHint();
  if(hub){
   buttons=(temple&&tree?treeGates:groups).map((g,i)=>{const b=document.createElement('button');b.className='region-gate';b.style.setProperty('--accent',g.color);b.setAttribute('aria-label',g.title);b.innerHTML='<span>'+g.label+'</span>';if(!g.ids.length&&i===4)b.classList.add('dormant');if(i>=5)b.classList.add('utility-door');b.dataset.gate=g.id;decorateLock(b,!openGroup(g));b.onclick=e=>{if(suppress&&e.detail!==0)return;walkGate(i)};targets.append(b);return b});
   if(temple&&tallTree){hubEdges=makeEdges(['left','right','top','bottom'],i=>{hubTarget=null;goTree(geo.points[i]);update()});if(hubIntroPending){hubZoomStart=reduced?null:performance.now();hubZoomBegun=false;hubIntroPending=false}else hubZoomStart=null}
  }else if(isABC()){
   stops=group.ids.map(id=>all[id]);selected=0;pos=target=0;
   buttons=chamber.points.map((p,i)=>{const b=document.createElement('button');b.className='region-gate abc-portal';b.dataset.world=p.id;b.setAttribute('aria-label',p.home?'Return to Living Tree':p.dormant?'Future adventures':'Enter '+p.title);decorateLock(b,!p.home&&!p.dormant&&!openRealm(p.id));b.onclick=e=>{if(suppress&&e.detail!==0)return;goABC(i,true)};targets.append(b);return b});
   abcEdges=makeEdges(['left','right'],i=>goABC(i,false));
  }else{
   stops=group.ids.map(id=>all[id]);selected=Number.isInteger(stored[group.id])?clamp(stored[group.id],0,stops.length-1):Math.max(0,stops.findIndex(s=>!done.has(s.id)));
   pos=target=selected;
   buttons=stops.map((p,i)=>{const b=document.createElement('button');b.className='region-node';b.style.setProperty('--accent',p.color);b.dataset.world=p.id;b.setAttribute('aria-label','Visit '+p.title);b.innerHTML='<span class="region-rune">'+(marks[p.id]||p.glyph)+'</span><span class="region-play" aria-hidden="true">'+icons.play+'</span>'+(done.has(p.id)?'<span class="region-check" aria-label="Cleared">✓</span>':'');b.onclick=e=>{if(suppress&&e.detail!==0)return;if(armed===i&&selected===i)launch();else{armed=i;choose(i)}};targets.append(b);return b});
  }
  fit();update();render()
 }
 // A marker moves Bunny Fox toward an available door. It never silently enters
 // the next lesson: the child taps the actual door when it becomes visible.
 function makeEdges(sides,walk){return sides.map(sideName=>{const b=document.createElement('button');b.className='portal-guide '+sideName;b.hidden=true;b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg><span></span>';b.onclick=e=>{if(suppress&&e.detail!==0||leaving||!pop.hidden)return;const i=Number(b.dataset.index);if(Number.isInteger(i))walk(i)};targets.append(b);return b})}
 function updateGuides(edges,points,allowed,label,coords,preferred=-1){
  if(!edges.length)return null;let chosenEdge=null;const cx=vw/2,cy=vh/2,pad=40;
  const nearest={};points.forEach((point,i)=>{if(!allowed(i,point))return;const p=coords(point,i),dx=p.x-cx,dy=p.y-cy;
   if(p.x>=pad&&p.x<=vw-pad&&p.y>=pad&&p.y<=vh-pad)return;
   const horizontal=edges.length===2||Math.abs(dx)/Math.max(1,cx-pad)>=Math.abs(dy)/Math.max(1,cy-pad);
   const sideName=horizontal?(dx<0?'left':'right'):(dy<0?'top':'bottom'),dist=Math.hypot(dx,dy);
   if(!nearest[sideName]||i===preferred||nearest[sideName].i!==preferred&&dist<nearest[sideName].dist)nearest[sideName]={...p,i,dist,dx,dy};
  });
  for(const b of edges){const sideName=['left','right','top','bottom'].find(k=>b.classList.contains(k)),p=nearest[sideName],replaced=p?.i===preferred&&pop.hidden&&!leaving,hide=!p||replaced;if(b.hidden!==hide)b.hidden=hide;if(!p)continue;
   const i=p.i,horizontal=sideName==='left'||sideName==='right',factor=horizontal?(cx-pad)/Math.max(1,Math.abs(p.dx)):(cy-pad)/Math.max(1,Math.abs(p.dy));
   if(b.dataset.index!==String(i)){const name=label(i,points[i]);b.dataset.index=String(i);b.setAttribute('aria-label','Walk toward '+name.title);b.querySelector('span').textContent=name.glyph||''}
   const x=horizontal?(sideName==='left'?34:vw-34):clamp(cx+p.dx*factor,42,vw-42),y=horizontal?clamp(cy+p.dy*factor,46,vh-46):(sideName==='top'?34:vh-34);if(b.style.left!=='0px'){b.style.left='0px';b.style.top='0px'}const move='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%)';if(b.style.transform!==move)b.style.transform=move;if(i===preferred)chosenEdge={x,y,sideName}
  }return chosenEdge
 }
 function showJourneyCue(dest,screenPoint,edge,doorRadius){
  if(!dest||!pop.hidden||leaving||!screenPoint){cue.hide();return}
  const min=Math.min(vw,vh),size=clamp(min*.13,82,108),margin=Math.min(size/2+8,vw/2,vh/2),r=size/2;
  let x,y,direction;
  if(edge){x=clamp(edge.x,margin,vw-margin);y=clamp(edge.y,margin,vh-margin);direction={left:Math.PI,right:0,top:-Math.PI/2,bottom:Math.PI/2}[edge.sideName]}
  else{const {x:sx,y:sy}=screenPoint,dist=Math.max(r+20,doorRadius+r*.67);x=clamp(sx,margin,vw-margin);y=sy-dist;if(y<margin){y=sy+dist;if(y>vh-margin){y=clamp(sy,margin,vh-margin);x=clamp(sx+(sx>vw/2?-dist:dist),margin,vw-margin)}}y=clamp(y,margin,vh-margin);direction=Math.atan2(sy-y,sx-x)}
  cue.showAt({next:{...dest,id:dest.realm,x:dest.index},x,y,direction,radius:r-8,copy:dest.copy})
 }
 let zoomLast=0,zoomEase=0;
 function zoomScale(t=performance.now()){
  if(hubZoomStart===null)return hubZoomTarget;
  if(!hubZoomBegun){
   zoomEase=0;
   if(!treeScene?.readyForIntro?.())return hubZoomWide;
   hubZoomBegun=true;hubZoomStart=zoomLast=t;
  }
  // Do not jump ahead after a slow frame or returning from the background.
  t=Math.max(zoomLast,t);
  hubZoomStart+=Math.max(0,t-zoomLast-40);zoomLast=t;
  const u=clamp((t-hubZoomStart-450)/2200,0,1);
  zoomEase=u*u*(3-2*u);
  if(u===1)hubZoomStart=null;
  return hubZoomWide+(hubZoomTarget-hubZoomWide)*zoomEase
 }
 function frameZoom(){
  // Interpolate the two screen-space compositions. Clamping the camera
  // halfway through a zoom makes the focal point change speed suddenly.
  const z=hubZoomTarget,w=vw/z,h=vh/z;
  const endX=cameraCentered(hubActor.x,w,geo.W)*z;
  const endY=clamp(hubActor.y-h*.66,0,geo.H-h)*z;
  camera=((geo.W*hubZoomWide-vw)*.5*(1-zoomEase)+endX*zoomEase)/scale;
  cameraY=((geo.H*hubZoomWide-vh)*.5*(1-zoomEase)+endY*zoomEase)/scale;
 }
 function cameraCentered(n,visible,size){return visible>size?(size-visible)/2:clamp(n-visible/2,0,size-visible)}
 function fit(){
  vw=view.clientWidth||1;vh=view.clientHeight||1;
  if(isABC()){
   geo={W:chamber.W,H:chamber.H,points:chamber.points,pan:true};scale=Math.max(vh/geo.H,vw/Math.min(geo.W,1500));ox=0;oy=(vh-geo.H*scale)*.64;
   if(abcFresh){let previous=returnRegion===group.id&&chamber.points.find(p=>p.lessonIndex===stored[group.id]);if(previous)abcX=previous.x+95;else if(isAlphabet()&&vw/vh<1.05)abcX=chamber.points[0].x+95;abcFresh=false;returnRegion=null}
   if(!svg.hidden){svg.hidden=true;svg.replaceChildren()}if(!abcScene)abcScene=isAlphabet()?mountAlphabetChamber(view,svg,{done,stars,reduced}):mountRegionalChamber(view,svg,{layout:chamber,done,stars,reduced});else abcScene.show(true);
   camera=clamp(abcX-vw/(2*scale),0,maxCamera());treeViewKey='';
  }else if(hub&&temple){
   const pan=classic?vw/vh<1.42:true;
   geo={W:TEMPLE_W,H:TEMPLE_H,points:TEMPLE_POINTS,center:TEMPLE_START,pan};if(tallTree){hubZoomWide=Math.min(vw/geo.W,vh/geo.H);hubZoomTarget=Math.max(vh/720,vw/1050);scale=zoomScale()}else scale=classic?(pan?vh/geo.H:Math.min(vw/geo.W,vh/geo.H)):Math.max(vh/geo.H,vw/geo.W,Math.min(.55,vh/(tallTree?710:tree?640:500)));geo.cropY=classic?0:clamp((geo.H-vh/scale)*.59,0,geo.H);ox=pan?0:(vw-geo.W*scale)/2;oy=pan?-geo.cropY*scale:(vh-geo.H*scale)/2;svg.setAttribute('preserveAspectRatio',pan?'none':'xMidYMid meet');if(tallTree){if(!svg.hidden){svg.hidden=true;svg.replaceChildren()}if(!treeScene)treeScene=mountCachedTree(view,svg,{reduced,progress:groups.map(g=>({done:g.ids.filter(id=>done.has(id)).length,total:g.ids.length}))});else treeScene.show(true);treeViewKey=''}else{svg.hidden=false;svg.setAttribute('viewBox','0 0 '+geo.W+' '+geo.H);svg.innerHTML=paintTemple()}
   if(!hubActor){if(tree)hubActor={...(returnHubGate!==null&&geo.points[returnHubGate]?geo.points[returnHubGate]:TEMPLE_START)};else{const x=classic?(pan?255:TEMPLE_START.x):TEMPLE_POINTS[0].x;hubActor={x,y:templeHeight(x)}}}if(hubTarget!==null)hubGoal={...geo.points[hubTarget]};returnHubGate=null;camera=pan?cameraCentered(hubActor.x,vw/scale,geo.W):0;if(tallTree){if(hubZoomStart!==null)frameZoom();else cameraY=treeCameraY(hubActor.y)}
  }else if(hub){
   geo=hubGeometry(vw,vh);scale=Math.min(vw/geo.W,vh/geo.H);ox=(vw-geo.W*scale)/2;oy=(vh-geo.H*scale)/2;svg.setAttribute('viewBox','0 0 '+geo.W+' '+geo.H);svg.setAttribute('preserveAspectRatio','xMidYMid meet');svg.innerHTML=paintHub(geo);
   if(!hubActor)hubActor={...geo.center};if(hubTarget!==null)hubGoal={...geo.points[hubTarget]};
  }else{
   geo=regionGeometry(stops.length);scale=vh/geo.H;const extra=Math.max(0,vw/scale-geo.W);geo.W+=extra;for(const p of geo.points)p.x+=extra/2;ox=oy=0;svg.setAttribute('preserveAspectRatio','none');svg.innerHTML=paintRegion(stops,geo,done);camera=follow?cameraAt(pos):clamp(camera,0,maxCamera())
  }
  render()
 }
 function maxCamera(){return Math.max(0,geo.W-vw/scale)}
 function maxCameraY(){return hub&&temple&&tallTree?Math.max(0,geo.H-vh/scale):0}
 function treeCameraY(y){return vh/scale>geo.H?(geo.H-vh/scale)/2:clamp(y-vh/scale*.66,0,maxCameraY())}
 function cameraAt(t){return clamp(routePoint(geo.points,t).x-vw/(2*scale),0,maxCamera())}
 function update(){
  setHint();if(isABC()){buttons.forEach((b,i)=>b.classList.toggle('current',abcDoor===i));return}if(hub){buttons.forEach((b,i)=>b.classList.toggle('current',i===hubTarget));return}
  buttons.forEach((b,i)=>{b.classList.toggle('current',i===selected);b.classList.toggle('armed',i===armed);b.setAttribute('aria-label',(i===armed?'Play ':'Visit ')+stops[i].title)});
  stored[group.id]=selected;save();
 }
 function render(t=performance.now()){
  if(!geo||document.hidden)return;
  const dest=hub&&(!temple||!tree)?null:journeyDestination({done,hub,group,chamber,actorX:abcX});if(!dest||!pop.hidden||leaving)cue.hide();
  if(isABC()){
   lastTreeFrame=t;abcScene?.render({cameraX:camera,scale,ox,oy,vw,vh,t,door:abcOpening});
   const sig=[camera.toFixed(2),scale.toFixed(5),vw,vh,oy.toFixed(2),dest?.index,pop.hidden&&!leaving].join(':');if(sig!==treeViewKey){treeViewKey=sig;buttons.forEach((b,i)=>{const p=chamber.points[i],x=(p.x-camera)*scale,y=oy+p.y*scale,hide=x< -110||x>vw+110;b.hidden=hide;if(!hide){b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--map-scale',String(scale))}});const doorCoords=p=>({x:(p.x-camera)*scale,y:oy+(p.y-102)*scale});const edge=updateGuides(abcEdges,chamber.points,(i,p)=>p.home||!p.dormant&&openRealm(p.id),(i,p)=>({title:p.title,glyph:p.home?'Home':isAlphabet()?String(i+1):p.glyph}),doorCoords,dest?.index);if(dest)showJourneyCue(dest,doorCoords(chamber.points[dest.index]),edge,100*scale)}
   const x=(abcX-camera)*scale,y=oy+chamber.height(abcX)*scale,z=clamp(scale*1.24,.62,1.35),move='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-100%) scale('+z.toFixed(4)+')';
   if(move!==lastFoxTransform){lastFoxTransform=move;fox.style.left='0px';fox.style.top='0px';fox.style.transform=move}
   const face='translateX(-50%) scaleX('+(dir===9?-1:1)+')';if(face!==lastSideTransform){side.style.transform=face;lastSideTransform=face}
   if(pop.hidden&&(abcTarget!==null||t-lastRunnerDraw>=65)){lastRunnerDraw=t;runner?.frame(abcTarget!==null?'run':'idle',t/1000)}
   return
  }
  const panning=!hub||hub&&temple&&geo.pan;const tall=hub&&temple&&tallTree;const top=tall?cameraY:(geo.cropY||0);if(tall)oy=-cameraY*scale;
  if(panning&&!tall){const vb=[camera,top,vw/scale,hub&&temple&&!classic?vh/scale:geo.H].map(n=>Math.round(n*10)/10).join(' ');if(svg.getAttribute('viewBox')!==vb)svg.setAttribute('viewBox',vb)}
  const coords=p=>({x:ox+(p.x-(panning?camera:0))*scale,y:oy+p.y*scale});
  if(tall){
   lastTreeFrame=t;
   // The tiles and the seven hit targets move only when the camera moves.
   const intro=hubZoomStart!==null;treeScene?.render({cameraX:camera,cameraY,scale,vw,vh,actor:hubActor,opening:treeOpening,t,paused:!pop.hidden||leaving&&treeOpening==null,intro,introHold:!hubZoomBegun||t-hubZoomStart<450});
   const sig=[camera.toFixed(2),cameraY.toFixed(2),scale.toFixed(5),vw,vh,dest?.index,pop.hidden&&!leaving].join(':');
   if(sig!==treeViewKey){treeViewKey=sig;buttons.forEach((b,i)=>{const p=coords(geo.points[i]),hide=p.x< -150||p.x>vw+150||p.y< -150||p.y>vh+160;if(b.hidden!==hide)b.hidden=hide;if(hide)return;if(b.style.left!=='0px'){b.style.left='0px';b.style.top='0px';b.style.transformOrigin='50% 100%'}const base=clamp(intro?hubZoomTarget:scale,.25,1.6),factor=intro?Math.max((i>=5?44:50)/(base*(i>=5?105:184)),(i>=5?44:52)/(base*(i>=5?110:176)),Math.min(scale,1.6)/base):1;const move='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0) translate(-50%,-100%)'+(intro?' scale('+factor.toFixed(5)+')':'');if(b.style.transform!==move)b.style.transform=move;const z=String(base);if(b.style.getPropertyValue('--map-scale')!==z)b.style.setProperty('--map-scale',z)});const radii=[79,81,89,82,73,53,54],doorCoords=(p,i)=>({x:(p.x-camera)*scale,y:(p.y-cameraY-(radii[i]||75))*scale});const edge=updateGuides(hubEdges,geo.points,(i)=>i>=5||openGroup(groups[i]),i=>({title:treeGates[i].title,glyph:i===5?'':i===6?'':treeGates[i].label}),doorCoords,dest?.index);if(dest)showJourneyCue(dest,doorCoords(geo.points[dest.index],dest.index),edge,(radii[dest.index]||75)*scale)}
   const p=coords(hubActor),z=clamp(scale*1.3,.3,1.42),move='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0) translate(-50%,-100%) scale('+z.toFixed(4)+')';
   if(move!==lastFoxTransform){lastFoxTransform=move;fox.style.left='0px';fox.style.top='0px';fox.style.transform=move}
   const face='translateX(-50%) scaleX('+(dir===9?-1:1)+')';if(face!==lastSideTransform){side.style.transform=face;lastSideTransform=face}
   // Frame decoder already skips repeated sprite frames. Cap idle animation work, keep jumps responsive.
   if(pop.hidden&&(hubGoal||t-lastRunnerDraw>=65)){lastRunnerDraw=t;runner?.frame(treeLeg?.jump?'jump':hubGoal?'run':'idle',t/1000,treeLeg?.jump?treeLeg.u:undefined)}
   return
  }
  buttons.forEach((b,i)=>{const p=coords(geo.points[i]);b.hidden=panning&&(p.x< -150||p.x>vw+150||p.y< -150||p.y>vh+160);b.style.left=p.x+'px';b.style.top=p.y+'px';b.style.setProperty('--map-scale',String(clamp(scale,.25,1.6)))});
  if(dest&&hub){const p=coords(geo.points[dest.index]);showJourneyCue(dest,{x:p.x,y:p.y-72*scale},null,72*scale)}
  const p=coords(hub?hubActor:routePoint(geo.points,pos));fox.style.left=p.x+'px';fox.style.top=p.y+'px';fox.style.setProperty('--temple-actor-scale',String(clamp(scale*1.3,.62,1.42)));
  if(hub&&temple&&!classic){side.style.transform='translateX(-50%) scaleX('+(dir===9?-1:1)+')';runner?.frame(treeLeg?.jump?'jump':hubGoal?'run':'idle',t/1000,treeLeg?.jump?treeLeg.u:undefined)}
  fox.style.setProperty('--fox-x',(-Math.floor(frame)*40)+'px');fox.style.setProperty('--fox-y',(-dir*54.53)+'px');
 }
 function goABC(i,enter){
  if(!isABC()||leaving||!pop.hidden)return;const p=chamber.points[i];if(!p)return;if(enter&&!p.home&&!p.dormant&&!openRealm(p.id)){lockedNotice();return}abcDoor=enter?i:null;abcTarget=p.x;follow=true;
  if(enter&&Number.isInteger(p.lessonIndex)){selected=p.lessonIndex;stored[group.id]=selected;save()}update();
  if(reduced){abcX=abcTarget;abcTarget=null;camera=clamp(abcX-vw/(2*scale),0,maxCamera());if(abcDoor!==null)enterABC(abcDoor);render()}
 }
 function enterABC(i){
  if(leaving||!isABC())return;const p=chamber.points[i];if(!p)return;if(!p.home&&!p.dormant&&!openRealm(p.id)){abcDoor=null;lockedNotice();return}if(p.dormant){abcDoor=null;openPanel('more');open('더 많은 모험','<p>More adventures are coming.</p>');return}abcOpening=i;leaving=true;render();timer=setTimeout(()=>{fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;if(p.home){returnToTree();fade.classList.remove('dark');leaving=false;return}try{sessionStorage.setItem('willena:phonics-home',temple?'temple':'regions');sessionStorage.setItem('willena:phonics-region-return',group.id)}catch{}if(p.href)goAdventure(authLessonHref(p.href));else if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);goAdventure(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''))}else{leaving=false;fade.classList.remove('dark')}},reduced?0:220)},reduced?0:500)
 }
 function goTree(dest){
  hubGoal={...dest};follow=true;
  if(reduced){hubActor={...dest};hubGoal=null;treePath=[];treeLeg=null;camera=clamp(dest.x-vw/(2*scale),0,maxCamera());if(tallTree)cameraY=treeCameraY(dest.y);if(hubTarget!==null)enterRegion(hubTarget);render();return}
  if(treeLeg?.jump)treePath=livingTree.routeTree(treeLeg.to,dest);
  else{treeLeg=null;treePath=livingTree.routeTree(hubActor,dest)}
 }
 function cancelTreeMove(){if(!tree||!temple||!hub)return;hubGoal=null;hubTarget=null;treePath=[];treeLeg=null;hubActor=livingTree.nearestSurface(hubActor.x,hubActor.y);frame=0}
 function walkGate(i){
  if(!hub||leaving)return;
  if(i<5&&!openGroup(groups[i])){lockedNotice();return}
  if(i>=5&&!tree)return;
  hubTarget=i;
  if(tree&&temple){goTree(geo.points[i]);update();return}
  if(!groups[i])return;
  hubGoal={...geo.points[i]};follow=true;update();
  if(reduced){hubActor={...hubGoal};enterRegion(i)}
 }
 function enterRegion(i){
  if(leaving)return;if(hub&&temple&&tallTree&&!reduced){leaving=true;treeOpening=i;render();timer=setTimeout(()=>{if(!active)return;leaving=false;enterRegionNow(i)},530);return}enterRegionNow(i)
 }
 function enterRegionNow(i){
  if(leaving)return;if(i<5&&!openGroup(groups[i])){lockedNotice();return}
  
  if(i===5){hubTarget=null;update();openWall();return}
  if(i===6){hubTarget=null;update();openGardens();return}
  leaving=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;changeHub({region:groups[i].id,panel:null,page:null,chapter:null,chapterPage:null});setup(groups[i]);fade.classList.remove('dark');leaving=false},reduced?0:220)
 }
 function choose(i,cb=null){if(hub||leaving)return;follow=true;selected=clamp(i,0,stops.length-1);if(armed!==selected)armed=null;target=selected;arrival=cb;update();
  if(reduced){pos=target;camera=cameraAt(pos);if(arrival){let x=arrival;arrival=null;x()}render()}
 }
 function launch(){const p=stops[selected];if(!openRealm(p.id)){lockedNotice();return}choose(selected,()=>{leaving=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;try{sessionStorage.setItem('willena:phonics-home',temple?'temple':'regions');sessionStorage.setItem('willena:phonics-region-return',group.id)}catch{}if(p.href)goAdventure(authLessonHref(p.href));else if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);goAdventure(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''))}},reduced?0:230)})}
 function tick(t){
  if(!active)return;const dt=clamp((t-last)/1000,0,.06);last=t;
  if(geo&&isABC()){
   if(abcTarget!==null&&!leaving){const dx=abcTarget-abcX;if(Math.abs(dx)>2){dir=dx>0?3:9;abcX+=Math.sign(dx)*Math.min(Math.abs(dx),dt*420)}else{abcX=abcTarget;abcTarget=null;if(abcDoor!==null)enterABC(abcDoor)}}
   if(follow){const want=clamp(abcX-vw/(2*scale),0,maxCamera());camera+=(want-camera)*Math.min(1,dt*8);if(Math.abs(want-camera)<.08)camera=want}
  }else if(geo&&hub&&temple&&tree){
   if(hubGoal&&!leaving){
    if(!treeLeg&&treePath.length){const to=treePath.shift(),from={...hubActor};const distance=Math.hypot(to.x-from.x,to.y-from.y);treeLeg={from,to,jump:to.jump,u:0,distance,duration:to.jump?clamp(distance/355,.36,.76):Math.max(.025,Math.abs(to.x-from.x)/385)};if(to.jump)motionSound('jump');else if(distance>20)motionSound('run');if(Math.abs(to.x-from.x)>2)dir=to.x>from.x?3:9}
    if(treeLeg){const leg=treeLeg,previous=leg.u;leg.u=Math.min(1,leg.u+dt/leg.duration);if(!leg.jump&&leg.u<1&&Math.floor(previous*leg.distance/95)<Math.floor(leg.u*leg.distance/95))motionSound('run');const x=leg.from.x+(leg.to.x-leg.from.x)*leg.u;
      if(leg.jump){const y=leg.from.y+(leg.to.y-leg.from.y)*leg.u-Math.sin(Math.PI*leg.u)*Math.min(89,44+Math.abs(leg.to.y-leg.from.y)*.25);hubActor={x,y,p:leg.from.p}}
      else hubActor=livingTree.surfacePoint(leg.to.p,x);
      if(leg.u>=1){hubActor={x:leg.to.x,y:leg.to.y,p:leg.to.p};treeLeg=null;if(leg.jump)motionSound('land')}
    }
    if(!treeLeg&&!treePath.length){hubActor={...hubGoal};hubGoal=null;frame=0;if(hubTarget!==null)enterRegion(hubTarget)}
   }
   if(tallTree&&hubZoomStart!==null){scale=zoomScale(t);frameZoom()}
   else if(follow){const wantX=cameraCentered(hubActor.x,vw/scale,geo.W);camera+=(wantX-camera)*Math.min(1,dt*8);if(Math.abs(wantX-camera)<.08)camera=wantX;if(tallTree){const wanted=treeCameraY(hubActor.y);cameraY+=(wanted-cameraY)*Math.min(1,dt*6);if(Math.abs(wanted-cameraY)<.08)cameraY=wanted}}
  }else if(geo&&hub&&temple){
   if(hubGoal&&!leaving){const dx=hubGoal.x-hubActor.x;if(Math.abs(dx)>2){dir=dx>0?3:9;hubActor.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*430);hubActor.y=templeHeight(hubActor.x);frame=(frame+dt*17)%24}else{hubActor={x:hubGoal.x,y:templeHeight(hubGoal.x)};hubGoal=null;frame=0;if(hubTarget!==null)enterRegion(hubTarget)}}
   if(geo.pan&&follow)camera+=(clamp(hubActor.x-vw/(2*scale),0,maxCamera())-camera)*Math.min(1,dt*8);
  }else if(geo&&hub&&hubGoal&&!leaving){
   const dx=hubGoal.x-hubActor.x,dy=hubGoal.y-hubActor.y,d=Math.hypot(dx,dy);if(d>2){dir=direction(dx,dy);const q=Math.min(d,dt*430)/d;hubActor.x+=dx*q;hubActor.y+=dy*q;frame=(frame+dt*17)%24}else{hubActor={...hubGoal};hubGoal=null;frame=0;enterRegion(hubTarget)}
  }else if(geo&&!hub){
   const delta=target-pos;if(Math.abs(delta)>.001){const a=routePoint(geo.points,pos);pos+=Math.sign(delta)*Math.min(Math.abs(delta),dt*(Math.abs(delta)>3?3.5:1.35));const b=routePoint(geo.points,pos);dir=direction(b.x-a.x,b.y-a.y);frame=(frame+dt*17)%24}else{pos=target;frame=0;if(arrival){const cb=arrival;arrival=null;cb()}}
   if(follow)camera+=(cameraAt(pos)-camera)*Math.min(1,dt*9)
  }
  if(!(isABC()&&touchDisplay)||t-lastTreeFrame>=1000/30-1)render(t);raf=requestAnimationFrame(tick)
 }
 let disposePanel=null,restoring=false;
 function clearPanel(){disposePanel?.();disposePanel=null;pop.hidden=true;treeOpening=null;treeViewKey='';render()}
 function panelPatch(panel){return {panel,page:null,chapter:null,chapterPage:null}}
 function openPanel(panel){if(!restoring&&hubRoute().panel!==panel)changeHub(panelPatch(panel))}
 function close(){if(backHub(panelPatch(null)))clearPanel()}
 function returnToTree(){returnHubGate=groups.indexOf(group);if(backHub({region:null,...panelPatch(null)})){clearPanel();setup(null)}}
 function cancelNavigation(){clearTimeout(timer);timer=0;leaving=false;fade.classList.remove('dark');arrival=null;abcDoor=abcTarget=abcOpening=null;hubGoal=hubTarget=treeOpening=treeLeg=null;treePath=[];drag=null}
 function restoreRoute(){const r=hubRoute(),g=byId(r.region);cancelNavigation();clearPanel();if((g&&openGroup(g)?g:null)!==group)setup(g&&openGroup(g)?g:null);restoring=true;try{if(r.panel==='book')openWall();else if(r.panel==='gardens')openGardens();else if(r.panel==='hall-of-fame')openHallOfFame();else if(r.panel==='account'&&hub&&typeof switchAccount==='function')openAccount();else if(r.panel==='practice')openPractice();else if(r.panel==='locked')lockedNotice();else if(r.panel==='more')open('더 많은 모험','<p>More adventures are coming.</p>')}finally{restoring=false}}
 const unnav=onNavigation(restoreRoute);
 function refreshPasses(){if(!active||isTest())return;const p=passedRealms(stats.worldIds);if(p.length===done.size&&p.every(id=>done.has(id)))return;done.clear();p.forEach(id=>done.add(id));Object.assign(stars,achievementsFor(profile).stars);if(pop.hidden&&!leaving)setup(group)}
 window.addEventListener('phonics:journey-synced',refreshPasses);
 function open(title,body){cue.hide();pop.innerHTML='<header><h2>'+title+'</h2><button class="garden-close" aria-label="Close">'+icons.close+'</button></header>'+body;pop.hidden=false;pop.querySelector('.garden-close').onclick=close}
 function openAccount(){
  if(!hub||leaving||typeof switchAccount!=='function')return;
  openPanel('account');open('학생 계정','<div class="region-account-panel"><p class="region-account-name"></p><button type="button" class="region-switch-student"></button><p class="region-account-status" role="status" aria-live="polite"></p></div>');
  pop.querySelector('.region-account-name').textContent=profile.name;
  const button=pop.querySelector('.region-switch-student'),status=pop.querySelector('.region-account-status'),dismiss=pop.querySelector('.garden-close');
  button.textContent=isTest()?'테스트 종료':'학생 변경';
  button.onclick=async()=>{if(button.disabled)return;button.disabled=true;dismiss.disabled=true;
   const ok=await switchAccount(message=>{if(status.isConnected)status.textContent=message});
   if(!ok){button.disabled=false;dismiss.disabled=false}
  };
 }
 function openPractice(){
  // Keep old explicit practice links working, but this auxiliary activity is
  // no longer part of the Living Tree's navigation.
  openPanel('practice');open('Sound practice','<div class="garden-practice-grid"><button data-do="sounds">Sound practice</button></div>');
  pop.querySelector('[data-do="sounds"]').onclick=()=>{close();soundMap()};
 }
 function openGardens(){
 openPanel('gardens');open('나의 정원 · My gardens','<div class="garden-album"></div>');
 mountGardenAlbum(pop.querySelector('.garden-album'),{done,preview:isTest(),initialPage:hubRoute().page,onPage:p=>changeHub({page:p},{replace:true}),onVisit:d=>{
  try{sessionStorage.setItem('willena:phonics-home','temple');sessionStorage.removeItem('willena:phonics-region-return')}catch{}
  goAdventure(d.id==='crystal'?stageHref(5,false,'u')+'&garden=1':d.href)
 }});
 }
 function openHallOfFame(){openPanel('hall-of-fame');open('Hall of Fame','<div class="hof-body"></div>');disposePanel=mountHallOfFame(pop.querySelector('.hof-body'),{profile,preview:isTest()})}
 function openWall(){openPanel('book');const r=hubRoute();disposePanel=showSkillBook(pop,{profile,stats,close,pageSound:motionSound,storylandsHref:'./storylands.html'+(isTest()?'?test='+encodeURIComponent(PREVIEW_CODE):''),initial:r,onState:v=>changeHub(v,{replace:true}),onChapter:v=>changeHub(v),onContents:v=>backHub(v)})}
 back.onclick=()=>{if(leaving)return;returnToTree()};
 accountButton.onclick=openAccount;hofButton.onclick=openHallOfFame;
 const mute=root.querySelector('#region-mute');
 function paintMute(on){
  mute.setAttribute('aria-pressed',String(!on));mute.setAttribute('aria-label',on?'Mute sound':'Unmute sound');mute.title=on?'소리 끄기':'소리 켜기';mute.classList.toggle('is-muted',!on);
  mute.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>'+(on?'<path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>':'<path d="m16 9 5 6m0-6-5 6"/>')+'</svg>';
 }
 paintMute(soundEnabled());mute.onclick=()=>paintMute(toggleSound());
 // Shared touch behavior with Sound Trail: no page scrolling, no ghost clicks.
 function begin(id,x,y,kind){suppress=false;if(hub&&!temple||leaving||!pop.hidden)return;drag={id,x,y,kind,camera,cameraY,moved:false}}
 function move(id,x,y,kind){if(!drag||drag.id!==id||drag.kind!==kind||hub&&!temple||!geo)return false;const dx=x-drag.x,dy=y-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<6)return false;if(!drag.moved){if(hubZoomStart!==null){hubZoomStart=null;scale=hubZoomTarget;camera=clamp(camera,0,maxCamera());cameraY=clamp(cameraY,0,maxCameraY());drag.camera=camera;drag.cameraY=cameraY}drag.moved=true;drag.axis=Math.abs(dy)>Math.abs(dx)*1.5?'y':'x';suppress=true;follow=false;armed=null;arrival=null;if(hub){hubGoal=null;hubTarget=null;frame=0;cancelTreeMove()}if(isABC()){abcTarget=null;abcDoor=null}update()}if(hub&&temple&&tallTree){camera=clamp(drag.camera-dx/scale,0,maxCamera());cameraY=clamp(drag.cameraY-dy/scale,0,maxCameraY())}else camera=clamp(drag.camera-(drag.axis==='x'?dx:dy)/scale,0,maxCamera());render();return true}
 function end(id,kind){if(!drag||drag.id!==id||drag.kind!==kind)return false;const m=drag.moved;if(m)suppress=true;drag=null;return m}
 view.addEventListener('touchstart',e=>{if(e.touches.length!==1){drag=null;suppress=true;return}const t=e.changedTouches[0];begin(t.identifier,t.clientX,t.clientY,'touch')},{passive:true});
 const find=(list,id)=>Array.from(list).find(t=>t.identifier===id);
 view.addEventListener('touchmove',e=>{if(!drag||drag.kind!=='touch')return;const t=find(e.touches,drag.id);if(t&&move(t.identifier,t.clientX,t.clientY,'touch')&&e.cancelable)e.preventDefault()},{passive:false});
 view.addEventListener('touchend',e=>{if(!drag||drag.kind!=='touch')return;const t=find(e.changedTouches,drag.id);if(t&&end(t.identifier,'touch')&&e.cancelable)e.preventDefault()},{passive:false});
 view.addEventListener('touchcancel',()=>{drag=null;suppress=true},{passive:true});
 view.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0)begin(e.pointerId,e.clientX,e.clientY,'pointer')});
 view.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const m=drag?.moved;if(move(e.pointerId,e.clientX,e.clientY,'pointer')&&!m)view.setPointerCapture?.(e.pointerId)});
 const stopPointer=e=>{if(e.pointerType==='touch')return;end(e.pointerId,'pointer');if(view.hasPointerCapture?.(e.pointerId))view.releasePointerCapture(e.pointerId)};
 view.addEventListener('pointerup',stopPointer);view.addEventListener('pointercancel',stopPointer);
 view.addEventListener('wheel',e=>{if(hub&&!temple||!geo||!pop.hidden||leaving)return;e.preventDefault();if(hubZoomStart!==null){hubZoomStart=null;scale=hubZoomTarget}follow=false;if(hub){hubGoal=null;hubTarget=null;frame=0;cancelTreeMove()}if(isABC()){abcTarget=null;abcDoor=null}armed=null;arrival=null;if(hub&&temple&&tallTree){if(e.shiftKey||maxCameraY()===0){camera=clamp(camera+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/scale,0,maxCamera())}else{camera=clamp(camera+e.deltaX/scale,0,maxCamera());cameraY=clamp(cameraY+e.deltaY/scale,0,maxCameraY())}}else camera=clamp(camera+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/scale,0,maxCamera());update();render()},{passive:false});
 view.addEventListener('click',e=>{if(isABC()&&geo&&!leaving&&!suppress&&pop.hidden&&!e.target.closest('button')){const box=view.getBoundingClientRect();abcTarget=clamp((e.clientX-box.left-ox)/scale+camera,45,chamber.W-45);abcDoor=null;follow=true;if(reduced){abcX=abcTarget;abcTarget=null;camera=clamp(abcX-vw/(2*scale),0,maxCamera());render()}return}if(!hub||!temple||!geo||leaving||suppress||!pop.hidden||e.target.closest('button'))return;const box=view.getBoundingClientRect(),x=clamp((e.clientX-box.left-ox)/scale+(geo.pan?camera:0),55,geo.W-55);hubTarget=null;follow=true;if(tree){const wy=(e.clientY-box.top-oy)/scale;goTree(livingTree.nearestSurface(x,wy));update();return}hubGoal={x,y:templeHeight(x)};update();if(reduced){hubActor={...hubGoal};hubGoal=null;render()}});
 function keys(e){if(e.key==='Escape'){if(!pop.hidden){const bookClose=pop.querySelector('.skillbook-close');if(bookClose)bookClose.click();else close()}else if(!hub)returnToTree();return}if(hub&&temple&&tallTree&&pop.hidden&&!leaving&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();follow=false;cancelTreeMove();camera=clamp(camera+(e.key==='ArrowLeft'?-140:e.key==='ArrowRight'?140:0),0,maxCamera());cameraY=clamp(cameraY+(e.key==='ArrowUp'?-140:e.key==='ArrowDown'?140:0),0,maxCameraY());render();return}if(isABC()&&pop.hidden&&!leaving&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const direction=e.key==='ArrowRight'?1:-1,nearest=chamber.points.map((p,i)=>({i,x:p.x})).filter(p=>direction*(p.x-abcX)>10).sort((a,b)=>direction*(a.x-b.x))[0];if(nearest)goABC(nearest.i,false);return}if(hub||!pop.hidden||leaving)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){armed=null;choose(selected+(e.key==='ArrowRight'?1:-1))}}
 document.addEventListener('keydown',keys);const ro=new ResizeObserver(fit);ro.observe(view);
 setup(hub?null:group);if(hubRoute().panel)restoreRoute();else if(q.get('locked')==='1'&&!isTest())lockedNotice();raf=requestAnimationFrame(tick);
 return {firstPaint:hub?treeScene?.firstPaint:null,cancel(){window.removeEventListener('phonics:journey-synced',refreshPasses);unnav();disposePanel?.();cue.dispose();treeScene?.dispose();abcScene?.dispose();runner?.close();active=false;delete document.body.dataset.phonicsRegions;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect();document.removeEventListener('keydown',keys);save()}}
}
