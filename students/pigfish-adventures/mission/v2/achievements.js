// Achievements never gate story progress. Only successful, explicitly matched language earns a medal.
export const languageMedals={
 'language:polite':{title:'Mind Your Manners',description:'Make a polite request.',example:'Could you open the door?',category:'Language'},
 'language:intention':{title:'I Know What I Want',description:'Use want + to + verb.',example:'I want to open the door.',category:'Language'},
 'language:thirdPerson':{title:'Third-Person Pro',description:'Use third-person singular (3인칭 단수).',example:'Pigfish opens the door.',category:'Language'},
 'language:conversation':{title:'Ocean Conversationalist',description:'Start a natural conversation.',example:'How are you today?',category:'Language'},
 'language:question':{title:'Curious Fish',description:'Ask a character a meaningful question.',example:'What is your name?',category:'Language'},
 'language:gratitude':{title:'Grateful Guest',description:'Thank a character.',example:'Thank you!',category:'Language'},
 'language:apology':{title:'Making Amends',description:'Apologise to a character.',example:'I am sorry.',category:'Language'}
};
export const routeMedals={
 'route:sockSurprise':{title:'Sock Surprise',description:'Get past the pirate by returning his sock in an unexpected way.',category:'Alternative Routes'},
 'route:quackDistraction':{title:'Quack Distraction',description:'Distract the cave guardian with a rubber duck and make it to the palace.',category:'Alternative Routes'},
 'route:secondChance':{title:'Second Chance',description:'Recover an item from the floor after Pigfish poops it out.',category:'Alternative Routes'}
};
export const storyMedals={
 'story:letter':{title:'A Royal Mission',description:'Read the King’s letter.',category:'Story'},
 'story:boxes':{title:'Treasure Hunter',description:'Open all three treasure chests.',category:'Story'},
 'story:friend':{title:'A Pirate’s Friend',description:'Return the missing sock.',category:'Story'},
 'story:crown':{title:'The Missing Crown',description:'Recover the King’s crown.',category:'Story'},
 'story:hero':{title:'Royal Hero',description:'Return the crown and finish the mission.',category:'Story'}
};
export function doorLanguage(raw){const t=String(raw).toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').trim();const door='(?:the |your )?door';
 if(new RegExp("^(?:(?:could|would|can|couldn't|wouldn't) you (?:please )?open "+door+"(?: please)?|please open "+door+"|open "+door+" please)$").test(t))return 'language:polite';
 if(new RegExp('^i want to open '+door+'$').test(t))return 'language:intention';
 if(new RegExp('^pigfish opens '+door+'$').test(t))return 'language:thirdPerson';
 return null;
}
const collectionKey='pigfish-achievement-collection-v1';
export function createCollection(storage,definitions,initial=[]){
 let entries=new Set();try{const old=JSON.parse(storage.getItem(collectionKey)||'[]');if(Array.isArray(old))entries=new Set(old.filter(id=>Object.hasOwn(definitions,id)));}catch{}
 const persist=()=>{try{storage.setItem(collectionKey,JSON.stringify([...entries]));}catch{}};
 const add=id=>{if(!Object.hasOwn(definitions,id)||entries.has(id))return false;entries.add(id);persist();return true;};
 for(const id of initial)add(id);
 return {add,has:id=>entries.has(id),ids:()=>[...entries],count:()=>entries.size,merge:ids=>{for(const id of ids||[])add(id);}};
}
export function storyAwardFor(action,state){if(action==='readLetter')return 'story:letter';if(['red','blue','yellow'].includes(action)&&['openRed','openBlue','openYellow'].every(k=>state.flags[1]?.[k]))return 'story:boxes';if(action==='giveSock')return 'story:friend';if(action==='takeCrown')return 'story:crown';if(action==='finish'&&state.complete)return 'story:hero';return null;}
export function catalog(names){const out={...storyMedals,...languageMedals,...routeMedals};for(const [id,title] of Object.entries(names))if(!Object.hasOwn(out,id))out[id]={title,description:'Discover an optional interaction.',category:id.startsWith('reaction:')?'Interactions':'Tricks & secrets'};return out;}

