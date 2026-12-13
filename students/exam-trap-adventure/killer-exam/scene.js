/* Standalone classroom scenery. Cache the room and skyline; animate the disaster and actors separately. */
(function(g){'use strict';
const W=1000,H=520,win={x:341,y:48,w:635,h:236};
const make=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c};
const R=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}, L=(c,x,y,X,Y,k,w=1)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}, P=(c,pts,k)=>{c.fillStyle=k;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}, E=(c,x,y,rx,ry,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}, T=(c,t,x,y,k='#fff0d8',s=14)=>{c.fillStyle=k;c.font='bold '+s+'px system-ui,sans-serif';c.fillText(t,x,y)}, grad=(c,x,y,X,Y,st)=>{const z=c.createLinearGradient(x,y,X,Y);st.forEach(([n,k])=>z.addColorStop(n,k));return z}, rnd=n=>{const t=Math.sin(n*127.1+31)*43758.5453;return t-Math.floor(t)}, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const room=make(),outside=make(),c=room.getContext('2d'),o=outside.getContext('2d');
R(c,0,0,W,H,grad(c,0,0,0,H,[[0,'#eddfc9'],[.57,'#dfd7c3'],[.58,'#a7b6a4'],[1,'#869e97']]));
R(c,0,0,W,22,'#b4a5a0');R(c,0,22,W,5,'#fff0d4');R(c,0,281,W,10,'#9f9585');R(c,0,291,W,9,'#c0aa8e');
// Soft daylight, architectural trim and floor shadows remain cached.
R(c,0,27,331,5,'#f7ebcf');R(c,0,32,331,3,'#b8aa98');R(c,317,39,5,240,'#c0b8a5');
R(c,0,300,W,220,grad(c,0,300,0,520,[[0,'#a59685'],[.42,'#d4b99a'],[1,'#e7c5a0']]));P(c,[[338,300],[950,300],[1000,420],[625,520],[290,520]],'#fff0cb24');
for(let y=311;y<520;y+=26){L(c,0,y,W,y,'#8a7c7650');for(let x=-60;x<1100;x+=120)L(c,x,y,x+17,y+26,'#8b7b7140')}
R(c,25,42,288,174,'#7e7268');R(c,30,47,278,164,'#bda98a');R(c,35,52,268,151,grad(c,35,52,35,203,[[0,'#426658'],[1,'#315447']]));
T(c,'기말고사',103,101,'#f5ecd2',26);T(c,'영어 · 45분',107,132,'#e7e6cb',17);T(c,'킬러문항 15개',104,161,'#f1d4a9',16);
R(c,51,206,244,5,'#8c7b68');R(c,42,57,254,2,'#628374');R(c,42,59,2,139,'#527368');for(let i=0;i<8;i++)L(c,45,184+i*2,297,184+i*2,'#87a48a09');R(c,72,203,22,3,'#e5d8bd');
R(c,16,232,115,68,'#9a7767');R(c,18,230,112,7,'#dbc2a0');R(c,23,239,100,56,'#b49171');R(c,24,242,3,51,'#e0bd96');
R(c,271,231,48,63,'#b5a995');R(c,274,235,42,55,'#d5d1be');T(c,'교무',281,253,'#6f817b',11);for(let y=262;y<287;y+=8)L(c,280,y,309,y,'#a0a99c');
R(c,332,39,651,254,'#807c77');R(c,336,43,643,246,'#e6ddc6');c.clearRect(win.x,win.y,win.w,win.h);
// Window mullions, reflections and sill are composited after the exterior.
R(c,332,286,651,9,'#c3b3a0');R(c,332,286,651,3,'#f3e6cd');
for(let i=0;i<6;i++){let x=42+i*167;R(c,x,8,108,7,'#f8edcf');R(c,x,15,108,2,'#b5a79a')}
for(let i=0;i<280;i++){let x=rnd(i*7)*W,y=30+rnd(i*13)*250;if(x>330&&y<292)continue;R(c,x,y,1,1,i%2?'#fff7e850':'#94877a22')}
R(o,0,0,W,H,grad(o,0,0,0,285,[[0,'#7bb0d3'],[.55,'#c5dfe1'],[1,'#f6e1b7']]));
for(let i=0;i<7;i++){let x=340+i*101,y=66+rnd(i+10)*55;E(o,x,y,31,8,'#fff7df85');E(o,x+18,y-7,19,9,'#fff7df75')}
P(o,[[330,215],[330,164],[412,120],[470,153],[553,105],[625,151],[725,118],[829,159],[901,111],[985,145],[985,280],[330,280]],'#a2b5b0');
for(let i=0;i<10;i++){let x=349+i*69,w=43+rnd(i+13)*20,h=62+rnd(i*7)*102,y=226-h;const facade=['#e7d5c0','#cbd5d3','#e8dcd0','#d0c3bd'][i%4];R(o,x,y,w,h,facade);R(o,x+w-9,y,9,h,'#9daeb9');R(o,x-1,y-4,w+2,4,'#eee2cc');R(o,x+w*.4,y-9,10,5,'#b6b1a8');R(o,x+3,y+3,2,h-3,'#f7e9d6');for(let yy=y+9;yy<219;yy+=11){R(o,x+3,yy+8,w-12,1,'#b8b0a5');for(let xx=x+5;xx<x+w-10;xx+=12){R(o,xx,yy,7,7,'#7d99ad');R(o,xx,yy,7,2,'#b7ced4');R(o,xx+3,yy,1,7,'#dde0d5')}}if(i%2===0)T(o,''+(101+i),x+4,y+7,'#817d78',8)}
P(o,[[335,227],[432,214],[516,229],[627,220],[722,231],[827,217],[978,223],[978,285],[335,285]],'#8fa990');
R(o,341,240,635,44,'#c5a382');P(o,[[407,248],[708,248],[776,282],[368,282]],'#789f78');L(o,407,249,708,249,'#e4e4cd',1.4);L(o,407,249,369,282,'#e4e4cd',1.4);L(o,708,249,776,282,'#e4e4cd',1.4);L(o,559,249,571,282,'#dce8cb',1.2);E(o,565,267,20,6,'#dce8cb');E(o,565,267,18,5,'#789f78');R(o,800,235,150,9,'#9f9290');R(o,797,233,156,2,'#e1c5a1');for(let x=800;x<950;x+=18){R(o,x,225,2,16,'#a09c90');L(o,x,227,x+18,227,'#b3b1a7')}for(let i=0;i<15;i++){let x=350+i*44;R(o,x,228,3,13,'#6b836d');E(o,x+1,226,11,9,'#8aaf82')}
const load=url=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Shared art load failed'));im.src=url});
function split(im,cell,cols){return Array.from({length:Math.floor(im.naturalHeight/cell)*cols},(_,i)=>{let a=document.createElement('canvas');a.width=a.height=cell;const k=a.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(im,i%cols*cell,Math.floor(i/cols)*cell,cell,cell,0,0,cell,cell);return a})}
let art={},heli=null,teacherArt=null;const silhouette=new WeakMap();
async function prepare(){const [girl,boy,subin,h,daily,npcs,cbd]=await Promise.all([load(g.YERIN_ATLAS).then(im=>g.EXAM_YERIN_PASS1.load(split(im,48,4))),g.EXAM_JIHOON_REFRESH.load(),load(g.EXAM_SOMIN_DAILY.url).then(im=>split(im,im.naturalWidth/4,4)).catch(()=>[]),load(g.EXAM_HELI_HD).catch(()=>null),load(g.EXAM_YERIN_BUS_DAILY.url).then(im=>split(im,48,6)).catch(()=>[]),g.EXAM_SUBWAY_NPCS.build().catch(()=>null),g.EXAM_CBD_REVIEW.build().catch(()=>null)]);const safe=(a,f)=>a?.filter(Boolean).length?a.filter(Boolean):[f];const jimin=cbd?.art?.cbdReviewJimin;const ji=jimin?.[cbd?.sequences?.cbdReviewJimin?.idle?.[0]||0]||boy[0];
art={girl:{idle:[girl[4]],study:safe(daily.slice(12,18),girl[4]),think:safe(daily.slice(30,36),girl[4]),seated:true},boy:{idle:[boy[0],boy[0],boy[0],boy[1],boy[0]],study:[],think:[boy[18],boy[0]]},subin:{idle:[subin[4]||girl[4]],study:[],think:safe([subin[7],subin[5]],girl[4])},jimin:{idle:[ji],study:[],think:[ji]},reader:{idle:safe(npcs?.art?.commuter?.slice(0,1),boy[0]),study:[],think:safe(npcs?.art?.commuter?.slice(3,4),boy[0])},sleeper:{idle:[boy[0],boy[1]],study:[],think:[boy[0]],sleep:safe([boy[4]],boy[0])}};
teacherArt=npcs?.art?.attendant||null;if(h){heli=document.createElement('canvas');heli.width=160;heli.height=81;const k=heli.getContext('2d');k.drawImage(h,0,0);k.clearRect(25,0,135,27);R(k,96,18,5,12,'#59434b');R(k,96,18,2,11,'#ad897a')}return true}
function aircraft(c,x,y,s,t,dir=1){c.save();c.translate(x,y);c.scale(s*dir,s);if(heli)c.drawImage(heli,-80,-40,160,81);else{E(c,11,0,37,17,'#64716d');R(c,-70,-4,58,6,'#64716d');R(c,-71,-18,5,22,'#64716d');E(c,30,-4,19,12,'#b3cbd0');L(c,-16,22,43,22,'#4b565d',3)}const a=t*31;L(c,18-Math.cos(a)*61,-27,18+Math.cos(a)*61,-27,'#4a545b',2);L(c,18-Math.sin(a)*48,-25,18+Math.sin(a)*48,-25,'#e3dfd1a0',1.6);c.restore()}
function alien(c,x,y,s,t,walk=false){const a=g.ExamTrapKillerArt;const idx=walk?[2,0,3,0][Math.floor(t*6)%4]:Math.floor(t*2)%13===8?1:0;E(c,x,y,12*s,2*s,'#243b4960');a.draw(c,a.alien[idx],x,y,29*s,43*s)}
function ufo(c,x,y,s,t){const a=g.ExamTrapKillerArt;E(c,x,y+8*s,76*s,12*s,'#31475455');a.draw(c,a.saucer,x,y+9*s,174*s,55*s);for(let i=0;i<8;i++){let x2=x+(-60+i*17)*s;if(Math.sin(t*3+i)>.1)R(c,x2,y-4*s,3*s,2*s,'#c8f9d2')}}
function smoke(c,x,y,t,s=1){for(let i=0;i<14;i++){let age=(t*.16+i/14)%1;let xx=x+age*48+Math.sin(i*2+age*6)*7,yy=y-age*109*s;E(c,xx,yy,(7+age*24)*s,(8+age*17)*s,'rgba(81,85,93,'+(.33*(1-age)+.05)+')')}}
function fire(c,x,y,t,s=1){for(let i=0;i<7;i++){let f=5+Math.sin(t*7+i*2)*3+i%3*3;P(c,[[x+i*4*s,y],[x+i*4*s+3*s,y-f*s],[x+i*4*s+7*s,y]],i%2?'#e7874f':'#f2c36f')}}
function explosion(c,x,y,t,s=1){const p=t*.55;if(p<0||p>.42)return;let r=(5+p*96)*s;let a=1-p/.42;c.save();c.globalAlpha=a*.85;E(c,x,y,r,r*.65,'#efb166');E(c,x,y,r*.55,r*.36,'#ffe0a2');c.restore();}
// Fixed seated composition: use the approved standing upper-body crops; desk occludes the legs.
function bust(c,im,x,y,size,tilt=0,seated=false){if(!im){E(c,x,y-30,10,12,'#bd9a81');R(c,x-12,y-20,24,25,'#778899');return}let b=silhouette.get(im);if(!b){b=g.EXAM_YERIN_PASS1.bounds(im);if(b)silhouette.set(im,b)}if(!b)return;const h=seated?b.h:Math.round(b.h*.64),scale=(seated?size*.64:size)/b.h;c.save();c.translate(x,y);c.rotate(tilt);c.imageSmoothingEnabled=false;c.drawImage(im,b.l,b.t,b.w,h,-b.w*scale/2,-h*scale,b.w*scale,h*scale);c.restore()}
const seats=[{x:224,y:352,s:69,k:'jimin',role:'genius'},{x:378,y:352,s:69,k:'girl',role:'nervous'},{x:537,y:352,s:69,k:'subin',role:'watcher'},{x:697,y:352,s:69,k:'sleeper',role:'sleeper'},{x:859,y:352,s:69,k:'reader',role:'watcher'},{x:148,y:464,s:91,k:'subin',role:'genius'},{x:340,y:464,s:91,k:'boy',role:'nervous'},{x:530,y:464,s:91,k:'player',role:'player'},{x:720,y:464,s:91,k:'jimin',role:'genius'},{x:906,y:464,s:91,k:'girl',role:'watcher'}];
function desk(c,x,y,s,t,i,finished,role='genius',n=1){let w=s*1.29;E(c,x,y+s*.50,w*.52,6,'#6a5b5440');L(c,x-w*.4,y+3,x-w*.36,y+s*.5,'#756e65',4);L(c,x+w*.4,y+3,x+w*.36,y+s*.5,'#756e65',4);R(c,x-w*.5,y,w,s*.13,'#aa876b');P(c,[[x-w*.5,y],[x-w*.42,y-s*.18],[x+w*.42,y-s*.18],[x+w*.5,y]],'#e1bd91');L(c,x-w*.46,y-1,x+w*.46,y-1,'#f4d6ad',1.6);P(c,[[x-s*.25,y-s*.12],[x+s*.18,y-s*.12],[x+s*.23,y-3],[x-s*.29,y-3]],'#fcf1d8');for(let j=0;j<3;j++)L(c,x-s*.20,y-s*.105+j*3,x+s*.11,y-s*.105+j*3,'#a3a7a0',.6);if(!finished){const u=Math.sin(t*(role==='nervous'?7:3.8)+i*2)*4;L(c,x+s*.07+u,y-s*.13,x+s*.16+u,y-s*.18,'#665e5c',1.8);E(c,x+s*.14+u,y-s*.17,3.2,2.8,'#e9c2a7')}}
function teacher(c,x,y,t,ending,n){if(teacherArt?.length){const pose=ending?0:(n===5||n===7||n===11||n===12||n===15)&&age(n,t)<3.5?2:0;const im=teacherArt[pose]||teacherArt[0];let z=silhouette.get(im);if(!z){z=g.EXAM_YERIN_PASS1.bounds(im);if(z)silhouette.set(im,z)}if(z){const height=110,width=z.w*height/z.h;E(c,x,y+2,20,4,'#5d554d55');c.imageSmoothingEnabled=false;c.drawImage(im,z.l,z.t,z.w,z.h,x-width/2,y-height,width,height);return}}E(c,x,y+1,15,3,'#5d554d55');const d=ending?0:Math.sin(t*1.8)*2;R(c,x-11,y-35,9,35,'#4e535e');R(c,x+3,y-35,9,35,'#4e535e');R(c,x-13,y-2,13,4,'#373c46');R(c,x+3,y-2,13,4,'#373c46');P(c,[[x-18,y-70],[x+18,y-70],[x+16,y-32],[x-16,y-32]],'#72808b');P(c,[[x-6,y-70],[x+6,y-70],[x+2,y-46],[x-2,y-46]],'#f1e9d8');L(c,x-13,y-63,x-24,y-39+d,'#72808b',8);L(c,x+13,y-63,x+21,y-46-d,'#72808b',8);E(c,x-24,y-39+d,4,5,'#d8b299');E(c,x+21,y-46-d,4,5,'#d8b299');E(c,x,y-86,15,18,'#deb99f');E(c,x-1,y-97,16,10,'#3d424b');R(c,x-15,y-96,5,15,'#3d424b');R(c,x+10,y-96,5,12,'#3d424b');L(c,x-10,y-87,x-1,y-87,'#4e4c51',1.8);L(c,x+2,y-87,x+11,y-87,'#4e4c51',1.8);L(c,x-1,y-87,x+2,y-87,'#4e4c51',1.2);L(c,x-3,y-78,x+4,y-78,'#956d60',1)}
let eventAt={},previous=0,previousTime=-1;
function reset(){eventAt={};previous=0;previousTime=-1;}
function advance(n,t){if(n<previous||t<previousTime)reset();for(let q=previous+1;q<=n;q++)eventAt[q]=q===n||previous>0&&n===previous+1?t:t-30;previous=n;previousTime=t;}
const age=(q,t)=>t-(eventAt[q]??t),progress=(q,t,d)=>clamp(age(q,t)/d),smooth=p=>p*p*(3-2*p);
function render(c,n,t,selected,ending=false){advance(n,t);c.clearRect(0,0,W,H);c.save();const hit=Math.max(0,...[11,14,15].map(q=>n>=q?1-age(q,t)*2:0));if(hit>0)c.translate(Math.sin(t*80)*hit*4,Math.cos(t*62)*hit*2);c.drawImage(outside,0,0);c.save();c.beginPath();c.rect(win.x,win.y,win.w,win.h);c.clip();
 if(n<5)for(let i=0;i<4;i++){let x=337+(t*18+i*77)%650,y=80+i*11;L(c,x-4,y-2,x,y,'#536779',1);L(c,x,y,x+4,y-3,'#536779',1)}
 if(n>=9)R(c,341,48,635,236,'rgba(66,72,91,.12)');
 if(n>=4&&age(4,t)<7){let x=300+progress(4,t,7)*760;E(c,x,113,58,13,'#526e8b35')}
 if(n>=5){let drop=smooth(progress(5,t,6));const y=102+drop*126;E(c,679,259,42+drop*39,6+drop*5,'#263b5048');if(drop<.99){P(c,[[657,y],[701,y],[745,270],[608,270]],'rgba(148,242,212,.14)')}ufo(c,679,y,.86,t);if(drop>.90&&age(5,t)<8){for(let i=0;i<12;i++){const a=clamp((age(5,t)-5.4)/2.6),x=679+(rnd(i*7)-.5)*180*a;E(c,x,257-rnd(i)*8,8+a*11,3+a*3,'rgba(207,187,157,'+(.28*(1-a))+')')}}}
 if(n>=6){for(let i=0;i<6;i++){let a=clamp((age(6,t)-i*.35)/7),x=679+(i%2?1:-1)*a*(340+i*13),y=276-i%2*8;if(x<win.x-12||x>win.x+win.w+12)continue;const src=(i%2?art.boy:art.girl)?.idle?.[0];if(src){let z=silhouette.get(src)||g.EXAM_YERIN_PASS1.bounds(src);if(z){silhouette.set(src,z);c.save();c.imageSmoothingEnabled=false;const hh=16;c.drawImage(src,z.l,z.t,z.w,z.h,x-4,y-hh+Math.abs(Math.sin(t*13+i))*2,z.w*hh/z.h,hh);c.restore()}}}}
 if(n>=7&&age(7,t)<8)aircraft(c,280+progress(7,t,8)*800,91,.57,t);
 if(n>=8)for(let i=0;i<4;i++)alien(c,679+(i-1.5)*smooth(progress(8,t,10))*55,271-i%2*5,.65,t+i,age(8,t)<10);
 if(n>=9){P(c,[[431,165],[449,160],[465,170],[462,191],[435,190]],'#4f4144');R(c,444,171,12,12,'#2d3039');fire(c,440,187,t,.8);smoke(c,456,188,t,1.15)}
 if(n>=10){if(age(10,t)<10)aircraft(c,1100-progress(10,t,10)*850,125,.78,t,-1);smoke(c,865,206,t+1,1.2)}
 if(n>=11){P(c,[[847,179],[867,168],[887,184],[879,204],[851,212]],'#48404a');R(c,858,184,17,18,'#302e35');fire(c,857,211,t,1.3);explosion(c,870,202,age(11,t),.8);alien(c,922,249,.85,t)}
 if(n>=12){if(age(12,t)<7)aircraft(c,250+progress(12,t,7)*890,86,1.03,t);smoke(c,588,221,t+2,1.1)}
 if(n>=13){const p=smooth(progress(13,t,9));alien(c,1040-p*260,288,3.2,t,age(13,t)<9);}
 if(n>=14){P(c,[[500,157],[515,152],[533,166],[544,181],[532,219],[502,219]],'#51464a');explosion(c,519,176,age(14,t),1.3);fire(c,511,219,t,1.3);smoke(c,528,216,t+2,1.4)}
 if(n>=15){smoke(c,780,211,t+4,1.4);explosion(c,794,191,age(15,t),.8);const p=smooth(progress(15,t,4)),a=g.ExamTrapKillerArt;const im=a.alien[0];c.save();c.imageSmoothingEnabled=false;c.drawImage(im,0,0,im.width,13,790,235-175*p,170,130);c.restore()}
 c.restore();c.drawImage(room,0,0);
 for(let x=win.x+win.w/4;x<win.x+win.w-1;x+=win.w/4){R(c,x-3,win.y,6,win.h,'#d7d5c4');R(c,x-3,win.y,1,win.h,'#f8f0da')}
 R(c,win.x,win.y+win.h*.63,win.w,4,'#d3d4c5');
 if(n>=11){const pts=[[927,125],[914,105],[904,72],[895,59],[919,110],[950,106],[974,88],[927,125],[939,152],[965,169],[927,125],[911,160],[883,195]];for(let i=1;i<pts.length;i++)L(c,...pts[i-1],...pts[i],'#f0e7daac',1.5);if(n>=14){P(c,[[928,126],[950,106],[974,88],[973,154],[951,163]],'#27394d45');L(c,928,126,951,163,'#e9e3d7',1.5)}}
 // Curtain folds and emergency illumination stay behind the actors.
 for(const x of [333,962]){for(let i=0;i<5;i++)P(c,[[x+i*4,44],[x+i*4+4,44],[x+i*4+7+Math.sin(t*1.4+i)*2,284],[x+i*4+1,284]],i%2?'#c5a994':'#dfc2a2')}
 if(n>=12){for(let i=0;i<22;i++){let a=(t*.17+rnd(i))%1,x=rnd(i*11+13)*W;R(c,x,28+a*210,1.5,1.5,'rgba(215,196,170,'+(.30*(1-a))+')')}}
P(c,[[344,48],[363,48],[344,129]],'#fff6df28');P(c,[[535,48],[549,48],[503,196],[491,196]],'#fff6df18');
 // Analog classroom clock is deliberately ordinary while everything outside escalates.
 E(c,301,32,19,19,'#776e6b');E(c,301,32,16,16,'#f3ebd8');for(let i=0;i<12;i++){let a=i*Math.PI/6;L(c,301+Math.sin(a)*13,32-Math.cos(a)*13,301+Math.sin(a)*15,32-Math.cos(a)*15,'#79736b')}
 L(c,301,32,301+Math.sin(n/15*2)*8,32-Math.cos(n/15*2)*8,'#4e565a',2);L(c,301,32,301+Math.sin(t*.3)*11,32-Math.cos(t*.3)*11,'#536069',1.5);E(c,301,32,2,2,'#77716a');
 teacher(c,174,298,t,ending,n);
 for(let i=0;i<seats.length;i++){const q=seats[i],k=q.k==='player'?selected:q.k;R(c,q.x-q.s*.31,q.y-q.s*.26,q.s*.62,q.s*.39,'#586b70');R(c,q.x-q.s*.27,q.y-q.s*.23,q.s*.54,q.s*.30,'#8b9895');const a=art[k],r=q.role,look=ending||r==='watcher'&&n>=5&&age(n,t)<2.5+i*.18||r==='nervous'&&n>=11&&age(n,t)<1.4,asleep=!ending&&r==='sleeper'&&n>=9,studying=!look&&!asleep&&a.study.length>0,frames=asleep&&a.sleep?.length?a.sleep:look&&a.think?.length?a.think:studying?a.study:a.idle;const frame=frames[Math.floor(t*(studying?4:1.5)+i*1.7)%frames.length];bust(c,frame,q.x,q.y-q.s*.12,q.s,0,studying&&a.seated);desk(c,q.x,q.y,q.s,t,i,ending||asleep||look,r,n);if(asleep)T(c,'z',q.x+18,q.y-47,'#d8d8c6',12);if(r==='nervous'&&n>=10&&!ending&&Math.sin(t*2+i)>.4)R(c,q.x+16,q.y-45,2,4,'#94d8e9');if(q.k==='player'){R(c,q.x-22,q.y+13,44,13,'#394954');T(c,selected==='girl'?'예린':'지훈',q.x-13,q.y+23,'#fff0d4',10)}}
 if(n>=11){R(c,0,0,W,H,'#23304935');R(c,957,17,19,5,'#e4b678');if(n>=14)R(c,0,0,W,H,'rgba(232,151,89,'+(0.07+Math.max(0,Math.sin(t*1.4))*.05)+')')}
 c.restore();
}
g.ExamTrapKillerScene=Object.freeze({prepare,render,reset});
})(window);
