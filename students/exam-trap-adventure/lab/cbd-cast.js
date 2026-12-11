/* CBD cast — authored pixel-art pose atlas generator. All poses share a 64px cell
 * and bottom contact at y=60. No Jihoon recolours or stock crowd sprites. */
window.EXAM_CBD_CAST={
 build(){
 const art={},sequences={},fps={};
 const palette={
 old:{hair:'#b6b6b2',hairL:'#e0ded2',skin:'#c99070',light:'#e8bb92',coat:'#716e57',coatL:'#a29c7d',coatD:'#4f5147',pants:'#56565b',shoe:'#34373c',type:'old'},
 mother:{hair:'#4a302e',hairL:'#79503f',skin:'#d29b7f',light:'#f0c8a5',coat:'#bd9a80',coatL:'#e3c0a1',coatD:'#926e61',pants:'#526477',shoe:'#e2d9cb',type:'mother'},
 driver:{hair:'#3c4149',hairL:'#646b70',skin:'#bc8a70',light:'#e6b896',coat:'#668ea2',coatL:'#91b5c2',coatD:'#415f76',pants:'#394a5c',shoe:'#28333d',type:'driver'},
 jimin:{hair:'#242d36',hairL:'#59606a',skin:'#c08a72',light:'#efd0ab',coat:'#353f56',coatL:'#607289',coatD:'#283347',pants:'#536275',shoe:'#373e48',type:'jimin'},
 suit:{hair:'#30323c',hairL:'#5b5e67',skin:'#b98266',light:'#e7b495',coat:'#434b58',coatL:'#687686',coatD:'#303846',pants:'#3f4855',shoe:'#272b36',type:'suit'},
 officeWoman:{hair:'#583d32',hairL:'#986a50',skin:'#d29a7c',light:'#f0c6a5',coat:'#858b9e',coatL:'#b8bdc9',coatD:'#5c657c',pants:'#4a4b59',shoe:'#363742',type:'officeWoman'},
 coffee:{hair:'#51473d',hairL:'#8d7763',skin:'#c69271',light:'#efc5a0',coat:'#6d8e85',coatL:'#a0b4a0',coatD:'#496d68',pants:'#c0b39c',shoe:'#ded8ca',type:'coffee'},
 commuter:{hair:'#30343c',hairL:'#667078',skin:'#a9775f',light:'#d6a88b',coat:'#9c775e',coatL:'#c8a68a',coatD:'#765541',pants:'#565d69',shoe:'#353d48',type:'commuter'},
 elderlyWoman:{hair:'#85818a',hairL:'#c5bfba',skin:'#bc8d75',light:'#edc5a0',coat:'#8b687d',coatL:'#c29eaf',coatD:'#684e68',pants:'#5d586a',shoe:'#3c3c47',type:'elderlyWoman'}
 };
 const ink='#30343d';
 function cell(){const c=document.createElement('canvas');c.width=c.height=64;return c}
 function render(p,pose,i=0){
  const cv=cell(),g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const r=(x,y,w,h,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  const poly=(a,c)=>{g.fillStyle=c;g.beginPath();a.forEach(([x,y],j)=>j?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()};
  const line=(a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
  function limb(a,b,d,w,col,hi){line(a,b,w+2,ink);line(b,d,w+2,ink);line(a,b,w,col);line(b,d,w,col);line([a[0]-1,a[1]-1],[b[0]-1,b[1]-1],1,hi)}
  const old=p.type==='old'||p.type==='elderlyWoman',student=p.type==='jimin',woman=p.type==='mother'||p.type==='officeWoman'||p.type==='elderlyWoman',driver=p.type==='driver';
  const walking=pose==='walk',stumble=pose==='stumble',alert=pose==='alert'||pose==='surprise',reach=pose==='reach',seated=pose==='seated'||pose==='drive',talk=pose==='talk',phone=pose==='phone',coffee=pose==='coffee',push=pose==='push',brake=pose==='brake';
  let stride=walking?[0,3,5,1,-3,-5][i%6]:0,bob=walking?[0,1,0,0,1,0][i%6]:0;
  let hx=31+(old?2:0)+(stumble?-3:0),hy=old?14:12;hy+=bob+(seated?8:0)+(stumble?2:0);
  const torsoY=hy+17,hipY=seated?43:43+bob,hipX=stumble?29:30;
  const foot1=[seated?40:27+stride,59],foot2=[seated?48:36-stride,59];
  const knee1=[seated?41:28+stride*.55,52],knee2=[seated?45:34-stride*.55,52];
  if(stumble){foot1[0]=18;foot2[0]=40;knee1[0]=23;knee2[0]=34}
  // Legs, shadow-side fabric, soles.
  limb([hipX-3,hipY],knee1,foot1,5,p.pants,'#7c8590');limb([hipX+4,hipY],knee2,foot2,6,p.pants,'#85909a');
  for(const [x,y] of [foot1,foot2]){r(x-3,y-3,8,4,ink);r(x-2,y-3,7,2,p.shoe);r(x+3,y-2,3,1,student?'#d7d7ca':'#858888')}
  // Torso with individual silhouettes and panel shading.
  const sx=old?22:21,ex=woman?39:41;
  poly([[sx,torsoY],[hx-3,torsoY-3],[ex-2,torsoY],[ex+2,hipY],[sx-2,hipY],[sx-3,torsoY+6]],ink);
  poly([[sx+1,torsoY+1],[hx-3,torsoY-1],[ex-3,torsoY+1],[ex,hipY-1],[sx,hipY-1]],p.coat);
  poly([[sx+1,torsoY+1],[sx+5,torsoY+2],[sx+3,hipY-1],[sx,hipY-1]],p.coatD);r(ex-5,torsoY+2,3,hipY-torsoY-4,p.coatL);
  if(student||p.type==='suit'||driver){poly([[hx-6,torsoY],[hx+6,torsoY],[hx,torsoY+12]],'#eee8d8');poly([[hx-1,torsoY+2],[hx+2,torsoY+2],[hx+3,torsoY+11],[hx,torsoY+14],[hx-2,torsoY+10]],student?'#9d5c51':'#576a83');line([hx-7,torsoY],[hx-2,torsoY+10],2,p.coatL);line([hx+7,torsoY],[hx+3,torsoY+10],2,p.coatD)}
  else{r(hx,torsoY+2,1,hipY-torsoY-3,p.coatD);for(let j=0;j<3;j++)r(hx+1,torsoY+5+j*4,1,1,'#e0d5bd')}
  if(old){r(sx+3,torsoY+10,6,3,'#aca587');r(ex-9,torsoY+10,5,3,p.coatD);r(hx-4,torsoY-1,8,3,'#ccb6a1')}
  if(p.type==='mother'){r(sx-1,torsoY+3,3,16,'#b08a68');poly([[sx-6,hipY-5],[sx+2,hipY-5],[sx+4,hipY+4],[sx-7,hipY+4]],'#7d6554')}
  if(p.type==='officeWoman'){r(sx+2,hipY-4,15,3,'#ddd4c9');r(ex+1,hipY-3,7,11,'#594b47')}
  if(student){r(sx-6,torsoY+1,7,16,'#637b96');r(sx-5,torsoY+2,5,11,'#91a5b3');r(sx-5,torsoY+12,4,2,'#3b4d63')}
  if(driver){r(ex-9,torsoY+6,6,3,'#dbd2aa');r(sx+1,torsoY+8,6,1,'#334f6b')}
  // Neck/head: distinct silhouettes, highlighted hair, ears, eyebrows, nose, eyes.
  r(hx-3,hy+13,6,5,ink);r(hx-2,hy+13,4,4,p.skin);
  if(woman&&!old){poly([[hx-12,hy-7],[hx-6,hy-11],[hx+7,hy-10],[hx+12,hy-4],[hx+13,hy+13],[hx+9,hy+23],[hx-10,hy+23],[hx-13,hy+12]],ink);poly([[hx-10,hy-6],[hx-5,hy-9],[hx+6,hy-9],[hx+10,hy-3],[hx+10,hy+17],[hx+5,hy+20],[hx-10,hy+18]],p.hair);r(hx-10,hy+4,2,12,p.hairL)}
  const outline=old?[[hx-9,hy-6],[hx-5,hy-9],[hx+5,hy-9],[hx+10,hy-5],[hx+11,hy+9],[hx+6,hy+15],[hx-5,hy+15],[hx-10,hy+8]]:[[hx-11,hy-7],[hx-6,hy-11],[hx+7,hy-10],[hx+11,hy-5],[hx+12,hy+7],[hx+7,hy+14],[hx-5,hy+14],[hx-11,hy+7]];
  poly(outline,ink);poly([[hx-9,hy-5],[hx-5,hy-8],[hx+6,hy-7],[hx+9,hy-4],[hx+10,hy+7],[hx+5,hy+13],[hx-4,hy+13],[hx-9,hy+6]],p.skin);
  poly([[hx-5,hy-5],[hx+6,hy-5],[hx+8,hy+1],[hx+8,hy+8],[hx+4,hy+11],[hx-4,hy+10],[hx-6,hy+5]],p.light);
  if(old){poly([[hx-9,hy-5],[hx-5,hy-9],[hx+5,hy-9],[hx+9,hy-5],[hx+8,hy-1],[hx+3,hy-5],[hx-4,hy-4],[hx-8,hy+1]],p.hair);r(hx-7,hy-7,10,2,p.hairL);r(hx-9,hy+1,2,5,p.hair);r(hx-4,hy+8,2,1,'#a57466');r(hx+5,hy+8,2,1,'#a57466');if(p.type==='old'){r(hx-6,hy+3,5,3,'#726e66');r(hx+2,hy+3,5,3,'#726e66');r(hx-5,hy+4,3,1,'#e3c7a2');r(hx+3,hy+4,3,1,'#e3c7a2');r(hx-1,hy+4,3,1,'#726e66')}}
  else if(student){poly([[hx-10,hy-6],[hx-7,hy-10],[hx-2,hy-12],[hx+7,hy-10],[hx+12,hy-5],[hx+10,hy+3],[hx+5,hy-2],[hx+1,hy+2],[hx-2,hy-3],[hx-7,hy+1],[hx-10,hy+3]],p.hair);r(hx-5,hy-9,9,2,p.hairL);r(hx+5,hy-7,3,3,p.hairL)}
  else{poly([[hx-10,hy-5],[hx-6,hy-10],[hx+6,hy-9],[hx+10,hy-5],[hx+9,hy+2],[hx+4,hy-3],[hx-5,hy-1],[hx-9,hy+4]],p.hair);r(hx-6,hy-8,10,2,p.hairL)}
  r(hx-10,hy+4,3,5,p.skin);r(hx+8,hy+4,3,4,p.skin);
  if(!old||p.type!=='old'){r(hx-5,hy+3,2,alert?3:2,ink);r(hx+4,hy+3,2,alert?3:2,ink)}
  r(hx-5,hy+1,3,1,p.hair);r(hx+3,hy+1,3,1,p.hair);r(hx+1,hy+6,2,2,p.skin);r(hx,hy+10,talk||alert?3:4,talk||alert?2:1,'#865955');
  if(driver){poly([[hx-11,hy-8],[hx-8,hy-14],[hx+7,hy-14],[hx+11,hy-9],[hx+11,hy-5],[hx-11,hy-5]],ink);r(hx-9,hy-12,18,6,'#445e74');r(hx-9,hy-8,18,2,'#8aa7b4');r(hx-11,hy-6,24,3,'#283f54');r(hx-2,hy-11,4,2,'#e6cf90')}
  // Arms are drawn from pose-specific elbow/hand points, not translated static bodies.
  let a=[sx+1,torsoY+3],b=[ex-2,torsoY+3],al=[sx-2,torsoY+10],ar=[ex+1,torsoY+10],hl=[sx-2,hipY-1],hr=[ex+1,hipY-1];
  if(walking){al[0]-=stride*.4;hl[0]-=stride;ar[0]+=stride*.4;hr[0]+=stride}
  if(stumble){al=[17,torsoY+3];hl=[13,torsoY-3];ar=[46,torsoY+5];hr=[51,torsoY]}
  if(alert){al=[17,torsoY+3];hl=[14,torsoY-5];ar=[45,torsoY+2];hr=[48,torsoY-6]}
  if(reach||push){al=[33,torsoY+9];hl=[47,torsoY+10];ar=[46,torsoY+6];hr=[52,torsoY+8]}
  if(phone||talk){ar=[ex+1,torsoY+8];hr=[hx+10,hy+8+(talk?2:0)]}
  if(coffee){ar=[ex+1,torsoY+10];hr=[hx+10,torsoY+5]}
  if(seated||brake){al=[33,torsoY+9];hl=[44,torsoY+4];ar=[43,torsoY+7];hr=[49,torsoY+3]}
  limb(a,al,hl,4,p.coatD,p.coatL);limb(b,ar,hr,5,p.coat,p.coatL);
  for(const [x,y] of [hl,hr]){r(x-2,y-2,4,4,ink);r(x-1,y-2,3,3,p.light)}
  if(phone){r(hr[0]-1,hr[1]-5,4,7,'#303a45');r(hr[0],hr[1]-4,2,4,'#93b7c1')}
  if(coffee){r(hr[0]-2,hr[1]-6,6,8,'#e2d7bd');r(hr[0]-3,hr[1]-7,8,2,'#4d565b');r(hr[0]-2,hr[1]-3,6,2,'#b18c64')}
  if(p.type==='suit'){r(hl[0]-5,hl[1]+3,12,9,'#443a35');r(hl[0]-2,hl[1]+1,6,2,'#817466');r(hl[0]-4,hl[1]+5,10,2,'#6b5748')}
  return cv;
 }
 function make(id,person,poses){let frames=[],seq={};for(const [name,count] of Object.entries(poses)){seq[name]=[];for(let i=0;i<count;i++){seq[name].push(frames.length);frames.push(render(person,name,i))}}art[id]=frames;sequences[id]=seq;fps[id]=Object.fromEntries(Object.keys(seq).map(k=>[k,k==='walk'?10:k==='talk'?5:8]));}
 make('cbdOldMan',palette.old,{idle:1,walk:6,alert:1,reach:1,stumble:1});
 make('cbdMother',palette.mother,{idle:1,push:1,walk:6,alert:1,reach:1});
 make('cbdDriver',palette.driver,{idle:1,seated:1,drive:1,brake:1,talk:1});
 make('cbdJimin',palette.jimin,{idle:1,walk:6,talk:1,phone:1,surprise:1});
 make('cbdSuit',palette.suit,{idle:1,walk:6,phone:1});
 make('cbdOfficeWoman',palette.officeWoman,{idle:1,walk:6,phone:1,coffee:1});
 make('cbdCoffee',palette.coffee,{idle:1,walk:6,coffee:1});
 make('cbdCommuter',palette.commuter,{idle:1,walk:6,phone:1});
 make('cbdElderlyWoman',palette.elderlyWoman,{idle:1,walk:6,seated:1});
 // Stroller and baby are independent, with a hood, upholstery, harness, wheels and visible face.
 art.cbdBaby=[];sequences.cbdBaby={idle:[0],blink:[0,1,0],look:[2]};fps.cbdBaby={idle:1,blink:4,look:4};
 for(let i=0;i<3;i++){const cv=cell(),g=cv.getContext('2d');const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const poly=(a,c)=>{g.fillStyle=c;g.beginPath();a.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  poly([[10,52],[19,35],[42,35],[51,52],[47,55],[14,55]],'#49545e');poly([[14,52],[24,38],[40,38],[48,52]],'#a7afb0');
  poly([[12,33],[10,23],[15,14],[27,10],[36,13],[40,25],[37,34]],'#3f4b59');poly([[14,30],[13,23],[18,16],[27,13],[34,16],[37,26],[34,31]],'#9e7b86');r(17,17,12,2,'#c6a0ab');r(13,25,3,7,'#725d72');
  poly([[10,30],[49,30],[44,46],[16,46]],'#394a58');poly([[13,33],[46,33],[42,43],[18,43]],'#7a909b');r(17,39,27,3,'#9eb1b5');
  poly([[30,22],[35,18],[43,19],[47,24],[46,31],[41,35],[34,33],[30,29]],'#574742');r(33,22,11,9,'#e6bc9d');r(33,21,10,3,'#796057');r(36,25,2,i===1?1:2,'#34313b');r(42,25,1,i===1?1:2,'#34313b');r(39,29,2,1,'#af725f');r(32,31,13,5,'#e6d9ba');r(36,32,3,6,'#536779');r(42,32,2,6,'#536779');
  poly([[45,39],[50,33],[55,20],[57,20],[54,34],[49,42]],'#485b64');r(51,18,9,3,'#34434d');
  for(const x of [17,46]){r(x-5,50,10,10,'#34414c');r(x-3,52,6,6,'#9aa8a9');r(x-1,54,2,2,'#465663')}art.cbdBaby.push(cv);
 }
 return {art,sequences,fps};
 }
};