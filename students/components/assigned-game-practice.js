// Assignment context is a server-verified activity, never a free-practice unit.
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const URL_BASE='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/assigned_game_practice_v1';
export const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PATHS={quiz:'/students/bunny-fox/caves/',spelling_test:'/students/bunny-fox/spelling/',unscramble:'/students/bunny-fox/'};
export function assignedGameUrl(id,mode,bookId,unitId){
 if(!UUID.test(id)||!UUID.test(bookId)||!UUID.test(unitId)||!PATHS[mode])throw Error('Invalid assigned game');
 return PATHS[mode]+'?'+new URLSearchParams({pilot_homework:id,book:bookId,unit:unitId,...(mode==='quiz'?{tunnel:'cave'}:mode==='spelling_test'?{level:'1'}:{})});
}
export function assignedClassicUrl(id,mode){
 if(!UUID.test(id)||!PATHS[mode])throw Error('Invalid assigned game');
 return (mode==='unscramble'?'/students/sentence-genius/':'/students/vocab-study/')+'?'+new URLSearchParams({pilot_homework:id,...(mode==='unscramble'?{homework:id}:{open:'wordtest'})});
}
export function gameRouteMatches(url,id,app){
 if(!UUID.test(id)||url.searchParams.get('pilot_homework')!==id||url.hash||!UUID.test(url.searchParams.get('book')||'')||!UUID.test(url.searchParams.get('unit')||''))return false;
 const p=url.pathname.replace(/index\.html$/,'');
 return (app==='word'&&(p===PATHS.quiz||p===PATHS.spelling_test))||(app==='sentence'&&p===PATHS.unscramble);
}
const tidy=x=>String(x??'').trim().replace(/\s+/g,' ');
const eligibleWord=x=>!!x.en&&!!x.ko&& !/[_~～]/.test(x.en)&&!/(^| )v[ -]?ing( |$)/i.test(x.en)&&!(x.en.toLowerCase()==='high'&&x.ko==='높이');
export function pendingQuestions(snapshot){
 const mode=snapshot.mode,progress=snapshot.progress||{},targets=snapshot.targets||[];
 if(mode==='unscramble'){
  const passed=new Set((progress.passed_items||[]).filter(x=>x.mode===mode).map(x=>String(x.sentence_id)));
  return targets.map(t=>({id:t.sentence_id,en:tidy(t.english),ko:tidy(t.korean)})).filter(t=>UUID.test(t.id)&&!passed.has(t.id)&&t.en&&t.ko);
 }
 const words=targets.map(t=>({id:t.lexical_entry_id,en:tidy(t.english),ko:tidy(t.korean)})).filter(t=>UUID.test(t.id)&&eligibleWord(t));
 if(mode==='spelling_test'){
  const passed=new Set((progress.completed?.[mode]||[]).map(String));
  return words.filter(x=>!passed.has(x.id)&&/^[a-z]+(?:[ -][a-z]+)*$/i.test(x.en)&&x.en.length<=80);
 }
 if(mode!=='quiz')return [];
 const passed=new Set((progress.completed?.quiz||[]).map(x=>x.lexical_entry_id+'|'+x.pair_form));
 const bank=[];
 for(const {id,en,ko} of words)for(const pair of ['en_ko','ko_en']){
  const from=pair==='en_ko'?'en':'ko',to=pair==='en_ko'?'ko':'en',prompt=pair==='en_ko'?en:ko,answer=pair==='en_ko'?ko:en;
  // Ambiguous meaning mappings must remain in classic instead of false grading.
  if(words.some(w=>w[from]===prompt&&w[to]!==answer))continue;
  const others=[...new Set(words.filter(w=>w[from]!==prompt&&w[to]!==answer).map(w=>w[to]))].slice(0,2);
  if(others.length<2||passed.has(id+'|'+pair))continue;
  bank.push({id,pair,prompt,answer,others,audio:en});
 }
 return bank;
}
export async function openAssignedGame(params,mode){
 const id=params.get('pilot_homework');if(!UUID.test(id)||!PATHS[mode])throw Error('Invalid assigned practice');
 const {staffAccessToken,studentIdentity}=await import('../sentence-genius/content.js?v=sg-no-approval-v4.1');
 const {id:uid}=await studentIdentity();if(!UUID.test(uid))throw Error('Student login required');
 const tokenOwner=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}};
 const rpc=async body=>{
  let token=await staffAccessToken();if(tokenOwner(token)!==uid)token=await staffAccessToken(true);
  if(tokenOwner(token)!==uid)throw Error('Account changed');
  const post=t=>fetch(URL_BASE,{method:'POST',cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({p_activity:id,p_mode:mode,...body}),signal:AbortSignal.timeout(18000)});
  let r=await post(token);if(r.status===401){token=await staffAccessToken(true);if(tokenOwner(token)!==uid)throw Error('Account changed');r=await post(token)}
  let data=await r.json().catch(()=>null);
  if(!r.ok||!data?.success||data.activity_id!==id||data.mode!==mode||data.book_id!==params.get('book')||data.unit_id!==params.get('unit'))throw Error(data?.message||'Assignment unavailable');
  return data;
 };
 const state=await rpc({p_action:'open'}),session=state.run_id;if(!UUID.test(session))throw Error('Invalid issued game run');let progress=state.progress,totalPoints=0;
 // A stable attempt id is reused after network failure. Never silently claim
 // saved progress or fall back to the voluntary game reward endpoint.
 const answer=async ({id:target,pair='',response},attempt=crypto.randomUUID())=>{
  const body={p_action:'answer',p_target:target,p_pair:pair,p_response:String(response??''),p_session:session,p_attempt:attempt};
  let r;
  try{r=await rpc(body)}catch(first){r=await rpc(body)}
  progress=r.progress;totalPoints+=Number(r.points)||0;return r;
 };
 return {id,uid,mode,bookId:state.book_id,unitId:state.unit_id,state,questions:pendingQuestions(state),answer,
  returnUrl:assignedClassicUrl(id,mode),progress:()=>progress,points:()=>totalPoints};
}

