/* Shared walking / review scene renderer. New mission-specific scene geometry,
not a new quiz, opening, scoring, launch or map engine. Both live and designer use this. */
window.createReviewWalkLab=async function(id,art){
 const rows=window.ExamTrapReviewData[id],girl=id==='y5';if(!rows)throw Error('Unknown review route');
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),cbd=window.build_bus_chase(canvas).scenery;await cbd.init();
 const rig=girl?await window.EXAM_YERIN_BUS_POSES.build(art.getFrames('girlBag'),art):null;
 const girlFrames=rig?.frames||[],boyFrames=art.getFrames('boyBag'),boySeq=art.metadata('boy').sequences.boyBag;
 const friendFrames=girlFrames.map(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const t=c.getContext('2d');t.drawImage(im,0,0);const d=t.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const [r,bg,b,a]=d.data.slice(i,i+4);if(a&&r<95&&bg<85&&b<90&&i/4/c.width<c.height*.45){d.data[i]=Math.min(255,r+32);d.data[i+1]=Math.min(255,bg+13);d.data[i+2]=Math.max(0,b-5)}}t.putImageData(d,0,0);return c});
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
 function street(left,right,clock,n,t){
  cbd.street(g,left,right);
  // Place the actual visual referents beside the relevant dialogue checkpoints.
  if(left<2600&&right>2300){for(let x=2400;x<2550;x+=17)R(x,12,10,98,'#e2e5df');
   for(const x of [2388,2556]){R(x,-124,5,124,'#657780');R(x-7,-131,20,42,'#32454e');E(x+3,-121,6,6,n<=3?'#e08c77':'#6b7e7c');E(x+3,-100,6,6,n>=4?'#83c699':'#667975')}
   if(n>=4&&n<=5){for(let i=0;i<2;i++)cbd.person(g,i?'commuter':'officeWoman',2435+i*43,-5+((clock*13+i*30)%80),0,false,'walk',clock+i,86)}}
  if(left<2320&&right>2100)cbd.shop(g,2110,180,'편의점',1,-116,1);
  if(left<2010&&right>1820){R(1910,-126,5,126,'#829298');R(1848,-151,130,25,'#658d98');T('← 중학교',1860,-133,'#fff2d3',15)}
  if(left<1800&&right>1490){cbd.shop(g,1490,165,'카페',0,-112,0);cbd.person(g,'businessman',1630,-8,0,false,'idle',clock,100);R(1661,-59,7,10,'#e6ddd1')}
  for(let x=Math.floor(left/520)*520;x<right+520;x+=520){const q=x+((clock*26)%520);if(q>870&&(q<2230||q>2580))cbd.drawTrafficCar(g,{x:q,color:'#b1c1c4',kind:'sedan'},84,.85,1,clock)}
  campus(0,870,clock);cbd.shelter(g,2940,2);R(2910,-157,106,20,'#d8e3df');T('다음 정류장',2920,-143,'#40596b',11);
 }
 function loc(n,t){n=clamp(n,0,15);const q=nodes[n],next=nodes[Math.min(15,n+1)];return {x:mix(q,next,sm(t)),y:0}}
 function frame(set,seq,act,t){const ids=seq?.[act]||seq?.idle||[0];return set[ids[Math.floor(t*ids.length)%ids.length]]||set[0]}
 function drawPair(x,y,moving,clock){const d=girl?1:-1,k=moving?'walk':'idle';if(girl){const seq=rig.sequences,act=moving?'walk':'balance';cbd.drawAtlas(g,frame(girlFrames,seq,act,clock*(moving?1.6:.4)),x,y,110,false);cbd.drawAtlas(g,frame(friendFrames,seq,act,clock*(moving?1.6:.4)+.45),x-78,y+8,104,false)}else{cbd.drawAtlas(g,frame(boyFrames,boySeq,moving?(boySeq.walk?'walk':'run'):'idle',clock*(moving?1.4:.2)),x,y,112,true);cbd.person(g,'student',x+79,y+8,0,true,k,clock+.32,108)}}
 function inBus(n,t){return !girl&&n===0&&t<.46}
 function liftCamera(n,t){if(inBus(n,t))return {x:4680,y:0};const q=loc(n,t);return {x:q.x+(girl?12:-12),y:0}}
 function render(o){const n=clamp(o.stage||0,0,15),t=o.animate&&!o.wrong?clamp(o.phase||0):0,clock=o.clock||0;canvas.width=Math.max(1,Math.round(o.width));canvas.height=Math.max(1,Math.round(o.height));g.imageSmoothingEnabled=false;R(0,0,canvas.width,canvas.height,'#b8d7e0');const z=o.scale||1;g.setTransform(z,0,0,z,-o.x*z,-o.y*z);
 if(inBus(n,t)){cbd.interior(g,13,t,{travel:40+Math.min(t,.30)*120,open:t>.26,customPassengers:true,accepted:true});const xx=mix(4550,4810,sm(clamp(t/.46)));if(o.actor!==false)drawPair(xx,0,t>.05,clock);R(4600,-231,155,22,'#334d5b');T('다음 정류장입니다',4610,-215,'#f2ce7d',13)}
 else{const left=o.x,right=left+o.width/z;if(girl)campus(0,2250,clock);else street(left,right,clock,n,t);const q=loc(n,t);if(!girl&&n===0)cbd.bus(g,3020+Math.max(0,t-.65)*500,t<.75,clock,{});if(o.actor!==false)drawPair(q.x,q.y+(girl?0:-12),o.animate&&!o.wrong&&n<15&&t<.94,clock)}
 if(!girl&&n===0&&o.animate&&Math.abs(t-.46)<.10){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-Math.abs(t-.46)/.10;R(0,0,canvas.width,canvas.height,'#111a20');g.globalAlpha=1}
 return canvas}
 const assets=girl?['reviewYerin','reviewFriend']:['boyBag'];
 return {metadata:()=>({artRevision:'Quiet review walk · shared scene v1',width:girl?2250:5200,height:660,top:-540,roomHeight:450,checkpoints,routes,assets,sequences:girl?{reviewYerin:rig.sequences,reviewFriend:rig.sequences}:{boyBag:boySeq},floorLabels:[],school:false,animationFPS:{}}),getFrames:k=>k==='reviewYerin'?girlFrames:k==='reviewFriend'?friendFrames:k==='boyBag'?boyFrames:[],duration:(n,wrong)=>wrong?850:routes[n]?.ms||1600,liftCamera,render,inBus,ambience:(n,t)=>inBus(n,t)?'bus-cabin':girl||n>=12?'review-yard':'review-street',dialogue:(n)=>rows[n],};
};