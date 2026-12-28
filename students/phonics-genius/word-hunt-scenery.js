// Hand-authored scenery for the two word hunts. Geometry, input and collision
// still come from Frozen Portal. All static drawing goes through its bounded
// chunk cache. Shapes are built from the real walk surface, never vice versa.
const W=2300, TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rng=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const lerp=(a,b,t)=>a+(b-a)*t;
const rgb=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('');
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill()};
const poly=pts=>'M'+pts.map(q=>q.join(' ')).join('L')+'Z';
const grad=(g,x,y,x2,y2,stops)=>{const v=g.createLinearGradient(x,y,x2,y2);for(const [a,c] of stops)v.addColorStop(a,c);return v};
const halo=(g,x,y,r,c,alpha=.5)=>{g.save();g.globalAlpha=alpha;const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(.14,c+'76');v.addColorStop(.48,c+'25');v.addColorStop(1,c+'00');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const hit=(x,w,l,r)=>x+w>=l&&x-w<=r;
const T={shade:'#272740',deep:'#191d34',face:'#696078',side:'#45445e',light:'#b3a0b7',cap:'#c8bac0',blue:'#69d9dc',gold:'#ffdc94',rose:'#edafdb',moss:'#7e9ca1'};
const A={shade:'#3d263d',deep:'#201f36',face:'#995c67',side:'#613b57',light:'#d9958d',cap:'#f6be91',pink:'#ff9dbc',mint:'#b8ffd2',gold:'#ffd18b',purple:'#d9abff'};

function vault(g,x,base,w,h,skin,lit,stage){
 // Pointed corbelled tombs, each with a whole vaulted chamber behind it.
 const y=base-h,inner=w*.71,side=18+skin*3,stone=['#62546e','#70617c','#51546d'][skin%3];
 const arch=(xx,b,ww,hh)=>'M'+(xx-ww)+' '+b+'V'+(b-hh*.63)+'C'+(xx-ww)+' '+(b-hh*.86)+' '+(xx-ww*.27)+' '+(b-hh*.94)+' '+xx+' '+(b-hh)+'C'+(xx+ww*.27)+' '+(b-hh*.94)+' '+(xx+ww)+' '+(b-hh*.86)+' '+(xx+ww)+' '+(b-hh*.63)+'V'+b+'Z';
 fill(g,arch(x+side,base+10,w,h),T.shade);
 fill(g,arch(x,base,w,h),grad(g,x-w,y,x+w,y+90,[[0,stone],[.45,'#887891'],[1,stone]]));
 fill(g,arch(x,base+1,inner,h-36),grad(g,x,base-h,x,base,[[0,'#1a203b'],[.7,'#30314c'],[1,'#4a3d56']]));
 stroke(g,arch(x,base,inner+6,h-26),T.light+'a0',3);
 // Individual ashlar stones on the jambs, never floating.
 for(let yy=base-44;yy>base-h*.64;yy-=55){for(const sign of [-1,1])stroke(g,'M'+(x+sign*inner)+' '+yy+'h'+sign*(w-inner),T.shade+'8c',2)}
 for(let i=1;i<10;i++){const angle=Math.PI+i*Math.PI/10,xx=x+Math.cos(angle)*w*.92,yy=base-h*.63+Math.sin(angle)*h*.31;stroke(g,'M'+xx+' '+yy+'l'+(Math.cos(angle)*13)+' '+(Math.sin(angle)*22),T.shade+'6e',2)}
 const c=['#ffe5a3','#90e3df','#efb3dd'][skin%3];
 // Recessed stained-glass rose / triangle motifs, progressively illuminated.
 const cy=base-h*.67;
 oval(g,x,cy,23+skin*4,23+skin*4,'#24253e');
 for(let j=0;j<6;j++){const a=j*TAU/6,xx=x+Math.cos(a)*13,yy=cy+Math.sin(a)*13;
  fill(g,poly([[xx,yy-9],[xx+5,yy],[xx,yy+9],[xx-5,yy]]),lit?c+'bc':'#61546e');
 }
 if(lit)halo(g,x,cy,108+stage*3,c,.25+stage*.035);
 // Sepulchre stone sits on the actual ground inside this chamber.
 if(skin%2===0){const sy=base-33;fill(g,poly([[x-41,sy],[x-30,sy-18],[x+32,sy-18],[x+48,sy],[x+47,base],[x-41,base]]),'#60536c');
 fill(g,poly([[x-41,sy],[x-30,sy-18],[x+32,sy-18],[x+48,sy]]),'#988499');stroke(g,'M'+(x-8)+' '+(sy+7)+'h16M'+x+' '+(sy+1)+'v14','#b3a0b7aa',1.8)}
}

function distantTombs(g,l,r,layer,stage){
 const sets=[
  [[-210,180,242],[130,110,390],[530,180,460],[930,132,325],[1360,230,520],[1830,145,400],[2370,190,460]],
  [[-110,110,600],[330,170,690],[760,160,480],[1175,200,750],[1640,130,530],[2040,210,640],[2470,130,550]]
 ];
 const colors=[['#282b49','#353450'],['#39364f','#48415b']];
 const [front,side]=colors[layer-1];
 for(const [x,w,h] of sets[layer-1]){
  if(!hit(x,w+50,l,r))continue;const base=1100,top=base-h;
  fill(g,poly([[x-w-20,base],[x-w-20,top+115],[x-w*.65,top+115],[x-w*.65,top+35],[x,top-12],[x+w*.61,top+34],[x+w*.61,top+111],[x+w+20,top+111],[x+w+20,base]]),side);
  fill(g,poly([[x-w,base],[x-w,top+131],[x-w*.7,top+131],[x-w*.7,top+47],[x,top],[x+w*.49,top+47],[x+w*.49,top+132],[x+w,top+132],[x+w,base]]),front);
  const hw=w*.42,hy=top+h*.34;
  fill(g,'M'+(x-hw)+' '+base+'V'+(hy+40)+'Q'+x+' '+(hy-hw*1.7)+' '+(x+hw)+' '+(hy+40)+'V'+base+'Z','#20253d');
  stroke(g,'M'+(x-hw-6)+' '+base+'V'+(hy+40)+'Q'+x+' '+(hy-hw*1.85)+' '+(x+hw+6)+' '+(hy+40)+'V'+base,side,4);
  if(layer===2){for(let i=0;i<3;i++){const xx=x-w*.7+i*w*.7;if(stage>i*4)oval(g,xx,base-80,3,9,'#efc69a70')}}
 }
}

function farSpore(g,x,y,w,h,kind,c,edge,stage){
 g.save();g.translate(x,y);
 const tilt=(kind===1?-1:1)*w*.22;
 fill(g,'M'+(-w*.47)+' 0Q'+(-w*.08)+' '+(-h*.33)+' '+(tilt-w*.12)+' '+(-h*.84)+'L'+(tilt+w*.18)+' '+(-h*.84)+'Q'+(w*.21)+' '+(-h*.34)+' '+(w*.52)+' 0Z',c);
 if(kind===0){
  fill(g,'M'+(-w)+' '+(-h*.78)+'Q'+(-w*.72)+' '+(-h*1.08)+' '+(tilt-w*.10)+' '+(-h*1.05)+'Q'+(w*.72)+' '+(-h*1.03)+' '+w+' '+(-h*.80)+'Q'+(w*.1)+' '+(-h*.70)+' '+(-w)+' '+(-h*.78)+'Z',edge);
  stroke(g,'M'+(-w*.74)+' '+(-h*.81)+'Q0 '+(-h*.75)+' '+(w*.77)+' '+(-h*.82),c,3);
 }else if(kind===1){
  fill(g,'M'+(-w*.38)+' '+(-h*.80)+'Q'+(-w)+' '+(-h*.87)+' '+(-w*.84)+' '+(-h*1.17)+'Q'+(-w*.36)+' '+(-h*.99)+' '+tilt+' '+(-h*.96)+'Q'+(w*.43)+' '+(-h*.99)+' '+(w*.97)+' '+(-h*1.12)+'Q'+(w*.85)+' '+(-h*.85)+' '+(w*.3)+' '+(-h*.8)+'Z',edge);
 }else{
  fill(g,'M'+(tilt-w*.21)+' '+(-h*.73)+'C'+(-w*.87)+' '+(-h*.78)+' '+(-w*.90)+' '+(-h*1.15)+' '+tilt+' '+(-h*1.12)+'C'+(w*.8)+' '+(-h*1.05)+' '+(w*.9)+' '+(-h*.81)+' '+(tilt+w*.21)+' '+(-h*.73)+'Z',edge);
  oval(g,tilt,-h*.94,w*.32,h*.095,c);
 }
 if(stage>6){oval(g,tilt,-h*.87,5,9,'#eed3aa80')}
 g.restore();
}

function distantAlien(g,l,r,layer,stage){
 const sites=layer===1?[[-190,200,430,0],[250,200,320,1],[675,180,550,2],[1130,230,440,0],[1630,205,610,1],[2020,210,400,2],[2460,230,510,0]]:
 [[-65,160,700,2],[310,195,605,0],[690,170,430,1],[1100,250,690,2],[1580,160,530,0],[1980,230,660,1],[2370,190,540,2]];
 const colors=layer===1?['#593c54','#704657']:['#713f59','#a26363'];
 for(const [x,w,h,id] of sites){if(hit(x,w+40,l,r))farSpore(g,x,1110,w,h,id,colors[0],colors[1],stage)}
}

// Shared ground geometry is exactly y=1000. Surface highlights never project
// above the true walk line. Low foreground silhouettes are drawn later.
function floor(g,l,r,p,isAlien,stage){
 const sun=isAlien?'#d68e7a':'#afa0b4',stone=isAlien?'#6e425a':'#4f455e';
 g.fillStyle=grad(g,0,999,0,1120,[[0,sun],[.045,stone],[.38,isAlien?'#483143':'#34304c'],[1,isAlien?'#221c30':'#20243a']]);g.fillRect(l,1000,r-l,240);
 stroke(g,'M'+l+' 1000H'+r,sun,3);
 for(let i=Math.floor(l/105)-1;i<Math.ceil(r/105)+1;i++){
  const x=i*105+30;if(x<0||x>W)continue;
  if(!isAlien){fill(g,poly([[x-51,1003],[x+49,1003],[x+37,1034],[x-52,1034]]),i%2?'#79677e32':'#b2a0b621');stroke(g,'M'+(x+49)+' 1004l-12 30 17 44','#27273f75',2);stroke(g,'M'+(x-51)+' 1034H'+(x+37),'#ba9eae33',1.2)}
  else{stroke(g,'M'+x+' 1002q-32 23 -10 47t-12 71','#c586883b',2.5);oval(g,x+30,1025,17,3,'#241f3770')}
 }
}

// Tomb masonry supports authored by location: several high terraces share a
// structural pier. The load path stops on the next lower solid terrace.
function supportBase(platforms,height,id,x,top){
 let bottom=1000;for(let j=1;j<platforms.length;j++){if(j===id)continue;const q=platforms[j];if(x<q.a+12||x>q.b-12)continue;const yy=height(q,x);if(yy>top+62&&yy<bottom)bottom=yy}
 return bottom;
}
function pier(g,x,top,base,w,id,stage){
 const half=w/2,wide=id%4!==2,foot=wide?half+9:half+3;
 if(base-top<36)return;
 const xx=x+half*.3;
 const d=poly([[x-half,top+8],[x+half,top+8],[x+half+5,base-12],[x+foot,base],[x-foot,base],[x-half-5,base-12]]);
 fill(g,d,T.side);
 fill(g,poly([[x-half,top+8],[xx,top+8],[xx,base-8],[x-foot,base]]),grad(g,x-half,top,x+half,top,[[0,'#88768e'],[.35,T.face],[1,'#55495f']]));
 fill(g,poly([[xx,top+8],[x+half,top+8],[x+foot,base],[xx,base-8]]),'#433f58');
 // Tapered foot & capital form continuous junctions with the slabs.
 fill(g,poly([[x-foot-5,base-7],[x+foot+3,base-7],[x+foot+6,base],[x-foot-7,base]]),'#9f8a9e');
 fill(g,poly([[x-half-10,top+10],[x+half+11,top+10],[x+half+3,top+23],[x-half-3,top+23]]),'#b7a1b1');
 stroke(g,'M'+(x-half+5)+' '+(top+24)+'V'+(base-11),'#d5c0cb62',2);
 for(let y=top+55,k=0;y<base-15;y+=68,k++){
  stroke(g,'M'+(x-half)+' '+y+'H'+xx,T.shade+'78',1.8);
  if((k+id)%3===0)stroke(g,'M'+(x-half+8)+' '+(y+2)+'l8 11 -4 8 8 7',T.deep+'78',1.3);
 }
 if(base-top>145&&w>33){
  const y=top+74,c=[T.gold,T.blue,T.rose][id%3];
  fill(g,'M'+(x-11)+' '+(y+44)+'V'+y+'Q'+x+' '+(y-30)+' '+(x+11)+' '+y+'V'+(y+44)+'Z',T.deep);
  fill(g,'M'+(x-6)+' '+(y+39)+'V'+(y+4)+'Q'+x+' '+(y-15)+' '+(x+6)+' '+(y+4)+'V'+(y+39)+'Z',stage>id%7?c+'b0':'#52445f');
  if(stage>id%7)halo(g,x,y+13,52,c,.45);
 }
}
function spanArch(g,x1,x2,y1,y2,base,stage,id){
 const w=x2-x1;if(w<105||base-Math.max(y1,y2)<75)return;
 const top=(y1+y2)*.5+16,mid=(x1+x2)/2,foot=Math.min(base-2,top+w*.57),depth=18;
 // Stone arch rib between two load-bearing jambs; negative space beneath.
 const outer='M'+x1+' '+foot+'Q'+(x1-3)+' '+(top+2)+' '+mid+' '+top+'Q'+(x2+3)+' '+(top+2)+' '+x2+' '+foot;
 stroke(g,outer,T.side,depth+13);
 stroke(g,outer,'#87758c',depth+1);
 stroke(g,'M'+x1+' '+(foot-6)+'Q'+(x1+2)+' '+(top+2)+' '+mid+' '+(top-3)+'Q'+(x2-2)+' '+(top+2)+' '+x2+' '+(foot-6),T.light,3);
 const c=[T.gold,T.blue,T.rose][id%3];
 if(stage>id%5){oval(g,mid,top+3,4,6,c);halo(g,mid,top+3,60,c,.34+stage*.025)}
}
const TOMB_SUPPORTS={
 1:[.15,.78],2:[.30,.80],3:[.21,.83],4:[.34,.74],5:[.18,.81],6:[.28,.76],7:[.17,.75],8:[.22,.76],9:[.23,.80],10:[.32,.80],11:[.16,.78],12:[.48],13:[.55],14:[.22,.75],15:[.46],16:[.51],17:[.52],18:[.49]
};
function tombSupports(g,platforms,height,l,r,stage){
 for(const [id,s] of platforms.entries()){
  if(!id||s.b<l-65||s.a>r+65)continue;const len=s.b-s.a,loc=TOMB_SUPPORTS[id]||[.5];
  const xs=loc.map(u=>lerp(s.a,s.b,u)),tops=xs.map(x=>height(s,x)),bases=xs.map((x,i)=>supportBase(platforms,height,id,x,tops[i]));
  if(xs.length===2&&Math.abs(bases[0]-bases[1])<170)spanArch(g,xs[0],xs[1],tops[0],tops[1],Math.min(...bases),stage,id);
  xs.forEach((x,i)=>pier(g,x,tops[i],bases[i],clamp(len*(xs.length===1?.30:.12),20,49),id+i,stage))
 }
}
const shellProfile=(platform,height)=>Array.from({length:19},(_,i)=>{const x=lerp(platform.a,platform.b,i/18);return [x,height(platform,x)]});
function tombShelf(g,s,id,height,stage){
 const pts=shellProfile(s,height),len=s.b-s.a,d=clamp(len*.11,21,55),start='M'+pts.map(q=>q.join(' ')).join('L');
 const under=pts.slice().reverse().map(([x,y],i)=>[x,y+d*(.54+.42*Math.sin(i/18*Math.PI))]);
 fill(g,start+'L'+under.map(q=>q.join(' ')).join('L')+'Z',T.shade);
 const edge=pts.slice().reverse().map(([x,y])=>[x,y+d*.61]);
 fill(g,start+'L'+edge.map(q=>q.join(' ')).join('L')+'Z',grad(g,0,s.y-12,0,s.y+d,[[0,T.cap],[.18,'#9e879d'],[.48,T.face],[1,T.side]]));
 stroke(g,start,'#ddd0d1',3.4);
 for(let x=s.a+33,i=0;x<s.b-15;x+=41+rng(id*7+i++)*24){const y=height(s,x);stroke(g,'M'+x+' '+(y+2)+'l-3 '+(d*.58),T.shade+'a0',1.7);stroke(g,'M'+(x+2)+' '+(y+2)+'l-3 '+(d*.48),T.light+'70',1)}
 // Chipped edges, inlaid stone lozenges and modest golden trim are physically
 // part of the stone face; none imply a separate landing point.
 if(len>190){const cx=(s.a+s.b)/2,y=height(s,cx)+d*.32,c=[T.gold,T.blue,T.rose][id%3];fill(g,poly([[cx-15,y],[cx,y-9],[cx+15,y],[cx,y+9]]),T.side);fill(g,poly([[cx-8,y],[cx,y-5],[cx+8,y],[cx,y+5]]),stage>id%5?c:T.light+'90');if(stage>id%5)halo(g,cx,y,35,c,.51)}
 if(len>180&&id%3!==2){
  const x1=s.a+27,x2=s.b-27,y1=height(s,x1)+d*.50,y2=height(s,x2)+d*.50,mid=(x1+x2)/2,cy=Math.max(y1,y2)+33;
  stroke(g,'M'+x1+' '+y1+'Q'+mid+' '+cy+' '+x2+' '+y2,'#c0a3b69a',1.4);
  for(let j=0;j<5;j++){let u=(j+1)/6,x=lerp(x1,x2,u),y=(1-u)*(1-u)*y1+2*(1-u)*u*cy+u*u*y2,c=[T.gold,T.rose,T.blue][(id+j)%3],lit=j<1+Math.ceil(stage/3);
   oval(g,x,y+2,2.8,4.3,lit?c:'#72667f');if(lit)halo(g,x,y+2,24,c,.51)}
 }
}
function tombLantern(g,x,y,scale,c,stage,id){
 g.save();g.translate(x,y);g.scale(scale,scale);
 stroke(g,'M0 0Q-17 -8 -16 -39Q-15 -62 6 -60',T.light,3);
 stroke(g,'M6 -60v6','#c9b1bc',1.5);
 fill(g,poly([[6,-58],[-4,-48],[-2,-29],[6,-25],[14,-29],[16,-48]]),T.shade);
 fill(g,poly([[6,-54],[-1,-47],[1,-31],[6,-28],[11,-31],[13,-47]]),stage>id%5||id%3===0?c:'#7d6b87');
 if(stage>id%5||id%3===0)halo(g,6,-41,48,c,.57+stage*.012);
 fill(g,poly([[-19,0],[-15,-6],[11,-6],[15,0]]),T.side);
 g.restore();
}

// Authored colonies share organic trunks. Heights, widths and anchors below
// are chosen from the original platform graph; no artificial columns.
const COLONIES=[
 {x:232,top:315,w:95,bend:-62,kind:0,ids:[7,17,12,1]},
 {x:770,top:185,w:102,bend:58,kind:1,ids:[14,18,6,13,2]},
 {x:1240,top:310,w:113,bend:-76,kind:2,ids:[8,5,3]},
 {x:1705,top:170,w:105,bend:53,kind:0,ids:[11,9,4]},
 {x:2030,top:300,w:78,bend:-39,kind:1,ids:[15,10,16]}
];
const speciesColors=[['#97656c','#d89d88','#653a51',A.gold],['#80556c','#d4a1a3','#4a3455',A.mint],['#a26c76','#edb39b','#693e58',A.purple]];
function stalkX(c,y){const u=clamp((y-c.top)/(1000-c.top),0,1);return c.x+c.bend*Math.sin(Math.PI*u)*.75}
function colony(g,c,id,stage){
 const {x,w,top,bend,kind}=c,[face,light,dark,gem]=speciesColors[kind],root=1007,mid=(top+root)/2;
 const d='M'+(x-w*1.35)+' '+root+'C'+(x-w*.70)+' 963 '+(x+bend-w*.66)+' '+(mid+103)+' '+(x+bend-w*.53)+' '+mid+'C'+(x+bend-w*.53)+' '+(top+105)+' '+(x-w*.62)+' '+(top+48)+' '+(x-w*.57)+' '+top+'L'+(x+w*.58)+' '+top+'C'+(x+w*.30)+' '+(top+115)+' '+(x+bend+w*.49)+' '+(mid-18)+' '+(x+bend+w*.32)+' '+(mid+47)+'C'+(x+bend+w*.24)+' 885 '+(x+w*.82)+' 974 '+(x+w*1.38)+' '+root+'Z';
 fill(g,d,grad(g,x-w,mid,x+w,mid,[[0,dark],[.34,face],[.58,light],[.71,face],[1,dark]]));
 // A narrow set of evolving veins follows the longitudinal membrane.
 for(let j=0;j<3;j++){let shift=(j-1)*w*.17;stroke(g,'M'+(x+shift-w*.21)+' '+(root-8)+'C'+(x+bend+shift)+' 870 '+(x+bend+shift)+' '+(mid+20)+' '+(x+shift)+' '+(top+27),j===1?light+'90':dark+'70',j===1?3.4:2)}
 // Grounded root fingers curve out of the trunk and sink into the terrain;
 // no polygon spikes or visible ends beneath the ground.
 for(const side of [-1,1]){const rx=x+side*(w*1.45+26);
  fill(g,'M'+(x+side*w*.28)+' 922Q'+(x+side*w*.45)+' 968 '+rx+' 1000Q'+(rx-side*23)+' 1006 '+(x+side*w*.67)+' 1005Q'+(x+side*w*.36)+' 990 '+(x+side*w*.28)+' 922Z',face);
  stroke(g,'M'+(x+side*w*.40)+' 947Q'+(x+side*w*.69)+' 983 '+(rx-side*8)+' 998',light+'83',2.4);
 }
 for(let i=0;i<4;i++){const y=top+90+i*(1000-top-180)/4,xx=stalkX(c,y)+(i%2?1:-1)*w*.14;
  const rr=10+(i%3)*3;oval(g,xx,y,rr,rr*1.55,dark+'ea');oval(g,xx-2,y-3,rr*.64,rr*1.06,stage>i*3+id%3?gem+'aa':face);
  if(stage>i*3+id%3)halo(g,xx,y,45,gem,.38);
 }
}
function alienShelf(g,s,id,height,stage){
 const c=COLONIES.find(a=>a.ids.includes(id))||COLONIES[0],kind=(c.kind+id%2)%3,[face,light,dark,gem]=speciesColors[kind];
 const len=s.b-s.a,pts=shellProfile(s,height),top='M'+pts.map(q=>q.join(' ')).join('L'),deep=clamp(len*.22,30,115),center=(s.a+s.b)/2,cy=height(s,center);
 const ax=clamp(stalkX(c,cy+deep),s.a+12,s.b-12),ay=cy+deep*1.28;
 // The cap's underside flows continuously into the stem. Different species
 // have scalloped, cupped, or pointed undersides but identical true top line.
 const edge=pts.slice().reverse().map(([x,y],i)=>[x,y+deep*(.14+.58*Math.sin(i/18*Math.PI))+(kind===1?Math.sin(i*.8)*6:0)]);
 const cap=top+'L'+edge.map(q=>q.join(' ')).join('L')+'Z';
 // Off-centre mushrooms grow on a curved, chunky lateral limb instead
 // of a thin wire-like triangle. The branch ends *within* the main trunk.
 const root=stalkX(c,cy+deep*.8),join=clamp(root,s.a+len*.19,s.b-len*.19),jy=height(s,join)+deep*.43,dist=Math.abs(root-join);
 if(dist>26){
  const side=Math.sign(root-join),ry=jy+clamp(dist*.38,28,115),rx=stalkX(c,ry),thick=clamp(16+dist*.075,20,36),tip=join-side*Math.min(25,len*.17);
  const d='M'+tip+' '+(jy-9)+'C'+lerp(join,rx,.28)+' '+(jy-1)+' '+lerp(join,rx,.80)+' '+(ry-thick)+' '+rx+' '+(ry-thick)+'L'+rx+' '+(ry+thick*.66)+'C'+lerp(join,rx,.68)+' '+(ry+thick*.20)+' '+lerp(join,rx,.25)+' '+(jy+thick*.7)+' '+tip+' '+(jy+thick*.16)+'Z';
  fill(g,d,grad(g,tip,jy,rx,ry,[[0,face],[.47,light],[1,dark]]));
  stroke(g,'M'+(tip+side*5)+' '+jy+'C'+lerp(join,rx,.35)+' '+(jy+4)+' '+lerp(join,rx,.70)+' '+(ry-12)+' '+rx+' '+(ry-9),light+'8c',2.3);
 }else{
  fill(g,'M'+(s.a+len*.18)+' '+(height(s,s.a+len*.18)+12)+'Q'+(ax-35)+' '+ay+' '+root+' '+ay+'Q'+(ax+27)+' '+(cy+deep*.72)+' '+(s.b-len*.15)+' '+(height(s,s.b-len*.15)+13)+'Z',dark);
 }
 fill(g,cap,grad(g,0,s.y-24,0,s.y+deep,[[0,light],[.23,face],[.71,dark],[1,'#3e3046']]));
 const lip=pts.slice().reverse().map(([x,y])=>[x,y+deep*.20]);fill(g,top+'L'+lip.map(q=>q.join(' ')).join('L')+'Z',grad(g,0,s.y-20,0,s.y+30,[[0,A.cap],[.5,light],[1,face]]));stroke(g,top,light,3.1);
 // Gill ribs converge toward the actual stem and are clipped to the cap.
 g.save();g.clip(new Path2D(cap));for(let i=1;i<8;i++){const x=lerp(s.a,s.b,i/8),y=height(s,x)+deep*.17;
  stroke(g,'M'+x+' '+y+'Q'+lerp(x,ax,.58)+' '+(cy+deep*.56)+' '+ax+' '+(cy+deep*.95),light+'62',1.7+(len>300?1:0))
 }
 g.restore();
 for(let j=0;j<Math.min(5,Math.floor(stage/3)+1);j++){const x=lerp(s.a,s.b,(j+1)/6),y=height(s,x)+deep*.26+(j%2)*3;if(j>0&&stage<j*3)continue;oval(g,x,y,3.5,2.5,gem);halo(g,x,y,25,gem,.35+stage*.026)}
}
function plant(g,x,y,id,stage,scale=1){
 const kind=id%4,[face,light,dark,gem]=speciesColors[id%3],lit=stage>=id%7||id%5===0;
 g.save();g.translate(x,y);g.scale(scale,scale);
 if(kind===0){
  // Glassy split-petal stalk.
  stroke(g,'M0 0Q-15 -24 4 -47Q10 -55 5 -65',dark,6);stroke(g,'M0 0Q-15 -24 4 -47Q10 -55 5 -65',light,2);
  for(const side of [-1,1])fill(g,'M5 -63Q'+(5+side*20)+' -85 '+(5+side*24)+' -66Q'+(5+side*12)+' -48 5 -63Z',face);
  oval(g,5,-66,6,10,lit?gem:dark);if(lit)halo(g,5,-66,44,gem,.53)
 }else if(kind===1){
  for(let j=-2;j<=2;j++){const x=j*11,y=-58+Math.abs(j)*7;stroke(g,'M0 0Q'+x*.28+' -24 '+x+' '+y,face,5.8);stroke(g,'M0 -3Q'+x*.28+' -24 '+x+' '+y,light,1.6);
   fill(g,'M'+(x-4)+' '+(y+4)+'Q'+(x-10)+' '+(y-11)+' '+x+' '+(y-16)+'Q'+(x+9)+' '+(y-11)+' '+(x+4)+' '+(y+4)+'Z',lit?gem+'be':dark)
  }if(lit)halo(g,0,-52,39,gem,.38)
 }else if(kind===2){
  fill(g,'M-3 0Q-19 -26 -7 -50Q3 -63 15 -51Q25 -39 10 -16L9 0Z',face);fill(g,'M-4 -50Q6 -58 14 -45Q17 -31 6 -24Q-5 -30 -4 -50Z',lit?gem+'b4':dark);
  stroke(g,'M-1 -45Q-7 -27 2 -5',light,2);if(lit)halo(g,5,-42,35,gem,.43)
 }else{
  // A bulb whose basins split into three curved tendrils.
  stroke(g,'M0 0Q2 -15 0 -39',dark,7);stroke(g,'M0 0Q2 -15 0 -39',light,2);
  fill(g,'M-22 -36Q-25 -57 0 -62Q25 -57 22 -36Q0 -26 -22 -36Z',face);fill(g,'M-16 -38Q-18 -52 0 -56Q18 -52 16 -38Q0 -31 -16 -38Z',lit?gem+'b0':dark);
  for(let j=-1;j<=1;j++)stroke(g,'M'+j*8+' -35q'+j*8+' 9 '+j*11+' 21',light+'aa',1.8);if(lit)halo(g,0,-45,48,gem,.48)
 }
 g.restore();
}
const foregroundSites=[{x:570,w:20,h:78},{x:1445,w:23,h:92},{x:2110,w:18,h:70}];
function foreground(g,a,alien,stage){
 const {x,w,h}=a,y=1007;
 if(alien){fill(g,'M'+(x-w*1.6)+' '+y+'Q'+(x-w)+' '+(y-h*.49)+' '+(x-9)+' '+(y-h)+'Q'+(x+16)+' '+(y-h*.86)+' '+(x+14)+' '+(y-h*.52)+'Q'+(x+w)+' '+(y-14)+' '+(x+w*1.6)+' '+y+'Z','#52374d');stroke(g,'M'+(x-7)+' '+(y-h*.82)+'Q'+(x-16)+' '+(y-h*.4)+' '+(x-13)+' '+(y-7),'#ba817b70',2)}
 else{fill(g,poly([[x-w-7,y],[x-w,y-h+13],[x-7,y-h],[x+w,y-h+9],[x+w+7,y]]),'#433b54');fill(g,poly([[x-w,y-h+13],[x-7,y-h],[x+1,y-5],[x-w-3,y-5]]),'#8a758b');stroke(g,'M'+(x-w+4)+' '+(y-h+19)+'l10 14 -5 12','#453b54',1.6)}
}
export function buildWordHuntScenery(p,platforms,height){
 const alien=p.id==='alien',color=alien?A:T;
 return ()=>Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer===0){
   const moonX=alien?1650:975,moonY=115;
   halo(g,moonX,moonY,250,alien?'#e5a1a4':'#bdabc9',.35);oval(g,moonX,moonY,65,65,alien?'#ffd1ac':'#d6c7df');
   if(alien){g.save();g.translate(moonX,moonY);g.rotate(-.25);g.strokeStyle='#ffd9b385';g.lineWidth=5;g.beginPath();g.ellipse(0,0,154,25,0,0,TAU);g.stroke();g.restore()}else oval(g,moonX-23,moonY-14,49,49,'#3b3854');
   for(let i=0;i<65;i++){const x=rng(i*6+1)*W,y=rng(i*7+4)*650-30;if(x<l||x>r||y<t||y>b)continue;oval(g,x,y,1+rng(i)*1.2,1+rng(i)*1.2,'#e9d5e67c')}
   return
  }
  if(layer===1||layer===2){if(alien)distantAlien(g,l,r,layer,stage);else distantTombs(g,l,r,layer,stage);return}
  // Ground-adjacent atmosphere and authored large-scale features behind
  // actual terraces. Stable coordinates throughout the growth stages.
  if(alien){
   for(const [x,w,h,k] of [[40,110,390,2],[520,160,540,1],[1010,135,470,0],[1510,175,640,2],[2300,190,525,0]])if(hit(x,w+35,l,r))farSpore(g,x,1002,w,h,k,'#75445f','#b76669',stage);
   for(const c of COLONIES)if(hit(c.x,c.w*2.2,l,r))colony(g,c,COLONIES.indexOf(c),stage);
   floor(g,l,r,p,true,stage);
   for(const [id,s] of platforms.entries())if(id&&s.a<=r+20&&s.b>=l-20)alienShelf(g,s,id,height,stage);
   for(const [i,x] of [55,125,475,620,920,1040,1380,1560,1800,1960,2185].entries())if(hit(x,55,l,r))plant(g,x,999,i,stage,.65+rng(i+4)*.67);
   for(const [id,s] of platforms.entries())if(id&&s.b-s.a>105){const x=s.a+26+(id%2)*13;if(hit(x,45,l,r))plant(g,x,height(s,x),id+13,stage,.54+rng(id)*.40)}
  }else{
   for(const [x,w,h,k] of [[68,112,435,1],[536,139,520,0],[1105,190,702,2],[1770,179,655,1],[2210,122,470,0]])if(hit(x,w+55,l,r))vault(g,x,1000,w,h,k,stage>k||k===0,stage);
   // Haze pools at the bottom of the vaults; moonlit colour gradients soften distance.
   for(const [x,c] of [[210,T.blue],[680,T.gold],[1380,T.rose],[1970,T.blue]])if(hit(x,220,l,r))halo(g,x,945,215,c,.12+stage*.013);
   tombSupports(g,platforms,height,l,r,stage);floor(g,l,r,p,false,stage);
   for(const [id,s] of platforms.entries())if(id&&s.a<=r+20&&s.b>=l-20)tombShelf(g,s,id,height,stage);
   for(const [i,x] of [85,495,760,1010,1430,1810,2080,2260].entries())if(hit(x,55,l,r))tombLantern(g,x,1000,.84+rng(i)*.6,[T.gold,T.blue,T.rose][i%3],stage,i);
   for(const [id,s] of platforms.entries())if(id&&s.b-s.a>180){const x=s.b-30;if(hit(x,45,l,r))tombLantern(g,x,height(s,x),.59+rng(id)*.24,[T.gold,T.rose,T.blue][id%3],stage,id)}
  }
  for(const a of foregroundSites)if(hit(a.x,a.w*2,l,r))foreground(g,a,alien,stage);
 },{coverNear:(x,y,on,to)=>on===0&&foregroundSites.some(a=>Math.abs(x-a.x)<a.w*1.8+27&&y>1000-a.h-12),actorForeground:(g,stage,x,y,on,to)=>{if(on!==0)return;for(const a of foregroundSites)if(Math.abs(a.x-x)<a.w*1.8+27&&y>1000-a.h-12)foreground(g,a,alien,stage)}});
}
