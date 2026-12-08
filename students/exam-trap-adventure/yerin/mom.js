// Yerin's mum, drawn at the original 48x48 resolution, from the approved concept.
// Small adult head, finer facial clusters, narrow shoulders and long legs.
window.EXAM_YERIN_MOM={
 fps:{seatedIdle:3,worry:3,talk:5,point:4,encourage:4,stand:4},
 animations:{seatedIdle:[0,0,0,1,0,0,0],worry:[2,2,3,3,4,3,2,2],talk:[5,6,5,7,6,5,0],point:[0,5,8,9,9,10,8,0],encourage:[0,11,12,12,11,0],stand:[13,14,15]},
 build(){
 const colors='332734 49313a 65454b 8a5c54 ac7764 d99b7c efba94 f8d0aa 9b586a bd697a d78a93 6b5769 464056 5b5169 d2b5ad eee0cc b39583'.split(' ').map(c=>'#'+c);
 const sym='0123456789ABCDEFG',C={ink:colors[0],skin:colors[5],skinL:colors[6],skinH:colors[7],knit:colors[14],knitL:colors[15],knitD:colors[16],apron:colors[9],apronD:colors[8],apronL:colors[10],pants:colors[12],pantsL:colors[13]};
 // Pixel clusters adapted from the approved illustrated design, not a scaled guard head.
 const head=['...031.........','..12120012.....','.12122111123...','.110111110023..','.110013226513..','.0001011166710.','.0000221360710.','.1001022277620.','.00021464667G..','.000343655761..','..00023655651..','.....10455G1...'];
 const standing=['.......1530......','.....3245521.....','....6743565354...','...47758666G86...','...E76534GG4344..','..37F6G8999994G..','..G77548999AA8E..','.26574388889926G.','.E755318888881473','.G567318938882662','.277532999999247.','..53548999999323.','...0475989999940.','....16699999994..','...1265899999933.','...1138999A99922.','....029999999A2..','....03A999999A3..','....03AAAA99AA3..','....01388838832..','.....000000000...','....0CCCC0CCC0...','....0CCC00CCC0...','....0CCC00CCC0...','....0CCC00CCC0...','....0CCC00CCC0...','.....11000120....','.....4GG004GEG...','....1AFFE14EFFG..','....CGEEE2BGEE8..'];
 const frames=[];
 function frame(i){
 const cv=document.createElement('canvas');cv.width=cv.height=48;const a=cv.getContext('2d');
 const r=(x,y,w,h,k)=>{if(w>0&&h>0){a.fillStyle=k;a.fillRect(x,y,w,h)}};
 function pixels(grid,x,y){for(let yy=0;yy<grid.length;yy++)for(let xx=0;xx<grid[yy].length;xx++){const v=sym.indexOf(grid[yy][xx]);if(v>=0)r(x+xx,y+yy,1,1,colors[v])}}
 function p(pts,k){for(let y=Math.floor(Math.min(...pts.map(q=>q[1])));y<Math.ceil(Math.max(...pts.map(q=>q[1])));y++){const xs=[];for(let j=0;j<pts.length;j++){const A=pts[j],B=pts[(j+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){const l=Math.ceil(xs[j]-.5);r(l,y,Math.ceil(xs[j+1]-.5)-l,1,k)}}}
 function line(A,B,w,k){const n=Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),1);for(let j=0;j<=n;j++)r(Math.round(A[0]+(B[0]-A[0])*j/n)-Math.floor(w/2),Math.round(A[1]+(B[1]-A[1])*j/n)-Math.floor(w/2),w,w,k)}
 function arm(A,B,D){line(A,B,4,C.ink);line(B,D,3,C.ink);line(A,B,3,C.knitD);line(A,B,2,C.knitL);line(B,D,2,C.knit);r(D[0]-1,D[1]-1,3,3,C.skin);r(D[0],D[1]-1,2,1,C.skinH)}
 if(i===15){pixels(standing,15,16);pixels(head,16,4);r(26,10,1,1,C.ink);return cv}
 const rise=i===14?3:i===13?1:0,lean=i>=2&&i<=4?1:0;
 // Long, folded legs on a sofa; ankles and slippers share the floor baseline.
 p([[17,31],[28,31],[34,34],[34,37],[30,44],[25,44],[26,37],[24,36],[22,44],[17,44],[18,37],[16,35]],C.ink);
 p([[18,32],[27,32],[30,34],[28,36],[22,36],[21,43],[18,43],[19,36],[17,34]],C.pants);
 p([[26,32],[32,34],[33,36],[29,43],[26,43],[27,37],[24,35]],C.pantsL);r(28,37,1,4,C.pants);r(18,42,3,1,C.pantsL);
 p([[17,42],[21,42],[24,44],[24,46],[15,46],[15,44]],C.ink);r(16,44,7,1,C.knit);r(16,45,8,1,C.knitL);
 p([[26,43],[30,43],[33,44],[34,46],[25,46],[24,45]],C.ink);r(26,44,6,1,C.knit);r(25,45,8,1,C.knitL);
 a.save();a.translate(lean,-rise);
 // A tailored cardigan over a slim rose apron, with her near arm drawn separately.
 r(23,19,4,3,C.skin);r(24,19,2,2,C.skinL);
 arm([19,24],[17,29],[22,32]);
 p([[20,21],[26,21],[29,23],[30,29],[29,33],[17,33],[17,29],[18,24]],C.ink);
 p([[20,22],[26,22],[28,24],[29,29],[28,32],[18,32],[18,28],[19,24]],C.knit);
 r(19,24,1,4,C.knitL);r(27,24,2,4,C.knitL);r(20,22,1,2,C.knitD);
 p([[21,22],[22,22],[22,25],[26,25],[26,22],[27,22],[27,28],[29,33],[27,35],[17,34],[18,29],[20,25]],C.apronD);
 p([[21,23],[22,23],[22,26],[26,26],[26,23],[27,23],[27,28],[28,33],[26,34],[18,33],[19,29],[21,26]],C.apron);
 r(21,27,6,1,C.apronL);r(22,30,4,2,C.apronD);r(22,30,3,1,C.apronL);r(19,33,5,1,C.apronL);
 pixels(head,16,8);
 // Single-pixel eyes and mouth: no oversized cartoon face.
 if(i===1||i===3||i===12){r(26,14,2,1,C.skinL);r(26,15,2,1,C.ink)}else{r(26,14,1,1,C.ink);r(27,14,1,1,C.skinH)}
 if([6,7,9,12].includes(i)){r(27,17,2,1,C.ink);r(27,16,1,1,C.skinL)}
 else if(i>=2&&i<=4){r(27,17,2,1,colors[3])}
 else {r(27,17,1,1,colors[3]);r(28,16,1,1,colors[4])}
 r(23,17,1,1,'#c59a58');
 const pose={0:[[29,28],[25,32]],1:[[29,28],[25,32]],2:[[29,28],[26,23]],3:[[29,27],[27,20]],4:[[29,28],[26,21]],5:[[30,27],[33,26]],6:[[30,26],[34,25]],7:[[30,27],[33,27]],8:[[30,26],[34,24]],9:[[32,24],[39,23]],10:[[32,25],[38,24]],11:[[29,26],[32,23]],12:[[29,25],[32,22]],13:[[29,28],[26,32]],14:[[29,28],[28,31]]}[i];
 arm([27,24],...pose);
 if(i===9||i===10){r(pose[1][0]+1,pose[1][1]-1,3,1,C.skinH)}
 if(i>=2&&i<=4)arm([19,24],[20,29],[24,23]);
 a.restore();return cv
 }
 for(let i=0;i<16;i++)frames.push(frame(i));return frames
 }};
