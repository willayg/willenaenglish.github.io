// Declarative mission content. Conditions and actions are interpreted by the shared engine.
export const mission={id:'01',title:'The Missing Crown',stages:[
{id:'home',name:'Pigfish’s house',intro:'This is Pigfish. Pigfish is sleeping. Again.',initial:{sleeping:true},actors:[{id:'messenger',x:76,y:65,when:'doorOpen'}],objects:[{id:'door',x:79.5,y:48.1,size:19,height:56,unless:'doorOpen'},{id:'letter',x:64,y:65,size:10,when:'doorOpen'}],rules:[
{id:'wake',p:'wake up|wake|stop sleeping|get up|open your eyes',set:{sleeping:false},line:'Good morning. Oh! Someone is at the door.',anim:'wake'},
{id:'door',p:'open door|answer door|let (him|crab) in',need:['!sleeping'],set:{doorOpen:true},line:'Hello, Pigfish! I have a letter for you.',speaker:'messenger',anim:'door',target:'door'},
{id:'takeLetter',p:'(take|get|pick up|collect|grab|accept) letter|take it',need:['doorOpen'],give:['letter'],line:'A letter from the King! Read it.',anim:'take',target:'letter'},
{id:'readLetter',p:'read letter|read it|read',need:['has:letter'],set:{read:true},line:'Help! I cannot find my crown. Please find it!',speaker:'king',anim:'read'},
{id:'leave',p:'(lets |let us )?go|go outside|leave|go out|start adventure|swim away|go forward|start swimming|go on|go now',need:['read'],next:1,line:'Off we go!',anim:'travel'}],hints:[['sleeping','He is asleep. What can you say?'],['!doorOpen','Someone is knocking at the door.'],['!has:letter','The crab has something for you.'],['!read','What does the letter say?'],['read','Time to go!']]},
{id:'kelp',name:'The kelp forest',intro:'Look at those boxes. The key is in the small blue box.',actors:[],objects:[{id:'box-red',x:24,y:72,size:20},{id:'box-blue',x:51,y:74,size:13},{id:'box-yellow',x:77,y:72,size:17},{id:'duck',x:24,y:60,size:10,when:'openRed'},{id:'key',x:51,y:64,size:8,when:'openBlue'},{id:'sock',x:77,y:60,size:10,when:'openYellow'}],rules:[
{id:'red',p:'open (big |large )?red (box|chest)|open (big|large) (box|chest)',set:{openRed:true},line:'A rubber duck. Of course.',anim:'open',target:'box-red'},
{id:'blue',p:'open (small |little )?blue (box|chest)|open (small|little) (box|chest)',set:{openBlue:true},line:'There it is! A golden key.',anim:'open',target:'box-blue'},
{id:'yellow',p:'open (medium |middle )?yellow (box|chest)|open medium (box|chest)',set:{openYellow:true},line:'A rather smelly sock.',anim:'open',target:'box-yellow'},
{id:'takeDuck',p:'(take|get|pick up|collect|grab) (rubber )?duck',need:['openRed'],give:['duck'],line:'Squeak!',anim:'take',target:'duck'},
{id:'takeKey',p:'(take|get|pick up|collect|grab) (golden )?key',need:['openBlue'],give:['key'],line:'That may be useful.',anim:'take',target:'key'},
{id:'takeSock',p:'(take|get|pick up|collect|grab) (smelly )?sock',need:['openYellow'],give:['sock'],line:'Hold your nose.',anim:'take',target:'sock'},
{id:'leave',p:'(lets |let us )?go|go on|continue|find (another|next) (box|place)|go to (ship|shipwreck|sunken ship)|swim away|go forward',need:['has:key'],next:2,line:'On we go.',anim:'travel'}],hints:[['!openBlue','Which box is small and blue?'],['!has:key','You can take the key.'],['!openYellow','Have you looked inside the other boxes?'],['!has:sock','Something inside a box might be useful later.'],['has:key','Ready to explore somewhere else?']]},
{id:'ship',name:'The sunken ship',intro:'Oh. A pirate. He is only wearing one sock.',actors:[{id:'pirate',x:73,y:60}],objects:[{id:'map',x:66,y:72,size:11,when:'friend'}],rules:[
{id:'giveSock',p:'give (pirate|crab|him) (your )?sock|give (your )?sock to (pirate|crab|him)|offer sock|give it to (him|pirate)',need:['has:sock'],take:['sock'],set:{friend:true},line:'A sock! Thank you. Here is a map.',speaker:'pirate',anim:'give'},
{id:'talk',p:'talk to (pirate|crab)|ask (pirate|crab)( .+)?|hello pirate|can i come in|let me in|say hello to (pirate|crab)',line:'I need my other sock!',speaker:'pirate'},
{id:'takeMap',p:'(take|get|pick up|collect|grab|read|look at) map|take it',need:['friend'],give:['map'],line:'The map shows a cave.',anim:'take',target:'map'},
{id:'goBack',p:'go back|go to (kelp forest|forest)|find sock|go back to (kelp forest|forest)',next:1,line:'Back we go.',anim:'travel'},
{id:'giveDuck',p:'give (pirate|crab|him) (rubber )?duck|give (rubber )?duck to (pirate|crab|him)',need:['has:duck'],line:'A duck? I need a sock, not a duck!',speaker:'pirate',secret:'wrongGift'},
{id:'leave',p:'(lets |let us )?go|go on|continue|go to (magic )?cave|follow map|go inside|enter ship|swim away|go forward',need:['friend','has:map'],next:3,line:'Follow the map!',anim:'travel'}],hints:[['!friend','Look at the pirate. What is missing?'],['!has:map','He has a map for you.'],['friend','Where does the map lead?']]},
{id:'cave',name:'The magic cave',intro:'A big octopus is asleep. We need to get past him.',actors:[{id:'octopus',x:65,y:58,unless:'octopusAwake'}],objects:[{id:'door',x:76.5,y:49,size:24,height:57,unless:'doorOpen'},{id:'crown',x:80,y:61,size:12,when:'doorOpen'}],rules:[
{id:'wakeOctopus',p:'wake (up )?octopus|wake octopus up|wake up( octopus)?|tickle octopus|sing( song)?|fart|do fart|shout|make loud noise|say hello to octopus',set:{octopusAwake:true},line:'What?! Oh. Hello! I will move.',speaker:'octopus',anim:'wakeOctopus'},
{id:'unlock',p:'use (golden )?key( to (open|unlock) door)?|unlock door( with key)?|open door with key|put key in (door|lock)',need:['octopusAwake','has:key'],set:{doorOpen:true},line:'Click! The door is open.',anim:'door',target:'door'},
{id:'door',p:'open door|go inside|enter cave',need:['doorOpen'],line:'Look inside!',anim:'look'},
{id:'takeCrown',p:'(take|get|pick up|collect|grab) (golden )?crown|take it',need:['doorOpen'],give:['crown'],line:'There it is!',anim:'take',target:'crown'},
{id:'leave',p:'(lets |let us )?go|go on|continue|go to palace|go (back )?to king|return crown|swim away|go forward',need:['has:crown'],next:4,line:'To the palace!',anim:'travel'}],hints:[['!octopusAwake','How could you wake up the octopus?'],['!doorOpen','The door is locked. Do you have something that can open it?'],['!has:crown','Look inside the cave.'],['has:crown','Who needs that crown?']]},
{id:'palace',name:'The royal palace',intro:'At last. Here is the King.',actors:[{id:'king',x:73,y:55}],objects:[],rules:[
{id:'wear',p:'(wear|put on|try on) crown|be king',need:['has:crown'],secret:'royalTry',line:'That is not your crown, Pigfish!',anim:'king'},
{id:'bow',p:'bow|bow to king|say hello to king|greet king',line:'Hello, Pigfish!',speaker:'king',anim:'bow'},
{id:'finish',p:'give (king|him) (his |your )?crown|give (his )?crown (back )?to (king|him)|return (his )?crown( to king)?|give (it|him it)( back)?( to king)?',need:['has:crown'],take:['crown'],complete:true,line:'You found my crown! Thank you, Pigfish!',speaker:'king',anim:'celebrate'}],hints:[['has:crown','The King is waiting for something.']]}
],extraSecrets:{wrongGift:'Wrong present',royalTry:'A royal fitting',eatLetter:'Special post',sockHat:'Sock hat',duckSqueak:'Squeaky clean'}};

