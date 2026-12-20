import { PIGFISH_ART } from '../../free-talking-genius/character-art.js';
const $=id=>document.getElementById(id),stage=$('stage'),world=$('world'),actor=$('actor'),face=$('face'),notice=$('notice');
$('art').innerHTML=PIGFISH_ART;
const W=4800,H=3200,items=[['apple',450,360],['bridge',850,260],['garden',1350,440],['cloud',2000,280],['river',2100,980],['window',1450,1200],['school',850,1050],['fish',350,1150]].map(([word,x,y])=>{x*=2;y*=2;const el=document.createElement('div');el.className='word';el.textContent=word;el.style.left=x+'px';el.style.top=y+'px';$('words').append(el);return {word,x,y,el,done:false};});
let x=520,y=720,vx=0,vy=0,last=0,count=0,faceDir=-1;
const held=new Map(),keys=new Set(),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keyDirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
for(const b of document.querySelectorAll('nav button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);b.classList.add('held');});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{held.delete(e.pointerId);b.classList.remove('held');});}
window.addEventListener('keydown',e=>{if(keyDirs[e.key]){e.preventDefault();keys.add(e.key);}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>{held.clear();keys.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));});
let target=null;const marker=$("target");function aim(e){if(e.target.closest("header,nav"))return;const rect=world.getBoundingClientRect();target={x:Math.max(160,Math.min(W-160,e.clientX-rect.left)),y:Math.max(205,Math.min(terrain(Math.max(0,Math.min(W,e.clientX-rect.left)))-22,e.clientY-rect.top))};marker.style.left=target.x+"px";marker.style.top=target.y+"px";marker.hidden=false;}stage.addEventListener("pointerdown",aim);stage.addEventListener("pointermove",e=>{if(e.buttons===1)aim(e);});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function tick(t){const dt=last?Math.min(.04,(t-last)/1000):0;last=t;let dx=0,dy=0;for(const d of new Set([...held.values(),...[...keys].map(k=>keyDirs[k])])){dx+=dirs[d][0];dy+=dirs[d][1];}if(dx||dy){target=null;marker.hidden=true;}else if(target){const dist=Math.hypot(target.x-x,target.y-y);if(dist<12){target=null;marker.hidden=true;vx=0;vy=0;}else{dx=(target.x-x)/dist;dy=(target.y-y)/dist;}}const len=Math.hypot(dx,dy)||1;vx+=(dx/len*440-vx)*(1-Math.exp(-7*dt));vy+=(dy/len*440-vy)*(1-Math.exp(-7*dt));x=clamp(x+vx*dt,160,W-160);y=clamp(y+vy*dt,205,terrain(x)-22);if(Math.abs(vx)>12)faceDir=vx>0?-1:1;face.style.transform='scaleX('+faceDir+')';actor.classList.toggle('moving',Math.hypot(vx,vy)>20);stage.style.setProperty('--depth',String(Math.max(0,Math.min(1,y/H))));actor.style.left=x+'px';actor.style.top=y+'px';const sw=stage.clientWidth,sh=stage.clientHeight;const cx=clamp(x-sw/2,0,Math.max(0,W-sw)),cy=clamp(y-sh/2,0,Math.max(0,H-sh));world.style.transform='translate('+(-cx)+'px,'+(-cy)+'px)';parallax(cx,cy);for(const item of items){if(!item.done&&Math.abs(x-item.x)<(item.el.offsetWidth/2+18)&&Math.abs(y-item.y)<(item.el.offsetHeight/2+18)){item.done=true;item.el.classList.add('collected');count++;$('count').textContent=count+' / 8';notice.textContent=count===8?'All eight words collected!':'Collected: '+item.word;setTimeout(()=>item.el.remove(),320);}}requestAnimationFrame(tick);}
requestAnimationFrame(tick);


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

/* Two monumental landmarks, anchored to the world rather than the parallax layers. */
const landmarks=document.createElement('div');landmarks.className='reef-layer';landmarks.style.zIndex='2';world.append(landmarks);
function landmark(x,y,w,h,body){const el=document.createElement('div');el.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;pointer-events:none';el.innerHTML='<svg viewBox="0 0 500 850" width="100%" height="100%" preserveAspectRatio="none">'+body+'</svg>';landmarks.append(el);}
landmark(0,terrain(200)-780,540,850,`
<path d="M0 850V250L85 200L170 280L240 370L310 440L390 580L500 700V850Z" fill="#426775"/>
<path d="M0 250L85 200L170 280L110 320L0 310Z M170 280L240 370L310 440L220 430L110 320Z M310 440L390 580L500 700L360 650L220 430Z" fill="#709a99"/>
<path d="M0 310L110 320L220 430L360 650V850H0Z" fill="#537d83"/>
<g stroke="#9e8b88" stroke-width="2"><path d="M22 350H275V370H22Z M35 330H262V350H35Z" fill="#c6b4a3"/><path d="M48 330V155H250V330Z" fill="#d8c5ad"/><path d="M48 155L149 85L250 155Z" fill="#e8d6b8"/><path d="M36 155H262V170H36Z" fill="#f0dfc4"/>
<path d="M18 330V120H70V330Z M228 330V120H280V330Z" fill="#b9a7a4"/><path d="M10 120L44 70L78 120Z M220 120L254 70L288 120Z" fill="#e6cba3"/>
<path d="M110 330V243Q149 191 188 243V330Z" fill="#29495e"/><path d="M120 330V246Q149 208 178 246V330Z" fill="#426c7b"/>
<path d="M86 190H99V330H86Z M199 190H212V330H199Z" fill="#f2dfbd"/><path d="M36 143H52V202L44 194L36 202Z M246 143H262V202L254 194L246 202Z" fill="#b66e8b"/>
<path d="M134 145L127 128L141 135L149 118L157 135L171 128L164 145Z" fill="#e9bd65"/></g>
<g fill="#d5c3a8"><path d="M185 370H270V385H185Z M205 385H290V400H205Z M225 400H310V415H225Z"/></g>
<text x="150" y="390" text-anchor="middle" font-family="system-ui" font-size="16" fill="#f7e8cd">ROYAL PALACE</text>
`);
landmark(W-540,terrain(W-200)-780,540,850,`
<path d="M0 850V710L80 600L150 430L215 320L280 170L390 85L500 120V850Z" fill="#354d65"/>
<path d="M80 600L150 430L215 320L280 170L390 85L340 300L240 470L160 680Z" fill="#597e8b"/>
<path d="M390 85L500 120V850H390L340 300Z" fill="#294258"/>
<path d="M165 690V530L225 420L310 410L375 500V690Z" fill="#172b40" stroke="#79969c" stroke-width="8"/>
<path d="M185 690V540L238 444L300 436L355 510V690Z" fill="#101d31"/>
<g stroke="#a6a0a1" stroke-width="9"><path d="M204 505V690M235 462V690M266 444V690M297 444V690M328 480V690M190 565H352M190 625H352"/></g>
<g fill="#d6b577" stroke="#77634e" stroke-width="3"><rect x="249" y="575" width="34" height="31" rx="5"/><path d="M256 575V564Q266 550 276 564V575" fill="none" stroke-width="6"/><circle cx="266" cy="588" r="4" fill="#544a46"/></g>
<g fill="#9bc8c8"><path d="M130 660L115 610L140 580L155 630Z M365 690L352 635L375 600L390 650Z"/></g>
<text x="268" y="730" text-anchor="middle" font-family="system-ui" font-size="16" fill="#c7e1e4">CRYSTAL CAVERNS · LOCKED</text>
`);

/* Continuous cliff faces from the waterline to the existing landmark bases. */
const cliffWalls=document.createElement('div');cliffWalls.className='reef-layer';cliffWalls.style.zIndex='1';world.append(cliffWalls);
for(const side of ['west','east']){
 const wall=document.createElement('div');const bottom=terrain(side==='west'?200:W-200)-420;
 wall.style.cssText='position:absolute;top:180px;'+(side==='west'?'left:0':'right:0')+';width:360px;height:'+(bottom-180)+'px;pointer-events:none';
 wall.innerHTML='<svg viewBox="0 0 360 1000" preserveAspectRatio="none" width="100%" height="100%" style="'+(side==='east'?'transform:scaleX(-1)':'')+'"><path d="M0 0H230L265 65L245 145L300 220L270 320L315 410L280 510L320 620L285 720L340 850L360 1000H0Z" fill="#426775"/><path d="M0 0H95L130 120L85 260L145 400L90 550L155 730L100 1000H0Z" fill="#345363"/><path d="M95 0H230L265 65L245 145L130 120Z M85 260L245 145L300 220L270 320L145 400Z M145 400L315 410L280 510L320 620L155 730L90 550Z M155 730L285 720L340 850L360 1000H100Z" fill="#64888e"/><path d="M130 120L245 145L85 260Z M145 400L270 320L315 410Z M155 730L320 620L285 720Z" fill="#78999a"/></svg>';cliffWalls.append(wall);
}
