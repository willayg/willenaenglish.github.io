import {circle} from './tides-art.js?v=2';
export const pirate={title:'The Pirate Shark’s Treasure',reward:'Treasure detector',initial:{step:0}};
const mapText='Start at the moon above the pipes. Turn the sun below the windows next. The star closest to the nose comes last.';
const marks=[['Sun',995,2020,'☀'],['Star',772,1770,'★'],['Moon',1280,1760,'☾']];
const order=[2,0,1];
const left=575,right=1465,top=1640,bottom=2080;
const lamps=[[1152,1715],[902,1900]];
function hull(g,t,turned,wall,live){
 g.save();g.translate(1020,1860);
 const wash=g.createLinearGradient(0,-220,0,220);
 wash.addColorStop(0,'#123441');wash.addColorStop(.6,'#215060');wash.addColorStop(1,'#112936');
 g.beginPath();g.ellipse(0,0,640,388,0,0,6.29);g.fillStyle='#091d29';g.fill();
 g.lineWidth=8;g.strokeStyle='#836e57';g.stroke();
 g.fillStyle=wash;g.fillRect(-468,-244,936,488);
 g.strokeStyle='#8a6548';g.lineWidth=22;g.strokeRect(-464,-238,928,476);
 g.strokeStyle='#d6b075';g.lineWidth=3;g.strokeRect(-458,-231,916,462);
 for(let i=-4;i<=4;i++){
  const u=i*98;g.fillStyle='#132e39';g.fillRect(u-6,-230,12,460);
  for(let k=-5;k<=5;k++)circle(g,u,k*42,2.6,'#608690');
  if(i%2===0)continue;
  circle(g,u+46,-54,44,'#0e2734');circle(g,u+46,-54,39,'#917759');
  circle(g,u+46,-54,32,'#387f8a');circle(g,u+46,-54,28,'#1d6176');
  for(let j=0;j<4;j++)circle(g,u+45+Math.cos(j*8)*16,-32-(t*18+12*j)%45,2+j*.35,'#73d4d899');
 }
 for(const y of [22,44,190,-209]){
  g.fillStyle='#543c34';g.fillRect(-449,y,898,16);
  g.fillStyle='#ad7048';g.fillRect(-449,y,898,10);g.fillStyle='#e8b576';g.fillRect(-449,y,898,3);
  for(let x=-430;x<445;x+=114){g.fillStyle='#3b4146';g.fillRect(x,y-3,14,22);g.fillStyle='#789195';g.fillRect(x+2,y,10,5)}
 }
 g.translate(-1020,-1860);
 for(let j=0;j<marks.length;j++){
  const [,x,y,rune]=marks[j],lit=order.indexOf(j)<turned;
  circle(g,x,y,40,'#0b2635');circle(g,x,y,35,lit?'#5becbf':'#efb876');
  circle(g,x,y,27,'#183c4c');g.textAlign='center';g.font='bold 31px system-ui';g.fillStyle=lit?'#7affd3':'#ffe0a6';g.fillText(rune,x,y+11);
 }
 for(const [x,y] of lamps){
  g.fillStyle='#0b222f';g.fillRect(x-16,top-10,32,460);
  for(const yy of [top+6,bottom-6]){g.fillStyle='#a35a41';g.fillRect(x-22,yy-8,44,16)}
  g.strokeStyle=live?'#ff6c59':'#5bd3b4';g.lineWidth=live?5:2;
  g.beginPath();g.moveTo(x,top);
  for(let j=0;j<20;j++)g.lineTo(x+Math.sin(t*20+j*67)*12,top+22*j);
  g.lineTo(x,bottom);g.stroke();
  circle(g,x,y,14,live?'#ff9776':'#7cfece');
 }
 if(wall){
  g.fillStyle='#5b3437';g.fillRect(left-55,top-25,Math.max(0,wall-left+55),490);
  for(let j=0;j<18;j++){
   const u=wall-52+Math.cos(j*13)*34,v=top+((j*99+t*120)%450);
   g.save();g.translate(u,v);g.rotate(j+t);g.fillStyle=j%2?'#927055':'#c07952';g.fillRect(-50,-10,100,28);g.restore();
  }
  for(let j=0;j<22;j++)circle(g,wall+Math.cos(j)*24,top+((j*79+t*210)%450),3+j%9,'#ffc18b88');
 }
 g.restore();
}
export function pirateScene(a){
 const {s,say,put,change,advance,next,close,toast,warp,env,refresh}=a;
 const f=s.flags[1],step=f.step,inside=step===2||step===3||step===4,turned=f.turned||0;
 const remind=()=>say('Captain’s map',mapText+'\n\nSwim through green wires. Red ones sting. Tap a wheel to turn it.',['Dive back in',close],'pirate','narrator|Follow the map!');
 function captain(){
  if(s.stage===0)return say('Captain Redfin','I can hear your King’s tummy rumbling from here. Better see to that.',null,'pirate');
  if(step===0)return say('Captain Redfin','My missing sock! You brought it back! The hole has got much bigger. I can fit my whole fin through it.',[
   ['Trade sock for map',()=>say('Captain Redfin','My treasure is inside that submarine. I drew you a map. Ignore the tooth marks. I thought it was toast.',['Take the map',()=>advance({set:{step:1},take:['Pink sock'],give:['Redfin’s map']})],'pirate','pirate|A sock! Thank you. Here is a map.')],
   ['Hold your nose',()=>say('Pigfish','Phew! That sock smells!',['Give it to him anyway',captain],'pirate','pigfish|Phew! That sock smells!')]
  ],'pirate','pirate|Oh! That’s my sock!');
  if(step===5)return say('Captain Redfin','My treasure! A spare sock, a treasure detector and… a tiny silver spoon? It says “FOR THE BABY”.',['Take the detector',()=>{
   change({set:{step:6},give:['Treasure detector','Silver spoon'],take:['Redfin’s map','Barnacle chest'],next:2});
   refresh();say('Captain Redfin','Press Detect to find buried things. It even found a gold tooth once. Still attached to me, unfortunately.',['Try Detect',close],'pirate','pirate|Ah, warm fins again!');
  }],'pirate','pirate|Ahoy, my friend!');
  if(step>=6)return say('Captain Redfin','Have you tried the detector near the old submarine? I lost my anchor. Then my ship. Then my job.',null,'pirate');
  remind();
 }
 if(!inside){
  put('pirate','Redfin',env.pirateX,env.pirateY,'pirate',159,captain,{radius:115});
  put('hatch','Hatch',1130,2190,'door',72,()=>{
   if(step!==1)return say('S.S. Unsinkable',step>1?'The nameplate is the only part that didn’t sink.':'Three rusty wheels. Captain Redfin probably has a map.',null,'pirate');
   say('S.S. Unsinkable',mapText+'\n\nWatch the wires. Green is safe. Tap your log for the map.',['Enter the wreck',()=>{warp(1400,1870);next(2)}],'pirate','narrator|Follow the map!');
  });
  put('sign','Rusty sign',645,2060,'letter',48,()=>{a.secret('A submariner’s excuse');say('Last log entry','Monday. Small leak in the engine room.\nTuesday. Small engine room in the leak.')});
  return {goal:step===1?['hatch','Enter the broken submarine',mapText]:step>=6?['pirate','Hunt for buried treasure','Press Detect in each cavern. Follow the direction and tap the glowing find.']:['pirate',step===5?'Show Redfin the chest':'Find the pirate shark','Tap Swim to Redfin or swim east, then down past Crystal Gate.']};
 }
 const escaping=step===4;
 let elapsed=0,wall=0,shock=0,live=false,won=false;
 const safeX=turned===0?1400:turned===1?1280:turned===2?995:770;
 const safeY=turned===0?1870:turned===1?1760:turned===2?2010:1770;
 function wheel(j){
  if(step!==2)return;
  if(order[turned]!==j){
   if(order.slice(0,turned).includes(j))return toast('Already turning!');
   say('A rusty squeak','That wheel won’t budge. '+mapText,['Try another wheel',close],'pirate');return;
  }
  advance({set:{turned:turned+1,step:turned===2?3:2}});
  toast(turned===2?'Click! The chest is open.':marks[j][0]+' turns  •  '+(turned+1)+' / 3');
 }
 if(step===2)marks.forEach(([name,x,y],j)=>put(name,name,x,y,null,68,()=>wheel(j),{radius:72}));
 if(step===3)put('box','Treasure',649,1940,'box-yellow',100,()=>say('A tinny voice','“Thank you for removing our load-bearing treasure.”\n\nThe hull is folding up! Swim RIGHT through the green hatch. Tap Boost for speed.',['Grab it and GO!',()=>{warp(677,1900);advance({set:{step:4},give:['Barnacle chest']})}],'pirate','narrator|Look inside!'));
 if(escaping)put('exit','Exit',1420,1860,'door',103,escape,{pickup:true,radius:78});
 function escape(){
  if(won)return;won=true;warp(1250,2080);advance({set:{step:5}});
  say('Just in time!','The submarine folds into a very expensive sandwich. Inside your chest, something goes ping.',['Find Redfin',close],'pirate');
 }
 const goal=escaping?['exit','Escape right! Use Boost','Reach the green hatch before the wall catches you.']:step===3?['box','Open the treasure','Look below the star in the nose of the wreck.']:['wheels','Turn the wheels  ·  '+turned+' / 3',mapText+' Red wires sting. Cross when green.'];
 return {inside:true,goal,
  zoom:(w,h)=>Math.max(.46,Math.min(1.05,w/760,h/610)),
  valid:(x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom,
  pace:fast=>fast?530:211,
  draw(g,t){hull(g,t,turned,wall,live)},
  update(dt){
   elapsed+=dt;shock=Math.max(0,shock-dt);
   live=!escaping&&step===2&&elapsed%4.6>2.55;
   if(live&&!shock&&lamps.some(([x])=>Math.abs(a.x-x)<23)){
    shock=1.2;warp(safeX,safeY);toast('ZAP! Wait until the wire turns green.');
   }
   if(escaping){
    wall=490+Math.max(0,elapsed-.9)*200;
    if(a.x<wall+22){
     say('Squished flat!','Pigfish now fits in an envelope. The chest is safe. Get ready to swim right and Boost.',['Try the escape again',()=>{warp(677,1900);close();refresh()}],'pirate');
    }
   }
  },
  overlay(g,t,w,h){
   g.save();g.fillStyle='#0b2639ee';g.fillRect(0,h-106,w,31);g.textAlign='center';g.font='bold 14px system-ui';
   g.fillStyle=live?'#ffab85':'#a3ffe2';
   g.fillText(escaping?'HULL COLLAPSING    ➜    SWIM RIGHT':step===3?'Treasure unlocked!':(live?'STOP • Live wires':'GO • Safe to cross')+'   /   '+(turned?turned===1?'Below the windows':'Near the nose':'Above the pipes'),w/2,h-85);
   g.restore();
  }};
}