// Language intents are independent of grammar and word order.
const intents={"home":{"wake":{"verb":"wake","target":["self"]},"door":{"verb":"open","target":["door"]},"takeLetter":{"verb":"take","target":["letter"]},"readLetter":{"verb":"read","target":["letter"]}},"kelp":{"red":{"verb":"open","target":["box"],"qualifier":["red","large","big"]},"blue":{"verb":"open","target":["box"],"qualifier":["blue","small","little"]},"yellow":{"verb":"open","target":["box"],"qualifier":["yellow","medium","middle"]},"takeDuck":{"verb":"take","target":["duck"]},"takeKey":{"verb":"take","target":["key"]},"takeSock":{"verb":"take","target":["sock"]}},"ship":{"giveSock":{"verb":"give","target":["sock"],"recipient":["pirate","crab","him"]},"giveDuck":{"verb":"give","target":["duck"],"recipient":["pirate","crab","him"]},"takeMap":{"verb":"take","target":["map"]},"talk":{"verb":"talk","target":["pirate","crab"]}},"cave":{"wakeOctopus":{"verb":"wake","target":["octopus"]},"unlock":{"verb":"unlock","target":["door"],"tool":["key"]},"takeCrown":{"verb":"take","target":["crown"]}},"palace":{"finish":{"verb":"give","target":["crown"],"recipient":["king","him"]},"wear":{"verb":"wear","target":["crown"]},"bow":{"verb":"bow","target":["king"]}}};
for(const stage of mission.stages)for(const rule of stage.rules)if(intents[stage.id]?.[rule.id])rule.intent=intents[stage.id][rule.id];

