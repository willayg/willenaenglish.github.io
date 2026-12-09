// Market Mayhem: continuous side-scrolling Korean market, world-space prop geometry.
window.EXAM_MARKET={
 stops:[100,400,700,1000,1300,1600,1900,2200,2500,2800,3100,3400,3700,4000,4300,4650],
 titles:['VAULT THE ENTRANCE CRATES','CLIMB THE FRUIT STACK','LEAP OVER ROLLING TANGERINES','RIDE THE STRAY KICKBOARD','VAULT THE FISH COOLER','DODGE THE FLOPPING FISH','CROSS THE WET FLOOR','DUCK UNDER THE BANCHAN TRAY','HOP ACROSS DELIVERY TUBS','DODGE THE DELIVERY MOPED','SLIDE UNDER THE LOADING RACK','CLIMB ONTO THE AWNING FRAME','RUN THE STALL ROOFS','LEAP OVER THE PARCEL MOPED','DASH OUT OF THE MARKET'],
 kinds:['vault','climb','fruit','kickboard','cooler','fish','puddle','tray','tubs','moped','rack','roofUp','roofRun','moped2','exit'],
 surface:[0,0,0,0,0,0,0,0,0,0,0,0,-122,-122,0,0],
 questions:[['___ the crates!','Jump over','Jumps over','Jumping over'],['___ on the boxes.','Climb','Climbs','Climbing'],['___ touch the fruit!','Don’t','Doesn’t','Not'],['___ your balance.','Keep','Keeps','Keeping'],['___ over the cooler.','Leap','Leaps','Leaping'],['___ out for the fish!','Watch','Watches','Watching'],['___ run on the wet floor.','Don’t','Doesn’t','Not'],['___ your head!','Duck','Ducks','Ducking'],['___ carefully.','Step','Steps','Stepping'],['___ the motorcycle!','Avoid','Avoids','Avoiding'],['___ stand up yet.','Don’t','Doesn’t','Not'],['___ the rail.','Grab','Grabs','Grabbing'],['___ moving!','Keep','Keeps','Keeping'],['___ in front of the rider.','Don’t jump','Doesn’t jump','Not jump'],['___ to school!','Run','Runs','Running']],
 vendorKinds:['fruit','fish','banchan','parcel','snack'],
 buildVendors(){
 const frames=[];const colors=[['#637d5b','#ba8356','#d4b89d'],['#677e89','#43858b','#c6a68c'],['#8c637b','#a95458','#e0b99c'],['#6b758b','#707f87','#b9957d'],['#a98755','#875c4d','#d8ad90']];
 for(let k=0;k<5;k++)for(let f=0;f<4;f++){
 const c=document.createElement('canvas');c.width=c.height=64;const a=c.getContext('2d'),[shirt,apron,skin]=colors[k],ink='#413842';
 const r=(x,y,w,h,col)=>{a.fillStyle=col;a.fillRect(x,y,w,h)};
 const l=(x,y,X,Y,w,col)=>{a.strokeStyle=col;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke()};
 const o=(x,y,z,col)=>{a.fillStyle=col;a.beginPath();a.arc(x,y,z,0,Math.PI*2);a.fill()};
 const wide=k===2?20:k===1?16:14,base=k===2?3:0,hy=16+base;
 l(28,43,27,57,8,ink);l(36,43,37,57,8,ink);r(22,56,10,4,'#5b555c');r(34,56,10,4,'#5b555c');
 r(32-wide/2-2,hy+11,wide+4,23,ink);r(32-wide/2,hy+12,wide,21,shirt);r(26,hy+15,12,20,apron);r(28,hy+24,8,5,'#e2c5a455');
 const reach=f===1?10:f===2?18:f===3?8:3,yy=f===2?hy+9:hy+23;
 l(25,hy+14,19,hy+24,7,ink);l(25,hy+14,19,hy+24,5,shirt);o(19,hy+25,3,skin);
 l(39,hy+14,44,hy+18,7,ink);l(39,hy+14,44,hy+18,5,shirt);l(44,hy+18,44+reach*.65,yy,5,k===1?'#e1bd69':skin);
 if(k===2){l(45+reach*.65,yy,53+reach*.4,yy-6,2,'#b8b8ad');l(45+reach*.65,yy,54+reach*.4,yy+4,2,'#b8b8ad')}
 o(32,hy,12,ink);o(32,hy+1,10,skin);r(22,hy-6,20,5,k===1?'#e6c5a1':'#40383e');
 if(k===0||k===3){r(21,hy-11,22,7,shirt);r(33,hy-6,13,3,shirt)}
 else if(k===2){o(22,hy-8,6,'#4c4248');o(41,hy-8,6,'#4c4248');r(24,hy-10,16,4,'#4c4248')}
 else if(k===1){r(19,hy-10,26,4,'#ad6d64');r(20,hy-5,5,12,'#54454a')}
 else {r(20,hy-12,24,5,'#eee1c8');r(24,hy-16,16,5,'#eee1c8')}
 r(27,hy+1,2,2,ink);r(36,hy+1,2,2,ink);r(30,hy+7,5,f===2?3:1,'#9e635c');frames.push(c)
 }return frames
 },
 draw(c,api,p){
 const {R,L,P,T,rand,fish,scooter,camX,VW}=api,visible=(x,w)=>x+w>camX-150&&x<camX+VW+150;
 const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const crate=(x,y,w=64,h=30,col='#b38457')=>{R(c,x,y-h,w,h,'#6b5550');R(c,x+2,y-h+2,w-4,h-4,col);for(let i=5;i<h-3;i+=7)R(c,x+4,y-h+i,w-8,2,'#e2c39a80');R(c,x+3,y-h+2,4,h-4,'#745b4d');R(c,x+w-7,y-h+2,4,h-4,'#745b4d');};
 const foam=(x,y,w=68,h=32)=>{R(c,x,y-h,w,h,'#adafb0');R(c,x+2,y-h+2,w-4,h-4,'#e3ded1');R(c,x-2,y-h,w+4,5,'#f5f0df');R(c,x+5,y-h+10,w-10,3,'#b6c3c0');};
 const fruit=(x,y,w,col)=>{crate(x,y,w,24);for(let row=0;row<3;row++)for(let i=0;i<Math.floor(w/11)-1;i++){const a=x+9+i*11+row%2*3,b=y-25-row*7;circle(a,b,5.5,col);circle(a-1,b-2,1.5,'#f8e8b580');}};
 const tray=(x,y,w,col)=>{R(c,x,y-11,w,11,'#a2a7a3');R(c,x+2,y-10,w-4,7,'#5e615e');for(let i=4;i<w-3;i+=5)R(c,x+i,y-9,4,5,col);R(c,x,y-2,w,2,'#d8d7c9');};
 const kick=(x,y,col,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);circle(-23,-5,5,'#353943');circle(22,-5,5,'#353943');R(c,-21,-9,41,5,col);L(c,20,-8,15,-45,'#565a62',3);L(c,8,-45,23,-45,col,4);c.restore()};
 const vendor=(k,x,y,f=0,dir=1)=>api.vendor(k,x,y,f,dir);
 // Roofline and background shops, then awnings and counters.
 R(c,0,0,5100,95,'#66676d');R(c,0,0,5100,5,'#b4a397');R(c,0,56,5100,2,'#8b8c87');
 for(let x=0;x<5100;x+=180)if(visible(x,180)){R(c,x+14,73,60,3,'#b8b1a0');R(c,x+125,10,22,2,'#85848a')}
 const stalls=[
 [0,520,'한울시장','#a45d56','fruit'],[520,530,'싱싱 과일','#6b8b65','fruit'],[1050,490,'제일 수산','#527e94','fish'],[1540,460,'오늘의 생선','#648d8f','fish'],[2000,530,'엄마손 반찬','#a56b68','banchan'],[2530,530,'시장 배달','#a38b5d','parcel'],[3060,520,'분식 · 떡볶이','#a75e51','snack'],[3580,550,'우리 야채','#65815a','fruit'],[4130,790,'시장 출구','#587a78','parcel']];
 for(const [x,w,name,col,k] of stalls){if(!visible(x,w))continue;
 R(c,x,-286,w-6,286,'#c1ae9c');R(c,x+4,-285,w-14,91,'#ac9991');
 for(let a=x+22;a<x+w-35;a+=83){R(c,a,-269,61,53,'#716970');R(c,a+4,-265,53,45,'#879ca4');R(c,a+28,-265,3,45,'#d0bdb0');R(c,a+4,-245,53,2,'#d0bdb0')}
 R(c,x+6,-194,w-18,35,col);R(c,x+6,-193,w-18,3,'#e1c8a9');T(c,name,x+24,-170,'#fff0d7',20);
 R(c,x+8,-151,w-23,151,'#615861');R(c,x+14,-147,w-35,147,'#8d7a70');
 for(let a=x+22;a<x+w-45;a+=90){R(c,a,-125,68,69,'#554e53');R(c,a+2,-116,64,3,'#a6947d');R(c,a+2,-91,64,3,'#a6947d');for(let j=0;j<5;j++)R(c,a+5+j*12,-109,9,16,['#cfac7a','#80958b','#b87966'][j%3])}
 // Upper surfaces are metal-supported, continuous over the rooftop shortcut.
 const roofY=x>=3060&&x<4130?-122:-143;
 P(c,[[x+4,roofY-19],[x+w-10,roofY-19],[x+w-3,roofY],[x-3,roofY]],col);
 for(let a=x+8;a<x+w-8;a+=38)P(c,[[a,roofY-18],[a+17,roofY-18],[a+20,roofY],[a-2,roofY]],'#f0dbbd55');
 R(c,x-3,roofY,w,5,'#4c5157');R(c,x+12,roofY+5,5,-roofY-5,'#737477');R(c,x+w-25,roofY+5,5,-roofY-5,'#737477');
 for(let a=x+35;a<x+w-75;a+=144){
 const vk={fruit:0,fish:1,banchan:2,parcel:3,snack:4}[k];vendor(vk,a+44,-8,Math.floor((p.sceneT||0)*4+(a%3))%4,a%2?1:-1);
 R(c,a,-51,116,51,'#6d5d56');R(c,a+3,-46,110,43,'#a48c75');R(c,a-3,-54,122,6,'#c9b7a2');
 if(k==='fruit'){fruit(a+3,-54,54,'#d99549');fruit(a+60,-54,50,'#a95b55')}
 else if(k==='fish'){foam(a+4,-54,108,13);for(let j=0;j<5;j++)fish(c,a+15+j*20,-67,j%2?1:-1,.7)}
 else if(k==='banchan'){['#ad6255','#70865d','#cba46c','#9b7b58'].forEach((cc,i)=>tray(a+3+i*28,-54,26,cc))}
 else if(k==='parcel'){crate(a+12,-54,49,26);crate(a+65,-54,40,19)}
 else {tray(a+4,-54,55,'#bd6b55');tray(a+64,-54,48,'#bf9b60')}
 }
 }
 // Readable, foreground obstacle silhouettes correspond to each checkpoint.
 const t=p.sceneT||0,active=p.sceneT!=null&&!p.wrong,n=p.scene;
 crate(245,0,75,35);crate(493,0,68,40);crate(561,0,73,75);fruit(625,0,52,'#d89948');
 if(visible(860,130)){for(let i=0;i<7;i++){let x=820+i*14+(active&&n===2?t*110:0);circle(x,-7-Math.abs(Math.sin(i+4*t))*4,7,'#d99541');circle(x-2,-10,2,'#f3c781')}}
 kick(1120,0,'#638d86',-.06);kick(1188,0,'#b77b68',-.95);
 if(visible(1450,120)){foam(1420,0,78,49);foam(1430,-49,60,20)}
 if(visible(1750,130)){foam(1710,0,69,24);fish(c,1755+(n===5&&active?t*90:0),-12-(n===5&&active?Math.abs(Math.sin(t*12))*36:0),1,1.4)}
 if(visible(2030,150)){c.fillStyle='#8ca4a7aa';c.beginPath();c.ellipse(2045,3,100,13,0,0,Math.PI*2);c.fill();for(let i=0;i<8;i++)R(c,1970+i*21,0,13,1,'#c6d4cc')}
 if(visible(2350,140)){const a=2350+(n===7&&active?Math.sin(t*Math.PI)*30:0);vendor(2,a-30,0,n===7&&active?2:0);tray(a-15,-78,85,'#ae6755');}
 for(let i=0;i<3;i++){const x=2605+i*48;foam(x,0,46,26+i*12)}
 if(visible(2960,180)){scooter(c,2920,0);kick(2990,0,'#b18a57',-.7)}
 if(visible(3240,150)){R(c,3230,-84,4,84,'#4f5963');R(c,3345,-84,4,84,'#4f5963');R(c,3226,-89,127,9,'#9b8a75');crate(3240,-89,55,25)}
 if(visible(3510,210)){crate(3460,0,55,32);crate(3515,0,55,64);crate(3570,0,55,94);R(c,3625,-122,340,6,'#51565b');for(let x=3640;x<3965;x+=60)R(c,x,-116,5,116,'#72767a')}
 if(visible(4020,180)){R(c,3965,-122,120,6,'#51565b');crate(4085,0,60,35)}
 if(visible(4500,200)){crate(4420,0,90,34);crate(4428,-34,75,29);kick(4550,0,'#6d8c99',-.8)}
 },
};
