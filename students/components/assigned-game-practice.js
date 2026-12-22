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
