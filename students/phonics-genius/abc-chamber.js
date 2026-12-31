// The ABC entrance is a small side-view scene, not a route map. Reuse the
// actual Sleeping Forest/Forgotten River distant scenery. The two authored
// portal environments share a continuous ground surface and one cached canvas.
import {drawForestBackdrop} from './forest-scenery.js?v=chamber1';
import * as forestArt from './forest-growth.js?v=chamberbotany2';
import {paintHomeDoor} from './regional-chamber.js?v=renderguard1';
import {staticSceneContext,cachedSceneAlive,watchScene,releaseSceneCanvas} from './scenery-recovery.js?v=1';
import * as portalArt from './awakened-portal.js?v=whitestar2';
const {paintAwakenedPortal}=portalArt;
import * as riverArt from './river-world.js?v=chamberbotany2';
const {riverWorld}=riverArt;
const forestFlower=forestArt.forestFlower||((g,x,y,r,seed)=>forestArt.foregroundSprig(g,x,y,0,r*3,13,seed));
const forestTuft=forestArt.forestTuft||((g,x,y,s,seed)=>forestArt.foregroundSprig(g,x,y,0,s*20,13,seed));
const forestShoot=forestArt.forestShoot||((g,x,y,a,len,seed,stage)=>forestArt.foregroundSprig(g,x,y,a,len,stage,Math.abs(seed)));
const riverPlant=riverArt.riverPlant||((g,x,y,seed,stage,s)=>forestTuft(g,x,y,s,seed,stage));
export const ABC_W=1500,ABC_H=760;
const ground=[[0,583],[125,575],[245,562],[405,562],[510,576],[630,584],[730,571],[830,578],[950,564],[1060,553],[1220,553],[1375,572],[1500,582]];
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function abcHeight(x){x=clamp(x,0,ABC_W);for(let i=1;i<ground.length;i++)if(x<=ground[i][0]){const [a,b]=ground[i-1],[c,d]=ground[i];return b+(d-b)*(x-a)/(c-a)}return 582}
export const ABC_PORTALS=[{x:326,y:abcHeight(326),id:'forest',href:'sound-awakening.html'},{x:1142,y:abcHeight(1142),id:'river',href:'forgotten-river.html'},{x:740,y:abcHeight(740),id:'home',title:'Living Tree',home:true}];
export const ABC_START={x:740,y:abcHeight(740)};
const R=n=>{let z=Math.sin(n*127.1+311.7)*43758.5453;return z-Math.floor(z)};
const P=d=>new Path2D(d);
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?P(d):d)};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(typeof d==='string'?P(d):d)};
const ell=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()};
const grad=(g,x,y,X,Y,stops)=>{let a=g.createLinearGradient(x,y,X,Y);for(const [n,c] of stops)a.addColorStop(n,c);return a};
const radial=(g,x,y,r,col)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');return a};
const strokeGround=(g,c,w)=>line(g,ground.map((a,i)=>(i?'L':'M')+a.join(' ')).join(' '),c,w);
function flower(g,x,y,sc,col){forestFlower(g,x,y,sc*8,Math.floor(x*5+y*11),true)}
function leaf(g,x,y,len,w,angle,color,mid){for(let j=0;j<3;j++)forestShoot(g,x,y,angle+(j-1)*.55,len*(.65+j*.14),Math.floor(x+len*12+j*37),13,{flower:j===1,small:false})}
function grass(g,x,y,sc,seed,col){forestTuft(g,x,y,sc*1.8,seed,13);if(seed%3===0)forestShoot(g,x,y,.1,29,seed+54,13,{flower:true,small:true})}
function bough(g,x,y,sc,seed,live){g.save();g.translate(x,y);g.scale(sc,sc);
 fill(g,'M-112 18Q-47-19-35-91Q-48-155-48-217Q-53-271-29-338L-36-400-15-392Q8-322 23-330Q48-380 86-412L103-401Q61-351 45-302Q71-259 63-209Q43-148 56-92Q75-19 124 19Q61 15 28 4Q-19 27-61 18Z',grad(g,-110,0,120,-80,[[0,'#24354b'],[.4,'#526f73'],[.67,'#405a65'],[1,'#273b4e']]));
 line(g,'M-81 12Q-31-35-20-88Q-32-163-24-214Q-18-295-18-337','#91a795',2.2);
 line(g,'M26 10Q50-41 36-96Q31-173 49-212Q59-267 43-302','#243c50',5);
 fill(g,'M-33-204Q-76-222-102-272L-132-306-115-311Q-81-277-42-265Q-30-240-19-222Z','#425b68');
 fill(g,'M48-209Q86-245 106-293L128-320 139-311Q123-271 83-234L55-200Z','#3c5966');
 if(live){for(const [xx,yy,ll,a] of [[-102,-270,112,-.7],[-31,-342,128,-.29],[40,-306,113,.27],[104,-281,96,.83],[-66,-249,82,-1.15]])leaf(g,xx,yy,ll,42,a,['#ce839b','#dca981','#86b89d','#85c8b5'][(seed+Math.round(xx+120))%4],'#b8cfad');}
 g.restore()}
