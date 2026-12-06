// Achievements never gate story progress. Only successful, explicitly matched language earns a medal.
export const languageMedals={
 'language:polite':{title:'Mind Your Manners',description:'Make a polite request.',example:'Could you open the door?',category:'Language'},
 'language:intention':{title:'I Know What I Want',description:'Use want + to + verb.',example:'I want to open the door.',category:'Language'},
 'language:thirdPerson':{title:'Third-Person Pro',description:'Use third-person singular (3인칭 단수).',example:'Pigfish opens the door.',category:'Language'}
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
export function catalog(names){const out={...storyMedals,...languageMedals};for(const [id,title] of Object.entries(names))if(!Object.hasOwn(out,id))out[id]={title,description:'Discover an optional interaction.',category:id.startsWith('reaction:')?'Interactions':'Tricks & secrets'};return out;}
