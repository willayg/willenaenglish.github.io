// Reward-only crystal garden. Logical geometry matches the expedition canvas;
// drawing and picking share the same authored, safe shoreline coordinates.
const TAU=Math.PI*2,cl=(v)=>Math.max(0,Math.min(1,v));
const p=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const st=(g,d,c,w=1.5)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const e=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
function light(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+'8a');q.addColorStop(.3,c+'34');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
const palettes={rose:['#f5c6d9','#d789ba','#965f9b','#ffe7e5'],mint:['#c9f7cb','#82d8b6','#488d9f','#e4fff0'],gold:['#fff1a9','#deb576','#ac715b','#fff9d4'],blue:['#c8f9ff','#75c8d5','#416ba7','#edfaff'],violet:['#dec4fa','#a28ad9','#695eab','#f9e6ff']};
function gem(g,x,y,h,w,rot,k='blue',shine=0){
 const [a,b,c,d]=palettes[k];g.save();g.translate(x,y);g.rotate(rot);
 p(g,'M'+(-w*.57)+' 0L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(w*.55)+' 0Z',b);
 p(g,'M'+(-w*.57)+' 0L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(-w*.08)+' '+(-h*.54)+' '+(-w*.08)+' 0Z',a);
 p(g,'M'+(-w*.08)+' 0V'+(-h*.54)+'L0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(w*.55)+' 0Z',c);
 p(g,'M'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67)+' '+(-w*.08)+' '+(-h*.54)+'Z',d);
 st(g,'M'+(-w*.57)+' -3L'+(-w*.64)+' '+(-h*.66)+' 0 '+(-h)+' '+(w*.61)+' '+(-h*.67),d+'a8',1);
 if(shine>0){g.globalAlpha=shine*.75;st(g,'M'+(-w*.08)+' -3V'+(-h*.54)+'L0 '+(-h),d,2.4);g.globalAlpha=1}
 g.restore()
}
function cluster(g,x,y,s,k,t,lit=0){
 const a=palettes[k][0];g.save();g.translate(x,y);g.scale(s,s);light(g,0,-32,90+lit*55,a);
 p(g,'M-49 3L-33 -7 -16 -4 16 -12 50 -3 44 10 -32 12Z','#526a8d');
 gem(g,-22,0,45,15,-.31,k,lit);gem(g,2,-2,94,30,-.06,k,lit);gem(g,25,2,58,22,.35,k,lit);gem(g,-38,6,28,15,-.49,k,lit);gem(g,39,6,33,13,.62,k,lit);g.restore()
}
function leaf(g,x,y,h,r,k){g.save();g.translate(x,y);g.rotate(r);const [a,b,c]=palettes[k];p(g,'M0 3Q'+(-h*.16)+' '+(-h*.3)+' '+(-h*.12)+' '+(-h*.58)+'L0 '+(-h)+' '+(h*.12)+' '+(-h*.58)+'Q'+(h*.14)+' '+(-h*.28)+' 0 3Z',b);p(g,'M0 3L0 '+(-h)+' '+(-h*.12)+' '+(-h*.58)+'Z',a);st(g,'M0 0V'+(-h*.92),c+'8a',1);g.restore()}
function flower(g,x,y,s,k,t,lit=0){
 g.save();g.translate(x,y);g.scale(s,s);const a=palettes[k][0],sway=Math.sin(t/1500+x*.02)*3;
 st(g,'M0 0Q-4 -24 '+sway+' -55','#679da3',3);leaf(g,-2,-16,24,-.85,'mint');leaf(g,0,-28,18,.9,'mint');g.translate(sway,-56);light(g,0,0,45+lit*33,a);g.rotate(Math.sin(t/2100+x)*.055);
 for(let i=0;i<7;i++){g.save();g.rotate(TAU*i/7);p(g,'M0 4L-10 -9 -6 -23 0 -29 8 -20 11 -9Z',palettes[k][i%2]);p(g,'M0 4V-29L8 -20 11 -9Z',palettes[k][2]);st(g,'M0 3L0 -29 -6 -23',palettes[k][3]+'aa',1);g.restore()}gem(g,0,5,11,9,0,'gold',lit);g.restore()
}
const GARDEN_OBJECTS=[
 {id:'rose',name:'Crystal flowers',x:168,y:474,k:'rose',type:'flower'},
 {id:'snake',name:'Crystal snake',x:288,y:527,k:'mint',type:'snake'},
 {id:'tree',name:'Crystal tree',x:502,y:390,k:'gold',type:'tree'},
 {id:'pool',name:'Moon pool',x:555,y:521,k:'blue',type:'pool'},
 {id:'moth',name:'Crystal butterfly',x:726,y:438,k:'violet',type:'moth'},
 {id:'beetle',name:'Crystal beetle',x:855,y:537,k:'gold',type:'beetle'},
 {id:'spire',name:'Singing crystals',x:916,y:454,k:'blue',type:'spire'}
];
export {GARDEN_OBJECTS};
export function gardenPath(x){return 587-24*Math.sin(x/180)+7*Math.cos(x/76)}
function snake(g,x,y,t,u){
 const k='mint',curl=u>0?Math.sin(u*Math.PI)*1.4:0;g.save();g.translate(x,y);e(g,0,4,58,10,'#0e263e48');light(g,0,-7,65+u*42,'#baf6cf');
 const points=Array.from({length:13},(_,i)=>{const v=i/12,phase=v*TAU*1.15+t*.0012+curl;return {x:-55+v*106-18*Math.sin(v*Math.PI)*curl,y:-6+Math.sin(phase)*11-18*v*v}});for(let i=0;i<points.length;i++){const q=points[i],n=points[Math.min(points.length-1,i+1)],r=4+i*.48,ang=Math.atan2(n.y-q.y,n.x-q.x);g.save();g.translate(q.x,q.y);g.rotate(ang);p(g,'M'+(-r)+' 0L'+(-r*.45)+' '+(-r)+' '+(r*.7)+' '+(-r*.7)+' '+r+' 0 '+(r*.6)+' '+r+' '+(-r*.55)+' '+(r*.7)+'Z',palettes[k][i%2]);p(g,'M'+(-r)+' 0H'+r+'L'+(r*.6)+' '+r+' '+(-r*.55)+' '+(r*.7)+'Z','#438f9f');g.restore()}
 const h=points[points.length-1];g.translate(h.x,h.y);p(g,'M-10 0L-9 -12 4 -16 17 -7 15 4 0 10Z','#a6eac9');p(g,'M-9 -12L4 -16 17 -7 2 -4Z','#d9ffe6');e(g,9,-5,2.5,3,'#182f46');e(g,10,-6,1,1,'#fffde1');if(u>.2)st(g,'M15 4l9 2 4 -3m-4 3 3 4','#f0a5bd',1.2);g.restore()
}
function moth(g,x,y,t,u){
 y-=12+Math.sin(t*.002+x)*6+Math.sin(Math.PI*u)*40;g.save();g.translate(x,y);light(g,0,0,52+u*30,'#f5b9e3');const f=.38+.62*Math.abs(Math.sin(t*.005+u*8));for(const side of [-1,1]){g.save();g.scale(side*f,1);p(g,'M2 1L9 -27 31 -34 29 -11 12 0 26 18 10 22 0 6Z','#d9a9e2');p(g,'M2 1L9 -27 31 -34 15 -16 12 0Z','#f5c6e8');p(g,'M2 1L12 0 26 18 10 22Z','#8c78ca');st(g,'M2 1L15 -16 31 -34M12 0L26 18','#fff0fa',1);g.restore()}p(g,'M-3 -6L0 -13 4 -6 4 9 0 13 -4 9Z','#eaf9dc');st(g,'M-2 -10l-5 -6M2 -10l5 -6','#f8edc2',1.2);g.restore()
}
function beetle(g,x,y,t,u){g.save();g.translate(x+Math.sin(t*.0015)*9+u*15,y);light(g,0,-10,43+u*25,'#f6d88c');e(g,0,6,25,8,'#16394b');for(let i=0;i<3;i++){const yy=-7+i*9;st(g,'M-11 '+yy+'l-14 5 -3 -5M11 '+yy+'l14 5 3 -5','#87afaa',2)}p(g,'M0 -27L18 -17 20 6 5 15 -16 7 -20 -12Z','#cba968');p(g,'M0 -27L2 1 -16 7 -20 -12Z','#f8dea2');p(g,'M2 1L18 -17 20 6 5 15Z','#ac7758');st(g,'M0 -26L2 1 5 14M2 1L18 -17','#fff2cf',1.5);e(g,-5,-22,3,4,'#233d55');e(g,5,-22,3,4,'#233d55');g.restore()}
function tree(g,t,u){
 g.save();g.translate(500,400);light(g,0,-142,230+u*85,'#e5aacd');light(g,-55,-84,122,'#b8f4ca');p(g,'M-42 8L-24 -24 -18 -105 -37 -168 -23 -190 0 -145 23 -212 39 -205 24 -119 47 -153 59 -138 23 -77 27 -22 45 10 13 19Z','#675f96');p(g,'M-24 -24L-18 -105 -37 -168 -23 -190 0 -145 -1 -15 13 19Z','#bca1ce');st(g,'M-1 -15V-145L23 -212M-1 -104L-37 -168M16 -85L59 -138','#f3d7e1',3);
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
export function drawCrystalGarden(g,t,actions={}){
 const age=id=>cl(1-(t-(actions[id]||-1e8))/1600);const bg=g.createLinearGradient(0,0,0,700);bg.addColorStop(0,'#141a39');bg.addColorStop(.45,'#263857');bg.addColorStop(1,'#183b44');g.fillStyle=bg;g.fillRect(0,0,1000,700);
 light(g,500,260,390,'#a6a1d7');light(g,234,375,210,'#69c7cf');light(g,815,390,240,'#b9a4df');
 // Cavern folds and long crystalline stalactites frame the jewel-tree opening.
 p(g,'M0 0H1000V145L920 181 875 145 792 177 725 100 674 141 590 80 522 103 431 61 346 111 260 81 195 152 111 116 0 205Z','#192442');
 p(g,'M0 0H1000V42L889 72 860 145 827 67 721 44 681 92 640 44 542 30 486 73 444 33 319 50 263 122 216 62 135 83 86 212 41 97 0 123Z','#34415b');
 for(const [x,y,h,w,k] of [[65,46,145,27,'blue'],[220,25,94,28,'violet'],[395,18,54,14,'rose'],[700,30,76,22,'mint'],[885,33,170,39,'blue'],[965,18,103,21,'violet']]){p(g,'M'+(x-w*1.4)+' 0L'+(x+w*1.3)+' 0 '+(x+w*.87)+' '+(y+9)+' '+(x+w*.22)+' '+(y+23)+' '+(x-w*.88)+' '+(y+11)+'Z','#3b506a');gem(g,x,y,h,w,Math.PI,k,.2);light(g,x,y+h*.58,w*3.1,palettes[k][0])}
 p(g,'M0 250L101 185 168 243 248 199 324 295 385 241 457 295 523 254 600 312 680 216 749 262 837 186 913 248 1000 199V463H0Z','#354a66');
 p(g,'M0 320L86 280 155 326 216 291 305 354 380 319 465 363 547 315 657 354 736 295 815 327 892 289 1000 324V503H0Z','#49647c');
 for(const [x,y,s,k] of [[74,350,.75,'blue'],[147,371,.56,'violet'],[249,361,.75,'rose'],[345,392,.44,'mint'],[630,363,.6,'violet'],[748,379,.62,'blue'],[842,353,.82,'rose'],[954,376,.68,'mint']])cluster(g,x,y,s,k,t);
 // Terraced bedrock carries the plants down to a single reflective moon pool.
 p(g,'M0 415Q94 392 183 405L282 422 363 404 453 430 574 410 647 428 746 397 830 427 919 409 1000 423V700H0Z','#355768');
 p(g,'M0 442L106 420 187 433 278 451 376 428 471 451 558 433 657 460 759 427 868 450 1000 430V700H0Z','#416a77');
 // Darker facets cut through the terraced stone, with small crystalline
 // seams reflecting the colour of each nearby cluster.
 for(const [d,c] of [['M0 427L102 411 136 427 106 448 39 446 0 460Z','#29495d'],['M188 433L278 451 330 437 300 473 233 472Z','#587a80'],['M754 426L842 409 872 427 824 458 781 451Z','#2f5263'],['M919 409L1000 423 1000 462 957 443Z','#2b5064']])p(g,d,c);
 st(g,'M34 438L103 423 133 431M191 445L269 461 310 449M764 442L812 429 832 437M941 432L983 441','#a2c7bd46',1.5);
 const water=g.createLinearGradient(0,415,0,635);water.addColorStop(0,'#75a6b3');water.addColorStop(.22,'#4a8397');water.addColorStop(.58,'#286279');water.addColorStop(1,'#183a5b');
 p(g,'M325 438Q413 406 518 432Q620 405 720 439Q815 465 756 503Q704 547 603 554Q477 561 397 536Q318 527 296 491Q275 458 325 438Z',water);
 st(g,'M325 438Q413 406 518 432Q620 405 720 439Q815 465 756 503Q704 547 603 554Q477 561 397 536Q318 527 296 491Q275 458 325 438Z','#a5d5d4b0',3);
 for(let j=0;j<19;j++){const y=446+j*5,x=500+Math.sin(j*2.16)*135,w=10+j%5*10+Math.sin(t*.002+j)*6;st(g,'M'+(x-w)+' '+y+'q'+w+' -3 '+2*w+' 0',j%4===0?'#e9dcbb7a':'#d2f9e86c',1.4)}
 // Irregular vertical shards of the tree's reflection are visible between ripples.
 for(const [x,y,w,h,c] of [[475,440,10,56,'#e6b7d7'],[502,437,12,76,'#f3deb0'],[528,444,8,44,'#b5eccc'],[449,444,7,36,'#b6a5e3'],[553,449,9,29,'#d7b2df']]){g.save();g.globalAlpha=.36;for(let j=0;j<7;j++){const yy=y+j*h/7,xx=x+Math.sin(t*.002+j*1.6)*4;st(g,'M'+(xx-w)+' '+yy+'q'+w+' -2 '+(w*2)+' 0',c,2)}g.restore()}
 for(const [x,y,r,c] of [[390,469,46,'#e2b8e3'],[500,479,74,'#eed8b2'],[670,477,41,'#a5e6ce']])light(g,x,y,r,c);
 const pool=age('pool');if(pool){g.save();g.globalAlpha=pool;g.strokeStyle='#d7ffef';for(let j=0;j<3;j++){g.beginPath();g.ellipse(555,520,(1-pool)*150+8+j*23,(1-pool)*27+3+j*4,0,0,TAU);g.stroke()}g.restore()}
 tree(g,t,age('tree'));
 // Individually placed clusters of flowers grow at the water's rocky edges.
 for(const [x,y,s,k] of [[48,490,.8,'mint'],[105,520,.8,'gold'],[156,484,.95,'rose'],[179,490,1.1,'rose'],[206,478,.8,'violet'],[230,516,.6,'gold'],[348,435,.53,'gold'],[399,433,.59,'rose'],[608,436,.7,'mint'],[723,454,.82,'violet'],[788,519,.85,'rose'],[807,491,1,'gold'],[887,505,.86,'mint'],[954,523,.7,'rose']])flower(g,x,y,s,k,t,(x>=120&&x<=230)?age('rose'):0);
 for(const [x,y,s,k] of [[26,544,.9,'violet'],[86,477,.66,'blue'],[246,469,.61,'mint'],[319,435,.47,'rose'],[677,434,.45,'mint'],[795,466,.63,'violet'],[917,463,1.14,'blue'],[982,482,.71,'rose']])cluster(g,x,y,s,k,t,x>880?age('spire'):0);
 // Crystal-sand shoreline is one continuous walkable strip, with flanking
 // beds and subtle tiles rather than inaccessible islands or dead ends.
 p(g,'M0 566Q110 530 248 562Q405 596 550 574Q702 549 834 568Q935 566 1000 535V700H0Z','#456a73');
 p(g,'M0 584Q110 548 248 580Q405 614 550 592Q702 567 834 586Q935 584 1000 553L1000 644Q884 627 798 645L664 638 524 658 389 632 239 655 105 629 0 640Z','#648588');
 st(g,'M0 584Q110 548 248 580Q405 614 550 592Q702 567 834 586Q935 584 1000 553','#b9c9af6f',2.4);
 for(let j=0;j<18;j++){const x=20+j*57,y=gardenPath(x)+20+(j%2)*14;st(g,'M'+x+' '+y+'l19 -4 14 5','#abc8b451',1.3)}
 snake(g,288,527,t,age('snake'));moth(g,726,438,t,age('moth'));beetle(g,855,537,t,age('beetle'));
 // Near foliage creates depth without obstructing the player or targets.
 for(const [x,y,s,k] of [[10,708,1.45,'blue'],[72,709,.86,'rose'],[193,719,.65,'gold'],[800,722,.8,'violet'],[918,707,.9,'mint'],[991,714,1.35,'rose']])cluster(g,x,y,s,k,t);
 for(const obj of GARDEN_OBJECTS){const u=age(obj.id);if(u){const c=palettes[obj.k][0];light(g,obj.x,obj.y-27,90+100*(1-u),c);for(let j=0;j<14;j++){const a=j*2.399,rad=(1-u)*(30+j%5*11),xx=obj.x+Math.cos(a)*rad,yy=obj.y-30+Math.sin(a)*rad*.6-30*(1-u);g.globalAlpha=u;st(g,'M'+(xx-4)+' '+yy+'h8m-4 -4v8',c,1.8);g.globalAlpha=1}}}
 for(let j=0;j<25;j++){const x=(j*127+Math.sin(t*.0008+j)*13)%1000,y=110+j*79%430,alpha=.12+.30*(.5+.5*Math.sin(t*.002+j));g.globalAlpha=alpha;e(g,x,y,1.3,1.3,'#f5e2bb');g.globalAlpha=1}
}
