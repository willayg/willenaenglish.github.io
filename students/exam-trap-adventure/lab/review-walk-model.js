const EXAM_REVIEW_ILLUSTRATED_WALK={"yerin":"data:image/webp;base64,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","jihoon":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAgAAAABACAMAAABbYT+NAAAASFBMVEUAAABYUmMpIi01NUiXZ1hQNDTy7ef506tDPEw7R2adlZrRk3FebJLhr5BnQzy0hW2sssjDe2WOUTqEfIZ5hqVjfMVtiMY0SoWCihZXAAAAGHRSTlMA///////////////////////////////p3EQ2AAAJpElEQVR42u1c627eNgz9SF0tWXbSdtv7v+lISk6+dP0RHRXIsJlo0RYoKV4OKYqS83jcdNNNN91000033XTTTTfddNNNN91000033XTTTTfd9P+lUFFO/khr3NP8j1X+nySsuuDxFes/ycDYT+/9Ibz+BsD/EgBB4k8kv44Ar03e4wDwyr8CgENkiIAAAkAWJx+MH3LgEZhOjwOARHu/CAAVQBj/4esp8Q9eglg9BICDKRwdAxAAhJUGBpDlRflwCYCcdwSJf1D9Ifd74aVAhALg6OHzMACC+pBB/WXhejRv1A4G9B/MAiJ/zgMg1MFsKAAAEKgLUBAzUMNqNQ0OMwLw4Hl289UAZBMdzjuE/0T4a7sU8JACGrcQSJxwym8CABBqo+4+fwAV4FIeBoBoPqwXKCM7YK2DHaqh7C0CJgLhJ9+U+QDxJxnc2mW/n7dfqv6hqwsENQI0nUKsmksJrrqB+IDET7YfdaEAEAHAIYytV6EGeJAt8JoAlSpBATToif7nCbBbATu8GlArAgDl59CkEGktmmc/ZPfSwJN0MuKI+Qg+1Z/5CmLx79mvvwIAgF5BFUGSyMd8/lz716EKABH4YADI3plpYQsxFBFSQ7R1CVn6aMm/EOYLQFDwkHRR0oXIOYKn/X8EKz0qBdkChutUgPxt2gDW5kFUD2S9JOA/3zto4SfAf9a82BkM4w/mOQsCQxU86NlJI8/aQjHQA8iiHQUihWZrqFTwYB4w9oxUgOOgLkNjOX+SE92zVj4xQh0ArG8BUP2RADJdIRTvBaQJP2jIsChgx/hxhobOIcap/K2JgOkt4DB2ibw0cIQ08X199b+3CDJQATV2XCsEABrmSwUV8xl2X6inB/JP9A+WweJAwQ/iQMFwYk7JnXVhkGUZFNBJoKgvAVwb5Ekd8PAsUrU/aGn98M3jk0zFXvBrg0wdZICjPF9bMkLHkNKCJDmNMKa+NO8hxpbwQaw/KEVK0DCvKyAJkA522Pr1VfipYXMc0V7XN/VB85OnlhoooHvAABATyl+bTyID3IFaJQFASgEHQD1SLEm6CAwAVQOYPBqB1Iw/gAAIrYaUSvqGAqBWzeAzLUySXxUAjVF+DlZAAlrAXg2ABAOAfa9gOYNFuHb70Qwi078G1H/B1q+w+cN++Er3odPQhsa/g1jXZxQACuDaHjgAOgAbCoCgDmweBoAFsAXYfWT8Bw4As78RGkDHL9E/cHIx1oq2cM5xkRoI34SIhN6ESAnGAOA4xleJgmgCOiBWH+CrPOU/PW6+UCzqf3h5Ii8iCNdfXQhvoOJ29xJpYXHHVF7FAZmyAwDgHLnvon6GAUBqPuWFFIo+rADAlehxAOgAxZd9h7XPjsgVB1RAJ8TKXghGgJ4AxYRIkv/ZzUJ/30niT5QFxG76ELD1OaKNExH/b0qKXCoZi5/4T9npe3SAB7ddiLr68aVgBpBTAYX2aQXc/r4+VIBoCFAJeRMAzIZw8KsH4w4cAo1fGCUBIpJAxr6ZA2B+2bkMhvP+H/jt63v+MS9AI0hvCkwX0D4G584fEfgPA9hKCE1n8OBXBTi8ACX8ssAG0bD+ur7zO7q861XI7SD/ZgISx79AA1y3XzJhBQDQTeg7AOxPB/IrAPyPfQkAtD3QDDQAInvwMwBSnC8B9F4BRAegBrknBRwvAYBxAFwSdriC6J+Z1wDAG1oBjN9lOINdtgDynytbgO6eOyigA4D4qyqA7OHqA44rAHC0AAA2Mx5r6zvY/24dACrjZQUA2S0AgNEKIOtv5sCeg/MB0B6WBjd0Fbd1AGgO0hIAoBLyXAEy/4HGzwCQIQB0BxoCAQDsOv4dAECaKEcmwOkkCIoA1VaVf5yDAAB0CzoAAAAa++hheP4URud5WgJqCQQBsG2u9wAubmAGdgQSn1gFcOMcTWACbDxsmJfw1oVbCYgMasBdgEcqkK3fS9D8KJ6Mv9ePzMgxUFO4A4BdjGgJyV2BBAFgs1EgVEHfmniVkDEA9CLGVCLyHMfW36QH0UlUhSqoLC8VLIsChAKgtyAcIQAMfvEfAoA+CLJjjJsvYQY/NV5UyHH+LkjniJJEvYcXEMXp6xi3GXgo63UecJe1mQrWwzXgNr0DQPZfiV4FLlO1fqsBHQCF5xNgswI0AAD0Yd1+O0cD1zDucp9sAuIAEAHjECF0ptkrrX6VpgHU20z0Ot4sOJHnFO/u8w25TR/+z6VoEoHxE+cLWRaB1xlMtR4CQfhBhzQxYj96HazfhegxiPVRBOKCfp/6bfHTzJoeK/w1we85pBlsBzPB+vtaveRRZo8KkPQ5GWQnvcPlo8LPGbSJ3HUT8AnLQW0g3IoDM0H3kO8AyMLe8At5fU0QRAHQg2xvabQbXwDAN+RJ+dVIZYlCzji/HWOQtwD2GsCNcyh+nz4+LoD5H4v8Z0w1MAxBlt2raR+DG9BqgEZhl/F9FLICAGYUADwA4BYCyIsAyIv8Vf2f8RIU9JOOTGsIBgHQfQ9OAq74Sx8EDuPsGYD7LRm88qLGxvFr6y8kcB9krQDAwQDoQ4QRArx6wtNYdu5tD/hCAFgE19bPiwBg+pIKcI3SwE1gNAD2YQg2jr/Cv2A+rRaQx++oQF8IgGsguhB/cJpPT74nqIq+AwC1PhVazN/8OwDECwAY97m0GH+Hxt+GKQAA+sL5wz8BAFxdJGZ9KWXtDPH9KmKLBTivlTCGAcBXF04Y9K9P22Y38e74JxZsExmbBy8AQM5QjL8ovwC0BoDMi3uY7sGQ/rH0uySAv/QDvLu+7pyJH1+O+8mOaR1ETgbr11BkL4T/gC+1o6ysf+0AyxUABUDX327jpnNnnACe9gCacRz/tPMiewDFHzZIXwFANBtwAEQ5wv8rAIAcRCmWRlAPToadK/59HOPiZy8l1XH/mHzYT5qYRfAuAbD7GLSGx3jmlRau9PxZbAFW+tglAVH853AAuA8AoNhkT/l0BfhFT+FmL7XZUJgJnqMV2wVxAAh+rAFaAEAZs1R8CpG1iwEvA2O0V12SSL7MYucJANYGfhdvfu5hDv/qP4qM8mkJTxksHthLi/DHWfpdEl4ADEAl4l2gE98nzZ4Y0a9bi26oe4RwLPobAHZRgCY5Y+QnAKgKn7aBf/U/JY7TAKABgBgjnIISP5iZ7S6+lKXliwppqAmmv7gB9IGO0+1NwTQAOaanH5SsewDPwPZXxTDGNPsyRhcuSvh9vNpeHjh176HczbhtF+cFAYVBK9i91XHgEP4BASvTsO7JBj1MWvtZ3Y817mUBv+HHjd9000033fSfpb8BdFVGhjDpZg8AAAAASUVORK5CYII=","jimin":"data:image/png;base64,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"};
/* Shared walking / review scene renderer. New mission-specific scene geometry,
not a new quiz, opening, scoring, launch or map engine. Both live and designer use this. */
window.createReviewWalkLab=async function(id,art){
 const rows=window.ExamTrapReviewData[id],girl=id==='y5';if(!rows)throw Error('Unknown review route');
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),cbd=window.build_bus_chase(canvas).scenery;await cbd.init();
 const rig=girl?await schoolUniform():null;
 const girlFrames=rig?.frames||[],boyIdle=art.getFrames('boyBag')[0],boyFrames=girl?[]:[boyIdle,...await illustratedWalk('jihoon',boyIdle)],boySeq={idle:[0],walk:[1,2,3,4,5,6,7,8]};
 const jiminFrames=girl?[]:[...cbd.npcFrames('cbdReviewJimin')],jiminSeq=girl?{}:{...cbd.npcSequences('cbdReviewJimin')},jiminFPS=girl?{}:cbd.npcFPS('cbdReviewJimin'),jiminSize=girl?0:cbd.jiminSize(boyIdle,96);
 if(!girl&&(!jiminFrames.length||!jiminSeq.idle?.length||!jiminSeq.walk?.length||jiminFrames.some(im=>im.width!==96||im.height!==96)))throw Error('Jimin 96px character atlas unavailable; reload the game');
 if(!girl){
  const first=jiminFrames.length;
  jiminFrames.push(...await illustratedWalk('jimin',jiminFrames[jiminSeq.idle[0]]));
  jiminSeq.walk=Array.from({length:8},(_,i)=>first+i);
 }
 async function illustratedWalk(name,reference){
  const atlas=await loadDaily(EXAM_REVIEW_ILLUSTRATED_WALK[name],8,name==='yerin'?2:1,{walk:Array.from({length:name==='yerin'?16:8},(_,i)=>i)},name==='yerin'?96:64);
  const bounds=window.EXAM_YERIN_PASS1.bounds,b=bounds(reference);
  if(!b)throw Error('Missing walk reference '+name);
  return atlas.frames.map((src,i)=>{
   const d=bounds(src);if(!d)throw Error('Empty illustrated walk '+name+' '+i);
   const anchor=name==='yerin'?bounds(atlas.frames[0]):d;
   const ratio=b.h/anchor.h;
   const cv=document.createElement('canvas');cv.width=cv.height=96;
   const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
   const dx=Math.round(b.l+b.w/2-(anchor.l+anchor.w/2)*ratio),dy=Math.round(b.t+b.h-(anchor.t+anchor.h)*ratio);
   c.drawImage(src,dx,dy,Math.round(96*ratio),Math.round(96*ratio));
   return cv;
  });
 }
 // Full-body illustrated 48px atlas, no procedural limbs or fight poses.
 async function loadDaily(url,cols,rows,sequences,cell=48){
  const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('Daily sprite atlas could not load'));a.src=url});
  if(im.naturalWidth!==cols*cell||im.naturalHeight!==rows*cell)throw Error('Daily atlas dimensions');
  const frames=[];
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const cv=document.createElement('canvas');cv.width=cv.height=96;const a=cv.getContext('2d');a.imageSmoothingEnabled=false;a.drawImage(im,x*cell,y*cell,cell,cell,0,0,96,96);frames.push(cv)}
  return {frames,sequences}
 }
 // Apartment identity is canonical. Use the exact Pass 1 normalized
 // standing frame and the same backpack compositor used at 06:10.
 // The apartment atlas has running, but no walking cycle. For this quiet
 // scene, the existing illustrated walk row supplies ONLY lower-leg poses;
 // preserve original head, ponytail, blazer, skirt, arms and backpack.
 // No articulated/synthetic limbs and no seated, crouching or combat frames.
 async function schoolUniform(){
  const original=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Apartment uniform atlas failed'));im.src=window.YERIN_ATLAS});
  const cells=[];
  for(let i=0;i<16;i++){const cv=document.createElement('canvas');cv.width=cv.height=48;const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(original,i%4*48,Math.floor(i/4)*48,48,48,0,0,48,48);cells.push(cv)}
  const approved=await window.EXAM_YERIN_PASS1.load(cells);
  const base=window.EXAM_YERIN_BACKPACK.build({girl:approved,yerinFlips:[],girlActions:[]}).girlBag[4];
  const bounds=window.EXAM_YERIN_PASS1.bounds, b=bounds(base);
  if(!b)throw Error('Missing apartment standing pose');
  // Find the centre of the actual leg at the skirt hem, not the backpack.
  function centre(im,y,box){
   const data=im.getContext('2d').getImageData(0,0,96,96).data;let l=96,r=-1;
   for(let j=Math.max(box.t,y-1);j<=Math.min(box.t+box.h-1,y+1);j++)for(let x=box.l;x<box.l+box.w;x++)if(data[(j*96+x)*4+3]>=128){l=Math.min(l,x);r=Math.max(r,x)}
   return r>=l?(l+r+1)/2:box.l+box.w/2;
  }
  const hem=Math.round(b.t+b.h*.72),bottom=b.t+b.h,mid=centre(base,hem,b);
  const frames=[base,...await illustratedWalk('yerin',base)];
  const idle=cbd.idleStudy(base,{hip:Math.round(b.t+b.h*.60),fade:b.h*.38,hairEdge:mid-4,hairBottom:b.t+b.h*.38},12);
  const idleIds=[0];for(const im of idle.slice(1)){idleIds.push(frames.length);frames.push(im)}
  // Reuse the illustrated standing gesture row from Yerin's approved backpack
  // atlas. Match the standing frame's height and foot contact without warping.
  const gestures=art.getFrames('gestureBag'),ids={};
  for(const i of [16,17,18,19,22,23]){
   const src=gestures[i],box=src&&bounds(src);if(!box)throw Error('Missing standing gesture '+i);
   const s=b.h/box.h,foot=centre(src,box.t+box.h-4,box),targetFoot=centre(base,b.t+b.h-4,b);
   const cv=document.createElement('canvas');cv.width=cv.height=96;const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
   ctx.drawImage(src,Math.round(targetFoot-foot*s),Math.round(bottom-(box.t+box.h)*s),Math.round(96*s),Math.round(96*s));
   if(!bounds(cv))throw Error('Empty speaking frame '+i);ids[i]=frames.length;frames.push(cv);
  }
  // Conversational emphasis uses the bent-elbow, raised-hand artwork.
  // The extended index-finger poses (20/21) belong to pointing, not explaining.
  // Hold the relaxed gesture and return to rest; no repeated arm thrusts.
  const talk=[16,16,17,18,19,19,18,17,23,23].map(i=>ids[i]);
  const explain=[16,17,18,19,19,19,18,18,19,19,22,18,17,23,23,23].map(i=>ids[i]);
  return {frames,sequences:{idle:idleIds,walk:Array.from({length:16},(_,i)=>i+1),talk,explain},fps:{idle:5,walk:12,talk:3,explain:3.5}};
 }
 const subin=girl?await loadDaily(window.EXAM_SOMIN_DAILY.url,4,2,{walk:[0,1,2,3],idle:[4],talk:[4,6,6,4],worry:[4,7,7,4],listen:[4,5,5,4]},96):{frames:[],sequences:{}},friendFrames=subin.frames;
 if(girl){
  const base=friendFrames[4],b=window.EXAM_YERIN_PASS1.bounds(base);
  const idle=cbd.idleStudy(base,{hip:Math.round(b.t+b.h*.60),fade:b.h*.38,hairEdge:b.l+b.w*.36,hairBottom:b.t+b.h*.38},12);
  subin.sequences.idle=[4];for(const im of idle.slice(1)){subin.sequences.idle.push(friendFrames.length);friendFrames.push(im)}
 }
 // Background players reuse the approved no-backpack uniform artwork and
 // its running frames. The ball travels independently between measured foot
 // contacts; no combat poses or duplicate backpack commuters.
 const footballFrames=girl?art.getFrames('boy'):[],footballRun=[5,6,7,8,9,8,7,6];
 function lowFoot(im){
  const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;
  let bottom=-1,right=-1;for(let y=h-1;y>=0&&bottom<0;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128){bottom=y;break}
  for(let y=Math.max(0,bottom-8);y<=bottom;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128)right=Math.max(right,x);
  return (right-w/2)/w;
 }
 const kickFrame=girl?footballRun.reduce((best,i)=>lowFoot(footballFrames[i])>lowFoot(footballFrames[best])?i:best,footballRun[0]):0;
 const kickReach=girl?Math.max(.08,lowFoot(footballFrames[kickFrame])):0;

 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
 const nodes=girl?[160,260,425,570,720,880,1040,1080,1120,1170,1350,1520,1660,1750,1800,1860]:[2980,2820,2680,2520,2380,2220,2080,1930,1790,1640,1490,1320,1160,930,720,530];
 const SIDEWALK={back:-14,front:25,main:5,companion:12,resident:8,propBase:-15};
 const SCHOOL_PATH={y:46,friendGap:54};
 const routes=rows.map((r,i)=>({kind:r[7],label:r[0],title:r[0],x:nodes[i+1],y:girl?SCHOOL_PATH.y:SIDEWALK.main,ms:girl?(r[7]==='bench'?1900:2500):i===0?8500:Math.max(2700,Math.round(Math.abs(nodes[i+1]-nodes[i])/49*1000+300))}));
 const checkpoints=nodes.map((x,i)=>({x:i===0&&!girl?4670:x,y:girl?SCHOOL_PATH.y:i===0?0:SIDEWALK.main,title:rows[i]?.[0]||'Mission complete',f:0}));
 const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}, L=(x,y,x2,y2,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}, E=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}, T=(v,x,y,col,size=15)=>{g.fillStyle=col;g.font='bold '+size+'px system-ui';g.fillText(v,x,y)};
 // One five-storey school facade, with distance controlled by its scale
 // and ground plane. The exterior and schoolyard depict the same building.
 const SCHOOL={floors:5,width:850,floorHeight:64,roofBand:22,groundBand:14};
 function schoolBuilding(x,ground,w,depthScale=1){
  const s=depthScale,h=(SCHOOL.floors*SCHOOL.floorHeight+SCHOOL.roofBand+SCHOOL.groundBand)*s;
  g.save();g.translate(x,ground);g.scale(s,s);const W=w/s,y=-h/s;
  const edge=W-16;
  R(8,y+10,W,h/s,'#aa9b89');R(0,y,W-8,h/s,'#d2baa0');
  R(0,y-8,W,10,'#898b85');R(5,y+3,W-16,6,'#eee0c6');
  for(let row=0;row<SCHOOL.floors;row++){
   const yy=y+SCHOOL.roofBand+row*SCHOOL.floorHeight;
   R(7,yy+48,W-30,3,'#b7a18b');R(7,yy+51,W-30,2,'#e4cfb4');
   for(let i=0;i<Math.floor((W-25)/59);i++){
    const xx=12+i*59;R(xx-2,yy-2,46,43,'#b39e8c');R(xx,yy,42,39,'#708e9c');
    R(xx+3,yy+3,36,4,'#bed0d1');R(xx+2,yy+7,17,29,'#91aab2');L(xx+21,yy+4,xx+21,yy+38,'#b2c2c4',2);
    R(xx-2,yy+39,46,3,'#dcd0be');
   }
  }
  const door=W*.68,base=-SCHOOL.groundBand;
  R(door-7,base-65,99,65,'#ae9d8e');R(door,base-60,85,60,'#526e7c');
  R(door+4,base-54,36,50,'#7a9ba7');R(door+45,base-54,36,50,'#7a9ba7');L(door+42,base-54,door+42,base,'#405763',3);
  R(door-12,base-74,109,10,'#e7d7be');T('중학교',door+8,base-79,'#536773',17);
  R(door-16,base,117,5,'#c2baaa');R(door-22,base+5,129,6,'#b4afa2');R(0,-3,edge,3,'#9e9c8f');
  g.restore();
 }
 // Exterior view: the school's boundary, not the school building itself,
 // meets the street. Entrance is aligned with the boys' final checkpoint.
 const SCHOOL_GATE={left:425,right:660,center:530,wallBase:-14,wallTop:-78,buildingGround:-122};
 // Shared world-space sky. Paint the entire viewport before any scenery;
 // tiled scenery uses this exact gradient, independent of zoom or pan.
 function morningSky(ctx){const sky=ctx.createLinearGradient(0,-575,0,0);sky.addColorStop(0,'#a3c9df');sky.addColorStop(1,'#e9e6d3');return sky}
 function schoolFrontage(){
  const q=SCHOOL_GATE,lo=-650,hi=870;
  R(lo,-690,hi-lo,676,morningSky(g));
  // Open sky behind the school: no placeholder rectangle skyline.
  R(lo,-150,hi-lo,136,'#a6b799');
  // Recessed building behind a broad open yard and a paved entrance path.
  schoolBuilding(70,q.buildingGround,690,.81);
  const poly=(pts,k)=>{g.fillStyle=k;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  R(18,-112,790,89,'#b1bb91');
  R(65,-104,300,60,'#b28e74');R(73,-98,284,48,'#91ad81');L(215,-98,215,-50,'#ece9d3',2);
  poly([[q.left+60,-14],[q.right-30,-14],[605,-122],[535,-122]],'#cec7ad');
  for(let i=0;i<5;i++){const v=i/5,yy=-14-v*108;L(mix(q.left+60,535,v),yy,mix(q.right-30,605,v),yy,'#b6b39e',1)}
  for(const x of [-85,40,360,785])cbd.tree(g,x,-65,x+1000);
  // Stone base, steel fence above, capped pillars, and an open sliding gate.
  for(const [a,b] of [[lo,q.left],[q.right,hi]]){
   R(a,q.wallTop,b-a,64,'#a5ada5');R(a,q.wallTop-4,b-a,6,'#d4d6c8');R(a,-20,b-a,6,'#929e96');
   for(let y=q.wallTop+10,row=0;y<-20;y+=14,row++){L(a,y,b,y,'#8b9992');for(let x=a+(row%2)*24;x<b;x+=48)L(x,y,x,Math.min(-20,y+14),'#8b9992')}
   for(let x=a+8;x<b-4;x+=16)R(x,q.wallTop-34,3,32,'#738b8e');
   R(a,q.wallTop-36,b-a,4,'#859a9c');R(a,q.wallTop-12,b-a,3,'#859a9c');
  }
  for(const x of [q.left-13,q.right-2]){R(x,-122,15,108,'#8c9c97');R(x+2,-119,10,102,'#bbc3b6');R(x-3,-126,21,6,'#dce0cf')}
  // Overhead school name and two open gate leaves parked against the walls.
  // Open gate: no overhead beam or school entrance sign.
  for(const x of [q.left-95,q.right+15]){R(x,-78,80,4,'#566e76');R(x,-20,80,4,'#566e76');for(let i=0;i<=8;i++)R(x+i*10,-78,3,62,'#71888d')}
  R(q.left+2,-17,q.right-q.left-4,3,'#c6c3af');L(q.left+2,-16,q.right-2,-16,'#879593',1);
 }
 function bench(x){R(x,-24,102,7,'#ad8059');R(x,-49,102,9,'#c09768');for(const q of [8,88]){R(x+q,-19,6,19,'#546167');R(x+q,-40,5,16,'#546167')}}
 // Two students practise passing. A complete loop has alternating
 // approach, foot contact, rolling pass, receiving and recovery.
 function football(x0,clock){
  const t=((clock%8)+8)%8,half=t>=4?1:0,s=t%4,dir=half?-1:1;
  const size=65,ground=-31;
  const home=[x0+550,x0+852];
  // Player positions and phases remain continuous when possession changes.
  const offset=i=>Math.sin(t*Math.PI/4+(i?Math.PI:0))*10;
  const playerX=i=>home[i]+offset(i);
  const from=half,to=1-half;
  const foot=(i,at)=>home[i]+Math.sin(at*Math.PI/4+(i?Math.PI:0))*10+(i?-1:1)*(kickReach*size+3);
  const release=half*4+.65,arrival=half*4+2.85;
  const u=clamp((s-.65)/2.2),roll=1-Math.pow(1-u,1.35);
  const bx=s<.65?foot(from,t):s>2.85?foot(to,t):mix(foot(from,release),foot(to,arrival),roll);
  const by=ground-4-(s>=.65&&s<=2.85?Math.abs(Math.sin(u*Math.PI*2))*3:0);
  for(let i=0;i<2;i++){
   const x=playerX(i),facing=i===0?1:-1,active=i===from;
   const kick=active&&s>=.48&&s<.83;
   const step=active?s<.48||s>.83&&s<1.15:s>2.35&&s<2.85;
   const idx=kick?kickFrame:step?footballRun[Math.floor(t*10)%footballRun.length]:0;
   E(x,ground+1,10,2,'#3f58483d');g.save();
   if(i===1)g.filter='hue-rotate(35deg) saturate(.8) brightness(1.13)';
   cbd.drawAtlas(g,footballFrames[idx],x,ground,size,i===1);g.restore();
  }
  E(bx,ground+1,5,1.4,'#425a4b55');
  E(bx,by,4.4,4.4,'#f4efdf');
  g.save();g.translate(bx,by);g.rotate((bx-home[0])*.22);R(-1.5,-1.5,3,3,'#4e5053');R(-3.3,-.8,1.4,1.5,'#4e5053');R(1.7,1,1.4,1.6,'#4e5053');g.restore();
 }
 function campus(x0,w,clock,left=x0,right=x0+w,viewBottom=140){const lo=Math.min(x0,Math.floor(left/155)*155-155),hi=Math.max(x0+w,right+155);R(lo,-900,hi-lo,1040,'#b8d7e0');for(let i=Math.floor((lo-x0)/155);i<Math.ceil((hi-x0)/155);i++){const x=x0+i*155,h=105+((i*43%145)+145)%145;R(x,-h-70,115,h,'#aabdc4');for(let j=0;j<5;j++)for(let k=0;k<4;k++)R(x+9+k*23,-h-60+j*18,13,9,'#c7d8da')}R(lo,-65,hi-lo,65,'#b0bc98');schoolBuilding(x0+Math.max(28,w-970),0,Math.min(850,w-55));R(lo,0,hi-lo,Math.max(105,viewBottom+2),'#d4c7a7');R(lo,2,hi-lo,4,'#eee2c4');for(let x=x0+Math.floor((lo-x0)/46)*46;x<hi;x+=46)R(x+2,53,31,2,'#c4b594');
  if(w>1000){
   // Ground plane recedes towards the far side; all pitch lines share
   // this projection rather than sitting in an upright rectangle.
   const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x0+x,y):g.moveTo(x0+x,y));g.closePath();g.fill()};
   poly([[510,-102],[900,-102],[950,-4],[460,-4]],'#b48a6e');
   const pitch=(u,v)=>[x0+mix(524,477,v)+mix(362,456,v)*u,mix(-90,-10,v)];
   const line=(u,v,U,V,col='#e8edd9',width=1.6)=>{const a=pitch(u,v),b=pitch(U,V);L(a[0],a[1],b[0],b[1],col,width)};
   poly([[524,-90],[886,-90],[933,-10],[477,-10]],'#789c72');
   for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;if(i%2===0)poly([pitch(a,0),pitch(b,0),pitch(b,1),pitch(a,1)].map(([x,y])=>[x-x0,y]),'#81a279')}
   for(const [a,b,A,B] of [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0],[.5,0,.5,1]])line(a,b,A,B);
   const mid=pitch(.5,.5);g.strokeStyle='#e8edd9';g.lineWidth=1.6;g.beginPath();g.ellipse(mid[0],mid[1],28,12,0,0,Math.PI*2);g.stroke();
   for(const side of [0,1]){
    const inner=side===0?.14:.86;line(side,.22,inner,.22);line(inner,.22,inner,.78);line(inner,.78,side,.78);
    const back=pitch(side,.36),front=pitch(side,.64),out=side===0?-12:12;
    L(back[0],back[1],back[0],back[1]-18,'#e9e6d7',2);L(front[0],front[1],front[0],front[1]-21,'#e9e6d7',2);
    L(back[0],back[1]-18,front[0],front[1]-21,'#e9e6d7',2);
    L(back[0],back[1]-18,back[0]+out,back[1]-12,'#bac9b5');L(front[0],front[1]-21,front[0]+out,front[1]-13,'#bac9b5');L(back[0]+out,back[1]-12,front[0]+out,front[1]-13,'#bac9b5');
   }
   football(x0,clock);for(const a of [1000,1160,1340,1530])cbd.tree(g,x0+a,-13,a);bench(x0+1070);R(x0+860,-102,110,76,'#829694');R(x0+866,-95,98,62,'#eee1bf');T('학교 생활 수칙',x0+874,-78,'#586766',12);for(let a=0;a<4;a++)R(x0+876,-67+a*9,67,2,'#a4a395')}
  for(let x=x0-155;x>=lo-60;x-=180)cbd.tree(g,x,-8,Math.abs(x));for(const a of [65,220,w-100])cbd.tree(g,x0+a,-8,a);for(let x=x0+10+Math.floor((lo-x0)/25)*25;x<x0+Math.min(w,350);x+=25){R(x,-48,3,42,'#7c9295');R(x,-49,25,3,'#aebfc1')}
  // School grounds are not a public pavement. Only the scene-specific football students above remain; no CBD pedestrian loop.
 }
 // A different neighbourhood, not a modified CBD tile. Cache static artwork
 // in small tiles, while using existing shared trees, shops, vehicles and NPCs.
 const residentialTiles=[];
 function residentialBackdrop(){
  const start=-650,end=3820,top=-690,bottom=320;
  function draw(a){
   const r=(x,y,w,h,k)=>{a.fillStyle=k;a.fillRect(x,y,w,h)},l=(x,y,X,Y,k,w=1)=>{a.strokeStyle=k;a.lineWidth=w;a.beginPath();a.moveTo(x,y);a.lineTo(X,Y);a.stroke()},e=(x,y,rx,ry,k)=>{a.fillStyle=k;a.beginPath();a.ellipse(x,y,rx,ry,0,0,Math.PI*2);a.fill()},txt=(v,x,y,k,size=15)=>{a.fillStyle=k;a.font='bold '+size+'px system-ui';a.fillText(v,x,y)};
   const sky=morningSky(a);r(start,top,end-start,bottom-top,sky);
   // Keep only the actual residential towers, not floating distant blocks.
   for(let i=0;i<22;i++)e(-550+i*215,-79,150,57+i*23%32,'#a2b9a3');
   // Korean slab towers with painted central bands, stacked balconies and 동 numbers.
   for(let i=0;i<8;i++){const x=870+i*348,w=225+i%3*13,h=415+i*67%120,y=-h-50,tone=['#e0d7c7','#d6d3c8','#e0d7ca'][i%3];
    r(x,y,w,h,tone);r(x+w-27,y,27,h,'#a9aca8');r(x+3,y-6,w-6,8,'#ebe1ce');r(x+w*.41,y+9,w*.17,h-9,['#adaaa4','#a4adab','#acaaa1'][i%3]);r(x+w*.40,y-19,w*.20,18,'#b6b8ae');
    for(let yy=y+39;yy<-103;yy+=42){for(const dx of [14,65,w-109,w-60]){r(x+dx,yy,37,26,'#718997');r(x+dx+3,yy+3,14,20,'#bdcdd0');r(x+dx+21,yy+3,13,20,'#95acb6');r(x+dx-3,yy+26,43,4,'#b7b8ae');r(x+dx-1,yy+30,40,3,'#939d9e');l(x+dx+18,yy+2,x+dx+18,yy+25,'#647b85');if((yy+dx+i)%5===0)r(x+dx+22,yy+18,10,7,'#e6d6b4')}r(x+8,yy+35,w-38,2,'#c4c2b8');r(x+w*.46,yy+7,10,16,'#81969e')}
    txt(String(101+i),x+15,y+28,'#748b95',23);txt(String(101+i)+'동',x+12,-135,'#7b8e94',17);
   }
   r(start,-94,end-start,91,'#a2b094');
   // Stone estate walls interrupted by actual gate and local shop openings.
   for(const [lo,hi] of [[870,1440],[1770,2100],[2290,2390],[2565,2805],[3090,3820]]){
    for(let x=lo;x<hi;x+=21){e(x+8,-77,23,21+Math.abs(x*7)%10,'#77936d');e(x+4,-84,17,14,'#9aaf82')}
    r(lo,-63,hi-lo,60,'#b4b5ac');r(lo,-66,hi-lo,6,'#dad9ca');r(lo,-8,hi-lo,5,'#989e97');
    for(let y=-56,row=0;y<-10;y+=14,row++){l(lo,y,hi,y,'#969e97');for(let x=lo+(row%2)*22;x<hi;x+=44)l(x,y,x,Math.min(-9,y+14),'#969e97')}
    for(let x=lo;x<hi;x+=174){r(x,-72,10,69,'#a2a9a0');r(x-3,-76,16,5,'#d5d8c9')}
   }
   for(const [x,name] of [[1450,'가람아파트'],[2805,'한빛아파트']]){
    r(x,-8,240,8,'#c0c7bb');r(x+4,-88,15,88,'#a7afa8');r(x+225,-88,15,88,'#9ca6a0');r(x-1,-94,250,12,'#d4d5c6');r(x+63,-82,116,20,'#8a9b95');txt(name,x+78,-67,'#f6f3e7',14);
    r(x+167,-53,52,47,'#d3cabe');r(x+172,-48,42,21,'#748d99');r(x+171,-22,43,15,'#c3bbaa');r(x+24,-5,117,5,'#6b827b');l(x+132,-8,x+132,-37,'#677d80',5);l(x+132,-37,x+39,-37,'#ede0bd',5);for(let j=0;j<5;j++)l(x+45+j*17,-37,x+53+j*17,-37,'#b9826a',5);
   }
   r(start,-14,end-start,41,'#c9cec1');for(let x=start;x<end;x+=32){l(x,-14,x,24,'#aeb9ae');l(x+2,4,x+28,4,'#d5d8cc')}
   r(start,15,end-start,5,'#d4b86d');for(let x=start;x<end;x+=12)r(x,16,2,3,'#ac9558');
   r(start,25,end-start,5,'#e4e0d0');r(start,30,end-start,130,'#687780');r(start,31,end-start,3,'#aab7b4');r(start,102,end-start,58,'#5d7077');r(start,160,end-start,5,'#d8d9cc');r(start,165,end-start,155,'#b9c2b1');for(let x=start;x<end;x+=54){l(x,166,x,320,'#a9b4a7');l(x,199,x+52,199,'#a9b4a7');l(x,235,x+52,235,'#a9b4a7')}r(start,168,end-start,4,'#e0dfcf');
   for(let x=start;x<end;x+=130)r(x,77,66,3,'#d8dbcb');
   for(const x of [925,1125,1370,1740,2000,2340,2615,2780,3100,3315,3590])cbd.tree(a,x,-15,x);
   for(const x of [1030,1840,2660,3210]){r(x,-34,85,18,'#a0a79c');r(x-3,-35,91,4,'#d5d7ca');for(let j=0;j<6;j++)e(x+8+j*13,-36,12,9+j%3,'#87a17b')}
   // Low-rise neighbourhood retail (not a high street of CBD storefronts).
   // Only one shop on this residential walk; the coffee drinker is a resident.
   cbd.shop(a,2110,180,'편의점',1,-101,1);
   for(const [x,y] of [[1250,-75],[1950,-65],[2700,-72]]){r(x,y,4,-y-14,'#77878b');r(x-4,y-14,46,14,'#608595');txt('주차금지',x+1,y-3,'#f2ebd7',9)}
   cbd.shelter(a,2940,2);r(2888,-157,138,20,'#d8e3df');txt('한빛아파트 정류장',2894,-143,'#40596b',11);
  }
  for(let x=start;x<end;x+=850){const tile=document.createElement('canvas');tile.width=Math.min(850,end-x);tile.height=bottom-top;const a=tile.getContext('2d');a.translate(-x,-top);draw(a);residentialTiles.push({x,tile,top})}
 }
 if(!girl)residentialBackdrop();
 // Fixed-direction residential pedestrian routes. Wrap only beyond the
 // complete street, never around a checkpoint or the protagonists.
 const PED_START=-1150,PED_END=4350,PED_LENGTH=PED_END-PED_START;
 const mod=(x,n)=>((x%n)+n)%n;
 const pedestrianRoutes=[
  ['grandma',1,34,200,83],['officeWoman',-1,49,850,83],
  ['commuter',1,49,1250,83],['businessman',-1,48,1950,87],
  ['officeWoman',1,49,2400,83],['commuter',-1,49,3000,83],
  ['businessman',1,48,3500,87],['grandma',-1,34,4100,83],
  ['commuter',1,49,4600,83],['officeWoman',-1,49,5200,83]
 ];
 function residentialPedestrian(route,clock){
  const [id,dir,speed,offset,size]=route,d=mod(clock*speed+offset,PED_LENGTH);
  return {id,x:dir>0?PED_START+d:PED_END-d,y:21,mirror:dir<0,size,phase:(clock*speed+offset)/48};
 }
 // Crossers approach on the pavement, cross the full road, and keep
 // walking along the opposite pavement. They never snap back mid-crossing.
 function crossingPedestrian(i,clock){
  const x=2435+i*43,start=PED_END,end=PED_START,approach=start-x,cross=166,exit=x-end;
  const d=mod(clock*45+i*1700+approach+30,approach+cross+exit);
  return {id:i?'commuter':'officeWoman',x:d<approach?start-d:d<approach+cross?x:x-(d-approach-cross),y:d<approach?21:d<approach+cross?21+d-approach:187,mirror:true,size:83,phase:d/48};
 }
 function street(left,right,clock,n,t){
  const people=[],cars=[];
  const pedestrian=(id,x,y,mirror,act='walk',size=86,phase=clock)=>{if(x<left-100||x>right+100)return;people.push({y,draw:()=>{E(x,y+1,11,2,'#43514c40');cbd.person(g,id,x,y,0,mirror,act,phase,size)}})};
  const poly=(pts,color)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};

  for(const {x,tile,top} of residentialTiles)if(x+tile.width>=left&&x<=right)g.drawImage(tile,x,top);
  // Place the actual visual referents beside the relevant dialogue checkpoints.
  if(left<2700&&right>2200){
   // Curb-to-curb zebra stripes, perspective widening toward the near curb.
   // Stop bars outside the crossing and clean ends; no paint on the footpath.
   R(2390,30,166,130,'#697980');
   for(let i=0;i<7;i++){const x=2403+i*21;poly([[x+4,32],[x+16,32],[x+22,158],[x-2,158]],'#e6e6da')}
   R(2371,31,6,63,'#e8e9dc');R(2570,96,6,63,'#e8e9dc');
   R(2400,16,148,10,'#d7bb77');R(2396,163,156,12,'#d7bb77');
   for(const x of [2388,2556]){R(x,-124,5,110,'#657780');R(x-7,-131,20,42,'#32454e');E(x+3,-121,6,6,n<=3?'#e08c77':'#6b7e7c');E(x+3,-100,6,6,n>=4?'#83c699':'#667975')}
  }
  if(n>=4){for(let i=0;i<2;i++){const a=crossingPedestrian(i,clock);pedestrian(a.id,a.x,a.y,a.mirror,'walk',a.size,a.phase)}}
  
  if(left<2010&&right>1820){R(1910,-126,5,112,'#829298');R(1848,-151,130,25,'#658d98');T('← 중학교',1860,-133,'#fff2d3',15)}
  // Continuous opposing traffic lanes, realistically proportioned cars. No
  // vehicles through the crosswalk during the pedestrian phase.
  const lanes=[{y:90,dir:1,scale:1.36,speed:42,offset:0},{y:153,dir:-1,scale:1.57,speed:37,offset:560}];
  for(const lane of lanes)for(let i=0;i<5;i++){const x=-500+((lane.dir*clock*lane.speed+i*1050+lane.offset)%5250+5250)%5250;
   if(x<870||x>right+250||x+250<left||(x+235>=2350&&x<=2600))continue;
   const kind=i%4===2?'van':'sedan',color=['#e1dfd4','#687f91','#a7b5b7','#b09b8c','#465764'][i];
   cars.push({y:lane.y,draw:()=>cbd.drawTrafficCar(g,{x,color,kind},lane.y,lane.scale,lane.dir,clock)});
  }
  // Preserve the continuous sidewalk and road across the school frontage.
  g.save();g.beginPath();g.rect(-650,-690,1520,676);g.clip();schoolFrontage();g.restore();
  for(const route of pedestrianRoutes){const a=residentialPedestrian(route,clock);pedestrian(a.id,a.x,a.y,a.mirror,'walk',a.size,a.phase)}
  return [...people,...cars];
 }
 const EXIT_CUT=.52,EXIT_START=4670,EXIT_END=4950;
 function loc(n,t){n=clamp(n,0,15);const q=nodes[n],next=nodes[Math.min(15,n+1)],v=!girl&&n===0?clamp((t-EXIT_CUT)/ (1-EXIT_CUT)):t;return {x:mix(q,next,sm(v)),y:0}}
 function busExitX(t){return mix(EXIT_START,EXIT_END,sm(clamp((t-.04)/(EXIT_CUT-.04))))}
 function walkDistance(n,x,heading){return heading>0?Math.max(0,x-EXIT_START):Math.max(0,nodes[0]-x)}
 function frame(set,seq,act,t){const ids=seq?.[act]||seq?.idle||[0];return set[ids[Math.floor(t*ids.length)%ids.length]]||set[0]}
 function pairActors(x,y,moving,clock,n=0,wrong=false,heading=-1,speaker='',dialogue=null){
  const k=moving?'walk':'idle';
  if(girl){
   // Review conversations take place standing on the path. Never use a
   // seated study pose unless the scene explicitly supplies a seat anchor.
   const act=moving?'walk':speaker==='예린'?(dialogue?.text?.length>25?'explain':'talk'):'idle';
   const friendAct=moving?'walk':speaker==='예린'?'listen':speaker==='수빈'?(wrong||n<2?'worry':'talk'):'idle';
   return [{y,draw:()=>cbd.drawAtlas(g,frame(girlFrames,rig.sequences,act,moving?Math.max(0,x-nodes[0])/48:clock*rig.fps[act]/rig.sequences[act].length),x,y,112,!moving&&!!speaker)},
    {y,draw:()=>cbd.drawAtlas(g,frame(friendFrames,subin.sequences,friendAct,moving?Math.max(0,x-nodes[0])/48:clock*(friendAct==='idle'?5/subin.sequences.idle.length:.5)+.45),x-SCHOOL_PATH.friendGap,y,112,false)}]
  }
  // Both source sprites face right. Keep the gait cycle forward even when
  // the world coordinate decreases, and keep Jimin behind Jihoon.
  const mirror=heading<0,friendX=x-heading*67,travelPhase=walkDistance(n,x,heading)/48;
  const chatting=!moving&&!!speaker,jFace=chatting?!mirror:mirror,kFace=mirror;
  const friendPhase=moving?travelPhase+.5:clock*(jiminFPS.idle||4)/jiminSeq.idle.length;
  return [{y,draw:()=>{E(x,y+1,12,2,'#43514c40');cbd.drawAtlas(g,frame(boyFrames,boySeq,k,travelPhase),x,y,96,jFace)}},
   {y,draw:()=>{E(friendX,y+1,12,2,'#43514c40');cbd.drawAtlas(g,frame(jiminFrames,jiminSeq,k,friendPhase),friendX,y,jiminSize,kFace)}}];
 }
 function paintActors(actors){actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw())}
 function drawPair(x,y,moving,clock,n=0,wrong=false,heading=-1,dialogue=null){paintActors(pairActors(x,y,moving,clock,n,wrong,heading,dialogue?.speaker||'',dialogue))}

 function inBus(n,t){return !girl&&n===0&&t<EXIT_CUT}
 function liftCamera(n,t){if(inBus(n,t))return {x:busExitX(t)-32,y:0};const q=loc(n,t);return {x:q.x+(girl?-SCHOOL_PATH.friendGap/2:33.5),y:girl?SCHOOL_PATH.y:SIDEWALK.main}}
 function render(o){const n=clamp(o.stage||0,0,15),t=o.animate&&!o.wrong?clamp(o.phase||0):0,clock=o.clock||0;canvas.width=Math.max(1,Math.round(o.width));canvas.height=Math.max(1,Math.round(o.height));g.imageSmoothingEnabled=false;R(0,0,canvas.width,canvas.height,'#b8d7e0');const z=o.scale||1;g.setTransform(z,0,0,z,-o.x*z,-o.y*z);if(!inBus(n,t)){R(o.x,o.y,o.width/z,o.height/z,morningSky(g));if(girl){R(o.x,0,o.width/z,Math.max(105,o.y+o.height/z),'#d4c7a7');R(o.x,-65,o.width/z,65,'#b0bc98')}}
 if(inBus(n,t)){cbd.interior(g,13,t,{travel:40+Math.min(t,.12)*120,open:t>.12,customPassengers:true,accepted:true});const xx=busExitX(t);if(o.actor!==false)drawPair(xx,0,o.animate&&!o.wrong&&t>.04,clock,n,o.wrong,1,o.dialogue);R(4600,-231,155,22,'#334d5b');T('다음 정류장입니다',4610,-215,'#f2ce7d',13)}
 else{const left=o.x,right=left+o.width/z;let actors=[];
  if(girl)campus(0,2250,clock,left,right,o.y+o.height/z);else actors=street(left,right,clock,n,t);
  const q=loc(n,t);
  if(!girl&&n===0)actors.push({y:91,draw:()=>{g.save();g.translate(0,91);cbd.bus(g,nodes[0]-285+Math.max(0,t-.70)*900,t<.70,clock,{});g.restore()}});
  if(o.actor!==false)actors.push(...pairActors(q.x,q.y+(girl?SCHOOL_PATH.y:SIDEWALK.main),o.animate&&!o.wrong&&n<15&&t<.94,clock,n,o.wrong,-1,o.dialogue?.speaker||o.speaker,o.dialogue));
  paintActors(actors);
 }
 if(o.actor!==false&&o.dialogue?.text&&!o.animate){
  const event=o.dialogue,inside=inBus(n,t),x=inside?busExitX(t):loc(n,t).x,y=inside?0:girl?SCHOOL_PATH.y:SIDEWALK.main;
  const other=event.speaker===(girl?'수빈':'지민'),sx=x+(other?(girl?-SCHOOL_PATH.friendGap:inside?-67:67):0);
  if(sx>=o.x-20&&sx<=o.x+o.width/z+20)window.ExamTrapUI.speechBubble(g,sx,y-105,event.text,{fontSize:15,maxWidth:325,bounds:{x:o.x,y:o.y,width:o.width/z,height:o.height/z}});
 }
 if(!girl&&n===0&&o.animate&&Math.abs(t-EXIT_CUT)<.07){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1-Math.abs(t-EXIT_CUT)/.07;R(0,0,canvas.width,canvas.height,'#111a20');g.globalAlpha=1}
 return canvas}
 const assets=girl?['reviewYerin','reviewSubin']:['reviewJihoon','reviewJimin'];
 return {metadata:()=>({artRevision:girl?'Schoolyard review · full-body illustrated walk v9':'Residential neighbourhood · full-body illustrated walk v9',width:girl?2250:5200,height:girl?660:895,top:girl?-540:-575,roomHeight:450,checkpoints,routes,assets,sequences:girl?{reviewYerin:rig.sequences,reviewSubin:subin.sequences}:{reviewJihoon:boySeq,reviewJimin:jiminSeq},floorLabels:[],school:false,animationFPS:girl?{reviewYerin:rig.fps,reviewSubin:{idle:5,walk:8,talk:4,worry:4,listen:4}}:{reviewJimin:jiminFPS}}),getFrames:k=>k==='reviewYerin'?girlFrames:(k==='reviewSubin'||k==='reviewSomin')?friendFrames:k==='reviewJihoon'?boyFrames:k==='reviewJimin'?jiminFrames:[],duration:(n,wrong)=>wrong?850:routes[n]?.ms||1600,liftCamera,render,inBus,ambience:(n,t)=>inBus(n,t)?'bus-cabin':girl||n>=12?'review-yard':'review-street',dialogue:(n)=>rows[n],};
};