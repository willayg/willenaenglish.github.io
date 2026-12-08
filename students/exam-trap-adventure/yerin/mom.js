// Yerin's mum: original 48px game art, warm knit, rose apron, dark trousers, slippers.
window.EXAM_YERIN_MOM={
 fps:{seatedIdle:3,worry:3,talk:5,point:4,encourage:4,stand:4},
 animations:{seatedIdle:[0,0,0,1,0,0,0],worry:[2,2,3,3,4,3,2,2],talk:[5,6,5,7,6,5,0],point:[0,5,8,9,9,10,8,0],encourage:[0,11,12,12,11,0],stand:[13,14,15]},
 build(){
 const C={ink:'#342934',hair:'#49313a',hairM:'#68444a',hairL:'#93645c',skin:'#d49a7d',skinL:'#efbd98',skinH:'#ffd5ae',skinD:'#b87569',knit:'#d7b5a0',knitL:'#f3d9b8',knitD:'#a67e75',apron:'#ac566b',apronL:'#cf7b87',apronD:'#804456',pants:'#41405a',pantsL:'#636078',shoe:'#cbb4b7',shoeL:'#f4dfd4',gold:'#e8b56c'};
 const frames=[];
 function frame(i){
 const cv=document.createElement('canvas');cv.width=cv.height=48;const a=cv.getContext('2d');
 const r=(x,y,w,h,k)=>{if(w>0&&h>0){a.fillStyle=k;a.fillRect(x,y,w,h)}};
 function p(pts,k){for(let y=Math.floor(Math.min(...pts.map(q=>q[1])));y<Math.ceil(Math.max(...pts.map(q=>q[1])));y++){const xs=[];for(let j=0;j<pts.length;j++){const A=pts[j],B=pts[(j+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const l=Math.ceil(xs[j]-.5);r(l,y,Math.ceil(xs[j+1]-.5)-l,1,k)}}}
 function limb(A,B,w,k){const n=Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),1);for(let j=0;j<=n;j++)r(Math.round(A[0]+(B[0]-A[0])*j/n)-Math.floor(w/2),Math.round(A[1]+(B[1]-A[1])*j/n)-Math.floor(w/2),w,w,k)}
 function arm(A,B,D){limb(A,B,6,C.ink);limb(B,D,5,C.ink);limb(A,B,4,C.knit);limb(A,[A[0]+1,A[1]+2],3,C.knitL);limb(B,D,3,C.knitL);r(D[0]-1,D[1]-1,4,3,C.ink);r(D[0]-1,D[1]-1,3,2,C.skinL);r(D[0],D[1]-1,2,1,C.skinH)}
 const rise=i>=13?i-13:0,dy=rise===2?-5:rise===1?-2:0,lean=i>=2&&i<=4?1:0;
 // Seated silhouette: bent knees, two slippered feet on floor. Standing poses extend legs.
 if(i>=15){
 p([[17,28],[29,28],[30,35],[28,43],[22,43],[21,36],[19,43],[13,43],[14,35]],C.ink);
 p([[17,29],[23,30],[21,36],[18,42],[14,42],[15,34]],C.pants);p([[24,30],[29,30],[29,35],[27,42],[23,42],[23,35]],C.pantsL);
 }else{
 p([[15,27],[28,27],[35,31],[35,36],[31,43],[25,43],[25,36],[23,34],[22,42],[16,42],[17,35],[13,32]],C.ink);
 p([[16,28],[26,28],[30,31],[29,34],[22,34],[21,41],[17,41],[18,34],[14,31]],C.pants);
 p([[25,29],[33,31],[34,35],[30,42],[26,42],[27,35],[22,33]],C.pantsL);r(27,34,5,1,C.pants);r(26,40,4,1,C.pants);
 }
 p([[16,41],[22,41],[25,44],[25,46],[14,46],[13,44]],C.ink);r(15,43,8,2,C.shoe);r(17,43,5,1,C.shoeL);r(14,45,10,1,C.shoeL);
 p([[26,42],[31,42],[35,44],[35,46],[25,46],[24,44]],C.ink);r(26,44,8,1,C.shoe);r(25,45,9,1,C.shoeL);
 a.save();a.translate(lean,dy);
 // Cream sweater, rose apron with pocket and tied side sash.
 arm([17,20],[14,26],[19,30]);
 p([[18,16],[27,16],[31,19],[32,26],[30,30],[15,30],[13,27],[14,21]],C.ink);
 p([[18,17],[26,17],[29,19],[30,26],[29,29],[16,29],[15,26],[16,21]],C.knit);
 r(16,20,2,6,C.knitL);r(18,19,1,7,C.knitD);r(28,20,2,7,C.knitL);
 p([[20,17],[21,17],[22,21],[27,21],[27,18],[29,19],[29,24],[31,30],[29,33],[15,32],[15,27],[18,22]],C.apronD);
 p([[20,18],[21,18],[22,22],[27,22],[27,20],[28,20],[28,24],[30,30],[28,32],[16,31],[16,27],[19,23]],C.apron);
 r(19,24,8,1,C.apronL);r(21,27,6,4,C.apronD);r(22,27,5,3,C.apronL);r(17,30,4,1,C.apronL);
 // Hair bun and swept fringe, warm skin and small gold earring.
 p([[13,5],[15,2],[20,1],[24,3],[25,6],[23,10],[15,10],[12,8]],C.ink);
 p([[14,5],[16,3],[20,2],[23,4],[23,7],[20,9],[15,8]],C.hair);
 r(16,3,4,1,C.hairL);r(14,5,2,2,C.hairM);r(20,3,1,4,C.hairM);
 p([[16,7],[21,4],[28,4],[32,7],[34,11],[32,16],[28,19],[21,18],[16,15],[14,11]],C.ink);
 p([[17,8],[22,5],[28,5],[31,7],[33,11],[30,15],[27,18],[21,17],[17,14]],C.hair);
 p([[23,7],[28,7],[31,10],[31,13],[33,14],[30,16],[28,18],[23,17],[21,14],[21,11]],C.skin);
 p([[25,8],[28,8],[30,11],[30,13],[31,14],[29,16],[26,17],[24,15],[23,11]],C.skinL);
 p([[16,8],[20,5],[27,5],[29,7],[26,9],[23,10],[21,14],[18,15],[16,12]],C.hairM);
 p([[18,8],[21,6],[26,6],[25,7],[21,9],[19,12],[17,12]],C.hairL);
 r(20,14,2,3,C.skinD);r(21,14,1,2,C.skinL);r(21,16,2,1,C.gold);r(22,17,1,1,C.gold);
 r(27,10,3,1,C.hair);if(i===1||i===3||i===12){r(27,12,3,1,C.ink)}else{r(28,11,1,2,C.ink);r(29,11,1,1,C.skinH)}
 r(30,14,2,1,C.skinH);r(25,14,2,1,'#d8897b');
 if([6,7,9,12].includes(i)){r(28,15,3,2,C.ink);r(29,15,1,1,C.skinH)}
 else if(i>=2&&i<=4){r(28,15,3,1,C.skinD);r(29,14,1,1,C.skinD)}
 else {r(28,15,3,1,C.skinD);r(30,14,1,1,C.skinD)}
 // Separate seated poses: hands wringing/cheek, open palm, point, encouragement.
 const pose={0:[[30,25],[25,30]],1:[[30,25],[25,30]],2:[[30,25],[27,19]],3:[[31,24],[28,17]],4:[[30,25],[28,18]],5:[[32,24],[35,23]],6:[[32,23],[36,22]],7:[[32,24],[35,24]],8:[[32,23],[36,21]],9:[[34,21],[41,20]],10:[[34,22],[40,21]],11:[[31,23],[34,20]],12:[[31,22],[34,19]],13:[[30,25],[27,29]],14:[[31,25],[30,29]],15:[[30,24],[30,31]]}[i];
 arm([28,20],...pose);
 if(i===9||i===10){r(pose[1][0]+2,pose[1][1]-1,3,1,C.skinH)}
 if(i>=2&&i<=4){arm([17,20],[19,26],[23,19]);}
 a.restore();return cv
 }
 for(let i=0;i<16;i++)frames.push(frame(i));return frames
 }};
