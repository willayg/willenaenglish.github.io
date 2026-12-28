export const TEMPLE_W=2100,TEMPLE_H=900;
export const TEMPLE_POINTS=[{x:260,y:635},{x:650,y:585},{x:1050,y:560},{x:1450,y:610},{x:1840,y:650}];
export const TEMPLE_START={x:500,y:610};
const ground=[[0,653],[150,635],[385,635],[500,610],[580,585],[760,585],[900,560],[1165,560],[1330,585],[1370,610],[1550,610],[1700,650],[1950,650],[2100,660]];
export function templeHeight(x){for(let i=1;i<ground.length;i++)if(x<=ground[i][0]){const [a,b]=ground[i-1],[c,d]=ground[i];return b+(d-b)*Math.max(0,x-a)/(c-a)}return 660;}
export function paintTemple(){
const W=2100,H=900,pts=[[260,635],[650,585],[1050,560],[1450,610],[1840,650]];
const path=(d,f,extra='')=>`<path d="${d}" fill="${f}" ${extra}/>`;
const line=(d,c,w=1,extra='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const rect=(x,y,w,h,f,rx=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${extra}/>`;
const ell=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
const circ=(x,y,r,f,o=1)=>ell(x,y,r,r,f,o);
const g=(x,y,sc,b,extra='')=>`<g transform="translate(${x} ${y}) scale(${sc})" ${extra}>${b}</g>`;
const rng=n=>{let z=Math.sin(n*78.233+12.9898)*43758.5453;return z-Math.floor(z)};
const txt=(x,y,v,n,col)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="${n}" font-weight="700" fill="${col}">${v}</text>`;
const grad=(id,stops,xy='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${xy}>${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rad=(id,c,op=.7)=>`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${op}"/><stop offset=".35" stop-color="${c}" stop-opacity="${op*.55}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const tone=['#f3a454','#fbce83','#eb7484','#5ad6c8','#57b1bd'];
let a=`<defs>${grad('tsky',[[0,'#5a536d'],[.32,'#b97785'],[.71,'#efaa84'],[1,'#fee3b0']])}${grad('tstone',[[0,'#e8ab70'],[.38,'#b37860'],[.72,'#755161'],[1,'#43405a']], 'x1="0" y1="0" x2=".82" y2="1"')}${grad('twall',[[0,'#a97159'],[.55,'#704d55'],[1,'#4d3d51']])}${grad('tsoil',[[0,'#3d817d'],[.22,'#32575b'],[.68,'#223950'],[1,'#15293c']])}${grad('twater',[[0,'#69b9ac'],[.27,'#326876'],[.65,'#22465e'],[1,'#182e49']])}${grad('tleafwarm',[[0,'#ffc276'],[.35,'#f29a51'],[.72,'#b84e65'],[1,'#573748']])}${grad('tleafpink',[[0,'#ffa5a1'],[.43,'#d96877'],[1,'#583953']])}${grad('tleafcool',[[0,'#88e2d0'],[.35,'#39bbaf'],[1,'#1c5568']])}${grad('twood',[[0,'#305e69'],[.55,'#223e50'],[1,'#192c42']])}${grad('troof',[[0,'#406d72'],[.6,'#244b61'],[1,'#26354c']])}${rad('tsun','#ffe0a6',.82)}${rad('tgold','#ffc479',.82)}${rad('taqua','#6fffe0',.65)}${rad('tcoral','#ff829b',.56)}${rad('tfog','#ffd3ac',.48)}<clipPath id="tgroundclip"><path d="M0 653 L150 635 H385 L500 610 L580 585 H760 L900 560 H1165 L1330 585 L1370 610 H1550 L1700 650 H1950 L2100 660 V900H0Z"/></clipPath></defs>`;
a+=rect(0,0,W,H,'url(#tsky)')+circ(1455,230,270,'url(#tsun)')+circ(1455,230,90,'#ffd59b',.72);
a+=path('M0 350Q75 282 128 311T258 220 Q330 192 396 277T530 319Q600 220 658 237T795 317 Q880 249 964 264T1138 335Q1238 237 1336 276T1496 341Q1620 213 1710 250T1880 332Q1987 245 2100 311V730H0Z','#c78f94');
a+=path('M0 463Q100 320 200 365Q300 434 370 365T560 401Q660 356 776 455Q860 366 946 390T1140 395Q1260 346 1390 430T1600 370Q1715 321 1800 421T2100 377V710H0Z','#a6818c');
a+=path('M0 529Q135 430 260 514T495 503Q630 446 749 520T988 492Q1077 420 1210 499T1460 493Q1600 417 1747 509T2100 440V740H0Z','#777787');
function distant(x,y,sc,seed){let b=path('M-138 0 L-110-38 -73-38 -73-64 -45-64 -45-88 -22-88 -22-111 22-111 22-90 49-90 49-64 82-64 82-37 118-37 135 0Z','#686e80');
b+=rect(-16,-158,32,47,'#686e80')+path('M-57-151Q-25-149 0-178 25-149 57-151L40-142H-40Z','#686e80')+path('M-46-107Q-22-113 0-127 22-113 46-107L39-102H-39Z','#87909a');
for(let k=0;k<4;k++)b+=rect(-55+k*34,-24,9,18,'#b9a5a0',2);return g(x,y,sc,b,'opacity=".56"')}
for(const q of [[90,564,1.1,2],[420,520,.88,4],[820,464,1.35,6],[1220,503,.75,8],[1660,520,1.17,9],[2030,546,1.05,2]])a+=distant(...q);
a+=ell(420,495,380,140,'url(#tfog)')+ell(1550,477,455,140,'url(#tfog)');
function fan(x,y,sc,rot,kind,seed){let fill=`url(#tleaf${kind})`, vein=kind==='cool'?'#a5ead2':'#f5be75',b=path('M0 0Q-47-78-86-148Q-164-231-157-306Q-140-317-124-306Q-110-298-99-293Q-91-344-55-351Q-23-360 0-322Q18-369 53-351Q94-343 102-301Q133-315 149-304Q161-299 157-292Q170-214 88-143Q40-60 0 0Z',fill);
b+=path('M0 0Q-57-101-81-155Q-132-230-157-306Q-142-207-86-170Q-29-92 0 0Z',kind==='cool'?'#66d9c2':'#ffb775','opacity=".36"');
b+=line('M0 0Q-16-151 0-322',vein,3.4,'opacity=".62"');
for(const [dx,dy,cx,cy] of [[-143,-294,-80,-184],[-93,-300,-49,-194],[-55,-344,-30,-201],[53,-344,24,-193],[101,-300,54,-170],[148,-287,92,-170]])b+=line(`M0 0Q${cx} ${cy} ${dx} ${dy}`,vein,2,'opacity=".48"');
for(let k=0;k<8;k++){let yy=-70-k*31,xx=Math.sin(seed+k*1.4)*48,hh=20+k*7;b+=line(`M${-hh} ${yy-13}q${hh*.7} 21 ${hh} 16q${hh*.6} 3 ${hh} -15`,vein,1.3,'opacity=".21"');b+=path(`M${-hh} ${yy-16}q${hh*.6} 20 ${hh} 20q${hh*.55} 5 ${hh} -12q-${hh*.45} 26 -${hh} 24q-${hh*.62} -4 -${hh} -32Z`,kind==='cool'?'#0c5569':'#6a324d','opacity=".06"')}
return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})">${b}</g>`}
function giant(x,y,sc,kind,seed){let b=path('M-128 16Q-65-35-51-118Q-37-164-20-259L18-266Q17-169 52-102Q72-36 135 17L55 8-5 25-55 4Z','url(#twood)')+path('M-128 16Q-65-35-51-118Q-37-164-20-259L-5-260Q-16-95-50 0Z','#396976')+line('M-32-160Q-63-245-109-282M12-167Q58-230 125-252','#284959',15)+line('M-24-145Q-32-72-45-28M13-130Q13-75 53-25','#5a8582',2,'opacity=".55"');
b+=fan(-28,-162,.92,-49,kind,seed)+fan(5,-241,1.18,8,kind,seed+1)+fan(34,-143,.82,53,kind,seed+2);
return g(x,y,sc,b)}
a+=giant(80,665,1.42,'warm',3)+giant(425,575,.76,'cool',7)+giant(840,500,.61,'pink',9)+giant(1295,545,.82,'warm',11)+giant(1695,590,.85,'cool',15)+giant(2090,680,1.43,'pink',18);
for(const [x,y,len] of [[76,48,115],[234,109,74],[374,65,121],[698,90,72],[1176,67,151],[1330,131,99],[1780,80,156],[1970,44,147]]){a+=line(`M${x} ${y}v${len}`,'#e0c192',1.05,'opacity=".68"');for(let k=0;k<4;k++){const Y=y+len*(k+1)/4;a+=circ(x,Y,14,'url(#taqua)')+circ(x,Y,k===3?3.8:2.5,'#83ffdf',.89)}}
a+=ell(215,530,240,220,'url(#tfog)')+ell(1180,390,300,230,'url(#tfog)');
const floor='M0 653 L150 635 H385 L500 610 L580 585 H760 L900 560 H1165 L1330 585 L1370 610 H1550 L1700 650 H1950 L2100 660';
function h(x){let z=[[0,653],[150,635],[385,635],[500,610],[580,585],[760,585],[900,560],[1165,560],[1330,585],[1370,610],[1550,610],[1700,650],[1950,650],[2100,660]];for(let i=1;i<z.length;i++)if(x<=z[i][0])return z[i-1][1]+(z[i][1]-z[i-1][1])*(x-z[i-1][0])/(z[i][0]-z[i-1][0]);return 660}
a+=path('M0 616L150 592 385 600 500 573 580 548H760L900 521H1165L1330 549 1370 573H1550L1700 610H1950L2100 618V735H0Z','url(#twall)');
a+=line('M0 616L150 592 385 600 500 573 580 548H760L900 521H1165L1330 549 1370 573H1550L1700 610H1950L2100 618','#dc996d',8);
function roof(x,y,w,style){const hh=style===2?54:style===1?32:43;let b=path(`M${x-w/2-24} ${y+8}Q${x-w*.4} ${y+6} ${x-w*.3} ${y-hh*.64}L${x-w*.21} ${y-hh}H${x+w*.2}L${x+w*.33} ${y-hh*.5}Q${x+w*.45} ${y+9} ${x+w/2+24} ${y-1}L${x+w/2+10} ${y+18}H${x-w/2-12}Z`,'url(#troof)')+line(`M${x-w/2-19} ${y+8}Q${x-w*.4} ${y+9} ${x-w*.3} ${y-hh*.64}L${x-w*.21} ${y-hh}H${x+w*.2}L${x+w*.33} ${y-hh*.5}Q${x+w*.45} ${y+9} ${x+w/2+19} ${y+2}`,'#e5a765',4)+line(`M${x-w/2-9} ${y+14}H${x+w/2+9}`,'#162f44',5);
for(let j=0;j<8;j++){let xx=x-w*.32+j*w*.088;b+=line(`M${xx} ${y-14}l${(xx-x)*.16} 22`,'#659a91',1.6,'opacity=".68"')}return b}
function cornice(x,y,w){let b=rect(x-w/2,y,w,16,'#965b58')+rect(x-w/2-6,y-3,w+12,5,'#eda365')+rect(x-w/2,y+11,w,5,'#503b51');for(let j=0;j<Math.floor(w/25);j++)b+=path(`M${x-w/2+7+j*25} ${y+4}l7-4 7 4-7 5Z`,'#66ac9e');return b}
const doors=[
{w:252,top:330,accent:'#62e1c0',glyph:'ABC',num:1,style:0},
{w:293,top:276,accent:'#ffb45f',glyph:'a e i o u',num:2,style:1},
{w:354,top:197,accent:'#f18bb3',glyph:'a–e · ee · oa',num:3,style:2},
{w:280,top:314,accent:'#69d7dc',glyph:'sh · bl · str',num:4,style:0},
{w:235,top:345,accent:'#b5a5b0',glyph:'···',num:5,style:1}];
function tower(x,y,d){let w=d.w,top=d.top,foot=y,bodyY=top+87,b='';
const silhouette=`M${x-w*.59} ${foot+2}L${x-w*.53} ${foot-44}L${x-w*.48} ${bodyY}H${x+w*.47}L${x+w*.51} ${foot-43}L${x+w*.59} ${foot+2}Z`;
b+=path(silhouette,'url(#tstone)')+path(`M${x-w*.59} ${foot+2}L${x-w*.53} ${foot-44}L${x-w*.48} ${bodyY}H${x-w*.40}L${x-w*.45} ${foot-28}L${x-w*.49} ${foot+2}Z`,'#d99364')+path(`M${x+w*.47} ${bodyY}L${x+w*.51} ${foot-43}L${x+w*.59} ${foot+2}H${x+w*.37}L${x+w*.38} ${bodyY}Z`,'#664751');
for(let j=0;j<Math.floor((foot-bodyY)/25);j++){let yy=bodyY+14+j*25;let span=w*.46+(yy-bodyY)*.045;b+=line(`M${x-span} ${yy}H${x+span}`,'#4c4053',1.1,'opacity=".42"');for(let k=0;k<5;k++){let xx=x-span+18+k*(span*2-36)/4+(j%2?7:0);b+=line(`M${xx} ${yy-21}v18`,'#4c4053',1,'opacity=".25"')}}
b+=cornice(x,bodyY-4,w)+cornice(x,foot-34,w*1.06);
let tiers=d.num===5?1:d.num===3?3:d.num===2?2:1;
for(let j=0;j<tiers;j++){let ww=w*[.78,.54,.34][j],yy=bodyY-33-j*53;b+=rect(x-ww/2,yy-43,ww,47,'url(#twall)',2)+path(`M${x-ww/2} ${yy-42}h12v47h-12Z`,'#db9565')+cornice(x,yy+3,ww);for(let k=-1;k<=1;k++)b+=rect(x+k*ww*.24-5,yy-29,10,17,'#e3bb80',2);b+=roof(x,yy-44,ww+22,d.style)}
if(d.style===2){b+=path(`M${x-18} ${top-90}L${x} ${top-123}L${x+18} ${top-90}L${x} ${top-74}Z`,'#ffc18d')+circ(x,top-97,72,'url(#tgold)')}
const dw=d.style===2?174:154,dh=dw,doorTop=foot-dh-7;
b+=ell(x,foot-55,135,147,`url(#${d.num===3?'tcoral':d.num===2?'tgold':'taqua'})`,d.num===5?.17:.64);
b+=rect(x-dw/2-19,doorTop-18,dw+38,dh+25,'#3a354a',5)+rect(x-dw/2-10,doorTop-10,dw+20,dh+12,d.num===5?'#776571':'#d59a65',3)+rect(x-dw/2,doorTop,dw,dh,'#20364a',2);
if(d.num!==5){b+=rect(x-dw/2+6,doorTop+6,dw-12,dh-12,d.accent,2,'opacity=".15"')+line(`M${x-dw/2+9} ${doorTop+dh-14}V${doorTop+9}H${x+dw/2-9}V${doorTop+dh-14}`,d.accent,3.7,'opacity=".89"')+ell(x,doorTop+dh*.55,dw*.57,dh*.53,`url(#${d.num===3?'tcoral':d.num===2?'tgold':'taqua'})`,.7);}
else b+=rect(x-dw/2+7,doorTop+7,dw-14,dh-14,'#40394e')+line(`M${x} ${doorTop+11}v${dh-22}`,'#b28d78',2);
for(let j=0;j<4;j++){b+=rect(x-dw/2-15,doorTop+10+j*39,9,23,d.accent,1,'opacity=".66"')+rect(x+dw/2+6,doorTop+10+j*39,9,23,d.accent,1,'opacity=".66"')}
// Small glowing decorative seals carved into the stone above the entrance.
const sealY=doorTop-35;
b+=circ(x,sealY,17,'#513d50')+circ(x,sealY,13,d.accent,.8)+path(`M${x} ${sealY-9}l9 9-9 9-9-9Z`,'#fbd9a1')+line(`M${x-49} ${sealY}h27m44 0h27`,'#e5b281',2,'opacity=".72"');
b+=txt(x,doorTop+dh*.59,d.glyph,d.num===1?39:d.num===5?32:Math.min(29,143/d.glyph.length*1.65),d.num===5?'#b69eaa':'#fff3c9');
b+=path(`M${x-dw/2-26} ${foot-8}H${x+dw/2+26}L${x+dw/2+37} ${foot+5}H${x-dw/2-37}Z`,'#d8ae82')+line(`M${x-dw/2-30} ${foot+1}H${x+dw/2+30}`,'#fff1b7',2);
return b}
for(let i=0;i<pts.length;i++)a+=tower(...pts[i],doors[i]);
// Irregular roots and vines soften the architectural edges without obscuring the lettering.
function vine(x,y,sc,seed){let b=line('M0 0C-25 38 15 66-4 108S-28 147-7 177','#306d70',4.5);for(let j=0;j<11;j++){let Y=12+j*14,X=Math.sin(j*.73+seed)*14+(j>6?-7:0),f=j%2?'#55a99a':'#79c2a1',sg=j%2?1:-1;b+=path(`M${X} ${Y}q${sg*23} -13 ${sg*35} 3q${-sg*5} 18 ${-sg*35} -3Z`,f)+line(`M${X} ${Y}l${sg*25} 3`,'#c2d5a4',1.1,'opacity=".6"');if(j%3===0)b+=circ(X+sg*13,Y+4,13,'url(#tcoral)')+circ(X+sg*13,Y+4,3.2,'#f390ab')}return g(x,y,sc,b)}
for(const [x,y,sc,k] of [[164,410,1.05,1],[361,445,.67,2],[505,378,1,4],[775,363,.86,3],[894,325,1.16,6],[1199,300,1.22,8],[1326,421,.84,9],[1566,375,1,11],[1735,466,.83,10],[1943,455,1.03,12]])a+=vine(x,y,sc,k);
a+=path(floor+' V900H0Z','url(#tsoil)');
// Layered bank faces and varied broken stonework rooted in the earth.
a+=`<g clip-path="url(#tgroundclip)">`;
for(let j=0;j<36;j++){let x=j*66-40,yy=h(Math.max(0,x))+14+rng(j+6)*12,ww=56+rng(j)*38,depth=35+rng(j+9)*86;a+=path(`M${x} ${yy}q${ww*.42} -10 ${ww*.89} 4q${ww*.13} ${depth*.27} -5 ${depth*.53}l-${ww*.21} ${depth*.41}q-${ww*.3} 10 -${ww*.57} -${depth*.18}Q${x-8} ${yy+depth*.52} ${x} ${yy}Z`,['#315767','#385f68','#3f676c','#2b5163'][j%4])+line(`M${x+6} ${yy+6}l${ww*.45} -3 ${ww*.33} 8`,'#8bab91',2,'opacity=".38"')}
a+=path('M0 748Q192 714 400 760T797 745Q1004 788 1234 739T1601 773Q1855 732 2100 767V900H0Z','#213b50')+'</g>';
a+=line(floor,'#1b3d4c',25)+line(floor,'#9e927c',16)+line(floor,'#eac08a',6);
for(let j=0;j<44;j++){let x=12+j*48+rng(j)*11,yy=h(x);a+=line(`M${x} ${yy+5}l-4 9`,'#665859',1.6,'opacity=".66"')}
a+=path('M0 802Q190 754 350 800T640 813Q800 779 1000 816T1350 799Q1580 770 1780 808T2100 792V900H0Z','url(#twater)');
// softly reflected lanterns, turquoise lilies and pink-tipped alien plants.
for(let j=0;j<84;j++){let x=rng(j*5+91)*2100,y=805+rng(j*7+4)*91,w=12+rng(j+24)*67;a+=line(`M${x} ${y}q${w*.4} -2 ${w} 0`,j%4===0?'#e6a379':'#60cebc',1.3+rng(j)*2,'opacity=".23" class="lantern-ripple" style="animation-delay:-'+(j%9)*.4+'s"')}
function sprout(x,y,sc,seed){let b='';for(let j=0;j<5;j++){let dx=(j-2)*17,h=29+rng(seed+j)*39,xx=dx*.5;b+=line(`M0 0Q${xx} ${-h*.61} ${dx} ${-h}`,'#429e91',2.6)+path(`M${dx} ${-h}q${-11+j*2} -15 3 -26q16 15 -3 26Z`,j%2?'#5ac8b5':'#e08d83')+circ(dx+3,-h-16,14,`url(#${j%2?'taqua':'tgold'})`)+circ(dx+3,-h-16,3.4,j%2?'#7af5d9':'#ffba7c')};return g(x,y,sc,b)}
for(let j=0;j<17;j++){let x=24+j*125+rng(j+33)*37,y=h(x)+15; if(pts.some(([px])=>Math.abs(px-x)<100))continue;a+=sprout(x,y,.51+rng(j)*.43,j+2)}
for(const [x,y,sc,k] of [[42,871,1.2,11],[165,890,1.35,3],[410,850,1,23],[720,890,1.22,4],[1110,877,1.17,7],[1500,879,1.3,13],[1818,871,1.3,22],[2070,885,1.8,39]])a+=sprout(x,y,sc,k);
function lamp(x,y,sc,seed){let b=line(`M0 ${-Math.min(170,y/sc)}V-62`,'#4f4558',1.6)+ell(0,0,66,74,'url(#tgold)')+path('M-25-11Q-24-46 0-52Q24-46 25-11L30 12Q20 29 0 34Q-20 29-30 12Z','#29394e')+path('M-22-9Q-20-37 0-42Q20-37 22-9L25 9Q0 21-25 9Z','#ed9a52')+path('M-14-9Q-14-32 0-36Q14-32 14-9L16 7Q0 14-16 7Z','#ffd994')+line('M-23-10H23M-28 11H28M-11-42L-13 10M11-42L13 10M0-52V11','#574862',2.8)+path('M-27 13Q0 28 27 13Q17 33 0 36Q-17 33-27 13Z','#23465b')+circ(0,39,4,'#ffca73')+line('M0 43v11','#eac181',1.6);return g(x,y,sc,b)}
for(const [x,y,sc,k] of [[105,255,.95,2],[389,412,.73,3],[500,205,.82,5],[801,192,.92,7],[1245,220,.85,8],[1587,188,1.04,11],[1680,376,.73,13],[2030,320,.94,14]])a+=lamp(x,y,sc,k);
for(let j=0;j<73;j++){let x=22+rng(j*3+4)*2056,y=90+rng(j*7+21)*690,rr=1.4+rng(j+33)*2.8;if(pts.some(([xx,yy])=>Math.abs(x-xx)<94&&y>yy-180&&y<yy))continue;a+=circ(x,y,rr*7,`url(#${j%3===0?'tgold':'taqua'})`)+circ(x,y,rr,j%3===0?'#ffd291':'#85f5df',.84)}
return a;
}
