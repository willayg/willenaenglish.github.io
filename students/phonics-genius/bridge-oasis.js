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
 stroke(g,'M0 0Q-48 -31 -104 -32M0 0Q-55 12 -99 39M0 0Q52 -29 102 -21M0 0Q62 14 92 46','#b5c89678',1.7);
 for(const [a,b] of [[-7,4],[0,9],[6,3]]){g.fillStyle='#aa8355';g.beginPath();g.ellipse(a,b,4,6,0,0,Math.PI*2);g.fill()}
 g.restore()
}
function bloom(g,x,y,s,color){
 g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=color;
 for(let i=0;i<5;i++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(0,-4.6,3.6,5.1,0,0,Math.PI*2);g.fill()}
 g.fillStyle='#f5d998';g.beginPath();g.arc(0,0,2.3,0,Math.PI*2);g.fill();g.restore()
}
const beds=[[4387,999,1],[4520,985,.8],[4660,998,1],[4825,991,.94],[5050,999,1.2],[5270,991,1],[5490,998,.9]];
function gardenBed(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 fill(g,'M-43 0Q-34 -14 -19 -19Q-6 -42 12 -24Q35 -31 44 0Z','#5e8969');
 fill(g,'M-37 -1Q-33 -30 -21 -39Q-11 -23 -13 -7Q-10 -40 1 -50Q16 -27 8 -13Q26 -42 40 -39Q39 -13 19 -1Z','#86a778');
 stroke(g,'M-24 -2Q-30 -17 -21 -33M5 -2Q-1 -18 1 -44M18 -2Q31 -11 37 -32','#b4ca8a',1.3);
 for(const [a,b,c] of [[-25,-16,'#e6a2ae'],[-7,-34,'#e9b2b5'],[18,-20,'#f0be96'],[37,-8,'#d87f9e']])bloom(g,a,b,.85,c);
 g.restore()
}
const courtyardBack=path('M4290 935Q4340 860 4400 872L4432 793 4500 796 4560 690 4630 681 4678 745 4740 740 4800 625 4880 626 4930 711 5060 710 5115 792 5194 773 5257 692 5380 710 5420 780 5560 785V1050H4290Z');
const pool=path('M4400 953Q4530 912 4686 925Q4815 946 4910 922Q5150 892 5375 932Q5460 953 5442 975Q5280 994 5090 982Q4860 971 4670 985Q4490 988 4400 966Z');
export function drawOasis(g,l,t,r,b){
 if(r<4290||l>OASIS_END||b<620)return;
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
 for(const q of [[4415,957,150,-20],[4590,943,211,-27],[4775,934,246,23],[5130,945,205,-16],[5360,944,254,26],[5510,983,145,-8]])palm(g,...q);
 fill(g,'M4300 972Q4420 947 4550 949Q4760 961 4900 927Q5100 930 5270 913L5560 958V1045H4300Z','#81977a');
 fill(g,'M4330 977Q4450 951 4570 958Q4790 984 4930 951Q5200 931 5380 955L5560 980V1045H4330Z','#a3ae81');
 const wp=g.createLinearGradient(0,916,0,986);wp.addColorStop(0,'#a3d6b8');wp.addColorStop(.5,'#5faaa5');wp.addColorStop(1,'#377e81');fill(g,pool,wp);
 stroke(g,'M4400 953Q4530 912 4686 925Q4815 946 4910 922Q5150 892 5375 932','#d4e6b9',2.4);
 // Walkable garden path in FRONT of the water, one continuous ground line.
 const ground=g.createLinearGradient(0,1000,0,1520);ground.addColorStop(0,'#c7ab7e');ground.addColorStop(.18,'#b99a72');ground.addColorStop(1,'#8b6b59');
 fill(g,'M4290 1000Q4445 997 4600 1000T4910 1000T5240 1000T5565 1000V1535H4290Z',ground);
 stroke(g,'M4290 1000Q4445 997 4600 1000T4910 1000T5240 1000T5565 1000','#e5d0a8',3);
 // Broad shaded sediment and stone remnants, under rather than over the path.
 for(let yy=1045;yy<1490;yy+=56)stroke(g,`M4290 ${yy}Q4555 ${yy-20} 4860 ${yy+2}T5565 ${yy-9}`,'#85694e48',2.6);
 for(const q of beds)gardenBed(g,...q);
 // Tiny ruins on the edge of the path, no misleading floating platforms.
 fill(g,'M5475 1000V905L5491 889H5530L5544 905V1000Z','#bea17a');
 fill(g,'M5484 1000V910L5495 898H5526L5535 910V1000Z','#a98d6b');
 stroke(g,'M5484 935H5535M5484 972H5535','#e4bf8d',2.1);
}
export function drawOasisLife(g,t,l,top,r,b){
 if(r<4290||l>OASIS_END||b<800)return;
 // Water emerges from the shrine and falls into the existing pool.
 const water=g.createLinearGradient(0,840,0,950);water.addColorStop(0,'#90c4bd');water.addColorStop(.45,'#b7e0ce');water.addColorStop(1,'#e6f7dd');
 fill(g,'M4942 841Q4966 833 4990 841L4995 895Q4986 914 4988 934Q4966 942 4942 934Q4946 915 4937 895Z',water);
 for(let i=0;i<5;i++){const f=(t*.00038+i/5)%1,yy=846+f*83,xx=4945+i*10+Math.sin(f*3+i)*3;stroke(g,`M${xx} ${yy}v${8+f*9}`,'#f4fff0a0',1.6)}
 g.save();g.clip(pool);
 for(let i=0;i<12;i++){const xx=4450+i*81,yy=944+Math.sin(i*2.7)*12,u=(t*.00025+i*.13)%1;stroke(g,`M${xx-22*u} ${yy}q15 -3 36 0`,'rgba(230,249,218,'+(.2+.20*Math.sin(u*Math.PI))+')',1.5)}
 for(let i=0;i<3;i++){const u=(t*.00055+i/3)%1;g.globalAlpha=(1-u)*.75;g.strokeStyle='#e0f6df';g.lineWidth=1.6;g.beginPath();g.ellipse(4966,939,8+u*57,2+u*10,0,0,Math.PI*2);g.stroke()}g.restore();
 // A few drifting blossoms on the pond.
 for(let i=0;i<5;i++){const xx=4550+i*172+Math.sin(t/2400+i)*8,yy=960+Math.sin(i*1.9)*7;g.fillStyle='#658b73';g.beginPath();g.ellipse(xx,yy,8,3,0,0,Math.PI*2);g.fill();bloom(g,xx,yy-2,.53,i%2?'#e6a6b1':'#f3cfad')}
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