const patterns={
 wake:'wake up|get up|get out of bed',door:'open (?:the |your )?door',takeLetter:'(?:take|collect|pick up) (?:the |a )?letter',readLetter:'read (?:the )?letter',
 red:'open (?:the )?(?:big )?red (?:box|chest)',blue:'open (?:the )?(?:little |small )?blue (?:box|chest)',yellow:'open (?:the )?yellow (?:box|chest)',
 takeDuck:'(?:take|collect|pick up) (?:the )?(?:rubber )?duck',takeKey:'(?:take|collect|pick up) (?:the )?(?:golden )?key',takeSock:'(?:take|collect|pick up) (?:the )?(?:smelly )?sock',
 giveSock:'give (?:the |your )?sock to (?:the )?(?:pirate|shark)|give (?:the )?(?:pirate|shark) (?:the |your )?sock',
 takeMap:'(?:take|collect|pick up|look at|read) (?:the )?map',wakeOctopus:'wake (?:up )?(?:the )?octopus|wake (?:the )?octopus up|wake her up',
 moveOctopus:'move (?:aside|over|out of the way)|let me (?:pass|through)|go (?:in|into the cave)',unlock:'(?:open|unlock) (?:the )?door with (?:the )?(?:golden )?key|use (?:the )?key',
 takeCrown:'(?:take|collect|pick up) (?:the )?(?:golden )?crown',finish:'give (?:the )?crown to (?:the )?king|return (?:the )?crown',
 leave:'(?:go|swim) (?:forward|onward|on|through)|go to (?:the )?(?:cave|king|palace)|find (?:the )?crown'
};
const third={wake:'wakes up|gets up|gets out of bed',door:'opens (?:the |your )?door',takeLetter:'takes (?:the )?letter',readLetter:'reads (?:the )?letter',red:'opens (?:the )?(?:big )?red box',blue:'opens (?:the )?(?:little |small )?blue box',yellow:'opens (?:the )?yellow box',takeDuck:'takes (?:the )?(?:rubber )?duck',takeKey:'takes (?:the )?(?:golden )?key',takeSock:'takes (?:the )?(?:smelly )?sock',giveSock:'gives (?:the )?sock to (?:the )?(?:pirate|shark)',takeMap:'takes (?:the )?map',wakeOctopus:'wakes (?:up )?(?:the )?octopus',moveOctopus:'asks (?:the )?octopus to move',unlock:'uses (?:the )?key|opens (?:the )?door with (?:the )?key',takeCrown:'takes (?:the )?crown',finish:'gives (?:the )?crown to (?:the )?king',leave:'(?:goes|swims) (?:forward|onward|on)|goes to (?:the )?(?:cave|king|palace)'};
export function actionLanguage(raw,rule){const t=String(raw).toLowerCase().trim().replace(/[’‘]/g,"'").replace(/[.!?]+$/,'').replace(/\s+/g,' ').replace(/(?:,? pigfish)$/,'').trim(),p=patterns[rule];if(!p)return null;const test=x=>new RegExp('^(?:'+x+')$').test(t);
 if(test("(?:(?:could|would|can|couldn't|wouldn't) you (?:please )?|please )(?:"+p+")(?: please)?|(?:"+p+") please"))return 'language:polite';
 if(test('i want (?:you )?to (?:'+p+')'))return 'language:intention';
 if(third[rule]&&test('pigfish (?:'+third[rule]+')'))return 'language:thirdPerson';return null;}
export function grammarRule(raw,stage){for(const r of stage.rules){if(actionLanguage(raw,r.id))return {rule:r,medal:actionLanguage(raw,r.id)};}return null;}
export function socialMedal(kind){return {greeting:'language:conversation',followup:'language:conversation',question:'language:question',thanks:'language:gratitude',apology:'language:apology'}[kind]||null;}
