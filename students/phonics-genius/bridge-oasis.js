// The secret spring beyond the bridge: a walkable, hand-authored desert garden.
// All art is vector and is drawn into the shared world's cached foreground tiles.
const path=d=>new Path2D(d);
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?path(d):d)};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(typeof d==='string'?path(d):d)};
export const OASIS_END=5560,OASIS_ARRIVAL=4745;
const palmFan=[
 'M0 0C-31 -31 -80 -54 -111 -32C-68 -30 -40 -15 0 0Z',
 'M0 0C-55 -5 -97 19 -107 45C-70 25 -39 11 0 0Z',
 'M0 0C-7 -50 -50 -93 -80 -82C-43 -58 -25 -29 0 0Z',
 'M0 0C6 -48 34 -85 58 -84C39 -59 21 -24 0 0Z',
 'M0 0C41 -46 86 -45 111 -20C67 -26 35 -11 0 0Z',
 'M0 0C60 -4 95 19 99 53C61 29 28 14 0 0Z',
 'M0 0Q-13 39 -39 66Q-29 19 0 0Z',
 'M0 0Q24 20 42 60Q7 35 0 0Z'
].map(path);
function palm(g,x,y,h,lean){
 g.save();g.translate(x,y);g.scale(h/180,h/180);
 fill(g,`M-13 0Q${lean*.3-16} -83 ${lean-7} -179L${lean+5} -179Q${lean*.55+11} -79 12 0Z`,'#806c50');
 stroke(g,`M-7 -5Q${lean*.35-7} -82 ${lean-3} -173`,'#c0a67b',4);
 for(let i=1;i<9;i++){const a=i/9,xx=lean*a*a,yy=-180*a;stroke(g,`M${xx-8} ${yy}q9 5 18 -2`,'#b79b70a0',1.7)}
 g.translate(lean,-180);
 const colors=['#4d8267','#63936a','#577f66','#75a877','#45846e','#699d79','#88ad78','#7da573'];
 for(let i=0;i<palmFan.length;i++){g.save();g.rotate((Math.sin(lean*.15+i*1.7))*.09);g.scale(.93+.16*Math.sin(h*.07+i*2.1),.96+.12*Math.cos(lean*.13+i*2.3));fill(g,palmFan[i],colors[(i+(lean>0?2:0))%colors.length]);g.restore()}
 // The fronds retain clean, uninterrupted silhouettes without detached vein lines.
 for(const [a,b] of [[-7,4],[0,9],[6,3]]){g.fillStyle='#aa8355';g.beginPath();g.ellipse(a,b,4,6,0,0,Math.PI*2);g.fill()}
 g.restore()
}
function bloom(g,x,y,s,color){
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;
 for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-4.6,3.6,5.1,0,0,Math.PI*2);g.fill()}
 g.fillStyle='#f5d998';g.beginPath();g.arc(0,0,2.3,0,Math.PI*2);g.fill();g.restore()
}
const beds=[[4387,999,1],[4520,985,.8],[4660,998,1],[4825,991,.94],[5050,999,1.2],[5270,991,1],[5490,998,.9]];
const palms=[[4415,957,150,-20],[4590,943,211,-27],[4775,934,246,23],[5130,945,205,-16],[5510,983,145,-8]];
function gardenBed(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 fill(g,'M-43 0Q-34 -14 -19 -19Q-6 -42 12 -24Q35 -31 44 0Z','#5e8969');
 fill(g,'M-37 -1Q-33 -30 -21 -39Q-11 -23 -13 -7Q-10 -40 1 -50Q16 -27 8 -13Q26 -42 40 -39Q39 -13 19 -1Z','#86a778');
 stroke(g,'M-24 -2Q-30 -17 -21 -33M5 -2Q-1 -18 1 -44M18 -2Q31 -11 37 -32','#b4ca8a',1.3);
 for(const [a,b,c] of [[-25,-16,'#e6a2ae'],[-7,-34,'#e9b2b5'],[18,-20,'#f0be96'],[37,-8,'#d87f9e']])bloom(g,a,b,.85,c);
 g.restore()
}
// The ancient wish tree is the visual reward: irregular, layered hand-drawn
// canopy silhouettes, a curled trunk, flowering branches and trailing vines.
const wishTrunk=path('M5270 949Q5323 920 5306 870Q5289 827 5311 788Q5346 750 5336 696L5353 661Q5379 728 5343 789Q5324 832 5349 874Q5371 921 5404 949Q5353 932 5338 939L5306 944Z');
const wishCanopies=[
 ['M5168 719Q5103 682 5124 624Q5144 581 5197 594Q5221 549 5278 573Q5303 524 5368 548Q5408 521 5450 555Q5510 554 5526 605Q5552 639 5503 676Q5492 725 5439 717Q5399 753 5355 722Q5317 747 5273 723Q5211 754 5168 719Z','#b16c81'],
 ['M5134 665Q5108 622 5151 609Q5177 571 5224 589Q5247 553 5292 583Q5325 542 5376 569Q5416 538 5453 580Q5508 569 5522 610Q5544 645 5496 667Q5477 704 5430 691Q5397 719 5352 694Q5311 721 5264 690Q5201 719 5165 685Z','#d58796'],
 ['M5153 634Q5140 600 5187 600Q5215 568 5254 601Q5302 578 5325 601Q5364 556 5406 588Q5446 565 5470 602Q5499 595 5510 624Q5490 657 5448 641Q5417 678 5376 649Q5315 675 5282 645Q5229 674 5194 645Z','#efb1ae'],
 ['M5210 608Q5237 579 5274 604Q5295 578 5330 601Q5361 564 5403 601Q5437 580 5461 607Q5427 634 5392 617Q5362 645 5323 625Q5275 645 5244 622Z','#f7c8af']
].map(([d,c])=>[path(d),c]);
function wishTree(g){
 fill(g,wishTrunk,'#8b6957');stroke(g,'M5310 938Q5340 892 5324 860Q5304 816 5338 766T5350 694','#c69a78',3.6);
 // Emerging limbs curve into the outer contours rather than floating.
 stroke(g,'M5335 793Q5292 755 5230 710Q5204 685 5190 660M5342 776Q5382 739 5440 700Q5470 687 5489 656M5335 743Q5302 698 5309 645','#916b62',9);
 for(const [d,c] of wishCanopies)fill(g,d,c);
 // Scattered smaller clusters soften the broad silhouette, with warm light along the crown.
 for(const [x,y,s,c] of [[5187,627,.75,'#ed9d9f'],[5240,590,.95,'#f2b4a7'],[5308,579,.85,'#efb09f'],[5371,565,.68,'#f6c8a9'],[5435,582,.9,'#f6c6ae'],[5488,616,.82,'#e1a0a0'],[5440,675,.92,'#d88fa2'],[5352,685,.84,'#d78da1'],[5258,672,.76,'#e09ca4'],[5190,692,.74,'#c68199']]){g.save();g.translate(x,y);g.scale(s,s);fill(g,'M-31 5Q-39 -15 -14 -17Q-8 -35 12 -22Q31 -26 37 -7Q49 7 26 19Q10 28 -8 17Q-30 22 -31 5Z',c);g.restore()}
 for(const [x,y,sz,c] of [[5160,650,1.2,'#ffd2b3'],[5208,617,.9,'#fce7ba'],[5265,595,1.1,'#ffe0bd'],[5356,584,1.2,'#fff0c2'],[5436,601,1,'#ffe1bd'],[5492,630,.95,'#f8d4b0'],[5395,659,.9,'#ffd4ba'],[5294,665,1.1,'#f9c7aa'],[5210,687,.9,'#f9d0ac']]){
  bloom(g,x,y,sz,c);bloom(g,x+12,y-8,sz*.65,'#f7d1b4')
 }
 stroke(g,'M5252 708Q5225 749 5243 779Q5255 806 5238 835M5473 687Q5485 724 5463 753Q5449 772 5467 795','#7d956e',3.6);
 for(const [x,y,s] of [[5237,752,.8],[5249,790,.65],[5240,825,.7],[5471,721,.8],[5459,758,.8],[5466,789,.65]]){bloom(g,x,y,s,'#f2b7a7');g.fillStyle='#e2d69b';g.beginPath();g.ellipse(x-7,y-6,7,3,-.7,0,Math.PI*2);g.fill()}
}
function trailingVine(g,x,y,n,flip){
 g.save();g.translate(x,y);g.scale(flip,1);
 const d='M0 0Q-28 22 -9 54T-17 105T-5 152';stroke(g,d,'#65886d',3.5);
 for(let i=0;i<n;i++){const yy=12+i*15,xx=-13+7*Math.sin(i*1.65);fill(g,`M${xx} ${yy}q-17 -14 -20 -4q7 13 20 4Z`,i%2?'#9fbb85':'#77a078');fill(g,`M${xx+2} ${yy+4}q17 -9 18 3q-10 10 -18 -3Z`,'#86a87a');if(i%2===0)bloom(g,xx+8,yy+4,.9,i%4?'#e9a29b':'#f4caab')}
 g.restore()
}
const courtyardBack=path('M4290 935Q4340 860 4400 872L4432 793 4500 796 4560 690 4630 681 4678 745 4740 740 4800 625 4880 626 4930 711 5060 710 5115 792 5194 773 5257 692 5380 710 5420 780 5560 785V1050H4290Z');
const pool=path('M4400 953Q4530 912 4686 925Q4815 946 4910 922Q5150 892 5375 932Q5460 953 5442 975Q5280 994 5090 982Q4860 971 4670 985Q4490 988 4400 966Z');
export function drawOasis(g,l,t,r,b){
 if(r<4290||l>OASIS_END||b<350)return;
 g.save();g.beginPath();g.rect(4290,-200,OASIS_END-4290+5,1200);g.clip();
 // Soft golden light behind the sheltered garden, like a secret sunset.
 const sun=g.createRadialGradient(4935,624,10,4935,624,250);sun.addColorStop(0,'#ffdfaa95');sun.addColorStop(.46,'#ffc99143');sun.addColorStop(1,'#ffc99100');g.fillStyle=sun;g.fillRect(4685,374,500,500);
 g.fillStyle='#f7d4aaa6';g.beginPath();g.arc(4935,624,32,0,Math.PI*2);g.fill();
 // Sheltered sunlit canyon behind the doorway, with layered warm rock.
 const sandstone=g.createLinearGradient(0,620,0,1040);sandstone.addColorStop(0,'#c69369');sandstone.addColorStop(.53,'#d3aa7e');sandstone.addColorStop(1,'#c5986c');fill(g,courtyardBack,sandstone);
 g.save();g.clip(courtyardBack);
 fill(g,'M4410 875L4560 690 4630 681 4678 745 4638 791 4596 806 4530 904 4490 965Z','#ad795b');
 fill(g,'M4760 738L4800 625 4880 626 4930 711 4895 771 4820 784 4794 866Z','#b88967');
 fill(g,'M5210 789L5257 692 5380 710 5420 780 5367 804 5310 922 5227 920Z','#ae7d61');
 for(let y=730;y<1000;y+=45)stroke(g,`M4320 ${y}Q4600 ${y-19} 4840 ${y+4}T5580 ${y-13}`,'#8d67514a',2.3);
 g.restore();
 // Spring shrine, carved from the cliff, with two narrow water outlets.
 fill(g,'M4855 925V812L4895 768H5035L5078 812V925Z','#b59470');
 fill(g,'M4871 925V821L4907 784H5024L5061 821V925Z','#e4bf88');
 fill(g,'M4911 925V841Q4911 801 4966 789Q5021 801 5021 841V925Z','#88765b');
 fill(g,'M4927 925V841Q4927 817 4966 807Q5005 817 5005 841V925Z','#516e61');
 stroke(g,'M4875 829H4906M5026 829H5058M4872 883H4907M5025 883H5060','#a78b67',2.7);
 fill(g,'M4905 903Q4966 891 5027 903L5041 925H4893Z','#c8ad83');
 // Date palms and low stone terraces grow out of the far shore.
 for(const q of palms)palm(g,...q);
 wishTree(g);
 // Flowering creepers cling to the carved spring and side crevices.
 trailingVine(g,4880,786,10,1);trailingVine(g,5050,792,9,-1);trailingVine(g,4550,753,8,-1);trailingVine(g,5215,804,6,1);
 fill(g,'M4300 972Q4420 947 4550 949Q4760 961 4900 927Q5100 930 5270 913L5560 958V1045H4300Z','#81977a');
 fill(g,'M4330 977Q4450 951 4570 958Q4790 984 4930 951Q5200 931 5380 955L5560 980V1045H4330Z','#a3ae81');
 const wp=g.createLinearGradient(0,916,0,986);wp.addColorStop(0,'#a3d6b8');wp.addColorStop(.5,'#5faaa5');wp.addColorStop(1,'#377e81');fill(g,pool,wp);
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
 const lifetime=kind==='tree'||kind==='crystal'?3400:kind==='spring'?3000:kind==='palm'?2400:kind==='frog'?1400:1900;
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
 if(alpha<=0)return;g.save();g.globalAlpha=alpha;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color);q.addColorStop(1,'#f7eac800');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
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
const petalPalette=['#f4adbe','#f4c19a','#eed98c','#b6dfad','#f8e5be'];
function magicBurst(g,r,u,t){
 const n=reduce()?12:r.kind==='tree'?34:22;
 for(let j=0;j<n;j++){
  const f=clamp((u-j*.012)/.9,0,1);if(f<=0||f>=1)continue;
  const angle=j*2.399+r.id*.5,spread=r.kind==='tree'?140:88;
  const xx=r.x+Math.cos(angle)*spread*f+Math.sin(f*7+j)*11,yy=r.y+Math.sin(angle)*spread*f+(r.kind==='tree'?155:28)*f*f;
  const alpha=Math.sin(Math.PI*f)*.92;
  if(j%3===0)spark(g,xx,yy,.65+f*.5,petalPalette[j%5],alpha);else{g.save();g.globalAlpha=alpha;g.translate(xx,yy);g.rotate(angle+f*7);fill(g,'M0 0Q-5 -7 0 -10Q8 -7 0 0Z',petalPalette[j%5]);g.restore()}
 }
}
function reactionDraw(g,t,l,top,r,b){
 for(let i=reactions.length-1;i>=0;i--)if(t-reactions[i].start>=reactions[i].duration)reactions.splice(i,1);
 for(const a of reactions){
  if(a.x<l-220||a.x>r+220||a.y<top-240||a.y>b+240)continue;
  const u=clamp((t-a.start)/a.duration,0,1),alpha=Math.sin(Math.PI*u);
  if(a.kind==='pond'||a.kind==='spring'||a.kind==='frog'){
   for(let j=0;j<3;j++){const z=u*1.5-j*.18;if(z>0&&z<1)ripple(g,a.x,a.y,5+z*(a.kind==='spring'?105:61),(1-z)*.9)}
   if(a.kind==='spring'){
    for(let j=0;j<15;j++){const f=(u*2.5+j/15)%1,angle=(j%7-3)*.18,x=a.x+Math.sin(angle)*(36+f*100),y=a.y-120*Math.sin(Math.PI*f)-f*12;glow(g,x,y,11,'#efffee90',alpha*.55);g.fillStyle='#e8fff1';g.globalAlpha=alpha*(1-f*.55);g.beginPath();g.arc(x,y,2+(j%3),0,Math.PI*2);g.fill();g.globalAlpha=1}
   }
   if(a.kind==='pond'&&u<.7){const f=u/.7,xx=a.x+Math.sin(f*Math.PI)*30,yy=a.y-42*Math.sin(f*Math.PI);koi(g,xx,yy,1,1.05,a.id)}
   if(a.kind==='frog'){frogArt(g,a.x+42*Math.sin(u*Math.PI),a.y-44*Math.sin(u*Math.PI),t)}
  }else if(a.kind==='palm'){
   for(let j=0;j<3;j++){const f=clamp((u-j*.11)/.76,0,1);if(f<=0||f>=1)continue;const h=palms[a.id][2],fall=clamp(f/.79,0,1),bounce=f>.79?16*Math.sin((f-.79)/.21*Math.PI):0,y=a.y+h*fall*fall-bounce,x=a.x+(j-1)*17+14*Math.sin(f*5+j);g.fillStyle='#e6ba7d';g.beginPath();g.ellipse(x,y,4,5,f*5,0,Math.PI*2);g.fill()}
   magicBurst(g,a,u,t)
  }else if(a.kind==='flowers'){
   glow(g,a.x,a.y,60,'#f7d4a0aa',alpha*.7);
   for(let j=0;j<5;j++){const x=a.x+(j-2)*12,y=a.y-8-Math.sin(j*2)*10;bloom(g,x,y,1.05+alpha*.8,petalPalette[j%5])}
   magicBurst(g,a,u,t)
  }else if(a.kind==='butterfly'){
   for(let j=0;j<5;j++){const angle=u*5.6+j*Math.PI*.4;butterfly(g,a.x+Math.cos(angle)*60*u,a.y-60*u+Math.sin(angle)*30,u*900+j*100,.75,j+1)}
   magicBurst(g,a,u,t)
  }else{
   glow(g,a.x,a.y,a.kind==='tree'?180:78,'#ffe6ac9c',alpha*.72);magicBurst(g,a,u,t);
   if(a.kind==='crystal')for(let j=0;j<4;j++){const z=(u*1.25+j*.2)%1;ripple(g,a.x,a.y,12+90*z,(1-z)*alpha,'#c9fff0')}
  }
 }
}
function drawEnchantedLife(g,t,l,top,r,b){
 lastOasisFrame=t;
 // Subtle luminous pollen, falling petals and creatures make the reward feel alive even untouched.
 for(let j=0;j<28;j++){const xx=4310+(j*97.7)%1200+Math.sin(t/3200+j)*16,yy=720+(j*43.7)%240+Math.sin(t/1700+j*1.3)*13;
  if(xx<l-20||xx>r+20||yy<top-20||yy>b+20)continue;const alpha=.25+.45*(.5+.5*Math.sin(t/660+j*2));if(j%3===0)glow(g,xx,yy,9,'#fff1b899',alpha);spark(g,xx,yy,.35+j%3*.17,'#fff1ca',alpha)}
 for(let j=0;j<12;j++){const f=(t*.00013+j*.087)%1,xx=5220+j*23+Math.sin(f*7+j)*17,yy=663+270*f;g.save();g.globalAlpha=Math.sin(Math.PI*f)*.7;g.translate(xx,yy);g.rotate(f*7+j);fill(g,'M0 0Q-5 -7 0 -10Q8 -7 0 0Z',petalPalette[j%4]);g.restore()}
 g.save();g.clip(pool);
 for(let i=0;i<fish.length;i++){const q=fish[i],[x,y]=currentFish(q,t),dir=Math.cos(t/2350+q.p)>0?1:-1;koi(g,x,y,dir,.8+(i%2)*.2,i)}
 g.restore();
 const frogActive=reactions.some(r=>r.kind==='frog');if(!frogActive){g.fillStyle='#739d80';g.beginPath();g.ellipse(frog.x,frog.y+5,22,7,0,0,Math.PI*2);g.fill();frogArt(g,frog.x,frog.y,t)}
 for(let i=0;i<moths.length;i++){if(reactions.some(r=>r.kind==='butterfly'&&r.id===i))continue;const [x,y]=currentMoth(moths[i],t);butterfly(g,x,y,t,.7,i+1)}
 glow(g,5508,881,32,'#b8ffdf85',.55+.19*Math.sin(t/650));spark(g,5508,865,.7,'#dcfff0',.8);
 reactionDraw(g,t,l,top,r,b)
}

