// The secret spring beyond the bridge: a walkable, hand-authored desert garden.
// All art is vector and is drawn into the shared world's cached foreground tiles.
const path=d=>new Path2D(d);
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?path(d):d)};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(typeof d==='string'?path(d):d)};
export const OASIS_END=5560,OASIS_ARRIVAL=4745;
// Each date palm uses curved rachises and tapering leaflets, not a star of
// broad flat leaves. The silhouette and shade vary naturally with the crown.
const fronds=[
 [-104,-32,-66,-48],[-99,32,-62,-8],[-60,-81,-48,-55],[-12,-97,-28,-68],
 [62,-79,27,-66],[106,-28,67,-51],[102,39,69,-4],[39,61,24,7],[-39,59,-20,15]
];
function palm(g,x,y,h,lean){
 g.save();g.translate(x,y);g.scale(h/180,h/180);
 const bark=g.createLinearGradient(-13,0,lean+16,0);bark.addColorStop(0,'#827054');bark.addColorStop(.55,'#b29a71');bark.addColorStop(1,'#8d7459');
 fill(g,`M-11 0Q${lean*.22-15} -81 ${lean-6} -179L${lean+6} -179Q${lean*.5+12} -80 11 0Z`,bark);
 for(let j=1;j<13;j++){const t=j/13,xx=lean*t*t,yy=-180*t;stroke(g,`M${xx-8+t*3} ${yy-1}q7 6 ${15-t*5} -2`,'#75634c60',1.5)}
 g.translate(lean,-180);
 for(let i=0;i<fronds.length;i++){
  const [ex,ey,qx,qy]=fronds[i],v=.84+.20*Math.sin(h*.13+i*2.1),k=.88+.16*Math.cos(lean*.17+i*1.5);
  g.save();g.scale(v,k);g.rotate(Math.sin(i*2.2+lean)*.09);
  const color=['#426f60','#527f63','#6b956d','#83a477','#70956e','#4d8269','#658c65','#85a273','#799569'][i];
  // Quadratic leaf centerline. Each paired leaflet emerges at its own point.
  stroke(g,`M0 0Q${qx} ${qy} ${ex} ${ey}`,color,2.5);
  for(let j=1;j<11;j++){
   const t=j/11,mt=1-t,px=2*mt*t*qx+t*t*ex,py=2*mt*t*qy+t*t*ey;
   const dx=2*mt*qx+2*t*(ex-qx),dy=2*mt*qy+2*t*(ey-qy),ang=Math.atan2(dy,dx);
   const length=(14+10*Math.sin(Math.PI*t))*(1-.67*t);
   for(const side of [-1,1]){
    g.save();g.translate(px,py);g.rotate(ang+side*.76);g.scale(length/20,1);
    fill(g,'M-1 0Q5 -4 13 -2L22 0Q12 4 5 3Z',side===1?color:'#8aab79');
    g.restore()
   }
  }
  g.restore()
 }
 // Older leaf bases gather at the crown rather than floating.
 fill(g,'M-14 0Q-6 -6 0 -5Q12 -4 17 3L7 14 0 9 -7 14Z','#a5a16f');
 for(const [a,b] of [[-7,4],[0,8],[6,3]]){g.fillStyle='#be9360';g.beginPath();g.ellipse(a,b,3.2,5,0,0,Math.PI*2);g.fill()}
 g.restore()
}
function bloom(g,x,y,s,color){
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;
 for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-4.6,3.6,5.1,0,0,Math.PI*2);g.fill()}
 g.fillStyle='#f5d998';g.beginPath();g.arc(0,0,2.3,0,Math.PI*2);g.fill();g.restore()
}
const beds=[[4387,999,1],[4520,985,.8],[4660,998,1],[4825,991,.94],[5050,999,1.2],[5270,991,1],[5490,998,.9]];
const palms=[[4415,957,150,-20],[4590,943,211,-27],[4775,934,246,23],[5130,945,205,-16],[5510,983,145,-8]];
function leaf(g,x,y,angle,size,c){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 fill(g,'M0 0Q-13 -15 -3 -34Q10 -22 0 0Z',c);stroke(g,'M0 -2Q-2 -17 -3 -29','#d3d9a268',.75);g.restore()
}
function gardenBed(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 const seed=Math.floor(x/40);
 fill(g,'M-44 0Q-30 -12 -15 -9Q3 -19 17 -8Q33 -12 44 0Z','#6c8965');
 for(let j=0;j<11;j++){
  const p=-35+j*7,angle=Math.sin(seed+j*2.1)*.75,size=.36+.55*(.5+.5*Math.sin(j*3.1+seed));
  leaf(g,p,-1,angle,size,j%3===0?'#9cb68a':j%3===1?'#739971':'#527e67')
 }
 // A few long wildflower stems, instead of repeated identical bushes.
 for(let j=0;j<4;j++){
  const px=-28+j*19,h=17+8*(1+Math.sin(j*1.7+seed)),off=3*Math.sin(j+seed);
  stroke(g,`M${px} 0Q${px-4} ${-h*.55} ${px+off} ${-h}`,'#779557',1.6);
  leaf(g,px-1,-h*.34,-1.1,.32,'#99af78');
  bloom(g,px+off,-h,.68+.12*(j%2),['#efb49e','#df9eb0','#f1cf9b','#dca7ba'][(seed+j)%4]);
 }
 g.restore()
}
// An old, windswept flowering tree. Its open crown is built from interlocking
// branch shapes and small leaf masses, with coral blossoms only at the tips.
const wishTrunk=path('M5267 949Q5308 932 5313 897Q5316 872 5305 851Q5291 811 5310 775Q5326 741 5329 699L5341 663Q5356 710 5339 758Q5318 809 5344 852Q5361 882 5354 904Q5351 930 5398 949Q5357 939 5335 941Q5303 949 5267 949Z');
const wishClusters=[
 [5207,700,1.15,.68,-.18,'#718c76','#9ca783'],[5258,663,1.10,.75,-.12,'#7c9476','#b8b28a'],
 [5311,630,1.02,.77,-.12,'#7c9271','#bac193'],[5374,620,1.14,.72,.12,'#859375','#c2b68b'],
 [5435,651,1.07,.69,.14,'#758e75','#a6ad85'],[5492,689,.81,.58,.18,'#72957b','#9db28d'],
 [5357,688,1.02,.69,.24,'#819878','#adb78c'],[5248,734,.80,.55,-.22,'#718f79','#a5ad86']
];
const leafMass=path('M-61 7Q-78 -8 -57 -24Q-40 -41 -18 -31Q-2 -50 21 -32Q48 -37 60 -16Q82 -6 66 15Q48 39 20 29Q-1 40 -26 27Q-49 34 -61 7Z');
function wishTree(g){
 const trunk=g.createLinearGradient(5294,0,5363,0);trunk.addColorStop(0,'#755f55');trunk.addColorStop(.5,'#ac886e');trunk.addColorStop(1,'#815f54');fill(g,wishTrunk,trunk);
 stroke(g,'M5310 939Q5340 892 5324 860Q5304 816 5339 766T5345 696','#c8a080',2.6);
 stroke(g,'M5328 833Q5280 766 5229 730Q5197 707 5179 683M5339 786Q5384 735 5444 701Q5474 687 5494 678M5335 744Q5311 699 5311 633M5340 724Q5370 685 5380 629','#8b6e61',8);
 stroke(g,'M5328 833Q5280 766 5229 730Q5197 707 5179 683M5339 786Q5384 735 5444 701Q5474 687 5494 678','#bb9575',2.1);
 for(let i=0;i<wishClusters.length;i++){
  const [x,y,sx,sy,rot,dark,light]=wishClusters[i];g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);const grad=g.createLinearGradient(0,-44,14,45);grad.addColorStop(0,light);grad.addColorStop(1,dark);fill(g,leafMass,grad);
  // Loose foliage strokes and little sunlit leaf groups follow the branch contour.
  for(let j=0;j<9;j++){const xx=-46+j*11,yy=-11+7*Math.sin(j*1.8+i);leaf(g,xx,yy,-.75+.7*Math.sin(j+i),.25,light)}
  g.restore();
  const colors=['#f2b8ac','#e5a4a6','#f9d6ab','#d68fa2'];
  for(let j=0;j<7;j++){const xx=x+Math.sin(j*2.39+i)*41*sx,yy=y+Math.cos(j*1.75+i)*20*sy;bloom(g,xx,yy,.60+.22*Math.sin(j+i)**2,colors[(i+j)%4]);if(j%3===0)bloom(g,xx+6,yy-5,.42,'#f6d7ae')}
 }
 // Small flowering tendrils grow from two lower branches.
 stroke(g,'M5250 739Q5232 768 5245 789Q5252 809 5240 831M5470 709Q5488 735 5468 759Q5459 775 5471 797','#718d71',2.7);
 for(const [x,y,s] of [[5240,766,.7],[5248,793,.58],[5240,824,.6],[5472,734,.65],[5465,759,.65],[5470,791,.55]]){bloom(g,x,y,s,'#eab6aa');leaf(g,x,y,-.8,.28,'#a5b987')}
}
function trailingVine(g,x,y,n,flip){
 g.save();g.translate(x,y);g.scale(flip,1);
 const d='M0 0Q-28 22 -9 54T-17 105T-5 152';stroke(g,d,'#65886d',3.5);
 for(let i=0;i<n;i++){const yy=12+i*15,xx=-13+7*Math.sin(i*1.65);fill(g,`M${xx} ${yy}q-17 -14 -20 -4q7 13 20 4Z`,i%2?'#9fbb85':'#77a078');fill(g,`M${xx+2} ${yy+4}q17 -9 18 3q-10 10 -18 -3Z`,'#86a87a');if(i%2===0)bloom(g,xx+8,yy+4,.9,i%4?'#e9a29b':'#f4caab')}
 g.restore()
}
const courtyardBack=path('M4290 935Q4330 881 4398 865L4410 818Q4423 792 4470 790L4500 788 4536 719Q4576 680 4624 684Q4653 681 4685 744L4740 740 4785 652Q4820 617 4870 629Q4900 642 4930 711L5055 710Q5082 713 5115 792L5194 773 5243 710Q5267 683 5311 694L5380 710 5420 780 5560 785V1050H4290Z');
const pool=path('M4400 953Q4530 912 4686 925Q4815 946 4910 922Q5150 892 5375 932Q5460 953 5442 975Q5280 994 5090 982Q4860 971 4670 985Q4490 988 4400 966Z');
export function drawOasis(g,l,t,r,b){
 if(r<4290||l>OASIS_END||b<350)return;
 g.save();g.beginPath();g.rect(4290,-200,OASIS_END-4290+5,1200);g.clip();
 // Soft golden light behind the sheltered garden, like a secret sunset.
 const sun=g.createRadialGradient(4935,624,10,4935,624,250);sun.addColorStop(0,'#ffdfaa95');sun.addColorStop(.46,'#ffc99143');sun.addColorStop(1,'#ffc99100');g.fillStyle=sun;g.fillRect(4685,374,500,500);
 g.fillStyle='#f7d4aaa6';g.beginPath();g.arc(4935,624,32,0,Math.PI*2);g.fill();
 // Sheltered sunlit canyon behind the doorway, with layered warm rock.
 const sandstone=g.createLinearGradient(0,620,0,1040);sandstone.addColorStop(0,'#99748a');sandstone.addColorStop(.44,'#bc907e');sandstone.addColorStop(.75,'#c7a081');sandstone.addColorStop(1,'#b69078');fill(g,courtyardBack,sandstone);
 g.save();g.clip(courtyardBack);
 fill(g,'M4410 875L4560 690 4630 681 4678 745 4638 791 4596 806 4530 904 4490 965Z','#ad795b');
 fill(g,'M4760 738L4800 625 4880 626 4930 711 4895 771 4820 784 4794 866Z','#b88967');
 fill(g,'M5210 789L5257 692 5380 710 5420 780 5367 804 5310 922 5227 920Z','#ae7d61');
 for(let y=730;y<1000;y+=48)stroke(g,`M4320 ${y}Q4480 ${y-12} 4620 ${y+3}T4890 ${y-7}T5190 ${y+8}T5580 ${y-13}`,'#8d67513b',1.4);
 // Darker recesses and worn shelves give the canyon depth without visual clutter.
 for(const [d,c] of [['M4450 880L4480 855 4536 850 4548 872 4515 887 4450 889Z','#a77d60'],['M4615 797L4655 783 4702 795 4690 812 4637 818Z','#b58a67'],['M5150 856L5201 836 5240 841 5257 861 5211 869Z','#a87e61'],['M5410 857L5456 845 5508 856 5490 875 5420 879Z','#ad8463']])fill(g,d,c);
 g.restore();
 // An ancient spring is carved directly in the sandstone face: a recessed
 // scalloped arch, weathered columns and a broad stone sill.
 fill(g,'M4838 925V827Q4858 781 4896 763L5035 763Q5071 785 5090 827V925Z','#a38266');
 fill(g,'M4850 925V828Q4870 795 4905 778H5024Q5058 795 5078 828V925Z','#d4b488');
 fill(g,'M4864 925V833Q4864 811 4890 801L4897 925Z','#e6c89d');
 fill(g,'M5033 925L5040 801Q5066 811 5066 833V925Z','#be9b75');
 fill(g,'M4904 925V843Q4904 816 4928 802Q4964 765 5000 802Q5027 816 5027 843V925Z','#a68a6e');
 fill(g,'M4918 925V843Q4918 819 4942 808L4965 789 4989 808Q5013 819 5013 843V925Z','#4e6e67');
 stroke(g,'M4877 920V837M5054 920V837M4856 828h42M5032 828h42M4860 874h37M5034 874h38','#9b7b5f',2);
 stroke(g,'M4904 925V843Q4904 816 4928 802Q4964 765 5000 802Q5027 816 5027 843V925','#efd5ad',3);
 fill(g,'M4939 846Q4964 834 4991 846L5000 859H4930Z','#9eac8d');
 fill(g,'M4900 916Q4966 907 5030 916L5045 932H4887Z','#d5b891');
 stroke(g,'M4893 924Q4966 918 5040 924','#edcfa8',2);
 // Date palms and low stone terraces grow out of the far shore.
 for(const q of palms)palm(g,...q);
 wishTree(g);
 // Flowering creepers cling to the carved spring and side crevices.
 trailingVine(g,4880,786,8,1);trailingVine(g,5050,792,7,-1);trailingVine(g,4550,753,7,-1);trailingVine(g,5215,804,5,1);
 fill(g,'M4300 972Q4420 947 4550 949Q4760 961 4900 927Q5100 930 5270 913L5560 958V1045H4300Z','#81977a');
 fill(g,'M4330 977Q4450 951 4570 958Q4790 984 4930 951Q5200 931 5380 955L5560 980V1045H4330Z','#a3ae81');
 const wp=g.createLinearGradient(0,916,0,986);wp.addColorStop(0,'#b9dfbb');wp.addColorStop(.28,'#7ccbc1');wp.addColorStop(.66,'#498c9c');wp.addColorStop(1,'#7ab7a9');fill(g,pool,wp);
 // Shallow sand and submerged rocks along the near shore.
 g.save();g.clip(pool);fill(g,'M4410 968Q4530 974 4680 971Q4850 977 5060 965Q5290 976 5450 964V993H4410Z','#a5bf9d60');
 for(const [xx,yy,s] of [[4503,973,.7],[4560,979,.5],[4690,981,.9],[4854,976,.65],[5100,974,.8],[5203,978,.54],[5400,972,.7]]){g.save();g.translate(xx,yy);g.scale(s,s);fill(g,'M-16 0Q-12 -7 -4 -8L9 -5 15 2Q0 7 -16 0Z','#c9c1a250');g.restore()}g.restore();
 stroke(g,'M4400 953Q4530 912 4686 925Q4815 946 4910 922Q5150 892 5375 932','#d4e6b9',2.4);
 // Water lilies nestle into the pool on its far and near shoreline.
 for(const [xx,yy,s] of [[4478,958,.85],[4635,942,.75],[4740,974,1.2],[4870,955,.95],[5118,931,.78],[5292,972,1.1]]){g.save();g.translate(xx,yy);g.scale(s,s);fill(g,'M-21 1Q-20 -10 1 -11Q23 -9 22 1Q12 12 -21 1Z','#739b87');stroke(g,'M0 0l12 -5','#b9d4ab',1.2);fill(g,'M-13 -1Q-12 -11 -4 -9Q-8 -17 0 -24Q9 -17 6 -9Q14 -12 15 -2Q1 6 -13 -1Z','#ec9ead');fill(g,'M-7 -2Q-6 -14 0 -18Q6 -10 7 -2Z','#f8c9b4');g.restore()}
 // The shared far-bank stone and path continue beneath the garden without a seam.
 for(const q of beds)gardenBed(g,...q);
 // Tiny ruins on the edge of the path, no misleading floating platforms.
 fill(g,'M5475 1000V905L5491 889H5530L5544 905V1000Z','#bea17a');
 fill(g,'M5484 1000V910L5495 898H5526L5535 910V1000Z','#a98d6b');
 stroke(g,'M5484 935H5535M5484 972H5535','#e4bf8d',2.1);
 // A tiny light-bearing crystal in an old carved pedestal.
 fill(g,'M5492 887L5498 866 5512 854 5525 873 5521 891 5506 900Z','#6eaead');
 fill(g,'M5498 866L5512 854 5509 883 5492 887Z','#b4efdb');
 fill(g,'M5509 883L5525 873 5521 891 5506 900Z','#418c91');stroke(g,'M5512 854L5509 883 5506 900','#d3fff0',1.3);
 g.restore();
}