// The final scene is data, not hard-coded into the shared game controller.
mission.finale={recipient:'king',reward:'crown',rewardX:69.5,rewardY:32,guests:['messenger','pirate','octopus'],thanks:'You found my crown! Thank you, Pigfish!',celebration:'Three cheers for Pigfish! Hip hip hooray!',closing:'You saved the day. Well done!'};

// In-world responses to questions; dialogue does not automatically solve puzzles.
const conversation={
 home:[
 {id:'whoDoor',p:'who(?:s| is) (?:there|at door|outside|knocking|it|that)|who there|who at door|who knocking|anybody there|anyone there|hello',need:['!sleeping','!doorOpen'],line:'It is me! I have a letter for you. Can you open the door?',speaker:'messenger'},
 {id:'whoVisitor',p:'who(?:s| is) (?:there|that|it)|who are you|who you|who there',need:['doorOpen'],line:'I am a messenger. I have a letter for you!',speaker:'messenger'},
 {id:'whatLetter',p:'what(?:s| is) (?:that|this|it|letter)|what is in letter|what does letter say|what letter',need:['doorOpen'],line:'A letter from the King. Take it and read it.',speaker:'messenger'},
 {id:'inviteVisitor',p:'come in|come inside|please come in',need:['!sleeping','!doorOpen'],line:'Hello! Can you open the door for me?',speaker:'messenger'}
 ],
 kelp:[{id:'askBoxes',p:'what(?:s| is) (?:in|inside) (?:box|boxes|chest|chests)|which box|where(?:s| is) key|where key|what box',line:'Have a look at the boxes. One of them has the key.',speaker:'narrator'}],
 ship:[{id:'askPirate',p:'who are you|who you|who(?:s| is) (?:that|there)|what (?:do you|you) want|what (?:do you|you) need|can we come in|why|why not',line:'I am a pirate. I am missing something!',speaker:'pirate'}],
 cave:[{id:'askCave',p:'who(?:s| is) (?:that|there)|what(?:s| is) (?:that|this)|why (?:is he|he is) sleeping|where(?:s| is) (?:crown|door)',line:'Look carefully. What is in our way?',speaker:'narrator'}],
 palace:[{id:'askKing',p:'who are you|who you|who(?:s| is) that|what (?:do you|you) want|what (?:do you|you) need',line:'Hello! Have you brought something for me?',speaker:'king'}]
};
for(const stage of mission.stages)stage.conversation=conversation[stage.id]||[];

