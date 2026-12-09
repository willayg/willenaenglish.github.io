// Market Mayhem: continuous side-scrolling Korean market, world-space prop geometry.
window.EXAM_MARKET={
 stops:[100,400,700,1000,1300,1600,1900,2200,2500,2800,3100,3400,3700,4000,4300,4650],
 titles:['VAULT THE ENTRANCE CRATES','CLIMB THE FRUIT STACK','LEAP OVER ROLLING TANGERINES','RIDE THE STRAY KICKBOARD','VAULT THE FISH COOLER','DODGE THE FLOPPING FISH','CROSS THE WET FLOOR','DUCK UNDER THE BANCHAN TRAY','HOP ACROSS DELIVERY TUBS','DODGE THE DELIVERY MOPED','SLIDE UNDER THE LOADING RACK','CLIMB ONTO THE AWNING FRAME','RUN THE STALL ROOFS','LEAP OVER THE PARCEL MOPED','DASH OUT OF THE MARKET'],
 kinds:['vault','climb','fruit','kickboard','cooler','fish','puddle','tray','tubs','moped','rack','roofUp','roofRun','moped2','exit'],
 surface:[0,0,0,0,0,0,0,0,0,0,0,0,-122,-122,0,0],
 questions:[['___ the crates!','Jump over','Jumps over','Jumping over'],['___ on the boxes.','Climb','Climbs','Climbing'],['___ touch the fruit!','Don’t','Doesn’t','Not'],['___ your balance.','Keep','Keeps','Keeping'],['___ over the cooler.','Leap','Leaps','Leaping'],['___ out for the fish!','Watch','Watches','Watching'],['___ run on the wet floor.','Don’t','Doesn’t','Not'],['___ your head!','Duck','Ducks','Ducking'],['___ carefully.','Step','Steps','Stepping'],['___ the motorcycle!','Avoid','Avoids','Avoiding'],['___ stand up yet.','Don’t','Doesn’t','Not'],['___ the rail.','Grab','Grabs','Grabbing'],['___ moving!','Keep','Keeps','Keeping'],['___ in front of the rider.','Don’t jump','Doesn’t jump','Not jump'],['___ to school!','Run','Runs','Running']],
 vendorKinds:['fruit','fish','banchan','parcel','snack'],
 // Hand-pixeled 48px adult characters. Different heads, builds and work clothes,
 // drawn in the same 3/4-side-view proportions as Jihoon's approved sprites.
 buildVendors(){
 const frames=[],ink='#342c38',hair='#41343d',skin='#ca9579',hi='#ebba98',sh='#a66d63';
 const specs=[
 {shirt:'#777f63',light:'#a0a184',dark:'#555d50',apron:'#514a43',apronL:'#8b7760',pants:'#504b58',head:'cap',w:9,top:3,shoulder:17,hip:32},
 {shirt:'#617e86',light:'#8da7aa',dark:'#465b65',apron:'#37696e',apronL:'#65a3a2',pants:'#3f4c56',head:'visor',w:8,top:4,shoulder:18,hip:33},
 {shirt:'#986d78',light:'#c29b9a',dark:'#725363',apron:'#744349',apronL:'#b07069',pants:'#514651',head:'perm',w:10,top:7,shoulder:21,hip:36},
 {shirt:'#626a80',light:'#929bad',dark:'#484c60',apron:null,pants:'#53565e',head:'crop',w:7,top:2,shoulder:16,hip:30},
 {shirt:'#a28262',light:'#c5a583',dark:'#745a53',apron:'#755047',apronL:'#ac7a62',pants:'#59505c',head:'kerchief',w:8,top:5,shoulder:19,hip:33}
 ];
 for(let k=0;k<5;k++)for(let f=0;f<4;f++){
 const C=specs[k],cv=document.createElement('canvas');cv.width=cv.height=48;const g=cv.getContext('2d');
 const r=(x,y,w,h,col)=>{if(w>0&&h>0){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}};
 function poly(pts,col){for(let y=Math.floor(Math.min(...pts.map(p=>p[1])));y<Math.ceil(Math.max(...pts.map(p=>p[1])));y++){const xs=[];for(let i=0;i<pts.length;i++){const A=pts[i],B=pts[(i+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){let x=Math.ceil(xs[i]-.5);r(x,y,Math.ceil(xs[i+1]-.5)-x,1,col)}}}
 function line(A,B,w,col){const n=Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),1);for(let j=0;j<=n;j++)r(A[0]+(B[0]-A[0])*j/n-Math.floor(w/2),A[1]+(B[1]-A[1])*j/n-Math.floor(w/2),w,w,col)}
 function arm(A,B,D,near){line(A,B,5,ink);line(A,B,3,near?C.shirt:C.dark);line(B,D,4,ink);line(B,D,2,k===1?'#d4ac58':C.shirt);r(D[0]-1,D[1]-1,4,3,k===1?'#d1ab56':skin);r(D[0],D[1]-1,2,1,k===1?'#e6c378':hi)}
 const y=C.top,S=C.shoulder,H=C.hip,w=C.w;
 // Pants, folds and shoes. All feet share the approved 46px baseline.
 poly([[24-w,H-2],[25+w,H-2],[25+w,38],[28,44],[23,44],[22,38],[20,44],[13,44],[14,37]],ink);
 poly([[16,H],[22,H+1],[21,37],[19,43],[15,43],[16,37]],C.pants);
 poly([[24,H],[24+w,H],[29,38],[27,43],[24,43],[23,38]],C.pants);
 r(16,38,3,1,C.light);r(25,39,3,1,C.dark);
 poly([[14,42],[19,42],[22,44],[22,46],[11,46],[11,44]],ink);r(12,44,8,1,'#7d7374');
 poly([[24,42],[28,42],[33,44],[33,46],[23,46],[23,44]],ink);r(25,44,7,1,'#7d7374');
 arm([24-w,S+2],[24-w-2,S+9],[18,H-2],false);
 poly([[21,S-2],[27,S-2],[24+w,S+1],[26+w,S+6],[25+w,H-1],[27,H+2],[18,H+2],[23-w,H],[22-w,S+6],[24-w,S+1]],ink);
 poly([[21,S-1],[27,S-1],[23+w,S+2],[25+w,S+6],[24+w,H-2],[27,H+1],[18,H+1],[24-w,H-1],[23-w,S+6],[25-w,S+2]],C.shirt);
 r(24-w,S+4,2,6,C.dark);r(25+w-3,S+4,2,6,C.light);r(19,S+1,4,1,C.light);
 if(C.apron){
 poly([[20,S],[22,S],[22,S+5],[27,S+5],[27,S],[29,S],[30,H-3],[32,H+3],[16,H+3],[18,H-4]],ink);
 poly([[21,S+1],[22,S+1],[22,S+6],[27,S+6],[28,S+1],[29,S+1],[29,H-3],[31,H+2],[17,H+2],[19,H-4]],C.apron);
 r(21,S+7,7,1,C.apronL);r(22,H-5,7,4,C.apronL);r(23,H-4,5,2,C.apron);r(18,H+1,10,1,C.apronL);
 }else{r(23,S+1,1,H-S-2,ink);r(24,S+2,1,H-S-3,C.light);r(28,S+6,5,3,C.dark);r(28,S+6,4,1,C.light)}
 // Hand-drawn angular faces; differentiated noses, hair, brows, ages.
 r(22,y+12,6,5,sh);
 const cheek=k===2?2:k===0?1:0;
 poly([[17-cheek,y+4],[21,y+1],[28,y+1],[32,y+5],[32,y+8],[34,y+10],[31,y+12],[30,y+14],[25,y+15],[20-cheek,y+13],[17-cheek,y+10]],ink);
 poly([[19-cheek,y+5],[22,y+2],[28,y+2],[31,y+5],[31,y+9],[33,y+10],[30,y+11],[30,y+13],[25,y+14],[20-cheek,y+12],[18-cheek,y+9]],skin);
 poly([[24,y+3],[29,y+4],[30,y+8],[29,y+10],[31,y+10],[29,y+12],[25,y+13],[23,y+10]],hi);
 r(20-cheek,y+9,2,3,sh);r(21,y+13,5,1,sh);r(29,y+10,2,1,'#f4cbaa');
 if(C.head==='cap'){
 poly([[15,y+4],[17,y+1],[22,y-1],[29,y],[32,y+3],[32,y+6],[16,y+7]],ink);
 poly([[17,y+4],[19,y+1],[24,y],[28,y+1],[31,y+4],[17,y+6]],'#78816b');r(19,y+2,5,1,'#acb09a');r(28,y+5,9,2,ink);r(29,y+5,7,1,'#a8ae98');r(18,y+7,2,3,hair);r(23,y+13,5,1,'#72514b');
 }else if(C.head==='visor'){
 poly([[15,y+5],[16,y+1],[21,y],[28,y],[32,y+3],[31,y+6],[19,y+6],[19,y+12],[16,y+12]],hair);
 r(17,y+2,11,2,'#65505a');r(15,y+4,18,2,'#d19b7d');r(28,y+6,8,1,'#e2bc9d');r(19,y+10,1,3,'#8a6670');
 }else if(C.head==='perm'){
 poly([[13,y+5],[15,y+1],[19,y-1],[22,y+1],[26,y-1],[30,y+1],[33,y+4],[31,y+7],[26,y+5],[22,y+6],[19,y+5],[18,y+12],[14,y+13],[13,y+9]],hair);
 r(15,y+3,3,2,'#716169');r(20,y+1,3,2,'#84717a');r(26,y+2,3,2,'#716169');r(14,y+9,3,1,'#87717a');r(19,y+13,1,1,'#d4b76d');
 }else if(C.head==='crop'){
 poly([[16,y+7],[16,y+3],[20,y],[27,y],[30,y+2],[32,y+6],[27,y+4],[24,y+5],[20,y+4],[19,y+10],[17,y+11]],hair);r(20,y+2,6,1,'#78636b');r(28,y+3,2,1,'#8c7680');
 }else{
 poly([[15,y+6],[17,y+1],[21,y-1],[29,y],[32,y+3],[31,y+6],[21,y+5],[18,y+10]],'#b8aa95');r(19,y+1,9,2,'#e0cfac');r(16,y+5,4,9,'#897461');r(16,y+12,3,2,'#c7b79d');
 }
 r(26,y+7,4,1,k===2?'#72535a':hair);r(28,y+8,f===3?2:1,1,ink);if(k===0||k===2)r(25,y+10,2,1,sh);
 r(28,y+12,f===2?3:2,f===2?2:1,'#68444b');if(f===2)r(29,y+12,1,1,hi);
 const poses=[[[30,S+7],[31,H-3]],[[31,S+5],[35,S+7]],[[33,S+3],[39,S+1]],[[32,S+7],[35,S+10]]];
 arm([24+w-2,S+2],...poses[f],true);
 const D=poses[f][1];if(k===2){line([D[0]+2,D[1]],[D[0]+8,D[1]-3],1,'#d8d6c7');line([D[0]+2,D[1]],[D[0]+8,D[1]+1],1,'#9d9d99')}
 if(k===1&&f===2){poly([[39,S-2],[46,S-4],[47,S],[43,S+2],[39,S+1]],'#839da5');r(44,S-2,1,1,ink)}
 if(k===0&&f===1){r(D[0]+1,D[1]-4,5,5,'#d89b46');r(D[0]+3,D[1]-5,1,1,'#7e9462')}
 frames.push(cv);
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
