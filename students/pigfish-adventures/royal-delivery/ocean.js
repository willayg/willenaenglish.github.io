import { PIGFISH_ART } from '../../free-talking-genius/character-art.js';
const $=id=>document.getElementById(id),stage=$('stage'),world=$('world'),actor=$('actor'),face=$('face'),notice=$('notice');
$('art').innerHTML=PIGFISH_ART;
const W=4800,H=3200,items=[['apple',450,360],['bridge',850,260],['garden',1350,440],['cloud',2000,280],['river',2100,980],['window',1450,1200],['school',850,1050],['fish',350,1150]].map(([word,x,y])=>{x*=2;y*=2;const el=document.createElement('div');el.className='word';el.textContent=word;el.style.left=x+'px';el.style.top=y+'px';$('words').append(el);return {word,x,y,el,done:false};});
let x=520,y=720,vx=0,vy=0,last=0,count=0,faceDir=-1;
const held=new Map(),keys=new Set(),dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},keyDirs={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
for(const b of document.querySelectorAll('nav button')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);b.classList.add('held');});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{held.delete(e.pointerId);b.classList.remove('held');});}
window.addEventListener('keydown',e=>{if(keyDirs[e.key]){e.preventDefault();keys.add(e.key);}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>{held.clear();keys.clear();document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));});
let target=null;const marker=$("target");function aim(e){if(e.target.closest("header,nav"))return;const rect=world.getBoundingClientRect();target={x:Math.max(24,Math.min(W-24,e.clientX-rect.left)),y:Math.max(205,Math.min(H-145,e.clientY-rect.top))};marker.style.left=target.x+"px";marker.style.top=target.y+"px";marker.hidden=false;}stage.addEventListener("pointerdown",aim);stage.addEventListener("pointermove",e=>{if(e.buttons===1)aim(e);});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function tick(t){const dt=last?Math.min(.04,(t-last)/1000):0;last=t;let dx=0,dy=0;for(const d of new Set([...held.values(),...[...keys].map(k=>keyDirs[k])])){dx+=dirs[d][0];dy+=dirs[d][1];}if(dx||dy){target=null;marker.hidden=true;}else if(target){const dist=Math.hypot(target.x-x,target.y-y);if(dist<12){target=null;marker.hidden=true;vx=0;vy=0;}else{dx=(target.x-x)/dist;dy=(target.y-y)/dist;}}const len=Math.hypot(dx,dy)||1;vx+=(dx/len*440-vx)*(1-Math.exp(-7*dt));vy+=(dy/len*440-vy)*(1-Math.exp(-7*dt));x=clamp(x+vx*dt,60,W-60);y=clamp(y+vy*dt,205,H-145);if(Math.abs(vx)>12)faceDir=vx>0?-1:1;face.style.transform='scaleX('+faceDir+')';actor.classList.toggle('moving',Math.hypot(vx,vy)>20);stage.style.setProperty('--depth',String(Math.max(0,Math.min(1,y/H))));actor.style.left=x+'px';actor.style.top=y+'px';const sw=stage.clientWidth,sh=stage.clientHeight;const cx=clamp(x-sw/2,0,Math.max(0,W-sw)),cy=clamp(y-sh/2,0,Math.max(0,H-sh));world.style.transform='translate('+(-cx)+'px,'+(-cy)+'px)';parallax(cx,cy);for(const item of items){if(!item.done&&Math.abs(x-item.x)<(item.el.offsetWidth/2+18)&&Math.abs(y-item.y)<(item.el.offsetHeight/2+18)){item.done=true;item.el.classList.add('collected');count++;$('count').textContent=count+' / 8';notice.textContent=count===8?'All eight words collected!':'Collected: '+item.word;setTimeout(()=>item.el.remove(),320);}}requestAnimationFrame(tick);}
requestAnimationFrame(tick);