// Assignment backgrounds are cosmetic: never change assignment IDs, targets or rewards.
export const ASSIGNED_QUIZ_MAX=20;
export function assignedSpellingBatch(questions,limit=100,maxWords=8){
 const result=[];let letters=0;
 for(const q of questions){const n=String(q.en||'').replace(/[^a-z]/gi,'').length;if(!n)continue;if(result.length&&letters+n>limit)break;result.push(q);letters+=n;if(result.length>=maxWords)break;}
 return result;
}
export function eligibleAssignedThemes(mode,{units=[],quiz={},spelling={},tunnels=[],spellingThemes=[],levels=[]}={}){
 const pool=new Set([mode==='quiz'?'cave':1]);
 if(mode==='unscramble'){for(const r of levels)if(r.unlocked===true&&Number.isInteger(Number(r.level))&&Number(r.level)>0)pool.add(Number(r.level));return [...pool]}
 let unlocked=true;
 for(const [i,u] of [...units].sort((a,b)=>Number(a.unit_number)-Number(b.unit_number)).entries()){
  const id=String(u.id),q=Object.hasOwn(quiz,id),sp=Object.hasOwn(spelling,id);
  if(mode==='quiz'&&(unlocked||q)&&tunnels.length)pool.add(tunnels[i%tunnels.length][0]);
  if(mode==='spelling_test'&&((unlocked&&q)||sp)&&spellingThemes.length)pool.add(spellingThemes[i%spellingThemes.length].id);
  unlocked=unlocked&&q&&sp;
 }
 return [...pool];
}
export async function chooseAssignedBackground(mode,uid,book){
 const base=mode==='quiz'?'cave':1;
 try{
  const {studentIdentity,loadUnits}=await import('../sentence-genius/content.js?v=sg-no-approval-v4.1');
  if(!uid)uid=(await studentIdentity()).id;
  if(!UUID.test(uid)||!UUID.test(book))return base;
  const {loadBootstrap}=await import('../bunny-fox/campaign.js?v=15-star-outlines');
  const b=await loadBootstrap(uid,book);
  if(!b||b.staff)return base;
  if(mode==='unscramble'&&String(b.book_id)!==String(book))return base;
  if(mode==='unscramble'){const values=eligibleAssignedThemes(mode,{levels:b.levels});return values[Math.floor(Math.random()*values.length)]}
  const allowed=new Set((b.tunnel_books||[]).find(x=>String(x.id)===String(book))?.unit_ids?.map(String)||[]);
  if(!allowed.size)return base;
  const [units,progress,{TUNNELS},{SPELLING_LEVELS}]=await Promise.all([loadUnits(book),import('../bunny-fox/spelling-rewards.js?v=3').then(m=>m.loadCombinedProgress(uid,book)),import('../bunny-fox/tunnel-study.js?v=release-1'),import('../bunny-fox/spelling-levels.js?v=1')]);
  const values=eligibleAssignedThemes(mode,{units:units.filter(u=>allowed.has(String(u.id))),quiz:progress.quiz||{},spelling:progress.spelling||{},tunnels:TUNNELS,spellingThemes:SPELLING_LEVELS});
  return values[Math.floor(Math.random()*values.length)];
 }catch(error){console.warn('Assigned background unavailable; using base theme',error?.message);return base}
}
export function orbSpellingResponse(template,selected){
 let i=0;return String(template).replace(/[a-z]/gi,()=>selected[i++]||'').trim();
}
