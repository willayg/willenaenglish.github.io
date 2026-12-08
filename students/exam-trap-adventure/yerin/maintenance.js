// 16-bit style / original 48x48 game cells. One stable stance, small pose changes.
window.EXAM_MAINTENANCE={
 fps:{idle:3,talk:5,laugh:4,wave:4,surprised:3,sweep:4,sweepTalk:8},
 animations:{idle:[0,0,0,0,1,0,0,0],talk:[2,3,2,3,4,3,2,0],laugh:[5,6,5,6,5,0],wave:[0,7,8,9,8,7,0],surprised:[10,10,0],sweep:[11,12,13,12,11,14,15,14],sweepTalk:[11,16,17,17,23,23,17,12,11,21,19,24,25,20,19,14]},
 build(){
 const frames=[];
 const C={o:'#302b3b',hair:'#3f343b',hairL:'#695151',skin:'#c88e72',skinL:'#eab398',skinH:'#f5c7a5',skinD:'#a46759',navy:'#41425d',navyL:'#66647f',navyD:'#35354b',gold:'#d3a04f',goldL:'#edc075',shirt:'#96929a',shirtD:'#6f707f',trouser:'#51474d',trouserL:'#746367',shoe:'#35303b'};
 function frame(i,mouth='normal'){
 const cv=document.createElement('canvas');cv.width=cv.height=48;const a=cv.getContext('2d');
 const r=(x,y,w,h,k)=>{a.fillStyle=k;a.fillRect(x,y,w,h)};
 function p(pts,k){for(let y=Math.floor(Math.min(...pts.map(q=>q[1])));y<Math.ceil(Math.max(...pts.map(q=>q[1])));y++){let xs=[];for(let j=0;j<pts.length;j++){const A=pts[j],B=pts[(j+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const l=Math.ceil(xs[j]-.5),h=Math.ceil(xs[j+1]-.5)-l;if(h>0)r(l,y,h,1,k)}}}
 function arm(A,B,D){const line=(u,v,w,k)=>{const n=Math.max(Math.abs(v[0]-u[0]),Math.abs(v[1]-u[1]),1);for(let j=0;j<=n;j++)r(Math.round(u[0]+(v[0]-u[0])*j/n)-Math.floor(w/2),Math.round(u[1]+(v[1]-u[1])*j/n)-Math.floor(w/2),w,w,k)};line(A,B,6,C.o);line(A,B,4,C.shirtD);line(A,[A[0]+1,A[1]+2],4,C.shirt);line(B,D,5,C.o);line(B,D,3,C.skin);r(D[0]-1,D[1]-1,3,3,C.skinL);r(D[0],D[1]-1,2,1,C.skinH)}
 // Grounded feet and slightly rounded torso, with working trousers and cuff details.
 p([[15,28],[31,28],[32,34],[30,43],[25,44],[22,39],[20,44],[13,44],[13,36]],C.o);
 p([[16,30],[23,31],[22,36],[18,42],[14,42],[14,35]],C.trouser);
 p([[24,30],[30,30],[30,35],[28,42],[24,43],[23,37]],C.trouserL);
 r(16,35,4,1,C.trouserL);r(25,36,4,3,C.trouser);r(15,41,4,1,C.trouserL);
 p([[13,42],[19,42],[21,44],[20,46],[10,46],[10,44]],C.o);r(11,44,9,1,C.trouserL);
 p([[24,42],[29,42],[33,44],[33,46],[23,46],[22,44]],C.o);r(24,44,8,1,C.trouserL);
 arm([16,19],[12,24],[14,29]);
 p([[17,15],[27,15],[31,17],[34,23],[33,29],[31,33],[15,33],[12,28],[13,21]],C.o);
 p([[17,16],[27,16],[30,18],[32,23],[32,29],[30,32],[16,32],[14,27],[15,21]],C.navy);
 p([[16,17],[19,16],[19,20],[15,22],[14,21]],C.gold);
 p([[27,16],[30,17],[32,20],[29,21],[27,19]],C.goldL);
 r(17,22,1,9,C.navyL);r(22,18,1,13,C.navyD);r(23,19,1,10,'#a29a9e');r(25,24,5,5,C.navyD);r(25,24,5,1,C.navyL);r(17,26,4,4,C.navyD);r(17,26,4,1,C.navyL);r(26,20,4,5,'#b8b2ac');r(27,21,2,1,C.gold);r(27,23,2,1,C.navy);
 // Warm, stocky face, smile, short stubble and dark blue cap.
 r(20,13,8,5,C.o);r(22,14,5,3,C.skinD);
 p([[16,5],[25,4],[30,6],[31,10],[34,12],[32,15],[29,17],[22,17],[17,14],[15,10]],C.o);
 p([[18,6],[26,5],[30,8],[30,11],[32,12],[31,14],[28,16],[22,16],[18,13],[17,10]],C.skin);
 p([[22,6],[28,7],[29,10],[27,12],[30,13],[28,15],[23,15],[21,12]],C.skinL);
 r(17,8,3,4,C.hair);r(18,9,1,2,C.hairL);r(18,13,2,1,C.skinD);r(21,15,5,1,C.skinD);
 const blink=i===1, laugh=i===5||i===6,open=mouth==='open'||(mouth==='normal'&&(i===3||i===4||laugh||i===10));
 r(25,9,4,1,C.hair);if(!blink&&!laugh){r(27,10,1,2,C.o);r(28,10,1,1,C.skinH)}else r(26,10,3,1,C.hair);
 r(29,12,2,1,C.skinH);
 if(open){r(27,13,4,i===10?3:2,C.hair);if(i!==10)r(28,13,2,1,C.skinH)}else if(mouth==='half'){r(28,13,2,2,C.hair);r(28,13,1,1,C.skinH)}else{r(27,14,3,1,C.hair);r(30,13,1,1,C.hair)}
 p([[15,5],[18,3],[25,2],[30,4],[32,7],[16,8],[14,7]],C.o);
 p([[16,5],[20,3],[25,3],[29,5],[30,6],[16,7]],C.navy);
 r(18,5,4,1,C.navyL);r(23,4,3,2,C.gold);r(24,3,1,1,C.goldL);r(16,7,18,1,C.o);r(28,6,7,1,C.navyL);
 const poses={0:[[31,24],[29,29]],1:[[31,24],[29,29]],2:[[32,24],[34,23]],3:[[32,23],[35,22]],4:[[32,23],[36,22]],5:[[31,24],[29,28]],6:[[31,23],[29,27]],7:[[32,22],[35,17]],8:[[32,21],[35,13]],9:[[32,21],[37,14]],10:[[32,23],[33,20]],11:[[31,24],[34,28]],12:[[32,24],[35,28]],13:[[33,24],[36,28]],14:[[30,24],[33,28]],15:[[29,24],[32,28]]};
 if(i>=11){const D=poses[i][1],x=35+(i===13?4:i===15?-4:i===12?2:i===14?-2:0);p([[D[0],D[1]],[D[0]+1,D[1]],[x+1,43],[x,43]],'#8e7b64');p([[x-3,42],[x+4,42],[x+5,45],[x-4,45]],'#9a8e80');r(x-3,43,7,1,'#c2ad94')}
 arm([29,19],...poses[i]);
 return cv
 }
 for(let i=0;i<16;i++)frames.push(frame(i));
 // Two facial variants of each existing sweep pose; feet, hands and broom remain identical.
 for(let i=11;i<=15;i++)frames.push(frame(i,'open'));
 for(let i=11;i<=15;i++)frames.push(frame(i,'half'));
 return frames
 }};