// Natural phrasing observed during playtesting; no grammar assessment.
const home=mission.stages[0],kelp=mission.stages[1];
home.rules.find(r=>r.id==='door').p+='|come in|come inside|let (?:visitor|messenger) in|invite (?:him|crab|messenger) in';
home.conversation=home.conversation.filter(r=>r.id!=='inviteVisitor');
home.conversation.find(r=>r.id==='whoDoor').p+='|there who(?:s| is) there|who(?:s| is) there who is (?:this|that|it)|who is this';
home.rules.find(r=>r.id==='readLetter').p+='|open letter(?: and read (?:it|letter))?|read letter and open it|read and open letter|with letter';
home.rules.find(r=>r.id==='leave').p+='|(?:lets |let us )?(?:move|move on|go to (?:kingdom|king|palace)|help king|find (?:his )?crown|find crown for king|start quest)|time to go|time to leave|go help king';
for(const stage of mission.stages.slice(1,4)){stage.rules.find(r=>r.id==='leave').p+='|(?:lets |let us )?move(?: on)?|time to go|lets continue';}
home.promptOffers=[
 {line:'It is me! I have a letter for you. Can you open the door?',rule:'door'},
 {line:'Help! I cannot find my crown. Please find it!',rule:'leave'}
];

// Narrative dependencies and recovery are authored separately from the language engine.
mission.stages[2].recovery=[{need:['!friend','!has:sock'],line:'The pirate is missing a sock. Maybe it is back near those boxes. Shall we go back and look?'}];
mission.stages[2].promptOffers=[{line:mission.stages[2].recovery[0].line,rule:'goBack'}];

