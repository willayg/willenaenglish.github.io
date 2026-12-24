import {picture,circle} from './tides-art.js';
import {pipe,critter} from './pickle.js';
export const concert={title:'The Mermaid’s Terrible Concert',reward:'Echo shell',initial:{step:0}};

function singer(g,x,y,w,t,singing=false){
 g.save();g.translate(x,y+Math.sin(t*2)*4);g.scale(w/120,w/120);
 const wave=Math.sin(t*4),gold='#ffdc83',skin='#f9ba97',ink='#392b46';
 function shape(d,c){const p=new Path2D(d);g.fillStyle=c;g.strokeStyle=ink;g.lineWidth=2;g.fill(p);g.stroke(p)}
 shape('M-26 5 Q-55 6 -32 -30 Q-25 -63 4 -52 Q41 -54 33 -12 Q50 23 34 31 Q6 53 -26 5','#9c3e68');
 g.save();g.translate(25,41);g.rotate(.45*wave);
 shape('M-4 2Q12 -27 27 -18Q20 -5 9 0Q27 -3 29 12Q11 15 -4 2','#7edbc3');g.restore();
 shape('M-14 9Q-28 46 23 48L28 37Q5 40 15 10Z','#37aaac');
 shape('M-18 13Q-5 22 15 15L16 9L-15 8Z',gold);
 shape('M-16 8L-18 -6Q0 -15 17 -5L14 9Z','#af83ca');
 for(const d of [-1,1]){
  g.save();g.scale(d,1);g.translate(12,-5);g.rotate(singing?-.5+wave*.34:.5);
  shape('M0 0Q18 6 28 -8Q38 -2 31 5Q14 20 -3 10Z',skin);g.restore();
 }
 circle(g,0,-27,24,ink);circle(g,0,-27,22,skin);
 shape('M-25 -25Q-33 -55 2 -54Q31 -52 24 -25Q14 -41 4 -40Q-13 -25 -25 -25','#db5a7e');
 for(const i of [-1,1]){
  circle(g,10*i,-24,3.1,ink);circle(g,10*i+1,-25,1,'white');circle(g,i*16,-18,3.7,'#ee8983');
  circle(g,i*24,-13,4,gold);
 }
 if(singing)circle(g,0,-14,4+2*wave,ink);
 else{g.beginPath();g.arc(0,-18,5,.1,3.04);g.strokeStyle=ink;g.lineWidth=2;g.stroke()}
 shape('M-22 -48L-8 -43L-7 -55L4 -47L16 -53L13 -42L-17 -39Z',gold);
 g.restore();
}
function band(g,t,which){
 g.save();const bg=g.createLinearGradient(0,0,0,206);bg.addColorStop(0,'#333164');bg.addColorStop(1,'#156174');g.fillStyle=bg;g.fillRect(0,0,480,206);
 for(let i=0;i<32;i++)circle(g,(i*71)%480,200-(t*34+i*31)%204,1+i%4,'#98def04d');
 for(const [j,x] of [80,240,400].entries()){
  const hot=j===which;
  g.fillStyle=hot?'#fff3a23d':'#80e5e81c';g.beginPath();g.moveTo(x-13,0);g.lineTo(x+13,0);g.lineTo(x+85,175);g.lineTo(x-85,175);g.fill();
  g.fillStyle=hot?'#ffdb77':'#ba95c4';g.beginPath();g.ellipse(x,170,66,11,0,0,6.29);g.fill();
  const bob=hot?Math.abs(Math.sin(t*8))*16:Math.sin(t*3+j)*4;
  if(j===1)singer(g,x,103-bob,136,t,hot);
  else picture(g,j===0?'crab':'octopus',x,110-bob,127,t,hot?'cheer':'idle');
  if(j===0){
   g.fillStyle='#bb5e48';g.fillRect(49,135,62,30);g.fillStyle='#ffdda4';g.fillRect(46,131,68,9);
   for(let k=0;k<7;k++)circle(g,55+k*8,154,2.5,'#ffbd79');
  }
  if(j===2){
   g.strokeStyle='#f6c26f';g.lineWidth=10;g.beginPath();g.arc(400,138,21,-1.48,3.55);g.stroke();
   g.fillStyle='#ffda78';g.beginPath();g.moveTo(406,123);g.lineTo(423,74);g.lineTo(453,98);g.fill();
  }
 }
 for(let i=0;i<8;i++)critter(g,26+62*i,209+Math.sin(t*4+i)*8,52,t,i>4);
 g.restore();
}
// Each cue gives three seconds to direct an actor. No microphone, beat-perfect
// input or working speakers are required. The existing swim loop pauses behind it.
const cues=[
 [0,'Percy, start the drum!'],[1,'Pearl, sing up high!'],[0,'Catch the runaway drum!'],
 [2,'Mabel, blow the horn!'],[2,'Again, with all eight arms!'],[1,'Pearl, take a bow!']
];
export function performance(a,done){
 const {card,button,open}=a;
 open('<div class="spread"><h3>Shell Hall • LIVE</h3><strong id="hits">0 / 6</strong></div><canvas id="band" width="480" height="206"></canvas><p id="cue"></p><div class="choices"></div><progress id="beat" value="0" max="3"></progress><div id="leaveBand"></div>',true);
 const get=id=>document.getElementById(id),canvas=get('band'),g=canvas.getContext('2d'),keys=[];
 let rehearsed=a.s.flags[3].rehearsed;const show=()=>rehearsed;
 let time=0,frame=0,hits=0,index=-1,answered=false,active=true;
 function hit(j){
  if(!active||answered||index<0)return;
  const correct=j===cues[index][0];
  if(correct){hits++;get('hits').textContent=hits+' / 6';answered=true}
  get('cue').textContent=correct?['The crab goes wild!','A window cracks.','Nice catch!','HONK!','The audience ducks.','Standing ovation!'][index]:'Oops! '+cues[index][1];
 }
 for(const [j,name] of ['Percy','Pearl','Mabel'].entries())keys.push(button(card.querySelector('.choices'),name,()=>hit(j)));
 const music=a.play('./concert.m4a');
 function end(){
  if(!active)return;
  active=false;
  if(hits>=(show()?2:4))done(hits);
  else{
   rehearsed=true;if(a.s.stage===3)a.change({set:{rehearsed:true}});
   a.say('One more rehearsal','The drum got stage fright. Try again and cue at least two musicians. This time they’ll wave for help.',[['Try again',()=>performance(a,done),'hot'],['Back to the village',a.close]],'crab');
  }
 }
 function tick(now){
  if(!active||get('band')!==canvas)return;
  const dt=frame&&!document.hidden?Math.min(.55,(now-frame)/1000):0;frame=now;
  time=Math.max(time+dt,music?.currentTime||0);
  const at=Math.floor(time/3);
  if(at>=6||music?.ended){end();return}
  if(index!==at){
   index=at;answered=false;get('cue').textContent=cues[at][1];
   keys.forEach((k,j)=>k.className=show()&&j===cues[at][0]?'hot':'');
  }
  get('beat').value=3-time%3;band(g,time,cues[at][0]);
  requestAnimationFrame(tick);
 }
 button(get('leaveBand'),'Leave stage',()=>{active=false;a.close()});
 requestAnimationFrame(tick);
}
const goals=[
 ['pearl','Meet Princess Pearl','Swim to the shell stage in the pink cavern. Someone has put earplugs on the statues.'],
 ['percy','Recruit the drummer','Percy lives above the wreck in Crystal Gate.'],
 ['bandage','Mend Percy’s drum','Fetch the lost drum skin from the drain with Pickle.'],
 ['percy','Fit the drum skin','Return to Percy. Pull the two opposite straps, then the short middle one.'],
 ['mabel','Find the horn player','Mabel is asleep in Amethyst Hall. Wake her gently.'],
 ['horn','Unblock the horn','Swim close to the mouthpiece and press Boost. The burst will clear the seaweed.'],
 ['pearl','Conduct the band','Head back to Pearl. Tap each musician when the spotlight lands on them.'],
 ['pearl','Reveal the missing seat','Use Shell at the stage to discover a message.']
];
export function villageScene(a){
 const {s,put,say,next,advance,change,refresh,close,pet,toast}=a;
 const step=s.flags[3].step;
 const stageX=2910,stageY=2620;
 const fix=(i=0,first='')=>{
  const pick=id=>{
   if((i===0&&id==='middle')||(i===1&&(id===first||id==='middle'))||(i===2&&id!=='middle')){
    return say('Boing!','The strap flies off and slaps Percy on the bottom. Try the two ends first.',['Refit the straps',()=>fix()],'crab');
   }
   if(i===2)return say('Percy','It works! Hear that? That’s the sound of everyone in my building moving out. Find Mabel in Amethyst Hall.',['Recruit Percy',()=>advance({set:{step:4},take:['Drum skin'],give:['Percy’s drum']})],'crab');
   fix(i+1,id);
  };
  say('The loose drum',i===0?'Pull the two ends tight before you fasten the short middle strap.':i===1?'The '+first+' end is tight. Pull the opposite side.':'Now fasten the short strap.',[['Left end',()=>pick('left')],['Middle',()=>pick('middle')],['Right end',()=>pick('right')]],'crab');
 };
 function finale(hits){
  if(hits===6)a.secret('Six perfect entrances');
  if(step>=7)return say('Encore!','The audience has thrown flowers. Three are still in their pots.\n\n'+hits+' / 6 cues',null,'octopus');
  change({set:{step:7},take:['Percy’s drum','Mabel’s horn'],give:['Echo shell'],next:4});
  refresh();say('Princess Pearl','We did it! Only one window broke. And that was underwater.\n\nTake my Echo shell. Use it by the stage. Someone has been saving a seat for years.',['Take a bow',close]);
 }
 const start=()=>performance(a,finale);
 function pearl(){
  if(step===0)return say('Princess Pearl','My audience wants a refund. The concert is free. Can you help me hire a band?',['Who do we need?',()=>say('Princess Pearl','Percy plays the drum in Crystal Gate. Mabel plays the horn. And I will sing until the glass breaks. Again.',['Find Percy',()=>next(1)])]);
  if(step>=6)return say('Princess Pearl','You conduct! Tap Percy, Pearl or Mabel when the spotlight moves. Get '+(s.flags[3].rehearsed?2:4)+' out of six cues. Watch out for flying instruments.',[['Start concert',start,'hot'],['Not yet',close]],null,'pigfish|I love to dance!');
  say('Princess Pearl','One, two, three, FOOOOOUR!\n\nA little cloud of dust falls from the roof.');
 }
 put('pearl','Pearl',stageX,stageY,null,132,pearl);
 put('percy','Percy',1140,815,'crab',112,()=>{
  if(step===1)return say('Percy','I’m the best drummer in town. I’m also the only drummer in town. My drum skin went down the drain.',['Find the drain',()=>next(2)],'crab');
  if(step===3)return fix();
  say('Percy',step>=4?'I have a fan club! It’s Mum. She made a badge.':'Can’t talk. Counting to four. One, two, three… Oh, bother.',null,'crab');
 });
 const drain={x:931,y:662,len:147,hint:'The round drum skin is caught in the drain. Can Pickle bring it back?',done:()=>advance({set:{step:3},give:['Drum skin']})};
 if(step===2)put('bandage','Drain',drain.x,drain.y,null,75,()=>pet.orders(drain));
 put('mabel','Mabel',2630,1420,'octopus',154,()=>{
  if(step!==4)return say('Mabel','I only play one instrument. I need the other seven arms for snacks.',null,'octopus');
  const wake=()=>say('Mabel','Zzz… I look after this cave. It is a lovely place for a nap.',[
   ['BANG THE DRUM!',()=>say('Mabel','Now all eight of my elbows are awake. Please try that again, politely.',['Whisper',wake],'octopus','octopus|That is no way to speak to me! Say sorry first.')],
   ['Excuse me, Mabel.',()=>say('Mabel','My horn is stuffed with seaweed. Can you blow it out? Swim close, then use that terrible bean trick.',['Find the horn',()=>next(5)],'octopus','octopus|All right. What do you need?'),'hot']
  ],'octopus','octopus|I look after this cave. It is a lovely place for a nap.');
  wake();
 },{mode:step===4?'sleep':'idle'});
 const hx=2330,hy=1230;
 if(step===5)put('horn','Horn',hx,hy,null,95,()=>toast('Use Boost here to blow out the seaweed.'));
 if(step>=7&&!s.secrets.includes('A ticket for two'))put('seat','Empty seat',2790,2490,'letter',52,()=>{
  a.secret('A ticket for two');say('A faded ticket','“Two seats. One for me. One for my big sister.”\n\nSomeone has drawn three little bubbles on the back.');
 },{echo:true,hidden:true});
 return {goal:goals[step],hole:step===2?drain:null,
  update(){
   if(step===5&&a.fast&&Math.hypot(a.x-hx,a.y-hy)<138){
    advance({set:{step:6},give:['Mabel’s horn']});
    say('HONNNNNK!','A ball of seaweed shoots out. It has a face. It apologises and asks for a front-row seat.',['Return to the stage',close],'octopus');
   }
  },
  draw(g,t,visible){
   if(visible(stageX,stageY,210)){
    singer(g,stageX,stageY,138,t,true);
    if(step>=6){picture(g,'crab',2780,2640,90,t,'cheer');picture(g,'octopus',3040,2640,109,t,'wave')}
   }
   if(step===2)pipe(g,931,662,147,t);
   if(step===5){
    g.save();g.translate(hx,hy);g.strokeStyle='#f3bd6c';g.lineWidth=17;g.beginPath();g.arc(-4,0,30,0,5.7);g.stroke();
    g.fillStyle='#ffd779';g.beginPath();g.moveTo(19,-17);g.lineTo(34,-55);g.lineTo(64,-24);g.fill();
    for(let i=0;i<5;i++)circle(g,42+Math.cos(i*4)*13,-42+Math.sin(t*3+i)*8,11,'#6baf79');
    g.restore();
   }
  }};
}
