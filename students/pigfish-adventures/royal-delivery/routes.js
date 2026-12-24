// Use the same collision test as the swimmer. A coarse flood fill followed by
// line-of-sight pruning keeps guided swims inside the actual winding tunnels.
export function navigatorFor(fits,W,H){
 const cell=18,w=Math.ceil(W/cell),h=Math.ceil(H/cell);
 const grid=new Uint8Array(w*h),seen=new Int32Array(w*h),queue=new Int32Array(w*h);
 const point=k=>({x:(k%w)*cell,y:Math.floor(k/w)*cell});
 const index=p=>Math.round(p.x/cell)+Math.round(p.y/cell)*w;
 function clear(a,b){
  const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
  for(let i=1;i<=n;i++)if(!fits(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
  return true;
 }
 function water(k){
  if(k<0||k>=grid.length)return false;
  const x=k%w*cell,y=Math.floor(k/w)*cell;
  if(!grid[k])grid[k]=fits(x,y)&&fits(x+9,y)&&fits(x-9,y)&&fits(x,y+9)&&fits(x,y-9)?1:2;
  return grid[k]===1;
 }
 function nearest(p){
  const k=index(p);
  for(let r=0;r<=5;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const next=k+i+j*w;
   if(water(next)&&clear(p,point(next)))return next;
  }
  return -1;
 }
 return function path(a,b){
  const end={x:b.x,y:b.y};
  if(clear(a,end))return [end];
  const start=nearest(a),finish=nearest(end);
  if(start<0||finish<0)return [];
  seen.fill(-1);seen[start]=start;queue[0]=start;
  let count=1;
  for(let i=0;i<count&&seen[finish]===-1;i++){
   const k=queue[i];
   for(const m of [k+1,k-1,k+w,k-w]){
    if(seen[m]!==-1||!water(m))continue;
    queue[count++]=m;seen[m]=k;
   }
  }
  if(seen[finish]===-1)return [];
  const path=[end],out=[];let k=finish;
  while(k!==start){path.push(point(k));k=seen[k]}
  path.push(point(start));
  let cursor=a;
  for(let i=path.length-1;i>=0;){
   let j=i;
   while(j>0&&clear(cursor,path[j-1]))j--;
   cursor=path[j];out.push(cursor);i=j-1;
  }
  return out;
 };
}