// Authored progressive clues, and replies to the narrator's own questions.
// Answers acknowledge knowledge; they do not silently move the player.
const [h,k,sh,c,pal]=mission.stages;
h.intro+=' You can talk to him.';
c.rules.find(r=>r.id==='leave').p+='|(?:lets |let us |how about we )?(?:go (?:and )?|swim (?:and )?)?(?:find|look for|visit|see) king|(?:lets |let us |how about we )?(?:go|head|swim) (?:back )?to (?:the )?palace';
h.guidance=[
 {need:['sleeping'],target:'pig',lines:['Pigfish is fast asleep.','He will listen when he wakes up.','Perhaps you could ask him to wake up.']},
 {need:['!doorOpen'],target:'door',lines:['Someone is knocking at the door.','The visitor is waiting outside.','The door needs to be opened.']},
 {need:['!has:letter'],target:'letter',lines:['The crab has something for you.','He is offering you a letter.','You can ask him to give it to you.']},
 {need:['!read'],lines:['What does the letter say?','Perhaps we should read the letter together.']},
 {need:['read'],lines:['The King needs help.','We can leave the house and look for the crown.']}
];
k.guidance=[
 {need:['!openBlue'],target:'box-blue',lines:['Which box is small and blue?','There is something useful inside the small blue box.','We could look inside it.']},
 {need:['!has:key'],target:'key',lines:['There is a key nearby.','A key might help us open something later.','We can put it in our bag.']},
 {need:['!openYellow'],target:'box-yellow',lines:['Have you looked inside the other boxes?','There is still a yellow box to explore.','Something in there may help us later.']},
 {need:['!has:sock'],target:'sock',lines:['There is something else we might need.','The sock could belong to someone.','We could take it with us.']},
 {need:['has:key'],lines:['Ready to explore somewhere else?','We can swim onward now.']}
];
sh.guidance=[
 {need:['!friend','!has:sock'],target:'pirate',lines:[sh.recovery[0].line,'We left some things near the boxes. Shall we go back?','The pirate needs his other sock. We can return to the forest.']},
 {need:['!friend'],target:'pirate',lines:['Look at the pirate. What is missing?','He has only one sock, and we have another.','Perhaps we could give it to him.']},
 {need:['!has:map'],target:'map',lines:['He has a map for you.','The pirate is offering us something to read.','The map will show us where to go.']},
 {need:['friend'],lines:['Where does the map lead?','The cave is our next destination.']}
];
c.guidance=[
 {need:['!octopusAwake'],target:'octopus',lines:['How could you wake up the octopus?','He is asleep, but he might hear us.','Perhaps we could make a noise or ask him to wake up.']},
 {need:['!doorOpen'],target:'door',lines:['The door is locked. Do you have something that can open it?','Look in our bag. What might fit the lock?','We have a key that could unlock this door.']},
 {need:['!has:crown'],target:'crown',lines:['Look inside the cave.','There is something shiny inside.','We can take it with us.']},
 {need:['has:crown'],lines:['Who needs that crown?','The King is waiting for his crown.','We can go back to the palace.']}
];
pal.guidance=[{need:['has:crown'],target:'king',lines:['The King is waiting for something.','We found something that belongs to him.','Perhaps we could give him his crown.']}];
function question(stage,line,p,reply,rule,need=[]){
 (stage.questions||=[]).push({line,answers:[{p,line:reply,need}]});
 if(rule)(stage.promptOffers||=[]).push({line:reply,rule});
}
question(k,'Which box is small and blue?','(?:the )?blue(?: (?:box|one|chest))?|(?:the )?(?:small|little) blue(?: (?:box|one|chest))?','Yes, the little blue one. Shall we open it?','blue',['!openBlue']);
question(sh,'Look at the pirate. What is missing?','(?:a |the |his )?(?:other )?sock|(?:he (?:is missing|needs|lost) (?:a |the |his )?(?:other )?sock)','Yes, his other sock. Shall we give it to him?','giveSock',['!friend','has:sock']);
question(sh,'Where does the map lead?','(?:to )?(?:the )?(?:magic )?cave|(?:it|the map) (?:leads|goes|points|takes us) to (?:the )?(?:magic )?cave','Yes, the cave. Shall we go there?','leave',['friend','has:map']);
for(const line of ['The door is locked. Do you have something that can open it?','Look in our bag. What might fit the lock?'])question(c,line,'(?:a |the |our |golden )?key|(?:we|i) (?:have|have got|got) (?:a |the |our )?(?:golden )?key','Yes, the key! Shall we try it in the lock?','unlock',['octopusAwake','has:key','!doorOpen']);
question(c,'Who needs that crown?','(?:the )?king|(?:the )?king (?:needs|wants|lost) (?:the |his |that )?crown|(?:it|the crown) belongs to (?:the )?king|(?:the )?king does','Exactly! The King needs it. Shall we go to the palace?','leave',['has:crown']);
sh.promptOffers.push({line:'We left some things near the boxes. Shall we go back?',rule:'goBack'});
k.promptOffers=[...(k.promptOffers||[]),{line:'Ready to explore somewhere else?',rule:'leave'}];