export function drawOasisLife(g,t,l,top,r,b){
 if(r<4290||l>OASIS_END||b<500)return;
 // Water emerges from the shrine and falls into the existing pool.
 const water=g.createLinearGradient(0,840,0,950);water.addColorStop(0,'#90c4bd');water.addColorStop(.45,'#b7e0ce');water.addColorStop(1,'#e6f7dd');
 fill(g,'M4942 841Q4966 833 4990 841L4995 895Q4986 914 4988 934Q4966 942 4942 934Q4946 915 4937 895Z',water);
 for(let i=0;i<5;i++){const f=(t*.00038+i/5)%1,yy=846+f*83,xx=4945+i*10+Math.sin(f*3+i)*3;stroke(g,`M${xx} ${yy}v${8+f*9}`,'#f4fff0a0',1.6)}
 g.save();g.clip(pool);
 for(let i=0;i<12;i++){const xx=4450+i*81,yy=944+Math.sin(i*2.7)*12,u=(t*.00025+i*.13)%1;stroke(g,`M${xx-22*u} ${yy}q15 -3 36 0`,'rgba(230,249,218,'+(.2+.20*Math.sin(u*Math.PI))+')',1.5)}
 for(let i=0;i<3;i++){const u=(t*.00055+i/3)%1;g.globalAlpha=(1-u)*.75;g.strokeStyle='#e0f6df';g.lineWidth=1.6;g.beginPath();g.ellipse(4966,939,8+u*57,2+u*10,0,0,Math.PI*2);g.stroke()}g.restore();
 // A few drifting blossoms on the pond.
 for(let i=0;i<5;i++){const xx=4550+i*172+Math.sin(t/2400+i)*8,yy=960+Math.sin(i*1.9)*7;g.fillStyle='#658b73';g.beginPath();g.ellipse(xx,yy,8,3,0,0,Math.PI*2);g.fill();bloom(g,xx,yy-2,.53,i%2?'#e6a6b1':'#f3cfad')}
 drawEnchantedLife(g,t,l,top,r,b);
}
// The gate physically opens: two leaves slide into the sandstone jambs.
export function drawOasisGate(g,x,amount,t,ready){
 g.save();g.translate(x,1000);const arch=path('M-49 0V-125Q-49 -167 0 -189Q49 -167 49 -125V0Z');
 // A warm opening, framed by the stone arch in the static world.
 const inner=g.createLinearGradient(0,-189,0,0);inner.addColorStop(0,'#f5d5a3');inner.addColorStop(.6,'#99be90');inner.addColorStop(1,'#d8c39b');
 fill(g,arch,amount>0?inner:'#69564c');g.save();g.clip(arch);
 if(amount>0){fill(g,'M-55 -108Q-19 -129 1 -105Q29 -134 55 -117V0H-55Z','#90a887');fill(g,'M-55 -89Q-28 -105 0 -91Q23 -106 55 -89V0H-55Z','#789e82');fill(g,'M-12 -55H13L36 0H-38Z','#dccc9e');stroke(g,'M-36 -2Q-38 -52 -26 -65M41 0Q38 -45 26 -63','#a1b886',5)}
 for(const dir of [-1,1]){g.save();g.translate(dir*amount*53,0);const a=dir===-1?-50:0;const wood=g.createLinearGradient(a,-180,a+50,0);wood.addColorStop(0,'#c0a27e');wood.addColorStop(1,'#927452');fill(g,`M${a} -192h50V0h-50Z`,wood);stroke(g,`M${a+4} -183v178M${a+46} -183v178M${a} -48h50M${a} -110h50`,'#795d46',2.6);stroke(g,`M${a+25} -102l11 13-11 13-11 -13Z`,ready?'#e8d28b':'#aa926f',2.5);g.restore()}
 g.restore();
 const frame=path('M-67 0V-125Q-67 -187 0 -211Q67 -187 67 -125V0H49V-125Q49 -167 0 -189Q-49 -167 -49 -125V0Z');
 fill(g,frame,'#b18562');stroke(g,'M-67 0V-125Q-67 -187 0 -211Q67 -187 67 -125V0','#e5bd8a',3.5);
 stroke(g,'M-67 -70h18M49 -70h18M-67 -124h18M49 -124h18M-38 -186l12 14M38 -186l-12 14','#86654e',2.4);
 fill(g,'M-9 -207L0 -222 9 -207 0 -197Z',ready?'#f3d586':'#d2ab78');
 if(ready&&amount<1){g.globalAlpha=.44+.18*Math.sin(t/330);g.strokeStyle='#f0db98';g.lineWidth=2;g.beginPath();g.arc(0,-90,9,0,Math.PI*2);g.stroke()}
 g.restore()
}
