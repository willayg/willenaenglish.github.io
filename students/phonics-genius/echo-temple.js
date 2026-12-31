import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {firstIncompleteStage} from './journey-progress.js?v=starsgate1';
import {recordPractice} from './achievement-ledger.js?v=account1';
import {ROOMS,towerRear,frontWalls,altar,roomDecor,DECOR,towerStair,STAIR_UP,STAIR_DOWN,connectingDoor} from './echo-temple-rooms.js?v=2';
import {WORDS,CHAPTERS,STARTS,ROUTE,SEARCH_SITES,ROOM_ORDER,getTowerOptions,savedTower} from './echo-temple-course.js?v=3';
import {bindJourneyHud} from './journey-hud.js?v=1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=windcliff1';
const $=s=>document.querySelector(s),cv=$('#echo-scene'),g=cv.getContext('2d'),board=$('#echo-targets'),param=new URLSearchParams(location.search);
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),wait=ms=>new Promise(r=>setTimeout(r,ms)),motion=matchMedia('(prefers-reduced-motion: reduce)').matches?0.4:1;
const art=new Image();art.src='./bunny-fox-iso-atlas.webp';
const DIRECTION=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'],ANGLE={e:0,se:30,sse:60,s:90,ssw:120,sw:150,w:180,nw:210,nnw:240,n:270,nne:300,ne:330};
function profile(){if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const s=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(s?.profiles?.some(x=>x.id===s.active))return s.active}catch{}return 'guest'}
let preview=clamp(Number(param.get('stage'))||0,0,4),start=preview?STARTS[preview-1]:STARTS[firstIncompleteStage('echo-'+ROUTE,4)-1],key='willena:echo-temple:tower1:'+ROUTE+':'+profile()+(preview?':preview-'+preview:'');
let saved=null;try{if(param.get('fresh')==='1'){resetStageRewards('echo-'+ROUTE,preview||firstIncompleteStage('echo-'+ROUTE,4));localStorage.removeItem(key)}else saved=JSON.parse(localStorage.getItem(key))}catch{}
let initial=savedTower(saved,start),row=initial.row,part=0,roomStage=row>=WORDS.length?6:saved?initial.area:start?ROOM_ORDER[start%6]:0,mode='cover',busy=true,active=false,actor={x:0,y:1.5,z:0,dir:'se',frame:0},target=null,serial=0,options=[],allChoices=[],retiring=[],bursts=[],wordStart=0,guide=row===start,cam={x:0,y:0},w=1,h=1,d=1,scale=1,tw=42,th=23,last=performance.now(),guideMark=null,wrong=null;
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
function roomApi(){return {g,screen,scale,tw,th,w,h,path,oval,line,glow,diamond,block}}
function ground(){
 const p=ROOMS[roomStage],q=g.createLinearGradient(0,0,0,h);p.sky.forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.fillRect(0,0,w,h);
 const floor=screen(0,0),rx=14*tw,ry=14*th;
 block(floor.x,floor.y+14*scale,rx,ry,53*scale,p.base[0],p.base[1],p.base[2]);
 block(floor.x,floor.y,rx,ry,12*scale,p.wall[0],p.wall[1],p.wall[2]);
 // A subtle stone mosaic, with distinct floor patterns for each architecture.
 for(let y=-6.5;y<=6.5;y++)for(let x=-6.5;x<=6.5;x++){const q=screen(x,y);if(q.x<-tw||q.x>w+tw||q.y<-th||q.y>h+th)continue;
  const central=Math.abs(x)<2&&Math.abs(y)<2,road=Math.abs(x)<1||Math.abs(y)<1,isWater=p.kind==='water'&&(Math.abs(x-y)>5&&Math.abs(x+y)>3)&&!road&&!central;
  const palette=central?p.center:road?p.road:p.floor,col=palette[Math.floor(rng(x*7+y*37)*palette.length)];
  diamond(q.x,q.y,tw+.5,th+.3,col,'#314c5022');
  if((central||road)&&rng(x+y*19)>.52)line([[q.x-14*scale,q.y],[q.x-3*scale,q.y+5*scale],[q.x+10*scale,q.y+2*scale]],p.wall[2]+'66',.9*scale);
  if(isWater){oval(q.x,q.y,tw*.47,th*.35,'#90e0dc42');line([[q.x-9*scale,q.y],[q.x+9*scale,q.y-2*scale]],'#cdfef250',1.1*scale)}
 }
 const center=screen(0,0);
 for(let k=0;k<3;k++){const r=(4.3-k*.24)*tw;line([[center.x-r,center.y],[center.x,center.y-r*th/tw],[center.x+r,center.y],[center.x,center.y+r*th/tw],[center.x-r,center.y]],k===1?p.trim:p.wall[2]+'85',2*scale)}
 for(let i=0;i<18;i++){const x=((i*233+last*.008)%1200)/1200*w,y=rng(i*13)*h;oval(x,y,1*scale,1*scale,p.gem+'70')}
}
function stone(q,t,choice=null){
 const s=scale,p=ROOMS[roomStage],light=choice?choice.state==='wrong'?'#ff7c99':p.gem:p.trim;
 block(q.x,q.y,24*s,13*s,8*s,p.wall[0],p.wall[1],p.wall[2]);
 block(q.x,q.y-7*s,17*s,8*s,5*s,p.trim,p.wall[1],p.wall[0]);
 if(!choice)return;
 const u=choice.retire?clamp(1-(t-choice.retire)/(460*motion),0,1):clamp((t-choice.born)/470,0,1),a=ease(u);if(a<=.02)return;
 g.save();g.translate(q.x,q.y-9*s);g.scale(a*s,a*s);g.globalAlpha=.4+.6*a;
 const bob=Math.sin(t/680+choice.id)*1.8;glow(0,-30+bob,47,light+'70');
 const grad=g.createLinearGradient(-24,-56,22,1);grad.addColorStop(0,'#f9f4c9');grad.addColorStop(.44,light);grad.addColorStop(1,p.wall[2]);
 const tilt=(rng(choice.id)-.5)*6;path([[-25,0],[-31,-26],[-18+tilt,-53],[7+tilt,-59],[26,-35],[25,-6],[10,7]],grad);
 line([[-22,-28],[-11+tilt,-47],[5+tilt,-51],[19,-36]],'#f1fff1b8',2);
 g.fillStyle='#284c56';g.font='700 '+(choice.value.length>2?20:choice.value.length>1?24:29)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(choice.value,0,-25);
 g.restore()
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
 q={x:q.x,y:q.y-(actor.z||0)*43*scale};const s=scale;oval(q.x,q.y+1,12*s,5*s,'#24424b50');
 if(art.complete&&art.naturalWidth>=6144){const sw=256,sh=349,dw=48*s,dh=sh*dw/sw;g.drawImage(art,(Math.floor(actor.frame)%24)*sw,DIRECTION.indexOf(actor.dir)*sh,sw,sh,q.x-dw/2,q.y-dh+3*s,dw,dh)}
 else {g.fillStyle='#f2b07b';oval(q.x,q.y-10*s,12*s,8*s,'#f2b07b');oval(q.x+6*s,q.y-15*s,8*s,8*s,'#fff2d8');oval(q.x+3*s,q.y-23*s,2.5*s,8*s,'#fff2d8');oval(q.x+8*s,q.y-23*s,2.5*s,8*s,'#fff2d8')}
 if(mode==='found'){const word=WORDS[row]?.word;if(word){g.save();g.translate(q.x,q.y-70*s);glow(0,0,38*s,'#ffeaa16e');g.font='700 '+(18*s)+'px Poppins,sans-serif';g.fillStyle='#fff6cf';g.textAlign='center';g.fillText(word,0,0);g.restore()}}
}
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t;g.setTransform(d,0,0,d,0,0);
 if(target){const dx=target.x-actor.x,dy=target.y-actor.y,q=proj(dx,dy),dist=Math.hypot(q.x,q.y),vel=215*scale*dt;
  if(dist<Math.max(4,vel)){actor.x=target.x;actor.y=target.y;const cb=target.arrive,rest=target.rest;if(rest?.length){const [next,...later]=rest;target={...next,rest:later,arrive:cb}}else{target=null;actor.frame=0;cb?.()}}
  else{actor.x+=dx*vel/dist;actor.y+=dy*vel/dist;const angle=(Math.atan2(q.y,q.x)*180/Math.PI+360)%360;actor.dir=DIRECTION.reduce((best,a)=>Math.abs(((angle-ANGLE[a]+540)%360)-180)<Math.abs(((angle-ANGLE[best]+540)%360)-180)?a:best,'e');actor.frame=(actor.frame+dt*12)%24}
 }
 const p=proj(actor.x,actor.y);cam.x+=(p.x-cam.x)*Math.min(1,dt*6);cam.y+=(p.y-cam.y)*Math.min(1,dt*6);ground();const api=roomApi(),room=ROOMS[roomStage];towerRear(api,room,roomStage%2,t,roomStage===6);if(roomStage<6){const fl=Math.floor(roomStage/2);if(fl<2)towerStair(api,room,true,t);if(fl>0)towerStair(api,room,false,t)}
 retiring=retiring.filter(c=>t-c.retire<460*motion);bursts=bursts.filter(b=>t-b.t<950);
 const objects=SEARCH_SITES.map(site=>({x:site.x,y:site.y,draw:q=>{stone(q,t);const cs=[...retiring,...options].filter(c=>c.id===site.id);for(const c of cs)stone(q,t,c)}}));
 objects.push(...roomDecor(api,room,t).filter(o=>roomStage===6||Math.abs(o.x)<4||o.y>-3));
 FLOWERS.forEach(([x,y],i)=>objects.push({x,y,draw:q=>plant(q,i,t,roomStage===6||row/WORDS.length>i/FLOWERS.length)}));
 objects.push({x:0,y:0,draw:q=>altar(api,room,q,mode==='found'||mode==='explore',t)},{x:actor.x,y:actor.y,draw:drawActor});
 objects.sort((a,b)=>a.x+a.y-b.x-b.y).forEach(o=>{const q=screen(o.x,o.y);if(q.x>-160&&q.x<w+160&&q.y>-160&&q.y<h+180)o.draw(q)});frontWalls(api,room);
 for(const b of bursts){const u=(t-b.t)/950,q=screen(b.x,b.y);g.globalAlpha=1-u;for(let i=0;i<16;i++){const a=i*TAU/16;oval(q.x+Math.cos(a)*u*65*scale,q.y-26*scale+Math.sin(a)*u*43*scale,2.5*scale,2*scale,b.c)}g.globalAlpha=1}
 positionTargets();requestAnimationFrame(frame)
}
function persist(){try{localStorage.setItem(key,JSON.stringify({row,area:roomStage}))}catch{}if(!preview){const stages=[];for(let i=0;i<4;i++){const end=WORDS.reduce((last,r,j)=>r.stage===i?j:last,-1)+1;if(end&&row>=end)stages.push(i+1)}recordPractice({realm:'echo-'+ROUTE,words:WORDS.slice(0,row).map(r=>r.word),done:row>=WORDS.length,stages,progress:row,total:WORDS.length})}}
const journey=bindJourneyHud({header:$('#echo-header'),home:$('#echo-home'),listenWrap:$('#echo-center'),listen:$('#echo-listen'),chapters:$('#echo-stages'),utilities:$('#echo-utilities'),mute:$('#echo-mute'),fullscreen:$('#echo-fullscreen'),theme:'echo',onListen:()=>void hear(),onStage:n=>{if(n<1||n>4)return;const u=new URL(location.href);u.searchParams.set('stage',n);u.searchParams.set('fresh','1');location.assign(u)}});
function hud(){
 document.body.dataset.mode=mode;document.body.dataset.room=String(roomStage);document.body.dataset.floor=String(Math.min(2,Math.floor(roomStage/2))+1);document.body.dataset.row=String(row);document.body.dataset.part='0';
 const r=WORDS[row],p=ROOMS[roomStage],hdr=$('#echo-header');hdr.style.setProperty('--journey-crystal-done',p.gem);hdr.style.setProperty('--journey-active',p.gem);hdr.style.setProperty('--journey-stage-border',p.trim);hdr.style.setProperty('--journey-bg',p.wall[2]+'e6');hdr.style.setProperty('--journey-stage-bg',p.wall[2]);journey.update({labels:CHAPTERS,stage:r?.stage??4,total:WORDS.length,completed:row});
 const slots=$('#echo-slots');slots.hidden=mode!=='found';slots.textContent=mode==='found'?r?.word||'':'';
 const map=$('#echo-room-map');map.replaceChildren(...[2,1,0].map(f=>{const line=document.createElement('div');line.className='floor-map';const n=document.createElement('span');n.textContent=String(f+1);line.append(n);for(let wing=0;wing<2;wing++){const area=f*2+wing,dot=document.createElement('i');dot.className=(roomStage===area?'here ':'')+(allChoices.some(c=>c.area===area)?'has-word':'');dot.setAttribute('aria-label','Floor '+(f+1)+' room '+(wing+1));line.append(dot)}return line}));map.hidden=roomStage===6||mode==='cover'||mode==='intro'||mode==='finished';
}
function say(src){const n=++serial;music.setSpeechActive(true);return speak([src]).finally(()=>{if(n===serial)music.setSpeechActive(false)})}
function hear(){if(active&&WORDS[row]&&!busy){music.unlock();return say(WORDS[row].audio)}}
function clearTargets(retire=true){const t=performance.now();if(retire)for(const c of options)retiring.push({...c,retire:t});options=[];board.replaceChildren()}
function makeTargets(){
 if(row>=WORDS.length){void finale();return}
 allChoices=getTowerOptions(row);guide=guide&&row===start;renderRoom(true);warm(row>=WORDS.length-2?[WORDS[row].audio,ECHO_END_CLIP]:[WORDS[row].audio])
}
const ARROW_UP='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 23h7v-7h7V9m-6 6 6-6 6 6"/></svg>';
const ARROW_DOWN='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9h7v7h7v7m-6-6 6 6 6-6"/></svg>';
const DOOR_ICON='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round"><path d="M6 28V8L16 3 26 8v20M12 28V11l10-4v21M18 19h1"/></svg>';
function renderRoom(repeat=true){
 clearTargets(false);retiring=[];mode='hunt';busy=false;const t=performance.now();
 options=allChoices.filter(c=>c.area===roomStage).map((c,i)=>{const b=document.createElement('button');b.type='button';b.className='echo-hit';b.setAttribute('aria-label','Find '+c.value);b.dataset.value=c.value;const v={...c,el:b,born:t+45*i,state:'idle'};b.onclick=()=>pick(v);board.append(b);
 if(guide&&c.target){const mark=document.createElement('span');mark.className='guide';mark.textContent='여기';b.append(mark)}return v});
 const floor=Math.floor(roomStage/2),wing=roomStage%2,door=connectingDoor(wing);navButton('door','Enter the next room',DOOR_ICON,door);
 if(floor<2)navButton('up','Climb to floor '+(floor+2),ARROW_UP,STAIR_UP);
 if(floor>0)navButton('down','Descend to floor '+floor,ARROW_DOWN,STAIR_DOWN);
 hud();if(repeat)void hear()
}
function navButton(kind,label,icon,point){
 const b=document.createElement('button');b.id='echo-nav-'+kind;b.className='echo-hit nav-hit';b.type='button';b.setAttribute('aria-label',label);b.innerHTML=icon;b.dataset.nav=kind;b.onclick=()=>navigate(kind);board.append(b)
}
function positionTargets(){
 const used={};const place=(b,q,kind)=>{const off=q.x<30||q.x>w-30||q.y<130||q.y>h-28;let x=q.x,y=q.y;
 if(off){x=clamp(x,28,w-28);y=clamp(y,132,h-28);const edge=q.x<30?'left':q.x>w-30?'right':q.y<130?'top':'bottom';const n=used[edge]||0;used[edge]=n+1;if(n){const offset=(n%2?1:-1)*Math.ceil(n/2)*43;if(edge==='left'||edge==='right')y=clamp(y+offset,132,h-28);else x=clamp(x+offset,28,w-28)}b.classList.add('offscreen');b.style.setProperty('--arrow',Math.atan2(q.y-y,q.x-x)*180/Math.PI+'deg')}else b.classList.remove('offscreen');
 b.style.left=x+'px';b.style.top=y+'px';b.style.width=(kind==='nav'?44:70)*scale+'px';b.style.height=(kind==='nav'?44:67)*scale+'px';b.disabled=busy};
 for(const c of options){const p=screen(c.x,c.y);place(c.el,{x:p.x,y:p.y-35*scale},'stone');if(performance.now()<c.born+150)c.el.disabled=true}
 for(const b of board.querySelectorAll('[data-nav]')){const type=b.dataset.nav,v=type==='door'?connectingDoor(roomStage%2):type==='up'?STAIR_UP:STAIR_DOWN,p=screen(v.x,v.y);place(b,{x:p.x,y:p.y-(type==='door'?45:8)*scale},'nav')}
}
const SOLIDS=[{x:0,y:0,r:.64},...DECOR.map(([x,y])=>({x,y,r:.48}))];
const blocked=(x,y)=>SOLIDS.some(o=>Math.hypot(x-o.x,y-o.y)<o.r);
function clearLine(a,b){const steps=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/.18));for(let i=1;i<=steps;i++){const u=i/steps;if(blocked(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u))return false}return true}
function walkRoute(a,b){
 if(clearLine(a,b))return [b];const snap=v=>clamp(Math.round((v+6.5)*2),0,26),idx=(x,y)=>y*27+x,point=n=>({x:n%27/2-6.5,y:Math.floor(n/27)/2-6.5}),origin=idx(snap(a.x),snap(a.y)),goal=idx(snap(b.x),snap(b.y)),q=[origin],prev=new Map([[origin,-1]]);
 for(let k=0;k<q.length&&!prev.has(goal);k++){const n=q[k],x=n%27,y=Math.floor(n/27);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const X=x+dx,Y=y+dy;if(X<0||X>26||Y<0||Y>26)continue;const m=idx(X,Y);if(prev.has(m)||!clearLine(point(n),point(m)))continue;prev.set(m,n);q.push(m)}}
 if(!prev.has(goal))return [];
 const raw=[b];for(let i=goal;i!==origin&&i!==-1;i=prev.get(i))raw.push(point(i));raw.reverse();const path=[];let cur=a,k=0;
 while(k<raw.length){let far=raw.length-1;while(far>k&&!clearLine(cur,raw[far]))far--;path.push(raw[far]);cur=raw[far];k=far+1}
 return path
}
function moveTo(x,y,arrive){
 const a={x:actor.x,y:actor.y},b={x:clamp(x,-6.7,6.7),y:clamp(y,-6.7,6.7)};
 if(blocked(b.x,b.y)){const solid=SOLIDS.find(o=>Math.hypot(b.x-o.x,b.y-o.y)<o.r),dx=a.x-solid.x,dy=a.y-solid.y,n=Math.hypot(dx,dy)||1;b.x=solid.x+(solid.r+.14)*dx/n;b.y=solid.y+(solid.r+.14)*dy/n}
 const steps=walkRoute(a,b);if(!steps.length){target=null;busy=false;if(mode==='travel'){mode='hunt';hud()}return}const [next,...rest]=steps;target={...next,rest,arrive};
}
function pick(choice){
 const r=WORDS[row];if(!active||busy||mode!=='hunt'||!options.includes(choice)||!r)return;
 if(choice.el.classList.contains('offscreen')){moveTo(choice.x,choice.y+.65);return}
 busy=true;silence();target=null;
 moveTo(choice.x,choice.y+.22,async()=>{
  rewardAnswer('echo-'+ROUTE,r.stage+1,row-STARTS[r.stage],0,String(row-STARTS[r.stage]),choice.value,r.word);
  if(choice.value!==r.word){choice.state='wrong';music.play('wind-wrong');try{navigator.vibrate?.(60)}catch{}await wait(520*motion);choice.state='idle';busy=false;void hear();return}
  mode='found';guide=false;hud();music.play('wind-fusion');bursts.push({x:choice.x,y:choice.y,t:performance.now(),c:'#e5f4bf'});clearTargets();await say(r.audio);await wait(450*motion);
  row++;if(row===WORDS.length||WORDS[row].stage!==r.stage)rewardFinish('echo-'+ROUTE,r.stage+1);persist();music.setForestGrowth(Math.round(13*row/WORDS.length));if(row>=WORDS.length){await finale();return}makeTargets();
 })
}
function stairWalk(stair){
 return new Promise(resolve=>{const at=performance.now(),duration=1050*motion,from={x:actor.x,y:actor.y},to={x:stair.endX,y:stair.endY};actor.dir='ne';
 const tick=t=>{const u=clamp((t-at)/duration,0,1),v=ease(u);actor.x=from.x+(to.x-from.x)*v;actor.y=from.y+(to.y-from.y)*v;actor.z=(stair.z||0)*v;actor.frame=(u*18)%24;if(u<1)requestAnimationFrame(tick);else{actor.frame=0;resolve()}};requestAnimationFrame(tick)})
}
function navigate(kind){
 if(!active||busy||mode!=='hunt'||roomStage>=6)return;
 const floor=Math.floor(roomStage/2),wing=roomStage%2,next=kind==='door'?(roomStage^1):kind==='up'?roomStage+2:roomStage-2;if(next<0||next>5)return;
 const stair=kind==='up'?STAIR_UP:STAIR_DOWN,point=kind==='door'?connectingDoor(wing):stair;
 busy=true;mode='travel';silence();hud();moveTo(point.x,point.y,async()=>{
  if(kind!=='door'){music.play('wind-ravine-gust');await stairWalk(stair)}else music.play('wind-vent');
  const fade=$('#echo-fade');fade.classList.add('dark');await wait(560*motion);
  clearTargets(false);roomStage=next;let entry=kind==='door'?connectingDoor(next%2):kind==='up'?STAIR_DOWN:STAIR_UP;
  actor={x:entry.x,y:entry.y,z:0,dir:'se',frame:0};target=null;const p=proj(actor.x,actor.y);cam.x=p.x;cam.y=p.y;persist();hud();fade.classList.remove('dark');await wait(580*motion);
  let out=kind==='door'?(next%2===0?{x:0,y:-5.45}:{x:-5.45,y:0}):{x:entry.x,y:entry.y+1.05};moveTo(out.x,out.y,()=>renderRoom())
 })
}
const ECHO_END_CLIP="https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_f059302f5d96be33f45cc5820c8fd6def4beb22a.mp3";
const ECHO_END_LINE='Well done, Bunny Fox! Your words have awakened the temple.';
function finishStory(){
 // Keep the awakened temple visible; the shared finale appears only after the
 // recorded story finishes, or the learner explicitly skips.
 const story=document.createElement('section');story.className='overlay';story.id='echo-ending-story';story.setAttribute('role','dialog');story.setAttribute('aria-label','Turtle King');story.style.cssText='place-items:end center;background:linear-gradient(transparent 30%,#142b3bbb 100%)';
 const box=document.createElement('article'),heading=document.createElement('h2'),en=document.createElement('p'),ko=document.createElement('p'),retry=document.createElement('button'),skip=document.createElement('button');
 heading.textContent='Turtle King';en.textContent=ECHO_END_LINE;ko.textContent='잘했어요, 바니 폭스! 단어를 찾아 신전을 깨웠어요.';ko.lang='ko';retry.textContent='Listen again';retry.hidden=true;skip.textContent='Skip';skip.className='secondary';box.append(heading,en,ko,retry,skip);story.append(box);document.body.append(story);
 return new Promise(resolve=>{
  let closed=false,attempt=0,timer;
  const close=()=>{if(closed)return;closed=true;attempt++;clearTimeout(timer);silence();story.remove();window.removeEventListener('pagehide',abandon);resolve(true)};
  const abandon=()=>{if(closed)return;closed=true;attempt++;clearTimeout(timer);silence();story.remove();resolve(false)};
  async function listen(){if(closed)return;const token=++attempt;retry.hidden=true;music.unlock();
   if(music.muted){timer=setTimeout(close,2500);return}
   const played=await say(ECHO_END_CLIP).catch(()=>false);
   if(closed||token!==attempt)return;
   if(played===true){timer=setTimeout(close,350);return}
   retry.hidden=false;
  }
  skip.onclick=close;retry.onclick=listen;window.addEventListener('pagehide',abandon,{once:true});void listen();
 })
}
async function finale(){
 busy=true;mode='travel';hud();clearTargets();const fade=$('#echo-fade');fade.classList.add('dark');await wait(550*motion);
 roomStage=6;actor={x:0,y:1.5,z:0,dir:'se',frame:0};target=null;allChoices=[];const q=proj(actor.x,actor.y);cam.x=q.x;cam.y=q.y;persist();fade.classList.remove('dark');await wait(580*motion);
 mode='finished';hud();music.play('wind-finale');if(await finishStory())$('#echo-end').hidden=false;
}
function begin(){active=true;busy=false;$('#echo-cover').hidden=true;$('#echo-intro').hidden=true;music.unlock();music.startForest(Math.round(row/WORDS.length*13),'forest');if(row===WORDS.length){roomStage=6;mode='finished';hud();$('#echo-end').hidden=false;return}warm([ECHO_END_CLIP]);makeTargets()}
$('#echo-play').onclick=begin;
$('#echo-intro-ok').onclick=begin;
function reset(){for(let n=1;n<=4;n++)resetStageRewards('echo-'+ROUTE,n);try{localStorage.removeItem(key)}catch{}location.reload()}
registerStageRecovery('echo-'+ROUTE,n=>{resetStageRewards('echo-'+ROUTE,n);const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('fresh','1');location.assign(u.href)});
$('#echo-reset').onclick=reset;$('#echo-again').onclick=reset;$('#echo-explore').onclick=()=>{silence();$('#echo-end').hidden=true;mode='explore';busy=false;hud()};
if(saved){$('#echo-play').textContent=row===WORDS.length?'Visit temple':'Continue';$('#echo-reset').hidden=false}
cv.addEventListener('pointerdown',e=>{if(!active||busy||!['hunt','explore'].includes(mode))return;const p=fromScreen(e.clientX,e.clientY);moveTo(p.x,p.y);if(mode==='explore'){bursts.push({...p,t:performance.now(),c:'#f7d6a2'});music.play('wind-crystal')}cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!e.buttons||!active||busy)return;const p=fromScreen(e.clientX,e.clientY);moveTo(p.x,p.y)});
setSound(!music.muted);bindBunnyMute($('#echo-mute'),music,m=>setSound(!m));document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});window.addEventListener('pagehide',()=>{silence();music.stop?.()});hud();requestAnimationFrame(frame);

export const lessonTargets=()=>WORDS.map(r=>wordCard(r.word,r.audio));
