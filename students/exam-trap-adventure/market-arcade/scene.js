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
 // Layered market street, weathered brick, individual shopfronts and open air gaps.
 R(c,0,0,5100,100,'#696a6d');R(c,0,0,5100,8,'#9e9387');R(c,0,8,5100,2,'#555661');
 for(let x=0;x<5100;x+=90)if(visible(x,90)){R(c,x+7,10,72,2,'#b3a391');R(c,x+45,5,1,7,'#645f61');R(c,x+12,31+rand(x)*30,20+rand(x+1)*36,1,'#88837e');R(c,x+65,64,3,2,'#aaa29a')}
 const stalls=[
 [0,350,'한울시장','#ad685a','entry',230,'#c5a491'],
 [366,420,'한울 과일','#79926e','fruit',291,'#ba9d8d'],
 [805,240,'청과','#ad8961','fruit',206,'#bcb3a1'],
 [1067,470,'제일 수산','#4e7b93','fish',245,'#a2b0aa'],
 [1556,425,'동해 수산','#6a9692','fish',305,'#b5a59b'],
 [2000,515,'엄마손 반찬','#a3676b','banchan',270,'#d0b8a2'],
 [2538,490,'시장 배달','#a28b62','parcel',211,'#c2ae94'],
 [3052,485,'분식','#ae6656','snack',288,'#c0a294'],
 [3556,570,'싱싱 야채','#6b8a64','fruit',258,'#a9aa91'],
 [4145,330,'한울 슈퍼','#587b7b','parcel',220,'#b7b0a4'],
 [4492,560,'','#8c7364','exit',196,'#b9a49b']
 ];
 const fabric=(x,w,y,col)=>{P(c,[[x+12,y-23],[x+w-17,y-23],[x+w+1,y],[x-8,y]],col);
 for(let a=x+14;a<x+w-20;a+=46)P(c,[[a,y-22],[a+18,y-22],[a+21,y],[a-4,y]],'#fff1ce48');
 R(c,x-8,y,w+9,5,'#544c54');for(let a=x-8;a<x+w-4;a+=21)P(c,[[a,y+5],[a+20,y+5],[a+18,y+13],[a+3,y+13]],col);
 R(c,x+8,y+13,4,-y-13,'#69676a');R(c,x+w-17,y+13,4,-y-13,'#69676a');
 };
 function windowAt(x,y,w,h){R(c,x-3,y-3,w+6,h+6,'#77676a');R(c,x,y,w,h,'#7e98a1');P(c,[[x+2,y+2],[x+w*.6,y+2],[x+3,y+h*.7]],'#b6c6c7');R(c,x+w/2,y,3,h,'#c9bbaa');R(c,x,y+h*.56,w,2,'#c9bbaa');R(c,x-5,y+h,w+10,4,'#cbb29c')}
 function boxAC(x,y){R(c,x,y,33,22,'#d0c9bc');R(c,x+3,y+3,19,16,'#8a9190');for(let i=0;i<5;i++)R(c,x+4,y+4+i*3,17,1,'#b3b9b3');R(c,x+25,y+4,4,9,'#a29b92');L(c,x+32,y+16,x+39,y+29,'#7a7777',2)}
 for(const [x,w,name,col,k,h,wall] of stalls){if(!visible(x,w))continue;
 // Each building has different height and shop proportions; gaps reveal the street beyond.
 R(c,x,-h,w, h,wall);R(c,x,-h,w,5,'#79696d');R(c,x+2,-h+5,w-4,4,'#e2c7a9');
 if(k==='fish'||k==='fruit'){for(let y=-h+13;y<-158;y+=12){R(c,x+2,y,w-4,1,'#866f6755');for(let j=x+((Math.round(y/12)%2)*18);j<x+w;j+=36)R(c,j,y-11,1,11,'#846f6655')}}
 else{R(c,x+5,-h+11,6,h-19,'#f0d5b640');R(c,x+w-11,-h+12,6,h-12,'#796b6940')}
 const winY=-h+21;for(let i=0;i<Math.floor(w/110);i++){let wx=x+26+i*103;windowAt(wx,winY,62,Math.min(53,h-172));if(i===0&&h>246)boxAC(wx+69,winY+17)}
 if(k==='entry'||k==='exit'){
  R(c,x+18,-143,w-36,143,'#777c80');for(let i=0;i<5;i++)R(c,x+25+i*(w-54)/5,-140,3,140,'#bdb4a6');
  R(c,x+10,-158,w-20,29,'#604d53');if(name)T(c,name,x+22,-137,'#f5dfb9',19);
  if(k==='entry'){R(c,x+35,-213,w-70,39,'#b37a58');R(c,x+39,-209,w-78,31,'#c28e65');T(c,'한울 전통시장',x+55,-186,'#f7e0ba',22)}
  continue
 }
 const signY=k==='fish'?-180:k==='banchan'?-184:k==='parcel'?-158:-174,signW=Math.min(w-33,k==='fish'?235:k==='fruit'?215:w-32);
 R(c,x+14,signY,signW,29,'#544b53');R(c,x+17,signY+3,signW-6,23,col);T(c,name,x+27,signY+20,'#fff0d7',18);
 R(c,x+10,-134,w-20,134,'#534c50');R(c,x+17,-130,w-34,130,'#81736b');
 R(c,x+17,-128,w-34,6,'#4e4850');
 const bay=k==='fish'?155:k==='parcel'?144:135;
 for(let j=0;j<Math.floor((w-30)/bay);j++){const a=x+24+j*bay;
 R(c,a,-115,bay-17,58,'#554c4c');R(c,a+4,-112,bay-25,2,'#e2c69a');R(c,a+4,-89,bay-25,3,'#bda68c');
 if(k==='parcel'){crate(a+12,-89,39,19);crate(a+55,-89,52,23)}else if(k==='fish'){for(let q=0;q<4;q++){R(c,a+6+q*29,-106,22,15,'#7a9598');R(c,a+7+q*29,-106,20,2,'#d2d8c9')}}else for(let q=0;q<6;q++){const hh=8+rand(a+q)*14;R(c,a+7+q*17,-91-hh,11,hh,['#d6af76','#92a58a','#a96d5e'][q%3]);R(c,a+8+q*17,-91-hh,9,2,'#d5c8ab')}
 }
 const roofY=x>=3052&&x<4145?-122:k==='fish'?-139:k==='fruit'?-132:-137;fabric(x+4,w-10,roofY,col);
 // One vendor per shop, not a row of identical cloned people.
 const vk={fruit:0,fish:1,banchan:2,parcel:3,snack:4}[k];const vx=x+Math.min(w*.49,154),f=p.sceneT!=null&&Math.abs(p.x-vx)<180?Math.min(3,Math.floor((p.sceneT||0)*4)):0;
 vendor(vk,vx,-3,f,1);
 if(k==='fish'){
  const a=x+33;R(c,a,-52,w-65,52,'#738c91');R(c,a+3,-47,w-71,43,'#a7b1ae');R(c,a-3,-58,w-59,8,'#d7d8c9');
  for(let j=0;j<Math.floor((w-66)/78);j++){foam(a+3+j*78,-58,71,10);for(let q=0;q<3;q++)fish(c,a+13+j*78+q*21,-68,q%2?1:-1,.7)}
  foam(x+w-76,0,58,26);R(c,x+w-48,-19,15,19,'#578c96');R(c,x+w-49,-21,17,3,'#b4d0c6');
 }else if(k==='fruit'){
  for(let j=0;j<Math.floor((w-34)/95);j++){const a=x+20+j*95;crate(a,0,87,22);crate(a,-22,87,24);fruit(a,-46,87,['#dc9851','#b76a5e','#84956a'][j%3]);R(c,a+14,-81,35,10,'#e8d9b8');T(c,j%2?'5,000':'3,000',a+17,-74,'#6b5754',7)}
 }else if(k==='banchan'){
  const a=x+28;R(c,a,-47,w-56,47,'#9b9690');R(c,a+4,-42,w-64,38,'#bab6a8');R(c,a-3,-53,w-50,6,'#d5d3c6');
  for(let j=0;j<Math.floor((w-56)/42);j++)tray(a+4+j*42,-54,38,['#ae5b4c','#77916a','#cba46c','#9b7b58','#d29d5d'][j%5]);
  R(c,a,-94,w-56,3,'#d9d6c5');R(c,a,-94,3,40,'#aaa99e');R(c,a+w-59,-94,3,40,'#aaa99e');
 }else if(k==='snack'){
  const a=x+29;R(c,a,-50,w-60,50,'#a97662');R(c,a+5,-45,w-70,40,'#c89b7d');R(c,a-4,-55,w-52,6,'#d5c6b0');for(let j=0;j<5;j++)tray(a+5+j*65,-56,60,j%2?'#c39a61':'#c47454');
  for(let j=0;j<4;j++){let u=a+20+j*19;L(c,u,-66,u+7,-84,'#dfc69d',2)}
 }else{
  const a=x+30;for(let j=0;j<4;j++)crate(a+j*64,0,56,28+j%2*12);crate(a+64,-40,56,26);crate(a+128,-28,56,26)
 }
 }
 // Cables and individual bulbs give the street a continuous roofline without closing the sky.
 for(let x=340;x<4700;x+=420)if(visible(x,420)){L(c,x,-209,x+210,-192,'#5c535b',1);L(c,x+210,-192,x+420,-209,'#5c535b',1);for(let i=1;i<7;i++){const a=x+i*60,y=-209+17*(1-Math.abs(i-3.5)/3.5);R(c,a,y,1,5,'#554d56');circle(a,y+6,2.5,'#f3dcb0')}}
 // Illustrated background layer sits behind the existing playable objects.
 if(api.arcadeFruit)api.arcadeFruit(c,p);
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
