// Individually designed 48-pixel arcade NPC sheets. Every role has its own
// silhouette, costume palette and pose sequence. Frames are baked once into 96px canvases.
window.EXAM_SUBWAY_NPCS=(()=>{
 const specs={
 attendant:{palette:['#302d3e','#304a68','#506f91','#8ca6b6','#d5ba79','#c98f77','#efbe9a','#a76861','#343743'],head:'cap',shape:'uniform',height:43,body:8,legs:12,actions:{idle:[0,1,0,2],point:[3,4,4,3],check:[5,6,5],walk:[7,8,9,10]}},
 businessman:{palette:['#302b37','#45404f','#666477','#9997a2','#c48c81','#bc8873','#e5b493','#936358','#393540'],head:'part',shape:'suit',height:44,body:7,legs:13,actions:{idle:[0,1,0],coffee:[2,3,4,3],sleep:[5,6,5],walk:[7,8,9,10]}},
 grandma:{palette:['#423345','#77566f','#a77b94','#cca4b1','#e9c9a0','#bf8d78','#e5b79a','#976d66','#555063'],head:'perm',shape:'coat',height:37,body:10,legs:9,actions:{idle:[0,1,0],scold:[2,3,4,3],walk:[5,6,7,8],hold:[9,10,9]}},
 cleaner:{palette:['#303d44','#4b6766','#72928a','#afc2a6','#ddbd71','#c18a6f','#e9b18d','#946559','#465463'],head:'beanie',shape:'work',height:42,body:10,legs:11,actions:{idle:[0,1,0],drive:[2,3,2,4],brake:[5,6,5],walk:[7,8,9,10]}},
 clerk:{palette:['#34313d','#4b7169','#78a28c','#acc2a4','#bb86b4','#d09d83','#f1c8a9','#a97364','#454957'],head:'bob',shape:'apron',height:40,body:7,legs:11,actions:{idle:[0,1,0],scan:[2,3,4,5],handOver:[6,7,8,7],walk:[9,10,11,12]}},
 commuter:{palette:['#342c3c','#82665c','#b58b73','#dcbda0','#b0b4c0','#bc886f','#e7b296','#9b6459','#494d62'],head:'crop',shape:'jacket',height:44,body:8,legs:13,actions:{idle:[0,1,0],phone:[2,3,2],run:[4,5,6,7,8,9],surprise:[10,11,10]}}
 };
 function paint(id,s,i){
  const c=document.createElement('canvas');c.width=c.height=48;const a=c.getContext('2d'),[ink,dark,mid,light,accent,skin,hi,shadow,pants]=s.palette;
  const r=(x,y,w,h,k)=>{if(w<=0||h<=0)return;a.fillStyle=k;a.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  function p(pts,k){for(let y=Math.floor(Math.min(...pts.map(v=>v[1])));y<Math.ceil(Math.max(...pts.map(v=>v[1])));y++){let xs=[];for(let j=0;j<pts.length;j++){let A=pts[j],B=pts[(j+1)%pts.length];if((A[1]<=y+.5&&B[1]>y+.5)||(B[1]<=y+.5&&A[1]>y+.5))xs.push(A[0]+(y+.5-A[1])*(B[0]-A[0])/(B[1]-A[1]))}xs.sort((a,b)=>a-b);for(let j=0;j+1<xs.length;j+=2){let x=Math.ceil(xs[j]-.5);r(x,y,Math.ceil(xs[j+1]-.5)-x,1,k)}}}
  function line(A,B,w,k){let n=Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),1);for(let j=0;j<=n;j++)r(A[0]+(B[0]-A[0])*j/n-w/2,A[1]+(B[1]-A[1])*j/n-w/2,w,w,k)}
  function limb(A,B,w,k){line(A,B,w+2,ink);line(A,B,w,k);line([A[0]-1,A[1]],[B[0]-1,B[1]],1,light)}
  const movement=id==='commuter'&&i>=4&&i<=9?'run':(id==='grandma'?i>=5&&i<=8:id==='clerk'?i>=9:i>=7&&i<=10)?'walk':'still';
  const f=movement==='run'?i-4:movement==='walk'?i-(id==='grandma'?5:id==='clerk'?9:7):0;
  const stride=movement==='run'?[0,7,10,0,-7,-10][f%6]:movement==='walk'?[-4,0,4,0][f%4]:0;
  const lean=movement==='run'?4:id==='grandma'?2:0,bob=movement==='run'?(f%3===1?2:0):i===1?1:0;
  const headY=46-s.height+bob,shoulder=headY+14,hip=46-s.legs,center=24,w=s.body;
  // Individually fitted lower silhouettes: slacks, tracksuit, long coat or apron.
  const far=[center-4,hip-1],near=[center+4,hip-1],fk=[center-5-stride*.55,hip+6],nk=[center+5+stride*.55,hip+6],ff=[center-6-stride,44],nf=[center+5+stride,44];
  if(movement==='run'){fk[1]-=Math.max(0,stride)*.4;nk[1]-=Math.max(0,-stride)*.4;ff[1]-=Math.max(0,stride)*.4;nf[1]-=Math.max(0,-stride)*.4}
  limb(far,fk,5,pants);limb(fk,ff,5,pants);p([[ff[0]-3,ff[1]-2],[ff[0]+2,ff[1]-2],[ff[0]+5,ff[1]+1],[ff[0]-4,ff[1]+1]],ink);r(ff[0]-2,ff[1],6,1,light);
  limb(near,nk,6,pants);limb(nk,nf,5,pants);p([[nf[0]-3,nf[1]-2],[nf[0]+2,nf[1]-2],[nf[0]+6,nf[1]+1],[nf[0]-4,nf[1]+1]],ink);r(nf[0]-2,nf[1],7,1,light);
  let x=center+lean,farShoulder=[x-w+2,shoulder+2],nearShoulder=[x+w-2,shoulder+2],el=[x+w+3,shoulder+8],hand=[x+w+2,hip-1];
  if(id==='attendant'&&(i===3||i===4)){el=[x+w+5,shoulder+3];hand=[x+w+11,shoulder-2]}
  if(id==='attendant'&&(i===5||i===6)){el=[x+w+2,shoulder+8];hand=[x+w+5,shoulder+5]}
  if(id==='businessman'&&i>=2&&i<=4){el=[x+w+4,shoulder+8];hand=[x+w+3,headY+11-(i===3?3:0)]}
  if(id==='grandma'&&i>=2&&i<=4){el=[x+w+2,shoulder+5];hand=[x+w+6,shoulder-3+(i%2)*3]}
  if(id==='grandma'&&i>=9){el=[x+w+1,shoulder+9];hand=[x+w+1,hip+2]}
  if(id==='cleaner'&&i>=2&&i<=6){el=[x+w+3,shoulder+5];hand=[x+w+8,shoulder+3+(i===5?4:0)]}
  if(id==='clerk'&&i>=2&&i<=8){el=[x+w+2,shoulder+6];hand=[x+w+5+(i>=6?4:0),shoulder+6-(i%3)*2]}
  if(id==='commuter'&&i>=2&&i<=3){el=[x+w+3,shoulder+6];hand=[x+w+6,shoulder-1]}
  if(movement!=='still'){el=[x+w+3+stride*.4,shoulder+6];hand=[x+w+5+stride*.7,shoulder+3]}
  if(id==='commuter'&&i>=10){el=[x+w+3,shoulder-1];hand=[x+w+5,shoulder-7]}
  limb(farShoulder,[farShoulder[0]-2-stride*.35,shoulder+8],5,dark);limb([farShoulder[0]-2-stride*.35,shoulder+8],[farShoulder[0]+1-stride*.55,hip-1],4,mid);
  p([[x-4,shoulder-3],[x+4,shoulder-3],[x+w,shoulder],[x+w+2,shoulder+8],[center+w,hip+1],[center-w,hip+1],[x-w-2,shoulder+7],[x-w,shoulder]],ink);
  p([[x-3,shoulder-2],[x+3,shoulder-2],[x+w-1,shoulder+1],[x+w+1,shoulder+8],[center+w-1,hip],[center-w+1,hip],[x-w-1,shoulder+7],[x-w+1,shoulder+1]],mid);
  r(x-w+2,shoulder+3,2,Math.max(2,hip-shoulder-4),dark);r(x+w-3,shoulder+3,2,5,light);r(center-w+2,hip-2,w*2-4,1,dark);
  if(s.shape==='suit'){p([[x-4,shoulder-1],[x+3,shoulder-1],[x+2,shoulder+12],[x-2,shoulder+11]],'#ded6c8');p([[x,shoulder+1],[x+2,shoulder+3],[x+1,shoulder+11],[x-1,shoulder+9]],accent);p([[x-6,shoulder],[x-1,shoulder+9],[x-5,shoulder+5]],dark);r(x+4,shoulder+5,4,1,light)}
  else if(s.shape==='uniform'){r(x-3,shoulder-1,6,3,accent);r(x+3,shoulder+5,4,3,accent);r(x-6,shoulder+5,4,2,dark);r(x-1,shoulder+3,1,hip-shoulder-3,ink);for(let k=0;k<3;k++)r(x,shoulder+4+k*3,1,1,accent)}
  else if(s.shape==='coat'){p([[center-w,hip-6],[center+w,hip-6],[center+w+2,hip+4],[center-w-1,hip+4]],dark);p([[center-w+1,hip-5],[center+w-1,hip-5],[center+w+1,hip+3],[center-w,hip+3]],mid);for(let k=0;k<5;k++)r(center-w+2+k*3,hip-3,1,3,accent);r(x-2,shoulder+1,4,7,accent)}
  else if(s.shape==='apron'){p([[x-4,shoulder],[x+4,shoulder],[x+4,shoulder+5],[center+w-1,hip+5],[center-w+1,hip+5],[x-4,shoulder+5]],dark);r(x-3,shoulder+5,7,2,accent);r(center-4,hip-2,8,4,light);r(x+4,shoulder+2,4,2,accent)}
  else{r(x-1,shoulder+1,2,hip-shoulder-2,dark);r(x+3,shoulder+6,5,4,light);r(x+4,shoulder+7,3,2,dark);if(s.shape==='work')r(x-w+2,shoulder+3,3,4,accent);else{p([[x-w-5,shoulder+1],[x-w+1,shoulder],[x-w+1,hip-1],[x-w-7,hip-2]],'#514555');r(x-w-6,shoulder+4,3,9,'#927b87')}}
  // Angular profile head, with separate hair silhouettes and face details.
  let hx=x+(id==='grandma'?2:0),hy=headY+(id==='businessman'&&i>=5&&i<=6?3:0);
  r(hx-2,hy+11,5,4,shadow);p([[hx-7,hy+3],[hx-4,hy],[hx+3,hy],[hx+7,hy+3],[hx+7,hy+6],[hx+9,hy+8],[hx+6,hy+10],[hx+4,hy+13],[hx-2,hy+13],[hx-6,hy+10]],ink);
  p([[hx-5,hy+4],[hx-3,hy+1],[hx+3,hy+1],[hx+6,hy+4],[hx+6,hy+7],[hx+8,hy+8],[hx+5,hy+9],[hx+4,hy+12],[hx-2,hy+12],[hx-5,hy+9]],skin);p([[hx+1,hy+3],[hx+5,hy+4],[hx+5,hy+7],[hx+7,hy+8],[hx+4,hy+9],[hx+3,hy+11],[hx,hy+10]],hi);
  r(hx+3,hy+6,2,1,ink);r(hx+3,hy+10,3,1,shadow);
  if(s.head==='cap'){p([[hx-9,hy+3],[hx-8,hy-2],[hx-4,hy-4],[hx+4,hy-4],[hx+8,hy-1],[hx+8,hy+3]],ink);p([[hx-7,hy+2],[hx-6,hy-1],[hx-3,hy-3],[hx+4,hy-3],[hx+7,hy],[hx+7,hy+2]],mid);r(hx-1,hy-2,3,2,accent);r(hx+4,hy+2,9,2,ink);r(hx+5,hy+2,6,1,light)}
  else if(s.head==='perm'){p([[hx-10,hy+7],[hx-10,hy+1],[hx-7,hy-3],[hx-3,hy-4],[hx+1,hy-2],[hx+5,hy-3],[hx+9,hy+1],[hx+7,hy+5],[hx+3,hy+3],[hx-2,hy+5],[hx-5,hy+12],[hx-9,hy+11]],'#6e606b');for(let j=0;j<6;j++){let X=hx-8+j*3,Y=hy-2+(j%2)*2;r(X,Y,3,3,j%2?'#c1b2af':'#9b8d99');r(X,Y,1,1,'#e2d0c1')}r(hx+2,hy+5,6,1,'#64545c');r(hx+1,hy+6,2,3,'#82717c');r(hx-3,hy+11,1,2,accent)}
  else if(s.head==='beanie'){p([[hx-8,hy+4],[hx-8,hy-1],[hx-4,hy-4],[hx+4,hy-3],[hx+7,hy],[hx+7,hy+4]],dark);r(hx-7,hy+1,14,3,mid);r(hx-3,hy-2,6,1,light);r(hx-6,hy+2,11,1,accent)}
  else if(s.head==='bob'){p([[hx-9,hy+11],[hx-9,hy+1],[hx-5,hy-3],[hx+3,hy-3],[hx+8,hy],[hx+7,hy+5],[hx+3,hy+3],[hx-1,hy+2],[hx-4,hy+5],[hx-4,hy+12]],'#44313c');r(hx-7,hy,3,7,'#775360');r(hx-4,hy-2,5,1,'#936977');r(hx-5,hy+10,2,1,accent)}
  else{p([[hx-7,hy+8],[hx-8,hy+1],[hx-4,hy-3],[hx+3,hy-3],[hx+7,hy-1],[hx+9,hy+3],[hx+4,hy+2],[hx,hy+3],[hx-3,hy+2],[hx-5,hy+9]],id==='businessman'?'#3d3540':'#513d46');r(hx-4,hy-1,7,1,id==='businessman'?'#776775':'#896371');r(hx+2,hy,3,1,'#8c7180');if(id==='businessman'){r(hx+1,hy+5,6,1,ink);r(hx+1,hy+6,1,2,ink)}}
  limb(nearShoulder,el,5,mid);limb(el,hand,4,mid);r(hand[0]-1,hand[1]-1,4,3,skin);r(hand[0],hand[1]-1,2,1,hi);
  if(id==='businessman'){r(hand[0]+2,hand[1]-6,5,7,'#d0af8c');r(hand[0]+1,hand[1]-7,7,2,'#efe0c7');r(hand[0]+3,hand[1]-4,3,1,'#987b69')}
  if(id==='grandma'&&i>=9){line([hand[0]+2,hand[1]],[hand[0]+5,44],1,ink);p([[hand[0]+2,36],[hand[0]+10,36],[hand[0]+12,44],[hand[0]+2,44]],'#89705f');r(hand[0]+4,37,5,1,accent)}
  if(id==='clerk'&&i>=6&&i<=8){r(hand[0]+2,hand[1]-5,5,7,'#e6d18a');r(hand[0]+3,hand[1]-6,3,2,'#f5e7bf')}
  if(id==='commuter'&&i>=2&&i<=3){r(hand[0]+2,hand[1]-5,3,6,'#28384a');r(hand[0]+3,hand[1]-4,1,4,'#91bdba')}
  const out=document.createElement('canvas');out.width=out.height=96;const o=out.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,0,0,96,96);return out
 }
 function build(){const art={},seq={},sheets={};for(const [id,s] of Object.entries(specs)){let count=Math.max(...Object.values(s.actions).flat())+1;art[id]=Array.from({length:count},(_,i)=>paint(id,s,i));seq[id]=s.actions;const cols=4,sheet=document.createElement('canvas');sheet.width=cols*96;sheet.height=Math.ceil(count/cols)*96;const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;art[id].forEach((f,i)=>g.drawImage(f,i%cols*96,Math.floor(i/cols)*96));sheets[id]=sheet}return {art,seq,sheets}}
 return {build}
})();
