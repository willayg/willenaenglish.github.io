// Device-local achievements, isolated per child profile. This is a monotonic
// record of *completed* practice, not student points or school mastery.
// Replays and restarting a game never erase the wall or count a word twice.
const prefix='willena:phonics-achievements:v1:';
const uniq=(a,limit=10000)=>[...new Set((Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x.length>0&&x.length<100))].slice(0,limit);
export function activeProfile(){if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'}
export function readPractice(profile=activeProfile()){
 let s={};try{s=JSON.parse(localStorage.getItem(prefix+profile))||{}}catch{}
 const progress={};
 for(const [k,p] of Object.entries(s.progress||{}))if(p&&Number.isFinite(p.done)&&Number.isFinite(p.total)&&p.total>0)progress[k]={done:Math.max(0,Math.min(p.done,p.total)),total:p.total};
 return {letters:uniq(s.letters,26),words:uniq(s.words),worlds:uniq(s.worlds,100),stages:uniq(s.stages,300),progress};
}
export function recordPractice({realm,letters=[],words=[],stages=[],done=false,progress=0,total=0,totalStages=0,stars},profile=activeProfile()){
 if(typeof realm!=='string'||!realm)return;
 if(Number.isInteger(stars))recordStars(realm,stars,profile);
 const data=readPractice(profile),previous=JSON.stringify(data),beforeCheckpoints=data.worlds.length+data.stages.length;
 data.letters=uniq([...data.letters,...letters.filter(x=>typeof x==='string'&&/^[a-z]$/.test(x))],26);
 data.words=uniq([...data.words,...words.filter(x=>typeof x==='string'&&/^[a-z]{2,15}$/i.test(x)).map(x=>x.toLowerCase())]);
 data.stages=uniq([...data.stages,...stages.map(n=>realm+':'+n)],300);
 if(done||(totalStages>0&&data.stages.filter(x=>x.startsWith(realm+':')).length>=totalStages))data.worlds=uniq([...data.worlds,realm],100);
 if(Number.isFinite(progress)&&Number.isFinite(total)&&total>0){
  const old=data.progress[realm],value={done:Math.max(0,Math.min(progress,total)),total};if(!old||value.done/value.total>=old.done/old.total)data.progress[realm]=value;
 }
 if(previous!==JSON.stringify(data))try{localStorage.setItem(prefix+profile,JSON.stringify(data));if(data.worlds.length+data.stages.length>beforeCheckpoints&&globalThis.__phonicsAccount?.reward_eligible&&profile===globalThis.__phonicsAccount.id)globalThis.dispatchEvent(new CustomEvent('phonics:checkpoints-changed'))}catch{}
}

// Scores are separate from historical practice/completion records, so an
// older game tab cannot erase them when it saves progress. No guessed
// rating is backfilled from an old completed lesson.
const starsPrefix='willena:phonics-stars:v1:';
export function readStars(profile=activeProfile()){
 let raw={};try{raw=JSON.parse(localStorage.getItem(starsPrefix+profile))||{}}catch{}
 return Object.fromEntries(Object.entries(raw).filter(([id,n])=>typeof id==='string'&&id.length<100&&Number.isInteger(n)&&n>=0&&n<=5))
}
export function recordStars(realm,stars,profile=activeProfile()){
 if(typeof realm!=='string'||!realm||realm.length>=100||!Number.isInteger(stars)||stars<0||stars>5)return false;
 const all=readStars(profile);if(Object.hasOwn(all,realm)&&all[realm]>=stars)return false;
 all[realm]=stars;try{localStorage.setItem(starsPrefix+profile,JSON.stringify(all));return true}catch{return false}
}
