import {circle,picture} from './tides-art.js';
export const egg={title:'The Thing That Hatched',reward:'Pickle',initial:{step:0}};

// Pickle and his mother share a silhouette. Articulate the fins, eye stalks
// and tail in the cave render pass, at the size they occupy on screen.
export function critter(g,x,y,size,t,left=false,mum=false){
 g.save();g.translate(x,y);g.scale((left?-1:1)*size/100,size/100);
 const skin=mum?'#8362a7':'#91d66b',ink='#23334a',spot=mum?'#efa9dc':'#f2db75';
 const oval=(x,y,w,h,col,rot=0)=>{
  g.fillStyle=col;g.strokeStyle=ink;g.lineWidth=2.4;g.beginPath();g.ellipse(x,y,w,h,rot,0,6.29);g.fill();g.stroke();
 };
 const flap=Math.sin(t*(mum?4:9));
 for(const k of [-1,1]){
  oval(-35,k*11,19,10,spot,-k*(.55+.18*flap));
  oval(-2,k*25,17,7,skin,k*(.4+.36*flap));
 }
 oval(2,0,35,27,skin);oval(12,9,24,14,mum?'#d3b4e9':'#d4f698');
 for(let j=0;j<3;j++)circle(g,-22+j*7,-7+Math.sin(j*6)*6,4-j*.6,spot);
 for(let j=0;j<2;j++){
  const xx=j*19,yy=-25+2*Math.cos(t*4+j);
  oval(xx,yy,12,14,'#fff8df');circle(g,xx+4,yy,5.6,ink);circle(g,xx+6,yy-2,2,'white');
 }
 oval(30,3,12,7,spot,.2);circle(g,31,2,1.8,ink);
 g.strokeStyle=ink;g.lineWidth=2.6;g.beginPath();g.moveTo(12,8);g.quadraticCurveTo(16,18+2*flap,28,12);g.stroke();
 if(mum){
  oval(13,-39,17,6,'#694983');oval(13,-45,13,7,'#bd92d8');circle(g,23,-45,5,spot);
 }
 g.restore();
}
export function pipe(g,x,y,len,t){
 g.save();g.translate(x,y);
 const fill=g.createLinearGradient(0,-18,0,18);
 fill.addColorStop(0,'#335663');fill.addColorStop(.4,'#8ccec3');fill.addColorStop(.95,'#1b4659');
 g.fillStyle=fill;g.fillRect(0,-18,len,36);
 for(let i=12;i<len;i+=27){
  g.fillStyle='#15374e';g.fillRect(i,-19,8,38);g.fillStyle='#dfab67';g.fillRect(i,-15,6,28);
 }
 circle(g,len,0,25,'#f1bc70');circle(g,len,0,19,'#102d43');circle(g,0,0,26,'#649996');circle(g,0,0,20,'#092032');
 for(let i=0;i<5;i++)circle(g,i*7-12,-(t*20+i*13)%66,3,'#c5f4ef70');g.restore();
}
export function companion(a){
 let x=a.x,y=a.y,mode='Follow',trip=null,side=false;
 if(a.s.stage===2&&a.s.flags[2].step===4){x=3810;y=950;mode='Stay'}
 function follow(){mode='Follow';trip=null}
 function fetch(hole){
  if(trip)return;
  if(!hole||Math.hypot(a.x-hole.x,a.y-hole.y)>145){a.toast('Swim up to a small pipe first.');return}
  mode='Fetch';trip={hole,start:a.time};a.toast('Go, Pickle!');
 }
 function orders(hole){
  if(trip)return;
  const doIt=(name,run)=>[name,()=>{a.close();run()}];
  a.say('Pickle',hole?.hint||'One eye watches you. The other watches your lunch. What should he do?',[
   doIt('Follow me',()=>{follow();hole?.follow?.();a.toast('Pickle follows you.')}),
   doIt('Stay here',()=>{mode='Stay';x=hole?.pad?.x??a.x;y=hole?.pad?.y??a.y;hole?.stay?.();a.toast('Pickle stays put.')}),
   doIt('Fetch!',()=>fetch(hole)),['Back',a.close]
  ]);
 }
 function draw(g,t){
  if(!a.has('Pickle'))return;
  const size=trip?28:51;
  critter(g,x,y+Math.sin(t*5)*5,size,t,side);
  if(a.s.secrets.includes('A very tiny top hat')){
   g.fillStyle='#13182c';g.fillRect(x-8,y-21,16,4);g.fillRect(x-5,y-29,10,10);g.fillStyle='#fdc577';g.fillRect(x-5,y-24,10,3);
  }
  if(trip&&t-trip.start>1)picture(g,'key',x+4,y+13,26);
 }
 function update(dt,t){
  if(!a.has('Pickle'))return;
  if(trip){
   const {hole,start}=trip,k=Math.min(1,(t-start)/2);
   x=hole.x+Math.sin(k*Math.PI)*hole.len;y=hole.y;side=k>.5;
   if(k===1){follow();hole.done()}
  }else if(mode==='Follow'){
   const d=Math.hypot(a.x-x,a.y-y);
   if(d>500){x=a.x-52;y=a.y}
   if(d>58){
    if(Math.abs(a.x-x)>6)side=a.x<x;
    x+=(a.x-x)*Math.min(1,dt*6);y+=(a.y-y)*Math.min(1,dt*6);
   }
  }
 }
 return {orders,update,draw,follow,get busy(){return !!trip}};
}
const goals=[
 ['nest','Trace the spoon to the nest','East of Amethyst Hall, use Detect among the eggs. The silver spoon rattles nearby.'],
 ['egg','Tap the egg with the spoon','A small green egg is humming. Find the shining crack.'],
 ['warm','Warm the egg','Swim through the two warm gold bubbles. Blue bubbles cool the egg.'],
 ['plate','Teach Pickle to stay','Swim to the gold pad. Tell Pickle to stay on it to hold the grate open.'],
 ['pipe','Send Pickle into the pipe','Open the little pipe. Ask Pickle to fetch the latch key.'],
 ['mum','Bring Pickle with you','Ask him to follow you out of the nest.'],
 ['shelter','Outswim Mum!','Follow the narrow tunnel west to the hiding place. Tap Boost to pull ahead.'],
 ['cache','Explore with Pickle','Try the tiny pipe in Crystal Gate. Use Pickle to fetch its treasure.']
];
export function nestScene(a){
 const {s,say,put,close,next,change,advance,toast,refresh,warp,pet}=a;
 const f=s.flags[2],step=f.step,heat=f.heat||0;
 let flight=0;
 function hatch(){
  say('A very small sneeze','The egg cracks. A tiny face pops out. Then a second face. No, wait. His eyes just point in different directions.',[
   ['Hello, Pickle!',()=>{advance({set:{step:3},take:['Silver spoon'],give:['Pickle']});pet.follow()}]
  ],null,'pigfish|Hello there!');
 }
 const X=3930,Y=840;
 if(step===0){
  put('nest','Nest',X,Y,null,120,()=>toast('Press Detect near the eggs.'),{landmark:true});
  put('egg','Rattling egg',X+55,Y+43,null,84,inspect,{hidden:true,egg:true});
 }else if(step===1)put('egg','Rattling egg',X+55,Y+43,null,84,inspect);
 function inspect(){
  say('Knock, knock, knock','Three tiny taps. The spoon fits a dent in the shell perfectly. Something inside taps back.',['Tap three times',()=>say('A label on the spoon','“Keep warm. Two gold bubbles. No cold baths.”\n\nThe egg attaches itself to your tail.',['Find warm water',()=>next(2)],'crab')]);
 }
 if(step===2){
  const locations=[[3800,750],[4060,910],[3840,961],[4050,740]];
  locations.forEach(([x,y],j)=>{
   if(j<heat)return;
   const warm=j<2;
   put('bubble'+j,warm?'Warm':'Cold',x,y,null,62,()=>{
    if(!warm){
     if(heat){advance({set:{heat:0}});toast('Brr! Find two warm bubbles again.')}
     else toast('Too cold! Try the gold bubbles.');
     return;
    }
    if(heat===0){advance({set:{heat:1}});toast('One warm bubble left!')}
    else hatch();
   },{pickup:warm,radius:50,noLabel:true});
  });
 }
 const plate={x:3810,y:950,pad:{x:3810,y:950},hint:'The grate springs shut as soon as you leave this pad. Can Pickle keep it down?',stay:()=>next(4)};
 const pipeTask={x:3950,y:812,len:177,follow:()=>next(3),hint:'Only Pickle fits. We need the key at the far end.',done:()=>advance({set:{step:5},give:['Tiny latch key']})};
 const reunion={hint:'The cave is shaking. Take Pickle with you!',follow:()=>{
  say('Muuuuuum!','The biggest mouth in the ocean opens behind you. Swim west through the little tunnel! Use Boost and reach the shelter.',['Swim!',()=>{warp(3810,840);advance({set:{step:6},take:['Tiny latch key']})}]);
 }};
 const hole=step===3?plate:step===4?pipeTask:step===5?reunion:null;
 if(step===3)put('plate','Gold pad',plate.x,plate.y,null,68,()=>pet.orders(plate));
 if(step===4)put('pipe','Small pipe',pipeTask.x,pipeTask.y,null,66,()=>pet.orders(pipeTask));
 if(step===5)put('mum','Pickle',3870,810,null,58,()=>pet.orders(reunion));
 if(step===6){
  put('shelter','Shelter',2770,1240,null,98,()=>{
   say('A voice in the tunnel','“PICKLE! YOU FORGOT YOUR LUNCH!”\n\nShe slides a tiny sandwich through the gap. It has the crusts cut off.',['Thank you, Mrs Pickle',()=>{
    change({set:{step:7},give:['Tiny sandwich'],next:3});refresh();
    say('Mrs Pickle','He can travel with you. If you see my sister under the city, tell her the concert is tonight. We’ve kept her seat.',['Keep Pickle',close]);
   }]);
  },{pickup:true,radius:112});
 }
 let optional=null;
 if(s.stage>2&&!s.secrets.includes('A very tiny top hat')){
  const hat={x:878,y:795,len:145,hint:'There’s a hat in this pipe. It is too small even for a shrimp.',done:()=>{a.secret('A very tiny top hat');refresh();say('Pickle’s first hat','It fits his left eye. The right eye is furious.')}};
  optional=hat;put('cache','Hat pipe',hat.x,hat.y,null,70,()=>pet.orders(hat));
 }
 return {goal:step===7&&!optional?['','Explore the caverns','Use Detect near the villages and hunt for hidden treasures.']:goals[step],hole:hole||optional,
  scan(){
   if(step===0&&Math.hypot(a.x-X,a.y-Y)<420){
    next(1);toast('The spoon rattles! Tap the egg.');return true;
   }
  },
  zoom:(w,h)=>step===2?Math.max(.5,Math.min(1.1,w/530,h/545)):null,
  update(dt,t){

   if(step!==6)return;
   flight+=dt;
   if(flight>(f.retry?17:10)){
    say('Gulp!','Mum scoops you up for a very wet kiss. Her giant sneeze blows you back to the nest. Try the west tunnel again.',['Try again',()=>{warp(3810,840);advance({set:{retry:true}})}]);
   }
  },
  draw(g,t,visible){
   if(step<2&&visible(X,Y,300)){
    g.save();g.translate(X+55,Y+43);g.rotate(Math.sin(t*5)*.1);
    g.fillStyle='#caed9f';g.beginPath();g.ellipse(0,0,31,41,0,0,6.29);g.fill();
    for(let i=0;i<4;i++)circle(g,Math.sin(i*9)*17,i*12-20,5,'#82bb85');
    if(step===1){g.strokeStyle='#4c775b';g.lineWidth=5;g.beginPath();g.moveTo(-17,-32);g.lineTo(4,-12);g.lineTo(-6,6);g.lineTo(16,29);g.stroke()}g.restore();
   }
   if(step===2){
    circle(g,a.x-28,a.y+26,18,heat?'#fed382':'#d8e8b1');
    for(const [j,[x,y]] of [[3800,750],[4060,910],[3840,961],[4050,740]].entries()){
     if(j<heat)continue;
     const r=33+Math.sin(t*4+j)*3;
     circle(g,x,y,r,j<2?'#ffe395':'#5fbfef');circle(g,x,y,r-4,j<2?'#ca7331':'#2c7bb2');
     circle(g,x-8,y-10,7,'#ffffffcc');
    }
   }
   if(step===3||step===4){
    circle(g,3810,950,41,'#a16e41');circle(g,3810,950,32,step===3?'#ffe396':'#87e3b2');
    pipe(g,3950,812,177,t);picture(g,'key',4127,812,44);
   }
   if(step===5||step===6){
    const reach=step===5?310:Math.max(85,315-flight*(f.retry?13:22));
    critter(g,(step===5?3910:a.x)+reach,step===5?820:a.y-30,325+Math.cos(t*4)*12,t,true,true);
   }
   if(step===6)circle(g,2770,1240,62,'#a9fff760');
   if(s.stage>2&&!s.secrets.includes('A very tiny top hat')&&visible(920,795,220))pipe(g,878,795,145,t);
  },
  overlay(g,t,w,h){
   if(step===6){
    g.fillStyle='#162939';g.fillRect(w*.2,h-90,w*.6,10);g.fillStyle='#ffa283';
    g.fillRect(w*.2,h-90,w*.6*Math.max(0,1-flight/(f.retry?17:10)),10);
   }
  }};
}
