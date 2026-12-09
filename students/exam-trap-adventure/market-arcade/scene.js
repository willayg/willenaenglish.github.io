// Market Mayhem: continuous side-scrolling Korean market, world-space prop geometry.
window.EXAM_MARKET={
 stops:[100,400,700,1000,1300,1600,1900,2200,2500,2800,3100,3400,3700,4000,4300,4650],
 titles:['VAULT THE ENTRANCE CRATES','CLIMB THE FRUIT STACK','LEAP OVER ROLLING TANGERINES','RIDE THE STRAY KICKBOARD','RIDE PAST THE FISH COOLER','FLIP OFF THE KICKBOARD','POWER KICK THE FLYING FISH','CATCH THE BANCHAN','EAT THE FLYING BANCHAN','DODGE THE DELIVERY MOPED','SLIDE UNDER THE LOADING RACK','CLIMB ONTO THE AWNING FRAME','RUN THE STALL ROOFS','BACKFLIP OFF THE AWNING · PIGEONS','DASH OUT OF THE MARKET'],
 kinds:['vault','climb','fruit','kickboard','cooler','fish','puddle','tray','tubs','moped','rack','roofUp','roofRun','moped2','exit'],
 surface:[0,0,0,0,-9,-9,0,0,0,0,0,0,-122,-122,-72*200/550,-72],
 questions:[['___ the crates!','Jump over','Jumps over','Jumping over'],['___ on the boxes.','Climb','Climbs','Climbing'],['___ touch the fruit!','Don’t','Doesn’t','Not'],['___ your balance.','Keep','Keeps','Keeping'],['___ past the cooler.','Ride','Rides','Riding'],['___ out for the fish!','Watch','Watches','Watching'],['___ the fish away!','Kick','Kicks','Kicking'],['___ the food!','Catch','Catches','Catching'],['___ the banchan!','Eat','Eats','Eating'],['___ the motorcycle!','Avoid','Avoids','Avoiding'],['___ stand up yet.','Don’t','Doesn’t','Not'],['___ the rail.','Grab','Grabs','Grabbing'],['___ moving!','Keep','Keeps','Keeping'],['___ the pigeons!','Avoid','Avoids','Avoiding'],['___ out of the market!','Run','Runs','Running']],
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
 // Every building and obstacle is drawn in world coordinates. No pasted scene image.
 ground(x){return x<=4100?0:x<=4650?-(x-4100)*72/550:-72},
 draw(c,api,p){
 const {R,L,P,T,rand,fish,scooter,camX,VW,clock=0}=api,visible=(x,w)=>x+w>camX-180&&x<camX+VW+180;
 const G=x=>this.ground(x),t=p.sceneT||0,n=p.scene,active=p.sceneT!=null&&!p.wrong;
 const C=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const ellipse=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const rect=(x,y,w,h,col,edge='#51434a')=>{R(c,x,y,w,h,edge);R(c,x+1,y+1,w-2,h-2,col)};
 const shade=(x,y,w,h,c1,c2)=>{const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);R(c,x,y,w,h,g)};
 const noise=(x,y,w,h,seed,count)=>{for(let i=0;i<count;i++){const a=rand(seed+i*17),b=rand(seed+i*29+11);R(c,x+a*w,y+b*h,i%4===0?2:1,1,i%3===0?'#f3dcc24a':'#473e4b29')}};
 const brick=(x,y,w,h,col,seed)=>{R(c,x,y,w,h,col);for(let yy=y;yy<y+h;yy+=11){R(c,x,yy,w,1,'#5f464455');for(let xx=x-((Math.floor((yy-y)/11)%2)*14);xx<x+w;xx+=28){if(xx>=x)R(c,xx,yy,1,Math.min(11,y+h-yy),'#62484566');if(xx+2>=x&&xx+25<x+w)R(c,xx+2,yy+1,23,1,'#e2b69655')}}noise(x,y,w,h,seed,Math.floor(w*h/190))};
 const concrete=(x,y,w,h,col,seed)=>{R(c,x,y,w,h,col);noise(x,y,w,h,seed,Math.floor(w*h/240));for(let a=x+25;a<x+w;a+=74)R(c,a,y,1,h,'#68616b32')};
 const crate=(x,y,w=60,h=30,col='#c18c45')=>{
 const top=6;P(c,[[x,y-h],[x+6,y-h-top],[x+w+6,y-h-top],[x+w,y-h]],'#d4b079');
 P(c,[[x+w,y-h],[x+w+6,y-h-top],[x+w+6,y-5],[x+w,y]],'#665248');
 rect(x,y-h,w,h,col,'#58484a');R(c,x+2,y-h+2,w-4,3,'#e8c08b');R(c,x+2,y-5,w-4,3,'#725440');
 for(let a=x+7;a<x+w-5;a+=9){R(c,a,y-h+8,5,h-15,'#5e504b');R(c,a+1,y-h+9,1,h-17,'#e6bd7b6b')}
 R(c,x+2,y-h+3,4,h-6,'#ad7945');R(c,x+w-6,y-h+3,4,h-6,'#ad7945');
 };
 const box=(x,y,w=60,h=36)=>{P(c,[[x,y-h],[x+7,y-h-6],[x+w+7,y-h-6],[x+w,y-h]],'#dcb17b');P(c,[[x+w,y-h],[x+w+7,y-h-6],[x+w+7,y-6],[x+w,y]],'#90674d');rect(x,y-h,w,h,'#bd9161','#745b50');R(c,x+w*.45,y-h+1,8,h-2,'#e1bf80');R(c,x+5,y-h+7,14,8,'#e3d0a7');noise(x,y-h,w,h,x,18)};
 const foam=(x,y,w=65,h=30)=>{rect(x,y-h,w,h,'#c6d0cc','#7a888e');R(c,x+2,y-h+4,w-4,h-6,'#e5e8dd');R(c,x-2,y-h-3,w+4,6,'#f0eee0');R(c,x+3,y-h+10,w-6,2,'#b8c6c6');R(c,x+w-6,y-h+3,4,h-5,'#a6babd');noise(x+2,y-h+4,w-4,h-6,x,15)};
 const apple=(x,y,r,col)=>{C(x,y,r,'#624846');C(x,y,r-.8,col);C(x-1.8,y-2,Math.max(1,r*.25),'#f8d89b');R(c,x,y-r-2,1,3,'#476946')};
 const fruit=(x,y,w,col,crateCol='#af8649')=>{crate(x,y,w,24,crateCol);for(let j=0;j<3;j++)for(let i=0;i<Math.floor(w/11)-1;i++){const X=x+8+i*11+j%2*3,Y=y-25-j*7;apple(X,Y,5.7,col)}};
 const melon=(x,y)=>{ellipse(x,y,12,10,'#315f4a');ellipse(x-2,y-1,9,8,'#588358');for(let i=-6;i<=6;i+=4)L(c,x+i,y-8,x+i+2,y+7,'#264a3d',2)};
 const tray=(x,y,w,col)=>{rect(x,y-12,w,12,'#aeb7b0','#6a7478');R(c,x+2,y-10,w-4,7,'#665951');for(let i=4;i<w-3;i+=4){const h=3+rand(x+i)*4;R(c,x+i,y-4-h,4,h,col);R(c,x+i,y-5-h,2,1,'#edb46c')}R(c,x,y-2,w,2,'#d8dcd0')};
 const kick=(x,y,col,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);ellipse(0,0,27,2,'#3b374750');for(const xx of [-23,22]){C(xx,-5,5,'#353943');C(xx,-5,2,'#aeb0af')}rect(-22,-9,43,5,col,'#4b4254');L(c,20,-8,15,-45,'#565a62',4);L(c,20,-8,15,-45,'#9caaa8',1);L(c,8,-45,23,-45,col,4);c.restore()};
 const bollard=(x,y)=>{L(c,x,y,x,y-23,'#484c55',6);L(c,x,y-23,x+8,y-31,'#9ea5a5',5);L(c,x+8,y-31,x+43,y-31,'#9ea5a5',5);L(c,x+43,y-31,x+51,y-23,'#969fa0',5);L(c,x+51,y-23,x+51,y,'#555963',6);L(c,x+14,y-31,x+35,y-31,'#dfad51',5)};
 const win=(x,y,w,h)=>{rect(x-3,y-3,w+6,h+6,'#9b8980','#635861');rect(x,y,w,h,'#475a70','#393d50');shade(x+2,y+2,w-4,h-4,'#7d929e','#434759');P(c,[[x+3,y+3],[x+w*.55,y+3],[x+3,y+h*.72]],'#c4d4c34d');R(c,x+w*.52,y,3,h,'#c3ae99');R(c,x,y+h*.57,w,2,'#c3ae99');R(c,x-6,y+h,w+12,5,'#c5ad91')};
 const ac=(x,y)=>{rect(x,y,36,24,'#c0bbb1','#776e71');C(x+13,y+12,9,'#7e8585');C(x+13,y+12,6,'#aeb5b0');for(let j=0;j<4;j++)L(c,x+5,y+6+j*4,x+22,y+6+j*4,'#6e777b',1);R(c,x+27,y+4,6,15,'#9b968e');L(c,x+36,y+20,x+41,y+37,'#66636b',2)};
 const pot=(x,y)=>{P(c,[[x-12,y-18],[x+12,y-18],[x+9,y],[x-9,y]],'#ac775b');R(c,x-13,y-19,26,4,'#d3a17a');for(let i=0;i<13;i++){let xx=x+rand(x+i)*32-16,yy=y-19-rand(x+i+18)*28;L(c,x,y-18,xx,yy,'#466f4d',2);C(xx,yy,4,i%2?'#718d54':'#416d4e')}};
 const sign=(x,y,w,label,col,accent='#f2dfbb')=>{rect(x-2,y-2,w+4,32,'#bbaa91','#5d4e54');rect(x,y,w,28,col,'#6f5b57');R(c,x+2,y+2,w-4,2,'#f0dfc078');T(c,label,x+10,y+21,accent,19)};
 const awning=(x,y,w,col,alt)=>{P(c,[[x+12,y-24],[x+w-12,y-24],[x+w+8,y],[x-8,y]],col);
 for(let a=0;a<w;a+=39){const end=Math.min(w,a+19);P(c,[[x+12+a*(w-24)/w,y-23],[x+12+end*(w-24)/w,y-23],[x-8+end*(w+16)/w,y],[x-8+a*(w+16)/w,y]],alt)}
 R(c,x-8,y,w+16,3,'#4b414b');for(let a=x-8,i=0;a<x+w+8;a+=19,i++){P(c,[[a,y+3],[a+19,y+3],[a+17,y+10],[a+2,y+10]],i%2?alt:col);R(c,a+3,y+9,13,1,'#674d4b')}};
 const bulb=(x,y)=>{L(c,x,y-12,x,y,'#5c5358',2);ellipse(x,y,12,11,'#f2bf5620');ellipse(x,y,7,7,'#f9d47a40');C(x,y,4,'#ffe5a3');C(x-1,y-1,2,'#fff3c7')};
 const poster=(x,y,seed)=>{rect(x,y,15,24,'#e0cfaf','#8d7f70');R(c,x+2,y+3,11,3,seed%2?'#b36f61':'#5e8890');for(let i=0;i<4;i++)R(c,x+2,y+8+i*3,8+rand(seed+i)*3,1,'#83716b')};
 // Paved sidewalk, a darker asphalt lane and a stone cutaway, following the same grade.
 for(let x=Math.max(0,Math.floor((camX-180)/56)*56);x<Math.min(5100,camX+VW+190);x+=56){const y=G(x),z=G(x+56),seg=(lo,hi,col)=>P(c,[[x,y+lo],[x+56,z+lo],[x+56,z+hi],[x,y+hi]],col);
 seg(-25,10,'#b6a193');for(let j=0;j<3;j++){const q=-24+j*11;L(c,x,y+q,x+56,z+q,'#776c6d',1);L(c,x+((j%2)*26+5),G(x+((j%2)*26+5))+q,x+((j%2)*26+5),G(x+((j%2)*26+5))+q+11,'#7a6b70',1)}
 seg(10,15,'#d6b69a');seg(15,19,'#81766f');seg(19,70,'#555761');seg(70,76,'#c0a995');seg(76,120,'#58515c');
 L(c,x,y+19,x+56,z+19,'#d0a750',2);if(Math.floor(x/56)%2===0)L(c,x+6,y+48,x+37,z+48,'#c4a75f',2);
 for(let i=0;i<14;i++){const xx=x+rand(x+i)*54,yy=20+rand(x+30+i)*45;R(c,xx,G(xx)+yy,2,1,i%3?'#77747c':'#3f424b')}
 for(let row=0;row<3;row++)L(c,x,y+77+row*15,x+56,z+77+row*15,'#393943',1);
 }
 // Individual fronts, deep market passage and street terraces. The first shop has an actual open entrance.
 const stalls=[
 [0,348,'중앙시장','#a95f58','entry',230,'#a28b84'],
 [355,424,'한울 과일','#b65c51','fruit',294,'#ad7967'],
 [796,250,'싱싱 청과','#a97845','fruit',227,'#bca18c'],
 [1067,470,'남문수산','#456f94','fish',251,'#9caaa3'],
 [1556,425,'동해 수산','#4b8789','fish',303,'#a78c80'],
 [2000,515,'경희 반찬','#b16c57','banchan',260,'#b09b8b'],
 [2538,490,'시장 배송거점','#61837a','parcel',231,'#b7a992'],
 [3052,485,'호돌이 분식','#c18446','snack',296,'#a97363'],
 [3556,570,'우리 야채','#6b8a64','fruit',258,'#a5a28a'],
 [4145,330,'한울 슈퍼','#537c7c','parcel',245,'#b1a99e'],
 [4492,560,'시장 골목','#8c7364','exit',233,'#b19a85']
 ];
 for(const [x,w,name,col,k,h,wall] of stalls){if(!visible(x,w))continue;
 const gy=Math.min(G(x),G(x+w)),top=gy-h;
 // Terraced foundations fill the wedge between the horizontal shop floor and sloping street.
 if(G(x)>gy||G(x+w)>gy){
 const profile=[[x,G(x)],...[4100,4650].filter(z=>z>x&&z<x+w).map(z=>[z,G(z)]),[x+w,G(x+w)]];
 P(c,[[x,gy],[x+w,gy],...profile.slice().reverse().map(([a,b])=>[a,b])],'#92867d');
 c.save();c.beginPath();c.moveTo(x,gy);c.lineTo(x+w,gy);for(const [a,b] of profile.slice().reverse())c.lineTo(a,b);c.closePath();c.clip();
 for(let yy=gy+8;yy<Math.max(G(x),G(x+w));yy+=11){R(c,x,yy,w,1,'#655c60');for(let xx=x+(Math.floor(yy/11)%2)*18;xx<x+w;xx+=36)R(c,xx,yy-10,1,10,'#6c6265')}c.restore();
 }
 c.save();c.translate(0,gy);
 // Side returns provide depth rather than flat slabs.
 P(c,[[x+w,-h],[x+w+15,-h+12],[x+w+15,0],[x+w,0]],'#6f6268');
 if(k==='fish'||k==='parcel')concrete(x,-h,w,h,wall,x);else brick(x,-h,w,h,wall,x);
 R(c,x-3,-h,w+6,6,'#6d5d60');R(c,x-3,-h,w+6,2,'#d3b69a');
 R(c,x,-h+13,w,3,'#ebc59b55');
 if(k==='entry'){
  // Dark, receding covered passage under a curved market arch.
  shade(x+26,-154,w-52,154,'#3c455a','#7b6c65');
  for(let j=0;j<7;j++){const f=j/7,xx=x+27+f*111,ww=(w-54)*(1-f*.78),yy=-154+f*50;L(c,xx,yy,xx,0-f*18,'#736974',3);L(c,xx,yy,xx+ww,yy,'#93817a',3);bulb(xx+ww*.52,yy+13)}
  c.beginPath();c.moveTo(x+14,-142);c.quadraticCurveTo(x+18,-236,x+w/2,-236);c.quadraticCurveTo(x+w-18,-236,x+w-14,-142);c.lineTo(x+w-39,-142);c.quadraticCurveTo(x+w-40,-205,x+w/2,-205);c.quadraticCurveTo(x+40,-205,x+39,-142);c.closePath();c.fillStyle='#a9b1af';c.fill();c.strokeStyle='#5a626e';c.lineWidth=2;c.stroke();
  sign(x+66,-188,w-132,name,'#ded1b6','#374763');
  for(let j=0;j<3;j++){const xx=x+42+j*32;fruit(xx,-5-j*5,28,'#d89746','#597d64')}
  c.restore();continue
 }
 if(k==='exit'){concrete(x+15,-142,w-30,142,'#857e7e',x+2);for(let j=0;j<6;j++)win(x+30+j*79,-125,58,76);pot(x+30,-2);c.restore();continue}
 const upper=-h+27;for(let j=0;j<Math.floor(w/112);j++){const xx=x+21+j*109;win(xx,upper,65,Math.min(58,h-182));if(j===Math.floor(w/112)-1&&h>240)ac(xx+66,upper+23)}
 if(h>260){R(c,x+14,-195,w-28,5,'#7a6864');R(c,x+14,-197,w-28,2,'#d8b99c');}
 const signY=k==='parcel'?-170:-184;sign(x+13,signY,Math.min(w-28,k==='fruit'?w-38:273),name,k==='fruit'?'#e9d8b5':col,k==='fruit'?'#8c4238':'#f4e1c1');
 // Ground-floor recess, door jambs, shelves and a warmly lit ceiling.
 shade(x+10,-145,w-20,145,'#3b3948','#6c5752');
 R(c,x+14,-142,w-28,9,'#514653');R(c,x+16,-133,5,133,'#9e8877');R(c,x+w-21,-133,5,133,'#9e8877');
 for(let j=0;j<Math.floor((w-35)/88);j++){const xx=x+22+j*88;R(c,xx,-115,77,64,'#443c43');R(c,xx,-113,77,2,'#ba9270');for(let row=0;row<2;row++){const yy=-91+row*25;R(c,xx,yy,77,3,'#9b7e68');for(let q=0;q<6;q++){const hh=9+rand(xx+row*7+q)*12;R(c,xx+4+q*12,yy-hh,9,hh,['#bfa173','#6d8881','#b16e58','#b6a18a'][q%4]);R(c,xx+5+q*12,yy-hh,7,2,'#d9c59b')}}}
 const roofY=x>=3052&&x<4145?-122:k==='parcel'?-136:-140;awning(x+5,roofY,w-10,col,k==='fish'?'#88acbd':k==='fruit'?'#e9cfaa':k==='parcel'?'#a5b89b':'#efd39c');
 for(let j=0;j<Math.floor(w/118);j++)bulb(x+57+j*118,roofY+29);
 for(const xx of [x+9,x+w-14]){R(c,xx,roofY+8,5,-roofY-8,'#8a827d');R(c,xx+1,roofY+8,1,-roofY-8,'#d0b59b')}
 poster(x+w-23,-110,Math.floor(x));
 const vk={fruit:0,fish:1,banchan:2,parcel:3,snack:4}[k],vx=k==='fruit'?x+110:k==='fish'?x+113:k==='parcel'?x+47:x+156;
 // Each merchant is independent and animated: no figures in the scenery itself.
 const near=Math.abs(p.x-vx)<235,react=near&&active,anim=react?Math.floor(t*4):Math.floor(clock*2.5+x/89)%4;
 const showVendor=(k==='fruit'&&x===355)||(k==='fish'&&x===1067)||(k==='parcel'&&x===2538);
 if(k==='fruit'){
  for(let j=0;j<Math.floor((w-40)/86);j++){if(showVendor&&j<=1)continue;const xx=x+23+j*86;crate(xx,-1,79,24,j%2?'#557d71':'#ad874c');crate(xx,-25,79,24,j%2?'#a48a51':'#587b68');if(j%4===3){for(let q=0;q<3;q++)melon(xx+15+q*23,-59)}else fruit(xx,-49,79,['#dc923f','#bb534a','#d5b456'][j%3],j%2?'#a38848':'#608879');R(c,xx+18,-55,31,12,'#e8d5ac');T(c,j%2?'5,000':'3,000',xx+21,-47,'#7e4f43',8)}
  pot(x+w-20,-2);
 }else if(k==='fish'){
  const xx=x+(showVendor?170:27),ww=w-(showVendor?199:56);rect(xx,-52,ww,52,'#7e9da2','#4e6875');R(c,xx+2,-48,ww-4,4,'#d1d9d2');for(let j=0;j<Math.floor(ww/73);j++){const z=xx+3+j*73;foam(z,-52,69,11);for(let q=0;q<3;q++)fish(c,z+11+q*21,-65,q%2?1:-1,.72)}
  if(x===1556){rect(x+w-96,-102,73,65,'#83afb3','#587b85');shade(x+w-93,-98,67,58,'#97c4c5','#44798a');for(let j=0;j<3;j++)fish(c,x+w-80+j*18,-65+Math.sin(clock*1.2+j)*5,1,.5)}
  foam(x+w-80,-1,58,26);
 }else if(k==='banchan'){
  const xx=x+25,ww=w-50;rect(xx,-48,ww,48,'#acaba0','#6a6c70');R(c,xx+4,-44,ww-8,3,'#e1d5bb');R(c,xx-3,-53,ww+6,6,'#d5d6cd');
  for(let j=0;j<Math.floor(ww/43);j++)tray(xx+4+j*43,-54,39,['#b15c44','#778b5d','#cda66c','#967858','#cf995a'][j%5]);L(c,xx,-82,xx+ww,-82,'#bac6c4',2);L(c,xx,-82,xx,-54,'#acb2b2',2);L(c,xx+ww,-82,xx+ww,-54,'#acb2b2',2);
 }else if(k==='snack'){
  const xx=x+35,ww=w-70;rect(xx,-53,ww,53,'#b16b53','#644b4c');R(c,xx+4,-48,ww-8,3,'#d39e73');tray(xx+4,-56,96,'#ca694a');tray(xx+110,-56,100,'#c8a05c');for(let j=0;j<8;j++)L(c,xx+127+j*8,-65,xx+133+j*8,-84,'#e1c399',2);for(let j=0;j<4;j++){const q=(clock*.45+j*.25)%1;ellipse(xx+40+j*12+Math.sin(clock+j)*5,-66-q*34,5+q*6,3+q*6,'rgba(237,224,197,'+(.22*(1-q))+')')}
 }else{for(let j=0;j<5;j++){if(showVendor&&(j===0||j===1))continue;const xx=x+24+j*62;box(xx,0,56,32+j%2*11);if(j%2===1)box(xx,-43,56,28)}}
 // Vendor rendered after the displays, on an open working apron at street level.
 if(showVendor){
  const working=react&&((k==='fruit'&&(n===1||n===2))||(k==='fish'&&(n===4||n===5))||(k==='parcel'&&(n===8||n===9)));
  const move=working?Math.sin(t*Math.PI)*8:0,px=vx+move;
  ellipse(px,-1,23,3,'#44333c55');
  const tossing=k==='fruit'&&n===1&&active&&t>.23&&t<.61;
  api.vendor(vk,k==='fruit'?vx:px,k==='fruit'?-14:0,tossing?Math.min(2,Math.floor((t-.23)/.38*3)):working?Math.min(2,Math.floor(t*3)):anim,1,tossing?'reaction':working?'work':'idle');
 }
 c.restore();
 }
 // Poles, overhead cables, market alley signs and balcony planters.
 for(let x=340;x<5000;x+=680)if(visible(x,680)){const y=G(x),z=G(x+680);for(let j=0;j<2;j++){L(c,x,y-330+j*9,x+340,(y+z)/2-309+j*9,'#4a4652',2);L(c,x+340,(y+z)/2-309+j*9,x+680,z-330+j*9,'#4a4652',2)}R(c,x-6,y-343,12,343,'#82777b');R(c,x-4,y-342,3,342,'#b6a79b');R(c,x-12,y-310,24,6,'#5a555e');for(let j=0;j<4;j++)P(c,[[x-5,y-65+j*14],[x+6,y-72+j*14],[x+6,y-65+j*14],[x-5,y-58+j*14]],'#e0b64e');poster(x-6,y-133,x)}
 for(let x=520;x<4900;x+=920)if(visible(x,70)){const y=G(x);bollard(x,y+18)}
 // Interaction layer: independent moving goods, vehicles and usable platforms.
 if(visible(245,90)){crate(245,0,75,35,'#b68b42')}
 if(visible(493,200)){crate(493,0,68,40,'#638679');crate(561,0,73,75,'#c59a4b');fruit(625,0,52,'#d89948','#578273')}
 if(visible(820,220)){for(let i=0;i<7;i++){let x=820+i*14+(active&&n===2?t*110:0);apple(x,-7-Math.abs(Math.sin(i+4*t))*4,7,'#e69c46')}}
 if(visible(1110,200)){if(n<3||n===3&&!p.board&&(!active||t<.25))kick(1110,0,'#688b80',-.06);kick(1188,0,'#ad6d61',-.95)}
 if(p.board){kick(p.x+6,p.y+9,'#688b80',p.boardTilt||0)}else if(n===5&&active&&t>=.22){const q=Math.min(1,(t-.22)/.78);kick(1666+q*118,0,'#688b80',q*.9)}else if(n>=6&&visible(1784,90))kick(1784,0,'#688b80',.9);
 if(visible(1420,120)){foam(1420,-32,78,49);foam(1430,-81,60,20)}
 if(visible(1750,200)){foam(1710,0,69,24);if(n!==5||!active)fish(c,1755,-12,1,1.4)}
 if(visible(1940,240)){ellipse(2045,3,100,9,'#71969eaa');for(let i=0;i<8;i++)R(c,1970+i*21,1,13,1,'#c6d4cc');if(n===6&&active){for(let i=0;i<5;i++)ellipse(p.x+(i-2)*9,2+Math.sin(t*15+i)*5,4,1,'#bcd0cd99')}}
 if(visible(2350,170)){const x=2350+(n===7&&active?Math.sin(t*Math.PI)*30:0);ellipse(x-55,0,23,3,'#44333c55');api.vendor(2,x-55,-12,n===7&&active?Math.min(2,Math.floor(t*3)):Math.floor(clock*2)%4,-1,n===7&&active?'work':'idle');tray(x+15,-78,68,'#ae6755')}
 if(visible(2605,160))for(let i=0;i<3;i++){const x=2605+i*48;foam(x,0,46,26+i*12)}
 if(visible(2910,210)){scooter(c,2920,13);kick(2990,0,'#b18a57',-.7)}
 if(visible(3226,150)){R(c,3230,-84,5,84,'#555d65');R(c,3345,-84,5,84,'#555d65');R(c,3226,-89,127,9,'#a58c71');box(3240,-89,55,25);if(n===10&&active)api.vendor(3,3365,0,Math.floor(t*3),-1,'work')}
 if(visible(3460,625)){crate(3460,0,55,32,'#a68d56');crate(3515,0,55,64,'#6c8c72');crate(3570,0,55,94,'#c39855');R(c,3625,-122,460,7,'#51565b');R(c,3625,-122,460,2,'#c1b2a0');for(let x=3640;x<4075;x+=60){R(c,x,-115,5,115,'#72767a');L(c,x,-110,x+24,-83,'#777777',3)}}
 if(visible(4085,120))crate(4085,G(4085),60,35,'#b28e52');
 if(visible(4420,180)){const y=G(4420);box(4420,y,90,34);box(4428,y-34,75,29);kick(4550,G(4550),'#6d8c99',-.8)}
 // Deterministic airborne props: exact same positions in the game and the scrub viewer.
 const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.max(0,Math.min(1,t));
 const arc=(a,b,u,h)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-Math.sin(Math.PI*u)*h];
 const orange=(x,y)=>apple(x,y,8,'#e9993c');
 if(n===1&&active&&t>=.28&&t<.92){
  if(t<.70){const q=clamp((t-.28)/.42),[x,y]=arc([490,-104],[684,-65],q,104);orange(x,y)}
  else {const q=clamp((t-.70)/.22);orange(p.x+19,p.y-65-q*9)}
 }
 if((n===5||n===6)&&active){
  const origin=n===5?1740:2040,impact=n===5?.70:.52;
  for(let i=0;i<7;i++){
   const start=.12+i*.027;if(t<start)continue;const q=clamp((t-start)/(impact-start));
   const contact=[(n===5?1810:2056)+35,-152+(i-3)*4];
   let x,y,angle;
   if(t<impact){[x,y]=arc([origin+(i-3)*12,-48],contact,q,45+i*5);angle=q*1.7+i*.32}
   else{const u=clamp((t-impact)/(1-impact));x=contact[0]+(90+i*19)*u;y=contact[1]-Math.sin(Math.PI*u)*(105+i*8)+u*70;angle=i*.4+u*6.3;}
   c.save();c.translate(x,y);c.rotate(angle);fish(c,0,0,i%2?1:-1,.8+i*.07);c.restore();
   if(t>=impact&&t<impact+.08){L(c,x-9,y-9,x-22,y-17,'#fff1cc',2);L(c,x-13,y+4,x-28,y+7,'#fff1cc',2)}
  }
 }
 // Banchan stays suspended over the same checkpoint while the next question is answered.
 if((n===7&&active&&t>=.28)||n===8){
  const colors=['#bf5745','#719550','#dcac61','#b59068','#a76547','#8da958'];
  for(let i=0;i<9;i++){
   const end=[2500+(i-4)*13,-142-Math.sin(i*1.9)*19];let x,y;
   if(n===7){const q=clamp((t-.28)/.72);[x,y]=arc([2270+i*4,-82],end,q,72+i*3)}
   else if(!active){x=end[0];y=end[1]}
   else{const q=clamp((t-i*.026)/.70);if(q>=1)continue;[x,y]=arc(end,[p.x+15,p.y-76],q,10)}
   c.save();c.translate(x,y);c.rotate(i*.85+t*4);rect(-5,-3,10,6,colors[i%colors.length],'#62494b');R(c,-3,-2,5,1,'#f4cc83');c.restore()
  }
 }
 // Pigeons scatter out of the player's backflip path. Feet stay on the awning until takeoff.
 const pigeon=(x,y,q,dir)=>{c.save();c.translate(x,y);c.scale(dir,1);const w=Math.sin(q*Math.PI*2);ellipse(0,0,10,6,'#7c8595');ellipse(5,-4,5,5,'#a3a9b3');P(c,[[9,-4],[15,-2],[9,0]],'#c7a66f');P(c,[[-2,0],[-15,-5-w*16],[-9,4],[3,2]],'#b6bbc2');L(c,-5,3,-9,7,'#515569',2);C(7,-5,1.3,'#292a34');c.restore()};
 if(n<=13&&visible(4020,170)){
  for(let i=0;i<6;i++){const start=.13+i*.033,u=n===13&&active?clamp((t-start)/.75):0;
   if(u===0)pigeon(4035+i*19,-129,0,i%2?1:-1);
   else if(u<1)pigeon(4035+i*19+(i%2?1:-1)*(85+i*16)*u,-129-(100+i*20)*u,clock*6+i*.21,i%2?1:-1);
  }
 }

 },
};
