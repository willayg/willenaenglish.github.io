// River motion lives in world-space. The player can miss a moving plank;
// the next wave repeats the unanswered word without taking learning credit.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const rapidsDepth=y=>.78+.46*clamp((y-345)/275,0,1);
export function makeRapidWave(values,base,foxX,t,wave=0){
 const start=Math.max(base,foxX);
 return values.map((value,i)=>({
  value,i,x:start-188-i*70,y:[350,478,608][i]+Math.sin(wave*1.8+i)*9,start:t,
  speed:[145,162,181][i]+(wave%3)*6,phase:i*1.91+wave*.39
 }));
}
export function rapidPose(c,t){
 const elapsed=Math.max(0,t-c.start)/1000,phase=c.phase??c.i*1.91;
 // A ridden plank continues forward until it meets a natural slack-water
 // eddy. Other planks keep passing; none waits for the player to tap.
 let x;if(c.ridden){const span=Math.max(0,c.limit-c.x);x=c.x+(span?span*(1-Math.exp(-elapsed*c.speed/span)):0)}
 else x=c.x+elapsed*c.speed;
 const y=c.y+Math.sin(t/470+phase)*6.8+Math.sin(t/920+phase)*3.2;
 return {x,y,rot:Math.sin(t/510+phase)*.045,scale:rapidsDepth(y)};
}
export function boardRapid(c,p,t,limit){
 return {value:c.value,i:c.i,x:p.x,y:c.y,start:t,speed:94,phase:c.phase,ridden:true,limit:Math.max(p.x+35,limit)};
}
export function releaseRapid(c,t){
 const p=rapidPose(c,t);return {value:c.value,i:c.i,x:p.x,y:c.y,start:t,speed:105,phase:c.phase};
}
export function canCatchRapid(p,foxX,cameraX,limit){
 const x=p.x-cameraX;
 return x>=55&&x<=940&&p.x>=foxX+35&&p.x<=limit-105;
}
export function missedRapidWave(choices,t,cameraX){
 return choices.length>0&&choices.every(c=>c.sunk||rapidPose(c,t).x>cameraX+1160);
}
