import {WORDS,CHAPTERS,STARTS,ROUTE,SITES,getOptions,validateSave} from './echo-temple-course.js?v=2';
import {bindJourneyHud} from './journey-hud.js?v=1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=windcliff1';
const $=s=>document.querySelector(s),cv=$('#echo-scene'),g=cv.getContext('2d'),board=$('#echo-targets'),param=new URLSearchParams(location.search);
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),wait=ms=>new Promise(r=>setTimeout(r,ms)),motion=matchMedia('(prefers-reduced-motion: reduce)').matches?0.4:1;
const art=new Image();art.src='./bunny-fox-iso-atlas.webp';
const DIRECTION=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'],ANGLE={e:0,se:30,sse:60,s:90,ssw:120,sw:150,w:180,nw:210,nnw:240,n:270,nne:300,ne:330};
function profile(){try{const s=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(s?.profiles?.some(x=>x.id===s.active))return s.active}catch{}return 'guest'}
let preview=clamp(Number(param.get('stage'))||0,0,4),start=preview?STARTS[preview-1]:0,key='willena:echo-temple:v1:'+ROUTE+':'+profile()+(preview?':preview-'+preview:'');
let saved=null;try{if(param.get('fresh')==='1')localStorage.removeItem(key);else saved=JSON.parse(localStorage.getItem(key))}catch{}
let {row,part}=validateSave(saved,start),mode='cover',busy=true,active=false,actor={x:0,y:1.5,dir:'se',frame:0},target=null,serial=0,options=[],retiring=[],bursts=[],wordStart=0,guide=row===start&&part===0,cam={x:0,y:0},w=1,h=1,d=1,scale=1,tw=42,th=23,last=performance.now(),guideMark=null,wrong=null;
const GATES=[{x:-3.5,y:-3.5,c:'#e8bb87'},{x:3.5,y:-3.5,c:'#b6a9f1'},{x:3.5,y:3.5,c:'#83dfc8'},{x:-3.5,y:3.5,c:'#f2c1d9'}];
const FLOWERS=[[-5,-5],[-6,-2],[-5,2],[-3,6],[1,6],[5,4],[6,0],[5,-5],[1,-6],[-1,-5],[-5,5],[4,0],[0,4],[-1,-4]];
const rng=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const proj=(x,y)=>({x:(x-y)*tw,y:(x+y)*th});
const screen=(x,y)=>{const q=proj(x,y);return{x:w/2+q.x-cam.x,y:h*.61+q.y-cam.y}};
const fromScreen=(x,y)=>{const a=(x-w/2+cam.x)/tw,b=(y-h*.61+cam.y)/th;return{x:clamp((a+b)/2,-6.8,6.8),y:clamp((b-a)/2,-6.8,6.8)}};
function resize(){w=cv.clientWidth||1;h=cv.clientHeight||1;d=Math.min(devicePixelRatio||1,2);cv.width=w*d;cv.height=h*d;scale=clamp(Math.min(w,h)/440,.73,1.3);tw=47*scale;th=25*scale}
new ResizeObserver(resize).observe(cv);resize();
const path=(points,color,stroke=null,width=1)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}};
const oval=(x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);g.fillStyle=c;g.fill()};
const line=(pts,c,width=1)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.stroke()};
function glow(x,y,r,c){const a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
function diamond(x,y,rx,ry,color,stroke){path([[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],color,stroke)}
function block(x,y,rx,ry,depth,col,side,front){
 path([[x-rx,y],[x,y+ry],[x,y+ry+depth],[x-rx,y+depth]],side);
 path([[x+rx,y],[x,y+ry],[x,y+ry+depth],[x+rx,y+depth]],front);
 diamond(x,y,rx,ry,col);
}
function ground(){
 const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#244653');q.addColorStop(.65,'#5f8681');q.addColorStop(1,'#d8bb91');g.fillStyle=q;g.fillRect(0,0,w,h);
 const p=screen(0,0),rx=14*tw,ry=14*th;block(p.x,p.y,rx,ry,52*scale,'#8faba0','#485f61','#627c75');
 for(let y=-6.5;y<=6.5;y++)for(let x=-6.5;x<=6.5;x++){const q=screen(x,y);if(q.x<-tw||q.x>w+tw||q.y<-th||q.y>h+th)continue;
  const central=Math.abs(x)<2&&Math.abs(y)<2,road=Math.abs(x)<1||Math.abs(y)<1,col=(central?['#cfc9ae','#c4c4aa','#b9baa1']:road?['#a9b8a3','#b3beaa','#a3b3a3']:['#86a59a','#8aaa9e','#91afa0','#9bb3a2'])[Math.floor(rng(x*7+y*37)*(central||road?3:4))];
  diamond(q.x,q.y,tw+.6,th+.4,col,'#526d6821');
  if((central||road)&&rng(x+y*19)>.63)line([[q.x-14*scale,q.y],[q.x-3*scale,q.y+5*scale],[q.x+10*scale,q.y+2*scale]],'#8d9c8b88',1*scale)
 }
 const center=screen(0,0);for(let k=0;k<3;k++){const r=(4.3-k*.24)*tw;line([[center.x-r,center.y],[center.x,center.y-r*th/tw],[center.x+r,center.y],[center.x,center.y+r*th/tw],[center.x-r,center.y]],['#6b8e853d','#e8ddb76e','#5b847377'][k],2*scale)}
 for(let i=0;i<16;i++){const x=((i*233+last*.008)%1200)/1200*w,y=rng(i*13)*h;oval(x,y,1*scale,1*scale,'#f9f0b273')}
}
function stone(q,t,choice=null){
 const s=scale,light=choice?choice.state==='wrong'?'#ff7c99':'#9ee5d8':'#bad6bc';
 block(q.x,q.y,24*s,13*s,8*s,'#b7bca5','#52706f','#7b9585');
 block(q.x,q.y-7*s,17*s,8*s,5*s,'#d5d0b6','#6a8984','#8ea797');
 if(!choice)return;
 const u=choice.retire?clamp(1-(t-choice.retire)/(460*motion),0,1):clamp((t-choice.born)/470,0,1),a=ease(u);if(a<=.02)return;
 g.save();g.translate(q.x,q.y-9*s);g.scale(a*s,a*s);g.globalAlpha=.4+.6*a;
 const bob=Math.sin(t/680+choice.id)*1.8;glow(0,-30+bob,47,light+'70');
 const grad=g.createLinearGradient(-24,-56,22,1);grad.addColorStop(0,'#f9f4c9');grad.addColorStop(.44,light);grad.addColorStop(1,'#507b81');
 const tilt=(rng(choice.id)-.5)*6;path([[-25,0],[-31,-26],[-18+tilt,-53],[7+tilt,-59],[26,-35],[25,-6],[10,7]],grad);
 line([[-22,-28],[-11+tilt,-47],[5+tilt,-51],[19,-36]],'#f1fff1b8',2);
 g.fillStyle='#284c56';g.font='700 '+(choice.value.length>2?20:choice.value.length>1?24:29)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(choice.value,0,-25);
 g.restore()
}
function gateway(q,idx,lit,t,central=false){
 const s=scale,c=central?'#bce6c7':GATES[idx].c,ww=central?1.5:1;
 g.save();g.translate(q.x,q.y);g.scale(s*ww,s*ww);
 block(0,0,49,24,9,'#c8c9ad','#708982','#8da093');block(0,-9,39,20,7,'#e0d7bc','#8aa094','#aab3a0');
 const color=lit?'#e0d7ba':'#b4bda8',shade='#526f75';
 // Four arch buttresses are drawn as the same raised foundation, not a stuck-on sprite.
 path([[-34,-13],[-37,-69],[-20,-98],[0,-109],[22,-99],[36,-70],[34,-13],[22,-7],[20,-66],[10,-83],[0,-91],[-11,-82],[-22,-65],[-22,-7]],color);
 path([[34,-13],[36,-70],[22,-99],[14,-96],[28,-66],[26,-8]],shade);
 line([[-32,-17],[-33,-67],[-17,-94],[0,-104],[18,-93]],'#fff0ce88',2);
 if(lit){glow(0,-46,77,c+'7d');const q=g.createLinearGradient(0,-82,0,0);q.addColorStop(0,c);q.addColorStop(1,'#213f4b');path([[-20,-10],[-19,-65],[0,-89],[19,-65],[20,-10]],q);for(let k=0;k<8;k++)oval(Math.sin(k*2.4+t/570)*15,-15-(k*9+t/45)%68,1.6,1.6,'#fff5c0')}
 else path([[-20,-10],[-19,-65],[0,-89],[19,-65],[20,-10]],'#345a62');
 const jewel=central?(mode==='return'?'#fff0a5':'#86d8cd'):lit?c:'#6f9994';diamond(0,-91,9,14,jewel);if(lit)glow(0,-91,25,c+'9a');g.restore()
}
function plant(q,i,t,lit){
 const s=scale,a=Math.sin(t/800+i)*4*s;g.save();g.translate(q.x,q.y);g.scale(s,s);
 oval(0,0,13,6,'#567d745b');line([[0,0],[-2,-18],[2+a,-32]],'#486d66',2.6);
 path([[0,-5],[-16,-18],[-22,-28],[-11,-25],[3,-14]],lit?'#7bb394':'#72948b');
 path([[0,-9],[14,-23],[21,-24],[15,-15]],lit?'#9ec898':'#7d9e93');
 if(lit){const c=['#efb3bb','#e6cc94','#96e1cc'][i%3];glow(a,-29,21,c+'60');for(let k=0;k<5;k++){const z=k*TAU/5;oval(a+Math.cos(z)*6,-31+Math.sin(z)*5,5.5,4.3,c)}oval(a,-31,3,3,'#fff2b3')}
 g.restore()
}
function drawActor(q){
 const s=scale;oval(q.x,q.y+1,20*s,8*s,'#24424b50');
 if(art.complete&&art.naturalWidth>=6144){const sw=256,sh=349,dw=79*s,dh=sh*dw/sw;g.drawImage(art,(Math.floor(actor.frame)%24)*sw,DIRECTION.indexOf(actor.dir)*sh,sw,sh,q.x-dw/2,q.y-dh+5*s,dw,dh)}
 else {g.fillStyle='#f2b07b';oval(q.x,q.y-16*s,19*s,12*s,'#f2b07b');oval(q.x+9*s,q.y-23*s,12*s,12*s,'#fff2d8');oval(q.x+4*s,q.y-36*s,3.5*s,12*s,'#fff2d8');oval(q.x+12*s,q.y-36*s,4*s,12*s,'#fff2d8')}
 if(mode==='return'){const word=WORDS[row]?.word;if(word){g.save();g.translate(q.x,q.y-108*s);glow(0,0,38*s,'#ffeaa16e');g.font='700 '+(18*s)+'px Poppins,sans-serif';g.fillStyle='#fff6cf';g.textAlign='center';g.fillText(word,0,0);g.restore()}}
}
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;g.setTransform(d,0,0,d,0,0);
 if(target){const dx=target.x-actor.x,dy=target.y-actor.y,q=proj(dx,dy),dist=Math.hypot(q.x,q.y),vel=215*scale*dt;
  if(dist<Math.max(4,vel)){actor.x=target.x;actor.y=target.y;const cb=target.arrive;target=null;actor.frame=0;cb?.()}
  else{actor.x+=dx*vel/dist;actor.y+=dy*vel/dist;const angle=(Math.atan2(q.y,q.x)*180/Math.PI+360)%360;actor.dir=DIRECTION.reduce((best,a)=>Math.abs(((angle-ANGLE[a]+540)%360)-180)<Math.abs(((angle-ANGLE[best]+540)%360)-180)?a:best,'e');actor.frame=(actor.frame+dt*12)%24}
 }
 const p=proj(actor.x,actor.y);cam.x+=(p.x-cam.x)*Math.min(1,dt*6);cam.y+=(p.y-cam.y)*Math.min(1,dt*6);ground();
 retiring=retiring.filter(c=>t-c.retire<460*motion);bursts=bursts.filter(b=>t-b.t<950);
 const objects=SITES.map(site=>({x:site.x,y:site.y,draw:q=>{stone(q,t);const cs=[...retiring,...options].filter(c=>c.id===site.id);for(const c of cs)stone(q,t,c)}}));
 GATES.forEach((v,i)=>objects.push({...v,draw:q=>gateway(q,i,row>0&&row>=(STARTS[i+1]??WORDS.length),t)}));
 FLOWERS.forEach(([x,y],i)=>objects.push({x,y,draw:q=>plant(q,i,t,row/WORDS.length>i/FLOWERS.length)}));
 objects.push({x:0,y:0,draw:q=>gateway(q,0,mode==='return'||mode==='explore',t,true)},{x:actor.x,y:actor.y,draw:drawActor});
 objects.sort((a,b)=>a.x+a.y-b.x-b.y).forEach(o=>{const q=screen(o.x,o.y);if(q.x>-160&&q.x<w+160&&q.y>-160&&q.y<h+180)o.draw(q)});
 for(const b of bursts){const u=(t-b.t)/950,q=screen(b.x,b.y);g.globalAlpha=1-u;for(let i=0;i<16;i++){const a=i*TAU/16;oval(q.x+Math.cos(a)*u*65*scale,q.y-26*scale+Math.sin(a)*u*43*scale,2.5*scale,2*scale,b.c)}g.globalAlpha=1}
 positionTargets();requestAnimationFrame(frame)
}
function persist(){try{localStorage.setItem(key,JSON.stringify({row,part}))}catch{}}
const journey=bindJourneyHud({header:$('#echo-header'),home:$('#echo-home'),listenWrap:$('#echo-center'),listen:$('#echo-listen'),chapters:$('#echo-stages'),utilities:$('#echo-utilities'),mute:$('#echo-mute'),fullscreen:$('#echo-fullscreen'),theme:'echo',onListen:()=>void hear(),onStage:n=>{if(n<1||n>4)return;const u=new URL(location.href);u.searchParams.set('stage',n);u.searchParams.set('fresh','1');location.assign(u)}});
function hud(){document.body.dataset.mode=mode;document.body.dataset.row=String(row);document.body.dataset.part=String(part);const r=WORDS[row];journey.update({labels:CHAPTERS,stage:r?.stage??4,total:WORDS.length,completed:row});$('#echo-slots').replaceChildren(...(r?.pieces||[]).map((v,i)=>{const s=document.createElement('span');s.className=i<part?'found':i===part?'active':'';s.textContent=i<part?v:'·';return s}))}
function say(src){const n=++serial;music.setSpeechActive(true);return speak([src]).finally(()=>{if(n===serial)music.setSpeechActive(false)})}
function hear(){if(active&&WORDS[row]&&!busy){music.unlock();return say(WORDS[row].audio)}}
function clearTargets(){const t=performance.now();for(const c of options)retiring.push({...c,retire:t});options=[];board.replaceChildren()}
function makeTargets(){
 clearTargets();const r=WORDS[row];if(!r||part>=r.pieces.length){mode='return';makeReturn();return}
 mode='hunt';const time=performance.now();options=getOptions(row,part).map((c,i)=>{const b=document.createElement('button');b.type='button';b.className='echo-hit';b.setAttribute('aria-label','Find '+c.value);b.dataset.value=c.value;const v={...c,el:b,born:time+40*i,state:'idle'};b.onclick=()=>pick(v);board.append(b);
 if(guide&&c.value===r.pieces[part]){guideMark=document.createElement('span');guideMark.className='guide';guideMark.textContent='여기';b.append(guideMark)}return v});busy=false;hud();warm([r.audio]);void hear()
}
function makeReturn(){
 board.replaceChildren();const b=document.createElement('button');b.id='echo-return';b.className='echo-hit';b.type='button';b.setAttribute('aria-label','Return to the temple');b.onclick=returnWord;const s=document.createElement('span');s.className='guide';s.textContent='여기';if(guide||row===start)b.append(s);board.append(b);busy=false;hud();void hear()
}
function positionTargets(){
 const place=(b,q,kind)=>{const off=q.x<30||q.x>w-30||q.y<140||q.y>h-28;let x=q.x,y=q.y;
 if(off){x=clamp(x,28,w-28);y=clamp(y,143,h-28);b.classList.add('offscreen');b.style.setProperty('--arrow',Math.atan2(q.y-y,q.x-x)*180/Math.PI+'deg')}else b.classList.remove('offscreen');
 b.style.left=x+'px';b.style.top=y+'px';b.style.width=(kind==='return'?72:62)*scale+'px';b.style.height=(kind==='return'?85:66)*scale+'px';b.disabled=busy};
 for(const c of options){const p=screen(c.x,c.y);place(c.el,{x:p.x,y:p.y-35*scale},'stone');if(performance.now()<c.born+150)c.el.disabled=true}
 const b=$('#echo-return');if(b){const p=screen(0,0);place(b,{x:p.x,y:p.y-40*scale},'return')}
}
function moveTo(x,y,arrive){target={x:clamp(x,-6.7,6.7),y:clamp(y,-6.7,6.7),arrive}}
function pick(choice){
 const r=WORDS[row];if(!active||busy||mode!=='hunt'||!options.includes(choice)||!r)return;if(choice.el.classList.contains('offscreen')){moveTo(choice.x,choice.y+0.65);return}busy=true;silence();target=null;
 moveTo(choice.x,choice.y+0.22,async()=>{
 if(choice.value!==r.pieces[part]){choice.state='wrong';music.play('wind-wrong');try{navigator.vibrate?.(60)}catch{};await wait(500*motion);choice.state='idle';busy=false;void hear();return}
 guide=false;music.play('wind-fusion');bursts.push({x:choice.x,y:choice.y,t:performance.now(),c:'#e5f4bf'});part++;persist();hud();
 clearTargets();await wait(480*motion);makeTargets()
 })
}
function returnWord(){if(!active||busy||mode!=='return')return;busy=true;silence();moveTo(0,1,async()=>{const r=WORDS[row];music.play('wind-rune-charge',row+1);bursts.push({x:0,y:0,t:performance.now(),c:'#ffeaaa'});row++;part=0;persist();board.replaceChildren();music.setForestGrowth(Math.round(13*row/WORDS.length));hud();await say(r.audio);await wait(400*motion);if(row>=WORDS.length){mode='finished';hud();music.play('wind-finale');$('#echo-end').hidden=false;return}makeTargets()})}
function begin(){active=true;busy=false;$('#echo-cover').hidden=true;$('#echo-intro').hidden=true;music.unlock();music.startForest(Math.round(row/WORDS.length*13),'forest');if(row===WORDS.length){mode='finished';hud();$('#echo-end').hidden=false;return}makeTargets()}
$('#echo-play').onclick=()=>{music.unlock();if(!saved&&row===start){mode='intro';hud();$('.intro-stones').replaceChildren(...WORDS[row].pieces.map(v=>{const s=document.createElement('span');s.textContent=v;return s}));$('#echo-cover').hidden=true;$('#echo-intro').hidden=false;void say(WORDS[row].audio)}else begin()};
$('#echo-intro-ok').onclick=begin;
function reset(){try{localStorage.removeItem(key)}catch{}location.reload()}
$('#echo-reset').onclick=reset;$('#echo-again').onclick=reset;$('#echo-explore').onclick=()=>{silence();$('#echo-end').hidden=true;mode='explore';busy=false;hud()};
if(saved){$('#echo-play').textContent=row===WORDS.length?'Visit temple':'Continue';$('#echo-reset').hidden=false}
cv.addEventListener('pointerdown',e=>{if(!active||busy||!['hunt','return','explore'].includes(mode))return;const p=fromScreen(e.clientX,e.clientY);moveTo(p.x,p.y);if(mode==='explore'){bursts.push({...p,t:performance.now(),c:'#f7d6a2'});music.play('wind-crystal')}cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!e.buttons||!active||busy)return;const p=fromScreen(e.clientX,e.clientY);moveTo(p.x,p.y)});
setSound(!music.muted);bindBunnyMute($('#echo-mute'),music,m=>setSound(!m));document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});window.addEventListener('pagehide',()=>{silence();music.stop?.()});hud();requestAnimationFrame(frame);
