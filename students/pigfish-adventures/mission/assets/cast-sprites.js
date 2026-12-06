import {drawGuardFrame} from './royal-guard.js?v=1';
import {drawCrabFrame} from './crab-pose.js?v=cast11';
import {drawSharkFrame} from './shark-pose-v9.js?v=sock3';
import {drawKingFrame} from './turtle-king.js?v=cast16';
import {drawOctopusFrame} from './octopus-king-review.js?v=cast14';
// Pigfish Adventures supporting cast — hand-authored flat character geometry.
// Transparent raster frames are baked on demand and shared by the mission and viewer.
const TAU=Math.PI*2, ink='#2b2529';
export const FPS=24,SIZE=512;
export const castNames={pirate:'Shark pirate',messenger:'Messenger crab',octopus:'Octopus',king:'Turtle king',guard:'Royal guard'};
export const animations={idle:48,talk:24,blink:12,swim:24,walk:24,sleep:48,wake:24,surprised:20,angry:24,sad:24,cheer:24,wave:36,point:36,think:48,arrest:24,escort:32,salute:24,putSock:60,removeSocks:60,putSocks:60,angryTalk:24};
export const castModes={pirate:['idle','talk','blink','swim','surprised','angry','sad','cheer','putSock','removeSocks','putSocks'],messenger:['idle','talk','blink','walk','surprised','angry','angryTalk','sad','cheer'],octopus:['idle','talk','blink','swim','sleep','wake','surprised','angry','sad','cheer','wave','point','think'],king:['idle','walk','talk','blink','swim','surprised','angry','sad','cheer'],guard:['idle','walk','arrest','escort','salute','talk','blink','angry']};
const cache=new Map();
function draw(g,id,mode,i,n,variant,size=SIZE){
 if(id==='pirate')drawSharkFrame(g,size,mode,i,n,variant==='friend'||variant==='bareFriend'||mode==='putSock',variant==='bare'||variant==='bareFriend');
 else if(id==='messenger')drawCrabFrame(g,size,mode,i,n);
 else if(id==='octopus')drawOctopusFrame(g,size,mode,i,n);
 else if(id==='king')drawKingFrame(g,size,mode,i,n);
 else if(id==='guard')drawGuardFrame(g,size,mode,i,n);
}
export function getCastSheet(id,mode='idle',variant=''){if(!castNames[id])throw Error('Unknown character '+id);if(!animations[mode])mode='idle';const key=[id,mode,variant].join(':');if(cache.has(key)){const s=cache.get(key);cache.delete(key);cache.set(key,s);return s;}const n=id==='king'&&mode==='walk'?48:animations[mode],size=SIZE,cols=6,sheet=document.createElement('canvas');sheet.width=size*Math.min(n,cols);sheet.height=size*Math.ceil(n/cols);const g=sheet.getContext('2d'),frames=[];for(let i=0;i<n;i++){const x=i%cols*size,y=Math.floor(i/cols)*size;g.save();g.beginPath();g.rect(x,y,size,size);g.clip();g.translate(x,y);draw(g,id,mode,i,n,variant,size);g.restore();frames.push([x,y,size,size]);}const value={sheet,frames,fps:FPS};cache.set(key,value);while(cache.size>1&&[...cache.values()].reduce((sum,a)=>sum+a.sheet.width*a.sheet.height*4,0)>64*1024*1024){const k=cache.keys().next().value;cache.delete(k);}while(cache.size>3)cache.delete(cache.keys().next().value);return value;}
export function paintFrame(canvas,atlas,index){const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(atlas.sheet,...atlas.frames[index%atlas.frames.length],0,0,canvas.width,canvas.height);}
