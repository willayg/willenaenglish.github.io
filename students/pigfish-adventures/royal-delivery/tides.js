// The Hungry Deep. One add-on to Royal Delivery's movement loops. Use the
// mission engine for inventory, quest flags, unique secrets and storage.
// A separate save id keeps the old crown and jewel games independent.
import {load,save,apply,unlock} from '../mission/engine/state.js?v=1';
import {manifest} from '../mission/assets/audio/manifest.js?v=20261207-hints-pig1';
import {picture,icon,circle,label} from './tides-art.js?v=2';
import {lunch,lunchScene} from './lunch.js?v=2';

import {pirate,pirateScene} from './wreck.js';
import {egg,nestScene,companion} from './pickle.js';
import {concert,villageScene} from './concert.js';
import {abyss,abyssScene} from './abyss.js';
const chapters=[lunch,pirate,egg,concert,abyss];
const mission={id:'hungry-deep',stages:Array.from({length:6},(_,i)=>chapters[i]||{initial:{step:0}})};
const by=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const query=new URLSearchParams(location.search),student=query.get('student')==='1';
const home='../mission/v2/'+(student?'?student=1':'');
// Guest-only, disposable cast tour; independent of all saved adventures.
const cast={
 pip:['Pip, royal messenger','sea',0,0,628,2500,'post'],
 king:['Turtle King','sea',0,0,260,2585,'king'],
 guard:['Sergeant Pinch','sea',0,2,1300,2480,'guard'],
 'ocean-mabel':['Mabel (reef)','sea',0,3,1790,2030,'otto'],
 snap:['Snap','sea',0,8,2910,2240,'snap'],
 nip:['Nip','sea',0,8,3620,2650,'nip'],
 duck:['Admiral Quack','sea',0,8,3150,1280,'duck'],
 redfin:['Captain Redfin','cave',1,0,null,null,'pirate'],
 egg:['Mystery egg','cave',2,1,3985,883,'egg'],
 pickle:['Pickle','cave',2,3,3930,840,null],
 mum:['Pickle’s mother','cave',2,5,3870,810,'mum'],
 pearl:['Princess Pearl','cave',3,0,2910,2620,'pearl'],
 percy:['Percy','cave',3,1,1140,815,'percy'],
 mabel:['Mabel (musician)','cave',3,4,2630,1420,'mabel'],
 dot:['Dot, the giant','cave',4,10,3380,4050,'giant'],
 reunion:['Dot and the band','cave',4,11,3040,2490,'home']
};
const tourKey=!student&&Object.hasOwn(cast,query.get('tour'))?query.get('tour'):null;
const tour=tourKey?cast[tourKey]:null;
const tourURL=key=>(cast[key][1]==='sea'?'./':'./caves.html')+'?story=1&tour='+encodeURIComponent(key);
const audioRoot='https://get-audio-urls.willena.workers.dev/audio/';