// Touchable elements have world-space hit regions shared with their art.
// Reactions are transient, bounded, and never change learning progress.
const reactions=[],maxReactions=16;
let lastOasisFrame=0;
const reduce=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=u=>u*u*(3-2*u);
const fishBody=path('M-12 0Q-4 -9 9 -6Q17 -3 15 3Q5 9 -12 0Z');
const fishTail=path('M-10 0Q-17 -9 -23 -6L-20 0 -23 7Q-15 9 -10 0Z');
const fishStripe=path('M-4 -6Q-8 0 -4 6M5 -6Q1 0 6 6');
const butterWing=path('M0 0C-7 -13 -19 -13 -20 -3Q-23 7 -9 9Q-2 7 0 0Z');
const butterLower=path('M0 0Q-13 6 -11 14Q-5 19 0 8Z');
const moths=[{x:4495,y:900,p:0},{x:4750,y:865,p:2},{x:5190,y:827,p:4},{x:5425,y:765,p:6}];
const fish=[{x:4590,y:956,p:0},{x:4770,y:948,p:2.5},{x:5150,y:950,p:4.2},{x:5340,y:958,p:1.1}];
const frog={x:4696,y:960};
function currentFish(f,t){return [f.x+Math.sin(t/2350+f.p)*34,f.y+Math.sin(t/1330+f.p)*4]}
function currentMoth(m,t){return [m.x+Math.sin(t/1100+m.p)*25,m.y+Math.cos(t/780+m.p)*12]}
function addReaction(kind,x,y,id){
 const now=performance.now(),same=reactions.find(r=>r.kind===kind&&r.id===id&&now-r.start<280);
 if(same)return 'tap';
 const lifetime=kind==='tree'||kind==='crystal'?4100:kind==='spring'?3600:kind==='palm'?2900:kind==='flowers'?2600:kind==='frog'?1550:2200;
 reactions.push({kind,x,y,id,start:now,duration:lifetime});if(reactions.length>maxReactions)reactions.shift();
 return ['tree','spring','crystal','flowers','butterfly'].includes(kind)?'forest-orb':'tap'
}
export function resetOasisLife(){reactions.length=0;lastOasisFrame=0}
export function interactOasis(x,y){
 const now=lastOasisFrame||performance.now();
 if(x<4290||x>OASIS_END||y>1005)return false;
 if(Math.hypot(x-5508,y-882)<46)return addReaction('crystal',5508,882,0);
 for(let i=0;i<moths.length;i++){const [a,b]=currentMoth(moths[i],now);if(Math.hypot(x-a,y-b)<34)return addReaction('butterfly',a,b,i)}
 if(Math.hypot(x-frog.x,y-frog.y)<38)return addReaction('frog',frog.x,frog.y,0);
 if(Math.abs(x-4966)<69&&y>782&&y<945)return addReaction('spring',4966,936,0);
 if((x>5115&&x<5535&&y>540&&y<870)||(x>5305&&x<5380&&y>=870&&y<927))return addReaction('tree',5330,675,0);
 for(let i=0;i<palms.length;i++){const [a,b,h,lean]=palms[i],c=a+lean*h/180;if(y<b-18&&y>b-h-88&&Math.abs(x-(y>b-h+20?a:c))<(y>b-h+20?27:75))return addReaction('palm',c,b-h,i)}
 for(let i=0;i<beds.length;i++){const [a,b,s]=beds[i];if(Math.abs(x-a)<48*s&&y>b-66*s&&y<b+4)return addReaction('flowers',a,b-30,i)}
 if(y>918&&y<984&&x>4410&&x<5444)return addReaction('pond',x,y,Math.round(x/30));
 return false
}
function glow(g,x,y,r,color,alpha=1){
 if(alpha<=0||r<=0)return;g.save();g.globalAlpha=alpha;const q=g.createRadialGradient(x,y,0,x,y,r),hue=color.slice(0,7);q.addColorStop(0,color);q.addColorStop(.36,hue+'42');q.addColorStop(1,hue+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function butterfly(g,x,y,t,size=1,p=0){
 g.save();g.translate(x,y);g.rotate(Math.sin(t/450+p)*.3);g.scale(size,size);
 const flap=.30+.70*Math.abs(Math.sin(t/95+p));for(const d of [-1,1]){g.save();g.scale(d*flap,1);fill(g,butterWing,p%2?'#f2c37e':'#e8a2b2');fill(g,butterLower,p%2?'#ed9b9b':'#f5cf98');stroke(g,'M0 0Q-8 -5 -15 -4','#f9e9bd',.9);g.restore()}
 stroke(g,'M0 -6V7M0 -5l-3 -4M0 -5l3 -4','#7b665b',1.7);g.restore()
}
function koi(g,x,y,dir,scale,p){
 g.save();g.translate(x,y);g.scale(dir*scale,scale);fill(g,fishTail,'#db997b');fill(g,fishBody,'#f2d8b0');stroke(g,fishStripe,p%2?'#d6a578':'#e9a18e',3);g.fillStyle='#676c60';g.beginPath();g.arc(9,-2,1.2,0,Math.PI*2);g.fill();g.restore()
}
function frogArt(g,x,y,t){
 g.save();g.translate(x,y);fill(g,'M-19 2Q-21 -3 -14 -8Q-15 -17 -8 -20Q-3 -21 0 -16Q6 -24 12 -18Q18 -16 14 -7Q22 -4 20 2Q10 9 -1 5Q-13 9 -19 2Z','#86ad76');
 fill(g,'M-10 -1Q0 -8 12 -1Q9 5 0 5Q-8 5 -10 -1Z','#c6d5a1');g.fillStyle='#fff4c6';for(const a of [-7,9]){g.beginPath();g.arc(a,-15,3.8,0,Math.PI*2);g.fill();g.fillStyle='#536d60';g.beginPath();g.arc(a+.7,-15,1.6,0,Math.PI*2);g.fill();g.fillStyle='#fff4c6'}stroke(g,'M-4 -6q5 3 10 -1','#537c64',1);g.restore()
}
function ripple(g,x,y,r,alpha,color='#e1fff2'){
 g.save();g.globalAlpha=alpha;g.strokeStyle=color;g.lineWidth=1.6;g.beginPath();g.ellipse(x,y,r,Math.max(2,r*.27),0,0,Math.PI*2);g.stroke();g.restore()
}
function spark(g,x,y,s,c,alpha){
 if(alpha<=0)return;g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=alpha;fill(g,'M0 -5Q1 -1 5 0Q1 1 0 5Q-1 1 -5 0Q-1 -1 0 -5Z',c);g.restore()
}
const petalPalette=['#ff9dbf','#ffc1a1','#ffe394','#b9f7bf','#fff3d0'];
const tinyPetal=path('M0 0C-6 -3 -8 -9 -2 -12Q7 -13 8 -5Q5 0 0 0Z');
const luminousStar=path('M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7Z');
function litSpark(g,x,y,s,c,alpha){if(alpha<=0)return;g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=alpha;g.shadowBlur=7;g.shadowColor=c;fill(g,luminousStar,c);g.restore()}
function lightRing(g,x,y,u,radius,color,flatten=.38){if(u<=0||u>=1)return;const rr=8+radius*u,alpha=(1-u)*(1-u*.4);g.save();g.globalAlpha=alpha*.20;g.strokeStyle=color;g.lineWidth=8*(1-u)+1;g.beginPath();g.ellipse(x,y,rr,rr*flatten,0,0,Math.PI*2);g.stroke();g.globalAlpha=alpha*.86;g.lineWidth=1.5;g.stroke();g.restore()}
function radiantFlower(g,x,y,size,color,amount){if(amount<=0)return;glow(g,x,y,20*size,color+'aa',amount*.72);g.save();g.translate(x,y);g.scale(size,size);g.globalAlpha=amount;const petal=g.createRadialGradient(0,-5,0,0,-5,9);petal.addColorStop(0,'#fff2c7');petal.addColorStop(.35,color);petal.addColorStop(1,color+'aa');g.fillStyle=petal;for(let j=0;j<5;j++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-5.7,4.0,6.4,0,0,Math.PI*2);g.fill()}g.fillStyle='#fff2b1';g.shadowBlur=9;g.shadowColor='#ffe4a1';g.beginPath();g.arc(0,0,2.9,0,Math.PI*2);g.fill();g.restore()}
function magicBurst(g,r,u,t){
 const n=reduce()?14:r.kind==='tree'?42:24;
 for(let j=0;j<n;j++){
  const f=clamp((u-j*.006)/.92,0,1);if(f<=0||f>=1)continue;
  const angle=j*2.399+r.id*.5,spread=r.kind==='tree'?155:r.kind==='crystal'?110:78;
  const ease=1-Math.pow(1-f,2),xx=r.x+Math.cos(angle)*spread*ease+Math.sin(f*7+j)*12;
  const yy=r.y+Math.sin(angle)*spread*ease+(r.kind==='tree'?170:25)*f*f;
  const alpha=Math.sin(Math.PI*f)*.96,color=petalPalette[j%5],scale=.58+.48*Math.sin(f*Math.PI);
  if(j%3===0)litSpark(g,xx,yy,scale,color,alpha);else{g.save();g.globalAlpha=alpha;g.translate(xx,yy);g.rotate(angle+f*7);g.scale(scale,scale);fill(g,tinyPetal,color);stroke(g,'M0 0Q1 -5 -2 -10','#fff1d08a',.65);g.restore()}
 }
}
function reactionDraw(g,t,l,top,r,b){
 for(let i=reactions.length-1;i>=0;i--)if(t-reactions[i].start>=reactions[i].duration)reactions.splice(i,1);
 for(const a of reactions){
  if(a.x<l-250||a.x>r+250||a.y<top-260||a.y>b+260)continue;
  const u=clamp((t-a.start)/a.duration,0,1),alpha=Math.sin(Math.PI*u),pulse=Math.pow(1-u,.65);
  if(a.kind==='pond'||a.kind==='spring'||a.kind==='frog'){
   glow(g,a.x,a.y,a.kind==='spring'?95:62,'#a5fff0bb',alpha*.82);
   for(let j=0;j<3;j++){const z=u*1.7-j*.18;if(z>0&&z<1)lightRing(g,a.x,a.y,z,a.kind==='spring'?118:72,'#c5fff0',.25)}
   if(a.kind==='spring'){
    // An arc of luminous droplets rises and falls back into the actual basin.
    for(let k=0;k<7;k++){
     const off=(k-3)*13,zz=alpha*(1-Math.abs(k-3)*.085);
     const d=`M${a.x+off*.26} ${a.y-10}Q${a.x+off*1.15} ${a.y-140*zz} ${a.x+off*1.85} ${a.y-2}`;
     g.save();g.globalAlpha=zz*.26;stroke(g,d,'#baffea',6);g.globalAlpha=zz*.77;stroke(g,d,'#ddfff2',1.3);g.restore()
    }
    for(let j=0;j<20;j++){const f=(u*3+j/20)%1,angle=(j%9-4)*.24,x=a.x+Math.sin(angle)*(25+f*110),y=a.y-110*Math.sin(Math.PI*f)-f*12;const c=j%6===0?'#ffe7af':'#c8fff2';if(j%3===0)glow(g,x,y,13,c+'80',alpha*.72);litSpark(g,x,y,.5+j%3*.18,c,alpha*(1-f*.5))}
   }
   if(a.kind==='pond'&&u<.82){const f=u/.82,xx=a.x+Math.sin(f*Math.PI)*35,yy=a.y-55*Math.sin(f*Math.PI);glow(g,xx,yy,25,'#ffe9c8aa',alpha*.6);koi(g,xx,yy,1,1.1,a.id);for(let k=0;k<4;k++)litSpark(g,a.x+(k-1.5)*10,a.y-22*Math.sin(f*Math.PI)-k*3,.5,'#e7fff4',alpha)}
   if(a.kind==='frog'){const fx=a.x+42*Math.sin(u*Math.PI),fy=a.y-44*Math.sin(u*Math.PI);glow(g,fx,fy,30,'#d2ffa3a0',alpha*.65);frogArt(g,fx,fy,t);for(let k=0;k<5;k++)litSpark(g,fx+(k-2)*9,fy-20+Math.sin(k*3)*6,.46,'#f9f5ba',alpha)}
  }else if(a.kind==='palm'){
   glow(g,a.x,a.y,92,'#ffdf98aa',alpha*.78);
   for(let j=0;j<3;j++){const f=clamp((u-j*.09)/.79,0,1);if(f<=0||f>=1)continue;const h=palms[a.id][2],fall=clamp(f/.79,0,1),bounce=f>.79?16*Math.sin((f-.79)/.21*Math.PI):0,y=a.y+h*fall*fall-bounce,x=a.x+(j-1)*17+14*Math.sin(f*5+j);glow(g,x,y,15,'#ffdf91b0',alpha*.8);g.fillStyle='#f6cc89';g.beginPath();g.ellipse(x,y,4,5,f*5,0,Math.PI*2);g.fill();litSpark(g,x+5,y-3,.55,'#fff1b4',alpha)}
   magicBurst(g,a,u,t)
  }else if(a.kind==='flowers'){
   glow(g,a.x,a.y,83,'#ffd6a6b0',alpha*.9);
   lightRing(g,a.x,a.y+27,u*1.25,65,'#ffe6ac',.16);
   for(let j=0;j<5;j++){
    const f=clamp((u-j*.055)/.26,0,1),fade=clamp((1-u)/.22,0,1),amt=f*fade;if(!amt)continue;
    const xx=a.x+(j-2)*13,yy=a.y-6-Math.sin(j*2)*8-9*f;
    g.save();g.globalAlpha=amt*.83;stroke(g,`M${xx} ${a.y+28}Q${xx+6} ${a.y+6} ${xx} ${yy}`,'#a9d69a',2);g.restore();
    radiantFlower(g,xx,yy,1.0+f*.70,petalPalette[j%5],amt);
   }
   magicBurst(g,a,u,t)
  }else if(a.kind==='butterfly'){
   for(let j=0;j<5;j++){const angle=u*5.6+j*Math.PI*.4,xx=a.x+Math.cos(angle)*65*u,yy=a.y-64*u+Math.sin(angle)*32;glow(g,xx,yy,21,j%2?'#ffbdce9c':'#ffe7a09c',alpha*.65);butterfly(g,xx,yy,t+j*100,.79,j+1)}
   magicBurst(g,a,u,t)
  }else if(a.kind==='tree'){
   // Light moves through the crown's real silhouette instead of a single flat flash.
   for(let k=0;k<wishClusters.length;k++){
    const [xx,yy]=wishClusters[k],delay=k*.035,amt=Math.sin(Math.PI*clamp((u-delay)/.72,0,1));if(amt<=0)continue;
    const c=petalPalette[k%5];glow(g,xx,yy,70,c+'9c',amt*.79);
    for(let j=0;j<3;j++){const ang=j*2.399+k,fx=xx+Math.cos(ang)*25,fy=yy+Math.sin(ang)*14;radiantFlower(g,fx,fy,.8+amt*.48,c,amt)}
   }
   magicBurst(g,a,u,t)
  }else if(a.kind==='crystal'){
   glow(g,a.x,a.y,100,'#9efef2d0',alpha*.92);glow(g,a.x,a.y,37,'#effff1e0',pulse*.86);
   for(let j=0;j<3;j++){const z=u*1.4-j*.18;if(z>0&&z<1)lightRing(g,a.x,a.y,z,100,'#c7fff0',.7)}
   for(let j=0;j<8;j++){const ang=j*2.399+u*1.8,dist=15+68*Math.sin(Math.PI*u);litSpark(g,a.x+Math.cos(ang)*dist,a.y+Math.sin(ang)*dist,.75,j%2?'#eafff6':'#ffd9b0',alpha)}
   magicBurst(g,a,u,t)
  }
 }
}
function drawEnchantedLife(g,t,l,top,r,b){
 lastOasisFrame=t;
 // Soft, localized light: the spring, warm flower beds, tree and crystal breathe at different rates.
 const visible=(x,y,radius)=>x+radius>=l&&x-radius<=r&&y+radius>=top&&y-radius<=b;
 if(visible(4966,908,130)){glow(g,4966,910,105,'#b2fff0a0',.55+.08*Math.sin(t/1100));glow(g,4966,939,58,'#b5f9d7ae',.7)}
 for(let i=0;i<beds.length;i++){const [x,y,s]=beds[i];if(!visible(x,y-19,45))continue;glow(g,x,y-16,36*s,i%2?'#ffc1d17a':'#ffe1a47a',.65+.12*Math.sin(t/900+i));for(let j=0;j<2;j++){const xx=x+(j?11:-16),yy=y-23-4*Math.sin(i+j);litSpark(g,xx,yy,.37,'#fff3c6',.43+.25*Math.sin(t/700+i+j))}}
 for(let k=0;k<wishClusters.length;k++){const [x,y]=wishClusters[k];if(!visible(x,y,65))continue;glow(g,x,y,49,k%2?'#ffd1a57c':'#ffbbb97c',.44+.13*Math.sin(t/1600+k));litSpark(g,x+8,y-9,.54,'#fff1c7',.55+.26*Math.sin(t/820+k))}
 // Luminous pollen, falling petals and creatures make the reward feel alive even untouched.
 for(let j=0;j<28;j++){const xx=4310+(j*97.7)%1200+Math.sin(t/3200+j)*16,yy=720+(j*43.7)%240+Math.sin(t/1700+j*1.3)*13;
  if(xx<l-20||xx>r+20||yy<top-20||yy>b+20)continue;const alpha=.35+.55*(.5+.5*Math.sin(t/660+j*2));if(j%3===0)glow(g,xx,yy,14,'#fff1b8a8',alpha);litSpark(g,xx,yy,.37+j%3*.19,'#fff1ca',alpha)}
 for(let j=0;j<12;j++){const f=(t*.00013+j*.087)%1,xx=5220+j*23+Math.sin(f*7+j)*17,yy=663+270*f;g.save();g.globalAlpha=Math.sin(Math.PI*f)*.7;g.translate(xx,yy);g.rotate(f*7+j);fill(g,'M0 0Q-5 -7 0 -10Q8 -7 0 0Z',petalPalette[j%4]);g.restore()}
 g.save();g.clip(pool);
 for(let i=0;i<fish.length;i++){const q=fish[i],[x,y]=currentFish(q,t),dir=Math.cos(t/2350+q.p)>0?1:-1;g.globalAlpha=.69;koi(g,x,y,dir,.75+(i%2)*.15,i)}
 g.restore();
 const frogActive=reactions.some(r=>r.kind==='frog');if(!frogActive){g.fillStyle='#739d80';g.beginPath();g.ellipse(frog.x,frog.y+5,22,7,0,0,Math.PI*2);g.fill();frogArt(g,frog.x,frog.y,t)}
 for(let i=0;i<moths.length;i++){if(reactions.some(r=>r.kind==='butterfly'&&r.id===i))continue;const [x,y]=currentMoth(moths[i],t);butterfly(g,x,y,t,.7,i+1)}
 glow(g,5508,881,53,'#b8ffdfba',.65+.18*Math.sin(t/650));litSpark(g,5508,865,.82,'#dcfff0',.9);
 reactionDraw(g,t,l,top,r,b)
}

export function drawOasisLife(g,t,l,top,r,b){
 if(r<4290||l>OASIS_END||b<500)return;
 // Water emerges from the shrine and falls into the existing pool.
 const water=g.createLinearGradient(0,853,0,948);water.addColorStop(0,'#88bcb4');water.addColorStop(.30,'#b0d9cb');water.addColorStop(.76,'#e2f2dd');water.addColorStop(1,'#c5e6d6');
 fill(g,'M4949 854Q4965 850 4982 854Q4978 871 4986 890Q4995 916 4987 935Q4967 946 4944 936Q4947 917 4941 892Q4938 871 4949 854Z',water);
 stroke(g,'M4954 858Q4946 878 4957 901T4955 934M4975 858Q4970 884 4980 908Q4982 920 4976 934','#f7fff0b8',2.7);
 for(let i=0;i<7;i++){const f=(t*.00038+i/7)%1,yy=858+f*77,xx=4950+i*4.5+Math.sin(f*3+i)*3;stroke(g,`M${xx} ${yy}q-1 4 0 ${6+f*7}`,'#f4fff080',1.3)}
 g.save();g.clip(pool);
 for(let i=0;i<12;i++){const xx=4450+i*81,yy=944+Math.sin(i*2.7)*12,u=(t*.00025+i*.13)%1;stroke(g,`M${xx-22*u} ${yy}q15 -3 36 0`,'rgba(230,249,218,'+(.2+.20*Math.sin(u*Math.PI))+')',1.5)}
 for(let i=0;i<3;i++){const u=(t*.00055+i/3)%1;g.globalAlpha=(1-u)*.75;g.strokeStyle='#e0f6df';g.lineWidth=1.6;g.beginPath();g.ellipse(4966,939,8+u*57,2+u*10,0,0,Math.PI*2);g.stroke()}g.restore();
 // A few drifting blossoms on the pond.
 for(let i=0;i<5;i++){const xx=4550+i*172+Math.sin(t/2400+i)*8,yy=960+Math.sin(i*1.9)*7;g.fillStyle='#658b73';g.beginPath();g.ellipse(xx,yy,8,3,0,0,Math.PI*2);g.fill();bloom(g,xx,yy-2,.53,i%2?'#e6a6b1':'#f3cfad')}
 // Soft lily lanterns float on the water. Their reflected light follows the water surface.
 for(const [i,xx,yy] of [[0,4478,958],[1,4635,942],[2,4740,974],[3,4870,955],[4,5118,931],[5,5292,972]]){if(xx<l-50||xx>r+50||yy<top-50||yy>b+50)continue;const u=.58+.2*Math.sin(t/1000+i*1.4);glow(g,xx,yy-7,24,i%2?'#ffbfd1aa':'#ffdfa3aa',u);litSpark(g,xx,yy-12,.46,'#fff3cd',u);ripple(g,xx,yy+4,16+3*Math.sin(t/1700+i),u*.27,'#ffe5b2')}
 drawEnchantedLife(g,t,l,top,r,b);
}
// The gate physically opens: two leaves slide into the sandstone jambs.
export function drawOasisGate(g,x,amount,t,ready,fromOasis=false){
 g.save();g.translate(x,1000);const arch=path('M-49 0V-125Q-49 -167 0 -189Q49 -167 49 -125V0Z');
 // A warm opening, framed by the stone arch in the static world.
 const inner=g.createLinearGradient(0,-189,0,0);inner.addColorStop(0,'#f5d5a3');inner.addColorStop(.6,'#99be90');inner.addColorStop(1,'#d8c39b');
 fill(g,arch,amount>0?inner:'#69564c');g.save();g.clip(arch);
 if(amount>0){
 if(fromOasis){
  // Looking out of the secret garden shows the sandstone valley and its river.
  fill(g,'M-55 -116L-32 -144 -13 -128 -2 -93 21 -109 55 -135V0H-55Z','#cd9a71');
  fill(g,'M-55 -86L-36 -96 -25 -83 -8 -69 15 -92 41 -104 55 -76V0H-55Z','#9f7157');
  fill(g,'M-55 -39Q-24 -53 9 -39L55 -44V0H-55Z','#82b6a9');
  fill(g,'M-55 -7L-23 -30H16L55 -5V0H-55Z','#dccc9e');
 }else{fill(g,'M-55 -108Q-19 -129 1 -105Q29 -134 55 -117V0H-55Z','#90a887');fill(g,'M-55 -89Q-28 -105 0 -91Q23 -106 55 -89V0H-55Z','#789e82');fill(g,'M-12 -55H13L36 0H-38Z','#dccc9e');stroke(g,'M-36 -2Q-38 -52 -26 -65M41 0Q38 -45 26 -63','#a1b886',5)}
 }
 for(const dir of [-1,1]){g.save();g.translate(dir*amount*53,0);const a=dir===-1?-50:0;const wood=g.createLinearGradient(a,-180,a+50,0);wood.addColorStop(0,'#c0a27e');wood.addColorStop(1,'#927452');fill(g,`M${a} -192h50V0h-50Z`,wood);stroke(g,`M${a+4} -183v178M${a+46} -183v178M${a} -48h50M${a} -110h50`,'#795d46',2.6);stroke(g,`M${a+25} -102l11 13-11 13-11 -13Z`,ready?'#e8d28b':'#aa926f',2.5);g.restore()}
 g.restore();
 const frame=path('M-67 0V-125Q-67 -187 0 -211Q67 -187 67 -125V0H49V-125Q49 -167 0 -189Q-49 -167 -49 -125V0Z');
 fill(g,frame,'#b18562');stroke(g,'M-67 0V-125Q-67 -187 0 -211Q67 -187 67 -125V0','#e5bd8a',3.5);
 stroke(g,'M-67 -70h18M49 -70h18M-67 -124h18M49 -124h18M-38 -186l12 14M38 -186l-12 14','#86654e',2.4);
 fill(g,'M-9 -207L0 -222 9 -207 0 -197Z',ready?'#f3d586':'#d2ab78');
 if(ready&&amount<1){g.globalAlpha=.44+.18*Math.sin(t/330);g.strokeStyle='#f0db98';g.lineWidth=2;g.beginPath();g.arc(0,-90,9,0,Math.PI*2);g.stroke()}
 g.restore()
}
