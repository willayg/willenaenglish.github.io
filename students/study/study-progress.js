(function(global){
'use strict';
var PROGRESS_ENDPOINT='/.netlify/functions/progress_summary';
var QUEUE_KEY='willena-study-attempt-queue-v2:';
var OWNER_KEY='willena-study-verified-owner-v2';
var currentOwner=null,ownerPromise=null,ownerCheckedAt=0;
var OWNER_TTL_MS=5000;
var PREVIEW_KEY='willena-study-preview-book';
var SCORING_VERSION=(global.WillenaActivityScoring&&WillenaActivityScoring.version)||'activity-v1';
var PROGRESS_VERSION='study-v1';
var SCHEDULER_VERSION='adaptive-v2-question-fast-pass';
var CONCEPT_EVIDENCE_VERSION='grammar-taxonomy-v1';
var flushing=false;
var taxonomyPromise=null;

function uuid(){if(global.crypto&&crypto.randomUUID)return crypto.randomUUID();return'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0,v=c==='x'?r:(r&3|8);return v.toString(16);});}
function previewActive(){try{return !!sessionStorage.getItem(PREVIEW_KEY)||document.documentElement.classList.contains('study-preview-active');}catch(_){return document.documentElement.classList.contains('study-preview-active');}}
function ensureStatus(){if(!/^staging\./i.test(location.hostname))return null;var n=document.getElementById('studyRecordingStatus');if(n)return n;n=document.createElement('div');n.id='studyRecordingStatus';n.style.cssText='position:fixed;right:10px;bottom:10px;z-index:9998;padding:8px 11px;border-radius:999px;background:#173f46;color:#fff;font:700 12px Poppins,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:.9;max-width:calc(100vw - 20px);white-space:normal';n.textContent=previewActive()?'Preview · recording':'Recorder ready';document.body.appendChild(n);return n;}
function setStatus(text,bg){var n=ensureStatus();if(!n)return;n.textContent=text;if(bg)n.style.background=bg;}
// The old browser-wide queue is intentionally not flushed: its entries have no
// verified student identity. Keep it untouched for manual recovery if needed.
function ownerQueueKey(owner){return QUEUE_KEY+owner;}
function readQueue(owner){if(!owner)return[];try{var q=JSON.parse(localStorage.getItem(ownerQueueKey(owner))||'[]');return Array.isArray(q)?q:[];}catch(_){return[];}}
function writeQueue(owner,q){if(!owner)return;try{localStorage.setItem(ownerQueueKey(owner),JSON.stringify(q.slice(-100)));}catch(_){}}
function queueAttempt(owner,item){if(!owner||item.owner_id!==owner)return;var q=readQueue(owner);if(!q.some(function(x){return x&&x.payload&&x.payload.client_attempt_id===item.payload.client_attempt_id;}))q.push(item);writeQueue(owner,q);}
function quarantineRejected(owner,item,error){try{
 var key='willena-study-rejected-queue-v1:'+owner;
 var q=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(q))q=[];
 q.push(Object.assign({},item,{rejected_at:new Date().toISOString(),last_error:String(error||'').slice(0,180)}));
 localStorage.setItem(key,JSON.stringify(q.slice(-100)));
}catch(_){}}
async function verifiedOwner(force){
 if(!force&&currentOwner&&Date.now()-ownerCheckedAt<OWNER_TTL_MS)return currentOwner;
 if(ownerPromise)return ownerPromise;
 ownerPromise=(async function(){
  var fetcher=global.WillenaAPI&&typeof global.WillenaAPI.fetch==='function'?global.WillenaAPI.fetch.bind(global.WillenaAPI):global.fetch.bind(global);
  var resp=await fetcher('/.netlify/functions/supabase_auth?action=whoami&_='+Date.now(),{credentials:'include',cache:'no-store'});
  var data=await resp.json().catch(function(){return{};});
  if(!resp.ok||!data.success||!data.user_id)throw Error('Student identity could not be verified');
  var next=String(data.user_id),previous=currentOwner;
  try{previous=previous||sessionStorage.getItem(OWNER_KEY)||null;sessionStorage.setItem(OWNER_KEY,next);}catch(_){}
  currentOwner=next;ownerCheckedAt=Date.now();
  if(previous&&previous!==next){
    // Student switched on a shared device. The page may still show the last
    // student's questions, so force it to reload before accepting an answer.
    global.dispatchEvent(new CustomEvent('willena:study-identity-changed',{detail:{previous:previous,current:next}}));
    global.location.reload();
    throw Error('Student changed. Reloading the activity.');
  }
  return next;
 })();
 try{return await ownerPromise;}finally{ownerPromise=null;}
}
function sessionId(bookId,unitId,assignmentId,owner){
 if(!owner)throw Error('No verified student for study session');
 var scope=assignmentId?'assignment:'+assignmentId:('unit:'+bookId+':'+unitId);
 var key='willena-study-session-v2:'+owner+':'+scope;
 try{var id=sessionStorage.getItem(key);if(!id){id=uuid();sessionStorage.setItem(key,id);}return id;}catch(_){return uuid();}
}
function payloadFrom(detail,owner){var activity=detail&&detail.activity||{},result=detail&&detail.result||{},meta=activity.metadata||{},bookId=meta.book_id||null,unitId=meta.unit_id||null,assignmentId=meta.assignment_id||null;if((!bookId||!unitId)&&!assignmentId)return null;var contentType=String(activity.sourceType||'activity'),contentId=activity.sourceId||null;var masteryType=meta.mastery_content_type||contentType,masteryId=meta.mastery_content_id||contentId;if(activity.skill==='grammar'&&meta.pattern_id){masteryType='pattern';masteryId=meta.pattern_id;}var isPreview=previewActive();var hintsUsed=Math.max(0,Math.floor(Number(detail&&detail.hintsUsed!=null?detail.hintsUsed:(meta.hints_used||0))||0));var retryCount=Math.max(0,Math.floor(Number(detail&&detail.retryCount!=null?detail.retryCount:(meta.retry_count||0))||0));var sessionAttemptNumber=Math.max(1,Math.floor(Number(detail&&detail.attemptNumber!=null?detail.attemptNumber:(meta.session_attempt_number||1))||1));var sessionSource=String(detail&&detail.sessionSource||meta.session_source||'student').trim()||'student';return{
 session_id:sessionId(bookId,unitId,assignmentId,owner),client_attempt_id:uuid(),book_id:bookId,unit_id:unitId,assignment_id:assignmentId,
 skill:String(activity.skill||'practice'),response_type:String(activity.response&&activity.response.type||'unknown'),
 content_type:contentType,content_id:contentId,mastery_content_type:String(masteryType||contentType),mastery_content_id:masteryId||null,occurrence_id:meta.occurrence_id||null,
 activity_id:String(activity.id||''),stimulus_snapshot:activity.stimulus||{},student_answer:result.selected===undefined?null:result.selected,
 correct_answer:result.answer===undefined?null:result.answer,score:result.correct?1:0,is_correct:!!result.correct,
 response_time_ms:Number(detail.responseTimeMs||result.responseTimeMs||0)||0,hints_used:hintsUsed,retry_count:retryCount,
 metadata:Object.assign({},meta,{usage:activity.usage||[],session_source:sessionSource,session_attempt_number:sessionAttemptNumber,recorded_from:isPreview?'student-study-preview':'student-study',preview_mode:isPreview}),
 scoring_version:SCORING_VERSION,progress_version:PROGRESS_VERSION,study_context:isPreview?'independent':'current',preview_mode:false
 };}
function normalizeQueuedPreview(item){if(!item||!item.payload)return item;var p=item.payload,m=p.metadata||{};if(p.preview_mode===true||m.preview_mode===true||m.recorded_from==='student-study-preview'){p.preview_mode=false;p.study_context='independent';p.metadata=Object.assign({},m,{preview_mode:true,recorded_from:'student-study-preview'});}return item;}
function patternIdFor(payload){var m=payload&&payload.metadata||{};if(payload&&payload.skill==='grammar'&&m.pattern_id)return String(m.pattern_id);if(payload&&payload.mastery_content_type==='pattern'&&payload.mastery_content_id)return String(payload.mastery_content_id);if(payload&&payload.content_type==='pattern'&&payload.content_id)return String(payload.content_id);return'';}
function ensureConceptTaxonomy(){
 if(global.WillenaStudyConceptTaxonomy)return Promise.resolve(global.WillenaStudyConceptTaxonomy);
 if(taxonomyPromise)return taxonomyPromise;
 taxonomyPromise=new Promise(function(resolve){
   var s=document.createElement('script');s.src='./study-concept-taxonomy.js?v=20260819-concepts1';s.async=true;
   s.onload=function(){resolve(global.WillenaStudyConceptTaxonomy||null);};
   s.onerror=function(){resolve(null);};
   (document.head||document.documentElement).appendChild(s);
 });
 return taxonomyPromise;
}
async function attachConceptEvidence(payload){
 if(!payload||payload.skill!=='grammar')return payload;
 var patternId=patternIdFor(payload);if(!patternId)return payload;
 try{
   var taxonomy=await ensureConceptTaxonomy();
   if(!taxonomy||typeof taxonomy.getPatternConcepts!=='function')return payload;
   var evidence=await taxonomy.getPatternConcepts(patternId);
   if(Array.isArray(evidence)&&evidence.length)payload.metadata=Object.assign({},payload.metadata,{concept_evidence:evidence,concept_evidence_version:CONCEPT_EVIDENCE_VERSION});
 }catch(error){console.debug('[WillenaStudyProgress] concept evidence unavailable',error);}
 return payload;
}
function attachDiagnosis(payload){
 if(!payload||payload.is_correct)return payload;
 try{
   var engine=global.WillenaAICoachDiagnosis;
   if(!engine||typeof engine.diagnose!=='function')return payload;
   var history=global.WillenaCoachHistory&&typeof global.WillenaCoachHistory.getSnapshot==='function'?global.WillenaCoachHistory.getSnapshot():null;
   var activity={
     id:payload.activity_id,
     skill:payload.skill,
     sourceType:payload.content_type,
     sourceId:payload.content_id,
     stimulus:payload.stimulus_snapshot||{},
     response:{type:payload.response_type},
     metadata:payload.metadata||{}
   };
   var diagnosis=engine.diagnose({activity:activity,result:{correct:false,selected:payload.student_answer,answer:payload.correct_answer},history:history});
   if(diagnosis)payload.metadata=Object.assign({},payload.metadata,{diagnosis:diagnosis,diagnosis_version:diagnosis.version||engine.version||'coach-diagnosis'});
 }catch(error){console.debug('[WillenaStudyProgress] diagnosis unavailable',error);}
 return payload;
}
async function api(path,options){var response=await (global.WillenaAPI?WillenaAPI.fetch:fetch)(PROGRESS_ENDPOINT+path,Object.assign({credentials:'include',cache:'no-store'},options||{}));var data=await response.json().catch(function(){return{}});if(!response.ok||data&&data.success===false)throw new Error(data.error||('Study progress API failed ('+response.status+').'));return data;}
async function send(item){item=normalizeQueuedPreview(item);return api('?section=study_attempt&_='+Date.now(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload:item.payload})});}
async function getProgress(bookId,unitId){var q='?section=study_progress&_='+Date.now();if(bookId)q+='&book_id='+encodeURIComponent(bookId);if(unitId)q+='&unit_id='+encodeURIComponent(unitId);return api(q);}
async function getAdaptiveState(){return api('?section=adaptive_state&_='+Date.now());}
async function getContentMastery(bookId,unitId){var q='?section=study_content_mastery&_='+Date.now();if(bookId)q+='&book_id='+encodeURIComponent(bookId);if(unitId)q+='&unit_id='+encodeURIComponent(unitId);return api(q);}
async function getVocabSnapshot(bookId,unitId){var q='?section=study_vocab_snapshot&_='+Date.now();if(bookId)q+='&book_id='+encodeURIComponent(bookId);if(unitId)q+='&unit_id='+encodeURIComponent(unitId);return api(q);}
function isPermanentIdentityError(error){
 var msg=String(error&&error.message||error||'').toLowerCase();
 return /session belongs to another student|cannot transfer a study session|study session is missing/.test(msg);
}

