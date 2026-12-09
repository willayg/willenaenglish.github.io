// Market Mayhem: continuous side-scrolling Korean market, world-space prop geometry.
window.EXAM_MARKET={
 stops:[100,400,700,1000,1300,1600,1900,2200,2500,2800,3100,3400,3700,4000,4300,4650],
 titles:['VAULT THE ENTRANCE CRATES','CLIMB THE FRUIT STACK','LEAP OVER ROLLING TANGERINES','RIDE THE STRAY KICKBOARD','VAULT THE FISH COOLER','DODGE THE FLOPPING FISH','CROSS THE WET FLOOR','DUCK UNDER THE BANCHAN TRAY','HOP ACROSS DELIVERY TUBS','DODGE THE DELIVERY MOPED','SLIDE UNDER THE LOADING RACK','CLIMB ONTO THE AWNING FRAME','RUN THE STALL ROOFS','LEAP OVER THE PARCEL MOPED','DASH OUT OF THE MARKET'],
 kinds:['vault','climb','fruit','kickboard','cooler','fish','puddle','tray','tubs','moped','rack','roofUp','roofRun','moped2','exit'],
 surface:[0,0,0,0,0,0,0,0,0,0,0,0,-122,-122,-72*200/550,-72],
 questions:[['___ the crates!','Jump over','Jumps over','Jumping over'],['___ on the boxes.','Climb','Climbs','Climbing'],['___ touch the fruit!','Don’t','Doesn’t','Not'],['___ your balance.','Keep','Keeps','Keeping'],['___ over the cooler.','Leap','Leaps','Leaping'],['___ out for the fish!','Watch','Watches','Watching'],['___ run on the wet floor.','Don’t','Doesn’t','Not'],['___ your head!','Duck','Ducks','Ducking'],['___ carefully.','Step','Steps','Stepping'],['___ the motorcycle!','Avoid','Avoids','Avoiding'],['___ stand up yet.','Don’t','Doesn’t','Not'],['___ the rail.','Grab','Grabs','Grabbing'],['___ moving!','Keep','Keeps','Keeping'],['___ in front of the rider.','Don’t jump','Doesn’t jump','Not jump'],['___ to school!','Run','Runs','Running']],
 // V3: independent illustrated raster pieces placed in a world-coordinate layout.
 // Gameplay geometry is unchanged; no full building or street image is rendered.
 ground(x){return x<=4100?0:x<=4650?-(x-4100)*72/550:-72},
 tiles:{},
 async load(){
 const entries=Object.entries(window.EXAM_MARKET_TILES);
 await Promise.all(entries.map(([key,a])=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{this.tiles[key]=im;ok()};im.onerror=()=>no(Error('Market tile failed: '+key));im.src=a.src})));
 },
 draw(c,api,p){
 const {R,L,P,T,fish,scooter,camX,VW,clock=0}=api,G=x=>this.ground(x);
 const visible=(x,w=120)=>x+w>=camX-120&&x<=camX+VW+120;
 const imgs=this.tiles;
 const img=(key,x,y,w,h,flip=false)=>{const im=imgs[key];if(!im||w<=0||h<=0||!visible(x,w))return;c.save();c.imageSmoothingEnabled=false;if(flip){c.translate(x+w,y);c.scale(-1,1);c.drawImage(im,0,0,w,h)}else c.drawImage(im,x,y,w,h);c.restore()};
 const tile=(key,x,y,w,h,tw,th)=>{const im=imgs[key];if(!im||!visible(x,w)||w<=0||h<=0)return;
 c.save();c.imageSmoothingEnabled=false;c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let yy=y;yy<y+h;yy+=th)for(let xx=x+Math.max(0,Math.floor((camX-120-x)/tw))*tw;xx<x+w&&xx<camX+VW+120;xx+=tw)c.drawImage(im,xx,yy,tw,th);
 c.restore()};
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const ellipse=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const crate=(x,y,w,h,key='crateYellow')=>img(key,x,y-h,w,h);
 const box=(x,y,w,h)=>img('boxPlain',x,y-h,w,h);
 const foam=(x,y,w,h)=>img('foamBox',x,y-h,w,h);
 const produce=(x,y,w,h,key)=>img(key,x,y-h,w,h);
 const kick=(x,y,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);const im=imgs.kickboard;if(im){c.imageSmoothingEnabled=false;c.drawImage(im,-29,-35,58,35)}c.restore()};
 const t=p.sceneT||0,n=p.scene,active=p.sceneT!=null&&!p.wrong;
 // Paving and road are textured strips, each sheared to the grade. Their seams stay flush.
 for(let x=Math.max(0,Math.floor((camX-130)/96)*96);x<Math.min(5100,camX+VW+130);x+=96){
 const y=G(x),next=G(x+96);
 c.save();c.translate(x,y);c.transform(1,(next-y)/96,0,1,0,0);
 for(const [key,yy,hh] of [['paving',-28,39],['curb',11,8],['road',19,53],['curb',72,9],['stone',81,46]]){const im=imgs[key];if(im)c.drawImage(im,0,yy,96,hh)}
 if(Math.floor(x/96)%2===0){R(c,22,45,36,2,'#c7a75e');R(c,0,20,96,1,'#b5a16b')}
 c.restore();
 }
 // A small set of actual modules creates ten varied storefronts, not repeated full images.
 const shops=[
 {x:0,w:345,h:220,k:'entry',wall:'plaster'},
 {x:360,w:415,h:285,k:'fruit',wall:'brick',sign:'signFruit',awn:'awningRed'},
 {x:790,w:254,h:224,k:'fruit2',wall:'brickDark',sign:'signFruit',awn:'awningGold'},
 {x:1067,w:467,h:244,k:'fish',wall:'plaster',sign:'signFish',awn:'awningBlue'},
 {x:1554,w:426,h:298,k:'fish2',wall:'brickDark',sign:'signFish',awn:'awningBlue'},
 {x:2000,w:515,h:261,k:'banchan',wall:'plaster',sign:'signBanchan',awn:'awningRed'},
 {x:2538,w:491,h:225,k:'parcel',wall:'concrete',sign:'signParcel',awn:'awningGreen'},
 {x:3052,w:480,h:290,k:'snack',wall:'brick',sign:'signSnack',awn:'awningGold'},
 {x:3556,w:570,h:258,k:'veg',wall:'brickDark',sign:'signFruit',awn:'awningGreen'},
 {x:4145,w:328,h:242,k:'super',wall:'plaster',sign:'signParcel',awn:'awningGreen'},
 {x:4492,w:560,h:233,k:'exit',wall:'brickDark'}
 ];
 for(const o of shops){const {x,w,h,k,wall,sign,awn}=o;if(!visible(x,w+35))continue;
 const y=Math.min(G(x),G(x+w)),top=y-h;
 // Grounded terrace foundations, with separate stone texture.
 const depth=Math.max(G(x),G(x+w))-y;
 if(depth>0){c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);for(const xx of [x+w,4650,4100,x].filter(xx=>xx>=x&&xx<=x+w))c.lineTo(xx,G(xx));c.closePath();c.clip();tile('stone',x,y,w,depth+1,88,28);c.restore()}
 tile(wall,x,top,w,h,48,70);
 img('roof',x-4,top-8,w+8,13);
 if(k==='entry'){
 // Recessed alley module is a small independent opening, not a full-scene backdrop.
 R(c,x+23,y-154,w-46,154,'#2b2835');
 img('alley',x+31,y-151,w-62,151);
 img('archSign',x+16,y-218,w-32,88);
 img('pole',x+9,y-170,23,170);img('pole',x+w-31,y-170,23,170,true);
 crate(x+59,y,52,29,'crateGreen');produce(x+113,y,64,45,'orangeDisplay');
 continue
 }
 if(k==='exit'){
 for(let j=0;j<4;j++)img('windowC',x+24+j*126,top+26,90,61);
 R(c,x+22,y-143,w-44,143,'#4b4c59');for(let j=0;j<4;j++)img('shutter',x+28+j*125,y-136,111,136);
 R(c,x+39,y-169,179,27,'#e8d5b1');T(c,'학교 방향 →',x+48,y-150,'#514355',18);
 img('planter',x+w-94,y-34,77,34);continue
 }
 const upper=top+21;
 for(let j=0;j<Math.max(1,Math.floor((w-30)/116));j++){const xx=x+22+j*116;img(['windowA','windowB','windowC'][j%3],xx,upper,82,Math.min(60,h-180));if(j===0&&h>250)img('ac',xx+83,upper+21,37,28)}
 if(h>250)img('planter',x+w-110,y-202,85,36);
 // Recess, shelves and refrigerator. Actual products are separate foreground modules.
 const roofY=y+(x>=3052&&x<4145?-122:-140);
 R(c,x+9,roofY,w-18,y-roofY,'#352e3a');
 for(let j=0;j<Math.floor((w-26)/82);j++){const xx=x+17+j*82;img(j%2?'shelfB':'shelfA',xx,roofY+20,78,73)}
 if(k==='fruit'||k==='fish2')img('fridge',x+w-82,roofY+39,55,96);
 const sw=Math.min(w-24,k==='fruit'?w-34:300);img(sign,x+12,roofY-49,sw,34);
 for(let xx=x+4;xx<x+w-4;xx+=40)img(awn,xx,roofY-13,Math.min(40,x+w-4-xx),31);
 for(let j=0;j<Math.floor(w/110);j++)img('light',x+47+j*110,roofY+17,18,25);
 // Side posts use the cropped illustrated utility pole texture; sellers are independent sprites.
 for(const xx of [x+8,x+w-16])img('pole',xx,roofY+13,9,y-roofY-13);
 const near=Math.abs(p.x-(x+w*.45))<210,react=active&&near,frame=react?Math.floor(t*4):Math.floor(clock*2.1+x/99)%4;
 const vendor=(id,xx,yy,act='idle')=>api.vendor(id,xx,yy,frame,1,act);
 if(k==='fruit'||k==='fruit2'||k==='veg'){
  if(k==='fruit')vendor(0,x+157,y,react?'reaction':'idle');
  const products=['orangeDisplay','appleDisplay','bananaDisplay','melonDisplay'];
  for(let j=0;j<Math.floor((w-40)/83);j++){
   const xx=x+18+j*83;crate(xx,y,78,27,['crateGreen','crateRed','crateBlue'][j%3]);produce(xx,y-27,78,54,products[(j+(k==='veg'?2:0))%4]);
  }
  if(k==='fruit2')img('shutter',x+w-64,y-113,52,113);
 }else if(k==='fish'||k==='fish2'){
  if(k==='fish')vendor(1,x+155,y,react?'reaction':'idle');
  for(let j=0;j<Math.floor((w-38)/124);j++){const xx=x+18+j*124;foam(xx,y,121,31);img('fishCounter',xx,y-66,121,35)}
  if(k==='fish2')img('fishTank',x+w-96,y-103,75,96);
 }else if(k==='banchan'){
  // The scripted foreground seller is the only banchan auntie.
  for(let j=0;j<Math.floor((w-30)/123);j++)img('banchanCounter',x+15+j*123,y-54,119,54);
 }else if(k==='parcel'||k==='super'){
  if(k==='parcel')vendor(3,x+159,y,react?'work':'idle');
  for(let j=0;j<Math.floor((w-40)/68);j++){const xx=x+20+j*68;box(xx,y,60,34+j%2*11);if(j%3===1)box(xx,y-45,60,28)}
  if(k==='super')img('shutter',x+w-109,y-125,97,125);
 }else{
  for(let j=0;j<3;j++)img('snackCounter',x+27+j*96,y-56,89,56);
  for(let j=0;j<4;j++){const q=(clock*.45+j*.25)%1;ellipse(x+60+j*24+Math.sin(clock+j)*5,y-64-q*35,5+q*6,3+q*6,'rgba(237,224,197,'+(.20*(1-q))+')')}
 }
 }
 // A few wires and shadows are drawn, but visible architecture and obstacles are raster assets.
 for(let x=345;x<5000;x+=680)if(visible(x,680)){const y=G(x),z=G(x+680);for(let j=0;j<2;j++){L(c,x,y-302+j*10,x+340,(y+z)/2-284+j*10,'#49414d',1.4);L(c,x+340,(y+z)/2-284+j*10,x+680,z-302+j*10,'#49414d',1.4)}img('pole',x-7,y-298,20,298)}
 for(let x=520;x<4900;x+=920)if(visible(x,100)){img('rail',x,G(x)-9,66,28);img('drain',x+103,G(x)+62,45,10)}
 // Interactive props, at the same positions used by the checkpoint trajectories.
 crate(245,0,75,35,'crateYellow');
 crate(493,0,68,40,'crateGreen');crate(561,0,73,75,'crateYellow');produce(625,0,52,47,'orangeDisplay');
 if(visible(820,230))for(let i=0;i<7;i++){let x=820+i*14+(active&&n===2?t*110:0);circle(x,-7-Math.abs(Math.sin(i+4*t))*4,7,'#d38b37');circle(x-2,-9,2,'#efbe68')}
 if(visible(1110,200)){const x=n===3&&active?Math.max(1110,Math.min(1190,p.x)):1110;kick(x,0,-.06);kick(1188,0,-.95)}
 foam(1420,0,78,49);foam(1430,-49,60,20);
 if(visible(1750,200)){foam(1710,0,69,24);fish(c,1755+(n===5&&active?t*90:0),-12-(n===5&&active?Math.abs(Math.sin(t*12))*36:0),1,1.4)}
 if(visible(1940,240)){ellipse(2045,3,100,9,'#71969eaa');for(let i=0;i<8;i++)R(c,1970+i*21,1,13,1,'#c6d4cc');if(n===6&&active)for(let i=0;i<5;i++)ellipse(p.x+(i-2)*9,2+Math.sin(t*15+i)*5,4,1,'#bcd0cd99')}
 if(visible(2350,170)){const x=2350+(n===7&&active?Math.sin(t*Math.PI)*30:0);api.vendor(2,x-36,0,n===7&&active?Math.floor(t*3):Math.floor(clock*2)%4,-1,n===7&&active?'work':'idle');img('banchanCounter',x-15,-78,85,16)}
 for(let i=0;i<3;i++)foam(2605+i*48,0,46,26+i*12);
 if(visible(2910,210)){api.parked?.(2920,13);kick(2990,0,-.7)}
 if(visible(3226,150)){img('pole',3230,-84,5,84);img('pole',3345,-84,5,84);img('table',3226,-89,127,9);box(3240,-89,55,25);if(n===10&&active)api.vendor(3,3365,0,Math.floor(t*3),-1,'work')}
 if(visible(3460,625)){crate(3460,0,55,32,'crateBlue');crate(3515,0,55,64,'crateGreen');crate(3570,0,55,94,'crateYellow');
 for(let x=3625;x<4085;x+=80)img('table',x,-122,Math.min(80,4085-x),7);
 for(let x=3640;x<4075;x+=60)img('pole',x,-115,5,115)}
 crate(4085,G(4085),60,35,'crateRed');
 if(visible(4420,180)){const y=G(4420);box(4420,y,90,34);box(4428,y-34,75,29);kick(4550,G(4550),-.8)}
 }
};
