// Canonical 본문외우기 workflow for Test Prep V2.
// Loads sentence-level items from the content DB, shows the Korean target,
// and tracks the exact canonical sentence id used by shared stats.
import {startSession,recordAttempt,completeSession,trackingState} from './tracking-client.js?v=20261102-mobile-refresh';

const CONTENT='https://gxwfsqxyuufqtitspfqg.supabase.co';
const KEY=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
const HEAD={apikey:KEY,Authorization:`Bearer ${KEY}`};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let ctx=null;

async function get(path){
  const response=await fetch(CONTENT+path,{headers:HEAD,cache:'no-store'});
  if(!response.ok)throw new Error(await response.text());
  return response.json();
}

async function loadItems(unitId){
  const select=encodeURIComponent('canonical_id,passage_id,passage_title,passage_source_key,sentence_order,sentence_text,translation_ko,speaker');
  const rows=await get(`/rest/v1/test_prep_sentence_items_v2?select=${select}&unit_id=eq.${encodeURIComponent(unitId)}&order=passage_source_key.asc,sentence_order.asc`);
  return (rows||[]).map(row=>({
    id:String(row.canonical_id||''),
    text:String(row.sentence_text||'').trim(),
    ko:String(row.translation_ko||'').trim(),
    speaker:String(row.speaker||'').trim(),
    passageTitle:String(row.passage_title||'본문'),
    passageId:String(row.passage_id||''),
    sentenceOrder:Number(row.sentence_order)||0
  })).filter(q=>q.id&&q.text);
}

