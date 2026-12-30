// Continuous free exploration geometry. Choices, touch targets, scenery,
// walking and boat travel all use the same coordinates.
const SPAN=2750,COUNT=6;
export const CHAPTER_SPAN=SPAN;
export const chapterStart=ch=>ch*SPAN+160;
const heights=[[-114,-65,-150],[-75,-134,-80],[-88,-48,-118],[-146,-95,-63],[-84,-120,-143]];
const kinds=[['grove','reef','ruin'],['grove','grove','garden'],['reef','reef','grove'],['ruin','ruin','garden'],['grove','reef','garden']];
const ranges=[[0,775],[1005,1715],[1975,2590]];
export const ISLES=Object.freeze(Array.from({length:5},(_,ch)=>ranges.map(([a,b],i)=>Object.freeze({
 id:ch*3+i,ch,i,a:a+ch*SPAN,b:b+ch*SPAN,y:heights[ch][i],kind:kinds[ch][i],seed:43+ch*31+i*17
}))).flat());
export const GAPS=Object.freeze(ISLES.slice(0,-1).map((isle,i)=>Object.freeze({
 id:i,ch:isle.ch,a:isle.b,b:ISLES[i+1].a,type:isle.ch===2||i%5===4?'raft':'boat'
})));
export const padAt=g=> (g.a+g.b)*.5;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function islandAt(x){return ISLES.find(s=>x>=s.a&&x<=s.b)}
export function gapAt(x){return GAPS.find(s=>x>s.a&&x<s.b)}
export function chapterBounds(ch){return {a:ch*SPAN+29,b:ch*SPAN+2590-29}}
export function shoreY(s,x,water){
 const t=clamp((x-s.a)/(s.b-s.a),0,1);
 // Soft sand shoulders meet broad, slightly rolling walkable terraces.
 const interior=Math.sin(t*Math.PI)**.72;
 return water-29+(s.y+29)*interior-21*interior*Math.sin(t*3*Math.PI+s.seed);
}
export const bob=(t,seed=0)=>Math.sin(t*.0027+seed)*3.6+Math.sin(t*.0014+seed*2)*1.6;
export function floorY(x,water,t=0){
 const s=islandAt(x);if(s)return shoreY(s,x,water);
 const gap=gapAt(x);return water-23+bob(t,gap?.id??0);
}
export function snapX(x,ch,pads=true){
 const {a,b}=chapterBounds(ch);x=clamp(x,a,b);
 if(islandAt(x))return x;
 const gap=gapAt(x);if(!gap)return x;
 if(pads&&gap.type==='raft'&&Math.abs(x-padAt(gap))<57)return padAt(gap);
 return x-padAt(gap)<0?gap.a-12:gap.b+12;
}
export function shrineX(ch){return ch*SPAN+1370}
export function choiceSpots(row,part,count){
 const ch=Math.min(4,Math.floor(row/COUNT)),local=row%COUNT,offset=ch*SPAN;
 // Each chapter has a real, persistent geography. Scatter choices between
 // near and remote terraces, by question, rather than moving the landscape.
 const layouts=[
  [315,655,1195,1525],[230,570,1110,1570],[1110,1505,2075,2415],
  [385,695,1245,1660],[1180,1555,2115,2430],[500,1150,2070,2470]
 ];
 let slots=layouts[(local+part*2)%layouts.length].slice();
 if(ch===1){slots=([[370,650,1135,1595],[1080,1600,2070,2410],[520,1120,1570,2150]][local%3]).slice()}
 if(ch===2){const gp=GAPS.filter(g=>g.ch===2).slice(0,2);slots=([
 [480,padAt(gp[0])-offset,1460,2195],[640,padAt(gp[0])-offset,1200,padAt(gp[1])-offset],[1230,padAt(gp[1])-offset,2135,2450]
  ])[local%3].slice()}
 return slots.slice(0,count).map(x=>x+offset);
}
export function walkPlan(from,to){
 if(Math.abs(to-from)<1)return [];
 let sign=to>from?1:-1;
 const cuts=[from,to];for(const g of GAPS){for(const p of [g.a,g.b])if(sign*(p-from)>0&&sign*(to-p)>0)cuts.push(p)}
 cuts.sort((a,b)=>sign*(a-b));return cuts.slice(1).map((x,i)=>{const from=cuts[i],gap=gapAt((from+x)*.5);return {from,to:x,gap,distance:Math.abs(x-from)}});
}