async function profile(){
 if(!student)return 'pigfish-v2:';
 const {studentPlaytestStatus}=await import('../mission/v2/student-playtest.js?v=2');
 const {studentIdentity}=await import('../../sentence-genius/content.js');
 const status=await studentPlaytestStatus(),user=await studentIdentity();
 if(!status.allowed||!status.accepted||!user?.id)throw Error('Student playtest unavailable');
 return 'pigfish-student:'+user.id+':';
}
export async function expedition(place,stage,env={}){
 if(tour&&tour[1]!==place){location.replace(tourURL(tourKey));return null}
 let prefix;
 try{prefix=await profile()}catch{location.replace(home);return null}
 const css=document.createElement('link');css.rel='stylesheet';css.href='./tides.css?v=6';
 await new Promise((ok,fail)=>{css.onload=ok;css.onerror=fail;document.head.append(css)});
 document.title='Pigfish Adventures · The Hungry Deep';
 document.body.classList.add('tides');
 let saved=true;
 const storage=tour?{getItem:()=>null,setItem:()=>{}}:{getItem:k=>localStorage.getItem(prefix+k),setItem(k,v){
  try{localStorage.setItem(prefix+k,v)}catch{saved=false}
 }};
 const s=load(mission,storage);
 if(tour){
  s.stage=tour[2];
  const done=[8,6,7,7,12];
  for(let i=0;i<s.stage;i++)s.flags[i].step=done[i];
  s.flags[s.stage].step=tour[3];
  if(s.stage>0||tour[3]>=8)s.inventory.push('Fart boost');
  if(s.stage>=2)s.inventory.push('Treasure detector');
  if(s.stage>=2&&(s.stage>2||tour[3]>=3))s.inventory.push('Pickle');
  if(s.stage>=4)s.inventory.push('Echo shell','Tiny sandwich','Message in a bottle');
  if(tourKey==='redfin')s.inventory.push('Pink sock');
  if(tourKey==='egg')s.inventory.push('Silver spoon');
  if(tourKey==='reunion')s.inventory.push('Dot’s soup recipe');
  const x=tour[4]??env.pirateX,y=tour[5]??env.pirateY;
  s.at={place,x:x-85,y};
  if(env.fits&&!env.fits(s.at.x,s.at.y)){
   outer:for(let r=42;r<=250;r+=14)for(let a=0;a<16;a++){
    const u=x+Math.cos(a*Math.PI/8)*r,v=y+Math.sin(a*Math.PI/8)*r;
    if(env.fits(u,v)){s.at={place,x:u,y:v};break outer}
   }
  }
 }
 let tourPending=!!tour;
 const destination=where=>(where==='sea'?'./':'./caves.html')+'?story=1'+(student?'&student=1':'');
 if(s.at?.place&&s.at.place!==place){
  location.replace(destination(s.at.place));return null;
 }
 const spawn=s.at?{x:s.at.x,y:s.at.y}:place==='sea'?{x:525,y:2610}:{x:330,y:720};
 if(env.fits&&!env.fits(spawn.x,spawn.y))Object.assign(spawn,{x:330,y:720});
 let px=spawn.x,py=spawn.y;
 const layer=document.createElement('canvas'),g=layer.getContext('2d');
 layer.id='tideLayer';document.body.append(layer);
 const ui=document.createElement('div');ui.id='tide';
 ui.innerHTML=`<div class="bar"><button class="quest" id="objective"><i></i><span><small></small><span></span></span></button><button id="book" aria-label="Journal and inventory">${icon('book')}</button></div>
 <div class="dock"><div class="tools"><button class="tool" id="boost">${icon('boost')}Boost</button></div><button id="action" class="hot"></button></div>
 <div role="status" id="toast" hidden></div><section id="sheet" role="dialog" aria-modal="true" hidden><article></article></section>`;
 document.body.append(ui);
 const sheet=by('sheet'),card=sheet.querySelector('article'),action=by('action'),tools=ui.querySelector('.tools');
 const has=item=>s.inventory.includes(item);
 let pendingJump=null,route=[],routeAge=0,prevDist=Infinity;
 let t=0,clock=0,objects=[],scene,goal,near=null,focus=null,command,aiming=null,notified=0,burst=0,rest=0,delay,voice,pausedMedia;
 let ww,hh,camera,dirty=false,leaving=false,prevAction='',auto=null;
 function seaZoom(normal,width,height){
  if(s.stage===0&&s.flags[0].step===4)return Math.max(.46,Math.min(.86,width/615,(height-113)/565));
  if(s.stage===0&&[5,6].includes(s.flags[0].step))return Math.max(.46,Math.min(.88,width/650,(height-110)/380));
  return normal;
 }
 const paused=()=>!sheet.hidden||document.hidden||leaving;
 const stop=()=>{aiming=auto=null;route=[];command=null};
 function warp(x,y){stop();px=x;py=y;pendingJump={x,y};persist()}
 function travel(where,x,y){
  if(tour){leaving=true;location.href=tourURL(where==='sea'?'pip':'pearl');return}
  if(!saved){toast("Storage is required to travel");return}
  s.at={place:where,x,y};save(s,storage);
  if(!saved){toast("Storage is required to travel");return}
  leaving=true;location.replace(destination(where));
 }
 function jump(){const p=pendingJump;pendingJump=null;return p}
 function zoom(w,h){return scene.zoom?.(w,h)||Math.min(1.14,Math.max(.68,Math.min(w/555,h/468)))}
 function valid(x,y){return !scene.valid||scene.valid(x,y)}

 function go(o){command=o;aiming=null;auto=null}
 function persist(){
  s.at={place,x:Math.round(px),y:Math.round(py)};
  save(s,storage);dirty=false;
 }
 function toast(str,duration=2.2){notified=t+duration;by('toast').textContent=str;by('toast').hidden=false}
 function change(rule){if(!apply(mission,s,rule).ok)return false;persist();return true}
 function secret(name){if(unlock(s,name)){persist();toast('Secret found  •  '+name);return true}return false}
 function put(id,name,x,y,art,w,act,options={}){
  objects.push({id,name,x,y,art,w,act,...options});
 }
 function stopAudio(){if(voice){voice.pause();voice=null}}
 function play(src){stopAudio();if(s.muted)return;
  voice=new Audio(src);voice.play().catch(()=>{});return voice;
 }
 function close(){stopAudio();sheet.hidden=true;card.replaceChildren();stop();ui.querySelector('.bar').inert=false;ui.querySelector('.dock').inert=false}
 function open(content,big=false){
  close();ui.querySelector('.bar').inert=true;ui.querySelector('.dock').inert=true;
  card.innerHTML=content;card.scrollTop=0;sheet.className=big?'big':'';sheet.hidden=false;
 }
 function button(parent,name,fn,cls=''){
  const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=name;b.onclick=fn;parent.append(b);return b;
 }
 function say(who,line,choices,art,clip,illustration=''){
  open(illustration+'<div class="who">'+(art&&!illustration?'<canvas width="144" height="144"></canvas>':'')+'<div><small>The Hungry Deep</small><h2></h2></div></div><p></p><div class="choices"></div>',!!illustration);
  card.querySelector('h2').textContent=who;card.querySelector('p').textContent=line;
  const c=card.querySelector('canvas');
  if(art&&c)picture(c.getContext('2d'),art,c.width/2,c.height/2,c.width,0,'talk');
  const row=card.querySelector('.choices');
  if(clip&&manifest[clip]){
   const url=audioRoot+manifest[clip];
   const replay=button(row,'',()=>{s.muted=false;persist();play(url)},'sound');
   replay.innerHTML=icon('sound');replay.setAttribute('aria-label','Listen again');
   play(url);
  }
  choices=choices||['Keep swimming',close];
  if(!Array.isArray(choices[0]))choices=[choices];
  choices.forEach(([name,fn,cls])=>button(row,name,fn,cls||(choices.length===1?'hot':'')));
  if(tour)button(row,'Back to cast',book,'sea');
 }
 function book(){
  if(tour){
   open('<div class="spread"><div><small>Guest preview • No saved progress</small><h2>Meet the cast</h2></div><button id="backSea">Close</button></div><p>Pick a character to jump directly to their encounter.</p><div class="choices"></div>',true);
   by('backSea').onclick=close;
   const row=card.querySelector('.choices');
   for(const [key,entry] of Object.entries(cast))button(row,entry[0],()=>{leaving=true;location.href=tourURL(key)},key===tourKey?'hot':'');
   button(row,'Exit preview',()=>{leaving=true;location.href=home},'sea');
   return;
  }
  open('<div class="spread"><div><small>The Hungry Deep</small><h2>Ship’s log</h2></div><button id="backSea">Close</button></div><div id="log"></div><div class="choices"></div>',true);
  by('backSea').onclick=close;
  const log=by('log');
  const row=(heading,line)=>{
   const el=document.createElement('div');el.className='row';
   const h=document.createElement('strong');h.textContent=heading;el.append(h);
   const p=document.createElement('p');p.textContent=line;el.append(p);log.append(el);return el;
  };
  row(goal[1],goal[2]);
  chapters.forEach((c,i)=>row((s.stage>i?'✓  ':'')+c.title,i<s.stage?'Complete   ·   '+c.reward:i===s.stage?'In progress':'Locked'));
  row('In your bag',s.inventory.join('   ·   ')||'A suspicious amount of water.');
  row('Secrets   ·   '+s.secrets.length,s.secrets.join('   ·   ')||'Look for pearls away from the trail.');
  row(saved?'Saved on this device':'Storage unavailable',saved?'Your adventure resumes here.':'Keep this tab open to keep playing.');
  const rowBtns=card.querySelector('.choices');
  button(rowBtns,s.muted?'Sound off':'Sound on',()=>{s.muted=!s.muted;persist();book()});
  button(rowBtns,'Main menu',()=>{persist();location.href=home});
  button(rowBtns,'New voyage',()=>say('Start again?','This clears only The Hungry Deep on this device.',[['Keep my game',book,'hot'],['Start over',()=>{leaving=true;localStorage.removeItem(prefix+'pigfish-mission-'+mission.id);location.replace('./?story=1'+(student?'&student=1':''))},'danger']]));
 }
 function refresh(){
  objects=[];near=null;stop();
  if(place==='sea'){
   scene=lunchScene(api);
   if(s.stage>0){
    put('caves','Caverns',4480,2780,null,122,()=>travel('cave',335,720));
    scene.goal=s.stage===1?['caves','Find Captain Redfin','Swim east to the cave mouth. The captain is waiting beside a wreck.']:['caves','Return to the caverns','Swim east, past the picnic blanket, to continue your adventure.'];
   }
  }else{
   scene=pirateScene(api);
   if(s.stage>=2)scene=nestScene(api);
   if(s.stage>=3){
    const nest=scene,village=villageScene(api);
    const deep=s.stage>=4?abyssScene(api):null;
    scene={...(deep||village),draw(g,t,visible){
     nest.draw(g,t,visible);village.draw(g,t,visible);deep?.draw(g,t,visible);
    }};
   }
   if(!scene.inside){
    put('ocean','Ocean',150,720,null,86,()=>travel('sea',4140,2710));
    if(!s.stage)scene.goal=['ocean','Meet the King first','Swim back to the ocean to start your investigation.'];
    treasures();
   }
  }
  goal=scene.goal;
  if(tourPending){
   const target=objects.find(o=>o.id===tour[6]&&!o.hidden);
   if(target)goal=[target.id,'Meet '+tour[0],'Tap the character or gold button to talk.'];
   else if(tourKey==='pickle')goal=['','Meet Pickle','Tap the Pickle button to give him an order.'];
   tourPending=false;
  }
  const h=by('objective');
  h.querySelector('i').textContent=s.stage<chapters.length?s.stage+1:'✓';
  h.querySelector('small').textContent=tour?'Character tour':(chapters[s.stage]?.title||'Free swim');
  h.querySelector('span span').textContent=goal[1];
  by('boost').hidden=!has('Fart boost');
  scanner.hidden=!has('Treasure detector');
  petButton.hidden=!has('Pickle');
  shell.hidden=!has('Echo shell');
  scene.enter?.();
  prevAction='';
 }
 function advance(rule){if(change(rule)){close();refresh()}}
 const next=step=>advance({set:{step}});
 const after=(seconds,fn)=>{delay={at:t+seconds,fn}};
 function boost(){
  if(!has('Fart boost')||rest>0||paused())return;
  burst=1.1;rest=2.45;play('./puff.m4a');
  if(!aiming)toast("Pfffft! Swim now!",1);
 }
 const api={s,has,place,env,travel,warp,persist,put,say,secret,toast,change,advance,next,refresh,after,close,go,boost,open,card,button,play,tools,stop,get x(){return px},get y(){return py},get time(){return t},get fast(){return burst>0}};
 const pet=companion(api);api.pet=pet;
 const petButton=button(tools,'Pickle',()=>{
  const hole=scene.hole;
  if(hole?.pad&&Math.hypot(hole.x-px,hole.y-py)>145){toast('Swim to the gold pad first.');return}
  pet.orders(hole&&(!hole.x||Math.hypot(hole.x-px,hole.y-py)<145)?hole:null);
 },'tool');
 petButton.id='pickle';petButton.innerHTML='<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M7 9 1 3v17l6-5c4 10 22 7 23-3C29 3 14 1 7 9" fill="#b4e685"/><circle cx="20" cy="6" r="5" fill="white"/><circle cx="20" cy="6" r="2" fill="#1d4254"/><circle cx="27" cy="13" r="4" fill="#ffd883"/></svg>Pickle';
 let pulse=-10,echo=-10;
 const shell=button(tools,'Shell',()=>{
  echo=t;let found=scene.echo?.()||false;
  for(const o of objects)if(o.echo&&Math.hypot(px-o.x,py-o.y)<450){o.hidden=false;found=true}
  toast(found?'The shell reveals a secret!':'The shell hears only bubbles.');
 },'tool');
 shell.id='shell';shell.innerHTML='<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M16 24 2 12Q-1 0 10 4Q16 -2 22 4Q33 0 30 12Z" fill="#f5bacf" stroke="#ffe0a8" stroke-width="2"/><path d="M16 23 7 8M16 23V4M16 23 25 8" stroke="#b36b93" fill="none" stroke-width="2"/></svg>Shell';
 function treasures(){
  for(const [x,y,name] of [[930,615,'The town’s last teaspoon'],[656,1870,'An unsinkable anchor'],[2410,1270,'A left-handed fork'],[2060,2720,'The coin that owes you money'],[361,2890,'The Queen’s pinky ring']]){
   if(!has('Treasure detector')||s.secrets.includes(name))continue;
   put(name,'Dig',x,y,'pearl',50,()=>{secret(name);refresh();say('Buried treasure',name+'! Redfin marked the spot with an X. He then buried the X.',null,'pirate')},{buried:true,hidden:true});
  }
 }
 const scanner=button(tools,'Detect',()=>{
  pulse=t;if(scene.scan?.())return;
  let best=Infinity,found=null;
  for(const o of objects)if(o.buried){
   const d=Math.hypot(o.x-px,o.y-py);
   if(d<best){best=d;found=o}
   if(d<450)o.hidden=false;
  }
  if(found){
   const compass=['east','south-east','south','south-west','west','north-west','north','north-east'];
   const i=Math.round(Math.atan2(found.y-py,found.x-px)*4/Math.PI);
   toast((best<450?'Treasure! ':'Faint signal • ')+compass[(i+8)%8]+' · '+Math.ceil(best/15)+' m');
  }else toast('No buried metal here.');
 },'tool');
 scanner.id='detect';scanner.innerHTML=icon('detect')+'Detect';
 if(tour){by('book').textContent='Cast';by('book').style.width='64px';by('book').setAttribute('aria-label','Choose a character')}
 by('book').onclick=by('objective').onclick=book;by('boost').onclick=()=>{boost();if(place==='sea'&&burst>0&&!aiming&&!command&&focus&&Math.hypot(focus.x-px,focus.y-py)>180)approach(focus)};
 function approach(o){
  if(!o||paused()||pet.busy)return;
  if(o.landmark&&Math.hypot(px-o.x,py-o.y)<110){o.act();return}
  if(o.chase){
   const d=Math.hypot(px-o.x,py-o.y);
   if(d<=142){interact(o);return}
   go({x:o.x,y:o.y});toast('Cut across his path. Grab him up close!',1.5);return;
  }
  if(Math.hypot(o.x-px,o.y-py)<(o.radius||104)){interact(o);return}
  if(env.path&&!scene.inside){
   route=env.path({x:px,y:py},o);
   if(!route.length){toast('Swim away from the wall and try again.');return}
   routeAge=0;prevDist=Infinity;
  }
  aiming=o;auto=null;
 }
 function interact(o){stop();o.act(o)}
 action.onclick=()=>{if(focus)approach(focus)};
 function aim(e,dest){
  if(paused()||pet.busy||!camera)return null;
  const {x,y,z}=camera;
  const hit=objects.filter(o=>!o.hidden&&!o.landmark&&Math.hypot((o.x-x)*z-e.clientX,(o.y-y)*z-e.clientY)<Math.max(32,o.w*z*.56)).sort((a,b)=>Math.hypot(dest.x-a.x,dest.y-a.y)-Math.hypot(dest.x-b.x,dest.y-b.y))[0];
  if(e.type==='pointerdown'&&hit){approach(hit);return null}
  if(e.type==='pointermove'&&aiming&&hit===aiming)return null;
  command=undefined;auto=aiming=null;route=[];return dest;
 }
 function update(dt,x,y){
  px=x;py=y;t+=dt;dirty=true;
  if(t>=notified)by('toast').hidden=true;
  if(t-clock>1.4){clock=t;persist()}
  const cooling=rest>0;
  rest=Math.max(0,rest-dt);burst=Math.max(0,burst-dt);
  if(cooling!==!!rest||by('boost').disabled!==!!rest)by('boost').disabled=!!rest;
  if(delay&&t>=delay.at){const run=delay.fn;delay=null;run();return null}
  for(const o of objects)o.move?.(o,t);
  pet.update(dt,t);scene.update?.(dt,t);
  if(paused())return null;
  const dist=o=>Math.hypot(px-o.x,py-o.y);
  near=null;
  for(const o of objects){
   if(o.hidden)continue;
   const d=dist(o);
   if(d<(o.radius||94)){
    if(o.collect){o.act(o);if(aiming===o)stop();continue}
    if(o===aiming&&o.landmark){aiming=null;o.act();return {x:o.x,y:o.y}}
    if(o===aiming||o.pickup){interact(o);return null}
    if(!near||d<dist(near))near=o;
   }
  }
  const obj=objects.find(o=>o.id===goal[0]&&!o.hidden);
  if(route.length){
   while(route.length>1&&dist(route[0])<23)route.shift();
   const r=dist(route[0]);
   routeAge=r<prevDist-1?0:routeAge+dt;prevDist=r;
   if(routeAge>.45&&aiming){
    route=env.path({x,y},aiming);routeAge=0;
    if(!route.length){stop();toast('Try swimming away from the wall.')}
   }
  }
  focus=aiming||obj||near;
  action.hidden=!focus;
  if(focus){
   const d=dist(focus);
   const verb=(focus.chase?(d<=142?'Grab ':'Chase '):d<104?'':'Swim to ')+focus.name;
   if(verb!==prevAction){action.innerHTML='<b>➜</b><span></span>';action.lastChild.textContent=verb;prevAction=verb}
   action.firstChild.style.transform='rotate('+Math.atan2(focus.y-y,focus.x-x)+'rad)';
  }
  if(aiming)return route[0]||{x:aiming.x,y:aiming.y};
  const out=command;command=undefined;return out;
 }
 function paint(x,y,z,dir){
  const w=stage.clientWidth,h=stage.clientHeight;
  camera={x,y,z};
  if(w!==ww||h!==hh){ww=w;hh=h;const d=Math.min(1.5,devicePixelRatio);layer.width=w*d;layer.height=h*d}
  g.setTransform(layer.width/w,0,0,layer.height/h,0,0);g.clearRect(0,0,w,h);
  const visible=(u,v,r)=>u+r>x&&u-r<x+w/z&&v+r>y&&v-r<y+h/z;
  g.save();g.scale(z,z);g.translate(-x,-y);
  scene.draw?.(g,t,visible);
  if(t-echo<1.5){
   g.save();g.globalAlpha=1-(t-echo)/1.5;g.strokeStyle='#f9bdda';g.lineWidth=4;
   for(let i=1;i<=3;i++){g.beginPath();g.arc(px,py,(t-echo)*120*i,0,6.29);g.stroke()}g.restore();
  }
  if(t-pulse<1.5){
   g.save();g.globalAlpha=1-(t-pulse)/1.5;g.strokeStyle='#fce497';g.lineWidth=3;
   g.beginPath();g.arc(px,py,(t-pulse)*350,0,6.29);g.stroke();g.restore();
  }
  if(route.length){
   g.save();g.lineWidth=3;g.strokeStyle='#94eed3a1';g.lineCap='round';g.setLineDash([2,16]);g.lineDashOffset=-t*48;
   g.beginPath();g.moveTo(px,py);for(const p of route)g.lineTo(p.x,p.y);g.stroke();g.restore();
  }
  if(burst>0)for(let i=0;i<16;i++){
   const p=(i/16+t*1.75)%1;circle(g,px+dir*(29+130*p),py+Math.sin(i*41)*23*p-38*p,4+12*p,'rgba(186,244,150,'+(.72*(1-p))+')');
  }
  for(const o of objects){
   if(o.hidden||o.landmark||!visible(o.x,o.y,o.w+45))continue;
   const active=o.id===goal[0]||o===aiming,dy=o.y+4*Math.sin(t*2+o.x*.01);
   if(active||o.art==='pearl'){
    const r=o.w*.77+9*Math.sin(t*3),a=g.createRadialGradient(o.x,dy,4,o.x,dy,r);
    a.addColorStop(0,'#ffcf6880');a.addColorStop(1,'#ffcf6800');circle(g,o.x,dy,r,a);
   }
   picture(g,o.art,o.x,dy,o.w,t,o.mode);
   if(o.move)for(let j=0;j<5;j++)circle(g,o.x+Math.sin(j*19)*39,dy-((t*65+19*j)%108),3,'#b8fff580');
  }
  pet.draw(g,t);
  g.restore();
  for(const o of objects){
   if(o.hidden||o.noLabel||!visible(o.x,o.y,o.w))continue;
   const active=o.id===goal[0]||o===aiming;
   const u=(o.x-x)*z,v=(o.y-y)*z-o.w*z*.49-15;
   if(u<0||u>w||v>h||v<0)continue;
   label(g,o.name,clamp(u,45,w-45),Math.max(19,v),active);
  }
  scene.overlay?.(g,t,w,h);
 }
 addEventListener('pagehide',()=>{if(!leaving)persist();stopAudio()});
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty&&!leaving)persist();stopAudio()}});
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!paused())book();
  if(paused()||e.target.closest('button'))return;
  if(e.key===' ')boost();if(e.key==='Enter')action.click();
  if(e.key.startsWith('Arrow'))stop();
 });
 refresh();persist();
 if(tour)toast('Tap Cast to meet another character. Your adventure save is unchanged.',5);
 else if(s.stage===0&&!s.flags[0].step)toast('Tap to swim  •  Tap Pip for your letter',5);
 if(!saved)toast('Storage unavailable. Keep this tab open.',5);
 return {spawn,aim,update,paint,paused,seaZoom,jump,valid,zoom,pace:base=>scene.pace?.(burst>0)||(burst>0?base*2:base)};
}
