/* 12B: Find Jimin. Rooms are local scenes, not an alternate school geometry.
   Shared architecture is used for the crossover, stairs and breached entrance.
   Approved character art, speech bubbles, and gameplay UI remain canonical. */
(function(g){'use strict';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,Y=g.ExamTrapSchoolMap.Y;
const rooms=[
 ['시험 교실','classroom',850,1010,1800],['2층 화장실 앞','corridor',140,920,1700],
 ['빈 교실','empty',140,920,1800],['과학실','science',140,920,2100],
 ['컴퓨터실','computer',140,920,2000],['음악실','music',140,920,2000],
 ['도서관','library',140,920,2100],['체육관','gym',140,920,2300],
 ['급식실','cafeteria',140,920,2000],['교무실','office',140,920,1800],
 ['창고','storage',140,920,2000],['3층 화장실 앞','bathroom',140,640,1800],
 ['2층 복도 · 만남','crossover',270,1600,4400],['동쪽 계단','stairs',1600,1455,3000],
 ['현관','entrance',1455,1064,1900],['학교 밖','outside',150,650,2200]
];
const N=rooms.length,W=1040,H=360;
function path(points,t){const d=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=d.reduce((a,b)=>a+b,0);let k=clamp(t)*total,i=0;while(i<d.length-1&&k>d[i])k-=d[i++];const a=points[i],b=points[i+1]||a,u=d[i]?k/d[i]:0;return{x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),direction:b[0]>=a[0]?1:-1,distance:total*clamp(t),vertical:a[1]!==b[1]}}
const hub=(ms,pts,opts={})=>({scene:'hub',ms,pts:pts.map(([x,f])=>[x,Y(f)]),...opts});
const room=(id,ms,opts={})=>({scene:'room'+id,room:id,ms,pts:[[140,0],[460,0],[760,0],[140,0]],...opts});
const kick=(at,act='tornadoKick',arc=35)=>({at,act,arc,hit:true});
const jump=(at,act='somersault',arc=65)=>({at,act,arc,hit:false});
const search=(id,f,x,ms,opts={})=>[room(id,ms,opts),hub(420,[[x,f],[x,f]],{door:true})];
const beats=[
 [hub(1550,[[850,1],[1132,1]],{friend:true,door:true}),hub(1100,[[1132,1],[1132,1]],{toiletCut:true,friend:true,door:true}),hub(500,[[1132,1],[1132,1]],{door:true})],
 [hub(2200,[[1132,1],[1266,1]],{fights:[kick(.48,'highKick',24)]})],
 [hub(500,[[1266,1],[1266,1]],{door:true}),...search(2,1,1266,3000,{fights:[kick(.35,'roundhouse',12)]})],
 [hub(4800,[[1266,1],[345,1],[145,1.5],[345,2],[715,2]],{fights:[kick(.19,'tornadoKick'),jump(.64,'somersault',52)],door:true}),...search(3,2,715,3300,{fights:[kick(.36,'highKick',20)]})],
 [hub(1500,[[715,2],[1060,2]],{fights:[jump(.47,'somersault',52)],door:true}),...search(4,2,1060,3200,{fights:[kick(.36,'roundhouse',15)]})],
 [hub(1100,[[1060,2],[1320,2]],{door:true}),...search(5,2,1320,3500,{pts:[[140,0],[600,0],[600,0],[140,0]],interaction:'music'})],
 [hub(3300,[[1320,2],[1455,2],[1655,2.5],[1455,3],[440,3]],{fights:[kick(.76,'tornadoKick',42)],door:true}),...search(6,3,440,3400,{fights:[jump(.31,'somersault',58),kick(.61,'highKick',25)]})],
 [hub(1350,[[440,3],[900,3]],{door:true}),...search(7,3,900,4300,{fights:[kick(.22,'roundhouse',14),kick(.63,'tornadoKick',48)]})],
 [hub(1250,[[900,3],[1240,3]],{door:true}),...search(8,3,1240,3400,{fights:[jump(.32,'somersault',65),kick(.61,'highKick',25)]})],
 [hub(3800,[[1240,3],[345,3],[145,3.5],[345,4],[1076,4]],{fights:[kick(.18,'roundhouse',20),jump(.63,'somersault',48)],door:true}),...search(9,4,1076,2300,{pts:[[140,0],[500,0],[500,0],[140,0]],teacher:true,interaction:'office'})],
 [hub(1600,[[1076,4],[481,4]],{door:true}),...search(10,4,481,3300,{fights:[kick(.27,'highKick',24),kick(.60,'tornadoKick',42)]})],
 [hub(4600,[[481,4],[345,4],[145,3.5],[345,3],[1455,3],[1655,2.5],[1455,2],[565,2]],{fights:[kick(.48,'roundhouse',12),jump(.82,'somersault',55)]}),hub(1400,[[565,2],[565,2]],{reveal:true,door:true})],
 [hub(2200,[[565,2],[345,2],[145,1.5],[345,1],[270,1]],{together:true}),{scene:'hub',ms:4400,cross:true}],
 [hub(3000,[[1600,1],[1455,1],[1655,.5],[1455,0],[1391,0]],{together:true})],
 [hub(1900,[[1391,0],[1064,0]],{together:true,exit:true})],
 [{scene:'outside',ms:2200,pts:[[150,0],[650,0]],together:true}]
];
const durations=beats.map(a=>a.reduce((s,k)=>s+k.ms,0));
// Three short authored time-dilation windows. All motion, combat cue and
// interaction points continue to use the original scene phase.
const slowStunts=Object.freeze({3:{part:0,at:.19},7:{part:1,at:.63},10:{part:1,at:.60}});
const timing=beats.map((parts,n)=>{
 const chosen=slowStunts[n],total=durations[n];if(!chosen)return {total,start:0,end:0,rate:1,extra:0};
 const part=parts[chosen.part],offset=parts.slice(0,chosen.part).reduce((a,p)=>a+p.ms,0),center=offset+part.ms*chosen.at;
 const start=Math.max(offset,center-180),end=Math.min(offset+part.ms,center+150),rate=.42;
 return {total,start,end,rate,extra:(end-start)*(1/rate-1)};
});
function playTime(n,phase){const z=timing[n],a=clamp(phase)*z.total;return a<=z.start?a:a<=z.end?z.start+(a-z.start)/z.rate:a+z.extra}
function playPhase(n,elapsed){const z=timing[n],a=Math.max(0,elapsed),stop=z.start+(z.end-z.start)/z.rate;return clamp((a<=z.start?a:a<=stop?z.start+(a-z.start)*z.rate:a-z.extra)/z.total)}
function slowRate(n,phase){const z=timing[n],a=phase*z.total;return a>=z.start&&a<z.end?z.rate:1}
function locate(n,t){n=clamp(n|0,0,N-1);let d=clamp(t)*durations[n],a=beats[n],i=0;while(i<a.length-1&&d>=a[i].ms)d-=a[i++].ms;const s=a[i],u=clamp(d/s.ms);const before=a[i-1],after=a[i+1],fadeIn=before&&before.scene!==s.scene?Math.max(0,1-d/190):0,fadeOut=after&&after.scene!==s.scene?Math.max(0,1-(s.ms-d)/190):0;return {s,u,i,fade:s.toiletCut?Math.min(1,d/220,(s.ms-d)/220):Math.max(fadeIn,fadeOut),key:s.scene};}
function sample(n,t){const {s,u}=locate(n,t);if(s.cross){const c=g.ExamTrapSchoolCrossover(u);return {...c.jihoon,distance:c.jihoon.x-270}}const p=path(s.pts,s.exit?clamp(u/.86):u);if(s.interaction&&Math.abs(u-.5)<.002)p.direction=1;return p}
function companion(n,t,q){const {s,u}=locate(n,t);if(s.cross)return g.ExamTrapSchoolCrossover(u).jimin;if(s.friend)return{x:914,y:Y(1),direction:1};if(s.reveal)return{x:mix(525,635,clamp((u-.40)/.42)),y:Y(2),direction:-1};if(n===13)return path([[1536,Y(1)],[1455,Y(1)],[1655,Y(.5)],[1455,0]],u);if(n===14)return path([[1455,0],[1064,0]],u);if(s.together){if(n===12){const a=path(s.pts,clamp(u-.065));return u>.93?{x:mix(a.x,206,clamp((u-.93)/.07)),y:Y(1),direction:1}:u<.065?{x:635,y:Y(2),direction:-1}:a}return{x:q.x-64,y:q.y,direction:q.direction,distance:q.distance}}return{x:q.x-64,y:q.y,direction:1}}
function fightAt(s,u){return (s.fights||[]).find(e=>Math.abs(u-e.at)<.12)}
function interactionPoints(n){let at=0,out=[];for(const s of beats[n]){if(s.interaction)out.push({at:(at+s.ms*.5)/durations[n],kind:s.interaction});at+=s.ms}return out}
function cuePoints(n){let at=0,out=[];for(const s of beats[n]){if(s.interaction==='music'){out.push([(at+s.ms*.10)/durations[n],'school-piano-practice'],[(at+s.ms*.80)/durations[n],'school-piano-practice'])}for(const e of s.fights||[]){if(e.hit){for(const [d,name] of [[-.10,'escape-alien-lunge'],[0,'escape-alien-hit'],[.08,'escape-alien-fall']])out.push([(at+clamp(e.at+d)*s.ms)/durations[n],name])}}at+=s.ms}return out}
const state=(clock)=>({...g.ExamTrapSchoolDamage,breached:true,time:clock,reduced:g.matchMedia?.('(prefers-reduced-motion: reduce)').matches});
g.createBoysEscapeModel=function(chars,review,action){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas'),meta=chars.metadata();
 const {R,L,P,T,texture,table,chair,shelf,door,sign,notice,plant,frame,windowExterior,grad}=map;
 const stunts=action.metadata().sequences.jihoonSubwayStunts,stuntFrames=action.getFrames('jihoonSubwayStunts');
 const draw=(c,id,p,act,clock,size=112)=>{if(!meta.assets.includes(id))return;const seq=meta.sequences[id],fps=meta.animationFPS[id];const a=seq[act]?act:'idle';const time=a==='run'?(p.distance??Math.abs(p.x))/(id==='schoolJihoon'?205:160)*(seq[a]?.length||1)/(fps[a]||12):a==='walk'?(p.distance??Math.abs(p.x))/125*(seq[a]?.length||1)/(fps[a]||12):clock;chars.draw(c,id,p.x,p.y,{act:a,time,direction:p.direction,size})};
 function stunt(c,p,u,act,arc=32){const ids=stunts[act]||stunts.tornadoKick||stunts.highKick||stunts.somersault,im=ids&&stuntFrames[ids[Math.min(ids.length-1,Math.floor(clamp(u)*ids.length))]];if(!im){draw(c,'schoolJihoon',p,'run',u);return}c.save();c.translate(p.x,p.y-arc*Math.sin(Math.PI*u));c.scale(p.direction,1);c.drawImage(im,-56,-105,112,112);c.restore()}
 function E(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
 function screen(c,x,y,w=80,h=47,active=true){R(c,x-4,y-4,w+8,h+8,'#323941');R(c,x,y,w,h,active?'#476c75':'#343c43');if(active){for(let i=0;i<6;i++)R(c,x+6,y+5+i*6,(i%3+2)*11,2,'#8dc6a2');R(c,x+w-13,y+6,7,7,'#c9716a')}R(c,x+w/2-3,y+h,6,13,'#475258');R(c,x+w/2-15,y+h+12,30,3,'#475258')}
 function papers(c,x,y){for(let i=0;i<6;i++){let a=x+i*19;P(c,[[a,y],[a+13,y-5],[a+23,y+1],[a+7,y+4]],i%2?'#cecab6':'#e7d5bc')}}
 function board(c,x,y,w,text){R(c,x-5,y-5,w+10,93,'#897265');R(c,x,y,w,82,'#425f59');R(c,x,y+82,w,5,'#b2a18a');T(c,text,x+12,y+24,'#d7dfc3',16);for(let i=0;i<3;i++)R(c,x+15,y+36+i*11,w*.48+i*13,2,'#a6b6a087')}
 function cabinet(c,x,y,w,h){R(c,x,y-h,w,h,'#6d716c');for(let i=0;i<Math.floor(w/38);i++){R(c,x+3+i*38,y-h+4,34,h-8,'#a3a79a');R(c,x+28+i*38,y-h*.48,3,12,'#515d59');R(c,x+8+i*38,y-h+10,24,4,'#8a9187')}}
 function window(c,x,y,w,h,broken=false){frame(c,x,y,w,h);R(c,x,y,w,h,'#45556d');for(let k=0;k<5;k++){let xx=x+k*w/5;R(c,xx,y+h*.54,w/5-4,h*.46,'#686578');for(let j=0;j<3;j++)R(c,xx+5,y+h*.62+j*9,5,3,'#cbb7a2')}for(let k=1;k<4;k++)L(c,x+w*k/4,y,x+w*k/4,y+h,'#b0a291',4);L(c,x,y+h*.5,x+w,y+h*.5,'#b0a291',4);if(broken){P(c,[[x+w*.50,y],[x+w*.69,y+h*.32],[x+w*.51,y+h*.50],[x+w*.73,y+h],[x+w*.44,y+h],[x+w*.37,y+h*.51]],'#283541');L(c,x+w*.51,y+10,x+w*.39,y+h*.54,'#c3d3ce',2)}}
 // Each room is a cached 16-bit-style background. Shared furniture and drawing
 // primitives retain the school palette; genuinely new props belong to the room.
 const backgrounds=rooms.slice(0,12).map(([name,key])=>{const a=document.createElement('canvas');a.width=W;a.height=H;const c=a.getContext('2d');c.imageSmoothingEnabled=false;c.translate(0,330);
 const colors={classroom:['#c9b69d','#9b9581'],corridor:['#c0b9a5','#9b9b8c'],empty:['#c6b39e','#9a8b7a'],science:['#b8c0b0','#889d94'],computer:['#a9b3b5','#7e9195'],music:['#c7b197','#ac9077'],library:['#b8a087','#968171'],gym:['#c6bca3','#b3a67d'],cafeteria:['#b9c4b9','#94a8a0'],office:['#c9b39b','#a69480'],storage:['#a79e90','#81796f'],bathroom:['#c6d4ce','#8eafa8']}[key];
 R(c,0,-330,W,330,colors[0]);R(c,0,-110,W,110,colors[1]);R(c,0,-115,W,5,'#dbd1b8');R(c,0,0,W,30,'#746c6a');R(c,0,0,W,4,'#d2c5ad');texture(c,0,-330,W,360,rooms.findIndex(r=>r[1]===key)+101,700);
 for(let x=0;x<W;x+=130)L(c,x,8,x+35,30,'#928980',1);
 R(c,0,-330,W,17,'#69636d');for(let x=220;x<900;x+=340){R(c,x,-306,110,8,'#77716e');R(c,x+7,-304,96,4,'#e7d8b1')}
 door(c,28,-130,90,'복도',true);door(c,920,-130,90,'출구',false);sign(c,name,410,-304,220);
 if(key==='classroom'||key==='empty'){board(c,180,-264,290,'기말고사');window(c,550,-258,280,112,key==='empty');for(let i=0;i<4;i++){table(c,180+i*160,0,78,45);chair(c,155+i*160,0)}papers(c,570,-3)}
 if(key==='corridor'){for(let i=0;i<3;i++){door(c,210+i*230,-130,106,'1학년 '+(i+1)+'반',i===1);notice(c,335+i*215,-195,66)}window(c,400,-260,180,88,true);papers(c,460,-3)}
 if(key==='science'){window(c,180,-265,225,114,true);cabinet(c,695,0,190,160);board(c,460,-266,215,'과학실');for(let x=180;x<710;x+=170){table(c,x,0,130,58,1);for(let j=0;j<3;j++){R(c,x+15+j*28,-79,12,18,'#789b98');R(c,x+18+j*28,-88,6,11,'#9cc6b3');R(c,x+16+j*28,-66,10,7,['#c9b96d','#79ac9f','#a87b97'][j])}}}
 if(key==='computer'){window(c,200,-262,180,102);board(c,445,-269,250,'컴퓨터실');for(let i=0;i<5;i++){let x=180+i*140;table(c,x,0,100,55,1);screen(c,x+10,-117,76,43);R(c,x+15,-59,65,5,'#4b575b');chair(c,x-15,0)}}
 if(key==='music'){window(c,220,-270,235,100);board(c,500,-267,220,'음악실');for(let x=200;x<470;x+=65){L(c,x,-72,x,0,'#5c5759',3);R(c,x-19,-85,38,20,'#5b535b');L(c,x-15,0,x+15,0,'#5c5759',3)}}
 if(key==='library'){for(let i=0;i<5;i++)shelf(c,170+i*140,0,112,190);window(c,380,-285,235,66);table(c,460,0,110,48);papers(c,355,-3);papers(c,690,-3)}
 if(key==='gym'){R(c,145,-108,740,108,'#879d94');for(let x=160;x<880;x+=90)L(c,x,-107,x,0,'#c5ccaf',2);for(let x=200;x<800;x+=210)window(c,x,-282,155,88);R(c,780,-218,80,49,'#ded9ca');R(c,815,-168,6,19,'#ad6957');E(c,818,-149,25,5,'#bb7759');for(let i=0;i<6;i++)L(c,797+i*8,-148,809+i*3,-130,'#d5d5c4',1);R(c,235,-20,175,19,'#7d9fa9');R(c,240,-30,165,9,'#6e8997')}
 if(key==='cafeteria'){window(c,180,-264,240,110);R(c,550,-155,310,155,'#82968d');R(c,555,-150,300,58,'#596d69');R(c,540,-92,330,13,'#d5dfcc');for(let x=575;x<855;x+=70){R(c,x,-116,50,23,'#a9b8ad');R(c,x+4,-113,42,15,'#667f73')}for(let i=0;i<3;i++){table(c,160+i*130,0,98,50,1);chair(c,145+i*130,0)}}
 if(key==='office'){window(c,200,-265,220,100);cabinet(c,730,0,150,170);board(c,465,-270,220,'교무실');for(let x=170;x<730;x+=175){table(c,x,0,125,57);screen(c,x+18,-109,58,35,false);R(c,x+84,-67,26,9,'#e1d2b5');chair(c,x-14,0)}}
 if(key==='storage'){for(let i=0;i<4;i++){let x=180+i*150;R(c,x,-200,120,200,'#726f6b');for(let j=0;j<3;j++){let y=-180+j*62;R(c,x+5,y,110,6,'#b9a283');R(c,x+9,y-38,44,38,'#aa8865');R(c,x+60,y-28,44,28,'#bca083');R(c,x+9,y-38,44,2,'#d4b991')}}papers(c,440,-3)}
 if(key==='bathroom'){for(let x=130;x<920;x+=34)L(c,x,-330,x,0,'#a1b4af',1);for(let y=-300;y<0;y+=27)L(c,130,y,920,y,'#a1b4af',1);for(let i=0;i<3;i++){let x=185+i*125;R(c,x,-219,89,67,'#7c969b');R(c,x+3,-216,83,61,'#a8c3c4');R(c,x-8,-100,105,13,'#d9e2d6');E(c,x+42,-97,32,7,'#f0eee0');R(c,x+40,-124,5,24,'#718b91');R(c,x+36,-125,14,4,'#718b91');R(c,x+17,-87,51,82,'#b4c5be')}for(let i=0;i<2;i++){let x=685+i*104;R(c,x,-198,94,184,'#768d8b');R(c,x+5,-192,84,172,'#a1b2aa');R(c,x+72,-94,6,9,'#596f6f');R(c,x+7,-14,5,14,'#667e7b');R(c,x+80,-14,5,14,'#667e7b')}}
 if(key!=='bathroom'){R(c,0,-330,W,330,'#17243642');const glow=c.createRadialGradient(865,-283,3,865,-283,150);glow.addColorStop(0,'#df555540');glow.addColorStop(1,'#df555500');R(c,715,-330,300,197,glow);R(c,850,-287,28,7,'#984c4e')}
 return a});
 function roomBounds(n,t=0){return locate(n,t).s.scene==='hub'?{x:0,y:-1420,w:1800,h:1456}:{x:0,y:-330,w:W,h:H}}
 function alienPosition(s,u,e){const at=path(s.pts,e.at),dir=at.direction,age=u-e.at,approach=age<0&&age>-.23;return{x:at.x+dir*(77+Math.max(0,age)*120)+(!approach&&age<0?dir*34:0),y:at.y,direction:-dir,age,approach,size:190}}
 function failureThreat(n,t,view){
  if(!view)return null;const {s,u}=locate(n,t),q=sample(n,t);
  return (s.fights||[]).flatMap((e,i)=>e.hit&&u<e.at?[{...alienPosition(s,u,e),key:'fight-'+i}]:[]).filter(e=>Math.abs(e.y-q.y)<4&&e.x+45>=view.x&&e.x-45<=view.x+view.w&&e.y>=view.y&&e.y-145<=view.y+view.h).sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x))[0]||null;
 }
 function camera(n,t){return sample(n,t)}
 // Authored framing targets: preserve the exact routes and animation timing.
 // Shot choreography is independent of the actor routes. It supplies a moving
 // world-space center, framing height and optional two-person composition.
 function cameraShot(n,t,{dialogue=null,moving=false,lineAge=0,reduced=false}={}){
  const {s,u}=locate(n,t),q=sample(n,t),j=companion(n,t,q),fight=moving&&fightAt(s,u);
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)},wave=(a,b)=>Math.sin(Math.PI*clamp((u-a)/(b-a)));
  let x=q.x,y=q.y,height=295,foot=.82,span=0,kind='travel';
  if(moving){
   const look=q.direction*(55+28*Math.sin(Math.PI*u));x+=look;
   height=290+28*Math.sin(Math.PI*u);
   if(s.room!==undefined){
    // Enter wide to establish the room, glide in towards the character,
    // then widen as he heads for the exit.
    height=mix(345,244,ease(u/.28))* (1+.30*ease((u-.68)/.32));
    x=q.x+q.direction*mix(115,38,ease(u/.32));
    kind='room-pan';
   }
  }
  if(q.vertical){height=385;foot=.66;x=q.x+q.direction*32;kind='stairs'}
  if(s.friend||s.reveal||s.together||n===15){
   x=(q.x+j.x)/2;span=Math.abs(q.x-j.x);y=(q.y+j.y)/2;
   if(s.reveal){const reveal=ease((u-.30)/.48);x=mix(q.x+18,(q.x+j.x)/2,reveal);height=mix(290,212,reveal);kind='reveal'}
   else height=310;
  }
  if(s.cross){height=360;foot=.79;kind='crossover'}
  if(fight){
   const contact=path(s.pts,fight.at),enemy=contact.x+contact.direction*77;
   const punch=wave(fight.at-.12,fight.at+.12);
   x=mix(q.x+q.direction*24,(q.x+enemy)/2,punch);y=q.y;span=fight.hit?Math.abs(enemy-q.x):0;
   height=mix(292,190,punch);foot=fight.arc>40?.86:.83;kind='stunt';
  }
  if(dialogue){
   const speaker=dialogue.speaker,drift=ease(lineAge/1.1);
   let other=null;
   if(s.room===5||s.room===9)other={x:s.room===5?716:610,y:0};
   else if(s.cross){const cr=g.ExamTrapSchoolCrossover(u);other=speaker==='yerin'?cr.yerin:j}
   else if(s.friend||s.reveal||s.together||n===15)other=j;
   if(other){
    const center=(q.x+other.x)/2,active=speaker==='teacher'||speaker==='jimin'||speaker==='yerin'?other:q;
    // Alternate speaker-biased close-ups with a readable two-shot.
    const reaction=dialogue.id==='school12b-reunion-04'||dialogue.id==='school12b-music-03';
    const focal=reaction&&lineAge>1.0?(active===q?other:q):active;
    x=mix(center,focal.x,.42+.28*drift);y=(q.y+other.y)/2;
    span=Math.abs(q.x-other.x)*(.76-.16*drift);
    height=mix(245,reaction?175:195,drift);foot=.87;kind='conversation';
   }else{height=mix(250,220,drift);x=q.x+q.direction*18;foot=.86;kind='conversation'}
  }
  // Jimin's presence is the emotional switch. Keep the pre-search
  // corridor and the entire reunion/escape in gentle shared framing.
  // During the reveal, ease from the anxious search into the calm two-shot.
  const calm=n===0||n>=12?1:s.reveal?ease((u-.40)/.45):0;
  if(calm>0){
   const together=n>=12||s.reveal||s.friend&&!s.toiletCut;
   const pair=together?j:q;
   let cx=(q.x+pair.x)/2,cy=(q.y+pair.y)/2,wide=Math.abs(q.x-pair.x);
   if(s.cross){const cr=g.ExamTrapSchoolCrossover(u);if(dialogue?.speaker==='yerin'){cx=(q.x+cr.yerin.x)/2;wide=Math.abs(q.x-cr.yerin.x)}}
   const h=q.vertical?365:dialogue?280:310;
   x=mix(x,cx,calm);y=mix(y,cy,calm);height=mix(height,h,calm);
   span=mix(span,wide,calm);foot=mix(foot,q.vertical?.69:.80,calm);
   if(calm>.45)kind='calm';
  }
  if(reduced){x=q.x;y=q.y;height=340;foot=.81;span=0;kind='travel'}
  return {x,y,height,foot,span,kind};
 }
 function render(o){const n=clamp(o.stage|0,0,N-1),t=clamp(o.phase||0),clock=o.clock||0,loc=locate(n,t),{s,u}=loc,q=sample(n,t),j=companion(n,t,q),moving=!!o.animate&&t>0&&t<1,inside=s.scene==='hub',roomID=s.room,cr=s.cross?g.ExamTrapSchoolCrossover(u):null;out.width=Math.max(1,o.width);out.height=Math.max(1,o.height);const c=out.getContext('2d'),z=o.scale||1,VW=o.width/z,VH=o.height/z;const bounds=roomBounds(n,t),x=clamp(o.x,bounds.x,Math.max(bounds.x,bounds.x+bounds.w-VW)),y=clamp(o.y,bounds.y,Math.max(bounds.y,bounds.y+bounds.h-VH)),damage={...state(clock),openPortal:inside&&s.door&&(s.reveal?u>.35:u>.80||s.ms<=500)?({0:'bath2',2:'class3',3:'science',4:'computer',5:'music',6:'library',7:'gym',8:'cafeteria',9:'office',10:'storage',11:'bath3'}[n]||null):null};
 c.imageSmoothingEnabled=false;c.scale(z,z);R(c,0,0,VW,VH,'#17212c');
 if(roomID!==undefined)c.drawImage(backgrounds[roomID],-x,-330-y);
 else if(inside){map.drawBuilding(c,x,y,VW,VH,damage);map.emergencyLight(c,x,y,VW,VH,{...damage,lightingPass:'fixtures'})}
 else{map.drawExterior(c,x,y,VW,VH);R(c,-x,-y,W,30,'#69736c');R(c,-x,-y,W,3,'#b0b6a4');for(let k=0;k<10;k++)R(c,k*105-x,8-y,87,3,'#8a9287');R(c,30-x,-160-y,55,160,'#9b948b');R(c,25-x,-165-y,65,7,'#bfb2a0');R(c,90-x,-128-y,160,4,'#747d79');for(let k=0;k<9;k++)R(c,92+k*18-x,-128-y,3,128,'#747d79')}
 c.save();c.translate(-x,-y);
 if(roomID===3)for(let i=0;i<6;i++)E(c,220+i*12,-92-(clock*25+i*11)%45,2,2,'#b4d4ad');
 if(roomID===6&&u>.35){c.save();c.translate(700,0);c.rotate(.16*clamp((u-.35)/.32));shelf(c,-44,0,88,150);c.restore()}
 if(roomID===9)draw(c,'schoolTeacher',{x:610,y:0,direction:-1},o.dialogue?.speaker==='teacher'?'talk':'idle',clock,110);
 if(roomID===5){
  const playing=moving&&(u<.48||u>.52),id=meta.assets.includes('schoolPianoTeacher')?'schoolPianoTeacher':'schoolTeacher';
  // Adult seated beside a side-view upright. The bench is behind the actor;
  // the near edge of the keyboard is drawn after the actor's feet and hands.
  R(c,695,-34,43,6,'#57484a');R(c,699,-28,4,28,'#433b40');R(c,730,-28,4,28,'#433b40');
  draw(c,id,{x:716,y:0,direction:playing?1:-1},playing?'play':o.dialogue?.speaker==='teacher'?'talk':'annoyed',clock,110);
  R(c,750,-102,72,102,'#3d353c');R(c,753,-105,72,6,'#76636a');R(c,761,-95,54,49,'#59474c');R(c,741,-46,79,9,'#d9cdbb');R(c,741,-37,79,7,'#493b40');R(c,751,-30,6,30,'#40353b');R(c,812,-30,6,30,'#40353b');
  for(let k=0;k<12;k++)R(c,744+k*6,-46,1,8,'#83736b');
  if(playing)R(c,744+(Math.floor(clock*6)%10)*6,-45,5,7,'#a89986');
 }
 if(roomID!==undefined){door(c,28,-130,90,'복도',u<.08||u>.88);if(s.wash&&u>.30&&u<.67){L(c,350,-112,350,-99,'#d3e9e6',2);E(c,350,-98,7,2,'#c4e7de')}}
 for(const [i,e] of (s.fights||[]).entries()){if(!e.hit||o.failure?.threat?.key==='fight-'+i)continue;const p=alienPosition(s,u,e);draw(c,'schoolAlienA',p,p.age>=0?'defeat':p.approach?'run':'alert',p.age>=0?clamp(p.age*4):clock,190)}
 if(cr){draw(c,'schoolYerin',cr.yerin,moving?'run':'idle',clock);draw(c,'schoolSubin',cr.subin,moving?'run':'idle',clock,106)}
 if(o.actor!==false&&(s.friend&&(!s.toiletCut||u<.5)||s.reveal&&u>.40||s.together||s.cross)&&!(n===14&&u>.98))draw(c,'schoolJimin',j,s.friend?'idle':s.reveal&&u<.82?'walk':cr&&u>.12&&u<.87?'run':moving&&!s.reveal?'walk':o.dialogue?.speaker==='jimin'?'talk':'idle',clock,112);
 if(o.actor!==false&&!(n===14&&u>.86)){const e=moving&&fightAt(s,u),stationary=s.toiletCut||s.reveal||s.ms<=500||s.wash&&u>.30&&u<.67;const run=moving&&!stationary&&n<13&&(!cr||u>.12&&u<.87);if(o.failure)chars.drawFailure(c,'schoolJihoon',q,o.failure.threat,o.failure.progress,clock);else if(e)stunt(c,q,clamp((u-e.at+.12)/.24),e.act,e.arc);else if(roomID===5&&o.dialogue?.id==='school12b-music-03'){c.save();c.translate(q.x,q.y);c.rotate(.14);draw(c,'schoolJihoon',{...q,x:0,y:0,direction:1},'talk',clock);c.restore()}else draw(c,'schoolJihoon',q,run?'run':moving&&!stationary&&n>=13?'walk':o.dialogue?.speaker==='jihoon'?'talk':'idle',clock)}
 c.restore();if(inside){map.foreground(c,x,y,VW,VH,damage);map.emergencyLight(c,x,y,VW,VH,{...damage,lightingPass:'tint'})}
 if(o.dialogue?.text){const p=o.dialogue.speaker==='jimin'?j:o.dialogue.speaker==='yerin'&&cr?cr.yerin:o.dialogue.speaker==='teacher'?{x:roomID===5?716:610,y:0}:q;g.ExamTrapUI.speechBubble(c,p.x-x,p.y-y-(roomID===5&&o.dialogue.speaker==='teacher'?87:113),o.dialogue.text,{fontSize:16,maxWidth:Math.min(310,VW-20),bounds:{x:0,y:0,width:VW,height:VH}})}
 if(loc.fade>0)R(c,0,0,VW,VH,'rgba(0,0,0,'+loc.fade+')');
 return out}
 return {render,liftCamera:camera,cameraShot,failureThreat,roomBounds,sceneKey:(n,t)=>locate(n,t).key,crossPhase:(n,t)=>locate(n,t).s.cross?locate(n,t).u:null,cuePoints,interactionPoints,playTime,playPhase,slowRate,playDuration:n=>timing[n].total+timing[n].extra,duration:(n,wrong)=>wrong?650:durations[clamp(n|0,0,N-1)],metadata:()=>({artRevision:'12B · 지민을 찾아서 · corridor hub search',width:1800,height:1456,top:-1420,roomHeight:360,checkpoints:rooms.map((r,i)=>({title:'B'+String(i+1).padStart(2,'0')+' · '+r[0],x:sample(i,0).x,y:sample(i,0).y})),routes:rooms.map(r=>({title:r[0]})),floorLabels:[],school:false,...meta}),getFrames:id=>chars.getFrames(id)};
};
})(window);