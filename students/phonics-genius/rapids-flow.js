// Each wave enters the same six river lanes from upstream. The active
// choices occupy three distinct, randomly selected lanes; all free timber
// shares one current speed, so successive boards cannot catch each other.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const RAPID_LANES=[305,370,435,500,565,630];
export const RAPID_SPEED=205;
export const rapidsDepth=y=>.78+.46*clamp((y-345)/275,0,1);
export function makeRapidWave(values,base,foxX,t,wave=0,{cameraX=foxX-235,previousLanes=[],occupiedLane=-1,trailing=[],clearance=180,random=Math.random}={}){
 const lanes=RAPID_LANES.map((_,i)=>i).filter(i=>i!==occupiedLane);
 for(let i=lanes.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]]}
 // Prefer lanes that were not used by the last group; if necessary,
 // reuse a lane only behind the rearmost already-moving board.
 lanes.sort((a,b)=>Number(previousLanes.includes(a))-Number(previousLanes.includes(b)));
 return values.map((value,i)=>{
  const lane=lanes[i],near=trailing.filter(p=>p.lane===lane).reduce((x,p)=>Math.min(x,p.x-clearance),Infinity);
  const x=Math.min(cameraX-clearance*.65-i*42,near);
  return {value,i,lane,x,y:RAPID_LANES[lane],start:t,speed:RAPID_SPEED,phase:lane*.83+wave*.39}
 });
}
export function rapidPose(c,t){
 const elapsed=Math.max(0,t-c.start)/1000,phase=c.phase??c.i*1.91;
 let x;if(c.ridden){const span=Math.max(0,c.limit-c.x);x=c.x+(span?span*(1-Math.exp(-elapsed*c.speed/span)):0)}
 else x=c.x+elapsed*c.speed;
 // Subtle vertical buoyancy within the lane, not enough to collide.
 const y=c.y+Math.sin(t/470+phase)*2.7+Math.sin(t/920+phase)*1.1;
 return {x,y,rot:Math.sin(t/510+phase)*.028,scale:rapidsDepth(y)};
}
export function boardRapid(c,p,t,limit){
 const lane=c.lane??RAPID_LANES.reduce((best,y,i)=>Math.abs(y-c.y)<Math.abs(RAPID_LANES[best]-c.y)?i:best,0);
 return {value:c.value,i:c.i,lane,x:p.x,y:RAPID_LANES[lane],start:t,speed:94,phase:c.phase,ridden:true,limit:Math.max(p.x+35,limit)};
}
export function releaseRapid(c,t){
 const p=rapidPose(c,t);return {value:c.value,i:c.i,lane:c.lane,x:p.x,y:c.y,start:t,speed:RAPID_SPEED,phase:c.phase};
}
export function canCatchRapid(p,foxX,cameraX,limit){
 const x=p.x-cameraX;
 // Any visible part of the current board is a valid first tap. A board
 // approaching from behind is still safe: the jump tracks it as it moves.
 return x>=-130&&x<=1130&&p.x<=limit;
}
export function missedRapidWave(choices,t,cameraX,limit=Infinity){
 return choices.length>0&&choices.every(c=>c.sunk||rapidPose(c,t).x>Math.min(cameraX+1130,limit));
}
