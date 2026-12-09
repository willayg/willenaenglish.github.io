// Apartment complex · first playable outdoor route. All coordinates are world-space.
window.EXAM_DANJI=(()=>{
 const points=[[120,0],[420,0],[720,0],[1000,0],[1250,-58],[1510,-128],[1840,-118],[2110,-205],[2490,0],[2790,0],[3100,-48],[3420,0],[3710,0],[4010,0],[4320,0],[4650,0]];
 const titles=['VAULT THE PLANTERS','DODGE THE BICYCLES','GREET THE GRANDMAS','JUMP ONTO THE SWING','SWING & LAUNCH','MONKEY BAR TRAVERSE','CLIMB THE PLAY TOWER','LONG SLIDE DESCENT','DODGE THE EXERCISE WHEELS','BOUNCE ACROSS THE STEPPERS','BALANCE BEAM DISMOUNT','KINDERGARTEN ARRIVAL','WEAVE THROUGH THE KIDS','FLIP OVER THE RUNAWAY BALL','RACE OUT OF THE DANJI'];
 const kinds=['planter','bikes','grandmas','swingMount','swingLaunch','monkey','tower','slideDown','exercise','steppers','beam','kindergarten','weave','ball','exit'];
 const durations=[1550,2250,2750,1900,2700,3300,2550,3100,2050,2200,1900,2200,3500,2200,1800];
 const questions=[
 ['Yerin ___ early every morning.','gets up','get up','getting up'],
 ['The children ___ their bikes outside.','ride','rides','riding'],
 ['Grandma ___ on the bench every day.','sits','sit','sitting'],
 ['I ___ in this apartment complex.','live','lives','living'],
 ['My brother ___ to school by bus.','goes','go','going'],
 ['She ___ her schoolbag every day.','carries','carry','carrys'],
 ['The playground ___ at seven.','opens','open','opening'],
 ['We ___ on the slide after school.','play','plays','playing'],
 ['Mr. Kim ___ exercise every morning.','does','do','doing'],
 ['He ___ not like cold weather.','does','do','is'],
 ['They ___ not play here at night.','do','does','are'],
 ['___ your sister go to kindergarten?','Does','Do','Is'],
 ['___ the kids like Yerin?','Do','Does','Are'],
 ['She does not ___ her bike to school.','ride','rides','riding'],
 ['Where ___ you live?','do','does','are']
 ];
 const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t);
 const SWING={pivotY:-190,radius:132,travel:110};
 const swingY=x=>SWING.pivotY+Math.sqrt(Math.max(0,SWING.radius**2-(x-1250)**2));
 // Smooth slide profile shared by artwork and player motion. Cubic Hermite
 // segments maintain a continuous tangent at the former angular joints.
 const slideKnots=[[2160,-205],[2220,-190],[2290,-145],[2375,-75],[2455,0]];
 const slideSlopes=[0,.44,.75,.89,0];
 function slideTrack(x){
  x=Math.max(2160,Math.min(2455,x));
  let j=0;while(j<slideKnots.length-2&&x>slideKnots[j+1][0])j++;
  const [a,y]=slideKnots[j],[b,z]=slideKnots[j+1],d=b-a,u=(x-a)/d,m=slideSlopes[j],n=slideSlopes[j+1];
  const u2=u*u,u3=u2*u;
  return {y:(2*u3-3*u2+1)*y+(u3-2*u2+u)*d*m+(-2*u3+3*u2)*z+(u3-u2)*d*n,
   slope:((6*u2-6*u)*y+(3*u2-4*u+1)*d*m+(-6*u2+6*u)*z+(3*u2-2*u)*d*n)/d};
 }
 const at=n=>{const [x,y]=points[Math.max(0,Math.min(15,n))];return {x,y,f:0}};
 // Time segments: fixed action + linear/smoothed movement + optional arc.
 // Each segment starts at the previous segment's end, and the checkpoint state is persistent.
 const paths=[
 [[0,120,0,'run'],[.18,175,0,'flyingFlip',100],[.78,365,0,'run'],[1,420,0]],
 [[0,420,0,'run'],[.18,475,0,'slide'],[.43,550,0,'backflip',94],[.80,665,0,'run'],[1,720,0]],
 [[0,720,0,'run'],[.20,785,0,'bow'],[.62,785,0,'run'],[1,1000,0]],
 [[0,1000,0,'run'],[.20,1065,0,'jump',75],[.90,1250,-58,'crouch'],[1,1250,-58]],
 [[0,1250,-58,'rideSwing'],[.32,1360,swingY(1360),'flyingFlip',116],[.87,1510,-128,'idle'],[1,1510,-128]],
 [[0,1510,-128,'jump',55],[.16,1565,-118,'monkeyHang'],[.90,1840,-118,'monkeyHang'],[1,1840,-118]],
 [[0,1840,-118,'monkeyHang'],[.05,1840,-118,'monkeyRelease',12],[.19,1900,-118,'jump',38],[.43,1965,-158,'jump',31],[.68,2030,-185,'jump',28],[.90,2110,-205,'idle'],[1,2110,-205]],
 [[0,2110,-205,'run'],[.14,2160,-205,'slideBarrel'],[.90,2455,0,'slideBarrel'],[.94,2469,0,'run'],[1,2490,0]],
 [[0,2490,0,'run'],[.14,2535,0,'vault',98],[.61,2700,0,'run'],[1,2790,0]],
 [[0,2790,0,'jump',60],[.28,2870,-24,'jump',48],[.57,2970,-36,'jump',48],[.88,3100,-48,'idle'],[1,3100,-48]],
 [[0,3100,-48,'rail'],[.58,3300,-48,'somersault',65],[.93,3420,0,'idle'],[1,3420,0]],
 [[0,3420,0,'run'],[.30,3520,0,'jump',85],[.74,3650,0,'run'],[1,3710,0]],
 [[0,3710,0,'run'],[.18,3760,0,'run'],[.40,3830,-18,'run'],[.62,3895,15,'run'],[.80,3950,-12,'run'],[1,4010,0]],
 [[0,4010,0,'run'],[.16,4055,0,'backflip',118],[.82,4275,0,'run'],[1,4320,0]],
 [[0,4320,0,'run'],[.12,4370,0,'flyingFlip',90],[.77,4570,0,'run'],[1,4650,0]]
 ];
 function pose(n,t,wrong=false){
 const a=at(n),p={...a,dir:1,act:n===4?'rideSwing':n===6?'monkeyHang':'idle',phase:0,bag:true,scene:n,groundY:a.y,sceneT:t,wrong};
 if(t==null||n===15)return p;
 if(wrong){p.act='hit';p.x=a.x-7*Math.sin(Math.PI*t);p.y=a.y-6*Math.sin(Math.PI*t);return p}
 const path=paths[n];let j=0;while(j<path.length-2&&t>=path[j+1][0])j++;
 const [lo,x,y,act,h=0]=path[j],[hi,X,Y]=path[j+1],q=clamp((t-lo)/(hi-lo));
 const u=act==='rideSwing'?ease(q):q;p.x=mix(x,X,u);p.groundY=mix(y,Y,u);p.y=p.groundY-h*Math.sin(Math.PI*q);if(act==='rideSwing'){p.y=swingY(p.x);p.groundY=p.y}p.act=act;p.phase=q;p.stride=p.x-a.x;
 if(n===7&&t>=.14&&t<.94){
  const u=clamp((t-.14)/.76);
  // Accelerate slightly downhill; ease out naturally as the chute flattens.
  const v=u+.12*u*(1-u)*(2*u-1);
  p.x=t<.90?mix(2160,2455,v):mix(2455,2469,(t-.90)/.04);
  const track=slideTrack(p.x);p.y=p.groundY=track.y;p.slideSlope=track.slope;
  p.act='slideBarrel';p.phase=clamp((t-.14)/.80);p.stride=p.x-a.x;
 }
 if(n===2&&t>=.20&&t<.62)p.speech={x:p.x,y:p.y,speaker:'yerin',joke:['안녕하세요!']};
 if(n===12){p.y=p.groundY=9-9*Math.cos(t*4*Math.PI);p.depth=p.y;p.scale=1+p.y*.0015}
 if(t===1){const b=at(n+1);p.x=b.x;p.y=b.y;p.groundY=b.y}
 return p
 }
 function actors(p,clock){
 const n=p.scene,t=p.sceneT??0,on=p.sceneT!=null&&!p.wrong;
 const result=[];
 const add=(key,x,y,act,dir,joke,focus=false,depth=0)=>result.push({key,x,y,act,dir,joke,focus,depth,phase:act==='run'?undefined:on?t:undefined});
 const sayings=[['요즘 애들은 참 빠르네!'],['어머, 아침부터 운동하네!'],['우리 때는 걸어 다녔는데…'],['예쁘게 인사도 잘하네!']];
 add('grandmaA',850,-16,'talk',-1,n===2&&on&&t>.36?['그래, 학교 잘 다녀와!']:Math.floor(clock/3)%2===0?sayings[Math.floor(clock/6)%4]:null,n===2);
 add('grandmaB',950,-29,'talk',-1,Math.floor(clock/3)%2===1&&!(n===2&&on&&t>.36)?['아이고, 조심해라!']:null);
 // Riders stay in a separate paved lane. The first rider crosses during checkpoint 2.
 // One-way journeys across the entire complex. Wrap only well outside the map, with a quiet gap.
 const journey=(speed,offset,dir)=>{const distance=((clock*speed+offset)%6400+6400)%6400;return dir>0?-700+distance:5500-distance};
 const bikeX=journey(105,4760,-1),elderX=journey(74,3400,1);
 add('cyclist',bikeX,11,'ride',-1,Math.abs(bikeX-p.x)<140&&p.y>-40?['지나갈게요!']:null,false);
 add('elderCyclist',elderX,16,'ride',1,Math.abs(elderX-p.x)<140&&p.y>-40?['학생, 조심해!']:null,false);
 // Six individually dressed children with distinct trajectories and lane changes.
 for(let i=0;i<6;i++){
 const base=3600+i*105,active=n>=11&&n<=13,local=active&&on?t:0;
 let x=base+Math.sin(clock*.9+i*1.7)*20;
 let y=[3,14,5,15,2,11][i];
 if(n===12&&on){x=base+Math.sin(local*Math.PI+i*.7)*65;y+=Math.sin(local*Math.PI*2+i*1.2)*20;const near=clamp(1-Math.abs(x-p.x)/100);y=mix(y,i%2?19:1,ease(near));}y=Math.max(1,Math.min(19,y));
 const lines=[['언니가 예뻐!'],['언니! 같이 놀아요!'],['와! 진짜 빠르다!'],['언니 멋있어!'],['나도 할래!'],['안녕!']];
 add('kid'+(i%3),x,y,i%2?'wave':'run',i%2?-1:1,active&&(i===0&&(n===11||n===12&&local<.25)||i>0&&Math.floor(clock/2)%6===i)?lines[i]:null,n===12&&i===2,y);
 }
 return result;
 }
 // New compact pixel-art NPCs, distinct body proportions, clothing and poses.
 function buildNPCs(){
 const result={};const specs=[
 ['grandmaA','#95748e','#be9fac','#6a4f71','#53515c','#c8c1b7',1],
 ['grandmaB','#788a70','#a9b99a','#50674d','#63535a','#a19aa0',1],
 ['kid0','#c88e55','#f3c486','#ad633f','#526d91','#44303a',0],
 ['kid1','#ac7193','#e6aac4','#835570','#637b91','#493941',0],
 ['kid2','#659b95','#9ac6b7','#467875','#6c677a','#372c35',0],
 ['exerciser','#63819a','#a2bbc7','#485d74','#535866','#44383e',2],
 ['cyclist','#b87d63','#e0a88a','#85574f','#505e73','#423641',3]
 ];
 for(const [key,coat,hi,shade,pants,hair,type] of specs){result[key]=Array.from({length:8},(_,i)=>{
 const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.scale(2,2);
 const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const poly=(a,k)=>{c.fillStyle=k;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const line=(a,b,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
 const ink='#37313e',skin='#d5a184',skhi='#f0c5a5',sksh='#a96e62',kid=type===0;
 const adult=type>1,phase=i*Math.PI/4,run=kid?Math.sin(phase):0;
 let head=kid?16:11,shoulder=kid?24:20,hip=kid?35:33,cx=24;
 if(type===3){head=9;shoulder=18;hip=29}
 if(type===3){for(const x of [9,39]){c.fillStyle='#343841';c.beginPath();c.arc(x,38,8,0,7);c.fill();c.fillStyle='#a4a7a5';c.beginPath();c.arc(x,38,5.8,0,7);c.fill();line([x,38],[x+Math.cos(phase)*5,38+Math.sin(phase)*5],1,'#666d72')}line([9,38],[20,28],2,'#567f8c');line([20,28],[31,38],2,'#567f8c');line([31,38],[9,38],2,'#567f8c');line([31,38],[35,20],2,'#567f8c');line([35,20],[39,38],2,'#567f8c');line([15,27],[24,27],3,ink)}
 const foot1=[cx-5+run*6,45],foot2=[cx+5-run*6,45];
 if(type===3){foot1[0]=29+Math.cos(phase)*6;foot1[1]=36+Math.sin(phase)*5;foot2[0]=29-Math.cos(phase)*6;foot2[1]=36-Math.sin(phase)*5}
 function limb(a,b,w,col){line(a,b,w+2,ink);line(a,b,w,col)}
 limb([cx-4,hip-1],foot1,4,pants);limb([cx+4,hip-1],foot2,4,pants);line([foot1[0]-2,foot1[1]],[foot1[0]+3,foot1[1]],3,ink);line([foot2[0]-2,foot2[1]],[foot2[0]+3,foot2[1]],3,ink);
 if(kid){poly([[14,24],[20,21],[22,34],[12,35],[10,28]],ink);poly([[15,25],[20,23],[20,33],[13,33],[12,28]],'#a97965');r(14,25,4,2,'#d8b68e')}
 poly([[18,shoulder-2],[28,shoulder-2],[34,shoulder+5],[31,hip],[16,hip],[14,shoulder+5]],ink);
 poly([[19,shoulder-1],[27,shoulder-1],[32,shoulder+5],[30,hip-1],[17,hip-1],[16,shoulder+5]],coat);
 r(18,shoulder+3,2,hip-shoulder-5,hi);r(28,shoulder+5,2,hip-shoulder-6,shade);r(23,shoulder+1,1,hip-shoulder-1,shade);
 if(type===1){for(let yy=shoulder+4;yy<hip-2;yy+=3)for(let xx=19;xx<30;xx+=4)r(xx,yy,1,1,hi);r(21,shoulder-2,6,3,'#ded0b7')}
 const wave=kid||type===1,hy=wave?shoulder+2-Math.abs(Math.sin(phase))*8:shoulder+7;
 limb([18,shoulder+4],[12,shoulder+9-run*3],3,shade);limb([30,shoulder+3],[35,hy],3,coat);r(34,hy-1,3,3,skin);r(35,hy-1,1,1,skhi);
 if(type===3){limb([29,shoulder+2],[35,20],4,coat);r(35,19,3,3,skin)}
 r(21,shoulder-6,6,5,sksh);
 poly([[17,head-8],[26,head-10],[32,head-5],[33,head+4],[29,head+8],[21,head+8],[16,head+3]],ink);
 poly([[18,head-7],[26,head-9],[31,head-4],[32,head+3],[28,head+7],[21,head+7],[17,head+2]],skin);
 r(25,head-3,5,5,skhi);r(19,head+2,3,4,sksh);r(29,head+2,3,2,skhi);
 poly([[16,head-2],[16,head-7],[20,head-10],[27,head-10],[32,head-6],[31,head-3],[25,head-4],[21,head-1],[19,head+3],[17,head+2]],hair);
 r(20,head-8,7,1,type===1?'#e1d9d2':'#735b58');
 if(type===1){r(14,head-6,4,7,hair);r(15,head-8,4,4,hair);r(25,head+2,5,1,'#8b6465');r(25,head+4,2,1,sksh)}
 if(kid&&key==='kid1'){r(15,head-4,4,10,hair);r(14,head-5,2,3,'#db9e6f')}
 if(kid&&key==='kid2'){r(16,head-10,16,4,'#527d85');r(28,head-6,8,2,'#a2c3b6')}
 r(28,head,2,1,ink);r(30,head+4,i%3===0?3:2,i%3===0?2:1,'#854f59');if(kid)r(27,head+3,2,1,'#d98f83');
 return cv})}
 return result
 }
 function draw(c,api,p){
 const {R,L,P,T,grad,rand,camX,camY,VW,VH,clock}=api;
 const rect=(x,y,w,h,col,edge='#60616b')=>{R(c,x,y,w,h,edge);R(c,x+1,y+1,w-2,h-2,col)};
 const E=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const vis=(x,w)=>x+w>camX-180&&x<camX+VW+180;
 // Parallax residential skyline; foreground towers are separated by gardens and courtyards.
 R(c,0,0,VW,VH,grad(c,0,0,0,VH,[[0,'#88aac3'],[.56,'#d7c9c1'],[1,'#f8d5aa']]));
 c.save();c.translate(-camX*.26,-camY*.40);
 for(let x=-700;x<5600;x+=330){const h=260+rand(x)*230;R(c,x,-h-50,255,h,'#a8b3b7');R(c,x+255,-h-50,17,h,'#939da9');for(let y=-h-35;y<-75;y+=27)for(let j=0;j<6;j++)R(c,x+12+j*40,y,25,15,'#8799a8')}
 c.restore();
 c.save();c.translate(-camX,-camY);
 const tree=(x,y,seed)=>{
 E(x+9,y+3,37,7,'#5e706b55');P(c,[[x-7,y],[x+8,y],[x+3,y-103],[x-3,y-121]],'#716454');L(c,x,y-59,x-25,y-113,'#806d58',5);L(c,x+2,y-76,x+26,y-122,'#806d58',4);L(c,x-3,y-5,x-2,y-92,'#c2a179',2);
 const leaf=['#4e6d58','#638365','#76936c','#91a67b','#a9b787'];for(let i=0;i<105;i++){const a=rand(seed+i*7)*Math.PI*2,r=Math.sqrt(rand(seed+i*7+1));const xx=x+Math.cos(a)*r*51,yy=y-123+Math.sin(a)*r*43;const q=5+rand(seed+i*7+2)*11;P(c,[[xx-q,yy],[xx-q*.65,yy-q*.7],[xx+q*.15,yy-q],[xx+q,yy-q*.3],[xx+q*.8,yy+q*.65],[xx,yy+q*.9]],leaf[Math.min(4,Math.floor(rand(seed+i*7+3)*4)+(yy<y-126?1:0))]);}
 };
 const flowerbed=(x,y,w)=>{rect(x,y-24,w,24,'#b7a48e');R(c,x+4,y-28,w-8,8,'#665f51');for(let i=0;i<w/12;i++){const xx=x+9+i*12;L(c,xx,y-25,xx,y-40, '#617e55',2);E(xx,y-39,5,4,i%2?'#e6b17f':'#d99ca4')}};
 const bench=(x,y)=>{rect(x,y-36,96,7,'#bd9773');rect(x,y-60,96,16,'#a98569');R(c,x+8,y-29,5,29,'#5c6066');R(c,x+81,y-29,5,29,'#5c6066');L(c,x+5,y-59,x+5,y-35,'#66676a',4);L(c,x+91,y-59,x+91,y-35,'#66676a',4)};
 const tower=(x,w,num,col)=>{const h=760+rand(x)*200,top=-h;R(c,x,top,w,h,col);R(c,x+w-30,top,30,h,'#a9a4a2');R(c,x+3,top,w-6,8,'#d0c4b4');R(c,x+w*.34,top,w*.33,h,'#b7b1ae');for(let y=top+26;y<-120;y+=56){for(let j=0;j<4;j++){const xx=x+22+j*(w-45)/4;rect(xx,y,43,30,'#7d929e','#7c7c82');R(c,xx+4,y+3,15,23,'#bbc9c9');R(c,xx+22,y+3,17,23,'#8ea4ad');R(c,xx-3,y+30,49,4,'#b8b5af');R(c,xx-2,y+34,48,3,'#8d8e8a');L(c,xx+21,y+2,xx+21,y+28,'#586b79',1);R(c,xx+4,y+23,14,5,rand(xx+y)>.55?'#e3c9a4':'#a8b9bc');R(c,xx+7,y+4,3,18,'#e0d8cc55');if(rand(xx+y+17)>.68){R(c,xx+26,y+17,9,8,'#bbb6a7');R(c,xx+28,y+19,5,4,'#8b9291')}}R(c,x+7,y+43,w-38,2,'#c9c0b7')}T(c,String(num),x+w*.46,-176,'#e9e4d9',31);rect(x+w*.38,-114,w*.28,114,'#89959c');rect(x+w*.40,-99,w*.24,99,'#647a85');R(c,x+w*.52,-97,3,94,'#b1b8b8')};
 for(const [x,w,num,col] of [[0,350,101,'#d7c9bd'],[520,360,102,'#c8c3ba'],[2760,400,103,'#d6ccc1'],[4380,380,105,'#cfc7ba']])if(vis(x,w))tower(x,w,num,col);
 // Distant landscaping adds a separate depth layer behind the play area.
 for(let x=35;x<4850;x+=95){if(!vis(x,110))continue;const h=15+rand(x+3)*18;R(c,x,-39-h,99,h+9,'#788e75');for(let j=0;j<19;j++){const u=x+rand(x+j*9)*99,v=-39-rand(x+j*9+1)*h;R(c,u,v,4+rand(x+j*9+2)*9,3,['#66816c','#8ea38a','#a6b195'][j%3])}}
 // Layered paving and park surfaces.
 for(let x=Math.max(-80,Math.floor(camX/80)*80-80);x<Math.min(4900,camX+VW+120);x+=80){R(c,x,-35,80,55,'#b9b8aa');for(let j=0;j<4;j++){R(c,x,-34+j*15,80,1,'#8c938e');R(c,x+(j%2)*26,-34+j*15,1,15,'#a0a499')}R(c,x,20,80,5,'#dfd2b7');R(c,x,25,80,52,'#777a82');R(c,x,76,80,20,'#8b8585');for(let i=0;i<20;i++)R(c,x+rand(x+i)*80,28+rand(x+i+9)*44,2,1,'#93929a55')}
 R(c,975,-28,1535,49,'#be9e88');R(c,975,-28,1535,3,'#d8bd98');R(c,980,0,1530,5,'#d7b398');for(let x=985;x<2510;x+=60){R(c,x,-28,1,48,'#a98c7c');R(c,x,-8,60,1,'#b29a87')}
 R(c,2510,-28,910,49,'#86a29a');R(c,2510,-28,910,3,'#aabfb0');for(let x=2520;x<3420;x+=60)R(c,x,-28,1,48,'#6e8e86');
 // Small seams, chips and sunlit aggregate across the courtyard paving and rubber mats.
 for(let x=Math.max(0,Math.floor(camX/20)*20);x<Math.min(4900,camX+VW+60);x+=20){for(let i=0;i<6;i++){let xx=x+rand(x+i*7)*20,yy=-27+rand(x+i*7+1)*45;R(c,xx,yy,1+rand(x+i*7+2)*3,1,i%2?'#524d4528':'#f6e4c440')}if(x%60===0)R(c,x,31,23,1,'#b7bbc026')}
 for(const x of [80,390,690,980,2545,2820,3375,4260,4560])if(vis(x-60,120))tree(x,-24,x);
 for(const x of [205,390,700,940,2530,3350,4360])if(vis(x,100))flowerbed(x,-4,x===205?112:72);
 // Benches are included in the illustrated seated grandma frames.
 R(c,800,-116,144,18,'#6e7c78');T(c,'쉼터',849,-104,'#f1e2c7',11);
 // Bike shelter, two parked bicycles and a planter obstacle.
 const bike=(x,y,col)=>{for(const q of [0,51]){E(x+q,y-15,15,15,'#424650');E(x+q,y-15,11,11,'#c0c0b6');E(x+q,y-15,9,9,'#777f8333')}L(c,x,y-15,x+22,y-40,col,4);L(c,x+22,y-40,x+38,y-15,col,4);L(c,x+38,y-15,x,y-15,col,4);L(c,x+38,y-15,x+45,y-45,'#71777c',3);L(c,x+45,y-45,x+51,y-15,'#71777c',3);L(c,x+14,y-42,x+29,y-42,'#484650',4);L(c,x+42,y-45,x+54,y-45,'#484650',3)};
 if(vis(440,240)){for(const x of [450,665])R(c,x,-120,5,120,'#707f81');P(c,[[435,-116],[461,-143],[654,-143],[688,-116]],'#8ba6aa');R(c,435,-116,253,5,'#526e77');bike(460,-20,'#957b9e');bike(520,-20,'#ad8669');bike(585,-20,'#608b84')}
 // Tall connected playground, not a series of disconnected obstacles.
 const post=(x,y,h,col='#b58758')=>{R(c,x-5,y-h,10,h,'#625e60');R(c,x-3,y-h,6,h,col);R(c,x-3,y-h,2,h,'#e5c29a')};
 const beam=(x,y,X,Y,col='#759da4',w=8)=>{L(c,x,y,X,Y,'#555f6b',w+3);L(c,x,y,X,Y,col,w);L(c,x,y-2,X,Y-2,'#c4d5d1',2)};
 const platform=(x,y,w,col='#c5a478')=>{rect(x,y,w,12,col);R(c,x+3,y+1,w-6,2,'#edcfa1')};
 // A-frame swings. The active seat travels with Yerin until she releases.
 if(vis(1090,370)){for(const [a,b] of [[1095,1130],[1410,1445]]){beam(a,0,b,-196,'#9f9e75',7);beam(a+52,0,b,-196,'#9f9e75',7)}beam(1125,-196,1445,-196,'#c6a060',10);for(const x of [1130,1444]){R(c,x-7,-202,14,13,'#a7715b');R(c,x-5,-200,10,3,'#ead2a2')}
 const t=p.sceneT??0,n=p.scene;
 const swing=(pivot,x,y)=>{const py=SWING.pivotY;L(c,pivot-17,py,x-21,y,'#68747d',3);L(c,pivot+17,py,x+21,y,'#68747d',3);for(let u=.04;u<1;u+=.08){const yy=mix(py,y,u);R(c,mix(pivot-17,x-21,u)-1,yy,3,2,'#c9cdca');R(c,mix(pivot+17,x+21,u)-1,yy,3,2,'#c9cdca')}rect(x-25,y,50,8,'#c39b63')};
 const active=n===3||n===4;let x=1250,y=-58;if(n===4&&!p.wrong&&p.sceneT!=null){if(t<.32){x=p.x;y=p.y}else{const a=(t-.32)/.68;x=1250+SWING.travel*Math.cos(a*Math.PI*1.5)*Math.exp(-a*1.3);y=swingY(x)}}
 swing(1250,x,y);const u=Math.sin(clock*1.9)*18;swing(1380,1380+u,SWING.pivotY+Math.sqrt(146**2-u**2));
 }
 // Monkey bars: 340px hand-over-hand section, linked to the high tower.
 if(vis(1490,690)){for(const x of [1490,1850]){post(x,0,222,'#7299a2');post(x+18,-14,222,'#8caeb2')}beam(1490,-222,1850,-222);beam(1508,-236,1868,-236);for(let x=1502;x<=1850;x+=18)beam(x,-222,x+18,-236,'#c0aa74',4);
 // Colourful lower tunnel and climbing net beneath the elevated route; behind Yerin's traversal.
 for(let x=1595;x<=1755;x+=20){const col=['#a77a63','#91a9ae','#d5b175','#839c79'][Math.floor((x-1595)/20)%4];E(x,-42,18,40,'#657d7f');E(x,-42,15,36,col);R(c,x-12,-40,24,4,'#dbc69d');}E(1755,-42,13,33,'#51666c');E(1755,-42,9,28,'#697f83');
 for(let x=1785;x<1845;x+=10){L(c,x,-111,x,-6,'#af9872',2)}for(let y=-110;y<0;y+=14)L(c,1785,y,1845,y,'#c7ae86',2);platform(1470,-128,82,'#c79963');
 // Decorative climbing net and striped side panels sit behind the actual traversal.
 for(let i=0;i<8;i++){L(c,1492+i*7,-125,1492+i*7,-10,'#9a7957',2)}for(let y=-125;y<-8;y+=15)L(c,1490,y,1543,y,'#d4b17e',2);for(let y=-24;y>-128;y-=23)beam(1467,y,1517,y,'#be9a66',4);
 for(const [x,y,w] of [[1890,-118,62],[1940,-158,70],[2000,-185,65],[2070,-205,110]]){post(x+6,0,-y);post(x+w-6,0,-y);platform(x,y,w)}
 for(const x of [2080,2170])post(x,0,285,'#bd9161');P(c,[[2057,-284],[2124,-329],[2194,-284]],'#a86569');P(c,[[2124,-329],[2194,-284],[2183,-276],[2124,-312]],'#865965');R(c,2080,-271,90,5,'#dfc9a3');for(let x=2090;x<2170;x+=15)R(c,x,-269,4,64,'#d4b88a');platform(2070,-205,110,'#c7a06e');for(let x=2084;x<2168;x+=21){rect(x,-246,18,40,['#a9646d','#789da6','#d8ac61','#809b81'][Math.floor((x-2084)/21)]);R(c,x+3,-242,12,4,'#eed7a9')}for(let x=1900;x<2070;x+=17){const y=-118-(x-1900)*.51;L(c,x,y-31,x,y,'#b18b61',3)}L(c,1900,-149,2070,-236,'#8a7662',3);}
 // Long curved open slide follows the player's exact descent polyline.
 if(vis(2160,350)){
  for(const [x,y] of slideKnots.slice(1,-1))post(x,0,-y,'#7298a1');
  const pts=Array.from({length:61},(_,i)=>{const x=2160+295*i/60;return [x,slideTrack(x).y]});
  const chute=(offset,width,color)=>{c.save();c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y+offset):c.moveTo(x,y+offset));c.stroke();c.restore()};
  chute(-5,19,'#555f6b');chute(-5,15,'#85a9b6');chute(-12,3,'#d8e6e2');chute(3,3,'#5e8195');
 }
 // Korean outdoor exercise machines: rotating wheels, stepper plates and a balance beam.
 if(vis(2500,920)){T(c,'주민 운동시설',2580,-145,'#536c70',14);for(const x of [2580,2645]){post(x,0,112,'#78969e');E(x,-105,31,31,'#5c7f89');E(x,-105,25,25,'#a5bfb9');E(x,-105,20,20,'#87a9a7');for(let i=0;i<4;i++){let a=clock*1.4+i*Math.PI/2;L(c,x,-105,x+Math.cos(a)*26,-105+Math.sin(a)*26,'#d8d0ac',3)}E(x,-105,5,5,'#657e82')}
 for(const [x,y] of [[2870,-24],[2970,-36],[3100,-48]]){post(x,0,-y,'#829fa1');platform(x-28,y,56,'#d0b181')}
 post(3140,0,48,'#77999a');post(3280,0,48,'#77999a');platform(3080,-48,242,'#b8a678');for(let x=3100;x<3310;x+=20)R(c,x,-47,2,8,'#dfc9a3')}
 // Kindergarten at the end of the central courtyard. Playful colors but architectural detail.
 if(vis(3430,900)){const x=3480;rect(x,-252,720,222,'#e2c6a9','#8c827f');R(c,x,-252,720,8,'#b58c7e');P(c,[[x-10,-252],[x+80,-295],[x+650,-295],[x+730,-252]],'#ab7775');for(let i=0;i<5;i++){const xx=x+35+i*134;rect(xx,-180,96,78,'#7397ac','#9b8276');R(c,xx+5,-175,38,68,'#b9cfce');R(c,xx+51,-175,40,68,'#8fadb9');R(c,xx-4,-100,104,5,'#bda89b')}rect(3720,-124,88,94,'#91a7a5');R(c,3764,-123,3,93,'#d7d1b9');R(c,x,-34,720,5,'#aaa69b');R(c,x,-29,720,3,'#d7cfbb');rect(3690,-219,250,30,'#f0e1b8','#aa8f75');T(c,'햇살 어린이집',3720,-198,'#7e665d',20);
 for(let x=3450;x<4220;x+=70){if(x>=3700&&x<=3800)continue;R(c,x,-65,4,36,'#799296');R(c,x,-65,66,3,'#799296');for(let j=8;j<65;j+=13)R(c,x+j,-64,2,35,'#a2b3aa')}
 }
 if(vis(3980,410)){const n=p.scene,t=p.sceneT??0,x=n===13&&p.sceneT!=null&&!p.wrong?mix(4070,4340,t):4080+Math.sin(clock)*25,y=n===13&&p.sceneT!=null?-10-Math.abs(Math.sin(t*7))*36:-10;E(x,y,11,11,'#b86e5d');P(c,[[x-4,y-8],[x+6,y-5],[x+5,y+3],[x-4,y+5]],'#f4d9a5')}
 // Exit arch and path beyond the apartment complex, no school arrival implied.
 if(vis(4410,440)){for(const x of [4470,4640]){post(x,0,170,'#aaa69b');R(c,x-8,-171,16,7,'#c0b9a9')}beam(4470,-162,4640,-162,'#a7a69f',11);rect(4488,-161,135,24,'#687d7e');T(c,'단지 출구',4520,-145,'#f5e9d5',13)}
 c.restore();
 }
 function foreground(c,{R,L,P,rand,camX,camY,VW}){
 c.save();c.translate(-camX,-camY);
 // A near-side planted strip fills the previously empty lower edge without obscuring the route.
 R(c,0,77,4900,120,'#b0a18b');R(c,0,77,4900,3,'#ded0ad');R(c,0,92,4900,7,'#7d8d70');
 for(let x=Math.max(0,Math.floor(camX/95)*95);x<Math.min(4900,camX+VW+100);x+=95){
 R(c,x+4,102,78,28,'#8a9680');R(c,x+4,102,78,3,'#c4c3a2');
 for(let j=0;j<45;j++){const xx=x+7+rand(x+j*8)*73,yy=101+rand(x+j*8+1)*23;R(c,xx,yy,4+rand(x+j*8+2)*8,3,['#536e58','#70866a','#91a07b','#a4b18a'][j%4]);if(j%11===0)R(c,xx,yy-4,4,3,j%2?'#d8a6a2':'#e4c78d')}
 if(Math.floor(x/95)%5===2){R(c,x+47,50,5,53,'#676f6e');R(c,x+44,47,11,5,'#c2b6a0');R(c,x+47,42,5,6,'#e8d4a8')}
 }
 c.restore()
 }
 return {points,titles,kinds,durations,questions,at,pose,actors,draw,foreground,slideTrack};
})();