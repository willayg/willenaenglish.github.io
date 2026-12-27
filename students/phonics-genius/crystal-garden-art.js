// Reward-only crystal garden. Logical geometry matches the expedition canvas;
// drawing and picking share the same authored, safe shoreline coordinates.
const TAU=Math.PI*2,cl=(v)=>Math.max(0,Math.min(1,v));
const p=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const st=(g,d,c,w=1.5)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const e=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
function light(g,x,y,r,c,strength=1){const q=g.createRadialGradient(x,y,0,x,y,r);const alpha=n=>Math.round(n*strength).toString(16).padStart(2,'0');q.addColorStop(0,c+alpha(156));q.addColorStop(.26,c+alpha(62));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
const palettes={rose:['#f5c6d9','#d789ba','#965f9b','#ffe7e5'],mint:['#c9f7cb','#82d8b6','#488d9f','#e4fff0'],gold:['#fff1a9','#deb576','#ac715b','#fff9d4'],blue:['#c8f9ff','#75c8d5','#416ba7','#edfaff'],violet:['#dec4fa','#a28ad9','#695eab','#f9e6ff']};
function gem(g,x,y,h,w,rot,k='blue',shine=0){
 const [a,b,c,d]=palettes[k];g.save();g.translate(x,y);g.rotate(rot);
 p(g,'M'+(-w*.57)+' 0L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(w*.55)+' 0Z',b);
 p(g,'M'+(-w*.57)+' 0L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(-w*.08)+' '+(-h*.54)+' '+(-w*.08)+' 0Z',a);
 p(g,'M'+(-w*.08)+' 0V'+(-h*.54)+'L0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(w*.55)+' 0Z',c);
 p(g,'M'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(-w*.08)+' '+(-h*.54)+'Z',d);
 st(g,'M'+(-w*.57)+' -3L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67),d+'bf',1.1);st(g,'M0 '+(-h)+'L'+(-w*.08)+' '+(-h*.54)+'V'+(-h*.15),d+'88',1.2);
 if(shine>0){g.globalAlpha=shine*.75;st(g,'M'+(-w*.08)+' -3V'+(-h*.54)+'L0 '+(-h),d,2.4);g.globalAlpha=1}
 g.restore()
}
function cluster(g,x,y,s,k,t,lit=0){
 const a=palettes[k][0];g.save();g.translate(x,y);g.scale(s,s);light(g,0,-34,104+lit*58,a,.93);e(g,0,7,52,12,a+'26');
 p(g,'M-49 3L-33 -7 -16 -4 16 -12 50 -3 44 10 -32 12Z','#314c65');
 gem(g,-22,0,45,15,-.31,k,lit);gem(g,2,-2,94,30,-.06,k,lit);gem(g,25,2,58,22,.35,k,lit);gem(g,-38,6,28,15,-.49,k,lit);gem(g,39,6,33,13,.62,k,lit);g.restore()
}
function leaf(g,x,y,h,r,k){g.save();g.translate(x,y);g.rotate(r);const [a,b,c]=palettes[k];p(g,'M0 3Q'+(-h*.16)+' '+(-h*.3)+' '+(-h*.12)+' '+(-h*.58)+'L0 '+(-h)+' '+(h*.12)+' '+(-h*.58)+'Q'+(h*.14)+' '+(-h*.28)+' 0 3Z',b);p(g,'M0 3L0 '+(-h)+' '+(-h*.12)+' '+(-h*.58)+'Z',a);st(g,'M0 0V'+(-h*.92),c+'8a',1);g.restore()}
function flower(g,x,y,s,k,t,lit=0){
 g.save();g.translate(x,y);g.scale(s,s);const a=palettes[k][0],sway=Math.sin(t/1500+x*.02)*3;
 st(g,'M0 0Q-4 -24 '+sway+' -55','#679da3',3);leaf(g,-2,-16,24,-.85,'mint');leaf(g,0,-28,18,.9,'mint');g.translate(sway,-56);light(g,0,0,35+lit*37,a,.95);g.rotate(Math.sin(t/2100+x)*.055);
 for(let i=0;i<7;i++){g.save();g.rotate(TAU*i/7);p(g,'M0 4L-10 -9 -6 -23 0 -29 8 -20 11 -9Z',palettes[k][i%2]);p(g,'M0 4V-29L8 -20 11 -9Z',palettes[k][2]);st(g,'M0 3L0 -29 -6 -23',palettes[k][3]+'aa',1);g.restore()}gem(g,0,5,11,9,0,'gold',lit);g.restore()
}
const GARDEN_OBJECTS=[
 {id:'rose',name:'Crystal flowers',x:168,y:474,k:'rose',type:'flower'},
 {id:'snake',name:'Crystal snake',x:288,y:527,k:'mint',type:'snake'},
 {id:'tree',name:'Crystal tree',x:502,y:390,k:'gold',type:'tree'},
 {id:'pool',name:'Moon pool',x:555,y:521,k:'blue',type:'pool'},
 {id:'moth',name:'Crystal butterfly',x:726,y:438,k:'violet',type:'moth'},
 {id:'beetle',name:'Crystal beetle',x:855,y:537,k:'gold',type:'beetle'},
 {id:'spire',name:'Singing crystals',x:916,y:454,k:'blue',type:'spire'},
 {id:'arch',name:'Singing quartz arch',x:1265,y:380,k:'gold'},
 {id:'tortoise',name:'Crystal tortoise',x:1460,y:530,k:'mint'},
 {id:'lotus',name:'Crystal lotus fountain',x:1660,y:460,k:'rose'},
 {id:'dragonfly',name:'Crystal dragonfly',x:1870,y:425,k:'violet'},
 {id:'spirefall',name:'Crystal waterfall',x:2120,y:370,k:'blue'},
 {id:'bird',name:'Crystal bird',x:2360,y:465,k:'gold'}
];
export {GARDEN_OBJECTS};
export function gardenPath(x){return 587-24*Math.sin(x/180)+7*Math.cos(x/76)}
// The snake traces the shoreline, swims the moon pool and returns on land.
// A closed, arc-length sampled curve keeps its head and articulated tail
// moving at one continuous speed, with no position resets at the loop seam.
const snakeNodes=[[252,529,0],[302,518,.02],[349,504,.43],[421,482,.83],[503,470,.95],[590,483,.82],[668,501,.62],[734,522,.18],[777,539,0],[750,557,0],[660,563,0],[550,559,0],[440,551,0],[350,549,0],[282,549,0]];
function snakeCurve(v){
 const n=snakeNodes.length,w=((v%n)+n)%n,i=Math.floor(w),f=w-i,idx=(j)=>snakeNodes[(j+n)%n],a=idx(i-1),b=idx(i),c=idx(i+1),d=idx(i+2);
 const interp=k=>.5*((2*b[k])+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f*f*f);
 return {x:interp(0),y:interp(1),wet:cl(interp(2))}
}
const snakeTrack=[];let snakeLength=0;
for(let i=0;i<=360;i++){const v=snakeCurve(i*snakeNodes.length/360);const prev=snakeTrack[snakeTrack.length-1];if(prev)snakeLength+=Math.hypot(v.x-prev.x,v.y-prev.y);snakeTrack.push({...v,d:snakeLength})}
function snakeAt(s,t){
 const d=((s%snakeLength)+snakeLength)%snakeLength;let lo=0,hi=snakeTrack.length-1;while(hi-lo>1){const mid=(hi+lo)>>1;if(snakeTrack[mid].d<d)lo=mid;else hi=mid}const a=snakeTrack[lo],b=snakeTrack[hi],f=(d-a.d)/Math.max(.001,b.d-a.d),x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,wet=a.wet+(b.wet-a.wet)*f,theta=Math.atan2(b.y-a.y,b.x-a.x),wave=Math.sin(s*.065-t*.0032)*(5+wet*4);
 return {x:x-Math.sin(theta)*wave,y:y+Math.cos(theta)*wave+wet*4,wet,theta}
}
export function gardenObjectPose(obj,t){if(obj.id!=='snake')return obj;const h=snakeAt(t*.065+115,t);return {...obj,x:h.x,y:h.y-5,wet:h.wet}}
function ripple(g,x,y,u,r=1){g.save();g.globalAlpha=(1-u)*.68;g.strokeStyle='#bafdf2';g.lineWidth=1.2;g.beginPath();g.ellipse(x,y,(6+u*24)*r,(2+u*7)*r,0,0,TAU);g.stroke();g.restore()}
// A segment is above or beneath the surface independently. Underwater
// drawing goes between the water bed and its translucent surface layer;
// dry drawing goes over the bank only. Both layers use precisely one route.
const POOL_PATH='M325 438Q413 406 518 432Q620 405 720 439Q815 465 756 503Q704 547 603 554Q477 561 397 536Q318 527 296 491Q275 458 325 438Z';
function snake(g,t,u,pass='dry'){
 const dist=t*.065+115,head=snakeAt(dist,t),points=[];
 for(let i=0;i<15;i++){const v=i/14,q=snakeAt(dist-(1-v)*111,t),amp=Math.sin(Math.PI*u)*Math.sin(v*TAU)*4;points.push({...q,x:q.x-Math.sin(q.theta)*amp,y:q.y+Math.cos(q.theta)*amp})}
 const underwater=pass==='underwater',surface=pass==='surface';
 const smooth=v=>{const a=cl(v);return a*a*(3-2*a)};
 const immersed=q=>smooth((q.wet-.01)/.29);
 if(surface){
  // Each crossing section pushes a tiny wake through the water. A deep
  // swimming head produces only faint circles and occasional rising air.
  g.save();g.clip(new Path2D(POOL_PATH));
  for(let i=0;i<points.length;i+=3){const q=points[i];if(q.wet>.025&&q.wet<.49){const phase=(t*.001+i*.13)%1;ripple(g,q.x,q.y+2,phase,.53+q.wet*.5)}}
  if(head.wet>.03){const shallow=1-smooth((head.wet-.35)/.55);if(shallow>.03){g.globalAlpha=shallow;ripple(g,head.x,head.y,(t*.00145)%1,1.15);ripple(g,head.x,head.y,(t*.00145+.5)%1,.85);g.globalAlpha=1}
   for(let j=0;j<4;j++){const f=(t*.0016+j*.25)%1,xx=head.x+Math.sin(j*2.4+f*2)*8,yy=head.y-f*(7+head.wet*15),r=.7+1.7*f;g.globalAlpha=(1-f)*(.5+head.wet*.3);g.strokeStyle='#c4fff1';g.lineWidth=.7;g.beginPath();g.arc(xx,yy,r,0,TAU);g.stroke();g.globalAlpha=1}
   if(head.wet<.34&&head.wet>.05)for(let j=0;j<3;j++){const f=(t*.002+j/3)%1;e(g,head.x+Math.cos(j*2.4)*f*12,head.y-7*f,1.6*(1-f)+.7,1.2*(1-f)+.5,'#c5fff5b0')}
  }g.restore();return
 }
 g.save();if(underwater)g.clip(new Path2D(POOL_PATH));
 for(let i=0;i<points.length;i++){const q=points[i],r=3.5+i*.41,sub=immersed(q),deep=smooth((q.wet-.3)/.58),alpha=underwater?sub*(.48-.35*deep):1-sub;if(alpha<.015)continue;
  if(!underwater)e(g,q.x,q.y+3,6,2,'#07132156');
  g.save();g.translate(q.x+(underwater?Math.sin(t*.004+i)*q.wet*2.7:0),q.y+(underwater?3+q.wet*12:0));g.rotate(q.theta);if(underwater)g.scale(1,.76);g.globalAlpha=alpha;
  p(g,'M'+(-r)+' 0L'+(-r*.45)+' '+(-r)+' '+(r*.7)+' '+(-r*.7)+' '+r+' 0 '+(r*.6)+' '+r+' '+(-r*.55)+' '+(r*.7)+'Z',underwater?'#6cb9bc':palettes.mint[i%2]);
  p(g,'M'+(-r)+' 0H'+r+'L'+(r*.6)+' '+r+' '+(-r*.55)+' '+(r*.7)+'Z',underwater?'#245669':'#438f9f');g.restore()
 }
 const h=head,sub=immersed(h),deep=smooth((h.wet-.3)/.58),alpha=underwater?sub*(.48-.35*deep):1-sub;
 if(alpha>.015){
  if(!underwater)light(g,h.x,h.y-5,43+u*30,'#9bf7bd',.67*alpha);
  g.save();g.translate(h.x+(underwater?Math.sin(t*.004)*h.wet*2.7:0),h.y+(underwater?3+h.wet*12:0));g.rotate(h.theta);if(underwater)g.scale(1,.76);g.globalAlpha=alpha;
  p(g,'M-10 0L-9 -12 4 -16 17 -7 15 4 0 10Z',underwater?'#6cb9bc':'#a6eac9');p(g,'M-9 -12L4 -16 17 -7 2 -4Z',underwater?'#a0d6cc':'#d9ffe6');
  if(!underwater){e(g,9,-5,2.5,3,'#182f46');e(g,10,-6,1,1,'#fffde1');if(u>.2)st(g,'M15 4l9 2 4 -3m-4 3 3 4','#f0a5bd',1.2)}g.restore()
 }g.restore()
}
function moth(g,x,y,t,u){
 y-=12+Math.sin(t*.002+x)*6+Math.sin(Math.PI*u)*40;g.save();g.translate(x,y);light(g,0,0,52+u*30,'#f5b9e3');const f=.38+.62*Math.abs(Math.sin(t*.005+u*8));for(const side of [-1,1]){g.save();g.scale(side*f,1);p(g,'M2 1L9 -27 31 -34 29 -11 12 0 26 18 10 22 0 6Z','#d9a9e2');p(g,'M2 1L9 -27 31 -34 15 -16 12 0Z','#f5c6e8');p(g,'M2 1L12 0 26 18 10 22Z','#8c78ca');st(g,'M2 1L15 -16 31 -34M12 0L26 18','#fff0fa',1);g.restore()}p(g,'M-3 -6L0 -13 4 -6 4 9 0 13 -4 9Z','#eaf9dc');st(g,'M-2 -10l-5 -6M2 -10l5 -6','#f8edc2',1.2);g.restore()
}
function beetle(g,x,y,t,u){g.save();g.translate(x+Math.sin(t*.0015)*9+u*15,y);light(g,0,-10,43+u*25,'#f6d88c');e(g,0,6,25,8,'#16394b');for(let i=0;i<3;i++){const yy=-7+i*9;st(g,'M-11 '+yy+'l-14 5 -3 -5M11 '+yy+'l14 5 3 -5','#87afaa',2)}p(g,'M0 -27L18 -17 20 6 5 15 -16 7 -20 -12Z','#cba968');p(g,'M0 -27L2 1 -16 7 -20 -12Z','#f8dea2');p(g,'M2 1L18 -17 20 6 5 15Z','#ac7758');st(g,'M0 -26L2 1 5 14M2 1L18 -17','#fff2cf',1.5);e(g,-5,-22,3,4,'#233d55');e(g,5,-22,3,4,'#233d55');g.restore()}
function tree(g,t,u){
 g.save();g.translate(500,400);light(g,0,-142,190+u*75,'#e5aacd',.83);light(g,-55,-84,110,'#b8f4ca',.68);p(g,'M-42 8L-24 -24 -18 -105 -37 -168 -23 -190 0 -145 23 -212 39 -205 24 -119 47 -153 59 -138 23 -77 27 -22 45 10 13 19Z','#554879');p(g,'M-24 -24L-18 -105 -37 -168 -23 -190 0 -145 -1 -15 13 19Z','#9279b4');st(g,'M-1 -15V-145L23 -212M-1 -104L-37 -168M16 -85L59 -138','#f3d7e1',3);
 // Mineral branches visibly cradle each crown; gold veins follow the branch
 // to the crystal tip, including the two lateral branches.
 const limbs=[
 ['M-8 -116L-34 -154 -65 -159 -60 -146 -30 -135 -12 -96Z','#816eac'],
 ['M-5 -136L-19 -166 -35 -180 -32 -166 -11 -146Z','#b49dc9'],
 ['M0 -144L-8 -220 8 -220 7 -146Z','#aa92c4'],
 ['M15 -118L30 -162 45 -204 34 -198 7 -152Z','#8574ad'],
 ['M10 -84L36 -119 56 -132 66 -128 39 -105 20 -65Z','#9589b6'],
 ['M-10 -92L-56 -112 -96 -119 -92 -108 -57 -101 -18 -73Z','#9a85bb'],
 ['M15 -62L52 -103 85 -112 78 -101 57 -91 23 -44Z','#8877a7'],
 ['M-4 -71L-13 -108 -18 -107 -10 -62Z','#9c86bc'],
 ['M16 -55L38 -87 42 -85 25 -40Z','#baa1cc']];
 for(const [d,c] of limbs){p(g,d,c);st(g,d,'#d9bed957',1)}
 p(g,'M-45 1Q-82 11 -112 25L-62 17 -35 24 -5 18 32 24 77 26 45 9 17 2Z','#68628e');
 st(g,'M-108 24L-57 14 -23 19 -4 6M1 5L32 13 76 26','#dab7d9a0',2);
 const crowns=[[-64,-155,70,26,-.6,'mint'],[-31,-174,90,29,-.29,'rose'],[0,-214,118,37,0,'gold'],[25,-185,78,27,.3,'rose'],[56,-132,80,27,.56,'mint'],[-95,-119,51,21,-.8,'violet'],[83,-111,49,20,.8,'violet'],[-10,-105,63,21,-.48,'gold'],[38,-86,56,21,.6,'rose']];for(const a of crowns){gem(g,...a,.3+u*.7);const [cx,cy,h,w,rot,k]=a;light(g,cx+Math.sin(rot)*h*.5,cy-Math.cos(rot)*h*.5,42+u*16,palettes[k][0]);}
 for(const [x,y,k,r] of [[-45,-148,'rose',-.67],[-58,-142,'mint',-.5],[-20,-175,'gold',.25],[14,-188,'violet',.34],[33,-155,'rose',.62],[49,-110,'mint',.8],[-78,-105,'violet',-.7],[69,-92,'gold',.7],[-17,-88,'mint',-.5],[22,-78,'rose',.45]])gem(g,x,y,22+(Math.abs(x)%12),9,r,k,.45);
 for(let j=0;j<8;j++){const y=-18-j*18;st(g,'M-7 '+(y+7)+'L-1 '+y+' '+(3+j%3*3)+' '+(y-9),'#ffdbb4bd',1.8)}

 for(let i=0;i<12;i++){const x=(i%6-2.5)*15,y=-63-(i*37%89);if(i%3!==0||u){e(g,x,y,1.5+u*2,1.5+u*2,'#fff6bc')}}g.restore()
}
function drawFirstGarden(g,t,actions={}){
 const age=id=>cl(1-(t-(actions[id]||-1e8))/1600);const bg=g.createLinearGradient(0,0,0,700);bg.addColorStop(0,'#090f25');bg.addColorStop(.45,'#14283d');bg.addColorStop(1,'#112d39');g.fillStyle=bg;g.fillRect(0,0,1000,700);
 light(g,500,250,300,'#9b91d7',.48);light(g,234,375,160,'#69c7cf',.42);light(g,815,390,190,'#b9a4df',.45);
 // Cavern folds and long crystalline stalactites frame the jewel-tree opening.
 p(g,'M0 0H1000V145L920 181 875 145 792 177 725 100 674 141 590 80 522 103 431 61 346 111 260 81 195 152 111 116 0 205Z','#11192e');
 p(g,'M0 0H1000V42L889 72 860 145 827 67 721 44 681 92 640 44 542 30 486 73 444 33 319 50 263 122 216 62 135 83 86 212 41 97 0 123Z','#1c2c43');
 for(const [x,y,h,w,k] of [[65,46,145,27,'blue'],[220,25,94,28,'violet'],[395,18,54,14,'rose'],[700,30,76,22,'mint'],[885,33,170,39,'blue'],[965,18,103,21,'violet']]){p(g,'M'+(x-w*1.4)+' 0L'+(x+w*1.3)+' 0 '+(x+w*.87)+' '+(y+9)+' '+(x+w*.22)+' '+(y+23)+' '+(x-w*.88)+' '+(y+11)+'Z','#243951');gem(g,x,y,h,w,Math.PI,k,.2);light(g,x,y+h*.58,w*3.1,palettes[k][0])}
 p(g,'M0 250L101 185 168 243 248 199 324 295 385 241 457 295 523 254 600 312 680 216 749 262 837 186 913 248 1000 199V463H0Z','#20354e');
 p(g,'M0 320L86 280 155 326 216 291 305 354 380 319 465 363 547 315 657 354 736 295 815 327 892 289 1000 324V503H0Z','#2b4560');
 for(const [x,y,s,k] of [[74,350,.75,'blue'],[147,371,.56,'violet'],[249,361,.75,'rose'],[345,392,.44,'mint'],[630,363,.6,'violet'],[748,379,.62,'blue'],[842,353,.82,'rose'],[954,376,.68,'mint']])cluster(g,x,y,s,k,t);
 // Terraced bedrock carries the plants down to a single reflective moon pool.
 p(g,'M0 415Q94 392 183 405L282 422 363 404 453 430 574 410 647 428 746 397 830 427 919 409 1000 423V700H0Z','#244353');
 p(g,'M0 442L106 420 187 433 278 451 376 428 471 451 558 433 657 460 759 427 868 450 1000 430V700H0Z','#2a4c5b');
 // Darker facets cut through the terraced stone, with small crystalline
 // seams reflecting the colour of each nearby cluster.
 for(const [d,c] of [['M0 427L102 411 136 427 106 448 39 446 0 460Z','#152f46'],['M188 433L278 451 330 437 300 473 233 472Z','#395965'],['M754 426L842 409 872 427 824 458 781 451Z','#1c3c50'],['M919 409L1000 423 1000 462 957 443Z','#1b344c']])p(g,d,c);
 st(g,'M34 438L103 423 133 431M191 445L269 461 310 449M764 442L812 429 832 437M941 432L983 441','#a2c7bd46',1.5);
 const water=g.createLinearGradient(0,415,0,635);water.addColorStop(0,'#32657a');water.addColorStop(.22,'#245269');water.addColorStop(.58,'#164858');water.addColorStop(1,'#10283e');
 p(g,POOL_PATH,water);
 // A genuine separate surface layer covers the underwater animal. The
 // refracted body is dimmer beneath this water; all reflections and ripples
 // are painted after that layer, never behind its submerged facets.
 snake(g,t,age('snake'),'underwater');
 const surface=g.createLinearGradient(0,432,0,556);surface.addColorStop(0,'#4c98b13b');surface.addColorStop(.45,'#1c4a6480');surface.addColorStop(1,'#14394c4b');p(g,POOL_PATH,surface);
 st(g,'M325 438Q413 406 518 432Q620 405 720 439Q815 465 756 503Q704 547 603 554Q477 561 397 536Q318 527 296 491Q275 458 325 438Z','#a5d5d4b0',3);
 for(let j=0;j<19;j++){const y=446+j*5,x=500+Math.sin(j*2.16)*135,w=10+j%5*10+Math.sin(t*.002+j)*6;st(g,'M'+(x-w)+' '+y+'q'+w+' -3 '+2*w+' 0',j%4===0?'#e9dcbb7a':'#d2f9e86c',1.4)}
 // Irregular vertical shards of the tree's reflection are visible between ripples.
 for(const [x,y,w,h,c] of [[475,440,10,56,'#e6b7d7'],[502,437,12,76,'#f3deb0'],[528,444,8,44,'#b5eccc'],[449,444,7,36,'#b6a5e3'],[553,449,9,29,'#d7b2df']]){g.save();g.globalAlpha=.36;for(let j=0;j<7;j++){const yy=y+j*h/7,xx=x+Math.sin(t*.002+j*1.6)*4;st(g,'M'+(xx-w)+' '+yy+'q'+w+' -2 '+(w*2)+' 0',c,2)}g.restore()}
 for(const [x,y,r,c] of [[390,469,46,'#e2b8e3'],[500,479,74,'#eed8b2'],[670,477,41,'#a5e6ce']])light(g,x,y,r,c,.75);
 const pool=age('pool');if(pool){g.save();g.globalAlpha=pool;g.strokeStyle='#d7ffef';for(let j=0;j<3;j++){g.beginPath();g.ellipse(555,520,(1-pool)*150+8+j*23,(1-pool)*27+3+j*4,0,0,TAU);g.stroke()}g.restore()}
 tree(g,t,age('tree'));
 // Individually placed clusters of flowers grow at the water's rocky edges.
 for(const [x,y,s,k] of [[48,490,.8,'mint'],[105,520,.8,'gold'],[156,484,.95,'rose'],[179,490,1.1,'rose'],[206,478,.8,'violet'],[230,516,.6,'gold'],[348,435,.53,'gold'],[399,433,.59,'rose'],[608,436,.7,'mint'],[723,454,.82,'violet'],[788,519,.85,'rose'],[807,491,1,'gold'],[887,505,.86,'mint'],[954,523,.7,'rose']])flower(g,x,y,s,k,t,(x>=120&&x<=230)?age('rose'):0);
 for(const [x,y,s,k] of [[26,544,.9,'violet'],[86,477,.66,'blue'],[246,469,.61,'mint'],[319,435,.47,'rose'],[677,434,.45,'mint'],[795,466,.63,'violet'],[917,463,1.14,'blue'],[982,482,.71,'rose']])cluster(g,x,y,s,k,t,x>880?age('spire'):0);
 // Crystal-sand shoreline is one continuous walkable strip, with flanking
 // beds and subtle tiles rather than inaccessible islands or dead ends.
 p(g,'M0 566Q110 530 248 562Q405 596 550 574Q702 549 834 568Q935 566 1000 535V700H0Z','#294953');
 p(g,'M0 584Q110 548 248 580Q405 614 550 592Q702 567 834 586Q935 584 1000 553L1000 644Q884 627 798 645L664 638 524 658 389 632 239 655 105 629 0 640Z','#3a5f65');
 st(g,'M0 584Q110 548 248 580Q405 614 550 592Q702 567 834 586Q935 584 1000 553','#b9c9af6f',2.4);
 // Shallow coloured pools of light wash across the walkable mineral floor.
 for(const [x,y,r,k] of [[104,567,90,'rose'],[280,575,100,'mint'],[500,585,90,'gold'],[760,577,95,'violet'],[915,563,105,'blue']])light(g,x,y,r,palettes[k][0],.29);
 for(let j=0;j<18;j++){const x=20+j*57,y=gardenPath(x)+20+(j%2)*14;st(g,'M'+x+' '+y+'l19 -4 14 5','#abc8b451',1.3)}
 snake(g,t,age('snake'),'dry');snake(g,t,age('snake'),'surface');moth(g,726,438,t,age('moth'));beetle(g,855,537,t,age('beetle'));
 // Near foliage creates depth without obstructing the player or targets.
 for(const [x,y,s,k] of [[10,708,1.45,'blue'],[72,709,.86,'rose'],[193,719,.65,'gold'],[800,722,.8,'violet'],[918,707,.9,'mint'],[991,714,1.35,'rose']])cluster(g,x,y,s,k,t);
 for(const base of GARDEN_OBJECTS){const obj=gardenObjectPose(base,t),u=age(obj.id);if(u){const c=palettes[obj.k][0];light(g,obj.x,obj.y-27,90+100*(1-u),c);for(let j=0;j<14;j++){const a=j*2.399,rad=(1-u)*(30+j%5*11),xx=obj.x+Math.cos(a)*rad,yy=obj.y-30+Math.sin(a)*rad*.6-30*(1-u);g.globalAlpha=u;st(g,'M'+(xx-4)+' '+yy+'h8m-4 -4v8',c,1.8);g.globalAlpha=1}}}
 // Dark corner vignette lets the illuminated objects and centre remain
 // bright; keep the shoreline centre and Bunny Fox free of the shadow.
 const shade=g.createRadialGradient(500,350,220,500,350,690);shade.addColorStop(0,'#080f2500');shade.addColorStop(.63,'#080f2515');shade.addColorStop(1,'#080f2577');g.fillStyle=shade;g.fillRect(0,0,1000,700);
 for(let j=0;j<25;j++){const x=(j*127+Math.sin(t*.0008+j)*13)%1000,y=110+j*79%430,alpha=.12+.30*(.5+.5*Math.sin(t*.002+j));g.globalAlpha=alpha;e(g,x,y,1.3,1.3,'#f5e2bb');g.globalAlpha=1}
}

// Beyond the moon pool are a quartz arch and a cavern spring. Terrain spans
// the full width; the inner camera, not the page, reveals the next landmarks.
export const GARDEN_WIDTH=2500;
function tortoise(g,x,y,t,u){
 g.save();g.translate(x+Math.sin(t*.001)*8,y);light(g,0,-14,63+u*28,'#a6f3bf',.8);e(g,0,7,34,8,'#0718276d');
 for(let i=0;i<4;i++){const xx=-23+i*13,dy=Math.sin(t*.005+i)*4;g.save();g.translate(xx,dy);p(g,'M-5 -8L9 -7 10 3 2 8 -6 3Z','#74bdac');g.restore()}
 p(g,'M-32 -6L-25 -28 -3 -41 20 -34 32 -13 23 1 -21 2Z','#70b6ae');p(g,'M-25 -28L-3 -41 11 -24 -7 -9Z','#c7f8cb');p(g,'M11 -24L20 -34 32 -13 23 1 -7 -9Z','#468a9b');p(g,'M-32 -6L-25 -28 -7 -9 -21 2Z','#93d6bd');st(g,'M-3 -41L11 -24 -7 -9 -25 -28M11 -24L32 -13M-7 -9L-21 2','#ecffdb8a',1.8);
 g.translate(29,-8);p(g,'M-6 -4L0 -14 12 -12 19 -4 14 4 0 7Z','#9ed8ba');e(g,12,-6,2.6,3,'#142e44');e(g,13,-7,.9,1,'#fff9ce');g.restore()
}
function bird(g,x,y,t,u){g.save();g.translate(x,y-Math.sin(Math.PI*u)*45-Math.sin(t*.0017)*4);light(g,0,-12,58+u*35,'#ffe6ab',.85);const flap=u?Math.sin(t*.017)*.7:0;g.save();g.rotate(-flap);p(g,'M0 1L-28 -25 -37 -11 -10 9Z','#d7caa1');p(g,'M0 1L-28 -25 -18 -8 -10 9Z','#ffe5bb');g.restore();p(g,'M-9 11L-16 -6 -6 -22 10 -23 21 -8 12 10 0 17Z','#e3bd80');p(g,'M-16 -6L-6 -22 10 -23 1 -7Z','#fff5ce');p(g,'M1 -7L21 -8 12 10 0 17Z','#aa856a');p(g,'M18 -11L30 -5 18 -1Z','#f7c88d');e(g,12,-12,2.7,3,'#203249');e(g,12.6,-13,.9,1,'#fff9df');st(g,'M-3 15l-3 8m10 -7 3 7','#e5bb82',2.2);g.restore()}
function drawFurtherGarden(g,t,actions,viewX){
 const age=id=>cl(1-(t-(actions[id]||-1e8))/1600);
 const bg=g.createLinearGradient(1000,0,1000,700);bg.addColorStop(0,'#090f25');bg.addColorStop(.46,'#14283d');bg.addColorStop(1,'#112d39');g.fillStyle=bg;g.fillRect(1000,0,1500,700);
 light(g,1280,270,230,'#bfa9dc',.48);light(g,1660,410,180,'#e2a7ca',.57);light(g,2120,330,260,'#73d6d9',.65);light(g,2360,370,150,'#f0ce91',.46);
 // One sculpted vault with receding rock folds rather than separate cards.
 p(g,'M1000 0H2500V162L2430 213 2320 136 2215 187 2133 101 2030 147 1945 78 1827 126 1710 70 1610 148 1524 90 1420 153 1322 66 1180 127 1070 76 1000 123Z','#11192e');
 p(g,'M1000 0H2500V42L2429 90 2350 127 2288 57 2190 37 2108 93 2030 45 1960 32 1840 78 1760 37 1690 99 1615 45 1510 35 1410 89 1302 45 1210 65 1120 138 1000 85Z','#24364e');
 p(g,'M1000 275L1085 229 1180 175 1285 259 1387 203 1470 282 1580 200 1660 287 1780 233 1880 320 1990 230 2060 275 2170 165 2240 221 2360 178 2500 245V438H1000Z','#25394f');
 p(g,'M1000 337L1120 295 1220 335 1325 286 1420 352 1533 288 1630 340 1720 302 1810 348 1940 288 2050 359 2170 295 2270 346 2370 288 2500 338V461H1000Z','#2c4660');
 for(const [x,y,h,w,k] of [[1080,41,115,31,'blue'],[1340,23,75,20,'rose'],[1555,49,120,29,'gold'],[1790,34,101,27,'violet'],[1980,20,63,20,'mint'],[2250,25,147,34,'blue'],[2450,34,105,26,'rose']]){p(g,'M'+(x-w*1.4)+' 0h'+(w*2.8)+'l'+(-w*.5)+' '+(y+13)+' -'+(w*1.5)+' -2Z','#2d435b');gem(g,x,y,h,w,Math.PI,k,.65);light(g,x,y+h*.6,w*2.8,palettes[k][0],.65)}
 // Quartz arch: split rock columns support the high crystalline keystone.
 const archU=age('arch');g.save();g.translate(1265,415);light(g,0,-110,170+archU*40,'#eec997',.85);
 p(g,'M-145 15L-132 -74 -111 -153 -66 -214 1 -235 71 -214 118 -155 137 -73 145 15H88L80 -77 58 -131 24 -165 -13 -170 -51 -152 -77 -112 -88 -58 -91 15Z','#334a63');
 p(g,'M-145 15L-132 -74 -111 -153 -66 -214 1 -235 0 -198 -54 -180 -87 -131 -102 -65 -107 15Z','#50647d');
 p(g,'M1 -235L71 -214 118 -155 137 -73 145 15H112L99 -80 69 -153 34 -187Z','#233851');
 st(g,'M-132 -75L-101 -89 -84 -132M-66 -214L-46 -191 -6 -204M71 -214L63 -186 86 -162M120 -151L96 -139 110 -112','#9aadb47a',3);
 for(const [x,y,h,w,r,k] of [[-100,-106,48,20,-.8,'rose'],[-64,-173,65,24,-.55,'violet'],[0,-232,75,28,0,'gold'],[69,-172,65,24,.55,'mint'],[106,-108,51,20,.75,'blue']]){gem(g,x,y,h,w,r,k,archU+.3);light(g,x,y-h*.3,47, palettes[k][0],.65)}
 g.restore();
 // Contoured crystal terraces and the springs along the same walkable bank.
 p(g,'M1000 423Q1090 402 1190 422Q1330 443 1460 421Q1585 397 1725 427Q1885 448 2040 418Q2225 400 2500 425V700H1000Z','#244353');
 p(g,'M1000 430Q1108 449 1230 442Q1370 424 1490 452Q1590 436 1730 450Q1910 423 2060 448Q2250 431 2500 454V700H1000Z','#2a4c5b');
 p(g,'M1490 470Q1530 436 1620 433Q1720 424 1770 461Q1810 499 1730 523Q1625 548 1530 520Q1470 501 1490 470Z','#16455a');
 st(g,'M1490 470Q1530 436 1620 433Q1720 424 1770 461Q1810 499 1730 523Q1625 548 1530 520Q1470 501 1490 470Z','#8dd2ce8a',2);
 for(let j=0;j<12;j++){const x=1530+(j*41)%230,y=458+(j*13)%60;st(g,'M'+x+' '+y+'q14 -3 27 0','#a8e1db66',1.2)}
 // A many-petalled crystal lotus cradles a glowing fountain.
 const lu=age('lotus');g.save();g.translate(1660,470);light(g,0,-26,102+lu*40,'#f2b9d9',.95);
 e(g,0,8,64,14,'#1b4255');for(let i=0;i<9;i++){g.save();g.rotate(i*TAU/9);g.scale(1,.60);p(g,'M0 4L-20 -16 -13 -40 2 -51 17 -32 18 -13Z',palettes.rose[i%2]);p(g,'M0 4L2 -51 17 -32 18 -13Z','#a569a5');st(g,'M0 4L2 -51','#ffdfedaf',1.4);g.restore()}
 gem(g,0,-5,45,18,0,'gold',.85);for(let i=0;i<12;i++){const u=(t*.001+i/12)%1,x=Math.sin(i*2.4)*(u*18+lu*36),y=-15-u*60;e(g,x,y,1.7+lu,2.4+lu,'#e7ffeea8')}g.restore();
 // The cavern spring emerges from an actual rock cavity and descends into
 // a shining second pool; broad sheet, fine ribbons, bubbles and ripples.
 const fu=age('spirefall');g.save();g.translate(2118,440);light(g,0,-128,185+fu*60,'#81e5dd',.86);
 p(g,'M-155 -5L-138 -132 -92 -213 -58 -254 32 -265 102 -230 156 -144 145 -18 99 12 -99 14Z','#263e56');
 p(g,'M-155 -5L-138 -132 -92 -213 -58 -254 -15 -254 -41 -204 -68 -140 -83 -45 -90 14Z','#405a6b');
 p(g,'M-75 -185L-54 -216 -19 -232 34 -228 63 -199 70 -166 48 -141 -42 -143Z','#101c35');
 const falls=g.createLinearGradient(0,-192,0,50);falls.addColorStop(0,'#78c3cf');falls.addColorStop(.45,'#b2f7e8');falls.addColorStop(1,'#83d2db');
 p(g,'M-42 -187Q-2 -196 45 -184L49 19Q4 41 -47 19Z',falls);
 for(let j=0;j<10;j++){const x=-39+j*9,y=-185+(t*.13+j*41)%204;st(g,'M'+x+' '+y+'v'+(23+j%3*8),'#f1fff5a8',1.9)}
 e(g,0,33,112,27,'#24556b');e(g,0,25,77,15,'#79cfd28a');for(let j=0;j<5;j++)ripple(g,0,26,(t*.0008+j*.2)%1,2+fu);
 for(const [x,y,s,k] of [[-115,-35,1.05,'mint'],[112,-22,.95,'blue'],[-70,-146,.63,'violet'],[72,-158,.6,'rose']])cluster(g,x,y,s,k,t,fu);
 g.restore();
 // The bedrock path spans the connected area. Its upper edge follows the
 // same ground function as Bunny Fox, making every visible landing safe.
 let path='M1000 553';for(let x=1050;x<=2500;x+=50)path+='L'+x+' '+(gardenPath(x)-15);p(g,path+'V700H1000Z','#294953');
 let walk='M1000 553';for(let x=1050;x<=2500;x+=50)walk+='L'+x+' '+(gardenPath(x)-15);let far='';for(let x=2500;x>=1000;x-=50)far+='L'+x+' '+(gardenPath(x)+55);p(g,walk+far+'Z','#3a5f65');st(g,walk,'#b9c9af66',2);
 for(let j=0;j<30;j++){const x=1015+j*50,y=gardenPath(x)+18+(j%2)*14;st(g,'M'+x+' '+y+'l18 -3 12 4','#91b6ac54',1.3)}
 for(const [x,y,s,k] of [[1110,530,.8,'mint'],[1183,461,.63,'rose'],[1370,490,.75,'gold'],[1450,480,.72,'violet'],[1550,532,.68,'mint'],[1790,505,.92,'rose'],[1880,530,.8,'gold'],[1980,535,.7,'violet'],[2275,516,.9,'mint'],[2410,505,1.05,'gold'],[2470,517,.75,'rose']]){cluster(g,x,y,s,k,t);flower(g,x+35,y+8,s*.85,k,t)}
 for(const [x,y,s,k] of [[1030,713,.7,'mint'],[1140,715,1.1,'violet'],[1420,715,.8,'rose'],[1720,710,1.1,'blue'],[1920,719,.85,'mint'],[2200,709,1.35,'rose'],[2435,715,1.15,'gold']])cluster(g,x,y,s,k,t);
 for(const [x,y,r,k] of [[1100,575,80,'mint'],[1330,575,85,'gold'],[1650,583,120,'rose'],[1850,580,85,'violet'],[2130,575,110,'blue'],[2360,575,90,'gold']])light(g,x,y,r,palettes[k][0],.3);
 tortoise(g,1460,530,t,age('tortoise'));moth(g,1870,425,t,age('dragonfly'));bird(g,2360,465,t,age('bird'));
 for(const obj of GARDEN_OBJECTS.filter(o=>o.x>1000)){const u=age(obj.id);if(!u)continue;const c=palettes[obj.k][0];light(g,obj.x,obj.y-24,70+(1-u)*95,c,.85);for(let i=0;i<13;i++){const a=i*2.4,rad=(1-u)*(35+i%4*15),x=obj.x+Math.cos(a)*rad,y=obj.y-28+Math.sin(a)*rad*.65;g.globalAlpha=u;st(g,'M'+(x-3)+' '+y+'h6m-3 -3v6',c,1.7);g.globalAlpha=1}}
 // Natural mineral buttress hides the transition between contiguous vaults.
 p(g,'M1000 0L1030 0 1043 97 1025 165 1039 248 1018 329 1000 370Z','#253a50');st(g,'M1023 40L1033 101 1018 166 1030 236 1015 314','#66859a46',2);
}
export function drawCrystalGarden(g,t,actions={},viewX=0){
 const x=Math.max(0,Math.min(GARDEN_WIDTH-1000,viewX));g.save();g.translate(-x,0);
 if(x<1000){g.save();g.beginPath();g.rect(0,0,1000,700);g.clip();drawFirstGarden(g,t,actions);g.restore()}
 if(x+1000>1000){g.save();g.beginPath();g.rect(1000,0,1500,700);g.clip();drawFurtherGarden(g,t,actions,x);g.restore()}
 g.restore();
}
