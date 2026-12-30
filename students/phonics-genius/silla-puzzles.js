const cv=document.getElementById('c'),g=cv.getContext('2d');
let W,H;function rs(){W=cv.width=cv.clientWidth*devicePixelRatio;H=cv.height=cv.clientHeight*devicePixelRatio}addEventListener('resize',rs);rs();
const fox=new Image();fox.src=ASSETS.fox;
const kingdoms=[
 {name:'신라 Silla',color:'#c0392b',x:.5,y:.16,word:'cat',choices:['cat','hat','bat'],clue:'The Silla seal hides with the animal that says meow.'},
 {name:'고구려 Goguryeo',color:'#2471a3',x:.18,y:.48,word:'cake',choices:['cake','lake','gate'],clue:'The Goguryeo seal hides with something sweet.'},
 {name:'백제 Baekje',color:'#b7950b',x:.82,y:.48,word:'sun',choices:['sun','run','fun'],clue:'The Baekje seal hides with what rises in the morning.'}];
let px=.5,py=.86,tx=px,ty=py,open=-1,solved=[false,false,false],face=1,t=0;
const say=w=>new Audio('https://get-audio-urls.willena.workers.dev/audio/'+w+'.mp3').play().catch(()=>{});
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height});
function pagoda(x,y,c,s){g.fillStyle='#5d4037';g.fillRect(x-8*s,y,16*s,52*s);for(let i=0;i<3;i++){const w=(64-i*14)*s,yy=y-i*20*s;g.fillStyle=c;g.beginPath();g.moveTo(x-w/2,yy);g.quadraticCurveTo(x,yy-22*s,x+w/2,yy);g.quadraticCurveTo(x,yy+7*s,x-w/2,yy);g.fill()}}
function draw(){t+=.016;
 const grd=g.createLinearGradient(0,0,0,H);grd.addColorStop(0,'#aed6f1');grd.addColorStop(.55,'#a9dfbf');grd.addColorStop(1,'#58d68d');g.fillStyle=grd;g.fillRect(0,0,W,H);
 g.fillStyle='#7fb069';for(let i=0;i<7;i++){g.beginPath();g.ellipse((i*.17+.05)*W,(.3+((i*37)%40)/100)*H,W*.16,H*.05,0,0,7);g.fill()}
 g.strokeStyle='#e8d8a8';g.lineWidth=W*.07;g.lineCap='round';g.beginPath();g.moveTo(.5*W,H);g.quadraticCurveTo(.5*W,.55*H,.5*W,.2*H);g.moveTo(.5*W,.58*H);g.quadraticCurveTo(.3*W,.5*H,.18*W,.52*H);g.moveTo(.5*W,.58*H);g.quadraticCurveTo(.7*W,.5*H,.82*W,.52*H);g.stroke();
 kingdoms.forEach((k,i)=>{const x=k.x*W,y=k.y*H;pagoda(x,y,k.color,W/420);
  g.fillStyle='#fff8';g.beginPath();g.arc(x,y+72*W/420,24*W/420,0,7);g.fill();
  g.fillStyle=solved[i]?'#f1c40f':k.color;g.font=`bold ${22*W/420}px system-ui`;g.textAlign='center';g.fillText(solved[i]?'★':'?',x,y+80*W/420);
  g.fillStyle='#263238';g.font=`bold ${15*W/420}px system-ui`;g.fillText(k.name,x,y+112*W/420);});
 if(open<0){const dx=tx-px,dy=ty-py,d=Math.hypot(dx,dy);if(d>.012){px+=dx/d*.006;py+=dy/d*.006;if(dx)face=Math.sign(dx)}}
 kingdoms.forEach((k,i)=>{if(!solved[i]&&open<0&&Math.hypot(px-k.x,py-(k.y+.09))<.09)openPuzzle(i)});
 const bob=Math.sin(t*10)*4*W/420,s=W*.24;
 g.save();g.translate(px*W,py*H+bob);g.scale(face,1);g.drawImage(fox,-s/2,-s/2,s,s*.97);g.restore();
 requestAnimationFrame(draw)}
