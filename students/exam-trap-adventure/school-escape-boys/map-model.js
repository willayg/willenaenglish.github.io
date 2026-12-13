/* 12B: Find Jimin. Rooms are local scenes, not an alternate school geometry.
   Shared architecture is used for the crossover, stairs and breached entrance.
   Approved character art, speech bubbles, and gameplay UI remain canonical. */
(function(g){'use strict';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,Y=g.ExamTrapSchoolMap.Y;
const rooms=[
 ['시험 교실','classroom',850,1010,1800],['복도','corridor',140,920,1700],
 ['빈 교실','empty',140,920,1800],['과학실','science',140,920,2100],
 ['컴퓨터실','computer',140,920,2000],['음악실','music',140,920,2000],
 ['도서관','library',140,920,2100],['체육관','gym',140,920,2300],
 ['급식실','cafeteria',140,920,2000],['교무실','office',140,920,1800],
 ['창고','storage',140,920,2000],['화장실','bathroom',140,640,1800],
 ['2층 복도 · 만남','crossover',270,1600,4400],['동쪽 계단','stairs',1600,1455,3000],
 ['현관','entrance',1455,1064,1900],['학교 밖','outside',150,650,2200]
];
const N=rooms.length, W=1040, H=360;
function path(points,t){const d=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=d.reduce((a,b)=>a+b,0);let k=clamp(t)*total,i=0;while(i<d.length-1&&k>d[i])k-=d[i++];const a=points[i],b=points[i+1],u=d[i]?k/d[i]:0;return{x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),direction:b[0]>=a[0]?1:-1,distance:total*clamp(t)}}
const stairPoints=[[1600,Y(1)],[1455,Y(1)],[1655,Y(.5)],[1455,Y(0)],[1391,Y(0)]];
const jiminStairPoints=[[1536,Y(1)],[1455,Y(1)],[1655,Y(.5)],[1455,Y(0)]];
function sample(n,t){n=clamp(n|0,0,N-1);t=clamp(t);
 if(n===12){const c=g.ExamTrapSchoolCrossover(t);return {...c.jihoon,distance:c.jihoon.x-270}}
 if(n===13)return path(stairPoints,t);
 if(n===14)return path([[1391,0],[1064,0]],clamp(t/.86));
 const r=rooms[n],u=n===11?clamp(t/.82):t;return{x:mix(r[2],r[3],u),y:0,direction:1,distance:(r[3]-r[2])*u};
}
function companion(n,t,q){if(n===12)return g.ExamTrapSchoolCrossover(t).jimin;if(n===11)return {x:mix(790,710,clamp((t-.66)/.26)),y:0,direction:-1};if(n===13)return path(jiminStairPoints,t);if(n===14)return path([[1455,0],[1064,0]],t);return{x:q.x-64,y:0,direction:1}}
const state=(clock)=>({...g.ExamTrapSchoolDamage,breached:true,time:clock,reduced:g.matchMedia?.('(prefers-reduced-motion: reduce)').matches});
g.createBoysEscapeModel=function(chars,review,action){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas'),meta=chars.metadata();
 const {R,L,P,T,texture,table,chair,shelf,door,sign,notice,plant,frame,windowExterior,grad}=map;
 const stunts=action.metadata().sequences.jihoonSubwayStunts,stuntFrames=action.getFrames('jihoonSubwayStunts');
 const draw=(c,id,p,act,clock,size=112)=>{if(!meta.assets.includes(id))return;const seq=meta.sequences[id],fps=meta.animationFPS[id];const a=seq[act]?act:'idle';const time=a==='run'?(p.distance??Math.abs(p.x))/(id==='schoolJihoon'?320:160)*(seq[a]?.length||1)/(fps[a]||12):a==='walk'?(p.distance??Math.abs(p.x))/125*(seq[a]?.length||1)/(fps[a]||12):clock;chars.draw(c,id,p.x,p.y,{act:a,time,direction:p.direction,size})};
 function stunt(c,p,u){const ids=stunts.tornadoKick||stunts.highKick||stunts.somersault,im=ids&&stuntFrames[ids[Math.min(ids.length-1,Math.floor(clamp(u)*ids.length))]];if(!im){draw(c,'schoolJihoon',p,'run',u);return}c.save();c.translate(p.x,p.y-32*Math.sin(Math.PI*u));c.scale(p.direction,1);c.drawImage(im,-56,-105,112,112);c.restore()}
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
 if(key==='music'){window(c,220,-270,235,100);board(c,500,-267,220,'음악실');R(c,520,-102,185,90,'#403b42');R(c,520,-108,185,8,'#60535b');R(c,511,-47,197,19,'#dfd5bc');for(let i=0;i<26;i++)R(c,515+i*7,-47,1,18,'#67616a');for(let i=0;i<18;i++)R(c,519+i*10,-47,4,10,'#373640');R(c,532,-12,8,12,'#403b42');R(c,690,-12,8,12,'#403b42');for(let x=200;x<470;x+=65){L(c,x,-72,x,0,'#5c5759',3);R(c,x-19,-85,38,20,'#5b535b');L(c,x-15,0,x+15,0,'#5c5759',3)}}
 if(key==='library'){for(let i=0;i<5;i++)shelf(c,170+i*140,0,112,190);window(c,380,-285,235,66);table(c,460,0,110,48);papers(c,355,-3);papers(c,690,-3)}
 if(key==='gym'){R(c,145,-108,740,108,'#879d94');for(let x=160;x<880;x+=90)L(c,x,-107,x,0,'#c5ccaf',2);for(let x=200;x<800;x+=210)window(c,x,-282,155,88);R(c,780,-218,80,49,'#ded9ca');R(c,815,-168,6,19,'#ad6957');E(c,818,-149,25,5,'#bb7759');for(let i=0;i<6;i++)L(c,797+i*8,-148,809+i*3,-130,'#d5d5c4',1);R(c,235,-20,175,19,'#7d9fa9');R(c,240,-30,165,9,'#6e8997')}
 if(key==='cafeteria'){window(c,180,-264,240,110);R(c,550,-155,310,155,'#82968d');R(c,555,-150,300,58,'#596d69');R(c,540,-92,330,13,'#d5dfcc');for(let x=575;x<855;x+=70){R(c,x,-116,50,23,'#a9b8ad');R(c,x+4,-113,42,15,'#667f73')}for(let i=0;i<3;i++){table(c,160+i*130,0,98,50,1);chair(c,145+i*130,0)}}
 if(key==='office'){window(c,200,-265,220,100);cabinet(c,730,0,150,170);board(c,465,-270,220,'교무실');for(let x=170;x<730;x+=175){table(c,x,0,125,57);screen(c,x+18,-109,58,35,false);R(c,x+84,-67,26,9,'#e1d2b5');chair(c,x-14,0)}}
 if(key==='storage'){for(let i=0;i<4;i++){let x=180+i*150;R(c,x,-200,120,200,'#726f6b');for(let j=0;j<3;j++){let y=-180+j*62;R(c,x+5,y,110,6,'#b9a283');R(c,x+9,y-38,44,38,'#aa8865');R(c,x+60,y-28,44,28,'#bca083');R(c,x+9,y-38,44,2,'#d4b991')}}papers(c,440,-3)}
 if(key==='bathroom'){for(let x=130;x<920;x+=34)L(c,x,-330,x,0,'#a1b4af',1);for(let y=-300;y<0;y+=27)L(c,130,y,920,y,'#a1b4af',1);for(let i=0;i<3;i++){let x=185+i*125;R(c,x,-219,89,67,'#7c969b');R(c,x+3,-216,83,61,'#a8c3c4');R(c,x-8,-100,105,13,'#d9e2d6');E(c,x+42,-97,32,7,'#f0eee0');R(c,x+40,-124,5,24,'#718b91');R(c,x+36,-125,14,4,'#718b91');R(c,x+17,-87,51,82,'#b4c5be')}for(let i=0;i<2;i++){let x=685+i*104;R(c,x,-198,94,184,'#768d8b');R(c,x+5,-192,84,172,'#a1b2aa');R(c,x+72,-94,6,9,'#596f6f');R(c,x+7,-14,5,14,'#667e7b');R(c,x+80,-14,5,14,'#667e7b')}}
 if(key!=='bathroom'){R(c,0,-330,W,330,'#17243642');const glow=c.createRadialGradient(865,-283,3,865,-283,150);glow.addColorStop(0,'#df555540');glow.addColorStop(1,'#df555500');R(c,715,-330,300,197,glow);R(c,850,-287,28,7,'#984c4e')}
 return a});
 function roomBounds(n){return n<12||n===15?{x:0,y:-330,w:W,h:H}:{x:0,y:-1420,w:1800,h:1456}}
 function camera(n,t){return sample(n,t)}
 function render(o){const n=clamp(o.stage|0,0,N-1),t=clamp(o.phase||0),clock=o.clock||0,q=sample(n,t),j=companion(n,t,q),moving=!!o.animate&&t>0&&t<1;out.width=Math.max(1,o.width);out.height=Math.max(1,o.height);const c=out.getContext('2d'),z=o.scale||1,VW=o.width/z,VH=o.height/z;const bounds=roomBounds(n),x=clamp(o.x,bounds.x,Math.max(bounds.x,bounds.x+bounds.w-VW)),y=clamp(o.y,bounds.y,Math.max(bounds.y,bounds.y+bounds.h-VH)),inside=n>=12&&n<=14,damage=state(clock);
 c.imageSmoothingEnabled=false;c.scale(z,z);R(c,0,0,VW,VH,'#17212c');
 if(n<12)c.drawImage(backgrounds[n],-x,-330-y);
 else if(inside){map.drawBuilding(c,x,y,VW,VH,damage);map.emergencyLight(c,x,y,VW,VH,{...damage,lightingPass:'fixtures'})}
 else{map.drawExterior(c,x,y,VW,VH);R(c,-x,-y,W,30,'#69736c');R(c,-x,-y,W,3,'#b0b6a4');for(let k=0;k<10;k++)R(c,k*105-x,8-y,87,3,'#8a9287');R(c,30-x,-160-y,55,160,'#9b948b');R(c,25-x,-165-y,65,7,'#bfb2a0');R(c,90-x,-128-y,160,4,'#747d79');for(let k=0;k<9;k++)R(c,92+k*18-x,-128-y,3,128,'#747d79')}
 c.save();c.translate(-x,-y);
 if(n===2)draw(c,'schoolAlienA',{x:620,y:0,direction:-1},'idle',clock,152);
 if(n===3){for(let i=0;i<6;i++)E(c,220+i*12,-92-(clock*25+i*11)%45,2,2,'#b4d4ad')}
 if(n===6&&t>.35){c.save();c.translate(700,0);c.rotate(.16*clamp((t-.35)/.32));shelf(c,-44,0,88,150);c.restore()}
 if(n===7||n===10){const hit=.56,enemyX=n===7?630:660;draw(c,'schoolAlienA',{x:enemyX+Math.max(0,t-hit)*160,y:0,direction:-1},t>=hit?'defeat':moving?'alert':'idle',t>=hit?clamp((t-hit)*3):clock,190)}
 if(n===9)draw(c,'schoolTeacher',{x:610,y:0,direction:-1},o.dialogue?.speaker==='teacher'?'talk':'idle',clock,110);
 if(n<11&&t>.86)door(c,920,-130,90,'출구',true);
 if(n===11&&t>.58){const k=clamp((t-.58)/.16);R(c,690,-192,84,172,'#495e60');P(c,[[690,-192],[690+82*(1-k),-184],[690+82*(1-k),-20],[690,-14]],'#a1b2aa');if(t>.66&&o.actor!==false)draw(c,'schoolJimin',j,t<.92?'walk':'idle',clock,106)}
 if(n===12){const cr=g.ExamTrapSchoolCrossover(t);draw(c,'schoolYerin',cr.yerin,moving?'run':'idle',clock);draw(c,'schoolSubin',cr.subin,moving?'run':'idle',clock,106)}
 if(n>=12&&o.actor!==false&&!(n===14&&t>.98))draw(c,'schoolJimin',j,n===12&&t>.12&&t<.87?'run':moving&&n!==12?'walk':'idle',clock,106);
 if(o.actor!==false&&!(n===14&&t>.86)){const run=moving&&n<11&&!(n===2&&t>.5&&t<.7)||n===12&&moving&&t>.12&&t<.87;if((n===7||n===10)&&moving&&t>.42&&t<.68)stunt(c,q,(t-.42)/.26);else draw(c,'schoolJihoon',q,run?'run':moving&&n>=13?'walk':o.dialogue?.speaker==='jihoon'?'talk':'idle',clock)}
 c.restore();if(inside){map.foreground(c,x,y,VW,VH,damage);map.emergencyLight(c,x,y,VW,VH,{...damage,lightingPass:'tint'})}
 if(o.dialogue?.text){const cr=n===12?g.ExamTrapSchoolCrossover(t):null,p=o.dialogue.speaker==='jimin'?j:o.dialogue.speaker==='yerin'&&cr?cr.yerin:o.dialogue.speaker==='teacher'?{x:610,y:0}:q;g.ExamTrapUI.speechBubble(c,p.x-x,p.y-y-113,o.dialogue.text,{fontSize:16,maxWidth:Math.min(310,VW-20),bounds:{x:0,y:0,width:VW,height:VH}})}
 return out}
 return {render,liftCamera:camera,roomBounds,duration:(n,wrong)=>wrong?650:rooms[clamp(n|0,0,N-1)][4],metadata:()=>({artRevision:'12B · 지민을 찾아서 · room search',width:1800,height:1456,top:-1420,roomHeight:360,checkpoints:rooms.map((r,i)=>({title:'B'+String(i+1).padStart(2,'0')+' · '+r[0],x:sample(i,0).x,y:sample(i,0).y})),routes:rooms.map(r=>({title:r[0]})),floorLabels:[],school:false,...meta}),getFrames:id=>chars.getFrames(id)};
};
})(window);