function buildStatic(done){
 const c=document.createElement('canvas');const ratio=1.35;c.width=Math.round(ABC_W*ratio);c.height=Math.round(ABC_H*ratio);const g=staticSceneContext(c);if(!g)return c;g.scale(ratio,ratio);
 const forestLive=done.has('forest'),riverLive=done.has('river'),fs=forestLive?13:0,rs=riverLive?13:0;
 // Atmosphere from the actual worlds, blended over the central seam.
 g.fillStyle=grad(g,0,0,0,ABC_H,[[0,'#72546b'],[.48,'#bf9077'],[1,riverLive?'#dfcaa4':'#dbb58d']]);g.fillRect(0,0,ABC_W,ABC_H);
 const back=riverWorld.createScenery();g.save();g.translate(650,-80);g.scale(.68,.68);for(let l=0;l<3;l++)back(g,l,0,0,1400,1300,rs);g.restore();
 const cool=document.createElement('canvas');cool.width=c.width;cool.height=c.height;const cg=staticSceneContext(cool,true);cg.scale(ratio,ratio);cg.fillStyle=grad(cg,0,0,0,ABC_H,[[0,'#25244d'],[.5,'#416d80'],[1,forestLive?'#d2b7ad':'#819799']]);cg.fillRect(0,0,ABC_W,ABC_H);
 cg.save();cg.translate(-25,-78);cg.scale(.68,.68);for(let l=0;l<3;l++)drawForestBackdrop(cg,l,0,-100,2100,1300,fs);cg.restore();
 cg.globalCompositeOperation='destination-in';cg.fillStyle=grad(cg,0,0,ABC_W,0,[[0,'#000'],[.37,'#000'],[.64,'#0000'],[1,'#0000']]);cg.fillRect(0,0,ABC_W,ABC_H);cg.globalCompositeOperation='source-over';g.drawImage(cool,0,0,ABC_W,ABC_H);cool.width=cool.height=1;
 // Distant bank silhouettes. Actual openings below are foreground, not map pins.
 fill(g,'M0 512Q126 437 242 480T492 494Q624 478 745 525Q860 476 989 509Q1140 449 1288 510T1500 489V760H0Z',grad(g,0,0,1500,0,[[0,'#415e6d'],[.37,'#476d72'],[.6,'#9e8a77'],[1,'#bb9376']]));
 // Left woodland: sculpted silhouettes, with roots reaching across the path.
 bough(g,70,582,1.62,3,forestLive);bough(g,540,580,1.08,8,forestLive);
 let root='M86 586Q173 554 197 507Q208 431 191 374Q169 306 185 239Q207 156 177 60L164-70 221-60Q265 54 264 128L294 94 320 5 343-54 388-49Q375 77 354 143Q406 121 437 63L463 28 486 42Q464 115 418 185Q388 240 412 309Q435 382 424 447Q415 518 491 575Q425 593 366 561Q327 574 291 566Q238 593 194 579Q153 597 86 586Z';
 fill(g,root,grad(g,100,0,480,0,[[0,'#27364e'],[.31,'#58747a'],[.5,'#49676f'],[.75,'#344a60'],[1,'#23394f']]));
 g.save();g.clip(P(root));fill(g,'M86 586Q173 554 197 507Q208 431 191 374Q169 306 185 239Q207 156 177 60L164-70 213-68Q229 72 224 145Q217 236 244 308Q262 385 232 467Q219 539 187 578Z','#76918a');
 fill(g,'M388-49Q375 77 354 143Q406 121 437 63L463 28 486 42Q464 115 418 185Q388 240 412 309Q435 382 424 447Q415 518 491 575L418 570Q365 531 369 456Q376 368 355 296Q344 209 386 115Z','#293f54');
 for(const d of ['M180 565Q225 511 225 454Q242 369 221 299Q200 235 228 157','M237 563Q278 524 282 463Q290 379 266 310Q248 245 283 156Q311 103 308 54','M368 557Q342 505 349 428Q354 349 323 276Q307 210 337 152','M412 556Q380 509 388 443Q400 370 375 319']){line(g,d,'#a2ae9a66',2.4);line(g,d,'#263e5366',5)}
 g.restore();
 fill(g,'M208 305Q155 264 111 188Q85 134 57 114L69 102Q112 125 146 164Q187 211 224 233Z','#405e6c');line(g,'M222 249Q131 187 94 130','#93a99b85',2);
 fill(g,'M388 291Q449 245 492 169Q509 129 559 99L571 106Q530 157 526 191Q481 270 408 317Z','#3d5969');line(g,'M405 290Q491 241 529 149','#819d9588',2);
 // Root ramp meets the central dry stream bridge; no fake floating platforms.
 fill(g,'M399 539Q505 528 582 556Q647 576 726 566Q793 561 860 583Q783 604 701 608Q624 607 548 587Q455 577 399 539Z',grad(g,400,0,860,0,[[0,'#375663'],[.48,'#6e9284'],[1,'#9c8976']]));
 line(g,'M421 557Q516 546 584 570Q656 595 731 581Q796 573 839 588','#b6b79a',2.4);
 // A deliberately carved, natural sandstone wall frames the river portal.
 const mesa='M823 581Q862 538 875 495L887 365Q902 330 920 303L925 229Q956 195 1005 192L1062 150Q1114 136 1172 153L1240 190Q1288 193 1306 230L1314 300 1360 341 1372 441Q1394 521 1495 582Q1418 610 1350 582Q1290 567 1224 575Q1114 596 1022 573Q960 592 881 586Z';
 fill(g,mesa,grad(g,813,120,1500,580,[[0,'#e5b68e'],[.28,'#c99a78'],[.56,'#a97865'],[.73,'#986358'],[1,'#80574f']]));
 g.save();g.clip(P(mesa));
 fill(g,'M837 581Q862 538 875 495L887 365Q902 330 920 303L925 229Q956 195 1005 192L1062 150Q1019 247 1032 310Q1019 388 1000 454Q968 539 909 587Z','#d7ad86');
 fill(g,'M1240 190Q1288 193 1306 230L1314 300 1360 341 1372 441Q1394 521 1495 582Q1418 610 1350 582Q1294 543 1240 477Q1260 403 1224 331Z','#82574f');
 for(let j=0;j<18;j++){const y=169+j*27+R(j)*12;line(g,`M816 ${y}Q1002 ${y-10+R(j+8)*22} 1155 ${y+9}T1512 ${y+4}`,j%3===0?'#79514955':'#ecbf905b',j%4===0?4:1.8)}
 for(const [x,y,k] of [[929,271,1],[1042,202,2],[1293,273,3],[1360,422,4],[1181,165,5]])line(g,`M${x} ${y}l-7 21 8 17 -6 19 12 28`,'#8153488c',1.8);
 g.restore();
 // The forgotten channel starts as layered dry sediment, then becomes a living pool and falls.
 let channel='M1237 553Q1321 529 1389 563Q1453 574 1500 557L1500 606Q1454 621 1377 604Q1300 606 1237 580Z';
 fill(g,channel,riverLive?grad(g,1240,550,1500,615,[[0,'#89d5cc'],[.42,'#459e9d'],[1,'#367c89']]):'#b99070');
 if(riverLive){let fall='M1373 279Q1394 275 1409 280Q1398 318 1409 369Q1416 434 1398 485Q1393 529 1430 573L1370 585Q1360 540 1369 494Q1387 421 1379 357Q1364 322 1373 279Z';fill(g,fall,grad(g,1360,280,1410,578,[[0,'#d1f6dd'],[.46,'#7bcac3'],[1,'#c6ece5']]));
 for(let k=0;k<8;k++){let x=1375+k*3;line(g,`M${x} 286Q${x-8} 359 ${x+4} 419T${x-3} 532`,'#eff8df80',1.3)}ell(g,1397,576,36,9,'#d6f0deaa');
 }else{fill(g,'M1366 278Q1373 259 1384 259Q1403 255 1413 277L1406 286Q1382 277 1366 278Z','#79594d');for(let i=0;i<10;i++){let x=1254+R(i+54)*215,y=562+R(i+34)*30;line(g,`M${x} ${y}l6 4-4 7 9 5`,'#8f664f88',1.2)}}
 // Ground ties both environments into one real side-view platform.
 const gd=ground.map((a,i)=>(i?'L':'M')+a.join(' ')).join(' ');
 fill(g,gd+'V760H0Z',grad(g,0,0,ABC_W,0,[[0,'#354e5d'],[.3,'#466a68'],[.51,'#6b8071'],[.73,'#aa7c60'],[1,'#8e6252']]));
 fill(g,'M0 624Q166 607 285 627T530 641Q678 657 821 628Q954 605 1103 622T1500 645V760H0Z',grad(g,0,0,1500,0,[[0,'#263c51'],[.4,'#314c58'],[.61,'#77736b'],[1,'#85574b']]));
 fill(g,'M0 693Q193 665 325 694T641 701Q766 685 935 698T1244 689Q1383 681 1500 701V760H0Z','#314855');
 strokeGround(g,'#3f5660',8);strokeGround(g,grad(g,0,0,1500,0,[[0,'#a2b49a'],[.45,'#b7ba98'],[.65,'#daa780'],[1,'#edc49a']]),3);
 for(let j=0;j<26;j++){let x=35+j*56+R(j)*12,y=abcHeight(x)+12;line(g,`M${x} ${y}q18 8 32 2`,x<730?'#708d8466':'#e7b78b55',1.6)}
 // Grown foliage and desert flora are conditional on that actual lesson's earned clear.
 if(forestLive){
  for(const [x,y,len,angle,k] of [[194,208,140,-.9,0],[247,135,150,-.42,1],[307,111,161,.1,2],[410,175,140,.55,3],[498,185,116,.77,4],[129,292,96,-.82,5]])leaf(g,x,y,len,58,angle,['#e6a0aa','#99c7a9','#edbf91','#73bfb3','#d38db0'][k%5],'#e4c8a9');
  for(let i=0;i<19;i++){let x=25+i*35,y=abcHeight(x)-2;if(Math.abs(x-326)<103)continue;grass(g,x,y,.55+R(i)*.5,i,'#73aa88');}
 }else{for(let i=0;i<8;i++){let x=22+i*83,y=abcHeight(x)-1;if(Math.abs(x-326)>102){line(g,`M${x} ${y}q-4-13 -13-20m13 20 6-17`,'#718777',2);ell(g,x+7,y,6,2.5,'#88938a')}}}
 if(riverLive){for(let i=0;i<18;i++){let x=868+i*33,y=abcHeight(x)-3;if(Math.abs(x-1142)<106)continue;riverPlant(g,x,y,i+48,13,.82+R(i+44)*.47)}}
 else{for(let i=0;i<10;i++){let x=865+i*60,y=abcHeight(x)-1;if(Math.abs(x-1142)<104)continue;line(g,`M${x} ${y}l3-16m-3 16-9-10m9 10 13-6`,'#a18a65',1.9);ell(g,x+15,y,8,3,'#a7826b')}}
 // Door frames are part of each surface; one carved root hollow, one eroded stone iris.
 for(let i=0;i<2;i++)paintDoor(g,i,done,0);
 paintHomeDoor(g,ABC_PORTALS[2].x,ABC_PORTALS[2].y,0);
 // Foreground shadows and small flora stay below the walking plane.
 fill(g,'M0 724Q100 671 200 714Q254 733 340 721L340 760H0Z','#20364c');fill(g,'M1500 710Q1423 683 1350 718Q1286 742 1210 721V760H1500Z','#38424c');
 return c;
}
function paintDoor(g,i,done,u=0){
 const p=ABC_PORTALS[i],x=p.x,cy=p.y-102,rx=86,ry=99,earned=done.has(p.id),col=i?'#efbc87':'#88d9cc';
 g.save();g.translate(x,cy);
 // Rounded wooden/stone lip is slightly irregular and has natural beveling.
 if(i===0){fill(g,'M-140 104Q-103 86-96 32Q-112-59-61-106Q-15-136 43-115Q104-91 101-8Q103 74 139 103Q80 113 0 105Q-80 114-140 104Z',grad(g,-138,0,138,0,[[0,'#314858'],[.28,'#79938a'],[.57,'#4f6d72'],[1,'#263b50']]));
 line(g,'M-122 101Q-88 75-93 21Q-104-65-56-100Q-14-129 40-113','#b3bb9a',3)}
 else{fill(g,'M-139 104L-115 80Q-105 45-105-11Q-108-58-70-91Q-24-132 26-122Q78-118 105-69Q119-37 111 43L143 104Q100 116 0 105Q-94 116-139 104Z',grad(g,-130,-116,130,103,[[0,'#f0c698'],[.35,'#c39374'],[.7,'#97695a'],[1,'#714d48']]));
 line(g,'M-116 98L-96 73Q-99 11-96-28Q-84-97-24-114Q27-129 78-95','#f6ca9b',3.4);for(let k=0;k<5;k++){const a=-Math.PI*.86+k*Math.PI/5,xx=Math.cos(a)*101,yy=Math.sin(a)*112;line(g,`M${xx} ${yy}l${Math.cos(a)*12} ${Math.sin(a)*10}`,'#875e55',2)}}
 portalArt.paintStarFrame?.(g,p.id,rx,ry);
 ell(g,0,0,rx*1.08,ry*1.04,'#293b4d');ell(g,0,0,rx*1.015,ry*.99,i===0?'#a4b29a':'#e3b185');ell(g,0,0,rx*.95,ry*.94,'#25394a');
 g.save();g.beginPath();g.ellipse(0,0,rx*.91,ry*.91,0,0,Math.PI*2);g.clip();
 const fillg=g.createRadialGradient(0,0,0,0,0,ry);fillg.addColorStop(0,u>.25?col:i===0?'#457d85':'#8f705e');fillg.addColorStop(1,'#26374c');g.fillStyle=fillg;g.fillRect(-rx,-ry,rx*2,ry*2);
 for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);g.translate(0,-ry*.9*u);g.globalAlpha=.42*(1-u);fill(g,`M0 0Q-17 -27 -41 -72Q0 -101 41 -72Q32 -25 0 0Z`,col);line(g,'M0 0Q-7-39 0-83','#f5e0bd',1);g.restore()}
 if(earned){paintAwakenedPortal(g,p.id,String(i+1),rx*.91,ry*.91,u)}else if(u<.68){g.globalAlpha=1-u;g.font='700 38px Poppins,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff2d5';g.fillText(String(i+1),0,0);g.globalAlpha=1}
 g.restore();
 if(earned){g.strokeStyle='#e9d7a1';g.lineWidth=3.5;g.beginPath();g.ellipse(0,0,rx*1.02,ry,0,0,Math.PI*2);g.stroke()}
 g.restore()
}
export function mountAlphabetChamber(view,anchor,{done,stars={},reduced=false}={}){
 const canvas=document.createElement('canvas');canvas.className='abc-chamber-canvas';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none';view.insertBefore(canvas,anchor);
 const g=canvas.getContext('2d',{alpha:false});let world=null;const dpr=Math.min(devicePixelRatio||1,1.3);let visible=true,closed=false,last='',lastDraw=-1000,opening=null,openedAt=0;
 const invalidate=()=>{releaseSceneCanvas(world);world=null;last='';lastDraw=-1000};const guard=watchScene(canvas,g,invalidate);
 return {render({cameraX,scale,ox=0,oy=0,vw,vh,t,door=null}){if(!visible||closed||!guard.check(t))return;if(!cachedSceneAlive(world,t)){invalidate();world=buildStatic(done)}let resized=false,ww=Math.max(1,Math.round(vw*dpr)),hh=Math.max(1,Math.round(vh*dpr));if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;resized=true}if(door!==opening){opening=door;openedAt=t;resized=true}
 const sig=[cameraX.toFixed(2),scale.toFixed(4),ox,oy,vw,vh].join(':');const moving=sig!==last;const effects=!reduced&&(door!==null||done.has('river')||done.has('forest'));if(!resized&&!moving&&(!effects||t-lastDraw<42))return;last=sig;lastDraw=t;
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#314458';g.fillRect(0,0,vw,vh);g.drawImage(world,ox-cameraX*scale,oy,ABC_W*scale,ABC_H*scale);
 g.save();g.translate(ox-cameraX*scale,oy);g.scale(scale,scale);
 if(!reduced){if(done.has('river'))for(let j=0;j<8;j++){const u=(t*.00065+j*.16)%1,x=1375+R(j+82)*28,y=285+u*278;g.globalAlpha=.3*(1-u);line(g,`M${x} ${y}l2 18`,'#ffffe9',1.6)}g.globalAlpha=1;if(done.has('forest'))for(let j=0;j<14;j++){let x=40+R(j+14)*630+18*Math.sin(t/900+j),y=120+(t*.028+j*97)%430;g.globalAlpha=.7;ell(g,x,y,2.7,4.5,['#efb3c4','#edd5a0','#95d8c2'][j%3])}g.globalAlpha=1;if(door!==null){const u=clamp((t-openedAt)/460,0,1);if(door===2)paintHomeDoor(g,ABC_PORTALS[2].x,ABC_PORTALS[2].y,u);else paintDoor(g,door,done,u)}}
 for(let i=0;i<2;i++){const p=ABC_PORTALS[i];if((p.x-cameraX)*scale>-200&&(p.x-cameraX)*scale<vw+200){if(done.has(p.id))portalArt.paintPortalRadiance?.(g,p.id,p.x,p.y-102,89,100,t,reduced);portalArt.paintDoorStars?.(g,p.x,p.y-102,89,100,stars[p.id]||0,p.id)}}
 g.restore();canvas.dataset.ready='cached';guard.painted(t);},show(on){if(visible===on)return;visible=on;canvas.hidden=!on;canvas.style.display=on?'block':'none';if(on)guard.reset();else{invalidate();releaseSceneCanvas(canvas)}},dispose(){closed=true;guard.dispose();invalidate();canvas.remove();releaseSceneCanvas(canvas)}};
}
