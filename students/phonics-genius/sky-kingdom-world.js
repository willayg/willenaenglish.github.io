// Sky Kingdom: shared hunt traversal, entirely new suspended garden scenery.
// Collision surfaces remain the proven platform graph. Painting is cached by
// the shared engine; only drifting lights, cloud ribbons and the gate animate.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
const {platforms,links,height,locations}=frozenWorld;
const TAU=2*Math.PI, W=2300;
const r=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill()};
const gradient=(g,x,y,xx,yy,stops)=>{const a=g.createLinearGradient(x,y,xx,yy);stops.forEach(([p,c])=>a.addColorStop(p,c));return a};
const glow=(g,x,y,rad,col,alpha=.7)=>{g.save();g.globalAlpha=alpha;const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,col);q.addColorStop(.18,col+'a0');q.addColorStop(.48,col+'25');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2);g.restore()};
const palette=['#ffdf89','#bbffc0','#f5b9ec','#a6edff'];
const growth=['A kingdom asleep','First little light','The clouds stir','A golden spark','Gardens wake','The lantern flowers','Cloud gardens','The stars gather','A thousand wings','The sky sings','The towers glow','The royal lights','A new dawn','The kingdom shines!'];
const stages=Array.from({length:14},(_,i)=>i/13);
function clouds(g,l,t,rr,b,layer,stage){
 const tint=layer===0?'#d5c6e925':layer===1?'#d8e9db26':'#c4c6e540';
 for(let i=0;i<22;i++){let x=-180+r(i*9+layer*43)*2800,y=-100+r(i*13+layer*89)*1550,rx=100+r(i+layer)*250,ry=12+r(i*4)*30;
  if(x+rx<l||x-rx>rr||y+ry*2<t||y-ry*2>b)continue;
  oval(g,x,y,rx,ry,tint);oval(g,x-rx*.22,y-ry*.35,rx*.65,ry*.8,tint);oval(g,x+rx*.36,y+ry*.1,rx*.52,ry*.55,tint)
 }
}
function distantIsland(g,x,y,w,h,layer){
 const c=layer===1?'#666d9530':'#5a74856c',light=layer===1?'#a2adba40':'#a3c3bd65';
 path(g,`M${x-w/2} ${y} Q${x-w*.24} ${y-26} ${x+w/2} ${y} L${x+w*.26} ${y+h*.54} ${x+w*.03} ${y+h} ${x-w*.22} ${y+h*.65}Z`,c);
 stroke(g,`M${x-w/2} ${y}Q${x-w*.16} ${y-26} ${x+w/2} ${y}`,light,5);
 for(let j=0;j<3;j++){let xx=x+(j-1)*w*.22,hh=24+r(j+x)*56;path(g,`M${xx-6} ${y-5}v-${hh}l6 -13 6 13v${hh}Z`,c)}
}
function tree(g,x,y,scale,seed,stage){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const q=stage/13,wood='#58687b',bark='#a3bca8',leaf=mix('#527e80','#83c09b',q),edge=mix('#9bb9ac','#d9e8a7',q);
 const d='M-12 0C-8 -18 -7 -32 -3 -52Q-7 -68 -19 -84L-13 -90Q4 -82 7 -63Q15 -78 27 -85L31 -78Q12 -66 12 -43Q13 -20 19 0Z';
 path(g,d,gradient(g,-19,0,26,-65,[[0,wood],[.6,'#788e8d'],[1,bark]]));
 stroke(g,'M-5 -2Q-2 -36 4 -54T23 -80','#c0d5b34c',2.3);
 for(let i=0;i<11;i++){const u=r(seed+i*13),v=r(seed+i*17),cx=(u-.5)*109,cy=-80-v*52,rx=22+r(seed+i)*20;oval(g,cx,cy,rx,rx*.61,leaf,-.35+r(seed+i+3)*.7);oval(g,cx-4,cy-5,rx*.68,rx*.34,edge,-.25)}
 for(let i=0;i<5+(stage>6?5:0);i++){const xx=(r(seed+i*81)-.5)*95,yy=-101-r(seed+i*73)*22;oval(g,xx,yy,3.2,2.6,palette[i%4]);oval(g,xx+2,yy-2,1.2,1.2,'#fff5d6')}
 g.restore()
}
function flowers(g,x,y,seed,stage){
 const q=stage/13;
 for(let j=0;j<4;j++){const xx=x+(j-1.5)*9,hh=9+r(seed+j*7)*21;
  stroke(g,`M${xx} ${y}q${(j-1)*4} ${-hh*.7} ${(j-1)*3} ${-hh}`,'#b2c7a2',1.8);
  const yy=y-hh;oval(g,xx+(j-1)*3,yy,3.5,5.8,mix('#b4c3c8',palette[(seed+j)%4],q),.35);oval(g,xx+(j-1)*3,yy-2,1.6,1.6,'#fffbd1');
 }
}
function ruins(g,x,y,w,seed,stage){
 const h=60+r(seed)*43,col='#8f99a6',light='#c6c5c0';
 for(let i=0;i<2;i++){let xx=x+(i?1:-1)*w*.37;
  path(g,`M${xx-11} ${y}v-10h4v-${h-14}l7 -9 7 9v${h-14}h4v10Z`,gradient(g,xx-11,y,xx+11,y,[[0,'#55677e'],[.42,col],[1,'#6e8094']]));
  stroke(g,`M${xx-5} ${y-12}v-${h-14}`,light+'99',1.6);oval(g,xx,y-h+7,3,5,stage>4?palette[seed%4]:'#a2aab1');
 }
 stroke(g,`M${x-w*.37} ${y-h+3}Q${x} ${y-h-45} ${x+w*.37} ${y-h+3}`,'#586c80',9);
 stroke(g,`M${x-w*.37} ${y-h}Q${x} ${y-h-45} ${x+w*.37} ${y-h}`,light,2.5);
}
function island(g,p,id,stage,l,t,rr,b){
 const a=p.a,z=p.b,w=z-a,y=p.y;if(z<l-120||a>rr+120||y+Math.max(280,w*.28)<t||y-180>b)return;
 const pts=Array.from({length:19},(_,i)=>{let xx=a+w*i/18;return [xx,height(p,xx)]});
 const top='M'+pts.map(v=>v.join(' ')).join('L'),deep=id===0?310:Math.min(218,Math.max(65,w*.35)),q=stage/13;
 const body=top+`L${z-12} ${y+27}L${a+w*.78} ${y+deep*.42} ${a+w*.59} ${y+deep*.8} ${a+w*.46} ${y+deep} ${a+w*.34} ${y+deep*.67} ${a+w*.13} ${y+deep*.43} ${a+8} ${y+23}Z`;
 path(g,body,gradient(g,a,y-15,a+w*.45,y+deep,[[0,'#7c9e9e'],[.26,'#557687'],[1,'#303c62']]));
 g.save();g.clip(new Path2D(body));
 for(let j=0;j<Math.min(20,Math.ceil(w/52));j++){let xx=a+r(id*31+j*11)*w,dx=(r(j+id)-.5)*w*.34,yy=y+12+r(j*4+id)*45;
  path(g,`M${xx} ${yy}l${22+r(j)*35} 8 ${dx} ${deep*.73}Z`,j%2?'#c9c9b214':'#1b385b1c');
  stroke(g,`M${xx} ${yy}q${dx*.3} ${deep*.28} ${dx} ${deep*.62}`,'#b3cbd12b',1.5);
 }
 g.restore();
 const moss=top+'L'+pts.slice().reverse().map(([xx,yy])=>[xx,yy+11+3*Math.sin(xx*.037)].join(' ')).join('L')+'Z';
 path(g,moss,gradient(g,a,y-12,a,y+19,[[0,mix('#adcbb6','#dce8b9',q)],[1,mix('#709d93','#7ea98f',q)]]));
 stroke(g,top,mix('#c7d6d9','#eaf0d8',q),2.1);
 for(let j=0;j<Math.floor(w/46);j++){let xx=a+24+j*46+(r(j+id*7)-.5)*17;if(xx>z-15||xx<l-60||xx>rr+60)continue;let yy=height(p,xx)-1;
  if(id===0&&Math.abs(xx-300)<132)continue;
  if(j%4===0)flowers(g,xx,yy,id*113+j,stage);
  else{stroke(g,`M${xx} ${yy}q-5 -8 -10 -12M${xx} ${yy}q5 -12 12 -19M${xx} ${yy}v-15`,mix('#b0c3c3','#c7dfae',q),1.8)}
 }
 if(w>250&&id!==0){let xx=a+w*(.30+r(id)*.4);if(id%3===0)ruins(g,xx,height(p,xx),Math.min(120,w*.48),id,stage);else tree(g,xx,height(p,xx),.73+r(id*27)*.43,id*199,stage)}
 if(id===0){for(let j=0;j<6;j++){let xx=525+j*315;if(xx>=z-100)break;if(xx<l-120||xx>rr+120)continue;tree(g,xx,height(p,xx),.86+r(j*17)*.4,100+j*47,stage)}}
 for(let j=0;j<Math.min(8,Math.floor(w/64));j++){let xx=a+w*(j+.5)/Math.min(8,Math.floor(w/64));if(xx<l-50||xx>rr+50)continue;let yy=height(p,xx)+13,hh=22+r(id*5+j)*58;
  stroke(g,`M${xx} ${yy}q-12 ${hh*.5} 5 ${hh}`,'#8cb4a590',1.5);
  for(let k=1;k<4;k++){let u=k/4;oval(g,xx+Math.sin(u*3.14)*-5+(k%2?5:-5),yy+hh*u,5,2.4,'#9dbaa5',k%2?.55:-.55)}
 }
}
function createScenery(){return Object.assign((g,layer,l,t,rr,b,stage)=>{
 if(layer===0){const x=730,y=142;glow(g,x,y,265,'#eacdbd',.42);oval(g,x,y,71,71,'#f5dfc8');oval(g,x+25,y-14,65,65,'#aeb4ce');for(let i=0;i<130;i++){let xx=r(i*11)*2500,yy=r(i*19)*1250-150;if(xx<l||xx>rr||yy<t||yy>b)continue;oval(g,xx,yy,.7+r(i+1)*1.2,.7+r(i+1)*1.2,'#e8edf0a0')}clouds(g,l,t,rr,b,layer,stage);return}
 if(layer<3){for(let i=0;i<10;i++){let xx=-30+i*270+r(i*3+layer)*95,yy=180+r(i*5+layer*11)*790,w=90+r(i*33)*220,h=80+r(i*43)*170;if(xx+w<l||xx-w>rr||yy+h<t||yy-70>b)continue;distantIsland(g,xx,yy,w,h,layer)}clouds(g,l,t,rr,b,layer,stage);return}
 // Paint top-to-bottom, so no scenery blocks the next playable ledge.
 platforms.map((p,id)=>({p,id})).sort((a,b)=>a.p.y-b.p.y).forEach(({p,id})=>island(g,p,id,stage,l,t,rr,b));
},{coverNear:()=>false,actorForeground:()=>{}})}
let spriteCache=new Map(),hits=[],burst=null,clock=0;
function lightSprite(color){
 if(spriteCache.has(color))return spriteCache.get(color);
 const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d'),a=g.createRadialGradient(20,20,0,20,20,20);a.addColorStop(0,'#fffbdc');a.addColorStop(.12,color);a.addColorStop(.28,color+'66');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(0,0,40,40);spriteCache.set(color,c);return c
}
const lights=Array.from({length:190},(_,i)=>({x:20+r(i*17+2)*(W-40),y:80+r(i*31+3)*1000,phase:r(i*9)*TAU,speed:.6+r(i*7)*.7,c:palette[i%4],size:18+r(i*3)*20}));
function drawLife(g,stage,t,cx,cy,w,h){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,tt=reduced?0:t*.001;clock=t;hits=[];
 g.save();
 for(let i=0;i<lights.length;i++){let f=lights[i],x=f.x+Math.sin(tt*f.speed+f.phase)*47+Math.cos(tt*.62+f.phase*3)*16,y=f.y+Math.cos(tt*f.speed*.8+f.phase)*31+Math.sin(tt*.46+f.phase)*20;
  if(x<cx-45||x>cx+w+45||y<cy-45||y>cy+h+45)continue;
  const pulse=.25+.75*(.5+.5*Math.sin(tt*2.6+f.phase)),size=f.size*(.75+stage*.025);
  g.globalAlpha=pulse*(.85+stage*.011);g.drawImage(lightSprite(f.c),x-size/2,y-size/2,size,size);
  g.globalAlpha=pulse*.85;oval(g,x,y,1.8,2.1,'#fff8c2');
  if(i%3===0&&!reduced){const wing=.4+2.2*Math.abs(Math.sin(tt*30+f.phase));oval(g,x-2.1,y-1.4,wing,.9,'#dbf8f580',-.5);oval(g,x+2.1,y-1.4,wing,.9,'#dbf8f580',.5)}
  hits.push({x,y});
 }
 if(burst){const u=(t-burst.t)/1400;if(u>=1)burst=null;else for(let i=0;i<16;i++){let a=i*2.399,rr=10+90*u,xx=burst.x+Math.cos(a)*rr,yy=burst.y+Math.sin(a)*rr*.65-35*u;g.globalAlpha=(1-u)*.85;g.drawImage(lightSprite(palette[i%4]),xx-11,yy-11,22,22)}}
 g.restore()
}
function interactLife(x,y){if(!hits.some(f=>Math.hypot(f.x-x,f.y-y)<12))return false;burst={x,y,t:clock};return true}
function resetLife(){hits=[];burst=null}
function missionGrowth(stage){return '<g class="mission-growth">'+Array.from({length:Math.min(13,stage)},(_,i)=>{let a=Math.PI*(.1+.8*i/12),x=180+Math.cos(a)*144,y=166+Math.sin(a)*82,c=palette[i%4];return '<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'" opacity=".22"/><circle cx="'+x+'" cy="'+y+'" r="3.2" fill="'+c+'"/>'}).join('')+'</g>'}
function drawPortal(g,t,stage,ready,word){
 g.save();g.translate(300,1000);let q=stage/13, c=palette[stage%4];
 glow(g,0,-92,155,c,(ready?.7:.22+.24*q)*(.9+.1*Math.sin(t*.002)));
 path(g,'M-88 0L-80 -15 -66 -15 -65 -103Q-65 -158 0 -191Q65 -158 65 -103L66 -15 80 -15 88 0Z',gradient(g,-80,-70,80,-100,[[0,'#465d77'],[.35,'#aab4c5'],[.6,'#d2d2cb'],[1,'#647d88']]));
 path(g,'M-49 -10L-49 -103Q-48 -150 0 -171Q48 -150 49 -103L49 -10Z',gradient(g,0,-170,0,0,[[0,'#1f355b'],[.5,'#556d92'],[1,'#99b7b9']]));
 stroke(g,'M-54 -12V-103Q-54 -148 0 -176Q54 -148 54 -103V-12',ready?'#fff0ab':'#d4ddbcb0',3);
 for(let i=0;i<13;i++){let a=Math.PI*(i/12),xx=Math.cos(a)*64,yy=-96-Math.sin(a)*80;oval(g,xx,yy,4,5,stage>i||ready?palette[i%4]:'#677d8c',a)}
 for(let i=0;i<10;i++){let yy=-20-r(i*17)*130,xx=(r(i*31)-.5)*68+Math.sin(t*.001+i)*5;g.drawImage(lightSprite(palette[i%4]),xx-8,yy-8,16,16)}
 if(ready){g.fillStyle='#fff6dc';g.font='600 '+(word.length>9?15:19)+'px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-90)}
 path(g,'M-85 0L-75 -9H75L85 0Z','#c3ccc1');g.restore()
}
export const skyWorld={platforms,links,height,locations,width:W,worldHeight:1360,minY:-160,skyTop:'#333b66',skyTopStages:stages.map(q=>mix('#202747','#3b426d',q)),skyMiddle:'#707fa4',skyMiddleStages:stages.map(q=>mix('#485b82','#8199b1',q)),sky:stages.map(q=>mix('#8caeb9','#e4cfc1',q)),growth,createScenery,drawLife,interactLife,resetLife,missionGrowth,drawPortal};
export const SKY_INTRO=[
 {en:'High above the clouds, the little lights have forgotten their words.',ko:'구름 위 작은 빛들이 단어를 잊어버렸어요.',from:[140,880],to:[820,470],ms:4500},
 {en:'Listen for each syllable. Join the parts to light up the sky kingdom!',ko:'음절을 하나씩 듣고 합쳐 하늘 왕국을 밝혀 주세요!',from:[1230,340],to:[300,865],ms:4800}
];
export const SKY_END=[{en:'You joined the syllables, and the kingdom shines again!',ko:'음절을 이어 하늘 왕국이 다시 빛나요!',from:[300,850],to:[1500,240],ms:5200}];