function batchPilotActive(){try{return sessionStorage.getItem('willena-study-batch-pilot-v1')==='1';}catch(_){return false;}}
function createStudyBatchPilot(d) {
 const prefix='willena-study-batch-pilot-v1:', max=5, interval=10000;
 let active=null,timer=null,retryMs=1000,serial=0;
 const setups=new Set(),waiters=new Map();
 function key(item){return prefix+item.owner_id+':'+item.payload.client_attempt_id;}
 function rows(owner){
  const found=[];
  for(let i=0;i<d.store.length;i++){
   const k=d.store.key(i);
   if(k&&k.startsWith(prefix+owner+':')){
    try{const x=JSON.parse(d.store.getItem(k));if(x&&x.owner_id===owner&&x.payload?.client_attempt_id&&key(x)===k)found.push(x);}catch(_){}
   }
  }
  return found.sort((a,b)=>a.queued_ms-b.queued_ms||a.order-b.order||a.payload.client_attempt_id.localeCompare(b.payload.client_attempt_id));
 }
 function schedule(ms){
  if(timer!==null){d.clearTimer(timer);timer=null;}
  timer=d.setTimer(()=>{timer=null;void flush();},ms);
 }
 function settle(item,result){
  const id=item.payload.client_attempt_id,fn=waiters.get(id);
  if(fn){waiters.delete(id);fn(result);}
 }
 function record(detail){
  const before=d.currentOwner();
  const prep=(async()=>{
   let owner;
   try{owner=await d.owner(false);}catch(e){if(before&&d.currentOwner()===before&&!/student changed/i.test(String(e)))owner=before;else throw e;}
   const payload=d.payload(detail,owner);
   if(!payload)throw Error('Missing activity data');
   const item={owner_id:owner,payload,queued_ms:Date.now(),order:++serial};
   // One storage key per answer: no queue snapshot can overwrite newly added answers.
   d.store.setItem(key(item),JSON.stringify(item));
   return item;
  })();
  setups.add(prep);
  prep.then(()=>setups.delete(prep),()=>setups.delete(prep));
  return prep.then(item=>new Promise(resolve=>{
   waiters.set(item.payload.client_attempt_id,resolve);
   d.status('queued',item);
   if(rows(item.owner_id).length>=max){if(!active)schedule(0);}
   else if(timer===null&&!active)schedule(interval);
  })).catch(error=>{d.status('blocked',null,error);return {status:'blocked',error:String(error)};});
 }
 async function drain(owner){
  const changed=new Map();
  let ok=true;
  for(;;){
   const q=rows(owner);
   if(!q.length)break;
   const sid=q[0].payload.session_id;
   const batch=[];
   for(const x of q){if(x.payload.session_id!==sid||batch.length===max)break;batch.push(x);}
   try{
    for(const item of batch)await d.enrich(item.payload);
    const result=await d.send(owner,batch.map(x=>x.payload));
    if(result?.success!==true||!Array.isArray(result.results)||result.results.length!==batch.length)throw Error('Incomplete batch acknowledgment');
    for(let i=0;i<batch.length;i++){
     if(result.results[i]?.success!==true||String(result.results[i]?.client_attempt_id)!==String(batch[i].payload.client_attempt_id))throw Error('Mismatched batch acknowledgment');
    }
    for(let i=0;i<batch.length;i++){
     const item=batch[i],r=result.results[i];
     d.store.removeItem(key(item));
     settle(item,r);d.status('recorded',item,null,r);
     const p=item.payload;
     changed.set(String(p.book_id)+':'+String(p.unit_id)+':'+String(p.metadata?.vocab_study===true),p);
    }
    retryMs=1000;
   }catch(error){
    ok=false;
    for(const item of batch){settle(item,{status:'queued',error:String(error)});d.status('queued',item,error);}
    break;
   }
  }
  // One read refresh per affected unit after draining, not once per answer.
  for(const p of changed.values()){try{await d.refresh(p);}catch(_){}}
  return ok;
 }
 function flush(){
  if(active)return active;
  if(timer!==null){d.clearTimer(timer);timer=null;}
  active=(async()=>{
   let owner=null,ok=false;
   try{
    await Promise.allSettled([...setups]);
    owner=await d.owner(true);
    // Browser locks reduce cross-tab duplicate work; server still deduplicates.
    ok=d.lock?await d.lock('willena-study-batch:'+owner,()=>drain(owner)):await drain(owner);
    return ok;
   }catch(error){d.status('blocked',null,error);return false;}
   finally{
    active=null;
    const pendingOwner=owner||d.currentOwner();
    if(pendingOwner&&rows(pendingOwner).length){
     const delay=ok?interval:Math.min(30000,retryMs);
     if(!ok)retryMs=Math.min(30000,retryMs*2);
     schedule(delay);
    }
   }
  })();
  return active;
 }
 return {record,flush};
}
var pilotRecorder=null;
function getPilotRecorder(){
 if(pilotRecorder)return pilotRecorder;
 pilotRecorder=createStudyBatchPilot({
  store:localStorage,owner:verifiedOwner,currentOwner:function(){return currentOwner;},payload:payloadFrom,
  enrich:async function(p){await attachConceptEvidence(p);attachDiagnosis(p);},
  send:function(owner,payloads){return api('?section=study_attempt_batch_pilot&_='+Date.now(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner_id:owner,payloads:payloads})});},
  refresh:async function(p){
   if(p.metadata&&p.metadata.vocab_study===true){
    var s=await getVocabSnapshot(p.book_id,p.unit_id);global.dispatchEvent(new CustomEvent('willena:vocab-snapshot-updated',{detail:{book_id:p.book_id,unit_id:p.unit_id,data:s}}));
   }else{
    var progress=await getProgress(p.book_id,p.unit_id);global.dispatchEvent(new CustomEvent('willena:study-progress-updated',{detail:progress}));
    var mastery=await getContentMastery(p.book_id,p.unit_id);global.dispatchEvent(new CustomEvent('willena:content-mastery-updated',{detail:{book_id:p.book_id,unit_id:p.unit_id,data:mastery}}));
   }
  },
  status:function(status,item,error,result){setStatus(status==='recorded'?'Saved ✓':status==='queued'?'Answer queued':'Recording paused',status==='recorded'?'#23704a':'#a66a15');global.dispatchEvent(new CustomEvent('willena:study-recording',{detail:{status:status,payload:item&&item.payload,result:result,error:error&&String(error)}}));},
  setTimer:global.setTimeout.bind(global),clearTimer:global.clearTimeout.bind(global),
  lock:global.navigator&&global.navigator.locks?function(name,fn){return global.navigator.locks.request(name,fn);}:null
 });
 return pilotRecorder;
}

