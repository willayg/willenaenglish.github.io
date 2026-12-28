const W=1600,H=900;
const p=(d,c,ex='')=>'<path d="'+d+'" fill="'+c+'" '+ex+'/>';
const s=(d,c,w=1,ex='')=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+ex);
const e=(x,y,rx,ry,c,op=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+op+'"/>';
const c=(x,y,r,col,op)=>e(x,y,r,r,col,op);
const r=(x,y,w,h,col,rx=0,ex='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+col+'" '+ex+'/>';
const g=(x,y,sc,body)=>'<g transform="translate('+x+' '+y+') scale('+sc+')">'+body+'</g>';
const t=(x,y,str,size,col,weight=700)=>'<text x="'+x+'" y="'+y+'" font-family="Poppins,DejaVu Sans,Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+col+'" text-anchor="middle">'+str+'</text>';
const rng=n=>{const v=Math.sin(n*137.51+8.47)*43758.5453;return v-Math.floor(v)};
const leaf=(x,y,a,l,w,col,d)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+p('M0 0C'+(-w)+' '+(-l*.32)+' '+(-w*.85)+' '+(-l*.78)+' 0 '+(-l)+'Q'+(w*1.2)+' '+(-l*.52)+' 0 0Z',col)+s('M0 0Q'+(w*.2)+' '+(-l*.4)+' 0 '+(-l*.8),d,1.05,'opacity=".46"')+'</g>';
const flowers=['#efb2c5','#eabd9c','#e8ce8f','#e69eb1','#ead7cc'];
function bloom(x,y,sc,col){let b='';for(let i=0;i<5;i++){let a=i*Math.PI*2/5;b+=e(Math.cos(a)*5,Math.sin(a)*5,4.7,3.9,col)}return g(x,y,sc,b+c(0,0,2.8,'#f7e5a5'))}
function plant(x,y,sc,seed,flower=true){let b=s('M0 0Q-4-26 5-40','#63917e',2.5);for(let i=0;i<4;i++){let yy=-7-i*8,xx=i%2?2:-1;b+=leaf(xx,yy,(i%2?1:-1)*(35+i%2*12),16+rng(seed+i)*9,5.5,i%2?'#83b18b':'#a0be93','#517b71')}if(flower)b+=bloom(5,-41,1.12,flowers[seed%5]);return g(x,y,sc,b)}
function fern(x,y,sc,seed){let b='';for(let j=0;j<5;j++){const ang=-60+j*30,ln=42+rng(seed+j)*20;b+='<g transform="rotate('+ang+')">'+s('M0 0Q-5 '+(-ln*.52)+' 1 '+(-ln),'#779f84',2);for(let k=1;k<6;k++){const yy=-ln*k/7,sz=12*(1-k/8);b+=leaf(-2,yy,-60,sz,3.4,'#79aa86','#4f806e')+leaf(-2,yy,65,sz*.9,3.2,'#a1c492','#65927a')}b+='</g>'}return g(x,y,sc,b)}
function vine(x,y,sc,seed,flip=1){
 let b=s('M0 0C-13 36 17 60 0 99S-22 150 11 178q12 25-3 43','#517c68',3);
 for(let i=0;i<14;i++){const yy=i*15,xx=Math.sin(i*.75+seed)*10+Math.sin(i*.32)*6;const col=i%3===0?'#a7c58f':i%2?'#7aab84':'#5d9a7e';b+=leaf(xx,yy,(i%2?1:-1)*125,21+rng(i+seed)*11,7,col,'#386759');if(i%4===1)b+=bloom(xx+(i%2?15:-12),yy+5,.9,flowers[(seed+i)%5])}
 return '<g transform="translate('+x+' '+y+') scale('+(sc*flip)+' '+sc+')">'+b+'</g>'
}
function frondTree(x,y,sc,flip=1,seed=3){
 let body=p('M-93 9Q-34-21-24-89L-16-232Q-16-311-7-350L35-362Q25-292 20-236L32-165Q76-191 128-254L145-251Q117-196 45-146Q34-67 66-6L109 15Q55 8 29 0L-14 2-60 16Z','#47665d')+
 p('M-93 9Q-33-32-24-89L-16-232Q-16-311-7-350L12-354Q7-188 9-106L-14 2-60 16Z','#72917c')+
 p('M-5-227Q-41-255-82-303L-72-314Q-36-277 10-267L15-236Z','#5c7e6d')+
 s('M-39-3Q-7-79-4-174L2-311M13-126q-2-58 6-99M43-151q39-22 76-65','#315b57',3,'opacity=".55"')+
 s('M-19-44q8-24 11-45m11-61q-7-27 0-43','#a8b296',1.8);
 const branches=[[-59,-303,83,30],[-6,-360,112,55],[53,-323,95,45],[127,-260,71,31],[-90,-329,65,38]];
 for(let i=0;i<branches.length;i++){const [bx,by,rx,ry]=branches[i];body+=p('M'+(bx-rx)+' '+(by+ry*.12)+'Q'+(bx-rx*1.12)+' '+(by-ry*.7)+' '+(bx-rx*.45)+' '+(by-ry*.77)+'Q'+(bx-rx*.25)+' '+(by-ry*1.03)+' '+(bx+rx*.16)+' '+(by-ry*.84)+'Q'+(bx+rx*.78)+' '+(by-ry*.87)+' '+(bx+rx)+' '+(by-ry*.15)+'Q'+(bx+rx*1.04)+' '+(by+ry*.65)+' '+(bx+rx*.36)+' '+(by+ry*.87)+'Q'+(bx-rx*.32)+' '+(by+ry*1.08)+' '+(bx-rx)+' '+(by+ry*.12)+'Z',i%2?'#65977e':'#82aa86','opacity=".96"')+p('M'+(bx-rx*.8)+' '+by+'Q'+(bx-rx*.81)+' '+(by-ry*.71)+' '+(bx-rx*.18)+' '+(by-ry*.75)+'Q'+(bx+rx*.56)+' '+(by-ry*.93)+' '+(bx+rx*.71)+' '+(by-ry*.16)+'Q'+(bx+rx*.39)+' '+(by+ry*.51)+' '+(bx-rx*.22)+' '+(by+ry*.47)+'Z',i%2?'#82ad8c':'#9dc09a','opacity=".62"');for(let j=0;j<13;j++){let a=rng(seed*90+i*17+j)*Math.PI*2,rad=Math.sqrt(rng(seed*30+i*13+j+90));let xx=bx+Math.cos(a)*rx*.87*rad,yy=by+Math.sin(a)*ry*.83*rad;body+=leaf(xx,yy,-60+rng(j*12+i)*180,13+rng(j+i)*9,4.2,j%3?'#91b58d':'#b0c6a0','#6a967d');if(j%5===0)body+=bloom(xx,yy,.78,flowers[(seed+i+j)%5])}}
 return '<g transform="translate('+x+' '+y+') scale('+(sc*flip)+' '+sc+')">'+body+'</g>'
}
function pillar(x,y,h,w){let b=r(x,y,w,h,'url(#pillar)',4)+p('M'+(x+w)+' '+y+'l10 9v'+(h-9)+'l-10 8Z','#7e9785')+r(x-8,y-7,w+16,11,'#d2cfac',2)+r(x-5,y+13,w+10,9,'#a1b19a',1)+r(x-6,y+h-9,w+12,12,'#c7c7a2',2)+s('M'+(x+6)+' '+(y+22)+'v'+(h-49),'#e3dbb7',1.3,'opacity=".7"');for(let i=1;i<Math.floor(h/48);i++)b+=s('M'+x+' '+(y+i*48)+'h'+w,'#859786',1.5);return b}
function stoneArc(cx,cy,ro,ri,a,b,col,ex=''){const v=(rad,ang)=>[cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)].map(n=>n.toFixed(2)).join(' ');return p('M'+v(ro,a)+'A'+ro+' '+ro+' 0 0 1 '+v(ro,b)+'L'+v(ri,b)+'A'+ri+' '+ri+' 0 0 0 '+v(ri,a)+'Z',col,ex)}
const doors=[
 {x:335,y:574,rad:88,color:'#6cbaac',glow:'#bdf6d6',dark:'#276b68',txt:['ABC'],kind:0},
 {x:566,y:519,rad:88,color:'#e5ad76',glow:'#ffe3a4',dark:'#9e6949',txt:['a e i o u'],kind:1},
 {x:800,y:468,rad:97,color:'#baa1df',glow:'#f3d7ff',dark:'#68548b',txt:['a–e','ee · oa'],kind:2},
 {x:1034,y:519,rad:88,color:'#6cc8d3',glow:'#c2f3eb',dark:'#366f89',txt:['sh · bl','str'],kind:3},
 {x:1265,y:574,rad:88,color:'#b2a383',glow:'#d6c09a',dark:'#756f66',txt:['···'],kind:4}
];
const wall='M204 668V394h29v-37h45v-69h161v-44h198v-46h48v-46h54v-40h38v-13h47v13h37v40h52v46h50v46h198v44h161v69h45v37h29v274Z';
const floor='M0 670H422v-13h13v-14h13v-14h13v-14h13v-12H655v-11h14v-11h14v-11h14v-12H903v12h14v11h14v11h14v11H1126v12h13v14h13v14h13v13h13v14H1600V900H0Z';
let svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900" viewBox="0 0 1600 900"><defs>'+
'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#34456d"/><stop offset=".55" stop-color="#7daaa9"/><stop offset="1" stop-color="#e2d5ab"/></linearGradient>'+
'<radialGradient id="sun"><stop stop-color="#ffe8ae" stop-opacity=".68"/><stop offset=".55" stop-color="#f4ceaa" stop-opacity=".17"/><stop offset="1" stop-color="#f4ceaa" stop-opacity="0"/></radialGradient>'+
'<linearGradient id="wall" x1="0" y1="0" x2=".18" y2="1"><stop stop-color="#e3c18f"/><stop offset=".42" stop-color="#c29e76"/><stop offset="1" stop-color="#aa8968"/></linearGradient>'+
'<linearGradient id="pillar" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#d5b183"/><stop offset=".6" stop-color="#c3a075"/><stop offset="1" stop-color="#987d61"/></linearGradient>'+
'<linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#839d81"/><stop offset=".48" stop-color="#587b70"/><stop offset="1" stop-color="#395963"/></linearGradient>'+
'<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a5d9c9"/><stop offset="1" stop-color="#408c92"/></linearGradient>'+
'<clipPath id="wallClip">'+p(wall,'white')+'</clipPath><clipPath id="floorClip">'+p(floor,'white')+'</clipPath>';
for(const d of doors){svg+='<radialGradient id="door'+d.kind+'"><stop stop-color="'+d.color+'"/><stop offset=".68" stop-color="'+d.dark+'"/><stop offset="1" stop-color="#304d56"/></radialGradient><radialGradient id="glow'+d.kind+'"><stop stop-color="'+d.glow+'" stop-opacity=".46"/><stop offset=".65" stop-color="'+d.glow+'" stop-opacity=".19"/><stop offset="1" stop-color="'+d.glow+'" stop-opacity="0"/></radialGradient>'}
svg+='</defs>';
// atmospheric depth, silhouettes inspired by the forest and awakened oasis.
svg+=r(0,0,W,H,'url(#sky)')+e(805,270,760,480,'url(#sun)')+c(806,166,66,'#f3e5b8',.75);
svg+=p('M0 364Q123 181 241 294T453 259Q547 191 664 273T907 246Q1075 182 1190 278T1413 244L1600 313V654H0Z','#8da39e','opacity=".58"')+
 p('M0 425Q113 309 230 370T479 331Q559 263 675 351T913 337Q1090 281 1219 353T1456 314L1600 391V699H0Z','#6f8c82','opacity=".66"')+
 p('M0 504Q141 418 282 487T522 455Q641 370 782 453T1024 421Q1202 389 1297 464T1600 415V731H0Z','#477a78','opacity=".69"');
for(let i=0;i<27;i++){let x=i*61,y=518+Math.sin(i*1.1)*53,h=84+rng(i+20)*85;svg+=g(x,y,1,p('M-15 0-12-'+(h*.68)+'-29-'+(h*.56)+'-32-'+(h*.62)+'-10-'+(h*.84)+'-9-'+h+' 0-'+(h*1.07)+' 9-'+(h*.78)+' 34-'+(h*.68)+' 32-'+(h*.56)+' 9-'+(h*.64)+' 15 0Z','#3d7472','opacity=".3"'))}
svg+=p('M0 588Q130 489 235 544T480 568 753 517 1030 566 1289 536 1600 563V800H0Z','#557f72');
// Stepped Mesopotamian-inspired ziggurat: massive mudbrick terraces and
// glazed brick bands, rather than columns, classical windows or arches.
svg+=p(wall,'url(#wall)')+p('M204 668V394h29v-37h45v-69h37v379Z','#9b8168')+p('M1396 668V394h-29v-37h-45v-69h-37v379Z','#987b61');
svg+='<g clip-path="url(#wallClip)">';
const bricks=['#dfb887','#c59e73','#ceab7e','#e2c198','#b79368','#cba77d'];
for(let row=0;row<22;row++){
 let yy=113+row*27,x=190-(row%2)*23,j=0;
 while(x<1410){let bw=48+rng(row*49+j)*30;svg+=r(x,yy,bw-2,25,bricks[(row*3+j)%bricks.length],1,'opacity=".4"')+s('M'+x+' '+(yy+25)+'h'+bw+'M'+(x+bw)+' '+yy+'v25','#907c67',.9,'opacity=".47"');x+=bw;j++}
}
svg+='</g>';
// Large stepped, glazed parapet courses. Bushes and moss are anchored at
// broken mortar joints instead of floating above the walls.
function band(x,y,w,decor=true){let b=r(x-5,y,w+10,8,'#e5cb9d',1)+r(x,y+8,w,13,'#75958a',1)+r(x,y+21,w,6,'#947958',1);
 if(decor){for(let i=12;i<w-8;i+=26)b+=p('M'+(x+i)+' '+(y+14)+'l5-4 5 4-5 4Z','#c8c7a4')}
 return b}
svg+=band(214,383,223)+band(274,281,171)+band(430,238,212)+band(637,190,326)+band(676,145,247)+band(734,108,132)+band(958,238,212)+band(1154,281,172)+band(1163,383,223);
// Glazed brick crenellations and recessed, square decorative niches.
for(const [x,y,w] of [[226,369,190],[283,270,139],[452,223,168],[657,175,286],[701,131,197],[976,223,168],[1169,270,139],[1181,369,190]]){
 for(let i=0;i<w-15;i+=32)svg+=r(x+i,y,16,15,'#d9b982',1)+r(x+i+13,y+3,3,12,'#b08b62')
}
function buttress(x,y,h,w){return p('M'+x+' '+(y+h)+'V'+(y+17)+'L'+(x+8)+' '+y+'H'+(x+w-8)+'L'+(x+w)+' '+(y+17)+'V'+(y+h)+'Z','#b08e65')+r(x+4,y+20,w-8,h-20,'#c3a075',1)+r(x+3,y+19,7,h-19,'#d3b487')+r(x+w-7,y+21,6,h-21,'#997b5e')+r(x-4,y+h-14,w+8,13,'#b28d66',1)}
for(const [x,y,h] of [[247,399,251],[440,279,322],[664,207,350],[909,207,350],[1137,279,322],[1322,399,251]])svg+=buttress(x,y,h,34);
function niche(x,y,sc){return g(x,y,sc,r(-28,-31,56,64,'#ab8d69',1)+r(-22,-25,44,55,'#73968e',1)+r(-15,-18,30,42,'#527d7d',1)+s('M-24-22h48M-20 29h40','#e3c59c',3)+p('M0-12 11 2 0 16-11 2Z','#c5c49e'))}
for(const [x,y,sc] of [[341,342,.76],[553,310,.9],[800,281,1.14],[1047,310,.9],[1261,342,.76]])svg+=niche(x,y,sc);
svg+=g(800,217,1.35,r(-26,-21,52,42,'#7d9d91',1)+p('M0-14 18 0 0 14-18 0Z','#d0bf95')+s('M0-11 14 0 0 11-14 0Z','#507d79',2)+c(0,0,4,'#f9dca4'));
for(let i=0;i<7;i++){const x=719+i*24;svg+=p('M'+x+' 169l7-6 7 6-7 6Z','#8ea99b')}
// Square door openings sunk into a solid wall. Glazed brick borders,
 // recessed jambs and flat stone lintels remain legible at phone scale.
for(const d of doors){
 const {x,y,rad,color,glow,dark,txt,kind}=d,ww=rad*1.92,hh=rad*1.98,left=x-ww/2,top=y-hh/2,bottom=top+hh;
 svg+=r(left-9,top-7,ww+18,hh+7,'#947c63',2)+r(left-6,top-4,ww+12,hh+4,'#e0bf91',1)+r(left,top,ww,hh,'#9d8267',1);
 // The ancient squared border is stepped inwards. Small glazed ceramic
 // bricks form a band reminiscent of ancient Near Eastern architecture.
 svg+=r(left+7,top+7,ww-14,hh-7,kind===4?'#b1a080':'#648c88',1);
 for(let j=0;j<7;j++){const yy=top+10+j*(hh-20)/7;
   svg+=r(left+9,yy,13,(hh-20)/7-2,j%2?color:dark,1)+r(left+ww-22,yy,13,(hh-20)/7-2,j%2?dark:color,1);}
 for(let j=0;j<8;j++){const xx=left+11+j*(ww-22)/8;svg+=r(xx,top+9,(ww-22)/8-2,14,j%2?color:dark,1)}
 svg+=r(left+23,top+23,ww-46,hh-23,'#53685e',1)+p('M'+(left+23)+' '+(top+23)+'h'+(ww-46)+'l-8 9h-'+(ww-62)+'Z','#d7b88a')+p('M'+(left+23)+' '+(top+23)+'l8 9v'+(hh-32)+'h-8Z','#b49b77')+p('M'+(left+ww-23)+' '+(top+23)+'l-8 9v'+(hh-32)+'h8Z','#6d7c6b');
 const ix=left+31,iy=top+32,iw=ww-62,ih=hh-32;
 if(kind===4){
  svg+=r(ix,iy,iw,ih,'#8d927a',1)+r(ix+3,iy+4,iw/2-4,ih-5,'#a1a18a',1)+r(x+2,iy+4,iw/2-5,ih-5,'#858c78',1);
  svg+=s('M'+x+' '+(iy+3)+'V'+bottom,'#626d62',2.5)+t(x,y+10,'···',31,'#f1dfb5')+c(x-10,y+35,3,'#dbc497')+c(x+10,y+35,3,'#dbc497');
 }else{
  svg+=r(ix,iy,iw,ih,'url(#door'+kind+')',1)+r(ix+4,iy+4,iw-8,ih-8,'none',0,'stroke="'+glow+'" stroke-opacity=".32" stroke-width="2"');
  // Luminous engraved glyph, with restrained geometry inside the stone.
  svg+=p('M'+(x-13)+' '+(iy+13)+'l13-11 13 11-13 11Z',glow,'opacity=".8"');
  svg+=s('M'+(ix+9)+' '+(iy+43)+'h'+(iw-18),glow,2,'opacity=".54"');
  const size=txt.length===1?(txt[0].length>6?19:35):24;
  txt.forEach((line,i)=>svg+=t(x,y+(txt.length===1?15:-1)+i*29,line,size,'#fff2d0',760));
  svg+=s('M'+(x-26)+' '+(bottom-19)+'h52',glow,1.9,'opacity=".53"');
 }
 // Wide lintel and old tablet medallion, individual color motif.
 svg+=r(left-7,top-10,ww+14,10,'#d9bd90',1)+r(left-11,top-15,ww+22,6,'#e3c79b',1)+p('M'+(x-15)+' '+(top-3)+'l15-13 15 13-15 13Z','#cbb28c')+p('M'+x+' '+(top-12)+'l9 9-9 9-9-9Z',kind===4?'#9eaa8e':color);
}
// crack paths and overgrowth tie facade to garden.
svg+=s('M283 288l9 18-6 14 16 24-4 22M1115 245l-8 16 13 17-4 24M1315 349l-14 22 8 14-17 34M443 251l10 12-5 16','#779887',2.4,'opacity=".65"');
svg+=vine(282,288,.75,2)+vine(438,266,.83,5,-1)+vine(647,200,.69,4)+vine(908,202,.76,7,-1)+vine(1184,281,.8,8)+vine(1350,360,.91,3,-1);
for(let i=0;i<23;i++){const x=268+i*48,yy=i<4?290:i<8?246:i<15?205:i<19?246:290;svg+=leaf(x,yy+3,-47+rng(i)*90,16+rng(i+43)*16,5.7,i%2?'#85aa85':'#b0c096','#5b8d72')}
// walkable connected levels: broad stone steps and ground cutaway.
svg+=p(floor,'url(#ground)')+'<g clip-path="url(#floorClip)">';
for(let i=0;i<12;i++){const x=i*146-33,yy=708+rng(i)*67;svg+=p('M'+x+' '+yy+'q57-24 108-7l32 38-65 26-76-18Z',i%2?'#688a77':'#77937c','opacity=".6"')+s('M'+x+' '+(yy+7)+'l59-12 46 7','#3c6b67',1.9,'opacity=".4"')}
svg+=p('M0 835Q179 781 354 842T682 823 985 844 1281 811 1600 834V900H0Z','#3e6264')+'</g>';
// clean stone ridges and thin walkable surface lip.
const surface='M0 670H422v-13h13v-14h13v-14h13v-14h13v-12H655v-11h14v-11h14v-11h14v-12H903v12h14v11h14v11h14v11H1126v12h13v14h13v14h13v13h13v14H1600';
svg+=s(surface,'#516e60',22)+s(surface,'#c9caa4',14)+s(surface,'#e3d9b5',7);
for(const [a,b,y] of [[10,420,670],[477,654,603],[699,902,558],[946,1125,603],[1180,1595,670]]){for(let x=a+28;x<b-7;x+=45+rng(x)*26)svg+=s('M'+x+' '+(y+3)+'v10','#849c84',1.6)}
// Date palms and lush irrigated garden set the ancient Near Eastern mood.
function palm(x,y,sc,mirror=1,seed=0){
 let b=p('M-23 5Q-14-77-18-148T2-310L22-311Q9-181 10-95L20 5Z','#8c775b')+p('M-23 5Q-14-77-18-148T2-310L9-309Q-5-195-3-114L4 7Z','#c5ac79');
 for(let i=0;i<16;i++){const yy=-i*18,xx=-6+(i/16)*17;b+=s('M'+(xx-10)+' '+yy+'q7 5 18 1','#806c52',1.7,'opacity=".65"')}
 const crown=[[-174,-321,-88,-402],[-130,-370,-90,-420],[-55,-425,-35,-403],[28,-430,54,-394],[96,-389,62,-414],[154,-333,97,-388],[132,-281,83,-358],[-145,-275,-73,-350]];
 for(let j=0;j<crown.length;j++){const [ex,ey,qx,qy]=crown[j],sx=10,sy=-307;const col=['#4c8570','#6b9e7e','#9bb88b','#7ca887'][j%4];b+=s('M'+sx+' '+sy+'Q'+qx+' '+qy+' '+ex+' '+ey,col,4);
  for(let k=1;k<12;k++){let t=k/12,mt=1-t,xx=mt*mt*sx+2*mt*t*qx+t*t*ex,yy=mt*mt*sy+2*mt*t*qy+t*t*ey,dx=2*mt*(qx-sx)+2*t*(ex-qx),dy=2*mt*(qy-sy)+2*t*(ey-qy),a=Math.atan2(dy,dx)*180/Math.PI,l=30*(Math.sin(Math.PI*t)*.7+.25);
   b+=leaf(xx,yy,a+54,l,5,col,'#457762')+leaf(xx,yy,a+126,l*.9,4.8,j%3===0?'#9cb98d':col,'#487e69')}
 }
 for(let j=0;j<8;j++)b+=e(-1+(j%3)*8,-295+Math.floor(j/3)*8,4,6,'#b88d59');
 return '<g transform="translate('+x+' '+y+') scale('+(mirror*sc)+' '+sc+')">'+b+'</g>'
}
svg+=palm(118,666,1.34,1,4)+palm(1484,666,1.4,-1,9)+frondTree(15,669,.76,1,2)+frondTree(1590,669,.72,-1,7);
// foreground bank gardens at the edges and below the walkable ledges.
svg+=p('M0 695Q86 666 175 701T320 702L320 723Q156 744 0 730Z','#5e977d')+p('M1291 710Q1408 670 1600 698V739Q1419 746 1291 735Z','#5f987f');
svg+=p('M0 713Q134 700 223 735T348 775Q363 809 318 819Q240 842 143 826T0 835Z','url(#water)')+s('M0 733Q129 720 213 747T327 770','#ccedda',3.2,'opacity=".69"')+s('M20 765q47-8 92 0m28 18q41-7 88 4','#d9f5de',2.3,'opacity=".59"');
for(const [x,y,sc] of [[60,765,1],[139,789,.8],[216,771,.9]])svg+=e(x,y,19*sc,6*sc,'#82b797')+bloom(x,y-5,sc,flowers[0]);
for(let i=0;i<22;i++){
 const x=28+i*73+rng(i+51)*17,y=x<418||x>1185?685+rng(i)*9:x<655||x>945?622+rng(i)*12:578+rng(i)*10;
 if((x<245||x>1350)||i%4===0)svg+=plant(x,y,.66+rng(i+23)*.43,i,true);
}
for(const [x,y,sc,k] of [[74,848,1.45,4],[280,853,1.2,5],[433,865,1.08,6],[1195,859,1.04,8],[1325,840,1.3,10],[1540,847,1.5,13]]){svg+=fern(x,y,sc,k);svg+=plant(x+31,y+2,sc*.8,k,true)}
// petals and dust, very restrained.
for(let i=0;i<25;i++){const x=84+rng(i*9+21)*1430,y=64+rng(i*7+3)*582;if(i%3===0)svg+=p('M'+x+' '+y+'q7-5 9 1-5 5-9-1Z',flowers[i%5],'opacity=".72"');else svg+=c(x,y,1.6+rng(i)*1.2,'#fff3c7',.45)}
svg+='</svg>';
export const TEMPLE_W=1600,TEMPLE_H=900;
export const TEMPLE_POINTS=[{x:335,y:670},{x:566,y:603},{x:800,y:558},{x:1034,y:603},{x:1265,y:670}];
export const TEMPLE_START={x:704,y:558};
export function templeHeight(x){if(x<422)return 670;if(x<474)return 670-13*Math.min(5,Math.floor((x-422)/13)+1);if(x<655)return 603;if(x<697)return 603-11*Math.min(4,Math.floor((x-655)/14)+1);if(x<903)return 558;if(x<945)return 558+11*Math.min(4,Math.floor((x-903)/14)+1);if(x<1126)return 603;if(x<1178)return 603+13*Math.min(5,Math.floor((x-1126)/13)+1);return 670;}
export function paintTemple(){return svg.slice(svg.indexOf('>')+1,-6);}
