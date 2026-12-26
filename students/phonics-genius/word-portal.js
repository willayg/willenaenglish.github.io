// A word lesson is independent of its environment. All default words have
// existing R2 speech clips and regular short-vowel graphemes.
export const DEFAULT_WORDS=['cat','bed','pig','dog','sun'];
export const WORD_BANK=['cat','bed','pig','dog','sun','map','hat','pen','sit','hot','cup','bat','red','fan','net','pot','run','bug'];
export const PORTAL_X=300;
export const PORTAL_Y=1000;
// The portal is drawn in front of the distant trees, behind the fox's approach.
const PORTAL_OUTLINE='M-75 0L-68 -11 -55 -14 -49 -127 -16 -172 0 -181 18 -172 49 -127 55 -14 68 -11 75 0Z';
export function clearPortalDepth(g){
 g.save();g.globalCompositeOperation='destination-out';g.translate(PORTAL_X,PORTAL_Y);
 g.fillStyle='#000';g.fill(new Path2D(PORTAL_OUTLINE));
 // Ground approach and base are one unobstructed foreground plane.
 g.fillRect(-82,-49,164,69);g.restore();
}
const zones=[
 [[0,425],[1,380],[12,300],[0,770],[1,540],[13,560],[0,940]],
 [[1,480],[2,760],[3,1170],[2,920],[0,930],[3,1380],[5,1080]],
 [[5,1110],[6,740],[8,1170],[6,875],[5,1340],[8,1350],[14,950]],
 [[3,1190],[4,1550],[10,1930],[4,1710],[3,1370],[10,2090],[16,2200]],
 [[1,365],[13,560],[7,390],[12,300],[1,540],[7,170],[6,840]]
];
export function readWords(query){
 const requested=(query||'').toLowerCase().split(/[ ,]+/).filter(Boolean);
 return requested.length&&requested.length<=8&&requested.every(w=>WORD_BANK.includes(w))?requested:DEFAULT_WORDS.slice();
}
export function wordOrbs(word,index,height,platforms){
 const spots=zones[index%zones.length],decoys=['m','r','s','n','t','b','g','h','l','p','a','e','i','o','u'].filter(c=>!word.includes(c));
 return [...word,...decoys.slice(index%5,index%5+4)].map((letter,i)=>{
  const [id,x]=spots[(i+index*2)%spots.length];
  return {letter,id,x,y:height(platforms[id],x)-44,slot:i};
 });
}
// The portal is a physical landmark, not a screen overlay. Route assistance
// traverses the shared jump graph, never teleports Bunny Fox.
export function routeToGround(from,links){
 if(from===0)return [];
 const q=[[from,[]]],seen=new Set([from]);
 while(q.length){const [id,route]=q.shift();for(const [a,b,ax,bx] of links){
   const edge=a===id?{to:b,from:ax,x:bx}:b===id?{to:a,from:bx,x:ax}:null;
   if(!edge||seen.has(edge.to))continue;
   const next=route.concat(edge);if(edge.to===0)return next;seen.add(edge.to);q.push([edge.to,next]);
 }}return [];
}
export function drawPortal(g,t,stage,ready,word){
 const x=PORTAL_X,y=PORTAL_Y,thaw=stage/13,glow=ready?1:.55;
 g.save();g.translate(x,y);
 const halo=g.createRadialGradient(0,-85,10,0,-85,122);
 halo.addColorStop(0,'rgba(144,222,255,'+(.33*glow)+')');halo.addColorStop(1,'#85d9fb00');g.fillStyle=halo;g.fillRect(-130,-220,260,225);
 const p=d=>new Path2D(d),fill=(d,c)=>{g.fillStyle=c;g.fill(p(d))};
 fill(PORTAL_OUTLINE,'#354966');
 fill('M-56 -10L-44 -124 -13 -162 0 -169 13 -162 44 -124 56 -10Z','#7798bb');
 fill('M-37 -13L-33 -117Q0 -164 33 -117L37 -13Z','#132d4e');
 const light=g.createLinearGradient(0,-146,0,-15);light.addColorStop(0,ready?'#dbf8ff':'#557faa');light.addColorStop(.45,ready?'#80f3de':'#345f89');light.addColorStop(1,'#153b58');
 fill('M-34 -13L-30 -116Q0 -155 30 -116L34 -13Z',light);
 for(const side of [-1,1]){
  fill(`M${side*49} -120L${side*63} -96 ${side*56} -44 ${side*44} -35Z`,'#597692');
  fill(`M${side*54} -125L${side*66} -106 ${side*59} -85 ${side*51} -100Z`,'#d5edf9');
  g.strokeStyle='#a8c8dc';g.lineWidth=2;g.beginPath();g.moveTo(side*52,-15);g.lineTo(side*47,-74);g.lineTo(side*54,-90);g.stroke();
 }
 g.strokeStyle=ready?'#c8fff0':'#a0d5ee';g.lineWidth=2;g.beginPath();g.ellipse(0,-83,26,51,0,0,Math.PI*2);g.stroke();
 for(let i=0;i<10;i++){const a=t/1100+i*2.399;g.fillStyle=ready?'#d0fff4':'#b3e3fa';g.globalAlpha=.23+.45*(1+Math.sin(a))*.5;g.beginPath();g.arc(Math.cos(a)*23,-84+Math.sin(a*1.4)*45,ready?2:1.2,0,Math.PI*2);g.fill()}
 g.globalAlpha=1;
 const snow=1-thaw;g.fillStyle='rgba(238,250,255,'+snow+')';g.beginPath();g.ellipse(0,-5,73,7,0,0,Math.PI*2);g.fill();
 if(ready){g.fillStyle='#e7fff1';g.font='600 24px Poppins,sans-serif';g.textAlign='center';g.fillText(word,-0,-68)}
 g.restore();
}