let seed=817;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const layers=[];
function layer(z,factor){const el=document.createElement('div');el.className='reef-layer';el.style.zIndex=z;world.append(el);layers.push({el,factor});return el;}
const far=layer(0,.35),mid=layer(1,.68),back=layer(2,1),front=layer(4,1.08);
const floor=H-115;
function svgAt(parent,x,y,w,h,body,cls=''){const el=document.createElement('div');el.className='reef-object '+cls;el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--period:'+(3+rand()*5)+'s;--delay:'+(-rand()*8)+'s';el.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none">'+body+'</svg>';parent.append(el);}
const palettes=[['#427e88','#315d72','#609b9e'],['#658e9a','#486e83','#8db4b2'],['#967c9d','#665e84','#c3a6b3']];
function rock(p,x,y,w,h,c){svgAt(p,x,y,w,h,'<path fill="'+c[0]+'" d="M0 100V46L25 18L67 18L100 42V100Z"/><path fill="'+c[2]+'" d="M0 46L25 18H67L100 42L70 55H25Z"/><path fill="'+c[1]+'" d="M70 55L100 42V100H70Z"/>');}
for(let i=-2;i<22;i++){let px=i*340;rock(far,px,floor+120,380,200+rand()*340,['#23465d','#1c384e','#30566b']);if(i%3===0)rock(far,px+100,floor+100,180,470,['#294b61','#203b52','#36596c']);}
for(let i=-1;i<20;i++){let px=i*280;rock(mid,px,floor+50,310,90+rand()*150,['#365d70','#29495f','#487788']);}
const plants=[
'<path fill="#62ad9d" d="M48 100Q15 67 18 12Q44 25 48 100M48 100Q48 35 73 3Q85 45 48 100M48 100Q73 54 94 51Q90 82 48 100"/>',
'<g fill="none" stroke="#d99aaf" stroke-width="8" stroke-linecap="round"><path d="M50 100V18M50 62Q20 54 17 28M50 75Q82 64 85 36M50 40L70 12"/></g>',
'<g fill="#b29ac8" stroke="#786f9e" stroke-width="3"><path d="M12 100V47Q25 37 38 47V100M40 100V16Q54 6 68 16V100M70 100V58Q82 48 94 58V100"/><ellipse cx="54" cy="16" rx="13" ry="5" fill="#655b86"/></g>',
'<g fill="none" stroke="#80c7a4" stroke-width="5"><path d="M50 100Q20 55 45 0M50 100Q85 60 72 10"/><path d="M36 65Q4 50 10 30M40 42Q68 25 65 8M68 63Q95 46 95 25"/></g>',
'<g fill="#e1b38e"><path d="M48 100L12 28Q48 0 88 28L52 100Z"/><path d="M50 94L30 25M50 94L50 12M50 94L70 25" stroke="#b37e79" fill="none" stroke-width="2"/></g>',
'<g fill="#d2a3b8"><circle cx="22" cy="65" r="20"/><circle cx="50" cy="42" r="27"/><circle cx="78" cy="67" r="20"/><path d="M12 65H88V100H12Z"/></g>',
'<g fill="#478f91"><path d="M50 100Q0 75 5 35Q40 40 50 100M50 100Q15 40 40 4Q65 40 50 100M50 100Q65 30 94 20Q100 70 50 100"/></g>',
'<g fill="#e5c18e" stroke="#a98673" stroke-width="2"><ellipse cx="30" cy="70" rx="22" ry="30"/><ellipse cx="65" cy="52" rx="24" ry="45"/><g fill="#a98673"><circle cx="25" cy="60" r="4"/><circle cx="68" cy="35" r="5"/><circle cx="61" cy="62" r="4"/></g></g>'
];
for(let i=0;i<15;i++){const cx=150+i*320,theme=i%4;const c=palettes[i%3];rock(back,cx,floor,100+rand()*90,35+rand()*55,c);for(let j=0;j<9;j++){const px=cx+(rand()-.5)*220;const kind=(theme*2+Math.floor(rand()*3))%plants.length;const h=kind===3||kind===6?70+rand()*75:30+rand()*35;svgAt(j%4===0?front:back,px,floor+(j%4===0?12:0),h*.8,h,plants[kind],'sway');}}
for(let i=0;i<18;i++){const px=100+i*270;rock(front,px,floor+35,100+rand()*90,35+rand()*45,['#31545e','#233e50','#527b7b']);}
function parallax(cx,cy){for(const {el,factor} of layers){el.style.transform='translate('+cx*(1-factor)+'px,'+cy*(1-factor)*.15+'px)';}}
