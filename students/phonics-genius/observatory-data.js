// The observatory is an actual nine-chamber floorplan. All dimensions live
// in the existing Phonics Genius folder. No student logins or DB changes.
const P=(id,title,glyph,color,x,y,href,action=null)=>({id,title,glyph,color,x,y,href,action});
const H=(id,name,ko,tile,col,row,portals=[],kind='stone')=>({id,name,ko,tile,col,row,x:col*14,y:row*14,portals,kind});
export const HALLS=[
 H('letters','Alphabet Atrium','알파벳','#81cbb4',-1,-1,[
  P('forest','Sleeping Forest','a','#a7e6b8',-3,-3,'sound-awakening.html'),
  P('river','Forgotten River','z','#f7c67c',2,-3,'forgotten-river.html'),
  P('letters-lessons','Learn the Letters','Aa','#bce9d1',-3,3,null,'letters')
 ],'garden'),
 H('short','Short Vowels','단모음','#e4b17d',0,-1,[
  P('short-a','Orchard Heights','a','#9acf9f',-3,-3,'short-a.html?v=a'),
  P('short-e','Mushroom Vale','e','#d4b0ec',0,-3,'short-a.html?v=e'),
  P('short-i','Crystal Fjord','i','#a7deef',3,-3,'short-a.html?v=i'),
  P('short-o','Ember Canyon','o','#f1a0a0',-3,3,'short-a.html?v=o'),
  P('short-u','Moonlit Spires','u','#b5a9ef',3,3,'short-a.html?v=u')
 ],'crystal'),
 H('long','Long Vowels','장모음','#c3a8e8',1,-1,[
  P('long-a','Crystal Lake','a–e','#d7b3ef',-3,-3,null,'crystal-a'),
  P('long-i','Amethyst Depths','i–e','#a7e5bb',0,-3,null,'crystal-i'),
  P('long-o','Ember Hollows','o–e','#f2a1a4',3,-3,null,'crystal-o'),
  P('long-u','Sapphire Sanctuary','u–e','#9fc7f9',-3,3,null,'crystal-u'),
  P('bridge','Broken Bridge','oa','#edce8e',0,3,'twin-vowel-islands.html'),
  P('tombs','Fairy Light Tombs','ee','#ffcbbb',3,3,'fairy-light-tombs.html')
 ],'crystal'),
 H('practice','Practice Library','연습','#80c3e8',-1,0,[
  P('lesson','Next Lesson','Aa','#f9df9a',-3,-3,null,'next'),
  P('sounds','Sound Map','a','#abe6cf',2,-3,null,'sounds'),
  P('word-lessons','Pigfish Bay','at','#a4dfef',-3,3,null,'words'),
  P('designer','Me Designer','ME','#f1b3d5',3,3,null,'designer')
 ],'library'),
 H('court','Starlight Observatory','별빛 천문대','#e6d39a',0,0,[],'court'),
 H('blends','Consonant Blends','자음군','#e0a48f',1,0,[
  P('windcliff','Windcliff Peaks','bl','#bce9dd',-3,-2,'windcliff-peaks.html'),
  P('alien','Alien Sporelands','str','#e9baaf',3,-2,'alien-sporelands.html')
 ],'wind'),
 H('achieve','Achievements Hall','성취의 전당','#efcb86',-1,1,[
  P('wall','Achievements','★','#ffe6a0',0,-2,null,'achievements')
 ],'achieve'),
 H('review','Word Review','단어 복습','#96bdeb',0,1,[
  P('frozen','Frozen Portal','cat','#b6e4ff',-3,-3,'frozen-awakening.html'),
  P('echo-long','Echo Temple','cake','#d7b9f0',3,-3,'echo-temple.html'),
  P('echo-review','Echo Temple Review','ship','#edc39d',0,3,'echo-temple.html?route=review'),
  P('roaring','Roaring Canyons','ar','#ebac89',-3,3,'roaring-canyons.html?v=explore2'),
  P('dunes','Shifting Dunes','oi','#f2c791',3,3,'shifting-dunes.html?v=explore2'),
  P('sky','Sky Kingdom','sun · set','#d3d9ef',0,-3,'sky-kingdom.html?v=1')
 ],'water'),
 H('digraphs','Digraphs','이중자음','#c9a3d7',1,1,[
  P('whisper','Whispering Woods','sh','#d0b5e9',-3,-2,'whispering-woods.html'),
  P('sounds2','Sound Map','th','#a7e6c3',3,-2,null,'sounds')
 ],'garden')
];
export const HALL_BY_ID=Object.fromEntries(HALLS.map(h=>[h.id,h]));
export const PORTALS=HALLS.flatMap(h=>h.portals.map(p=>({...p,room:h.id,x:h.x+p.x,y:h.y+p.y,approach:{x:h.x+p.x,y:h.y+p.y+1}})));
export const WORLD_IDS=PORTALS.filter(p=>p.href||p.action?.startsWith('crystal-')).map(p=>p.id);
const cell=(x,y)=>x+','+y;
export const FLOOR=new Map(),SOLID=new Set();
for(const h of HALLS){
 for(let y=h.y-5;y<=h.y+5;y++)for(let x=h.x-5;x<=h.x+5;x++)FLOOR.set(cell(x,y),{x,y,room:h.id,tile:h.tile});
 // Four corners have real objects. Keep the three-tile-wide thoroughfares
 // open so every portal is reachable even with a small touch viewport.
 for(const [dx,dy] of [[-4,-4],[4,-4],[-4,4],[4,4]])SOLID.add(cell(h.x+dx,h.y+dy));
}
SOLID.add('0,0');
for(const p of PORTALS){SOLID.add(cell(p.x,p.y));if(p.action==='achievements')for(let dx=-2;dx<=2;dx++)SOLID.add(cell(p.x+dx,p.y))}
export const CONNECTIONS=[];
for(const h of HALLS)for(const [dx,dy] of [[1,0],[0,1]]){
 const to=HALLS.find(t=>t.col===h.col+dx&&t.row===h.row+dy);if(!to)continue;
 CONNECTIONS.push({from:h.id,to:to.id,axis:dx?'x':'y',x:h.x+dx*7,y:h.y+dy*7});
 for(let step=6;step<=8;step++)for(let k=-1;k<=1;k++){
  const x=h.x+dx*step+dy*k,y=h.y+dy*step+dx*k;FLOOR.set(cell(x,y),{x,y,room:'corridor',tile:'#b7aeb0'})
 }
}
export function hallAt(x,y){return HALLS.find(h=>Math.abs(x-h.x)<=5.55&&Math.abs(y-h.y)<=5.55)||null}
export function walkable(x,y){return FLOOR.has(cell(x,y))&&!SOLID.has(cell(x,y))}
export function nearby(x,y){let best=null,cost=Infinity;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const xx=Math.round(x)+dx,yy=Math.round(y)+dy;if(!walkable(xx,yy))continue;const d=Math.hypot(xx-x,yy-y);if(d<cost){cost=d;best={x:xx,y:yy}}}return best}
export function walkRoute(from,to){
 const start=nearby(from.x,from.y),end=nearby(to.x,to.y);if(!start||!end)return [];
 const a=cell(start.x,start.y),b=cell(end.x,end.y),prev=new Map([[a,null]]),queue=[start];
 for(let q=0;q<queue.length;q++){const p=queue[q],key=cell(p.x,p.y);if(key===b)break;for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]]){
  const x=p.x+dx,y=p.y+dy,k=cell(x,y);if(prev.has(k)||!walkable(x,y)||(dx&&dy&&(!walkable(p.x+dx,p.y)||!walkable(p.x,p.y+dy))))continue;
  prev.set(k,key);queue.push({x,y});
 }}
 if(!prev.has(b))return [];
 const path=[];for(let k=b;k!==null;k=prev.get(k)){const [x,y]=k.split(',').map(Number);path.push({x,y})}path.reverse();
 if(Math.hypot(from.x-start.x,from.y-start.y)<.12)path.shift();
 return path
}
