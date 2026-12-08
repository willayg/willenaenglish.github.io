// Original 48x48 pixel-art maintenance ajusshi. Facing right in the atlas.
window.EXAM_MAINTENANCE={animations:{idle:[0,0,0,1],talk:[2,3,2,4,3,2],wave:[5,6,7,6,5],surprised:[8,9,8],laugh:[10,11,10,11,0]},build(){
 const frames=[];
 const C={edge:'#302c35',hair:'#51494a',silver:'#948481',skin:'#d7a38a',light:'#efc1a1',shade:'#b37e70',cap:'#344a54',capLight:'#657d7d',coat:'#526b69',coatLight:'#839b8b',coatDark:'#364e51',vest:'#ae986b',vestLight:'#d3be85',pants:'#3a4653',pantsLight:'#59636a',shoe:'#2e3039'};
 function frame(i){
 const c=document.createElement('canvas');c.width=c.height=48;const a=c.getContext('2d');
 function r(x,y,w,h,k){a.fillStyle=k;a.fillRect(x,y,w,h)}
 function p(pts,k){let lo=Math.floor(Math.min(...pts.map(p=>p[1]))),hi=Math.ceil(Math.max(...pts.map(p=>p[1])));for(let y=lo;y<hi;y++){let xs=[];for(let j=0;j<pts.length;j++){const A=pts[j],B=pts[(j+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2)r(Math.ceil(xs[j]-.5),y,Math.max(0,Math.ceil(xs[j+1]-.5)-Math.ceil(xs[j]-.5)),1,k)}}
 function arm(A,B,D){const line=(X,Y,w,col)=>{const steps=Math.max(Math.abs(Y[0]-X[0]),Math.abs(Y[1]-X[1]),1);for(let j=0;j<=steps;j++)r(Math.round(X[0]+(Y[0]-X[0])*j/steps)-Math.floor(w/2),Math.round(X[1]+(Y[1]-X[1])*j/steps)-Math.floor(w/2),w,w,col)};line(A,B,6,C.edge);line(B,D,5,C.edge);line(A,B,4,C.coat);line(B,D,3,C.coatLight);r(D[0]-1,D[1]-1,4,4,C.edge);r(D[0]-1,D[1]-1,3,3,C.skin);r(D[0],D[1]-1,2,1,C.light)}
 const bob=i===11?1:0;
 a.save();a.translate(0,bob);
 // trousers: broad adult stance and separated feet
 p([[15,29],[30,29],[31,36],[28,44],[21,44],[21,37],[19,43],[12,43],[13,35]],C.edge);
 p([[16,30],[22,32],[21,36],[17,42],[13,42],[14,35]],C.pants);
 p([[23,31],[29,30],[29,36],[27,42],[22,42],[23,35]],C.pantsLight);
 p([[12,42],[19,42],[20,44],[19,46],[10,46],[10,44]],C.edge);r(11,44,8,1,C.shoe);r(11,45,8,1,'#66616a');
 p([[22,42],[28,42],[32,44],[32,46],[21,46],[21,44]],C.edge);r(22,44,9,1,C.shoe);r(22,45,9,1,'#66616a');
 // far arm, short jacket, reflective working vest
 arm([15,19],[11,25],[12,31]);
 p([[16,15],[27,15],[32,19],[33,27],[31,33],[14,33],[12,29],[13,21]],C.edge);
 p([[17,16],[26,16],[30,19],[31,27],[29,32],[15,32],[14,28],[15,21]],C.coat);
 p([[19,16],[25,17],[29,20],[30,30],[24,31],[23,20]],C.vest);
 p([[18,18],[20,17],[20,31],[16,31],[15,28],[16,21]],C.coatLight);
 r(17,24,13,2,C.vestLight);r(17,26,13,1,'#aeac96');r(22,18,1,13,C.coatDark);r(26,28,4,2,C.coatDark);r(16,28,3,2,C.coatDark);
 // neck and face, broad nose, cheek, salt-and-pepper hair and glasses
 r(21,13,7,5,C.edge);r(22,14,5,3,C.shade);
 p([[17,5],[26,4],[31,7],[31,11],[34,13],[31,15],[29,17],[22,17],[18,14],[16,10]],C.edge);
 p([[19,6],[27,5],[30,8],[30,11],[32,13],[30,14],[28,16],[23,16],[19,13],[18,10]],C.skin);
 p([[22,6],[28,7],[29,10],[27,12],[29,14],[26,15],[23,13],[22,10]],C.light);
 r(18,8,3,4,C.hair);r(18,9,1,3,C.silver);r(19,13,2,1,C.shade);r(21,15,4,1,C.shade);
 r(25,9,6,1,C.edge);r(29,10,2,2,C.edge);r(25,10,1,2,C.hair);r(26,11,3,1,C.shade);r(27,10,1,1,'#ede3cc');
 const open=[3,4,8,9,10,11].includes(i);if(open){r(28,14,3,2,C.edge);r(29,14,2,1,'#efd6bb')}else{r(28,14,3,1,C.hair);r(29,13,2,1,C.shade)}
 // cap and short visor
 p([[16,4],[20,2],[27,2],[31,5],[32,7],[17,7],[15,6]],C.edge);
 p([[17,4],[21,3],[27,3],[30,5],[30,6],[17,6]],C.cap);
 r(19,4,7,1,C.capLight);r(23,4,3,2,C.vestLight);r(17,7,17,1,C.edge);r(28,6,7,1,C.capLight);
 // near arm: resting, small conversational gesticulation, wave, and comic surprise
 const gestures={0:[[30,25],[30,31]],1:[[30,25],[31,31]],2:[[32,24],[35,23]],3:[[33,23],[38,20]],4:[[32,25],[36,27]],5:[[33,23],[35,16]],6:[[33,20],[36,11]],7:[[33,20],[40,13]],8:[[34,21],[38,17]],9:[[32,19],[35,12]],10:[[32,25],[35,26]],11:[[31,24],[34,25]]};
 const [B,D]=gestures[i];arm([28,19],B,D);
 if(i===0||i===1){r(34,28,1,13,'#8c7762');r(33,40,3,3,'#b1a79a');r(32,42,5,2,'#8a817d')}
 a.restore();return c
 }
 for(let i=0;i<12;i++)frames.push(frame(i));return frames
}};
