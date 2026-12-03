import {mountAiWilliHelper} from '../shared/ai-willi.js?v=20261201-memory-feedback2';
import {refreshTrackingState} from './tracking-client.js?v=20261102-mobile-refresh';
async function getVerbMemoryAccessToken(force=false){const token=()=>window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';if(!force&&token())return token();await refreshTrackingState();return token();}
const vm=(function memoryModule(){
'use strict';
const ENDPOINT='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/verb_memory_v1';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const $=(s,r=document)=>r.querySelector(s);
const el=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n};
const button=(text,fn,cls='vm-button')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
function shuffle(xs){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
let dialog,body,closeButton,activePlan,activeDeck,renderer,Renderer,run=0,busy=false,selected=null,placed={},order=[],questions=[],responses=[],index=0,drag=null,ignoreClickUntil=0;
let navControls=null,memoryRoute=null,planIds=[],menuButton,reviewMode=false;
const listCache=new Map();
const listPending=new Map();
const listRevision=new Map();
const LIST_TTL=30000;
function topicProgress(deck){
  const stages=Math.max(1,deck.stages?.length||1);
  const total=stages+1;
  const done=deck.phase==='complete'?total:deck.phase==='quiz'?stages:Math.max(0,Math.min(stages-1,Number(deck.stage_index)||0));
  return Math.round(100*done/total);
}
function progressRing(deck){
  const pct=topicProgress(deck),ring=el('span','ring vm-progress-ring');
  ring.style.setProperty('--p',pct+'%');ring.setAttribute('aria-label',pct+'% 완료');
  ring.append(el('b','',pct+'%'));return ring;
}
async function listForPlan(planId){
  const id=String(planId),cached=listCache.get(id);
  if(cached&&Date.now()-cached.at<LIST_TTL)return cached.decks;
  if(listPending.has(id))return listPending.get(id);
  const revision=listRevision.get(id)||0;
  const p=rpc('list',null,null,null,id).then(decks=>{
    if(!Array.isArray(decks))throw Error('문법 목록을 불러오지 못했습니다.');
    if((listRevision.get(id)||0)!==revision)return listForPlan(id);
    listCache.set(id,{at:Date.now(),decks});return decks;
  }).finally(()=>{if(listPending.get(id)===p)listPending.delete(id)});
  listPending.set(id,p);return p;
}
async function progressForPlans(ids){
  const rows=await Promise.all([...new Set(ids.map(String))].map(listForPlan));
  const decks=rows.flat();
  return {percent:decks.length?Math.round(decks.reduce((n,d)=>n+topicProgress(d),0)/decks.length):0,completed:decks.filter(d=>d.phase==='complete').length,total:decks.length};
}
function notifyProgress(){
  const id=String(activePlan),deck=activeDeck;
  if(!id||!deck)return;
  listRevision.set(id,(listRevision.get(id)||0)+1);
  listPending.delete(id);
  const cached=listCache.get(id);
  if(cached)listCache.set(id,{at:cached.at,decks:cached.decks.map(d=>d.id===deck.id?{...d,phase:deck.phase,stage_index:deck.stage_index,sort_attempts:deck.sort_attempts,quiz_attempts:deck.quiz_attempts}:d)});
  window.dispatchEvent(new CustomEvent('willena:verb-memory-progress'));
}
async function rpc(action,deck=null,payload=null,event=null,planId=activePlan){
  const requestRun=run;
  let t=await getVerbMemoryAccessToken();
  if(!t)throw Error('로그인이 필요합니다.');
  const send=access=>fetch(ENDPOINT,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({p_plan:planId,p_action:action,p_deck:deck,p_payload:payload,p_event:event}),cache:'no-store',credentials:'omit'});
  let res=await send(t);
  if(res.status===401){t=await getVerbMemoryAccessToken(true);if(t)res=await send(t)}
  const data=await res.json().catch(()=>null);
  if(!res.ok)throw Error(data?.message||'서버 연결을 확인해 주세요.');
  if(requestRun!==run&&['sort','quiz'].includes(action)){invalidatePlanList(planId);window.dispatchEvent(new CustomEvent('willena:verb-memory-progress'))}
  return data;
}
function ensureDialog(){
  if(dialog)return;
  dialog=el('dialog','vm-dialog');
  dialog.setAttribute('aria-label','문법 암기');
  const header=el('header','vm-header');menuButton=button('‹ 뒤로',()=>{if(!busy)navControls?.back()},'vm-close');menuButton.hidden=true;header.append(menuButton,el('strong','','문법 암기'));
  closeButton=button('닫기',()=>{if(!busy)navControls?.close()},'vm-close');
  header.append(closeButton);body=el('main','vm-body');dialog.append(header,body);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(!busy)navControls?.back()});
  window.addEventListener('pointermove',moveDrag,{passive:false});
  window.addEventListener('pointerup',endDrag);
  window.addEventListener('pointercancel',cancelDrag);
}
function disposeRenderer(){if(renderer?.__willenaTextModeListener)window.removeEventListener('willena:test-prep-big-text',renderer.__willenaTextModeListener);renderer=null}
function clean(){cancelDrag();disposeRenderer();body.replaceChildren();body.scrollTop=0}
function heading(title,sub){body.append(el('h2','vm-title',title));if(sub)body.append(el('p','vm-sub',sub))}
function loading(text='불러오는 중…'){clean();heading(activeDeck?.title||'문법 암기',text)}
function error(e,retry){clean();heading('다시 시도해 주세요.','연결을 확인한 후 다시 시도하세요.');body.append(el('p','vm-error',e.message||String(e)),button('다시 시도',retry,'vm-primary'))}
function currentStage(){return activeDeck?.stages?.[activeDeck.stage_index||0]||null}
function groups(){return currentStage()?.groups||activeDeck.groups}
function words(){return groups().flatMap(g=>g.words)}
function stageLabel(suffix){const st=currentStage();return st?((activeDeck.stage_index||0)+1)+' / '+activeDeck.stages.length+' · '+st.title+' · '+suffix:'1 / 2 · '+suffix}
function recallTotal(){return activeDeck.stages?.length?activeDeck.stages.reduce((n,s)=>n+(['table','chunks'].includes(s.type)?s.rows.reduce((a,r)=>a+r.answers.length,0):s.groups.reduce((a,g)=>a+g.words.length,0)),0):activeDeck.groups.flatMap(g=>g.words).length}
function cleanAnswer(value){return String(value||'').trim().replace(/\s+/g,' ')}
function memoryTerm(){return currentStage()?'항목':'동사'}
function count(){return Object.keys(placed).length}
function setBusy(v){busy=v;closeButton.disabled=v;menuButton.disabled=v}
function invalidatePlanList(planId){
  if(!planId)return;
  const id=String(planId);listCache.delete(id);listRevision.set(id,(listRevision.get(id)||0)+1);listPending.delete(id);
}
function invalidateActiveList(){invalidatePlanList(activePlan)}
function closeMemory(){
  if(!dialog)return;
  if(busy)invalidateActiveList();
  run++;setBusy(false);clean();activeDeck=null;activePlan=null;navControls=null;memoryRoute=null;
  if(dialog.open)dialog.close();
}
async function open(ids,rendererClass,controls,route){
  ensureDialog();
  if(busy)invalidateActiveList();
  run++;setBusy(false);
  Renderer=rendererClass;planIds=[...new Set(ids.map(String))];navControls=controls;memoryRoute=route;
  if(!dialog.open)dialog.showModal();
  await showMenu(route);
}
async function showMenu(target=memoryRoute){
  if(busy)return;
  const r=++run;activeDeck=null;activePlan=null;menuButton.hidden=true;loading();
  try{
    const rows=await Promise.all(planIds.map(async planId=>({planId,decks:await listForPlan(planId)})));
    if(r!==run||!dialog.open)return;
    clean();heading('핵심 문법 암기','시험 범위에 맞는 문법을 복습하세요.');
    const topics=rows.flatMap(x=>Array.isArray(x.decks)?x.decks.map(d=>({planId:x.planId,deck:d})):[]);
    if(target?.memoryPanel!=='menu'&&target?.memoryDeck){const match=topics.find(x=>x.planId===target.memoryTopicPlan&&x.deck.id===target.memoryDeck);if(match){selectTopic(match.planId,match.deck,target.memoryPanel==='exercise');return}}
    if(!topics.length){body.append(el('p','vm-note','배정된 문법이 없습니다.'));return}
    const done=topics.filter(x=>x.deck.phase==='complete').length;
    body.append(el('p','vm-sub',done+' / '+topics.length+' 완료'));
    const list=el('div','vm-topic-list');
    for(const {planId,deck} of topics){
      const status=deck.phase==='complete'?'완료':deck.phase==='quiz'?'실전 응용':'학습 및 암기';
      const item=button('',()=>navControls?.topic(planId,deck.id),'vm-topic');
      const copy=el('span','vm-topic-copy');copy.append(el('strong','',deck.title+(topics.filter(x=>x.deck.title===deck.title).length>1?(deck.id.endsWith('-ybm')?' (YBM)':deck.id.endsWith('-donga')?' (동아)':'') :'')),el('small','',(deck.stages?.length?deck.stages.length+'단계 암기':deck.groups.flatMap(g=>g.words).length+'개 동사')+' · 실전 5문제'));
      item.append(copy,progressRing(deck));item.setAttribute('aria-label',deck.title+' · '+status+' · '+topicProgress(deck)+'% 완료');list.append(item);
    }
    body.append(list);
  }catch(e){if(r===run&&dialog.open)error(e,()=>showMenu(target))}
}
function selectTopic(planId,deck,exercise=false){
  run++;reviewMode=false;activePlan=planId;activeDeck=deck;menuButton.hidden=false;
  if(deck.phase==='complete'){completed();return}
  if(deck.phase==='quiz'){if(exercise)void loadQuiz();else quizIntro();return}
  if(exercise)startSort();else learn();
}
function beginExercise(){
  if(busy)return;
  if(!reviewMode&&memoryRoute?.memoryPanel!=='exercise'){navControls?.exercise();return}
  if(activeDeck.phase==='quiz')void loadQuiz();else startSort();
}
function studyBack(){if(!reviewMode&&memoryRoute?.memoryPanel==='exercise')navControls?.back();else learn()}
function learn(){
  clean();heading(activeDeck.title,stageLabel('학습'));
  const stage=currentStage();
  if(stage?.type==='chunks'){
    body.append(el('p','vm-instruction',stage.note));
    const examples=el('div','vm-wrong-list');
    for(const row of stage.rows){
      const example=el('div','vm-question-error');
      for(const line of row.label.split(' / '))example.append(el('p','',line));
      const answer=row.answers[0][0].replace(/^./,c=>c.toUpperCase()).replace(/\bi\b/g,'I');
      example.append(el('strong','',answer+'.'));examples.append(example);
    }
    body.append(examples,button('암기 확인 시작',beginExercise,'vm-primary'));return;
  }
  if(stage?.type==='table'){
    body.append(el('p','vm-instruction',stage.note),makeTable(stage,false),button('암기 확인 시작',beginExercise,'vm-primary'));
    return;
  }
  body.append(el('p','vm-instruction',stage?stage.note:'각 그룹의 동사를 모두 기억하세요. 준비되면 암기 확인을 시작하세요.'));
  const board=el('div','vm-board');board.style.setProperty('--vm-cols',groups().length);
  for(const g of groups()){const col=el('section','vm-learn-col');col.append(el('h3','vm-group-label',g.label));const list=el('div','vm-learn-words');for(const w of g.words)list.append(el('span','',w));col.append(list,el('p','vm-example',g.example));board.append(col)}
  body.append(board);if(!stage)body.append(el('p','vm-note',activeDeck.note));
  body.append(button('암기 확인 시작',beginExercise,'vm-primary'))
}
function retrySortPlacement(payload,errors,mix=shuffle){
  const wrong=new Set(errors.map(e=>e.word).filter(w=>Object.prototype.hasOwnProperty.call(payload,w)));
  const correct=Object.keys(payload).filter(w=>!wrong.has(w));
  const extra=mix(correct).slice(0,wrong.size*2);
  const returned=new Set([...wrong,...extra]);
  return {kept:Object.fromEntries(Object.entries(payload).filter(([w])=>!returned.has(w))),returned:returned.size,extra:extra.length};
}
function resumeSort(retry){
  placed={...retry.kept};selected=null;
  if(currentStage()?.type==='chunks'){renderChunkRecall();return}
  order=shuffle(words());renderSort();
}
function startSort(){
  placed={};selected=null;
  const st=currentStage();
  if(st?.type==='table'){renderTableRecall();return}
  if(st?.type==='chunks'){renderChunkRecall();return}
  order=shuffle(words());renderSort()
}
function bindChunkDrag(host,instance){
  let gesture=null,ignoreClickUntil=0;
  const reset=()=>{gesture?.ghost?.remove();gesture=null};
  host.addEventListener('click',e=>{if(performance.now()<ignoreClickUntil&&e.target.closest('[data-chip],[data-built]')){e.preventDefault();e.stopImmediatePropagation()}},true);
  host.addEventListener('pointerdown',e=>{
    const chip=e.target.closest('[data-chip],[data-built]');if(!chip||e.button!==0||instance.disabled)return;
    reset();const fromBuild=chip.hasAttribute('data-built'),key=Number(fromBuild?chip.dataset.built:chip.dataset.chip);
    if(!Number.isInteger(key))return;
    gesture={pointerId:e.pointerId,x:e.clientX,y:e.clientY,key,fromBuild,chip,ghost:null};
    try{chip.setPointerCapture(e.pointerId)}catch(_){}
  });
  host.addEventListener('pointermove',e=>{
    if(!gesture||gesture.pointerId!==e.pointerId)return;
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<7)return;
    if(!gesture.ghost){gesture.ghost=el('div','vm-drag-ghost',gesture.chip.textContent);gesture.ghost.style.pointerEvents='none';dialog.append(gesture.ghost)}
    e.preventDefault();gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
  },{passive:false});
  host.addEventListener('pointerup',e=>{
    if(!gesture||gesture.pointerId!==e.pointerId)return;
    const g=gesture,wasDrag=!!g.ghost;reset();if(!wasDrag)return;
    ignoreClickUntil=performance.now()+350;
    const target=document.elementFromPoint(e.clientX,e.clientY);
    if(!host.contains(target)||instance.disabled)return;
    const before=instance.state.order.slice();
    if(target?.closest('[data-build]')&&!g.fromBuild&&!before.includes(g.key))instance.state.order.push(g.key);
    else if(target?.closest('[data-pool]')&&g.fromBuild)instance.state.order=before.filter(x=>x!==g.key);
    else return;
    instance.syncOrder();instance.emit();
  });
  host.addEventListener('pointercancel',reset);
}
function chunkResponse(instance){
  return String(instance?.getResponse()||'').trim();
}
function renderChunkRecall(){
  clean();heading(activeDeck.title,stageLabel('암기 확인'));
  const stage=currentStage(),rows=stage.rows,remaining=rows.map((row,i)=>({row,i})).filter(({i})=>!Object.prototype.hasOwnProperty.call(placed,i+':0'));
  if(!remaining.length){submitSort({...placed},crypto.randomUUID());return}
  const {row,i}=remaining[0];
  body.append(el('p','vm-instruction',(rows.length-remaining.length+1)+' / '+rows.length+' · 필요한 어구만 순서대로 사용하세요.'));
  const host=el('div','question-card vm-question vm-chunk-recall'),next=button(remaining.length===1?'채점하기':'다음 문장',()=>{},'vm-primary');
  next.disabled=true;body.append(host,next);
  const q={id:'verb-memory:'+activeDeck.id+':chunks:'+i,form:'chunks',skill:'grammar',prompt:row.prompt||'두 문장을 하나로 연결하세요.',context:{sentences:row.label.split(' / ')},chips:shuffle([...row.chips]),answer:[],input:{language:'english'},grading:{constraints:{}},metadata:{}};
  renderer=new Renderer(host).render(q,{onChange:()=>{}});
  const instance=renderer;
  instance.onChange=()=>{next.disabled=!chunkResponse(instance)};
  bindChunkDrag(host,instance);
  next.onclick=()=>{
    if(busy)return;
    const response=chunkResponse(instance);if(!response)return;
    placed[i+':0']=response;
    instance.setDisabled(true);next.disabled=true;
    if(remaining.length===1)submitSort({...placed},crypto.randomUUID());else renderChunkRecall();
  };
  body.append(button('학습표 다시 보기',studyBack,'vm-link'));
}

