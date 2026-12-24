import{vocabulary,state}from './royal-quest.js?v=1';
import { PIGFISH_ART } from '../../free-talking-genius/character-art.js';
const $=id=>document.getElementById(id),stage=$('stage'),world=$('world'),actor=$('actor'),face=$('face'),notice=$('notice');
$('art').innerHTML=PIGFISH_ART;
// The Hungry Deep uses this same ocean, camera, input and surface jump.
// Its cast and inventory are independent of the jewel round.
const inStory=new URLSearchParams(location.search).has('story');
let story=null;
const W=4800,H=3200,items=inStory?[]:[['apple',450,360],['bridge',850,260],['garden',1350,440],['cloud',2000,280],['river',2100,980],['window',1450,1200],['school',850,1050],['fish',350,1150],['pear',580,510,false],['road',1050,360,false],['forest',1650,590,false],['rain',1850,460,false],['lake',1900,1150,false],['door',1250,990,false],['house',650,850,false],['bird',500,1320,false]].map(([word,x,y,correct=true],i)=>{word=vocabulary()[i];x*=2;y*=2;const el=document.createElement('div');el.className='word';el.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 5H36L46 18L24 44L2 18Z" fill="#63e9f3" stroke="#e6ffff" stroke-width="1.5"/><path d="M12 5L17 18L24 44L2 18Z" fill="#2596c4"/><path d="M36 5L31 18L24 44L46 18Z" fill="#167da9"/><path d="M12 5H36L31 18H17Z" fill="#c6ffff"/><path d="M17 18H31L24 44Z" fill="#72d9ed"/><path d="M2 18H46M12 5L17 18M36 5L31 18" fill="none" stroke="#e6ffff" stroke-opacity=".7"/></svg>';const label=document.createElement('span');label.textContent=word;el.append(label);el.style.left=x+'px';el.style.top=y+'px';$('words').append(el);return {word,x,y,el,correct,done:false};});
let x=new URLSearchParams(location.search).get('from')==='caves'?4200:570,y=2600,vx=0,vy=0,last=0,count=0,faceDir=-1,swimTilt=0,airborne=false,jumpCooldown=0,camZoom=1,camX=null,camY=null,camLeadX=0,camLeadY=0;
let savedJewels=[];try{savedJewels=JSON.parse(sessionStorage.getItem('royalJewels')||'[]')}catch{}for(const item of items){if(savedJewels.includes(item.word)){item.done=true;item.el.remove();count++;}}$('count').textContent=count+' jewels';const held=new Map(),keys=new Set(),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keyDirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
for(const b of document.querySelectorAll('nav button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);b.classList.add('held');});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{held.delete(e.pointerId);b.classList.remove('held');});}
window.addEventListener('keydown',e=>{if(keyDirs[e.key]){e.preventDefault();keys.add(e.key);}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>{held.clear();keys.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));});
let target=null;const marker=$("target");function aim(e){if(e.target.closest("header,nav")||story?.paused())return;const rect=world.getBoundingClientRect();target={x:Math.max(160,Math.min(W-160,(e.clientX-rect.left)/camZoom)),y:Math.max(170,Math.min(terrain(Math.max(0,Math.min(W,e.clientX-rect.left)))-22,(e.clientY-rect.top)/camZoom))};if(story)target=story.aim(e,target);if(!target){marker.hidden=true;return;}marker.style.left=target.x+"px";marker.style.top=target.y+"px";marker.hidden=false;}stage.addEventListener("pointerdown",aim);stage.addEventListener("pointermove",e=>{if(e.buttons===1)aim(e);});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function tick(t){
 if(story?.paused()&&camX!==null){last=t;requestAnimationFrame(tick);return;}
 const dt=last?Math.min(inStory?.12:.04,(t-last)/1000):0;last=t;
 if(story){
  const cmd=story.update(dt,x,y);
  if(cmd!==undefined){target=cmd;marker.hidden=true;if(!target)vx=vy=0;}
 }
 const pace=story?.pace(440)||440;
 let dx=0,dy=0;for(const d of new Set([...held.values(),...[...keys].map(k=>keyDirs[k])])){dx+=dirs[d][0];dy+=dirs[d][1];}if(dx||dy){target=null;marker.hidden=true;}else if(target){const dist=Math.hypot(target.x-x,target.y-y);if(dist<(story?Math.max(12,pace*dt*.65):12)){target=null;marker.hidden=true;vx=0;vy=0;}else{dx=(target.x-x)/dist;dy=(target.y-y)/dist;}}if(!story&&target&&Math.hypot(x-target.x,y-target.y)<85){if(target.x<390&&target.y>2400&&target.y<2800){location.href='./palace.html?v=39';return;}if(target.x>4350&&target.x<4630&&target.y>terrain(W-200)-430&&target.y<terrain(W-200)-65){location.href='./caves.html?from=ocean';return;}}const len=Math.hypot(dx,dy)||1;vx+=(dx/len*pace-vx)*(1-Math.exp(-7*dt));jumpCooldown=Math.max(0,jumpCooldown-dt);
if(!airborne&&y<170){airborne=true;target=null;marker.hidden=true;}
if(!airborne){vy+=(dy/len*pace-vy)*(1-Math.exp(-7*dt));if(y<=180&&vy<-100&&dy<-.2&&!jumpCooldown){airborne=true;vy=-470;target=null;marker.hidden=true;}}
else{vy+=850*dt;}
x=clamp(x+vx*dt,160,W-160);y=clamp(y+vy*dt,airborne?-100:170,terrain(x)-22);if(airborne&&y<=-100&&vy<0)vy=0;
if(airborne&&y>=170&&vy>0){airborne=false;y=175;vy=150;jumpCooldown=.65;target=null;marker.hidden=true;splash(x,170);}if(Math.abs(vx)>12)faceDir=vx>0?-1:1;const speed=Math.hypot(vx,vy);const desiredTilt=speed>20?Math.atan2(vy,Math.abs(vx))*180/Math.PI*(-faceDir):0;swimTilt+=(desiredTilt-swimTilt)*(1-Math.exp(-9*dt));face.style.transform='rotate('+swimTilt+'deg) scaleX('+faceDir+')';actor.classList.toggle('moving',Math.hypot(vx,vy)>20);if(!story)stage.style.setProperty('--depth',String(Math.max(0,Math.min(1,y/H))));actor.style.left=x+'px';actor.style.top=y+'px';const moving=Math.min(1,Math.hypot(vx,vy)/360);let zoomGoal=(1.20-.32*moving)*(stage.clientWidth<600&&stage.clientHeight>stage.clientWidth?.72:1);if(story)zoomGoal=story.seaZoom(stage.clientWidth<600&&stage.clientHeight>stage.clientWidth?.79:1,stage.clientWidth,stage.clientHeight);camZoom+=(zoomGoal-camZoom)*(1-Math.exp(-1.35*dt));const sw=stage.clientWidth/camZoom,sh=stage.clientHeight/camZoom;camLeadX+=(vx/pace*Math.max(0,sw*.5-52/camZoom)-camLeadX)*(1-Math.exp(-3.6*dt));camLeadY+=(vy/pace*sh*.23-camLeadY)*(1-Math.exp(-2.8*dt));const goalX=clamp(x-sw/2+camLeadX,0,Math.max(0,W-sw)),goalY=clamp(y-sh/2+camLeadY,0,Math.max(0,H-sh));camX=camX===null?goalX:camX+(goalX-camX)*(1-Math.exp(-3.2*dt));camY=camY===null?goalY:camY+(goalY-camY)*(1-Math.exp(-3.2*dt));let cx=clamp(camX,0,Math.max(0,W-sw)),cy=clamp(camY,0,Math.max(0,H-sh));if(story){
 camX=clamp(camX,x-sw*.72,x-sw*.28);camY=clamp(camY,y-sh*.68,y-sh*.32);cx=clamp(camX,0,Math.max(0,W-sw));cy=clamp(camY,0,Math.max(0,H-sh));
 }
 world.style.transformOrigin='0 0';world.style.transform='scale('+camZoom+') translate('+(-cx)+'px,'+(-cy)+'px)';parallax(cx,cy);cullScenery(cx,cy,sw,sh,t);story?.paint(cx,cy,camZoom,faceDir);for(const item of items){if(state()==='active'&&!item.done&&Math.abs(x-item.x)<(item.el.offsetWidth/2+18)&&Math.abs(y-item.y)<(item.el.offsetHeight/2+18)){item.done=true;item.el.classList.add('collected');count++;$('count').textContent=count+' jewels';notice.textContent='Collected: '+item.word;try{sessionStorage.setItem('royalJewels',JSON.stringify(items.filter(i=>i.done).map(i=>i.word)));}catch(e){}setTimeout(()=>item.el.remove(),320);}}requestAnimationFrame(tick);}
function splash(px,py){const el=document.createElement('div');el.style.cssText='position:absolute;left:'+px+'px;top:'+py+'px;z-index:8;pointer-events:none';world.append(el);for(let i=0;i<12;i++){const drop=document.createElement('i');drop.style.cssText='position:absolute;width:6px;height:9px;border-radius:60%;background:#e0ffff;box-shadow:0 0 3px #a3e6f0';el.append(drop);const dx=(i-5.5)*12,dy=25+Math.random()*45;drop.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+dx*.55+'px,-'+dy+'px)',opacity:1,offset:.45},{transform:'translate('+dx+'px,12px)',opacity:0}],{duration:650,easing:'linear',fill:'forwards'});}const ring=document.createElement('i');ring.style.cssText='position:absolute;left:-25px;top:-5px;width:50px;height:10px;border:2px solid #e0ffff;border-radius:50%';el.append(ring);ring.animate([{transform:'scale(.4)',opacity:1},{transform:'scale(2.8)',opacity:0}],{duration:700,fill:'forwards'});setTimeout(()=>el.remove(),750);}

