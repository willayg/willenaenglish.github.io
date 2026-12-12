/* Shared walking / review scene renderer. New mission-specific scene geometry,
not a new quiz, opening, scoring, launch or map engine. Both live and designer use this. */
window.createReviewWalkLab=async function(id,art){
 const rows=window.ExamTrapReviewData[id],girl=id==='y5';if(!rows)throw Error('Unknown review route');
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),cbd=window.build_bus_chase(canvas).scenery;await cbd.init();
 const rig=girl?await window.EXAM_YERIN_BUS_POSES.build(art.getFrames('girlBag'),art):null;
 const girlFrames=rig?.frames||[],boyFrames=art.getFrames('boyBag'),boySeq=art.metadata('boy').sequences.boyBag;
 // Somin has an independent 48px full-body sprite set: bob, round glasses,
 // navy school cardigan, pleated skirt and ochre backpack. No Yerin recolour.
 function buildSomin(){
  const frames=[],sequences={idle:[0,1],walk:[2,3,4,5,6,7,8,9],worry:[10,11]};
  for(let i=0;i<12;i++){
   const cv=document.createElement('canvas');cv.width=cv.height=96;const a=cv.getContext('2d');a.scale(2,2);a.imageSmoothingEnabled=false;
   const ink='#33353e',skin='#e1ad8b',light='#f2c9a8',shade='#b97d6d',hair='#463b3b',hi='#6d504a',navy='#46536c',navyHi='#687a91',skirt='#4b5269',sock='#e4dfd0';
   const r=(x,y,w,h,k)=>{a.fillStyle=k;a.fillRect(Math.round(x),Math.round(y),w,h)};
   const poly=(v,k)=>{a.fillStyle=k;a.beginPath();v.forEach(([x,y],j)=>j?a.lineTo(Math.round(x),Math.round(y)):a.moveTo(Math.round(x),Math.round(y)));a.closePath();a.fill()};
   const line=(x,y,X,Y,w,k)=>{a.strokeStyle=k;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke()};
   const walking=i>=2&&i<=9,phase=(i-2)*Math.PI/4,s=walking?Math.sin(phase):0,bob=walking&&i%4===0?1:0;
   const leg=(hip,foot,lift,far)=>{const k=far?'#b98f7d':skin,mid=(hip+foot)/2;line(hip,33+bob,mid,39-lift,5,ink);line(hip,33+bob,mid,39-lift,3,k);line(mid,39-lift,foot,43-lift,5,ink);line(mid,39-lift,foot,43-lift,3,sock);r(foot-2,43-lift,7,3,ink);r(foot-1,43-lift,6,1,'#6b6970')};
   leg(21,23-6*s,walking?Math.max(0,-Math.cos(phase))*3:0,true);
   leg(27,25+6*s,walking?Math.max(0,Math.cos(phase))*3:0,false);
   a.save();a.translate(0,bob);
   // Backpack is behind body, straps and front arms are separate silhouettes.
   poly([[13,20],[19,19],[22,25],[19,34],[10,33],[9,25]],ink);poly([[13,21],[18,21],[20,26],[18,32],[11,32],[11,25]],'#b89a64');r(11,25,6,5,'#c8ad79');r(12,29,5,1,'#8b7658');
   poly([[18,21],[27,20],[32,24],[30,32],[17,32],[15,25]],ink);
   poly([[19,22],[26,21],[30,25],[28,31],[18,31],[17,25]],navy);r(19,23,2,7,navyHi);r(27,25,2,5,'#39465d');
   poly([[21,20],[26,20],[25,26],[22,25]],'#eee8dc');poly([[23,23],[25,23],[26,28],[24,29]],'#a76c71');r(17,22,2,8,'#ad925f');
   poly([[17,31],[29,31],[33,36],[15,36]],ink);poly([[18,32],[28,32],[31,35],[17,35]],skirt);r(21,33,1,3,'#788095');r(27,33,1,3,'#343b50');
   const arm=walking?-s*4:i>=10?-5:0;
   line(28,24,31+arm,28,5,ink);line(28,24,31+arm,28,3,navyHi);line(31+arm,28,32+arm,32+(i>=10?-7:0),4,skin);r(31+arm,31+(i>=10?-7:0),3,2,light);
   r(22,17,5,5,shade);
   // Short blunt bob and small round glasses, unlike Yerin's longer hair.
   poly([[14,10],[16,5],[22,3],[29,4],[34,8],[35,15],[34,21],[29,22],[28,18],[19,22],[15,19]],ink);
   poly([[15,10],[18,6],[23,5],[29,6],[33,10],[33,18],[30,20],[18,20],[16,16]],hair);
   poly([[20,9],[29,8],[33,12],[32,17],[28,20],[22,19],[19,16]],skin);r(27,10,4,5,light);r(29,16,3,2,light);r(23,18,5,1,shade);
   poly([[17,9],[21,5],[28,5],[32,8],[31,10],[25,9],[22,12],[20,17],[18,16]],hair);
   r(20,6,7,1,hi);r(18,9,2,5,hi);r(18,16,2,4,'#5e4945');r(23,9,3,1,'#8c6559');
   r(25,12,4,4,ink);r(26,13,2,2,'#d3c4b5');r(30,12,4,4,ink);r(31,13,2,2,'#d3c4b5');r(29,13,2,1,ink);r(26,13,1,2,'#3b3439');r(32,13,1,2,'#3b3439');r(29,17,i>=10?2:3,1,'#9e6664');
   a.restore();frames.push(cv);
  }return {frames,sequences}
 }
 const somin=girl?buildSomin():{frames:[],sequences:{}},friendFrames=somin.frames;
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
 const nodes=girl?[160,260,425,570,720,880,1040,1080,1120,1170,1350,1520,1660,1750,1800,1860]:[2980,2820,2680,2520,2380,2220,2080,1930,1790,1640,1490,1320,1160,930,720,530];
 const routes=rows.map((r,i)=>({kind:r[7],label:r[0],title:r[0],x:nodes[i+1],y:0,ms:girl?(r[7]==='bench'?1900:2500):i===0?4200:2600}));
 const checkpoints=nodes.map((x,i)=>({x:i===0&&!girl?4550:x,y:0,title:rows[i]?.[0]||'Mission complete',f:0}));
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}, L=(x,y,x2,y2,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}, E=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}, T=(v,x,y,col,size=15)=>{g.fillStyle=col;g.font='bold '+size+'px system-ui';g.fillText(v,x,y)};
 function schoolBuilding(x,y,w){R(x,y,w,245,'#ceb69b');R(x,y-7,w,9,'#8f8e83');R(x+9,y+9,w-18,5,'#e1d0b0');for(let row=0;row<3;row++)for(let i=0;i<Math.floor(w/59);i++){const xx=x+12+i*59,yy=y+25+row*64;R(xx,yy,42,39,'#6c8997');R(xx+3,yy+3,36,4,'#b6cbd0');L(xx+21,yy+4,xx+21,yy+38,'#a5b9bc',2)}R(x+w*.68,y+163,85,82,'#5b7380');R(x+w*.68-12,y+152,109,13,'#e9d6b6');T('중학교',x+w*.68+8,y+145,'#526672',17)}
 function bench(x){R(x,-24,102,7,'#ad8059');R(x,-49,102,9,'#c09768');for(const q of [8,88]){R(x+q,-19,6,19,'#546167');R(x+q,-40,5,16,'#546167')}}
 function campus(x0,w,clock){R(x0,-550,w,690,'#b8d7e0');for(let i=0;i<Math.ceil(w/155);i++){const x=x0+i*155,h=105+i*43%145;R(x,-h-70,115,h,'#aabdc4');for(let j=0;j<5;j++)for(let k=0;k<4;k++)R(x+9+k*23,-h-60+j*18,13,9,'#c7d8da')}R(x0,-65,w,65,'#b0bc98');schoolBuilding(x0+Math.max(28,w-970),-245,Math.min(850,w-55));R(x0,0,w,105,'#d4c7a7');R(x0,2,w,4,'#eee2c4');for(let x=x0;x<x0+w;x+=46)R(x+2,53,31,2,'#c4b594');
  if(w>1000){R(x0+460,-56,490,52,'#b48a6e');R(x0+477,-48,456,38,'#789c72');L(x0+702,-48,x0+702,-10,'#f0edcf',2);E(x0+702,-29,27,12,'#91ae83');for(const a of [486,909]){L(x0+a,-60,x0+a,-18,'#e9e6d7',3);L(x0+a,-60,x0+a+22,-60,'#e9e6d7',3)}const q=x0+560+(clock*24)%270;cbd.person(g,'student',q,-13,0,false,'walk',clock,70);cbd.person(g,'student',x0+820-(clock*19)%190,-18,0,true,'walk',clock,66);E(q+18,-11,5,5,'#f2ead6');for(const a of [1000,1160,1340,1530])cbd.tree(g,x0+a,-13,a);bench(x0+1070);R(x0+860,-102,110,76,'#829694');R(x0+866,-95,98,62,'#eee1bf');T('학교 생활 수칙',x0+874,-78,'#586766',12);for(let a=0;a<4;a++)R(x0+876,-67+a*9,67,2,'#a4a395')}
  for(const a of [65,220,w-100])cbd.tree(g,x0+a,-8,a);for(let x=x0+10;x<x0+Math.min(w,350);x+=25){R(x,-48,3,42,'#7c9295');R(x,-49,25,3,'#aebfc1')}R(x0+95,-102,91,26,'#cfd8cc');T('정문',x0+122,-83,'#425b62',15);
  for(let i=0;i<4;i++){const x=x0+((clock*13+i*180)%Math.max(1,w));if(Math.abs(x-(girl?nodes[0]:nodes.at(-1)))>70)cbd.person(g,i%2?'commuter':'officeWoman',x,-8,0,false,'walk',clock+i,64)}
 }
 // A different neighbourhood, not a modified CBD tile. Cache static artwork
 // in small tiles, while using existing shared trees, shops, vehicles and NPCs.
 const residentialTiles=[];
 function residentialBackdrop(){
  const start=-650,end=3820,top=-575,bottom=160;
  function draw(a){
   const r=(x,y,w,h,k)=>{a.fillStyle=k;a.fillRect(x,y,w,h)},l=(x,y,X,Y,k,w=1)=>{a.strokeStyle=k;a.lineWidth=w;a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke()},e=(x,y,rx,ry,k)=>{a.fillStyle=k;a.beginPath();a.ellipse(x,y,rx,ry,0,0,Math.PI*2);a.fill()},txt=(v,x,y,k,size=15)=>{a.fillStyle=k;a.font='bold '+size+'px system-ui';a.fillText(v,x,y)};
   const sky=a.createLinearGradient(0,top,0,0);sky.addColorStop(0,'#a3c9df');sky.addColorStop(1,'#e9e6d3');r(start,top,end-start,bottom-top,sky);
   for(let i=0;i<16;i++){const x=-700+i*300,h=170+i*71%165;r(x,-h-65,210,h,'#b8cbd0');r(x+188,-h-65,22,h,'#a3bac2');for(let y=-h-48;y<-90;y+=28)for(let k=0;k<5;k++)r(x+13+k*36,y,23,13,'#a3b9c0')}
   for(let i=0;i<22;i++)e(-550+i*215,-79,150,57+i*23%32,'#a2b9a3');
   // Korean slab towers with painted central bands, stacked balconies and 동 numbers.
   for(let i=0;i<8;i++){const x=870+i*348,w=225+i%3*13,h=415+i*67%120,y=-h-50,tone=['#e0d7c7','#d6d3c8','#e0d7ca'][i%3];
    r(x,y,w,h,tone);r(x+w-27,y,27,h,'#a9aca8');r(x+3,y-6,w-6,8,'#ebe1ce');r(x+w*.41,y+9,w*.17,h-9,['#adaaa4','#a4adab','#acaaa1'][i%3]);r(x+w*.40,y-19,w*.20,18,'#b6b8ae');
    for(let yy=y+39;yy<-103;yy+=42){for(const dx of [14,65,w-109,w-60]){r(x+dx,yy,37,26,'#718997');r(x+dx+3,yy+3,14,20,'#bdcdd0');r(x+dx+21,yy+3,13,20,'#95acb6');r(x+dx-3,yy+26,43,4,'#b7b8ae');r(x+dx-1,yy+30,40,3,'#939d9e');l(x+dx+18,yy+2,x+dx+18,yy+25,'#647b85');if((yy+dx+i)%5===0)r(x+dx+22,yy+18,10,7,'#e6d6b4')}r(x+8,yy+35,w-38,2,'#c4c2b8');r(x+w*.46,yy+7,10,16,'#81969e')}
    txt(String(101+i),x+15,y+28,'#748b95',23);txt(String(101+i)+'동',x+12,-135,'#7b8e94',17);
   }
   r(start,-94,end-start,91,'#a2b094');
   // Stone estate walls interrupted by actual gate and local shop openings.
   for(const [lo,hi] of [[870,1440],[1770,2100],[2290,2390],[2565,2805],[3090,3820]]){
    for(let x=lo;x<hi;x+=21){e(x+8,-77,23,21+Math.abs(x*7)%10,'#77936d');e(x+4,-84,17,14,'#9aaf82')}
    r(lo,-63,hi-lo,60,'#b4b5ac');r(lo,-66,hi-lo,6,'#dad9ca');r(lo,-8,hi-lo,5,'#989e97');
    for(let y=-56,row=0;y<-10;y+=14,row++){l(lo,y,hi,y,'#969e97');for(let x=lo+(row%2)*22;x<hi;x+=44)l(x,y,x,Math.min(-9,y+14),'#969e97')}
    for(let x=lo;x<hi;x+=174){r(x,-72,10,69,'#a2a9a0');r(x-3,-76,16,5,'#d5d8c9')}
   }
   for(const [x,name] of [[1450,'가람아파트'],[2805,'한빛아파트']]){
    r(x,-8,240,8,'#c0c7bb');r(x+4,-88,15,88,'#a7afa8');r(x+225,-88,15,88,'#9ca6a0');r(x-1,-94,250,12,'#d4d5c6');r(x+63,-82,116,20,'#8a9b95');txt(name,x+78,-67,'#f6f3e7',14);
    r(x+167,-53,52,47,'#d3cabe');r(x+172,-48,42,21,'#748d99');r(x+171,-22,43,15,'#c3bbaa');r(x+24,-5,117,5,'#6b827b');l(x+132,-8,x+132,-37,'#677d80',5);l(x+132,-37,x+39,-37,'#ede0bd',5);for(let j=0;j<5;j++)l(x+45+j*17,-37,x+53+j*17,-37,'#b9826a',5);
   }
   r(start,-14,end-start,41,'#c9cec1');for(let x=start;x<end;x+=32){l(x,-14,x,24,'#aeb9ae');l(x+2,4,x+28,4,'#d5d8cc')}
   r(start,15,end-start,5,'#d4b86d');for(let x=start;x<end;x+=12)r(x,16,2,3,'#ac9558');
   r(start,25,end-start,5,'#e4e0d0');r(start,30,end-start,130,'#687780');r(start,31,end-start,3,'#aab7b4');r(start,102,end-start,58,'#5d7077');
   for(let x=start;x<end;x+=130)r(x,77,66,3,'#d8dbcb');
   for(const x of [925,1125,1370,1740,2000,2340,2615,2780,3100,3315,3590])cbd.tree(a,x,-15,x);
   for(const x of [1030,1840,2660,3210]){r(x,-24,85,18,'#a0a79c');r(x-3,-25,91,4,'#d5d7ca');for(let j=0;j<6;j++)e(x+8+j*13,-26,12,9+j%3,'#87a17b')}
   // Low-rise neighbourhood retail (not a high street of CBD storefronts).
   cbd.shop(a,1490,165,'카페',0,-104,0);cbd.shop(a,2110,180,'편의점',1,-101,1);
   for(const [x,y] of [[1250,-75],[1950,-65],[2700,-72]]){r(x,y,4,-y-14,'#77878b');r(x-4,y-14,46,14,'#608595');txt('주차금지',x+1,y-3,'#f2ebd7',9)}
   cbd.shelter(a,2940,2);r(2888,-157,138,20,'#d8e3df');txt('한빛아파트 정류장',2894,-143,'#40596b',11);
  }
  for(let x=start;x<end;x+=850){const tile=document.createElement('canvas');tile.width=Math.min(850,end-x);tile.height=bottom-top;const a=tile.getContext('2d');a.translate(-x,-top);draw(a);residentialTiles.push({x,tile,top})}
 }
 if(!girl)residentialBackdrop();
 function street(left,right,clock,n,t){
  for(const {x,tile,top} of residentialTiles)if(x+tile.width>=left&&x<=right)g.drawImage(tile,x,top);
  // Place the actual visual referents beside the relevant dialogue checkpoints.
  if(left<2600&&right>2300){for(let x=2400;x<2550;x+=17)R(x,12,10,98,'#e2e5df');
   for(const x of [2388,2556]){R(x,-124,5,124,'#657780');R(x-7,-131,20,42,'#32454e');E(x+3,-121,6,6,n<=3?'#e08c77':'#6b7e7c');E(x+3,-100,6,6,n>=4?'#83c699':'#667975')}
   if(n>=4&&n<=5){for(let i=0;i<2;i++)cbd.person(g,i?'commuter':'officeWoman',2435+i*43,-5+((clock*13+i*30)%80),0,false,'walk',clock+i,86)}}
  
  if(left<2010&&right>1820){R(1910,-126,5,126,'#829298');R(1848,-151,130,25,'#658d98');T('← 중학교',1860,-133,'#fff2d3',15)}
  if(left<1800&&right>1490){cbd.person(g,'businessman',1630,-8,0,false,'idle',clock,100);R(1661,-59,7,10,'#e6ddd1')}
  for(let x=Math.floor(left/520)*520;x<right+520;x+=520){const q=x+((clock*26)%520);if(q>870&&(q<2230||q>2580))cbd.drawTrafficCar(g,{x:q,color:'#b1c1c4',kind:'sedan'},84,.85,1,clock)}
  campus(0,870,clock);for(const [x,k,dir] of [[1070,'grandma',false],[1890,'commuter',true],[2730,'officeWoman',false]])cbd.person(g,k,x+Math.sin(clock*.18+x)*35,-12,0,dir,'walk',clock,90);
 }
 function loc(n,t){n=clamp(n,0,15);const q=nodes[n],next=nodes[Math.min(15,n+1)];return {x:mix(q,next,sm(t)),y:0}}
 function frame(set,seq,act,t){const ids=seq?.[act]||seq?.idle||[0];return set[ids[Math.floor(t*ids.length)%ids.length]]||set[0]}
 function drawPair(x,y,moving,clock){const d=girl?1:-1,k=moving?'walk':'idle';if(girl){const seq=rig.sequences,act=moving?'walk':'balance';cbd.drawAtlas(g,frame(girlFrames,seq,act,clock*(moving?1.6:.4)),x,y,110,false);cbd.drawAtlas(g,frame(friendFrames,somin.sequences,moving?'walk':clock%5<2?'worry':'idle',clock*(moving?1.25:.5)+.45),x-78,y+8,104,false)}else{cbd.drawAtlas(g,frame(boyFrames,boySeq,moving?(boySeq.walk?'walk':'run'):'idle',clock*(moving?1.4:.2)),x,y,112,true);cbd.person(g,'student',x+79,y+8,0,true,k,clock+.32,108)}}
 function inBus(n,t){return !girl&&n===0&&t<.46}
 function liftCamera(n,t){if(inBus(n,t))return {x:4680,y:0};const q=loc(n,t);return {x:q.x+(girl?12:-12),y:0}}
 function render(o){const n=clamp(o.stage||0,0,15),t=o.animate&&!o.wrong?clamp(o.phase||0):0,clock=o.clock||0;canvas.width=Math.max(1,Math.round(o.width));canvas.height=Math.max(1,Math.round(o.height));g.imageSmoothingEnabled=false;R(0,0,canvas.width,canvas.height,'#b8d7e0');const z=o.scale||1;g.setTransform(z,0,0,z,-o.x*z,-o.y*z);
 if(inBus(n,t)){cbd.interior(g,13,t,{travel:40+Math.min(t,.30)*120,open:t>.26,customPassengers:true,accepted:true});const xx=mix(4550,4810,sm(clamp(t/.46)));if(o.actor!==false)drawPair(xx,0,t>.05,clock);R(4600,-231,155,22,'#334d5b');T('다음 정류장입니다',4610,-215,'#f2ce7d',13)}
 else{const left=o.x,right=left+o.width/z;if(girl)campus(0,2250,clock);else street(left,right,clock,n,t);const q=loc(n,t);if(!girl&&n===0)cbd.bus(g,3020+Math.max(0,t-.65)*500,t<.75,clock,{});if(o.actor!==false)drawPair(q.x,q.y+(girl?0:-12),o.animate&&!o.wrong&&n<15&&t<.94,clock)}
 if(!girl&&n===0&&o.animate&&Math.abs(t-.46)<.10){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-Math.abs(t-.46)/.10;R(0,0,canvas.width,canvas.height,'#111a20');g.globalAlpha=1}
 return canvas}
 const assets=girl?['reviewYerin','reviewSomin']:['boyBag'];
 return {metadata:()=>({artRevision:girl?'Schoolyard review · Somin v2':'Residential neighbourhood · apartment walls v2',width:girl?2250:5200,height:660,top:-540,roomHeight:450,checkpoints,routes,assets,sequences:girl?{reviewYerin:rig.sequences,reviewSomin:somin.sequences}:{boyBag:boySeq},floorLabels:[],school:false,animationFPS:{}}),getFrames:k=>k==='reviewYerin'?girlFrames:k==='reviewSomin'?friendFrames:k==='boyBag'?boyFrames:[],duration:(n,wrong)=>wrong?850:routes[n]?.ms||1600,liftCamera,render,inBus,ambience:(n,t)=>inBus(n,t)?'bus-cabin':girl||n>=12?'review-yard':'review-street',dialogue:(n)=>rows[n],};
};