function openPuzzle(i){open=i;const k=kingdoms[i],p=document.getElementById('puzzle');p.style.display='block';
 document.getElementById('ptitle').textContent=k.name+' secret puzzle';
 document.getElementById('ptext').textContent=k.clue+' Listen, then choose.';
 document.getElementById('msg').textContent='';
 const box=document.getElementById('choices');box.innerHTML='';
 [...k.choices].sort(()=>Math.random()-.5).forEach(w=>{const b=document.createElement('button');b.className='choice';
  b.innerHTML=`<img src="${ASSETS.imgs[w]}"><span>${w}</span>`;
  b.onclick=()=>{if(w===k.word){b.classList.add('right');solved[i]=true;say(w);
    document.getElementById('seals').textContent=solved.map(s=>s?'★':'○').join(' ');
    document.getElementById('msg').textContent=solved.every(Boolean)?'삼국 통일! You found all three seals!':'Seal found!';
    setTimeout(()=>{p.style.display='none';open=-1;ty=.72},1500);}
   else{b.classList.add('wrong');document.getElementById('msg').textContent='Not that one. Listen again!';say(k.word)}};
  box.append(b)});
 say(k.word)}
document.getElementById('hear').onclick=()=>{if(open>=0)say(kingdoms[open].word)};
draw();
// Final boss: Yut
let yutStarted=false,pPos=0,bPos=0,yutBusy=false;
const NAMES={1:'도 Do',2:'개 Gae',3:'걸 Geol',4:'윷 Yut',5:'모 Mo'};
function board(){const c=document.getElementById('board'),x=c.getContext('2d');x.clearRect(0,0,340,300);
 const pts=[];for(let i=0;i<20;i++){const side=Math.floor(i/5),k=i%5;
  pts.push(side==0?[300-k*60,260]:side==1?[60,260-k*55]:side==2?[60+k*60,40]:[300,40+k*55]);}
 x.strokeStyle='#b7950b';x.lineWidth=4;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.stroke();
 pts.forEach((p,i)=>{x.fillStyle=i==0?'#c0392b':'#fff';x.beginPath();x.arc(p[0],p[1],13,0,7);x.fill();x.strokeStyle='#7b1e3b';x.stroke()});
 const draw=(pos,emoji,dy)=>{const p=pts[Math.min(pos,19)];x.font='26px system-ui';x.textAlign='center';x.fillText(emoji,p[0],p[1]+dy)};
 draw(pPos,'🦊',-12);draw(bPos,'👹',24);
 document.getElementById('ppos').textContent=pPos;document.getElementById('bpos').textContent=bPos;}
function throwSticks(){const up=[0,0,0,0].map(()=>Math.random()<.5);const n=up.filter(Boolean).length;
 const steps=n==0?5:n;return{up,steps}}
function showThrow(r){document.getElementById('sticks').textContent=r.up.map(u=>u?'▮':'▯').join('')}
document.getElementById('throw').onclick=()=>{if(yutBusy)return;yutBusy=true;
 const r=throwSticks();showThrow(r);pPos+=r.steps;
 document.getElementById('yutmsg').textContent=NAMES[r.steps]+'! You move '+r.steps;board();
 if(pPos>=20){document.getElementById('yutmsg').textContent='🏆 승리! You beat the Yut Guardian! 삼국 통일!';return}
 setTimeout(()=>{const b=throwSticks();showThrow(b);bPos+=b.steps;
  document.getElementById('yutmsg').textContent='Guardian: '+NAMES[b.steps]+'! Boss moves '+b.steps;board();
  if(bPos>=20){document.getElementById('yutmsg').textContent='Guardian wins… throw again to retry!';pPos=0;bPos=0;setTimeout(board,1200)}
  yutBusy=false},1100)};
setInterval(()=>{if(!yutStarted&&solved.every(Boolean)){yutStarted=true;
 setTimeout(()=>{document.getElementById('yut').style.display='block';board()},1800)}},500);