let seed=817;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const layers=[];
function layer(z,factor){const el=document.createElement('div');el.className='reef-layer';el.style.zIndex=z;world.append(el);layers.push({el,factor});return el;}
const far=layer(0,.35),mid=layer(1,.68),back=layer(2,1),front=layer(4,1);
const floor=H-115;const terrain=x=>floor-65-48*Math.sin(x/230)-30*Math.sin(x/93);const ground=document.createElement('div');ground.className='terrain-ground';const pts=Array.from({length:97},(_,i)=>[i*50,terrain(i*50)]);ground.innerHTML='<svg viewBox="0 0 4800 3200" preserveAspectRatio="none"><defs><linearGradient id="reefGround" x2="0" y2="1"><stop stop-color="#759b94"/><stop offset="1" stop-color="#294453"/></linearGradient></defs><path d="M'+pts.map(p=>p.join(' ')).join(' L')+' L4800 3200 L0 3200Z" fill="url(#reefGround)" stroke="#8eaaa0" stroke-width="2"/></svg>';world.insertBefore(ground,back);
function svgAt(parent,x,y,w,h,body,cls=''){const el=document.createElement('div');el.className='reef-object '+cls;el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--period:'+(3+rand()*5)+'s;--delay:'+(-rand()*8)+'s';el.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+body+'</svg>';parent.append(el);}
const palettes=[['#427e88','#315d72','#609b9e'],['#658e9a','#486e83','#8db4b2'],['#967c9d','#665e84','#c3a6b3']];
function rock(p,x,y,w,h,c){svgAt(p,x,y,w,h,'<path fill="'+c[0]+'" d="M0 100V46L25 18L67 18L100 42V100Z"/><path fill="'+c[2]+'" d="M0 46L25 18H67L100 42L70 55H25Z"/><path fill="'+c[1]+'" d="M70 55L100 42V100H70Z"/>');}
for(let i=-2;i<22;i++){let px=i*340;rock(far,px,floor+120,380,200+rand()*340,['#23465d','#1c384e','#30566b']);if(i%3===0)rock(far,px+100,floor+100,180,470,['#294b61','#203b52','#36596c']);}
for(let i=-1;i<20;i++){let px=i*280;rock(mid,px,floor+50,310,90+rand()*150,['#365d70','#29495f','#487788']);}
const plants=[
'<g stroke-linejoin="round"><path fill="#327d79" d="M49 100C25 75 64 51 42 0C79 32 45 63 57 100Z"/><path fill="#63b5a0" d="M49 100C10 70 30 40 4 15C47 25 36 70 49 100Z"/><path fill="#85c7a5" d="M54 100C65 68 54 45 94 10C83 49 86 80 54 100Z"/><path d="M53 97Q39 65 47 22M48 94Q31 58 16 32M57 93Q72 55 85 29" stroke="#b0d8b2" stroke-width="1.5" fill="none" opacity=".65"/></g>',
'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#a9698b" stroke-width="12" d="M50 100V24M50 65L24 44L15 20M50 79L79 55L88 28M50 45L67 13"/><path stroke="#edb0ba" stroke-width="6" d="M47 95V24M47 65L24 44L15 20M47 79L79 55L88 28M47 45L67 13"/><path stroke="#f4c9bd" stroke-width="3" d="M24 44L8 40M79 55L96 49M67 13L72 5"/></g>',
'<g><path fill="#6b638f" d="M8 100V45Q23 30 38 45V100M36 100V17Q52 1 68 17V100M65 100V58Q80 42 95 58V100"/><path fill="#b29ac8" d="M8 100V45Q15 40 22 45V100M36 100V17Q44 11 51 17V100M65 100V58Q72 52 80 58V100"/><g fill="#514c75" stroke="#d1b9d6" stroke-width="3"><ellipse cx="23" cy="45" rx="15" ry="6"/><ellipse cx="52" cy="17" rx="16" ry="7"/><ellipse cx="80" cy="58" rx="15" ry="6"/></g></g>',
'<path fill="#62ad9d" d="M48 100Q15 67 18 12Q44 25 48 100M48 100Q48 35 73 3Q85 45 48 100M48 100Q73 54 94 51Q90 82 48 100"/>',
'<g fill="none" stroke="#d99aaf" stroke-width="8" stroke-linecap="round"><path d="M50 100V18M50 62Q20 54 17 28M50 75Q82 64 85 36M50 40L70 12"/></g>',
'<g fill="#b29ac8" stroke="#786f9e" stroke-width="3"><path d="M12 100V47Q25 37 38 47V100M40 100V16Q54 6 68 16V100M70 100V58Q82 48 94 58V100"/><ellipse cx="54" cy="16" rx="13" ry="5" fill="#655b86"/></g>',
'<g fill="none" stroke="#80c7a4" stroke-width="5"><path d="M50 100Q20 55 45 0M50 100Q85 60 72 10"/><path d="M36 65Q4 50 10 30M40 42Q68 25 65 8M68 63Q95 46 95 25"/></g>',
'<g fill="#e1b38e"><path d="M48 100L12 28Q48 0 88 28L52 100Z"/><path d="M50 94L30 25M50 94L50 12M50 94L70 25" stroke="#b37e79" fill="none" stroke-width="2"/></g>',
'<g fill="#d2a3b8"><circle cx="22" cy="65" r="20"/><circle cx="50" cy="42" r="27"/><circle cx="78" cy="67" r="20"/><path d="M12 65H88V100H12Z"/></g>',
'<g fill="#478f91"><path d="M50 100Q0 75 5 35Q40 40 50 100M50 100Q15 40 40 4Q65 40 50 100M50 100Q65 30 94 20Q100 70 50 100"/></g>',
'<g fill="#e5c18e" stroke="#a98673" stroke-width="2"><ellipse cx="30" cy="70" rx="22" ry="30"/><ellipse cx="65" cy="52" rx="24" ry="45"/><g fill="#a98673"><circle cx="25" cy="60" r="4"/><circle cx="68" cy="35" r="5"/><circle cx="61" cy="62" r="4"/></g></g>'
];
for(let i=0;i<15;i++){const cx=150+i*320,theme=i%4;const c=palettes[i%3];rock(back,cx,terrain(cx),100+rand()*90,35+rand()*55,c);for(let j=0;j<9;j++){const px=cx+(rand()-.5)*220;const kind=(theme*2+Math.floor(rand()*3))%plants.length;const h=kind===3||kind===6?70+rand()*75:30+rand()*35;svgAt(j%4===0?front:back,px,terrain(px)+(j%4===0?12:0),h*.8,h,plants[kind],'sway');}}
const giantKelp='<g><path fill="#286d70" d="M48 100C22 80 74 58 40 32C19 15 48 8 44 0C83 22 44 42 70 63C90 81 56 90 58 100Z"/><path fill="#42958a" d="M48 100C6 80 37 57 12 36C43 40 53 61 35 80Z"/><path fill="#62ad94" d="M55 100C88 77 52 58 92 30C68 65 99 80 55 100Z"/><path fill="none" stroke="#9ac7a3" stroke-width="1.2" d="M53 98C28 78 78 60 48 32Q36 15 48 5"/></g>';for(let i=0;i<13;i++){const cx=180+i*365;for(let j=0;j<3;j++){const px=cx+(j-1)*55,h=180+rand()*220;svgAt(j===1?front:back,px,terrain(px)+8,65+rand()*45,h,giantKelp,'sway giant-kelp');}}
for(let i=0;i<18;i++){const px=100+i*270;rock(front,px,terrain(px)+35,100+rand()*90,35+rand()*45,['#31545e','#233e50','#527b7b']);}
function parallax(cx,cy){for(const {el,factor} of layers){el.style.transform='translate('+cx*(1-factor)*.45+'px,'+0+'px)';}}


/* Continuous sculpted cliffs: each silhouette runs from the surface into the seabed. */
const distant=layer(0,.30),nearCliffs=layer(0,.62);
function sceneSVG(parent,x,y,w,h,view,body){const el=document.createElement('div');el.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;pointer-events:none';el.innerHTML='<svg viewBox="'+view+'" width="100%" height="100%" preserveAspectRatio="none" style="display:block">'+body+'</svg>';parent.append(el);return el;}
for(const [p,offset,shade,facet] of [[distant,0,'#27576e','#356b7e'],[nearCliffs,160,'#315f73','#427789']]){
 for(let i=0;i<8;i++){const px=i*760-350+offset,h=750+rand()*1250,w=440+rand()*350;sceneSVG(p,px,H-h,w,h,'0 0 300 600','<path d="M0 600V280L45 230L70 95L125 0L180 60L205 190L260 265L300 600Z" fill="'+shade+'"/><path d="M125 0L105 240L150 390L115 600H0V280L45 230L70 95Z" fill="'+facet+'" opacity=".65"/><path d="M125 0L180 60L205 190L260 265L300 600H220L175 330Z" fill="#173b53" opacity=".35"/>');}
}
const cliffs=layer(2,1);
const cliffShape='M0 0H230L270 120L245 300L320 490L285 690L350 890L310 1100L380 1330L345 1520L405 1730L365 1940L430 2110L390 2320L465 2500L500 2700L560 2850L690 3030L760 3200H0Z';
const cliffArt='<defs><linearGradient id="cliffTone" x2=".2" y2="1"><stop stop-color="#86b9b3"/><stop offset=".5" stop-color="#527d85"/><stop offset="1" stop-color="#365969"/></linearGradient></defs><path d="'+cliffShape+'" fill="url(#cliffTone)"/><path d="M0 0H110L145 250L95 510L180 770L130 1050L205 1350L150 1640L235 1910L185 2200L290 2500L260 2780L450 3200H0Z" fill="#345968" opacity=".68"/><path d="M110 0H230L270 120L245 300L145 250Z M95 510L245 300L320 490L285 690L180 770Z M130 1050L350 890L310 1100L380 1330L205 1350Z M150 1640L345 1520L405 1730L365 1940L235 1910Z M185 2200L430 2110L390 2320L465 2500L290 2500Z M260 2780L500 2700L560 2850L690 3030L450 3200Z" fill="#91b3ad" opacity=".42"/><path d="M145 250L245 300L95 510Z M180 770L350 890L130 1050Z M205 1350L380 1330L150 1640Z M235 1910L430 2110L185 2200Z M290 2500L465 2500L260 2780Z" fill="#b0c6b8" opacity=".19"/>';
sceneSVG(cliffs,0,0,760,H,'0 0 760 3200',cliffArt);
sceneSVG(cliffs,W-760,0,760,H,'0 0 760 3200','<g transform="translate(760 0) scale(-1 1)">'+cliffArt.replaceAll('cliffTone','cliffToneEast')+'</g>');
/* Monumental Ottoman / Persian inspired palace portal, with recessed arch and terraced foundation. */
sceneSVG(cliffs,15,terrain(200)-850,580,850,'0 0 580 850',`
<defs><linearGradient id="palStone" x2="1" y2=".2"><stop stop-color="#f1dbb7"/><stop offset="1" stop-color="#c7a9a0"/></linearGradient><linearGradient id="palDoor" x2="0" y2="1"><stop stop-color="#112e48"/><stop offset="1" stop-color="#386e82"/></linearGradient></defs>
<path d="M0 570H470L580 740V850H0Z" fill="#537c80"/><path d="M0 570H470L520 645H0Z" fill="#89aaa1"/><path d="M0 645H520L580 740H0Z" fill="#426776"/>
<g fill="#c5aca0"><path d="M28 540H450V560H28Z"/><path d="M16 560H466V580H16Z"/><path d="M4 580H482V600H4Z"/><path d="M0 600H498V620H0Z"/></g>
<path d="M62 540V250H410V540Z" fill="url(#palStone)"/><path d="M410 250L451 224V510L410 540Z" fill="#a48d91"/>
<path d="M82 250V192H390V250Z" fill="#e8cfae"/><path d="M105 192V160H367V192Z" fill="#d8bca3"/>
<path d="M135 160C135 100 205 95 236 35C267 95 337 100 337 160Z" fill="#62a9a6" stroke="#e8cba3" stroke-width="5"/><path d="M236 42Q205 100 205 160M236 42Q267 100 267 160" stroke="#a6d4bd" fill="none" stroke-width="3"/><path d="M236 35V16" stroke="#e8c477" stroke-width="4"/><circle cx="236" cy="12" r="6" fill="#e8c477"/>
<g fill="#e5c8aa" stroke="#b69b91" stroke-width="2"><path d="M25 540V180H82V540Z M390 540V180H447V540Z"/><path d="M18 180H89V196H18Z M383 180H454V196H383Z"/></g>
<g fill="#6ba7a5" stroke="#e7cda6" stroke-width="3"><path d="M20 180Q20 135 53 100Q86 135 86 180Z M385 180Q385 135 418 100Q451 135 451 180Z"/></g>
<g fill="#bc7890"><path d="M39 235H67V325L53 312L39 325Z M404 235H432V325L418 312L404 325Z"/></g>
<path d="M104 540V322Q104 254 236 207Q368 254 368 322V540Z" fill="#b39289"/><path d="M119 540V325Q119 270 236 225Q353 270 353 325V540Z" fill="#477e85" stroke="#d7c698" stroke-width="5"/><path d="M147 540V332Q147 288 236 248Q325 288 325 332V540Z" fill="#e9d2ad"/><path d="M164 540V338Q164 301 236 265Q308 301 308 338V540Z" fill="url(#palDoor)"/>
<path d="M236 275V540M175 420H297" stroke="#b7a17c" stroke-width="2" opacity=".6"/><g fill="#e6c37e"><circle cx="222" cy="433" r="4"/><circle cx="250" cy="433" r="4"/></g>
<g fill="#e7d3b6"><path d="M92 340H105V540H92Z M367 340H380V540H367Z"/><path d="M87 335H110V347H87Z M362 335H385V347H362Z"/></g>
<g fill="#e6bf75"><path d="M95 290L100 277L105 290L100 303Z M367 290L372 277L377 290L372 303Z"/></g>
<path d="M125 195H347V214H125Z" fill="#4b858a"/>

`);
sceneSVG(cliffs,W-590,terrain(W-200)-690,570,690,'0 0 570 690',`
<path d="M0 690L65 520L105 350L175 205L265 100L395 45L570 0V690Z" fill="#426777"/><path d="M65 520L105 350L175 205L265 100L220 320L145 510L100 690H0Z" fill="#729798"/><path d="M395 45L570 0V690H440L390 350Z" fill="#345566"/>
<path d="M145 625V360L220 255L330 235L415 335V625Z" fill="#142a40" stroke="#7c9a9e" stroke-width="10"/><path d="M165 625V370L230 275L320 255L395 345V625Z" fill="#101d31"/>
<path d="M175 610V380L235 285L315 270L385 350V610" fill="none" stroke="#6cc9ce" stroke-opacity=".55" stroke-width="5"/>
<g fill="#9bc8c8"><path d="M115 620L95 565L125 530L145 590Z M415 630L405 575L435 540L450 600Z"/></g>
`);
/* Flatten each boundary into one SVG image, isolating its paint from the live DOM. */
for(const side of [0,1]){
 const nodes=Array.from(cliffs.children).filter(n=>side===0?parseFloat(n.style.left)<W/2:parseFloat(n.style.left)>=W/2);
 if(!nodes.length)continue;
 const left=side===0?0:W-760;
 const body=nodes.map(n=>{const svg=n.firstElementChild;return '<svg x="'+(parseFloat(n.style.left)-left)+'" y="'+parseFloat(n.style.top)+'" width="'+parseFloat(n.style.width)+'" height="'+parseFloat(n.style.height)+'" viewBox="'+svg.getAttribute('viewBox')+'" preserveAspectRatio="none">'+svg.innerHTML+'</svg>';}).join('');
 const merged=document.createElement('div');merged.style.cssText='position:absolute;left:'+left+'px;top:0;width:760px;height:'+H+'px;pointer-events:none';
 const img=document.createElement('img');img.alt='';img.draggable=false;img.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="760" height="'+H+'" viewBox="0 0 760 '+H+'">'+body+'</svg>');
 merged.append(img);cliffs.append(merged);for(const n of nodes)n.remove();
}
/* Seabed treasures and small natural details. */
const shellArt=['<path d="M12 82Q-2 50 18 30Q32 8 50 18Q68 8 82 30Q102 50 88 82L50 98Z" fill="#e5bca8" stroke="#ad8887" stroke-width="3"/><path d="M50 94L18 34M50 94L34 22M50 94V18M50 94L66 22M50 94L82 34" fill="none" stroke="#f6ddbd" stroke-width="3"/>','<path d="M8 75Q5 32 43 18Q85 5 95 45Q103 75 68 87L30 95Z" fill="#b9a1c0"/><path d="M30 80Q10 43 47 31Q77 20 81 49Q84 70 59 71Q39 71 42 53Q45 43 57 49" fill="none" stroke="#e2c5cf" stroke-width="5"/>','<path d="M50 4L61 36L96 34L70 56L80 92L50 72L20 92L30 56L4 34L39 36Z" fill="#dba184" stroke="#b57978" stroke-width="3"/><circle cx="50" cy="48" r="6" fill="#f1c1a0"/>'];
for(let i=0;i<44;i++){const px=480+rand()*(W-960),size=14+rand()*28;svgAt(front,px,terrain(px)+5,size,size*.7,shellArt[i%3]);}
/* Moving marine silhouettes at two depth planes. */
const deepLife=layer(0,.43),midLife=layer(1,.78);
const whale='<path d="M8 48Q20 17 75 20Q125 19 165 43L181 46L181 57Q126 87 61 77Q16 75 8 48Z" fill="currentColor"/><g class="whale-tail"><path d="M164 43L187 36L198 17L210 42L235 25L229 54L207 65L178 57L164 59Z" fill="currentColor"/></g><path d="M92 68Q112 95 143 91L126 66Z" fill="currentColor"/><path d="M19 55Q70 80 145 65" fill="none" stroke="#83b1b7" stroke-width="2" opacity=".4"/><circle cx="31" cy="44" r="2" fill="#a7c8c7"/>';
const shark='<path d="M5 50Q50 27 105 37L135 9L142 40L185 48L185 60Q116 78 60 68Z" fill="currentColor"/><g class="shark-tail"><path d="M178 48L218 19L208 51L225 77L178 60Z" fill="currentColor"/></g><path d="M99 64L131 88L142 61Z" fill="currentColor"/><circle cx="32" cy="48" r="2" fill="#a0bdc0"/>';
const fish='<path d="M0 8Q9 -2 23 8Q9 18 0 8Z" fill="currentColor"/><g class="fish-tail"><path d="M21 8L32 1V15Z" fill="currentColor"/></g>';
function swimmer(parent,x,y,w,h,view,art,color,opacity,period,dir){const el=sceneSVG(parent,x,y,w,h,view,art);el.style.color=color;el.style.opacity=opacity;el.dataset.swimmer='1';const svg=el.firstElementChild;const facing=-1;svg.style.transform='scaleX('+(dir*facing)+')';if(!matchMedia('(prefers-reduced-motion: reduce)').matches){el.animate([{transform:'translate(-'+(dir*600)+'px,0)'},{transform:'translate('+(dir*600)+'px,65px)'},{transform:'translate('+(-dir*600)+'px,0)'}].map((k,i)=>({...k,transform:'translate('+([ -dir*600,dir*600,-dir*600][i])+'px,'+(i===1?65:0)+'px)'})),{duration:period,iterations:Infinity,delay:-rand()*period,easing:'ease-in-out'});svg.animate([{transform:'scaleX('+(dir*facing)+')',offset:0},{transform:'scaleX('+(dir*facing)+')',offset:.5},{transform:'scaleX('+(-dir*facing)+')',offset:.5},{transform:'scaleX('+(-dir*facing)+')',offset:1}],{duration:period,iterations:Infinity,delay:el.getAnimations()[0].effect.getTiming().delay,easing:'linear'});}}
for(let i=0;i<4;i++)swimmer(deepLife,550+i*1150,420+i%2*570,340+rand()*170,140,'0 0 240 100',whale,'#183d56',.48,44000+i*6000,i%2?1:-1);
for(let i=0;i<7;i++)swimmer(deepLife,350+i*720,1100+rand()*1250,125+rand()*100,65,'0 0 230 100',shark,'#17384e',.52,26000+i*2300,i%2?1:-1);
for(let i=0;i<13;i++){let school='';for(let j=0;j<16;j++){const fx=rand()*210,fy=rand()*85,sc=.4+rand()*.65;school+='<g transform="translate('+fx+' '+fy+') scale('+sc+')">'+fish+'</g>';}swimmer(i%2?midLife:deepLife,300+i*365,330+rand()*2200,180+rand()*100,95,'0 0 250 110',school,i%2?'#83bfc0':'#396f86',i%2?.48:.55,18000+i*1300,i%2?1:-1);}

/* Tail strokes share the existing offscreen animation pause mechanism. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const tail of world.querySelectorAll('.whale-tail')){tail.style.transformOrigin='170px 50px';tail.animate([{transform:'rotate(-12deg) scaleY(.85)'},{transform:'rotate(12deg) scaleY(1.08)'},{transform:'rotate(-12deg) scaleY(.85)'}],{duration:1900,iterations:Infinity,easing:'ease-in-out'});}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
for(const tail of world.querySelectorAll(inStory?'.shark-tail':'.shark-tail,.fish-tail')){
 const fish=tail.classList.contains('fish-tail');tail.style.transformBox='fill-box';tail.style.transformOrigin='left center';
 tail.animate([{transform:'scaleX(1) rotate(-8deg)'},{transform:'scaleX(.55) rotate(8deg)'},{transform:'scaleX(1) rotate(-8deg)'}],{duration:fish?480:1050,delay:fish?-rand()*480:0,iterations:Infinity,easing:'ease-in-out'});
}}
/* Cached world-space bounds; no per-object layout reads during swimming. */
/* Batch static reef rocks into local 600px SVG tiles, retaining layer order and culling. */
for(const parent of [far,mid,back,front]){
 const groups=new Map();
 for(const node of Array.from(parent.children)){
  if(!node.classList.contains('reef-object')||node.classList.contains('sway'))continue;
  const px=parseFloat(node.style.left),py=parseFloat(node.style.top),w=parseFloat(node.style.width),h=parseFloat(node.style.height);
  const key=Math.floor(px/600);if(!groups.has(key))groups.set(key,[]);groups.get(key).push({node,x:px-w/2,y:py-h,w,h});
 }
 for(const group of groups.values()){
  const x=Math.min(...group.map(e=>e.x)),y=Math.min(...group.map(e=>e.y)),w=Math.max(...group.map(e=>e.x+e.w))-x,h=Math.max(...group.map(e=>e.y+e.h))-y;
  const body=group.map(e=>'<svg x="'+(e.x-x)+'" y="'+(e.y-y)+'" width="'+e.w+'" height="'+e.h+'" viewBox="0 0 100 100" preserveAspectRatio="none">'+e.node.firstElementChild.innerHTML+'</svg>').join('');
  const tile=sceneSVG(parent,x,y,w,h,'0 0 '+w+' '+h,body);parent.insertBefore(tile,group[0].node);for(const e of group)e.node.remove();
 }
}
const cullEntries=layers.flatMap(({el,factor})=>Array.from(el.children).map(node=>{const w=parseFloat(node.style.width),h=parseFloat(node.style.height),px=parseFloat(node.style.left),py=parseFloat(node.style.top),reef=node.classList.contains('reef-object');return {node,factor,x:px-(reef?w:0),y:py-(reef?h:0),w:reef?w*2:w,h:reef?h*2:h,moving:node.dataset.swimmer==='1',visible:true};}));
let lastCull=-Infinity;
function cullScenery(cx,cy,sw,sh,t){if(t-lastCull<100)return;lastCull=t;for(const e of cullEntries){const pad=300+(e.moving?650:0),left=e.x+cx*(1-e.factor)*.45;const visible=e.node.parentElement===cliffs||left+e.w>=cx-pad&&left<=cx+sw+pad&&e.y+e.h>=cy-pad&&e.y<=cy+sh+pad;if(visible===e.visible)continue;e.visible=visible;e.node.style.visibility=visible?'':'hidden';e.node.style.display=visible||e.moving?'':'none';if(e.moving){e.node.style.contentVisibility=visible?'visible':'hidden';for(const anim of e.node.getAnimations({subtree:true})){if(visible)anim.play();else anim.pause();}}}}

async function launchOcean(){
 if(inStory){
  const {expedition}=await import('./tides.js?v=6');
  story=await expedition('sea',stage);
  if(!story)return;
  ({x,y}=story.spawn);
 }
 requestAnimationFrame(tick);
}
launchOcean().catch(error=>{
 console.error(error);
 notice.textContent='Could not start the adventure. Reload to try again.';
});
