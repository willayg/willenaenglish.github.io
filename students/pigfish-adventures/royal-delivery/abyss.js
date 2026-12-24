import {circle,picture} from './tides-art.js';
import {critter,pipe} from './pickle.js';
export const abyss={title:'The Prisoner of the Abyss',reward:'Key to the city',initial:{step:0}};
const tablet='“The fin comes after the eye. The hand comes before the eye.” Read the stones from first to last.';
const goals=[
 ['seatGuide','Use Shell by the stage','Pearl saved a seat in the pink cavern. Stand near her and use the Echo shell.'],
 ['bottle','Read the hidden message','A message appeared beside the stage. Read it to Pickle.'],
 ['temple','Listen at the sunken city','Three knocks beneath the temple. Use Shell among the old columns.'],
 ['stone','Read the prison inscription','Read the stone revealed by the shell.'],
 ['cipher','Wake the three stones',tablet],
 ['sand','Detect the buried key','Use your metal detector at the foot of the temple.'],
 ['key','Dig out the key','Tap the gold key by the column.'],
 ['door','Find the prison','Follow the narrow passage east of the city to the old prison.'],
 ['latch','Open the tiny lock','Only Pickle fits. Ask him to fetch the pin through the pipe.'],
 ['ring','Charge the pressure gate','First swim to the left ring. Boost from inside it to break through the current.'],
 ['giant','Answer the three knocks','Talk to the giant behind the bars. Remember the note in the bun.'],
 ['home','Bring your new friend home','Return to the shell stage. A very large seat is waiting.'],
 ['party','Explore the open sea','Visit Pearl for an encore, search the ruins with Shell or hunt for buried treasure with Detect. The way home is through the western cave entrance.']
];
const glyphs=[['Fin',828,3940],['Hand',1152,3940],['Eye',990,3775]];
const order=[1,2,0];
function glyph(g,j,x,y,lit){
 circle(g,x,y,42,'#162e40');circle(g,x,y,38,lit?'#b2f4c8':'#bba584');circle(g,x,y,33,lit?'#247675':'#435863');
 g.save();g.translate(x,y);g.strokeStyle=g.fillStyle=lit?'#deffdb':'#ffe1a9';g.lineWidth=4;g.lineCap='round';g.lineJoin='round';
 if(j===0)g.fill(new Path2D('M-21 14 Q-3 8 11 -22 Q6 3 21 14Z'));
 if(j===1){
  circle(g,1,6,12,g.fillStyle);
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(i*6-8,4);g.lineTo(i*6-8,-14-(i===1?6:1));g.stroke()}
  g.beginPath();g.moveTo(-5,11);g.lineTo(-19,-5);g.stroke();
 }
 if(j===2){g.stroke(new Path2D('M-23 0Q0 -24 23 0Q0 24 -23 0Z'));circle(g,0,0,7,g.fillStyle)}
 g.restore();
}
function aunt(g,x,y,t,size){
 critter(g,x,y,size,t,true,true);
 g.save();g.translate(x,y);g.scale(size/100,size/100);g.strokeStyle='#ffda90';g.lineWidth=1.6;
 for(const u of [0,-19]){
  g.beginPath();g.arc(u,-25,11,0,6.29);g.stroke();
 }
 g.restore();
}
function prison(g,t,step){
 g.save();g.translate(3430,4000);
 const light=g.createRadialGradient(0,0,10,0,0,345);
 light.addColorStop(0,'#a3648b70');light.addColorStop(1,'#67365700');
 g.fillStyle=light;g.fillRect(-350,-350,700,700);
 if(step<=10)aunt(g,0,Math.sin(t)*13,t,373);
 if(step<10){
  for(let i=-3;i<=3;i++){
   g.fillStyle='#241d2a';g.fillRect(i*62-7,-170,16,325);g.fillStyle='#705465';g.fillRect(i*62-6,-170,4,325);
  }
  for(const v of [-173,136]){
   g.fillStyle='#51384b';g.fillRect(-216,v,432,26);g.fillStyle='#a36362';g.fillRect(-216,v,432,4);
   for(let i=-3;i<=3;i++)circle(g,i*62,v+13,5,'#d99a69');
  }
 }
 if(step>=10){
  for(let i=0;i<3;i++){const p=(t*.48+i/3)%1;g.strokeStyle='rgba(255,211,176,'+(1-p)+')';g.lineWidth=3;g.beginPath();g.arc(-108,-53,18+65*p,0,6.3);g.stroke()}
 }
 g.restore();
}
function ending(a){
 const {s,close,say,refresh,change}=a;
 const scene='<div class="parade"><canvas width="464" height="176"></canvas></div>';
 const show=()=>{
  say('The Hungry Deep','Five adventures complete!\n\nDot conducts the encore with one toe. At the third knock, every fish in the kingdom shouts “COME IN!”\n\nYou earned the Key to the city. All your abilities and discoveries are yours to keep.',['Keep exploring',close],null,null,scene);
  const g=a.card.querySelector('canvas').getContext('2d');
  g.fillStyle='#213e58';g.fillRect(0,0,464,176);
  for(let j=0;j<60;j++)circle(g,j*233%464,j*63%163,1+j%3,['#bcefda','#f7b783','#f8ccd8'][j%3]);
  aunt(g,335,101,1,169);picture(g,'king',88,100,133,0,'cheer');picture(g,'crab',166,127,90,1,'cheer');critter(g,231,126,60,1);picture(g,'key',202,51,81);
 };
 if(s.complete)return show();
 say('The King’s second lunch',s.flags[0].shared?'Snap and Nip saved Dot half the burger. She cuts it into seventeen pieces. The King quietly counts how many are his.':'The King produces the emergency bun he has been sitting on. Dot thanks him for the pancake.',[
  ['Start the encore',()=>{change({set:{step:12},give:['Key to the city'],next:5,complete:true});refresh();show()}]
 ],'king','king|Very happy, thanks to you!');
}
export function abyssScene(a){
 const {s,say,next,advance,put,pet,toast,warp,close,change,refresh}=a;
 const f=s.flags[4],step=f.step,n=f.runes||0;
 const city={x:990,y:3880};
 const closeTo=(x,y,r)=>Math.hypot(x-a.x,y-a.y)<r;
 const flag=(id,name,x,y,hint)=>put(id,name,x,y,null,74,()=>toast(hint),{landmark:true});
 let running=false,timer=0;
 if(step===0)flag('seatGuide','Stage',2900,2520,'Use Shell at the stage.');
 if(step===1)put('bottle','Message',3020,2460,'letter',67,()=>{
  say('Inside a bottle','“I can hear your concert. I am under the city. Please send HELP.”\n\nThere are three dents in the glass. Pickle knocks back.',['Follow the knocks',()=>advance({set:{step:2},give:['Message in a bottle']})],null,'narrator|What does the letter say?');
 });
 if(step===2)flag('temple','Temple',city.x,city.y,'Try Shell between the columns.');
 if(step===3)put('stone','Inscription',990,3920,'letter',70,()=>say('Letters in the stone',tablet,['Touch the stones',()=>next(4)]));
 if(step===4){
  flag('cipher','Stones',990,3890,tablet);
  glyphs.forEach(([name,x,y],j)=>put(name,name,x,y,null,80,()=>{
   if(j!==order[n]){
    advance({set:{runes:0}});
    return say('The stones fall dark',tablet+'\n\nStart again. The eye belongs in the middle.',['Try again',close]);
   }
   if(n===2){
    advance({set:{step:5,runes:3}});
    say('A rumble under the temple','Sand pours from a gap in the floor. Something metal rolls beneath your fins.',['Search the sand',close]);
   }else{advance({set:{runes:n+1}});toast(name+' glows!   '+(n+1)+' / 3')}
  },{radius:71}));
 }
 if(step===5)flag('sand','Temple steps',995,4140,'Use Detect on the sand.');
 if(step===6)put('key','Cell key',1102,4190,'key',86,()=>{
  say('A heavy brass key','Scratched into the handle are the words “Lock the door when you leave.”\n\nOn the other side someone wrote “CHECK WHO IS STILL INSIDE FIRST.”',['Take the key',()=>advance({set:{step:7},give:['Cell key']})],null,'narrator|Oh! A golden key. That might come in handy.');
 });
 if(step===7)put('door','Prison',3170,4140,'door',123,()=>{
  say('The abandoned prison','The key turns. A small pin still holds the lock shut. There are tooth marks on both sides of the bars.',['Examine the pipe',()=>advance({set:{step:8},take:['Cell key']})],null,'octopus|The door is locked. Try your key.');
 });
 const lock={x:3150,y:4280,len:204,hint:'The lock pin is too far inside this little pipe for your fins.',done:()=>{
  advance({set:{step:9}});
  say('The last gate','Pickle pulls the pin! A current pushes the gate shut. Swim into the gold ring, then hit Boost to shoot through the other one.',['Find the gold ring',close]);
 }};
 if(step===8)put('latch','Lock pipe',lock.x,lock.y,null,65,()=>pet.orders(lock));
 if(step===9)put('ring','Gold ring',3090,4415,null,95,()=>{
  warp(3090,4415);toast('Press Boost inside the ring!');
 });
 function knock(){
  say('Three slow knocks','Something huge blinks. A voice booms, “I CAN SMELL A SANDWICH.”',[
   ['Hide behind Pickle',()=>say('Pickle','Pickle is the size of your left nostril. This is a short hiding place.',['Try talking',knock])],
   ['Offer the tiny sandwich',()=>say('Dot','THANK YOU. I was the prison cook. Everyone left when the city sank. I stayed to finish the soup. Then the door shut.',[
    ['Why the three knocks?',()=>say('Dot','That’s what my sister knocks when dinner is ready. I thought if I kept knocking, someone would set a place for me.',['We saved you a seat',()=>{
     advance({set:{step:11},take:['Tiny sandwich','Message in a bottle'],give:['Dot’s soup recipe']});
     say('Dot','Oh! I should warn you. When I clap, there is a small tidal wave.',['Back to Pearl',close]);
    }])]
   ]),'hot']
  ]);
 }
 if(step===10)put('giant','Three knocks',3380,4050,null,160,knock);
 if(step>=11)put(step===11?'home':'party',step===11?'Reunion':'Parade',3040,2490,'king',118,()=>ending(a));
 if(step>=7){
  for(const [id,x,y,u,v] of [['City tunnel',1390,3930,2910,4120],['Return tunnel',2940,4020,1340,3990]]){
   put(id,id,x,y,'door',78,()=>say('A hidden service tunnel','A sign reads “SOUP DELIVERIES ONLY.” Fortunately, Pigfish looks a little like a dumpling.',[['Slip through',()=>{close();warp(u,v);toast('Shortcut discovered!');a.secret('Soup delivery tunnel')},'hot'],['Stay here',close]]),{echo:true,hidden:true});
  }
 }
 if(step>=12&&!s.secrets.includes('Dot’s secret ingredient'))put('soup','Recipe',3420,4060,'letter',75,()=>{
  a.secret('Dot’s secret ingredient');say('Dot’s soup recipe','One large pot. One onion. Four billion litres of water.\n\nStep one. Go outside.');refresh();
 },{echo:true,hidden:true});
 return {goal:goals[step],hole:step===8?lock:null,
  echo(){
   if(step===0&&closeTo(2910,2580,425)){next(1);return true}
   if(step===2&&closeTo(990,3880,425)){next(3);return true}
   return false;
  },
  scan(){if(step===5&&closeTo(995,4140,380)){next(6);toast('Metal under the sand!');return true}},
  zoom:(w,h)=>step===4||step===9?Math.max(.48,Math.min(1.04,w/690,h/570)):null,
  update(dt){
   if(step!==9)return;
   if(!running&&a.fast&&closeTo(3090,4415,82)){
    running=true;timer=1.18;a.go({x:3600,y:4415});
   }
   if(running){
    timer-=dt;
    if(closeTo(3540,4415,68)&&a.fast){
     warp(3540,4415);advance({set:{step:10}});toast('The gate opens!');return;
    }
    if(timer<=0){running=false;warp(3090,4415);toast('The current pushed you back. Boost again!')}
   }
  },
  draw(g,t,visible){
   if(visible(990,3950,580)){
    for(let j=0;j<27;j++)circle(g,560+(j*593)%884,4200-(t*15+j*43)%588,1+j%3,'#adffed55');
    if(step>=4)glyphs.forEach(([,x,y],j)=>glyph(g,j,x,y,order.indexOf(j)<n));
   }
   if(visible(3430,4160,720)){
    prison(g,t,step);
    if(step===8)pipe(g,3150,4280,204,t);
    if(step===9){
     for(let j=0;j<17;j++){
      g.fillStyle='#83c6da77';g.fillRect(3500-(t*235+47*j)%380,4357+j*7,32,2);
     }
     for(const x of [3090,3540]){
      g.strokeStyle=x===3090?'#ffd282':'#acfbdc';g.lineWidth=8;
      g.beginPath();g.ellipse(x,4415,27+Math.sin(t*4)*4,59,0,0,6.3);g.stroke();
     }
    }
   }
   if(step>=11&&visible(2910,2500,440))aunt(g,2790,2500+Math.sin(t*2)*8,t,184);
  }};
}
