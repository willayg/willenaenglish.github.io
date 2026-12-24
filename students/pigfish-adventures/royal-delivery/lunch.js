import {royalPalaceArt} from '../mission/assets/royal-palace-art.js';
import {PIGFISH_ART} from '../../free-talking-genius/character-art.js';
import {circle} from './tides-art.js?v=2';

export const lunch={title:'The King’s Missing Lunch',reward:'Fart boost',initial:{step:0}};
const goals=[
 ['king','Visit the Turtle King','Tap the palace gate or the gold button. Tap open water to swim.'],
 ['tin','Inspect the picnic spot','The King left his lunch east of the palace. Look for the letter on the sand.'],
 ['guard','Question the guard','Someone stamped a royal seal on a greasy napkin. The guard patrols above it.'],
 ['otto','Ask the octopus','Find Mabel above the reef. Ask about the sock the guard heard about.'],
 ['cases','Below yellow, right of red','Mabel saw a box below the yellow one, to the right of the red one. Swim to it.'],
 ['snap','Catch Snap and his bun','Tap where Snap is going. Touch him or get close and grab him.'],
 ['nip','Catch Nip and the beans','Cut him off on the bend. Catch him before he burps again.'],
 ['king','Take the lunch home','The basket is full. Return to the Turtle King in the west.'],
 ['duck','Try your fart boost','Press Boost, then swim. Find the three secret pearls. Look above the yellow box, below the eastern kelp and near the surface.']
];
export function lunchScene(a){
 const {s,put,say,change,next,has,toast,secret}=a;
 const f=s.flags[0],step=f.step;
 const palace='<div class="postcard">'+royalPalaceArt+'<canvas width="240" height="240"></canvas>'+PIGFISH_ART.replace('<svg ','<svg style="position:absolute;left:20%;top:52%;width:16%;height:auto" ')+'</div>';
 function king(){
  const royal=(text,choices,clip)=>say('Turtle King',text,choices,'king',clip,palace);
  if(step===0)return royal('Someone stole my bean burger! I ordered it extra large. Now it’s extra missing.',[
   ['Did you check under your crown?',()=>royal('Yes. Three chips and a small, very surprised shrimp. I ate the chips.',['Where did you last see it?',begin])],
   ['I’ll investigate!',begin,'hot']
  ],'king|Hello, Pigfish!');
  if(step===7)return royal('My lunch! Wait. Is that a note in the bun?',['Read the note',()=>say('A soggy note','“To the person knocking under the sea. We heard you. We thought you might be hungry.”\nSigned, Snap and Nip.',[
   ['Share the burger',()=>finish(true),'hot'],['Return it to the King',()=>finish(false)]
  ],'crab')],'king|Hello! Have you brought something for me?');
  royal(step>=8?(f.shared?'The crabs opened a café. I am their biggest customer. In several ways.':'I saved a bun for whoever is knocking. That is why I am sitting on it.'):step>=5?'The little thieves run in loops. Swim to where they’re going!':'I am wasting away. At this rate I’ll be a medium by Tuesday.',['Back to the reef',a.close]);
  function begin(){
   royal('East of my palace, on the picnic blanket. Look for crumbs. And please hurry. I’ve started looking at the furniture.',['Follow the crumbs',()=>next(1)]);
  }
  function finish(shared){
   change({set:{step:8,shared},give:['Fart boost'],take:['Royal bun','Tin of beans'],next:1});
   royal(shared?'A royal picnic for four! You take the last bean, Pigfish. Just don’t point your tail at the—':'I’ll split it with the crabs. Here, have one bean. What’s the worst that could—',['Eat the bean',()=>{
    a.close();a.refresh();a.boost();a.go({x:1290,y:2460});
    toast('PRRRRRT!   •   Fart boost unlocked',3);
    a.after(1.4,()=>say('Lunch delivered','The King’s wig lands on a sea cucumber. It is immediately elected mayor.\n\nBoost gives you a burst of speed. Try it while swimming.',['Go exploring',a.close],'king'));
   }]);
  }
 }
 const guard=()=>say('Sergeant Pinch',step===2?'I saw two crabs running sideways. Suspicious! I ran after them. Sideways. In the wrong direction.':'I have my eyes on you. Well, one. The other is on a sandwich.',step!==2?null:[
  ['What did they drop?',()=>say('Sergeant Pinch','A pink sock! Mabel, the octopus, followed the smell. Look above the reef.',['Find Mabel',()=>a.advance({set:{step:3},give:['Pink sock']})],'guard','narrator|A rather smelly sock.')],
  ['You’re a crab too.',()=>say('Sergeant Pinch','That information is classified.',['Ask about the evidence',guard],'guard')]
 ],'guard');
 const otto=()=>say('Mabel',step===3?'I saw them hide a box. Eight arms, eight pairs of glasses, still no idea what colour it was.':'I knit socks for pirates. I used to knit gloves for myself. It took all winter.',step!==3?null:[
  ['Where was the box?',()=>say('Mabel','Below the yellow box. To the right of the red one. The other two are full of… well, you’ll see.',['Go to the boxes',()=>next(4)],'octopus')],
  ['Whose sock is this?',()=>say('Mabel','Captain Redfin’s. I put his name on it. Then he put his foot in it. Big mistake.',['Ask about the box',otto],'octopus','pigfish|Phew! That sock smells!')]
 ],'octopus','octopus|Oh! Hello. What do you want?');
 const box=color=>()=>{
  if(step!==4)return say('Fishy luggage',step<4?'A brass label reads “Ask Mabel before opening.”':'Something has eaten the instructions.');
  if(color==='blue')return say('Snap & Nip','Nobody move! Especially us. We are definitely ordinary sandwiches.\n\n…RUN!',['Chase the crabs',()=>{next(5);toast('Tap ahead of Snap. Grab him up close!',4)}],'crab');
  secret(color==='yellow'?'A duck in a diving suit':'The King’s emergency moustache');
  say(color==='yellow'?'Quack.':'A spare moustache',color==='yellow'?'A rubber duck is trying to get out of the bath. He is having a terrible time. Look lower.':'It curls around your nose and whispers, “A little farther right, old chap.”',null,color==='yellow'?'duck':'king');
 };
 put('king','Palace',260,2585,null,116,king);
 put('tin','Picnic',915,2790,'letter',59,()=>say('The picnic blanket',step===1?'Claw prints. A bean. A napkin marked “CONFIDENTIAL”. On the back, “Ask the guard.”':'The napkin has a bite taken out of it. Even the evidence is delicious.',step===1?['Follow the claw prints',()=>next(2)]:null,'guard'));
 put('guard','Guard',1300,2480,'guard',115,guard);
 put('otto','Mabel',1790,2030,'octopus',150,otto);
 if(step===4)put('cases','Boxes',2390,2010,null,1,()=>toast('Tap a box below yellow and right of red.'),{noLabel:true,landmark:true});
 put('red','Red',2250,2160,'box-red',86,box('red'));
 put('yellow','Yellow',2550,1820,'box-yellow',86,box('yellow'));
 put('blue','Blue',2550,2160,'box-blue',86,box('blue'));
 put('duck','Duck',3150,1280,'duck',64,()=>{secret('Admiral Quack');say('Admiral Quack','Please turn off the tap. My bath is overflowing.',null,'duck')});
 for(const [id,x,y,name] of [['hush',2510,1440,'Whisper pearl'],['kelp',3590,2790,'Kelp pearl'],['foam',1180,330,'Foam pearl']]){
  if(!s.secrets.includes(name))put(id,'Pearl',x,y,'pearl',44,o=>{secret(name);toast('Found the '+name+'!');o.hidden=true},{pickup:true,collect:true});
 }
 if(step>=5)for(const [id,label,x,y,n] of [['snap','Snap',2910,2060,5],['nip','Nip',3620,2470,6]]){
  if(step>n){
   put(id,label,x,y+180,'crab',84,()=>say(label,step>=8?'Today’s special? Bean soup. Served with a very long straw.':'Put your ear to the sand. Hear the knocking?',null,'crab'));continue;
  }
  if(step!==n)continue;
  put(id,label,x,y,'crab',97,()=>say(label,n===5?'All right! Here’s the bun. We were taking lunch to a friend. Nip has the beans. Follow the bubbles!':'We heard someone knocking under the city. Three knocks every night. A very BIG someone. Please read our note.',[n===5?'After Nip!':'Take the beans',()=>a.advance({give:[n===5?'Royal bun':'Tin of beans'],set:{step:n+1}})],'crab'),{
   pickup:true,radius:65,chase:true,mode:'walk',move(o,t){
    const r=t*(n===5?1.46:1.7);
    o.x=x+Math.sin(r)*215;o.y=y+Math.cos(r*(n===5?1:2))*111;
   }
  });
 }
 if(step===0)put('post','Pip',628,2500,'crab',102,()=>say('Pip, royal post','Urgent letter! “Dear Pigfish, HELP. Bring a magnifying glass. And a bun.”\nIt’s from the King. Tap the gold button to swim to him.',null,'crab','messenger|Hello, Pigfish! I have a letter for you.'));
 return {goal:goals[step],draw(g,t,visible){
  if(visible(915,2790,175)){
   g.save();g.translate(915,2826);g.transform(1,.06,-.42,.6,0,0);
   for(let i=0;i<8;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#ef896e':'#ffdeb2';g.fillRect(i*24-96,j*24-48,24,24)}
   g.restore();
  }
  for(let i=0;i<22;i++){
   const x=402+i*24,y=2660+i*6+Math.sin(i*.58)*27;
   if(visible(x,y,20))circle(g,x,y+Math.sin(t*2+i)*3,3+i%4,i%2?'#e5a960':'#ffdc8e');
  }
 }};
}