function makeTable(stage,recall){
  const table=el('table','vm-form-table');
  const thead=el('thead'),tr=el('tr');tr.append(el('th','',stage.columnLabel||'원급'));for(const name of stage.columns)tr.append(el('th','',name));thead.append(tr);table.append(thead);
  const tbody=el('tbody');
  const rows=stage.rows.map((row,i)=>({row,i}));
  for(const {row,i} of (recall?shuffle(rows):rows)){
    const tr=el('tr');tr.append(el('th','',row.label));
    row.answers.forEach((accepted,j)=>{
      const td=el('td');
      if(!recall){td.textContent=accepted.join(' / ')}
      else{
        const input=el('input','vm-form-input');input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.lang='en';input.placeholder='?';input.setAttribute('aria-label',row.label+' '+stage.columns[j]);input.dataset.cell=i+':'+j;input.value=placed[input.dataset.cell]||'';
        input.addEventListener('input',()=>{placed[input.dataset.cell]=input.value;const btn=body.querySelector('[data-vm-submit-table]');if(btn)btn.disabled=stage.rows.some((r,ri)=>r.answers.some((_,ci)=>!cleanAnswer(placed[ri+':'+ci])))});
        td.append(input)
      }
      tr.append(td)
    });
    tbody.append(tr)
  }
  table.append(tbody);return table
}
function renderTableRecall(){
  clean();heading(activeDeck.title,stageLabel('암기 확인'));const stage=currentStage();
  body.append(el('p','vm-instruction','빈칸을 모두 채우세요.'),makeTable(stage,true));
  const submit=button('채점하기',()=>submitSort({...placed},crypto.randomUUID()),'vm-primary');submit.disabled=true;submit.dataset.vmSubmitTable='1';body.append(submit,button('학습표 다시 보기',studyBack,'vm-link'))
}
function cancelDrag(){if(!drag)return;drag.ghost?.remove();drag=null}
function moveDrag(e){if(!drag||drag.pointer!==e.pointerId)return;
  const d=drag;if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
  if(!d.ghost){d.ghost=el('div','vm-drag-ghost',d.word);dialog.append(d.ghost)}
  e.preventDefault();d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
}
function endDrag(e){if(!drag||drag.pointer!==e.pointerId)return;const d=drag;if(!d.ghost){cancelDrag();return}
  const zone=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-vm-zone]');ignoreClickUntil=Date.now()+300;cancelDrag();
  if(zone&&body.contains(zone))put(d.word,zone.dataset.vmZone);else{selected=d.word;renderSort()}
}
function put(w,zone){if(busy||!w)return;if(zone==='pool')delete placed[w];else if(groups().some(g=>g.label===zone))placed[w]=zone;selected=null;renderSort()}
function chip(word){
  const b=button(word,()=>{if(Date.now()<ignoreClickUntil||busy)return;selected=selected===word?null:word;renderSort()},'vm-chip'+(selected===word?' selected':''));
  b.setAttribute('aria-pressed',String(selected===word));
  b.addEventListener('pointerdown',e=>{if(busy||e.button!==0)return;cancelDrag();drag={word,pointer:e.pointerId,x:e.clientX,y:e.clientY,ghost:null};try{b.setPointerCapture(e.pointerId)}catch(_){}});
  return b;
}
function renderSort(){
  const old=body.scrollTop;clean();heading(activeDeck.title,stageLabel('암기 확인'));
  const meta=el('div','vm-meta');meta.append(el('span','',memoryTerm()+'을(를) 알맞은 그룹으로 옮기세요.'),el('strong','',count()+' / '+words().length));body.append(meta);
  const board=el('div','vm-board');board.style.setProperty('--vm-cols',groups().length);
  for(const g of groups()){const zone=el('section','vm-zone');zone.dataset.vmZone=g.label;zone.append(el('h3','vm-group-label',g.label));const list=el('div','vm-chips');for(const w of order.filter(w=>placed[w]===g.label))list.append(chip(w));zone.append(list);zone.onclick=e=>{if(!e.target.closest('.vm-chip')&&selected&&Date.now()>=ignoreClickUntil)put(selected,g.label)};board.append(zone)}
  const pool=el('section','vm-pool');pool.dataset.vmZone='pool';const poolLabel=el('div','vm-meta');poolLabel.append(el('strong','',currentStage()?'보기':'동사 모음'),el('span','',(words().length-count())+'개 남음'));pool.append(poolLabel);
  const list=el('div','vm-chips');for(const w of order.filter(w=>!(w in placed)))list.append(chip(w));pool.append(list);pool.onclick=e=>{if(!e.target.closest('.vm-chip')&&selected&&Date.now()>=ignoreClickUntil)put(selected,'pool')};
  body.append(board,pool);
  const submit=button('채점하기',()=>submitSort({...placed},crypto.randomUUID()),'vm-primary');submit.disabled=count()!==words().length;body.append(submit,button('학습표 다시 보기',studyBack,'vm-link'));body.scrollTop=old;
}
async function submitSort(payload,event){
  if(busy)return;setBusy(true);loading('채점 중…');const r=run;
  try{const result=await rpc(reviewMode?'practice_sort':'sort',activeDeck.id,reviewMode?{stage_index:activeDeck.stage_index,answers:payload}:payload,event);if(r!==run||!dialog.open)return;
    activeDeck.phase=result.phase;if(!reviewMode)activeDeck.sort_attempts=result.sort_attempts;
    if(Number.isInteger(result.stage_index))activeDeck.stage_index=result.stage_index;if(!reviewMode)notifyProgress();
    if(result.phase==='quiz'){quizIntro();return}
    if(result.errors.length===0){learn();return}
    const kind=currentStage()?.type,isTable=kind==='table',isChunks=kind==='chunks';
    const retry=isTable?null:retrySortPlacement(payload,isChunks?result.errors.map(e=>({...e,word:e.key})):result.errors);
    clean();heading('다시 도전하세요.',(result.total-result.errors.length)+' / '+result.total+' · 모두 맞혀야 통과합니다.');
    const wrong=el('div','vm-wrong-list');for(const e of result.errors){const line=el('div','vm-wrong-row');line.append(el('strong','',e.word),el('span','vm-wrong','내 답: '+e.selected),el('span','vm-right','정답: '+e.correct));wrong.append(line)}
    body.append(wrong);
    if(retry){
      body.append(button(retry.returned+(isChunks?'개 문장 다시 만들기':'개 다시 분류'),()=>resumeSort(retry),'vm-primary'));
    }else{
      body.append(button('전체 다시 도전',startSort,'vm-primary'));
    }
    body.append(button('학습표 다시 보기',studyBack,'vm-link'))
  }catch(e){if(r===run&&dialog.open)error(e,()=>submitSort(payload,event))}
  finally{if(r===run)setBusy(false)}
}
let quizRound=0,checkedQuestions=[],quizServerShuffled=false;
function quizIntro(){
  clean();heading(activeDeck.title,activeDeck.stages?'실전 응용':'2 / 2 · 실전 응용');
  body.append(el('div','vm-pass','암기 확인 완료'),el('p','vm-instruction','5문제 모두 정답이어야 완료됩니다. 틀린 문제가 있으면 새로운 문제 세트로 다시 도전하세요.'),button('실전 응용 시작',beginExercise,'vm-primary'))
}
async function loadQuiz(){
  if(busy)return;setBusy(true);loading('실전 문제를 불러오는 중…');const r=run;
  try{const data=await rpc('quiz_state',activeDeck.id);if(r!==run||!dialog.open)return;if(!Array.isArray(data?.questions)||data.questions.length!==5||!Array.isArray(data.checked))throw Error('문제 세트가 없습니다.');
    questions=data.questions;quizRound=data.round;quizServerShuffled=data.server_shuffled===true;checkedQuestions=data.checked;responses=checkedQuestions.map(x=>x.selected);index=Math.max(0,checkedQuestions.length-1);renderQuestion()
  }catch(e){if(r===run&&dialog.open)error(e,loadQuiz)}
  finally{if(r===run)setBusy(false)}
}
function setQuizActionLabel(button,label,suffix=''){
  button.textContent=label+suffix;
  button.setAttribute('aria-label',label);
}
function mountSentenceMarks(host,q){
  if(!Array.isArray(q.context?.sentences)||q.context.sentences.length<2||!/(개수|몇\s*개)/u.test(String(q.prompt||'')))return;
  const rows=host.querySelectorAll('.context .context-list > .context-item');
  if(rows.length!==q.context.sentences.length)return;
  rows.forEach((row,i)=>{
    const copy=el('span','vm-mark-copy');
    while(row.firstChild)copy.append(row.firstChild);
    const controls=el('span','vm-mark-controls');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label',(i+1)+'번 문장 표시');
    let mark='';
    const buttons=['O','X'].map(value=>{
      const b=button(value,()=>{
        if(busy||renderer?.disabled||b.disabled)return;
        mark=mark===value?'':value;
        buttons.forEach(other=>other.setAttribute('aria-pressed',String(other.textContent===mark)));
      },'vm-mark-button');
      b.setAttribute('aria-label',value==='O'?'맞다고 생각함':'틀리다고 생각함');
      b.setAttribute('aria-pressed','false');
      b.dataset.mark=value;
      controls.append(b);
      return b;
    });
    row.classList.add('vm-mark-row');
    row.append(copy,controls);
  });
}
function renderQuestion(){
  clean();heading(activeDeck.title,'실전 응용 · '+(index+1)+' / 5');
  const data=questions[index],host=el('div','question-card vm-question'),next=button('채점하기',()=>{},'vm-primary');setQuizActionLabel(next,'채점하기');next.disabled=true;body.append(host,next);
  const q={id:'verb-memory:'+activeDeck.id+':'+quizRound+':'+index,form:'choice',skill:'grammar',prompt:data.prompt,context:data.sentences?.length?{sentences:data.sentences}:{},choices:quizServerShuffled?[...data.choices]:shuffle(data.choices),answer:[],input:{language:'mixed'},grading:{constraints:{}},tracking:{practiceType:'grammar'},metadata:{preserveChoiceOrder:true}};
  renderer=new Renderer(host).render(q,{onChange:(_,has)=>{next.disabled=!has}});
  if(!checkedQuestions[index])mountSentenceMarks(host,q);
  const shownAt=performance.now();let responseMs=null;
  host.querySelector('[data-question-flag]')?.remove();
  function displayFeedback(checked){
    const answerIndex=q.choices.indexOf(checked.answer)+1,selectedIndex=q.choices.indexOf(checked.selected)+1;
    if(answerIndex<1||selectedIndex<1)throw Error('문제 답안이 일치하지 않습니다.');
    q.answer=[String(answerIndex)];
    renderer.state.selected=new Set([String(selectedIndex)]);
    responses[index]=checked.selected;checkedQuestions[index]=checked;
    renderer.setDisabled(true);
    const result={correct:checked.correct,correctAnswer:[checked.answer],method:'exact',message:checked.correct?'':'정답을 확인해 보세요.'};
    renderer.showFeedback(result);
    const rawExplanation=String(checked.explanation||'').trim();
    const rule=activeDeck.id==='so-that-donga2'?'so + 형용사/부사 + that + 주어 + 동사. 부정적인 불가능 결과는 too ~ to, 긍정적인 능력·정도는 enough to로 바꿀 수 있습니다.':activeDeck.id==='although-donga2'?'although / even though + 주어 + 동사, despite / in spite of + 명사·동명사. although와 but으로 같은 두 절을 중복 연결하지 않습니다.':activeDeck.id==='purpose-infinitive-ybm'?'목적의 to부정사는 ~하기 위해라는 의미이며 in order to로 바꿀 수 있습니다. stop to V는 목적, stop V-ing는 중단을 뜻합니다.':activeDeck.id.startsWith('reflexive-')?'주어와 목적어가 같으면 알맞은 재귀대명사를 사용합니다. 단수는 -self, 복수는 -selves입니다.'+(activeDeck.id==='reflexive-ybm'?' 강조 용법은 생략할 수 있으며, by oneself는 혼자서라는 뜻입니다.':''):activeDeck.id==='wh-infinitive-donga2'?'의문사 + to + 동사원형은 명사 역할을 합니다. what은 무엇을, how는 방법, where는 장소, when은 시간, which는 어느 것을 뜻합니다.':activeDeck.id==='relative-object-donga2'?'사람: who / whom / that, 사물: which / that. 목적격 관계대명사는 생략할 수 있고, 뒤 절에 같은 목적어를 다시 쓰지 않습니다. 주격 또는 전치사 바로 뒤의 관계대명사는 생략할 수 없습니다.':activeDeck.id==='sensory-donga'?'상태를 나타내는 감각동사 뒤에는 형용사를, 명사 앞에는 like를 사용합니다.':activeDeck.id.startsWith('comparative')||activeDeck.id.startsWith('comparison')?'원급에 따라 -er / more 또는 불규칙 비교급을 사용합니다. 비교급 강조는 much, far, even, a lot, still입니다.'+(activeDeck.id.startsWith('comparison')?' 최상급은 -est / most 또는 불규칙 형태를 사용합니다.':''):activeDeck.id.startsWith('dative')?'4형식을 3형식으로 바꿀 때 동사에 맞는 전치사를 선택합니다.':activeDeck.id==='inf-gerund'?'동사에 따라 목적어로 to부정사 또는 동명사를 선택합니다. 일부 동사는 둘 다 가능합니다.':'';
    const explanation=[rawExplanation,rule].filter(Boolean).join('\n\n');
    q.metadata.explanation_ko=explanation;
    const feedback=host.querySelector('[data-feedback]');
    if(explanation&&feedback){const block=el('div','vm-quiz-explanation');block.append(el('strong','','해설'),el('p','',explanation));feedback.append(block)}
    mountAiWilliHelper({container:body,question:q,response:[String(selectedIndex)],result,section:'grammar',practiceType:'grammar',existingExplanation:explanation,allowCorrect:true,cacheEnabled:false});
    next.disabled=false;setQuizActionLabel(next,index===4?'결과 보기':'다음 문제',' →');
    next.onclick=()=>{if(busy)return;if(index===4)submitQuiz([...responses],crypto.randomUUID());else{index++;renderQuestion()}};
  }
  const previous=checkedQuestions[index];
  if(previous){displayFeedback(previous);return}
  next.onclick=async()=>{
    if(busy||!renderer)return;
    const selected=renderer.getResponse(),value=q.choices[Number(selected?.[0])-1];if(value===undefined)return;
    if(responseMs===null)responseMs=Math.min(86400000,Math.max(0,Math.round(performance.now()-shownAt)));
    setBusy(true);next.disabled=true;renderer.setDisabled(true);setQuizActionLabel(next,'채점 중…');
    const r=run;
    try{
      const checked=await rpc('check_question',activeDeck.id,{round:quizRound,index,answer:value,display_order:[...q.choices],response_ms:responseMs});
      if(r!==run||!dialog.open)return;
      displayFeedback(checked)
    }catch(e){
      if(r===run&&dialog.open){
        const feedback=host.querySelector('[data-feedback]');if(feedback){feedback.className='feedback show warn';feedback.textContent='답안을 확인하지 못했어요. 같은 답으로 다시 시도하세요.'}
        next.disabled=false;setQuizActionLabel(next,'다시 확인');console.warn('[verb-memory] check failed',e)
      }
    }finally{if(r===run)setBusy(false)}
  };
}
async function submitQuiz(payload,event){
  if(busy)return;setBusy(true);loading('채점 중…');const r=run;
  try{const result=await rpc('quiz',activeDeck.id,payload,event);if(r!==run||!dialog.open)return;activeDeck.phase=result.phase;activeDeck.quiz_attempts=result.quiz_attempts;notifyProgress();if(result.phase==='complete'&&result.score===5){completed();return}
    clean();heading('실전 응용 다시 도전',result.score+' / 5');
    const wrong=el('div','vm-wrong-list');for(const e of result.errors){const block=el('div','vm-question-error');block.append(el('strong','','문제 '+e.number+' · 정답: '+e.answer),el('p','',e.explanation||'학습표의 규칙을 다시 확인하세요.'));wrong.append(block)}
    body.append(wrong,button('다음 5문제 도전',loadQuiz,'vm-primary'))
  }catch(e){if(r===run&&dialog.open)error(e,()=>submitQuiz(payload,event))}
  finally{if(r===run)setBusy(false)}
}
function startReview(){
  if(busy||!activeDeck||activeDeck.phase!=='complete')return;
  reviewMode=true;activeDeck={...activeDeck,phase:'sort',stage_index:0};placed={};selected=null;learn();
}
function completed(){
  reviewMode=false;clean();heading(activeDeck.title,'완전 정복');body.append(el('div','vm-pass',recallTotal()+' / '+recallTotal()+' 암기 확인'),el('div','vm-pass','5 / 5 실전 응용'),button('다시 연습하기',startReview,'vm-review'),button('문법 목록',()=>navControls?.menu(),'vm-primary'))
}
const css=el('style');
css.textContent=`
.vm-question .context-item.vm-mark-row{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:left}.vm-mark-copy{flex:1;min-width:0;overflow-wrap:anywhere}.vm-mark-controls{display:flex;gap:5px;flex:none;align-items:center}.vm-mark-controls .vm-mark-button{display:grid;place-items:center;box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1.5px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font:inherit;font-size:19px;font-weight:800;cursor:pointer;touch-action:manipulation}.vm-mark-controls .vm-mark-button[aria-pressed="true"][data-mark="O"]{border-color:var(--good,#26834b);color:var(--good,#26834b);background:color-mix(in srgb,var(--good,#26834b) 13%,var(--card))}.vm-mark-controls .vm-mark-button[aria-pressed="true"][data-mark="X"]{border-color:var(--bad,#c63b52);color:var(--bad,#c63b52);background:color-mix(in srgb,var(--bad,#c63b52) 13%,var(--card))}.vm-mark-button:focus-visible{outline:2px solid var(--cyan-dark);outline-offset:2px}.vm-mark-button:disabled{cursor:default;opacity:.8}
.vm-form-table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card);margin:12px 0}.vm-form-table th,.vm-form-table td{padding:10px 8px;text-align:left;border-bottom:1px solid var(--line);overflow-wrap:anywhere}.vm-form-table th{font-weight:700}.vm-form-table thead th{background:var(--soft);font-size:14px}.vm-form-table tbody tr:last-child>*{border-bottom:0}.vm-form-input{width:100%;min-width:0;box-sizing:border-box;background:var(--page);color:var(--ink);border:1.5px solid var(--line);border-radius:8px;padding:10px 7px;font:inherit;font-size:16px}.vm-form-input:focus{outline:2px solid var(--cyan-dark);outline-offset:1px}.vm-chunk-recall [data-chip],.vm-chunk-recall [data-built]{touch-action:none;user-select:none;-webkit-user-select:none}.vm-chunk-recall [data-build]{min-height:64px}.vm-chunk-recall [data-pool]{min-height:48px}.vm-quiz-explanation{margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:14px;line-height:1.6}.vm-quiz-explanation p{margin:5px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}.vm-note{white-space:pre-line}.vm-chunk-recall [data-chip],.vm-chunk-recall [data-built]{touch-action:none}.vm-chunk-recall [data-build]{min-height:52px}.vm-topic-list{display:grid;gap:12px}.vm-topic .vm-progress-ring{width:58px;height:58px;flex:0 0 58px;background:conic-gradient(var(--card-accent,var(--accent,#ee5f91)) var(--p),var(--track) 0)}.vm-topic .vm-progress-ring:after{inset:6px}.vm-topic .vm-progress-ring b{font-size:13px}.vm-topic{display:flex;align-items:center;gap:10px;text-align:left;width:100%;padding:18px 15px;border:var(--card-border,2px) solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer;min-height:78px}.vm-topic-copy{flex:1;min-width:0}.vm-topic-copy strong{display:block;font-size:18px;line-height:1.25}.vm-topic-copy small{display:block;color:var(--muted);font-size:12px;margin-top:6px}.vm-topic-status{font-size:12px;font-weight:700;color:var(--cyan-dark);white-space:nowrap}.vm-topic-status.done{color:var(--good)}.vm-topic-arrow{font-size:24px;color:var(--cyan-dark)}.vm-header [hidden]{display:none!important}.vm-dialog{width:min(940px,calc(100vw - 24px));max-height:92dvh;border:var(--card-border,2px) solid var(--line);border-radius:24px;padding:0;background:var(--page);color:var(--ink);font:inherit;overflow:hidden;box-shadow:0 18px 60px #0003}.vm-dialog[open]{display:flex;flex-direction:column}.vm-dialog::backdrop{background:#142a37b0}.vm-header{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);background:var(--card);padding:14px 20px;flex:none}.vm-header strong{font-size:18px}.vm-close,.vm-link{border:0;background:transparent;color:var(--cyan-dark);font-weight:800;padding:10px;min-height:42px}.vm-body{padding:20px;overflow:auto;overscroll-behavior:contain;min-height:0}.vm-title{margin:0 0 5px;font-size:clamp(23px,3.5vw,31px);line-height:1.25}.vm-sub,.vm-note{font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 16px}.vm-note{margin:15px 0}.vm-instruction{font-size:15px;line-height:1.55;margin:10px 0 18px}.vm-board{display:grid;grid-template-columns:repeat(var(--vm-cols,3),minmax(0,1fr));gap:10px;align-items:stretch}.vm-learn-col,.vm-zone{background:var(--card);border:2px solid var(--line);border-radius:16px;overflow:hidden;min-width:0}.vm-learn-col{display:flex;flex-direction:column}.vm-group-label{font-size:clamp(17px,3vw,24px);color:var(--cyan-dark);text-align:center;padding:12px 4px;margin:0;border-bottom:1px solid var(--line);font-weight:800;background:var(--soft)}.vm-learn-words{flex:1;display:grid;gap:8px;padding:12px 5px;text-align:center;font-size:clamp(14px,2.7vw,18px);font-weight:700;line-height:1.25}.vm-example{text-align:center;font-size:11px;line-height:1.4;color:var(--cyan-dark);padding:10px 4px;border-top:1px solid var(--line);margin:0;min-height:42px;overflow-wrap:anywhere}.vm-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:var(--muted);margin-bottom:10px}.vm-meta strong{font-size:15px;color:var(--ink);white-space:nowrap}.vm-zone{min-height:200px;cursor:pointer}.vm-chips{display:flex;align-content:flex-start;justify-content:center;flex-wrap:wrap;gap:6px;padding:9px 5px;min-height:42px}.vm-chip{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:9px;padding:7px 9px;min-height:39px;font-size:clamp(13px,2.6vw,17px);font-weight:700;white-space:nowrap;touch-action:none;user-select:none;cursor:grab}.vm-chip.selected{outline:2px solid var(--cyan-dark);background:var(--soft)}.vm-drag-ghost{position:fixed;transform:translate(-50%,-50%);pointer-events:none;z-index:2147483647;background:var(--card);border:2px solid var(--cyan-dark);color:var(--ink);border-radius:10px;padding:10px 15px;font-weight:800;box-shadow:0 8px 22px #0003}.vm-pool{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px}.vm-pool .vm-chips{justify-content:center}.vm-primary{width:100%;margin-top:16px;border:0;background:var(--cyan-dark,#177d82);color:#fff;font:inherit;font-weight:800;min-height:51px;border-radius:13px;padding:12px 14px}.vm-primary:disabled{opacity:.4;cursor:default}.vm-review{width:100%;margin-top:12px;min-height:51px;border:2px solid var(--cyan-dark,#177d82);border-radius:13px;background:var(--card);color:var(--cyan-dark,#177d82);font:inherit;font-weight:800;padding:12px 14px;cursor:pointer}.vm-link{display:block;margin:8px auto 0}.vm-error{color:var(--bad);overflow-wrap:anywhere}.vm-wrong-list{display:grid;gap:8px;margin-top:16px}.vm-wrong-row,.vm-question-error{display:flex;gap:8px;justify-content:space-between;align-items:center;padding:12px;border:1px solid var(--line);border-radius:11px;background:var(--card);font-size:14px;flex-wrap:wrap}.vm-wrong-row strong{font-size:17px}.vm-wrong{color:var(--bad)}.vm-right{color:var(--good)}.vm-question-error{display:block}.vm-question-error p{margin:6px 0 0;color:var(--muted);line-height:1.5}.vm-pass{padding:20px;border:2px solid var(--line);border-radius:16px;color:var(--good);font-size:23px;font-weight:800;text-align:center;background:var(--card);margin:12px 0}.vm-question{margin-top:14px}.vm-question [data-question-flag]{display:none!important}
@media(max-width:600px){.vm-board[style*="--vm-cols: 5"]{grid-template-columns:repeat(2,minmax(0,1fr))}.vm-board[style*="--vm-cols: 5"] .vm-zone{min-height:110px}.vm-form-table th,.vm-form-table td{padding:8px 5px}.vm-form-input{padding:9px 5px}.vm-dialog{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0;margin:0}.vm-header{padding:12px 14px}.vm-body{padding:14px 12px calc(18px + env(safe-area-inset-bottom))}.vm-board{gap:5px}.vm-zone{min-height:165px}.vm-chips{padding:7px 3px;gap:4px}.vm-chip{padding:6px 7px;min-height:36px}.vm-example{min-height:48px}.vm-pool{padding:8px}.vm-learn-words{gap:7px}}
`;
document.head.append(css);
return {open,closeMemory,progressForPlans};
})();
export const openVerbMemory=vm.open;
export const closeVerbMemory=vm.closeMemory;
export const loadVerbMemoryProgress=vm.progressForPlans;