const tokens=text=>String(text||'').trim().split(/\s+/).filter(Boolean);
function shuffle(items){
  const out=[...items];
  for(let i=out.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  if(out.length>1&&out.every((v,i)=>v.order===i)){
    [out[0],out[1]]=[out[1],out[0]];
  }
  return out;
}

function ensureStyles(){
  if(document.getElementById('tpSentenceV1Styles'))return;
  const style=document.createElement('style');
  style.id='tpSentenceV1Styles';
  style.textContent=`
    .spv1{max-width:820px;margin:0 auto;display:grid;gap:16px}
    .spv1-head{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
    .spv1-title{font-size:26px;font-weight:800}
    .spv1-meta{margin-top:5px;color:var(--muted);font-size:12px}
    .spv1-count{font-weight:800;color:var(--cyan-dark)}
    .spv1-progress{height:7px;background:var(--track);border-radius:99px;overflow:hidden}
    .spv1-progress i{display:block;height:100%;background:var(--pink);border-radius:99px}
    .spv1-card{background:#fff;border:2px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)}
    .spv1-speaker{font-size:11px;font-weight:800;color:var(--cyan-dark);margin-bottom:8px}
    .spv1-hint{font-size:12px;font-weight:700;color:var(--muted)}
    .spv1-ko{margin:10px 0 16px;font-size:22px;line-height:1.5;font-weight:850;color:var(--ink)}
    .spv1-missing-ko{margin:10px 0 16px;font-size:13px;font-weight:700;color:var(--bad)}
    .spv1-answer,.spv1-bank{display:flex;flex-wrap:wrap;gap:8px;min-height:58px;padding:10px;border-radius:14px}
    .spv1-answer{margin-top:4px;border:2px dashed var(--line);background:#fbffff}
    .spv1-bank{margin-top:12px;background:var(--soft)}
    .spv1-word{border:1.5px solid var(--line);background:#fff;color:var(--ink);border-radius:11px;padding:9px 11px;font-weight:700}
    .spv1-feedback{min-height:28px;margin-top:12px;font-weight:800}
    .spv1-feedback.ok{color:var(--good)}
    .spv1-feedback.bad{color:var(--bad)}
    .spv1-actions{display:flex;justify-content:space-between;gap:10px;margin-top:14px}
    .spv1-actions button,.spv1-result button{border:1.5px solid var(--line);background:#fff;border-radius:13px;padding:11px 16px;font-weight:800}
    .spv1-actions .primary,.spv1-result button{border-color:var(--pink);color:var(--pink)}
    .spv1-result{text-align:center;background:#fff;border:2px solid var(--line);border-radius:24px;padding:38px 20px}
    .spv1-score{font-size:48px;font-weight:900;color:var(--cyan-dark)}
    @media(max-width:680px){.spv1-title{font-size:22px}.spv1-card{padding:17px}.spv1-ko{font-size:19px}}
  `;
  document.head.appendChild(style);
}

async function saveAttempt(q,correct,built){
  const active=ctx;
  if(!active)return;
  const question={
    id:q.id,
    answer:q.text,
    form:'chunks',
    tracking:{
      practiceType:'sentences',
      questionId:q.id,
      questionType:'sentence_unscramble',
      targets:['sentence_order','reading_text']
    },
    source:{code:'',label:q.passageTitle,sourceId:q.passageId}
  };
  const result={correct,method:'exact_normalized',responseTimeMs:Date.now()-active.startedAt};
  if(!correct)active.wrongIds.push(q.id);
  active.answered++;
  if(correct)active.score++;
  await recordAttempt({
    question,
    response:built,
    result,
    practiceType:'sentences',
    source:'test-prep-v2-sentences',
    metadata:{
      canonical_sentence_id:q.id,
      passage_id:q.passageId,
      passage_title:q.passageTitle,
      sentence:q.text,
      sentence_ko:q.ko||null,
      speaker:q.speaker||null,
      sentence_order:q.sentenceOrder
    }
  });
}

function render(){
  const active=ctx;
  if(!active)return;
  if(active.index>=active.queue.length){void finish();return}

  const q=active.queue[active.index];
  const words=tokens(q.text);
  const bank=shuffle(words.map((text,order)=>({text,order})));
  active.checked=false;
  active.startedAt=Date.now();
  const pct=Math.round(active.index/Math.max(1,active.queue.length)*100);

  active.host.innerHTML=`
    <button class="back" id="spv1Back">← ${esc(active.lesson)}</button>
    <div class="spv1">
      <div class="spv1-head">
        <div>
          <div class="spv1-title">${esc(active.lesson)} 본문외우기</div>
          <div class="spv1-meta">${esc(q.passageTitle||'본문')} · 단어를 눌러 문장을 완성하세요</div>
        </div>
        <div class="spv1-count">${active.index+1} / ${active.queue.length}</div>
      </div>
      <div class="spv1-progress"><i style="width:${pct}%"></i></div>
      <div class="spv1-card">
        ${q.speaker?`<div class="spv1-speaker">${esc(q.speaker)}</div>`:''}
        <div class="spv1-hint">다음 우리말 문장을 영어로 완성하세요.</div>
        ${q.ko?`<div class="spv1-ko">${esc(q.ko)}</div>`:'<div class="spv1-missing-ko">이 문장의 한국어 뜻이 아직 등록되지 않았습니다.</div>'}
        <div class="spv1-answer" id="spv1Answer"></div>
        <div class="spv1-bank" id="spv1Bank">${bank.map((w,k)=>`<button class="spv1-word" data-key="${k}" type="button">${esc(w.text)}</button>`).join('')}</div>
        <div class="spv1-feedback" id="spv1Feedback"></div>
        <div class="spv1-actions">
          <button id="spv1Clear" type="button">다시 섞기</button>
          <button class="primary" id="spv1Check" type="button" disabled>정답 확인</button>
        </div>
      </div>
    </div>`;

  const answer=active.host.querySelector('#spv1Answer');
  const bankEl=active.host.querySelector('#spv1Bank');
  const check=active.host.querySelector('#spv1Check');
  const feedback=active.host.querySelector('#spv1Feedback');
  const update=()=>{check.disabled=!answer.children.length};

  active.host.querySelectorAll('.spv1-word').forEach(btn=>{
    btn.onclick=()=>{
      if(active.checked||ctx!==active)return;
      (btn.parentElement===bankEl?answer:bankEl).appendChild(btn);
      update();
    };
  });

  active.host.querySelector('#spv1Clear').onclick=()=>{
    if(active.checked||ctx!==active)return;
    const nodes=[...answer.children,...bankEl.children];
    const mixed=shuffle(nodes.map((node,order)=>({node,order}))).map(x=>x.node);
    bankEl.innerHTML='';
    mixed.forEach(node=>bankEl.appendChild(node));
    update();
  };

  check.onclick=async()=>{
    if(ctx!==active)return;
    if(active.checked){active.index++;render();return}
    if(answer.children.length!==words.length){
      feedback.className='spv1-feedback bad';
      feedback.textContent='아직 모든 단어를 사용하지 않았어요.';
      return;
    }
    const built=[...answer.children].map(node=>node.textContent.trim()).join(' ');
    const correct=built===q.text;
    check.disabled=true;
    try{await saveAttempt(q,correct,built)}catch(e){console.warn('[sentence-v1] attempt save failed',e)}
    if(ctx!==active)return;
    active.checked=true;
    feedback.className=`spv1-feedback ${correct?'ok':'bad'}`;
    feedback.textContent=correct?'정답입니다!':`정답: ${q.text}`;
    check.disabled=false;
    check.textContent=active.index===active.queue.length-1?'끝내기':'다음 문장';
  };

  active.host.querySelector('#spv1Back').onclick=async()=>{
    const onExit=active.onExit;
    await stopSentencePracticeV1();
    onExit?.();
  };
}

async function finish(){
  const active=ctx;
  if(!active)return;
  if(active.sessionOpen){
    try{await completeSession({correct:active.score,total:active.answered,wrongIds:active.wrongIds})}
    catch(e){console.warn('[sentence-v1] session close failed',e)}
    if(ctx!==active)return;
    active.sessionOpen=false;
  }
  active.host.innerHTML=`
    <div class="spv1"><div class="spv1-result">
      <div class="spv1-score">${active.score}/${Math.max(1,active.answered)}</div>
      <h2>본문외우기 완료</h2><p>이번 라운드를 끝냈어요.</p>
      <button id="spv1Done" type="button">${esc(active.lesson)}로 돌아가기</button>
    </div></div>`;
  active.host.querySelector('#spv1Done').onclick=()=>{
    if(ctx!==active)return;
    const onExit=active.onExit;ctx=null;onExit?.();
  };
}

export async function startSentencePracticeV1({host,plan,lesson,unitId,onExit}={}){
  if(!host||!plan?.id||!unitId)throw new Error('본문외우기를 시작할 수 없습니다.');
  await stopSentencePracticeV1();
  ensureStyles();
  const active={host,plan,lesson:String(lesson||'Lesson'),unitId:String(unitId),onExit,queue:[],index:0,score:0,answered:0,wrongIds:[],checked:false,startedAt:0,sessionOpen:false};
  ctx=active;
  host.innerHTML='<div class="loading">본문 문장을 불러오는 중...</div>';
  const items=await loadItems(active.unitId);
  if(ctx!==active)return;
  if(!items.length){
    host.innerHTML=`<button class="back" id="spv1EmptyBack">← ${esc(active.lesson)}</button><div class="empty">이 Lesson에는 준비된 본문 문장이 없습니다.</div>`;
    host.querySelector('#spv1EmptyBack').onclick=()=>{if(ctx!==active)return;const fn=active.onExit;ctx=null;fn?.()};
    return;
  }
  active.queue=items;
  await startSession('sentences');
  if(ctx!==active)return;
  active.sessionOpen=true;
  render();
}

export async function stopSentencePracticeV1(){
  const active=ctx;
  if(!active)return;
  ctx=null;
  if(active.sessionOpen){
    try{await completeSession({correct:active.score,total:active.answered,wrongIds:active.wrongIds})}
    catch(e){console.warn('[sentence-v1] stop session failed',e)}
  }
}


// Student A pilot: separate from legacy sentence-order progress and rewards.
import {createFreeTalkingRecorder} from '../free-talking-genius/ai-recording.js?v=20261204-record-ready';
import {mountSharedSpeechMic,setSpeechMicProgress,setSpeechMicState} from '../shared/speech-mic.js?v=20261204-yellow-spinner';
import {gradeWithAiWilli} from '../shared/ai-willi.js?v=1.0.6-register-neutral';
import {spokenTokens} from '../shared/sentence-speech-tolerance.js?v=20261104-determiner2';
export function textMasterAllowed(){return Boolean(trackingState().user?.id&&(trackingState().plans||[]).length)}
const TM_RPC='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/text_master_student_v1';
const tmPending=new Map(),tmWriting=new Map();let tmCatalog=[];
async function tmRpc(body){
 const token=()=>window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
 const send=t=>fetch(TM_RPC,{method:'POST',headers:{apikey:'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e',Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',credentials:'omit'});
 let r=await send(token());if(r.status===401){const res=await(window.WillenaAPI?.fetch?window.WillenaAPI.fetch('/.netlify/functions/supabase_auth?action=refresh',{credentials:'include',cache:'no-store'}):fetch('/.netlify/functions/supabase_auth?action=refresh',{credentials:'include',cache:'no-store'}));const d=await res.json();if(!res.ok||!d.access_token)throw Error('로그인이 필요합니다.');window.WillenaAPI?.setLocalTokens?.(d.access_token,d.refresh_token||'');r=await send(d.access_token)}
 const data=await r.json().catch(()=>null);if(!r.ok)throw Error(data?.message||'본문 진행률을 불러오지 못했어요.');return data
}
function tmRead(key){try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
function tmWrite(key,state){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function tmSync(row,state){const key=tmKey(row.plan_id,row.unit_id,row.passage_id);tmPending.set(key,{row,state,user:trackingState().user?.id});if(tmWriting.has(key))return;const run=async()=>{while(tmPending.has(key)){const job=tmPending.get(key);if(job.user!==trackingState().user?.id){tmPending.delete(key);break}tmPending.delete(key);try{await tmRpc({p_action:'save',p_plan_id:job.row.plan_id,p_passage_id:job.row.passage_id,p_state:job.state});if(tmRead(key)?.savedAt===job.state.savedAt)tmWrite(key,{...job.state,syncPending:false});window.dispatchEvent(new CustomEvent('willena:text-master-progress'))}catch(e){if(!tmPending.has(key))tmPending.set(key,job);console.warn('[text-master] progress sync',e);break}}};const p=run().finally(()=>tmWriting.delete(key));tmWriting.set(key,p)}
window.addEventListener('online',()=>{for(const job of tmPending.values())tmSync(job.row,job.state)});
export async function loadTextMasterCatalog(){
 const uid=trackingState().user?.id;if(!uid)return [];
 const rows=await tmRpc({p_action:'list'});if(uid!==trackingState().user?.id)return [];
 tmCatalog=Array.isArray(rows)?rows:[];
 return tmCatalog.map(row=>{const key=tmKey(row.plan_id,row.unit_id,row.passage_id),local=tmRead(key);let state=row.state;
 if(local?.version===1&&(local.syncPending||!state)){state={...local,savedAt:local.savedAt||Date.now(),syncPending:true};tmWrite(key,state);tmSync(row,state)}
 else if(state){tmWrite(key,{...state,syncPending:false})}
 const count=v=>Math.min(row.total,new Set(Array.isArray(v)?v:[]).size),meaning=count(state?.meaning),mastered=count(state?.mastered),assisted=Math.max(mastered,count(state?.assisted));
 return {...row,meaning,mastered,assisted,bestEnglish:state?.scoreVersion===2&&Number.isFinite(state.bestEnglish)?state.bestEnglish:null};
 });
}

let tm=null;
export function stopTextMaster(){const a=tm;tm=null;if(a){a.cancelMic?.();try{a.recognition?.abort()}catch{}a.recognition=null}}
const tmNorm=s=>String(s||'').normalize('NFKC').replace(/[\p{P}\s]/gu,'');
// Normalize written numerals and their spoken forms only for Text Master speech.
function tmExpandSpokenNumbers(input){
 const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
 const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
 const ord={zero:'zeroth',one:'first',two:'second',three:'third',four:'fourth',five:'fifth',six:'sixth',seven:'seventh',eight:'eighth',nine:'ninth',ten:'tenth',eleven:'eleventh',twelve:'twelfth',thirteen:'thirteenth',fourteen:'fourteenth',fifteen:'fifteenth',sixteen:'sixteenth',seventeen:'seventeenth',eighteen:'eighteenth',nineteen:'nineteenth',twenty:'twentieth',thirty:'thirtieth',forty:'fortieth',fifty:'fiftieth',sixty:'sixtieth',seventy:'seventieth',eighty:'eightieth',ninety:'ninetieth',hundred:'hundredth',thousand:'thousandth',million:'millionth',billion:'billionth'};
 function words(n){
  if(n<20)return small[n];
  if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+words(n%10):'');
  for(const [scale,name] of [[1000000000,'billion'],[1000000,'million'],[1000,'thousand'],[100,'hundred']]){
   if(n>=scale)return words(Math.floor(n/scale))+' '+name+(n%scale?' '+words(n%scale):'');
  }
 }
 return String(input??'').normalize('NFKC').toLowerCase()
  .replace(/(?<![\w.])(\d{1,3}(?:,\d{3})+|\d+)(st|nd|rd|th)?(?!\w|\.\d|,\d)/g,(full,digits,suffix)=>{
   const plain=digits.replace(/,/g,''),n=Number(plain);
   if(!Number.isSafeInteger(n)||n>999999999999||(plain.length>1&&plain.startsWith('0')))return full;
   const expected=n%100>=11&&n%100<=13?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th');
   if(suffix&&suffix!==expected)return full;
   const parts=words(n).split(' ');
   if(suffix)parts[parts.length-1]=ord[parts[parts.length-1]];
   return parts.join(' ');
  })
  // Restricted recognition spelling variants, not approximate number matching.
  .replace(/\b(?:twenteeth|twentyth)\b/g,'twentieth');
}
const tmEnglish=s=>spokenTokens(tmExpandSpokenNumbers(s));
// Text Master assesses English, not the Portuguese interjection in Across Cultures.
// Keep the original textbook text and Korean comprehension prompt intact.
const TM_PORTUGUESE_SUFFIX=/(?:^|\s)["“‘']?t[áa]\s+bom[.!?…"'”’]*\s*$/iu;
function tmTargetText(text){
 const original=String(text??'');
 if(!TM_PORTUGUESE_SUFFIX.test(original))return original;
 const english=original.replace(TM_PORTUGUESE_SUFFIX,'').trimEnd();
 return /[a-z]/i.test(english)?english:original;
}
function tmSpokenText(heard,original){
 return tmTargetText(original)!==String(original??'')?String(heard??'').replace(TM_PORTUGUESE_SUFFIX,'').trimEnd():heard;
}

// Align recognized words to the textbook in sequence, without blocking all later
// words after one omission or substitution. Each spoken token can match once.
function tmAlign(target,heard){
 const n=target.length,m=heard.length,dp=Array.from({length:n+1},()=>new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=target[i]===heard[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
 const matched=new Set();let i=0,j=0;
 while(i<n&&j<m){if(target[i]===heard[j]){matched.add(i);i++;j++}else if(dp[i+1][j]>dp[i][j+1])i++;else j++}
 return {matched,correct:matched.size===n&&m===n,extra:m-matched.size};
}
// Accept at most one true homophone substitution in an otherwise exact longer
// sentence. No missing words, changed endings, reordered words or grammar-word
// substitutions are allowed. The recording is never prompted with the answer.
const TM_HOMOPHONES=['flower flour','sea see','sun son','night knight','right write rite','hear here','pair pear','peace piece','whole hole','blue blew','break brake','week weak','sale sail','tail tale','mail male','dear deer','meat meet','road rode','plain plane','weather whether','steel steal','board bored','allowed aloud','cent scent sent','pause paws','sight site','principal principle','stationary stationery','serial cereal','waist waste','beach beech','flair flare','groan grown','soul sole','stair stare','suite sweet','guessed guest','threw through','weight wait','wear where','rose rows','chews choose','heel heal','peak peek','steak stake','new knew','no know','buy by bye','made maid','read reed','red read','led lead','knot not','for four fore','to too two','one won','their there theyre','your youre','its it','past passed'].slice(0,40).map(x=>new Set(x.split(' ')));
// Keep meaning-critical words, grammatical endings, articles and numbers exact.
const TM_PROTECTED=new Set('no not never cannot can will do does did was were is are am has have had must should could would may might to too two one won for four by buy a an the this that these those he she it they we you i his her their there our your its and or but before after more less most least first second last here hear where wear whether weather through threw made maid new knew rode road read reed red led lead guessed guest grew grown'.split(' '));
function tmJudge(target,heard){
 const alignment=tmAlign(target,heard);if(alignment.correct)return {...alignment,tolerated:false};
 if(target.length<5||target.length!==heard.length)return {...alignment,tolerated:false};
 const wrong=[];for(let i=0;i<target.length;i++)if(target[i]!==heard[i])wrong.push(i);
 if(wrong.length!==1)return {...alignment,tolerated:false};
 const i=wrong[0],a=target[i],b=heard[i];
 if(TM_PROTECTED.has(a)||TM_PROTECTED.has(b)||!TM_HOMOPHONES.some(group=>group.has(a)&&group.has(b)))return {...alignment,tolerated:false};
 return {matched:new Set(target.map((_,k)=>k)),correct:true,extra:0,tolerated:true};
}
// Name-specific recognition aliases only; do not relax ordinary word endings.
const TM_NAME_ALIASES={tommy:new Set(['tommy','tommie','tomy','tummy']),seojun:new Set(['seojun','seojoon','sojun','sojoon','suhjun','suhjoon','seojuhn','sujun','s u jun'.replace(/ /g,'')])};
function tmNamePositions(rawWords){
 const positions=new Map();let index=0;
 for(const word of rawWords){const parts=tmEnglish(word);if(parts.length===1&&/^[A-Z]/.test(word)&&Object.hasOwn(TM_NAME_ALIASES,parts[0]))positions.set(index,TM_NAME_ALIASES[parts[0]]);index+=parts.length}
 return positions;
}
// On a retry, prefer matching remaining positions when the same word appears
// more than once, while preserving the order of words in each spoken attempt.
function tmRetryAlign(target,heard,locked,names){
 const n=target.length,m=heard.length,weight=n+1;
 const dp=Array.from({length:n+1},()=>new Uint32Array(m+1));
 const match=(i,j)=>target[i]===heard[j]||Boolean(names.get(i)?.has(heard[j]));
 const value=i=>weight+(locked.has(i)?0:1);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=Math.max(dp[i+1][j],dp[i][j+1],match(i,j)?value(i)+dp[i+1][j+1]:0);
 const matched=new Set();let i=0,j=0,tolerated=false;
 while(i<n&&j<m){if(match(i,j)&&dp[i][j]===value(i)+dp[i+1][j+1]){matched.add(i);if(target[i]!==heard[j])tolerated=true;i++;j++}else if(dp[i+1][j]>dp[i][j+1])i++;else j++}
 return {matched,tolerated,extra:m-matched.size};
}
// Assess each recording independently; never merge separate attempts.
function tmSimilarity(matched,targetLength,heardLength){
 const length=Math.max(targetLength,heardLength);
 return length>0?100*matched/length:0;
}
function tmPasses(matched,targetLength,heardLength){
 return targetLength>0&&heardLength>0&&5*matched>=4*Math.max(targetLength,heardLength);
}
function tmFullAttempt(target,heard,names){
 const nameAliases=[...names.values()],words=[];
 for(let j=0;j<heard.length;j++){
  const joined=heard[j]+(heard[j+1]||'');
  if(j+1<heard.length&&nameAliases.some(group=>group.has(joined))){words.push(joined);j++}
  else words.push(heard[j]);
 }
 const strict=tmJudge(target,words);
 const alignment=strict.correct?strict:tmRetryAlign(target,words,new Set(),names);
 const similarity=tmSimilarity(alignment.matched.size,target.length,words.length);
 return {...alignment,similarity,correct:tmPasses(alignment.matched.size,target.length,words.length)};
}
// Retained green words may also pass the sentence once every target word has been recognized.
function tmRememberGreen(previous,current){return new Set([...previous,...current])}
function tmAllGreen(green,targetLength){return targetLength>0&&green.size===targetLength}
function tmRecordSkip(a,q,assisted,heard){const key=tmQuestionKey(q,assisted),prior=a.skippedSentences[key];a.skippedSentences[key]={questionId:q.id,assisted,at:Date.now(),count:(prior?.count||0)+1,heard:String(heard||'').slice(0,500)};}
function tmLockIndices(a,q,targetLength){return new Set(a.locked?.questionId===q.id&&a.locked?.assisted===!a.assisted.has(q.id)&&Array.isArray(a.locked.indices)?a.locked.indices.filter(i=>Number.isInteger(i)&&i>=0&&i<targetLength):[])}
// Each prompted sentence is equally weighted; assisted and unassisted recall
// are separate questions. Failed recognized attempts reduce only that question.
// Cap deductions at 20 points; a correctly completed sentence earns at least 80%.
const tmQuestionScore=misses=>Math.max(80,100-10*tmRetryCount(misses));
const tmQuestionKey=(q,assisted)=>q.id+':'+(assisted?'hint':'recall');
const tmAverage=values=>values.length?Math.round(values.reduce((sum,x)=>sum+x,0)/values.length*10)/10:null;
function tmAssess(a,q,assisted){const key=tmQuestionKey(q,assisted);return tmQuestionScore(a.questionRetries[key]||0)}
function tmProgress(a){return a.round===1?a.meaning.size:a.assisted.size+a.mastered.size}
function tmCredit(a,q,assisted,correct,skipped=false){const queue=a.queue.slice(1);if(correct){if(a.round===1)a.meaning.add(q.id);else{tmRecordScore(a,q,assisted);if(skipped)a.questionScores[tmQuestionKey(q,assisted)]=80;if(assisted){a.assisted.add(q.id);queue.push(q)}else a.mastered.add(q.id)}}else queue.push(q);if(a.round===2)a.locked=null;tmSave(a,queue);return queue}
function tmTotal(a){return a.items.length*(a.round===1?1:2)}
function tmReadingScore(a){return tmAverage(Object.values(a.questionScores))}
function tmRecordScore(a,q,assisted){a.questionScores[tmQuestionKey(q,assisted)]=tmAssess(a,q,assisted)}
function tmChangeRetry(a,q,assisted,delta){const key=tmQuestionKey(q,assisted);a.questionRetries[key]=Math.max(0,tmRetryCount(a.questionRetries[key])+delta);a.retries=Math.max(0,a.retries+delta)}
function tmRestoreAssessment(a,r){
 const keys=new Set(a.items.flatMap(q=>[tmQuestionKey(q,true),tmQuestionKey(q,false)]));
 const clean=(value,convert)=>Object.fromEntries(Object.entries(value&&typeof value==='object'?value:{}).filter(([k,v])=>keys.has(k)&&Number.isFinite(v)).map(([k,v])=>[k,convert(v)]));
 a.questionRetries=clean(r.questionRetries,tmRetryCount);a.questionScores=clean(r.questionScores,v=>Math.max(0,Math.min(100,v)));a.skippedSentences=Object.fromEntries(Object.entries(r.skippedSentences&&typeof r.skippedSentences==='object'?r.skippedSentences:{}).filter(([k,v])=>keys.has(k)&&v&&typeof v==='object'));
 a.legacyBest=Number.isFinite(r.legacyBest)?r.legacyBest:r.scoreVersion!==2&&Number.isFinite(r.bestEnglish)?r.bestEnglish:null;
 a.bestEnglish=r.scoreVersion===2&&Number.isFinite(r.bestEnglish)?Math.max(0,Math.min(100,r.bestEnglish)):null;
 a.lastEnglish=r.scoreVersion===2&&Number.isFinite(r.lastEnglish)?Math.max(0,Math.min(100,r.lastEnglish)):null;
}
function tmRetryCount(value){return Math.min(100000,Math.max(0,Math.floor(Number(value)||0)))}
function tmActive(a,q){return tm===a&&a.host.isConnected&&a.queue[0]===q&&textMasterAllowed()}
function tmSave(a,queue=a.queue){a.queues[a.round]=queue.map(x=>x.id);const data={savedAt:Date.now(),syncPending:true,version:1,signature:a.signature,round:a.round,queue:a.queues[a.round],queues:a.queues,locked:a.locked,retries:a.retries,scoreVersion:2,questionRetries:a.questionRetries,questionScores:a.questionScores,skippedSentences:a.skippedSentences,legacyBest:a.legacyBest,bestEnglish:a.bestEnglish,lastEnglish:a.lastEnglish,meaning:[...a.meaning],assisted:[...a.assisted],mastered:[...a.mastered]};tmWrite(a.key,data);if(a.passageId)tmSync({plan_id:a.plan.id,unit_id:a.unitId,passage_id:a.passageId},data)}
function tmRestore(a){try{const r=JSON.parse(localStorage.getItem(a.key)||'null');if(r?.version!==1||r.signature!==a.signature)return;const map=new Map(a.items.map(q=>[q.id,q]));const valid=xs=>Array.isArray(xs)?xs.filter(id=>map.has(id)):[];a.meaning=new Set(valid(r.meaning));a.assisted=new Set(valid(r.assisted));a.mastered=new Set(valid(r.mastered));a.locked=r.locked&&map.has(r.locked.questionId)?r.locked:null;a.retries=r.scoreVersion===2?tmRetryCount(r.retries):0;tmRestoreAssessment(a,r);a.queues={1:valid(r.queues?.[1]??(r.round!==2?r.queue:[])),2:valid(r.queues?.[2]??(r.round===2?r.queue:[]))};const eligible=q=>a.round===1?!a.meaning.has(q.id):!a.mastered.has(q.id);a.queue=[...new Set([...a.queues[a.round],...a.items.filter(eligible).map(q=>q.id)])].map(id=>map.get(id)).filter(eligible)}catch{}}
function tmStyles(){if(document.getElementById('tmPilotStyle'))return;const s=document.createElement('style');s.id='tmPilotStyle';s.textContent='.tm-wrap{max-width:760px;margin:auto;display:grid;gap:14px}.tm-card{border:2px solid var(--line);border-radius:22px;background:var(--soft);padding:22px;display:grid;gap:14px}.tm-prompt{font-size:clamp(20px,4vw,28px);font-weight:800;line-height:1.5;overflow-wrap:anywhere}.tm-words{display:flex;flex-wrap:wrap;gap:8px;min-height:52px;align-items:center}.tm-word{min-width:38px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;font-weight:700;text-align:center}.tm-word.done{background:#dcfce7;color:#166534;border-color:#86efac}.tm-word.missed{background:#fee2e2;color:#991b1b;border-color:#fca5a5}.tm-word.preview{background:#e0f2fe;color:#075985;border-color:#7dd3fc}.tm-word.hint{opacity:.8}.tm-heard{font-size:14px;line-height:1.5;color:var(--muted);overflow-wrap:anywhere}.tm-heard[hidden]{display:none}.tm-appeal{justify-self:center;padding:10px 16px;border:1px solid var(--cyan-dark);border-radius:12px;background:var(--soft);color:var(--cyan-dark);font-weight:750;cursor:pointer}.tm-appeal[hidden]{display:none}.tm-appeal:disabled{opacity:.55}.tm-skip{justify-self:center;padding:9px 16px;border:1px solid var(--line);border-radius:12px;background:transparent;color:var(--muted);font:inherit;font-weight:650;cursor:pointer}.tm-skip[hidden]{display:none}.tm-skip:disabled{opacity:.55}.tm-mic{display:grid;place-items:center;gap:7px;border:0;border-radius:18px;padding:14px;background:#19777e;color:white;font:700 16px inherit;min-height:58px;cursor:pointer}.tm-mic.listening{background:#16834d}.tm-mic:disabled{opacity:.55}.tm-status{min-height:24px;color:var(--muted);font-weight:650;overflow-wrap:anywhere}.tm-status.good{color:var(--good)}.tm-status.bad{color:var(--bad)}.tm-status.retry{color:var(--warning,#a66a00)}.tm-card[data-korean] .tm-heard:not([hidden]){padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--soft);white-space:pre-wrap}.tm-progress{height:8px;background:var(--track);border-radius:99px;overflow:hidden}.tm-progress i{height:100%;display:block;background:var(--pink)}.tm-reference{font-size:15px;line-height:1.5}.tm-next{padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:var(--ink);font-weight:750}.tm-mic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}';document.head.append(s)}
function tmRender(a){
 if(tm!==a||!a.host.isConnected)return;
 if(!a.queue.length){
  const korean=a.round===1,label=korean?'한국어 해석':'영어 말하기',scored=Object.keys(a.questionScores).length,total=a.items.length*2,full=scored===total;
  if(!korean){a.lastEnglish=tmReadingScore(a);if(full&&a.lastEnglish!==null)a.bestEnglish=Math.max(a.bestEnglish??0,a.lastEnglish);tmSave(a)}
  const score=korean?'':a.lastEnglish===null?'<p>새로운 연습을 시작하면 새 평가 방식이 적용됩니다.</p>':'<div style="font-size:42px;font-weight:850;color:var(--cyan-dark)">'+a.lastEnglish+'%</div><p>평가 '+scored+'/'+total+' · 다시 말하기 '+a.retries+'회'+(a.bestEnglish!==null?' · 최고 점수 '+a.bestEnglish+'%':'')+'</p>'+(!full?'<small>이전 평가 기록은 새 방식으로 환산되지 않습니다. 전체 점수는 새로운 연습에서 확인할 수 있어요.</small>':'');
  a.host.innerHTML='<div class="tm-wrap"><div class="tm-card"><h2>'+label+' 완료</h2><p>'+a.items.length+' / '+a.items.length+'문장 완료</p>'+score+'<button class="tm-next" data-tm-restart>새로운 연습 시작</button><button class="tm-next" data-tm-back>본문 목록으로</button></div></div>';
  a.host.querySelector('[data-tm-back]').onclick=a.onExit;a.host.querySelector('[data-tm-restart]').onclick=()=>{a.queue=[...a.items];if(korean)a.meaning.clear();else{a.assisted.clear();a.mastered.clear();a.locked=null;a.retries=0;a.questionRetries={};a.questionScores={};a.lastEnglish=null}tmSave(a);tmRender(a)};return
 }
 const q=a.queue[0],ko=a.round===1,assisted=!a.assisted.has(q.id),englishText=tmTargetText(q.text),rawWords=tokens(englishText),target=tmEnglish(englishText),done=tmProgress(a),total=tmTotal(a);
 const names=tmNamePositions(rawWords);let retained=ko?new Set():tmLockIndices(a,q,target.length);
 let green=tmRememberGreen(retained,!ko&&a.locked?.questionId===q.id&&a.locked?.assisted===assisted&&Array.isArray(a.locked.greenIndices)?a.locked.greenIndices.filter(i=>Number.isInteger(i)&&i>=0&&i<target.length):[]);
 a.host.innerHTML='<button class="back" data-tm-back>← '+esc(a.lesson)+'</button><div class="tm-wrap"><div class="spv1-head"><div><div class="spv1-title">본문 · 대화문 Master</div><div class="spv1-meta">'+(ko?'한국어 해석':assisted?'영어 말하기 · 힌트':'영어 말하기 · 힌트 없이')+'</div></div><b>' +done+' / '+total+(ko?'':' · 문장 '+tmAssess(a,q,assisted)+'%')+'</b></div><div class="tm-progress"><i style="width:'+Math.round(done/total*100)+'%"></i></div><div class="tm-card"><div class="spv1-meta">'+esc(q.passageTitle)+' · '+q.sentenceOrder+'</div>'+(q.speaker?'<div class="spv1-speaker">'+esc(q.speaker)+'</div>':'')+'<div class="tm-prompt">'+esc(ko?q.text:q.ko)+'</div>'+(ko?'':'<div class="tm-words" data-tm-words></div>'+(englishText!==q.text?'<div class="spv1-meta">Tá bom! · 포르투갈어 (말하기 평가 제외)</div>':''))+'<div class="tm-status" data-tm-status aria-live="polite">'+(ko?'문장의 뜻을 한국어로 말하세요.':'처음부터 끝까지 영어 문장을 말하세요.')+'</div><div class="tm-heard" data-tm-heard hidden></div><button data-tm-mic type="button" aria-label="말하기 시작"></button><div data-tm-mic-label style="text-align:center;color:var(--muted);font-weight:700;font-size:13px">눌러서 말하기 · 5초간 조용하면 자동 종료</div><div class="tm-reference" data-tm-reference hidden></div>'+(ko?'':'<button type="button" class="tm-appeal" data-tm-appeal hidden>AI에게 다시 확인 요청</button><button type="button" class="tm-skip" data-tm-skip>건너뛰기 (Skip)</button>')+'<button class="tm-next" data-tm-next hidden>다음 문장</button></div></div>';
 const mic=a.host.querySelector('[data-tm-mic]'),status=a.host.querySelector('[data-tm-status]'),next=a.host.querySelector('[data-tm-next]'),ref=a.host.querySelector('[data-tm-reference]'),words=a.host.querySelector('[data-tm-words]');
 let retryMask=false;
 const showWords=(matched=green,final=false,preview=new Set())=>{if(!words)return;let cumulative=0;words.innerHTML=rawWords.map((w,i)=>{const length=tmEnglish(w).length,first=cumulative;cumulative+=length;const indices=Array.from({length},(_,k)=>first+k),got=length>0&&indices.every(k=>matched.has(k)),pending=!got&&length>0&&indices.every(k=>matched.has(k)||preview.has(k)),hint=assisted&&!retryMask&&(i%3===0);return '<span class="tm-word'+(got?' done':pending?' preview':final?' missed':hint?' hint':'')+'">'+esc(got||pending||final||hint?w:'____')+'</span>'}).join('')};showWords(green,green.size>0);
 a.host.querySelector('[data-tm-back]').onclick=a.onExit;
 let waiting=false,answered=false,appealReceipt=null,appealPending=false,appealUsed=false,failedTranscript='';
 const appeal=a.host.querySelector('[data-tm-appeal]'),skip=a.host.querySelector('[data-tm-skip]');
 const showStatus=(s,c='')=>{status.textContent=s;status.className='tm-status '+c};
 const transcript=a.host.querySelector('[data-tm-heard]');
 if(ko)status.closest('.tm-card')?.setAttribute('data-korean','');
 const freeRetry=(message='음성이 정확하게 인식되지 않은 것 같아요. 다시 한번 말해 주세요.')=>{if(!tmActive(a,q)||answered)return;showStatus(message,'retry');micLabel.textContent='다시 말하기 · 점수 차감 없음';mic.disabled=false;ref.hidden=true;next.hidden=true};
 const updateQuestionScore=()=>{const score=a.host.querySelector('.spv1-head b');if(score&&!ko)score.textContent=done+' / '+total+' · 문장 '+tmAssess(a,q,assisted)+'%'};
 const advance=(correct,heard,feedback,skipped=false)=>{if(!tmActive(a,q)||answered)return;answered=true;const nextQueue=tmCredit(a,q,assisted,correct,skipped);if(appeal)appeal.hidden=true;if(skip)skip.hidden=true;mic.disabled=true;micLabel.textContent='';showStatus(skipped?'건너뛰었어요.':correct?'정답입니다!':feedback||'다시 복습해 보세요.',correct?'good':'bad');if(!correct&&ko){ref.hidden=false;ref.textContent='해석 예시: '+q.ko}const completed=tmProgress(a),heading=a.host.querySelector('.spv1-head b'),bar=a.host.querySelector('.tm-progress i');if(heading)heading.textContent=completed+' / '+total+(ko?'':' · 문장 '+tmAssess(a,q,assisted)+'%');if(bar)bar.style.width=Math.round(completed/total*100)+'%';next.hidden=false;next.onclick=()=>{if(!tmActive(a,q))return;a.queue=nextQueue;tmRender(a)}};
 const grade=async heard=>{if(!tmActive(a,q)||answered||waiting)return;if(!heard.trim()){if(ko)freeRetry('음성이 인식되지 않았어요. 다시 말해 주세요.');else{showStatus('음성이 인식되지 않았어요. 다시 말해 주세요.');mic.disabled=false}return}waiting=true;mic.disabled=true;showStatus(ko?'AI Willi가 해석을 확인하고 있어요…':heard);try{if(ko){transcript.hidden=false;transcript.textContent='인식된 문장: '+heard;const passageContext=a.items.filter(item=>item.passageId===q.passageId).sort((x,y)=>x.sentenceOrder-y.sentenceOrder).map(item=>({order:item.sentenceOrder,speaker:item.speaker,english:item.text}));const verdict=await gradeWithAiWilli({id:q.id,prompt:'영어 문장의 뜻을 자연스러운 한국어로 말하세요.',context:{english:q.text,speaker:q.speaker,passageTitle:q.passageTitle,sentenceOrder:q.sentenceOrder,passageContext},answer:[q.ko],form:'write',tracking:{questionType:'full_sentence_translation'}},heard,{family:'spoken_korean_comprehension',semanticRule:'Assess understanding of the English meaning, not literal translation. Accept 반말, 존댓말 and all Korean speech levels equally; never reject or request a retry for register alone.',constraints:{}});if(tmActive(a,q)){if(verdict.verdict==='correct')advance(true,heard,'');else if(verdict.verdict==='incorrect')advance(false,heard,verdict.explanationKo);else freeRetry()}}else{const spoken=tmEnglish(tmSpokenText(heard,q.text)),alignment=tmFullAttempt(target,spoken,names);retained=alignment.matched;green=tmRememberGreen(green,retained);const allGreen=tmAllGreen(green,target.length);a.locked={questionId:q.id,assisted,indices:[...retained],greenIndices:[...green],complete:alignment.correct||allGreen,fullSentence:true,similarity:alignment.similarity};showWords(green,true);transcript.hidden=false;transcript.textContent='인식된 문장: '+heard;if(alignment.correct||allGreen){tmSave(a);advance(true,heard,'');if(allGreen&&!alignment.correct)showStatus('통과! · 모든 단어 인식 완료','good');else if(alignment.similarity<100)showStatus('통과! · 문장 일치율 '+Math.floor(alignment.similarity)+'%','good');else if(alignment.tolerated)showStatus('정답입니다! · 음성 인식 보정','good')}else{tmChangeRetry(a,q,assisted,1);failedTranscript=heard;appealUsed=false;if(appeal){appeal.hidden=!appealReceipt;appeal.disabled=false;appeal.textContent='AI에게 다시 확인 요청'}tmSave(a);updateQuestionScore();showStatus('이번 일치율 '+Math.floor(alignment.similarity)+'% · 80% 이상이면 통과! 초록색 단어도 포함해서 문장 전체를 다시 말해 주세요.','bad');micLabel.textContent='다시 말하기';mic.disabled=false;next.hidden=true}}}catch(e){if(tmActive(a,q)){if(ko)freeRetry('답을 확인하지 못했어요. 다시 말해 주세요.');else{showStatus('답을 확인하지 못했어요. 다시 말해 주세요.','bad');mic.disabled=false}}}finally{waiting=false}};
 mountSharedSpeechMic(mic,{standalone:true});
 const micLabel=a.host.querySelector('[data-tm-mic-label]');
 let finalTranscript='',lastStatus='';
 const getToken=async(force=false)=>{const current=()=>window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';if(!force&&current())return current();const fn=window.WillenaAPI?.fetch?window.WillenaAPI.fetch.bind(window.WillenaAPI):fetch;const res=await fn('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{credentials:'include',cache:'no-store'});const d=await res.json().catch(()=>null);if(!res.ok||!d?.access_token)throw Error('로그인이 만료됐어요. 다시 로그인해 주세요.');window.WillenaAPI?.setLocalTokens?.(d.access_token,d.refresh_token||'');return d.access_token};
 const recorder=createFreeTalkingRecorder({
  getToken,language:ko?'ko':'en',silenceMs:5000,startGraceMs:10000,maxMs:30000,
  onStatus:message=>{if(!tmActive(a,q)||answered||waiting)return;lastStatus=message;micLabel.textContent=message},
  onProgress:progress=>{if(tmActive(a,q))setSpeechMicProgress(mic,progress)},
  onQuiet:()=>{if(tmActive(a,q)){if(ko)freeRetry('목소리가 잘 안 들려요. 다시 말해 주세요.');else{showStatus('목소리가 잘 안 들려요. 다시 말해 주세요.','bad');showWords(green)}}},
  onPreviewState:ko?undefined:phase=>{if(!tmActive(a,q)||answered||waiting||!recorder.isRecording())return;if(phase==='unavailable'){transcript.hidden=false;transcript.textContent='실시간 받아쓰기를 지원하지 않아요. 녹음 후 인식된 문장을 보여드려요.'}},
  onInterimTranscript:ko?undefined:heard=>{if(!tmActive(a,q)||answered||waiting)return;transcript.hidden=false;transcript.textContent='실시간 인식: '+heard;showWords(green,false,tmFullAttempt(target,tmEnglish(tmSpokenText(heard,q.text)),names).matched)},
  onTranscript:(heard,meta)=>{if(tmActive(a,q)){finalTranscript=heard;appealReceipt=meta?.appealReceipt||null}},
  onState:({recording,processing,starting})=>{
   if(!tmActive(a,q)||answered)return;setSpeechMicState(mic,{recording,processing,starting});if(starting){showStatus('마이크 연결 중 · 잠시 기다려 주세요.');micLabel.textContent='초록색이 되면 말하세요.'}else if(recording){showStatus('지금 말하세요!','good');micLabel.textContent='녹음 중 · 눌러서 종료'}else if(processing){showStatus('음성 확인 중…');micLabel.textContent='AI가 확인하고 있어요.';}
   else if(finalTranscript){const heard=finalTranscript;finalTranscript='';showStatus(heard);void grade(heard)}
   else if(!waiting){if(ko&&lastStatus&&/다시|실패|초과|인식되지|들리지|문제가/.test(lastStatus))freeRetry(lastStatus);else showStatus(lastStatus||'눌러서 말하기');}
  }
 });
 mic.onclick=()=>{if(!tmActive(a,q)||waiting||answered||appealPending||recorder.isProcessing())return;if(recorder.isRecording()){recorder.stop();return}finalTranscript='';lastStatus='';appealReceipt=null;appealUsed=false;failedTranscript='';if(appeal)appeal.hidden=true;transcript.hidden=ko;transcript.textContent=ko?'':'실시간 인식 준비 중…';retryMask=Boolean(a.locked?.questionId===q.id&&a.locked?.assisted===assisted);showWords(green,false);setSpeechMicProgress(mic,0);void recorder.start(a.unitId,q.id,ko?'text-master-ko':'text-master-en')};
 if(appeal)appeal.onclick=async()=>{
  if(!tmActive(a,q)||answered||waiting||appealPending||appealUsed||!appealReceipt||!failedTranscript||recorder.isRecording()||recorder.isProcessing())return;
  appealPending=true;appeal.disabled=true;mic.disabled=true;appeal.textContent='AI 확인 중…';
  try{
   const send=async force=>fetch('/api/free-talking-transcribe',{method:'POST',credentials:'include',headers:{Authorization:'Bearer '+await getToken(force),'Content-Type':'application/json'},body:JSON.stringify({action:'text-master-appeal',receipt:appealReceipt}),cache:'no-store'});
   let response=await send(false);if(response.status===401)response=await send(true);const result=await response.json().catch(()=>null);
   if(!tmActive(a,q)||answered)return;
   if(!response.ok||!result?.success)throw Error(result?.error||'AI 확인에 실패했어요.');
   appealUsed=true;appeal.hidden=true;
   if(!result.approved){showStatus(result.reason_ko||'음성 인식 오류로 확인되지 않았어요. 다시 말해 주세요.','bad');return}
   const corrected=tmEnglish(tmSpokenText(result.corrected_transcript,q.text)),merged=tmFullAttempt(target,corrected,names);
   // Review only this recording, never combine words across attempts.
   retained=merged.matched;green=tmRememberGreen(green,retained);const allGreen=tmAllGreen(green,target.length);a.locked={questionId:q.id,assisted,indices:[...retained],greenIndices:[...green],complete:merged.correct||allGreen,fullSentence:true,similarity:merged.similarity};showWords(green,true);
   transcript.textContent='인식된 문장: '+failedTranscript;
   if(merged.correct||allGreen){tmChangeRetry(a,q,assisted,-1);updateQuestionScore();tmSave(a);advance(true,failedTranscript,'');showStatus(allGreen&&!merged.correct?'통과! · 모든 단어 인식 완료':'AI 확인 완료 · 감점 복구'+(merged.similarity<100?' · 문장 일치율 '+Math.floor(merged.similarity)+'%':''),'good')}
   else{tmSave(a);showStatus('AI가 인식 오류를 수정했어요. 문장 전체를 다시 말해 주세요.','bad')}
  }catch(e){if(tmActive(a,q)&&!answered){showStatus(String(e?.message||e),'bad');appeal.hidden=false;appeal.textContent='AI에게 다시 확인 요청'}}
  finally{appealPending=false;if(tmActive(a,q)&&!answered){mic.disabled=false;appeal.disabled=appealUsed;}}
 };
 a.cancelMic=()=>recorder.cancel();
 if(skip)skip.onclick=()=>{if(!tmActive(a,q)||answered||waiting||appealPending||recorder.isProcessing())return;tmRecordSkip(a,q,assisted,failedTranscript||finalTranscript);advance(true,'','',true);recorder.cancel();next.click()};
 if(!ko&&(tmAllGreen(green,target.length)||(a.locked?.fullSentence===true&&a.locked?.complete===true&&target.length>0&&5*retained.size>=4*target.length&&(retained.size===target.length||a.locked.similarity>=80)))){a.locked={...a.locked,questionId:q.id,assisted,indices:[...retained],complete:true,fullSentence:true};tmSave(a);advance(true,'','');}
}
const tmKey=(planId,unitId,passageId)=>'willena:text-master:v1:'+String(trackingState().user?.id||'')+':'+planId+':'+unitId+(passageId?':'+passageId:'');
const tmSignature=rows=>JSON.stringify(rows.map(q=>[q.id,q.text,q.ko,q.speaker]));
function tmPassageState(planId,unitId,passageId,rows){
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
 const saved=read(tmKey(planId,unitId,passageId));if(saved?.version===1&&saved.signature===tmSignature(rows))return saved;
 const old=read(tmKey(planId,unitId));if(old?.version!==1)return null;
 try{const oldSig=new Map(JSON.parse(old.signature).map(row=>[row[0],JSON.stringify(row)]));if(!rows.every(q=>oldSig.get(q.id)===JSON.stringify([q.id,q.text,q.ko,q.speaker])))return null;
 const ids=new Set(rows.map(q=>q.id)),filter=a=>Array.isArray(a)?a.filter(id=>ids.has(id)):[];const meaning=filter(old.meaning);return{version:1,signature:tmSignature(rows),round:meaning.length===rows.length?2:1,queue:filter(old.queue),meaning,assisted:filter(old.assisted),mastered:filter(old.mastered),retries:0,bestEnglish:null,lastEnglish:null}}catch{return null}
}
export async function listTextMasterPassages(planId,unitId){
 if(!textMasterAllowed())return [];
 const rows=await loadItems(unitId),groups=new Map();
 for(const q of rows){if(!q.passageId)continue;if(!groups.has(q.passageId))groups.set(q.passageId,[]);groups.get(q.passageId).push(q)}
 return [...groups].map(([id,items])=>{const saved=tmPassageState(planId,unitId,id,items),valid=new Set(items.map(q=>q.id)),count=a=>new Set((Array.isArray(a)?a:[]).filter(x=>valid.has(x))).size,meaning=count(saved?.meaning),mastered=count(saved?.mastered),assisted=Math.max(mastered,count(saved?.assisted));const pending=saved?.locked,question=items.find(q=>q.id===pending?.questionId);let pendingHint=0,pendingRecall=0;if(question&&pending.fullSentence===true&&pending.complete===true&&Array.isArray(pending.indices)&&(new Set(pending.indices.filter(i=>Number.isInteger(i)&&i>=0&&i<tmEnglish(tmTargetText(question.text)).length)).size===tmEnglish(tmTargetText(question.text)).length||(pending.similarity>=80&&5*new Set(pending.indices.filter(i=>Number.isInteger(i)&&i>=0&&i<tmEnglish(tmTargetText(question.text)).length)).size>=4*tmEnglish(tmTargetText(question.text)).length))){if(pending.assisted&&!saved.assisted?.includes(question.id))pendingHint=1;if(!pending.assisted&&!saved.mastered?.includes(question.id))pendingRecall=1}return{id,title:items[0].passageTitle,dialogue:items.some(q=>q.speaker),total:items.length,meaning,mastered:Math.min(items.length,mastered+pendingRecall),assisted:Math.min(items.length,assisted+pendingHint),bestEnglish:saved?.scoreVersion===2&&Number.isFinite(saved?.bestEnglish)?saved.bestEnglish:null,lastEnglish:saved?.scoreVersion===2&&Number.isFinite(saved?.lastEnglish)?saved.lastEnglish:null,percent:Math.round((meaning+mastered)/(2*items.length)*100)}})
}
export async function startTextMaster({host,plan,lesson,unitId,passageId=null,mode='korean',onExit}){
 stopTextMaster();if(!textMasterAllowed()||!passageId||!tmCatalog.some(x=>String(x.plan_id)===String(plan.id)&&x.unit_id===unitId&&x.passage_id===passageId))throw Error('배정된 본문이 아닙니다.');
 tmStyles();ensureStyles();const a={host,plan,lesson,unitId,passageId,onExit,round:mode==='english'?2:1,items:[],queue:[],queues:{1:[],2:[]},locked:null,retries:0,questionRetries:{},questionScores:{},skippedSentences:{},legacyBest:null,bestEnglish:null,lastEnglish:null,meaning:new Set(),assisted:new Set(),mastered:new Set(),recognition:null,key:tmKey(plan.id,unitId,passageId)};tm=a;host.innerHTML='<div class="loading">본문 문장을 불러오는 중...</div>';const allRows=await loadItems(unitId);const rows=passageId?allRows.filter(q=>q.passageId===String(passageId)):allRows;if(tm!==a||!host.isConnected||!textMasterAllowed())return;
 if(!rows.length||rows.some(q=>!q.ko)){host.innerHTML='<button class="back" data-tm-back>← 돌아가기</button><div class="empty">본문 또는 한국어 번역이 아직 준비되지 않았습니다.</div>';host.querySelector('[data-tm-back]').onclick=onExit;return}
 a.items=rows;a.queue=[...rows];a.signature=tmSignature(rows);if(passageId){const prior=tmPassageState(plan.id,unitId,passageId,rows);if(prior)try{localStorage.setItem(a.key,JSON.stringify(prior))}catch{}}tmRestore(a);tmRender(a);
}
