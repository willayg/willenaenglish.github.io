import {GARDEN_GROUPS,STOPS,ALL_STOPS} from './garden-data.js?v=sky1';
const specs=[
 [0,210,184,117,'#91b88b','#d5dcb0','#d5b2c0','grove'],
 [525,118,260,165,'#a8ba88','#e3deb4','#eac18a','meadow'],
 [955,-210,216,139,'#8dac9a','#c5d4b6','#b0b5d9','crystal'],
 [505,-430,205,132,'#a6bc92','#e0dfb1','#e2b5c6','blossom'],
 [40,-405,204,132,'#8cb9a2','#ccd9b7','#b3d0d5','wind'],
 [-412,-650,160,109,'#8eaf95','#d2d4ad','#c2b8d9','review'],
 [30,-900,183,116,'#a1bb8f','#e5deb2','#e0c293','wall']
];
export const ISLANDS=specs.map(([x,y,rx,ry,green,light,accent,kind],id)=>({id,x,y,rx,ry,green,light,accent,kind,name:id===6?'Achievements Garden':GARDEN_GROUPS[id].name,ko:id===6?'성취의 정원':GARDEN_GROUPS[id].ko,stops:[]}));
const coords={
 0:[[-.48,-.28],[.40,-.23]],
 1:[[-.66,.17],[-.56,-.49],[-.12,-.70],[.43,-.58],[.68,.05],[.24,.60]],
 2:[[-.59,-.17],[-.13,-.65],[.57,-.21],[.40,.55]],
 3:[[-.46,-.28],[.27,-.62],[.57,.33]],
 4:[[-.48,-.30],[.23,-.59],[.53,.40]],
 5:[[-.50,-.24],[.27,-.53],[.44,.35],[-.25,.45]],6:[[0,-.38]]
};
export const PORTAL_STOPS=ALL_STOPS.map(p=>{const r=ISLANDS[p.id==='wall'?6:p.region],pos=coords[r.id][r.stops.length];if(!pos)throw Error('Missing portal location: '+p.id);let x=r.x+r.rx*pos[0],y=r.y+r.ry*pos[1];const stop={...p,x,y,region:r.id,approach:{x:x,y:y+20}};r.stops.push(stop);return stop});
export const STOP_BY_ID=Object.fromEntries(PORTAL_STOPS.map(p=>[p.id,p]));
export const islandAt=(x,y,margin=0)=>ISLANDS.find(r=>((x-r.x)/(r.rx+margin))**2+((y-r.y)/(r.ry+margin))**2<=1)||null;
const edgePoint=(r,other,frac=0.94)=>{let dx=other.x-r.x,dy=other.y-r.y,n=Math.hypot(dx/r.rx,dy/r.ry);return{x:r.x+dx/n*frac,y:r.y+dy/n*frac}};
export const BRIDGES=ISLANDS.slice(0,-1).map((r,i)=>{const next=ISLANDS[i+1],a=edgePoint(r,next),b=edgePoint(next,r),dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),bend=Math.min(12,l*.14)*(i%2?1:-1);const m={x:(a.x+b.x)/2-dy/l*bend,y:(a.y+b.y)/2+dx/l*bend-8};return {id:i,from:i,to:i+1,a,b,m,width:30}});
export const bridgeAt=(x,y)=>BRIDGES.find(b=>bpoints(b).some(p=>Math.hypot(x-p.x,y-p.y)<23));
export function bpoints(b){let a=b.a,m=b.m,z=b.b,out=[];for(let i=0;i<=12;i++){let t=i/12,u=1-t;out.push({x:u*u*a.x+2*u*t*m.x+t*t*z.x,y:u*u*a.y+2*u*t*m.y+t*t*z.y})}return out}
const center=i=>({x:ISLANDS[i].x,y:ISLANDS[i].y});
export function routeBetween(start,from,end,to){if(!ISLANDS[from]||!ISLANDS[to])return [];let prefix=[];if(!islandAt(start.x,start.y)){let on=bridgeAt(start.x,start.y);if(on){const points=bpoints(on);let at=points.reduce((best,p,i)=>Math.hypot(p.x-start.x,p.y-start.y)<Math.hypot(points[best].x-start.x,points[best].y-start.y)?i:best,0);const forward=to>=on.to;from=forward?on.to:on.from;prefix=(forward?points.slice(at):points.slice(0,at+1).reverse()).concat([center(from)])}}if(from===to)return [...prefix,{...end}];const direction=to>from?1:-1,r=[...prefix,center(from)];for(let i=from;i!==to;i+=direction){let b=BRIDGES[direction>0?i:i-1],points=bpoints(b);if(direction<0)points.reverse();r.push(...points,center(i+direction))}r.push({...end});return r}
export function closestIsland(x,y){return ISLANDS.reduce((best,r)=>Math.hypot(x-r.x,y-r.y)<Math.hypot(x-best.x,y-best.y)?r:best,ISLANDS[0])}
export function nearestStop(region,x,y){return ISLANDS[region].stops.reduce((best,p)=>Math.hypot(x-p.x,y-p.y)<Math.hypot(x-best.x,y-best.y)?p:best,ISLANDS[region].stops[0])}
export const recommend=stats=>{let i=STOPS.findIndex(p=>!stats.worldIds.includes(p.id));return i<0?STOPS.length:i};