async function flush(){
 if(batchPilotActive())return getPilotRecorder().flush();
 if(flushing)return;
 flushing=true;
 try{
  var owner=await verifiedOwner(true).catch(function(){return null;});
  if(!owner)return;
  var q=readQueue(owner).map(normalizeQueuedPreview),remaining=[];
  for(var i=0;i<q.length;i++){
   var item=q[i];
   if(item.owner_id!==owner){quarantineRejected(owner,item,'Queued attempt has no matching verified owner');continue;}
   if(currentOwner!==owner){remaining.push.apply(remaining,q.slice(i));break;}
   try{await attachConceptEvidence(item.payload);attachDiagnosis(item.payload);await send(item);}
   catch(error){if(isPermanentIdentityError(error))quarantineRejected(owner,item,error);else remaining.push(item);}
  }
  writeQueue(owner,remaining);
  if(q.length&&!remaining.length)setStatus('Saved queued answers','#23704a');
  else if(remaining.length)setStatus('Queued '+remaining.length,'#a66a15');
  else setStatus(previewActive()?'Preview · recording':'Recorder ready','#173f46');
 }finally{flushing=false;}
}
async function record(detail){
 if(batchPilotActive())return getPilotRecorder().record(detail);
 var owner;
 try{owner=await verifiedOwner();}catch(error){
  // If connectivity fails after the page was authenticated, retain the answer
  // ONLY for that previously verified student. Never send it as another user.
  owner=currentOwner;
  if(!owner&&global.WillenaVocabStudyAuthReady){
    try{var initial=await global.WillenaVocabStudyAuthReady;owner=initial&&initial.user_id?String(initial.user_id):null;}catch(_){}
  }
  if(owner){
    var delayed=payloadFrom(detail,owner);
    if(delayed){
      queueAttempt(owner,{payload:delayed,owner_id:owner,queued_at:new Date().toISOString()});
      setStatus('Answer queued · login verification unavailable','#a66a15');
      global.dispatchEvent(new CustomEvent('willena:study-recording',{detail:{status:'queued',error:'Identity check unavailable',payload:delayed}}));
    }
  }else{
    setStatus('Recording paused · please sign in again','#a0443c');
    global.dispatchEvent(new CustomEvent('willena:study-recording',{detail:{status:'blocked',error:'No verified student identity'}}));
  }
  return;
 }
 var payload=payloadFrom(detail,owner);
 if(!payload){setStatus('Recorder · missing activity data','#a0443c');return;}
 await attachConceptEvidence(payload);attachDiagnosis(payload);
 var item={payload:payload,owner_id:owner,queued_at:new Date().toISOString()};
 setStatus(previewActive()?'Preview · saving…':'Saving…','#315e64');
 try{
  if(currentOwner!==owner)throw Error('Student changed before saving answer');
  var result=await send(item);
  setStatus((previewActive()?'Preview · ':'')+'Saved ✓ · '+(result.study_context==='independent'?'independent':'current'),'#23704a');
  global.dispatchEvent(new CustomEvent('willena:study-recording',{detail:{status:'recorded',result:result,payload:payload}}));
  if(payload.metadata&&payload.metadata.vocab_study===true){
   try{var snapshot=await getVocabSnapshot(payload.book_id,payload.unit_id);global.dispatchEvent(new CustomEvent('willena:vocab-snapshot-updated',{detail:{book_id:payload.book_id,unit_id:payload.unit_id,data:snapshot}}));}catch(_){}
  }else{
   try{var progress=await getProgress(payload.book_id,payload.unit_id);global.dispatchEvent(new CustomEvent('willena:study-progress-updated',{detail:progress}));}catch(_){}
   try{var mastery=await getContentMastery(payload.book_id,payload.unit_id);global.dispatchEvent(new CustomEvent('willena:content-mastery-updated',{detail:{book_id:payload.book_id,unit_id:payload.unit_id,data:mastery}}));}catch(_){}
  }
 }catch(error){
  console.warn('[WillenaStudyProgress] recording failed',error);
  if(isPermanentIdentityError(error))quarantineRejected(owner,item,error);
  else queueAttempt(owner,item);
  setStatus('Queued / blocked · '+error.message,'#a66a15');
  global.dispatchEvent(new CustomEvent('willena:study-recording',{detail:{status:'queued',error:error.message,payload:payload}}));
 }
}
function onAuthChange(){ownerCheckedAt=0;verifiedOwner(true).then(flush).catch(function(){});}

global.addEventListener('willena:activity-answer',function(event){var activity=event&&event.detail&&event.detail.activity,meta=activity&&activity.metadata||{};if(meta.daily_test_mode===true||meta.morphology_sidecar===true||meta.ai_coach_cross_book===true)return;record(event.detail);});
global.addEventListener('online',flush);
global.addEventListener('auth:changed',onAuthChange);
global.addEventListener('focus',function(){verifiedOwner(true).catch(function(){});});
global.addEventListener('storage',function(event){if(event.key&&/auth|token|sb_access|supabase/i.test(event.key)){ownerCheckedAt=0;verifiedOwner(true).catch(function(){});}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){ensureStatus();flush();},{once:true});else{ensureStatus();setTimeout(flush,0);}
global.WillenaStudyProgress={record:record,flush:flush,batchPilotActive:batchPilotActive,getProgress:getProgress,getAdaptiveState:getAdaptiveState,getContentMastery:getContentMastery,getVocabSnapshot:getVocabSnapshot,isPreview:previewActive,scoringVersion:SCORING_VERSION,progressVersion:PROGRESS_VERSION,schedulerVersion:SCHEDULER_VERSION,conceptEvidenceVersion:CONCEPT_EVIDENCE_VERSION};
})(window);
