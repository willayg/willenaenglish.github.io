import {assignedGameUrl} from '/students/components/assigned-game-practice.js?v=assigned-game-refine2';
import {fetchClassBookAssignments,extractClassBookAssignments} from '/students/shared/class-book-assignments.js?v=20261105-shared1';
import {renderStudentSessionFinish} from '../components/student-session-finish.js?v=1';
import {QuestionRenderer} from '/shared/questions/question-renderer.js?v=20261124-mic-spinner1';
import {attachSilentAISpeaking} from './vocab-ai-speech-ui.js?v=20261207-safari-fallback1';
import {createSpeakingAudioCache} from './vocab-listening-cache.js?v=20261024-audio-prefetch2';
import {capturePointOrigin,showPointAward} from '/students/components/student-point-feedback.js?v=20260927-startup2';
import {getSpellingTarget,matchesSpellingTarget} from './spelling-targets.js?v=20261210-coach-repair1';
import {isSpeakableTarget,matchSpeakingTarget,numericSpeakingMatch} from './speaking-match.js?v=20261220-clock-equivalence1';
import {gradeSpeaking as gradeOrdinarySpeech,speakingStars} from '/students/shared/speaking-smart-grade.js?v=20261117-quantity-phrase3';
import {summarizeSpeakingSession} from './speaking-finish-summary.js?v=20261111-simple-average4';
import {getAssignment,setAssignment,getBookMeta,setBookMeta,getVocabulary,setVocabulary,background} from './vocab-startup-cache.js?v=20260927-startup2';
import {snapshotPercent,snapshotStars,loadVocabSnapshot,nextSkillTargets} from './vocab-progress-snapshot.js?v=20260927-startup2';
import {coachAttempt,repeatUntilCorrect,appendRetry,uniquePassedCount,wrongAttemptCount,uniqueCoachWords,shouldRepeatCoach} from './vocab-pass-flow.js?v=20261210-coach-repair1';
import {createVocabHistoryNavigation} from './navigation-history.js?v=20261024-home-depth1';
import {installWillenaKeyboard} from '../shared/willena-keyboard.js?v=20260927-startup2';
import {playStudentSfx,preloadStudentSfx} from '../shared/student-sfx.js?v=20260927-startup2';
import {createSpeakingGradesGuide} from '/students/shared/speaking-grades-guide.js?v=20261112-energy4';
import {createSpeakingBestProgress} from '/students/shared/speaking-best-progress.js?v=20261112-visual-only2';

// Numeric equivalents receive full credit before generic partial/fuzzy grading.
// A different value cannot be promoted by phonetic or word-overlap rules.
function gradeSpeaking(target,alternatives,options){
  const heard=(Array.isArray(alternatives)?alternatives:[alternatives]).map(v=>String(v??'').trim()).filter(Boolean).slice(0,5);
  const checked=heard.map(transcript=>({transcript,match:numericSpeakingMatch(target,transcript)}));
  const same=checked.find(v=>v.match===true);
  if(same)return {points:4,correct:true,level:'green',transcript:same.transcript,matchedBy:'numeric_equivalent'};
  const eligible=checked.filter(v=>v.match!==false).map(v=>v.transcript);
  if(heard.length&&!eligible.length)return {points:0,correct:false,level:'red',transcript:heard[0],matchedBy:'numeric_mismatch'};
  return gradeOrdinarySpeech(target,eligible,options);
}


 // Unlock the cue on a deliberate mic tap; never pre-open the microphone.
 // Reuse the audio output context to avoid asset/network startup delays.
let speechCueContext=null;
// Remember a failed browser speech service for this page session only.
let browserSpeechUnavailable=false;
try{browserSpeechUnavailable=sessionStorage.getItem('wg-browser-speech-unavailable')==='1'}catch{}
function prepareSpeechCue(){
  try{
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return;
    if(!speechCueContext||speechCueContext.state==='closed')speechCueContext=new AudioCtx();
    if(speechCueContext.state!=='running')void speechCueContext.resume().catch(()=>{});
  }catch{}
}
function playSpeechReadyCue(){
  try{
    const ctx=speechCueContext;
    if(!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(880,t);
    osc.frequency.setValueAtTime(1175,t+.045);
    gain.gain.setValueAtTime(.001,t);
    gain.gain.exponentialRampToValueAtTime(.18,t+.008);
    gain.gain.exponentialRampToValueAtTime(.001,t+.11);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.onended=()=>{osc.disconnect();gain.disconnect();};
    osc.start(t);osc.stop(t+.12);
  }catch{}
}

// Short, quiet loading ticks only while this question's microphone is connecting.
// The ready chirp remains distinct. Never schedule a future tick into recording.
function createSpeechWaitingCue(isConnecting){
  let timer=null,oscillator=null;
  function stop(){
    if(timer!==null){clearTimeout(timer);timer=null;}
    if(oscillator){try{oscillator.stop()}catch{} oscillator=null;}
  }
  function tick(){
    timer=null;
    if(!isConnecting()){stop();return;}
    const ctx=speechCueContext;
    if(ctx?.state==='running'){
      try{
        const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type='sine';
        osc.frequency.setValueAtTime(440,t);
        gain.gain.setValueAtTime(.001,t);
        gain.gain.exponentialRampToValueAtTime(.045,t+.008);
        gain.gain.exponentialRampToValueAtTime(.001,t+.052);
        osc.connect(gain);gain.connect(ctx.destination);
        oscillator=osc;
        osc.onended=()=>{if(oscillator===osc)oscillator=null;osc.disconnect();gain.disconnect();};
        osc.start(t);osc.stop(t+.06);
      }catch{}
    }
    timer=setTimeout(tick,600);
  }
  function start(){
    stop();prepareSpeechCue();
    // Both microphone paths have set the connecting state by the next task.
    timer=setTimeout(tick,0);
  }
  return {start,stop};
}

const CONTENT_URL='https://gxwfsqxyuufqtitspfqg.supabase.co';
const CONTENT_KEY=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
const OP_URL='https://fiieuiktlsivwfgyivai.supabase.co';
const OP_KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const ACTIVE_BOOK_KEY='willena-study-v2-active-book';
const speakingGradesGuide=createSpeakingGradesGuide({app:'word'});

const el=id=>document.getElementById(id);
const statusEl=el('vocabStudyStatus');
const unitTitleEl=el('vocabUnitTitle');
const itemCountEl=el('vocabItemCount');
const wordListOpenBtn=el('vocabWordListOpen');
const wordModalEl=el('vocabWordModal');
const wordModalTitleEl=el('vocabWordModalTitle');
const wordModalCloseBtn=el('vocabWordModalClose');
const wordModalListEl=el('vocabWordModalList');
const wordModalMetaEl=el('vocabWordModalMeta');
let wordModalReturnFocus=null;
const loadingEl=el('vocabLoading');
const loadingTextEl=el('vocabLoadingText');
let loadingDepth=0;
function beginVocabLoading(message='불러오는 중...'){
  loadingDepth+=1;
  if(loadingTextEl)loadingTextEl.textContent=message;
  if(loadingEl){loadingEl.hidden=false;loadingEl.setAttribute('aria-hidden','false')}
}
function endVocabLoading(){
  loadingDepth=Math.max(0,loadingDepth-1);
  if(!loadingDepth&&loadingEl){loadingEl.hidden=true;loadingEl.setAttribute('aria-hidden','true')}
}
async function withVocabLoading(message,fn){
  beginVocabLoading(message);
  try{return await fn()}
  finally{endVocabLoading()}
}

const startBtn=el('vocabStudyStart');
const spellingPreviewBtn=el('vocabSpellingPreview');
const pronunciationStartBtn=el('vocabPronunciationStart');
const quizRingEl=startBtn?.querySelector('.vocab-skill-ring');
const spellingRingEl=spellingPreviewBtn?.querySelector('.vocab-skill-ring');
const speakingRingEl=pronunciationStartBtn?.querySelector('.vocab-skill-ring');
const quizStarsEl=el('vocabQuizStars');
const spellingStarsEl=el('vocabSpellingStars');
const speakingStarsEl=el('vocabSpeakingStars');
const sessionEl=el('vocabStudySession');
const sessionMain=el('vocabSessionMain');
const root=el('vocabActivityRoot');
const closeBtn=el('vocabStudyClose');
const actionBtn=el('vocabStudyAction');
const speakingSkipBtn=el('vocabSpeakingSkip');
const progressEl=el('vocabStudyProgress');
const progressFill=el('vocabProgressFill');
const titleEl=el('vocabStudyTitle');
const instructionEl=el('vocabInstruction');
const answerNote=el('vocabAnswerNote');
const questionStage=el('vocabQuestionStage');
const bottomEl=el('vocabSessionBottom');
const adminPickerEl=el('vocabAdminPicker');
const adminBookSelect=el('vocabAdminBookSelect');
const bookPickerEl=el('vocabBookPicker');
const bookChoicesEl=el('vocabBookChoices');
const unitStripEl=el('vocabUnitStrip');
const motivationEl=el('vocabMotivation');
const streakCurrentEl=el('vocabStreakCurrent');
const streakBestEl=el('vocabStreakBest');
const goldenCountEl=el('vocabGoldenCount');
const teacherPracticeEl=el('vocabTeacherPractice');
const teacherPracticeListEl=el('vocabTeacherPracticeList');
const teacherPracticeCountEl=el('vocabTeacherPracticeCount');
const frontMenuEl=el('vocabFrontMenu');
const frontBookListEl=el('vocabFrontBookList');
const frontWordTestCardEl=el('vocabFrontWordTestCard');
const frontWordTestMetaEl=el('vocabFrontWordTestMeta');
const frontWordTestRingEl=el('vocabFrontWordTestRing');
const frontAchievementsEl=el('vocabFrontAchievements');
const frontStreakCurrentEl=el('vocabFrontStreakCurrent');
const frontStreakBestEl=el('vocabFrontStreakBest');
const frontGoldenCountEl=el('vocabFrontGoldenCount');
const bookScreenEl=el('vocabBookScreen');
const bookBackBtn=el('vocabBookBack');
const wordTestScreenEl=el('vocabWordTestScreen');
const wordTestBackBtn=el('vocabWordTestBack');
const wordTestEmptyEl=el('vocabWordTestEmpty');
const oldTestsOpenBtn=el('vocabOldTestsOpen');
const oldTestsPanelEl=el('vocabOldTestsPanel');
const oldTestsBooksEl=el('vocabOldTestsBooks');
const oldTestsListEl=el('vocabOldTestsList');
const oldTestsMetaEl=el('vocabOldTestsMeta');

const state={
  book:null,unit:null,units:[],items:[],assignments:[],books:[],activeIndex:0,
  queue:[],index:0,checked:false,renderer:null,
  outcomes:new Map(),reviewKeys:new Set(),retryCounts:new Map(),
  spellingPractice:null,spellingTest:null,speakingSession:null,
  adminMode:false,nextReadyAt:0,questionStartedAt:0,
  progressSnapshot:null,
  rewardSession:null,
  pointTapOrigin:null,
  motivation:null,
  pendingGoldenAward:null,
  teacherAssignments:[],
  teacherAssignmentHistory:[],
  teacherAssignmentsLoading:true,
  wordTestBookFilter:'',
  activeScreen:'home',
  shellWired:false,
  activeTeacherAssignment:null,
  activeTeacherItems:[],
  assignedSpellingRecovery:null,
  optionalTeacherCoach:false,
  pendingTeacherRecords:new Set()
};
const inClasswork=(()=>{try{return window.parent!==window&&/^\/students\/classwork-pilot(?:\/index\.html|\/)?$/.test(window.parent.location.pathname)}catch{return false}})();
const privatePilotId=(()=>{try{return new URLSearchParams(location.search).get('pilot_homework')||''}catch(_){return ''}})();
if(privatePilotId)window.WillenaHomeworkFlush=()=>Promise.allSettled([...state.pendingTeacherRecords]);
let privatePilotBootstrap=null;
let focusedHomeworkId=privatePilotId||(()=>{try{return new URLSearchParams(location.search).get('assignment_id')||new URLSearchParams(location.search).get('homework')||''}catch(_){return ''}})();
async function loadPrivatePilotWord(){
 if(!isUuid(privatePilotId))throw Error('Invalid private homework link');
 const call=t=>fetch('https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/homework_pilot_word_v1',{method:'POST',cache:'no-store',credentials:'omit',headers:{apikey:'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e',Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({p_activity:privatePilotId})});
 let t=window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
 if(!t)throw Error('Login required');
 let r=await call(t);
 if(r.status===401){const d=await api('/.netlify/functions/supabase_auth?action=refresh');t=d.access_token;if(!t)throw Error('Login required');window.WillenaAPI?.setLocalTokens?.(t,d.refresh_token||'');r=await call(t)}
 const d=await r.json().catch(()=>null);
 if(!r.ok||!d?.success||d.assignment?.id!==privatePilotId)throw Error(d?.error||'Private homework unavailable');
 if((window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'')!==t)throw Error('Account changed');
 return Object.assign(d,{_pilot:true});
}
let navController=null;
let spellingKeyboard=null;

function enableSpellingKeyboard(){
  if(spellingKeyboard)return;
  spellingKeyboard=installWillenaKeyboard({
    root:sessionEl,
    submitSelector:'#vocabStudyAction',
    submitHandler:(submit,field)=>{
      if(field){
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.dispatchEvent(new Event('change',{bubbles:true}));
      }
      if(submit&&!submit.disabled)submit.click();
    }
  });
}
function disableSpellingKeyboard(){
  if(!spellingKeyboard)return;
  try{spellingKeyboard.uninstall()}catch(_){}
  spellingKeyboard=null;
}
function prepareSharedKeyboardField(field){
  if(!field)return null;
  field.setAttribute('inputmode','none');
  field.setAttribute('autocomplete','off');
  field.setAttribute('autocorrect','off');
  field.setAttribute('autocapitalize','off');
  field.setAttribute('spellcheck','false');
  field.dataset.willenaKeyboard='app';
  return field;
}
function keepSpellingFieldVisible(field){
  if(!field||!sessionMain)return;
  const adjust=()=>{
    const keyboard=document.getElementById('willenaSharedKeyboard');
    if(!keyboard||keyboard.hidden||!field.isConnected)return;
    const kbRect=keyboard.getBoundingClientRect();
    const fieldRect=field.getBoundingClientRect();
    const prompt=field.closest('.question-card')?.querySelector('.prompt');
    const header=sessionEl?.querySelector('.vocab-session-top');
    const safeBottom=kbRect.top-24;
    const safeTop=(header?.getBoundingClientRect().bottom||0)+14;
    let delta=Math.max(0,fieldRect.bottom-safeBottom)+Math.min(84,Math.max(36,fieldRect.height*.55));
    if(prompt){
      const promptTop=prompt.getBoundingClientRect().top;
      const maxDown=promptTop-safeTop;
      if(promptTop-delta<safeTop)delta=maxDown;
    }
    if(Math.abs(delta)>1){
      sessionMain.scrollBy({top:delta,behavior:'smooth'});
    }
  };
  setTimeout(adjust,60);
  setTimeout(adjust,180);
}
function wireSpellingField(field,{focus=false}={}){
  field=prepareSharedKeyboardField(field);
  if(!field)return;
  const syncSubmit=()=>{
    if(!state.spellingTest&&!state.spellingPractice&&!state.inlineCoach)return;
    const response=txt(field.value);
    const practice=state.spellingPractice||state.inlineCoach;
    actionBtn.disabled=!response||!!(practice&&(practice.submitting||practice.lastRejectedAnswer===response));
  };
  field.addEventListener('input',syncSubmit);
  field.addEventListener('change',syncSubmit);
  field.addEventListener('focus',()=>keepSpellingFieldVisible(field));
  field.addEventListener('pointerdown',()=>setTimeout(()=>keepSpellingFieldVisible(field),80));
  syncSubmit();
  if(focus){
    requestAnimationFrame(()=>{
      try{field.focus({preventScroll:true})}catch(_){field.focus()}
      keepSpellingFieldVisible(field);
    });
  }
}

function txt(v){return String(v==null?'':v).trim()}
function arr(v){return Array.isArray(v)?v:[]}
function unique(items){return [...new Set(items.map(txt).filter(Boolean))]}
function shuffle(items){
  const a=items.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function setStatus(message){if(statusEl)statusEl.textContent=message}

function vocabPointValue(skill,responseType,{correct=true,hintsUsed=0,metadata={}}={}){
  if(!correct)return 0;
  if(skill==='speaking'&&Number.isFinite(metadata?.speaking_grade_points))return Math.max(0,Math.min(4,Number(metadata.speaking_grade_points)));
  const mode=txt(metadata?.vocab_mode);
  if(mode==='spelling_coach'){
    const hints=Math.max(0,Number(hintsUsed)||0);
    if(hints===0)return 3;
    if(hints===1)return 2;
    return 1;
  }
  if(responseType==='multiple_choice')return 2;
  if(skill==='spelling'||skill==='speaking')return 4;
  return 0;
}
function starsForPercent(percent){
  const p=Math.max(0,Math.min(100,Number(percent)||0));
  if(p>=100)return 5;
  if(p>=90)return 4;
  if(p>=80)return 3;
  if(p>=70)return 2;
  if(p>=60)return 1;
  return 0;
}
function wordTestStarsForPercent(percent){
  const p=Math.max(0,Math.min(100,Number(percent)||0));
  return Math.max(0,Math.min(10,Math.floor(p/10)));
}
function startRewardSession(mode){
  // Review of an already-golden unit is practice only, without a new reward.
  if(state.goldPracticeMode&&!state.activeTeacherAssignment){state.rewardSession=null;return;}

  const rewardSessionId=(window.crypto?.randomUUID?.()||('vocab-'+Date.now()+'-'+Math.random().toString(16).slice(2)));
  const listName=state.activeTeacherAssignment
    ?('Word Test Study · '+txt(state.activeTeacherAssignment?.assignment?.title||'Vocabulary'))
    :('Vocabulary · '+txt(state.book?.book_title||state.book?.book_id||'Book')+' · Unit '+txt(state.unit?.unit_number||state.unit?.id||''));
  state.rewardSession={
    mode:txt(mode),
    firstTotal:0,
    firstCorrect:0,
    firstQualityPoints:0,
    points:0,
    completed:false,
    rewardSessionId,
    listName,
    startedAt:new Date().toISOString()
  };
}
function noteRewardAttempt(correct,retryCount,points){
  const reward=state.rewardSession;
  if(!reward)return;
  reward.points+=Math.max(0,Number(points)||0);
  if(Math.max(0,Number(retryCount)||0)===0){
    reward.firstTotal+=1;
    if(correct)reward.firstCorrect+=1;
    if(reward.mode==='speaking')reward.firstQualityPoints+=Math.max(0,Math.min(4,Number(points)||0));
  }
}
function rewardPercent(reward=state.rewardSession){
  // Speaking completion is independent of first-attempt pronunciation quality.
  if(reward?.mode==='speaking'&&state.speakingSession?.initialTotal){
    return Math.round(100*uniquePassedCount(state.speakingSession.results)/state.speakingSession.initialTotal);
  }
  return reward?.firstTotal?Math.round(reward.firstCorrect*100/reward.firstTotal):0;
}
async function completeRewardSession(){
  const reward=state.rewardSession;
  if(!reward||reward.completed||state.adminMode)return reward;
  reward.completed=true;
  reward.percent=rewardPercent(reward);
  const teacherContext=state.activeTeacherAssignment;
  const reviewOnly=!!teacherContext?._reviewOnly;
  const teacher=reviewOnly?null:teacherContext;
  const speechSummary=reward.mode==='speaking'?summarizeSpeakingSession(state.speakingSession):null;
  const qualityPercent=speechSummary?speechSummary.score:reward.percent;
  reward.stars=reviewOnly?0:(reward.mode==='speaking'?speakingStars(qualityPercent):teacher?wordTestStarsForPercent(reward.percent):starsForPercent(reward.percent));
  if(reviewOnly)return reward;
  const listName=reward.listName||(
    teacher
      ?('Word Test Study · '+txt(teacher?.assignment?.title||'Vocabulary'))
      :('Vocabulary · '+txt(state.book?.book_title||state.book?.book_id||'Book')+' · Unit '+txt(state.unit?.unit_number||state.unit?.id||''))
  );
  try{
    const pendingTeacherSaves=teacher?[...state.pendingTeacherRecords]:[];
    const payload={
      reward_only:true,
      session_id:reward.rewardSessionId,
      client_attempt_id:(window.crypto?.randomUUID?.()||('reward-'+Date.now()+'-'+Math.random().toString(16).slice(2))),
      book_id:teacher?(teacher?.assignment?.list_meta?.source_book_id||teacher?.assignment?.book_id||null):(state.book?.book_id||null),
      unit_id:teacher?(teacher?.assignment?.list_meta?.source_unit_id||teacher?.assignment?.list_meta?.unit_id||teacher?.assignment?.unit_id||null):(state.unit?.id||null),
      skill:'vocabulary',
      response_type:'reward',
      activity_id:'vocab-reward',
      reward_mode:'vocab_'+reward.mode,
      reward_list_name:listName,
      reward_list_size:reward.firstTotal,
      reward_started_at:reward.startedAt||new Date().toISOString(),
      reward_summary:{
        completed:true,
        stars:reward.stars,
        accuracy:reward.firstTotal?reward.firstCorrect/reward.firstTotal:0,
        speaking_quality_percent:reward.mode==='speaking'?qualityPercent:null,
        speaking_retry_count:speechSummary?.retryCount??null,
        speaking_hardest_word:speechSummary?.hardestWord??null,
        percent:reward.percent,
        score:reward.firstCorrect,
        total:reward.firstTotal,
        points_earned:reward.points,
        book_id:teacher?(teacher?.assignment?.list_meta?.source_book_id||teacher?.assignment?.book_id||null):(state.book?.book_id||null),
        unit_id:teacher?(teacher?.assignment?.list_meta?.source_unit_id||teacher?.assignment?.list_meta?.unit_id||teacher?.assignment?.unit_id||null):(state.unit?.id||null),
        assignment_id:teacher?._pilot?null:(teacher?.assignment?.id||null),
        ...(teacher?._pilot?{homework_pilot_activity_id:teacher.assignment.id}:{}),
        session_source:teacher?'teacher':'student',
        vocab_mode:reward.mode,
        reward_scheme:teacher?'word-test-study-v1':'vocab-study-v1',
        star_cap:reward.mode==='speaking'?5:teacher?10:5
      }
    };
    payload.assignment_id=teacher?._pilot?null:(teacher?.assignment?.id||null);
    await api('/.netlify/functions/progress_summary?section=study_attempt&_='+Date.now(),{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({payload})
    });
    if(pendingTeacherSaves.length){
      await Promise.allSettled(pendingTeacherSaves);
    }
    try{
      window.dispatchEvent(new CustomEvent('session:ended',{detail:{session_id:reward.rewardSessionId,mode:'vocab_'+reward.mode,list_name:listName,list_size:reward.firstTotal}}));
      window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:reward.stars}}));
      localStorage.setItem('stars:refresh',String(Date.now()));
    }catch(_){}
    if(teacher){await loadTeacherAssignments();await checkTeacherGoldenUnit(teacher)}
    else await checkGoldenUnit();
  }catch(error){
    console.warn('[Vocab Study] reward session save failed',error);
  }
  return reward;
}
function rewardSummaryHtml(reward=state.rewardSession,{pointsOnly=false}={}){
  if(!reward||state.activeTeacherAssignment?._reviewOnly)return'';
  const starMax=reward.mode==='speaking'?5:state.activeTeacherAssignment?10:5;
  const stars=Math.max(0,Math.min(starMax,Number(reward.stars)||0));
  const points=Math.max(0,Number(reward.points)||0);
  const quality=reward.mode==='speaking'?summarizeSpeakingSession(state.speakingSession).score:rewardPercent(reward);
  const starsShown=reward.mode==='speaking'?speakingStars(quality):stars;
  return '<student-reward-celebration '+(pointsOnly?'points-only ':'')+'percent="'+rewardPercent(reward)+'" stars="'+starsShown+'" star-max="'+starMax+'" points="'+points+'" label="'+(state.optionalTeacherCoach?'OPTIONAL PRACTICE':state.activeTeacherAssignment?'WORD TEST STUDY':'SESSION REWARD')+'"></student-reward-celebration>';
}

function perfNow(){return window.performance?.now?.()||Date.now()}
const startupPerf={startedAt:perfNow(),entries:[]};
async function timed(label,fn){
  const start=perfNow();
  try{return await fn()}
  finally{
    const ms=Math.round((perfNow()-start)*10)/10;
    startupPerf.entries.push({label,ms});
    console.info('[Vocab Study perf]',label,ms+'ms');
  }
}
function perfOverlayEnabled(){
  try{return new URLSearchParams(location.search).get('perf')==='1'}catch(_){return false}
}
function showStartupPerf(rows,total){
  if(!perfOverlayEnabled())return;
  let panel=document.getElementById('vocabPerfPanel');
  if(!panel){
    panel=document.createElement('section');
    panel.id='vocabPerfPanel';
    panel.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:99999;max-height:52vh;overflow:auto;background:#102f35;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 12px 36px rgba(0,0,0,.3);font:600 12px/1.45 Poppins,sans-serif';
    document.body.appendChild(panel);
  }
  panel.innerHTML=
    '<div style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:8px">'+
      '<strong style="font-size:14px">Vocab Study startup</strong>'+
      '<strong>'+total+' ms</strong>'+
    '</div>'+
    rows.map(row=>
      '<div style="display:flex;justify-content:space-between;gap:14px;border-top:1px solid rgba(255,255,255,.12);padding:6px 0">'+
        '<span>'+escapeHtml(row.label)+'</span><b>'+row.ms+' ms</b>'+
      '</div>'
    ).join('');
}
function markPerf(label,ms=0){
  startupPerf.entries.push({label,ms});
}
function reportStartupPerf(){
  const total=Math.round((perfNow()-startupPerf.startedAt)*10)/10;
  const rows=startupPerf.entries.concat([{label:'TOTAL BOOT',ms:total}]);
  console.table(rows);
  window.WillenaVocabStudyPerf={totalMs:total,entries:rows.slice()};
  showStartupPerf(rows,total);
}

function goldenUnits(){
  return arr(state.motivation?.golden_units);
}
function isGoldenUnit(unitId){
  return goldenUnits().some(row=>String(row?.unit_id)===String(unitId));
}
function confirmGoldenPractice(){
  if(state.adminMode||state.activeTeacherAssignment||!isGoldenUnit(state.unit?.id)){
    state.goldPracticeMode=false;
    return true;
  }
  const yes=window.confirm('축하합니다! 이 단원은 골드 유닛입니다. 다시 연습하시겠어요?\n\nYou earned Gold for this unit! Would you like to practice it again?\n\n다시 연습 / Practice Again');
  state.goldPracticeMode=yes;
  return yes;
}
function renderMotivation(){
  if(window.WillenaAchievements&&document.querySelector('[data-shared-achievements]')){window.WillenaAchievements.refresh().catch(()=>{});return;}

  const unavailable=state.adminMode||!state.motivation;
  if(motivationEl)motivationEl.hidden=unavailable;
  if(frontAchievementsEl)frontAchievementsEl.hidden=unavailable;
  if(unavailable)return;
  const current=String(Math.max(0,Number(state.motivation.current_streak)||0));
  const best=String(Math.max(0,Number(state.motivation.best_streak)||0));
  const gold=String(goldenUnits().length);
  if(streakCurrentEl)streakCurrentEl.textContent=current;
  if(streakBestEl)streakBestEl.textContent=best;
  if(goldenCountEl)goldenCountEl.textContent=gold;
  if(frontStreakCurrentEl)frontStreakCurrentEl.textContent=current;
  if(frontStreakBestEl)frontStreakBestEl.textContent=best;
  if(frontGoldenCountEl)frontGoldenCountEl.textContent=gold;
}
async function loadMotivation(bookId=state.book?.book_id){
  if(state.adminMode||!bookId){
    state.motivation=null;
    renderMotivation();
    return null;
  }
  try{
    // Motivation is student-wide. Golden units are permanent achievements and
    // should not reset when the selected book changes.
    const data=await api('/.netlify/functions/progress_summary?section=vocab_motivation&_='+Date.now());
    if(String(bookId)!==String(state.book?.book_id))return data;
    state.motivation=data||null;
    renderMotivation();
    renderUnits();
    return data;
  }catch(error){
    console.warn('[Vocab Study] motivation snapshot unavailable',error);
    return null;
  }
}
function eligibleSkillTotals(){
  return{
    quiz:unitVocabularyWords(state.items).map(w=>w.id).filter(isUuid).length,
    spelling:spellingWords(state.items).map(w=>w.id).filter(isUuid).length,
    speaking:speakingWords(state.items).map(w=>w.id).filter(isUuid).length
  };
}
async function checkGoldenUnit(){
  if(state.adminMode||!state.book?.book_id||!state.unit?.id)return null;
  const totals=eligibleSkillTotals();
  if(totals.quiz<=0||totals.spelling<=0)return null;
  try{
    const result=await api('/.netlify/functions/progress_summary?section=vocab_golden_unit&_='+Date.now(),{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        book_id:state.book.book_id,
        unit_id:state.unit.id,
        quiz_total:totals.quiz,
        spelling_total:totals.spelling,
        speaking_total:totals.speaking
      })
    });
    if(result?.earned_now){
      state.pendingGoldenAward={
        unitId:state.unit.id,
        unitNumber:state.unit.unit_number,
        earnedAt:result?.achievement?.earned_at||new Date().toISOString()
      };
    }
    await loadMotivation(state.book.book_id);
    return result;
  }catch(error){
    console.warn('[Vocab Study] golden unit check unavailable',error);
    return null;
  }
}
async function checkTeacherGoldenUnit(teacher){
 const a=teacher?.assignment||{},meta=a.list_meta||{};
 const bookId=txt(meta.source_book_id||a.book_id);
 const unitId=txt(meta.source_unit_id||meta.unit_id||a.unit_id||(arr(meta.source_unit_ids).length===1?meta.source_unit_ids[0]:''));
 if(state.adminMode||!isUuid(bookId)||!isUuid(unitId))return null;
 try{
  const matching=String(state.book?.book_id)===bookId&&String(state.unit?.id)===unitId;
  let items=matching?state.items:null;
  if(!items){
   const units=await content('content_units?select=id,unit_number,title&book_id=eq.'+encodeURIComponent(bookId)+'&id=eq.'+encodeURIComponent(unitId));
   const unit=arr(units)[0];if(!unit)return null;
   items=await loadVocabularyItems({book_id:bookId,book_title:txt(a.title)},unit);
  }
  const totals={quiz:unitVocabularyWords(items).map(w=>w.id).filter(isUuid).length,spelling:spellingWords(items).map(w=>w.id).filter(isUuid).length,speaking:speakingWords(items).map(w=>w.id).filter(isUuid).length};
  if(totals.quiz<=0||totals.spelling<=0)return null;
  const result=await api('/.netlify/functions/progress_summary?section=vocab_golden_unit&_='+Date.now(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book_id:bookId,unit_id:unitId,quiz_total:totals.quiz,spelling_total:totals.spelling,speaking_total:totals.speaking})});
  if(result?.earned_now)state.pendingGoldenAward={unitId,unitNumber:'',earnedAt:result?.achievement?.earned_at||new Date().toISOString()};
  if(teacher?._pilot&&result?.earned){
   try{
    const jwt=window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
    if(jwt){const response=await fetch('https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/homework_pilot_finalize_gold_v1',{method:'POST',cache:'no-store',credentials:'omit',headers:{apikey:'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e',Authorization:'Bearer '+jwt,'Content-Type':'application/json'},body:JSON.stringify({p_activity:a.id})});const award=await response.json().catch(()=>null);if(response.ok&&award?.earned_now&&award.kind==='repeat')state.pendingGoldenAward={unitId,unitNumber:'',earnedAt:new Date().toISOString(),repeat:true};}
   }catch(error){console.warn('[Private homework] Gold ledger unavailable',error)}
  }
  if(matching)await loadMotivation(bookId);
  return result;
 }catch(error){console.warn('[Vocab Study] homework Golden Unit check unavailable',error);return null}
}
function goldenAwardHtml(){
  const award=state.pendingGoldenAward;
  if(!award)return'';
  state.pendingGoldenAward=null;
  return '<div class="vocab-golden-award"><img class="vocab-golden-award-icon" src="/shared/svgs/golden-unit.svg?v=20260927-icons1" alt=""><div><strong>'+(award.repeat?'Additional Golden Unit earned!':'Golden Unit earned!')+'</strong><span>Unit '+escapeHtml(award.unitNumber||'')+' is mastered.</span></div></div>';
}

function wireShellNavigation(){
  if(state.shellWired)return;
  state.shellWired=true;
  frontWordTestCardEl?.addEventListener('click',()=>openWordTestScreen({historyMode:'push'}));
  bookBackBtn?.addEventListener('click',()=>navigateBackHome());
  wordTestBackBtn?.addEventListener('click',()=>navigateBackHome());
  frontBookListEl?.addEventListener('click',event=>{
    const btn=event.target?.closest?.('[data-front-book]');
    if(!btn||!frontBookListEl.contains(btn))return;
    openBookById(btn.dataset.frontBook,{historyMode:'push'}).catch(error=>{
      console.error('[Vocab Study] book navigation failed',error);
      setStatus(error?.message||'교재를 열지 못했습니다.');
    });
  });
  oldTestsOpenBtn?.addEventListener('click',()=>{
    if(!oldTestsPanelEl)return;
    oldTestsPanelEl.hidden=!oldTestsPanelEl.hidden;
    if(!oldTestsPanelEl.hidden)renderOldWordTests();
  });
}
function setMainScreen(screen){
  state.activeScreen=screen;
  if(frontMenuEl)frontMenuEl.hidden=screen!=='home';
  if(bookScreenEl)bookScreenEl.hidden=screen!=='book';
  if(wordTestScreenEl)wordTestScreenEl.hidden=screen!=='wordtest';
  try{window.scrollTo({top:0,behavior:'auto'})}catch(_){}
}
function currentBookRoute(){
  return{
    screen:'book',
    bookId:txt(state.book?.book_id),
    unitId:txt(state.unit?.id)
  };
}
function writeNavigation(route,mode='replace'){
  if(!navController||navController.applying)return;
  if(mode==='push')navController.push(route);
  else navController.replace(route);
}
function navigateBackHome(){
  // Home always jumps to the front menu, regardless of previous activities.
  if(navController)navController.home();
  else {void applyNavigationRoute({screen:'home'})}
}
async function applyNavigationRoute(route){
  const screen=route?.screen||'home';
  if(screen==='activity'){
    if(sessionEl&&!sessionEl.hidden)return;
    await reopenActivityRoute(route);
    return;
  }
  if(sessionEl&&!sessionEl.hidden){
    await closeSession({historyMode:'none'});
  }
  if(screen==='book'){
    const bookId=txt(route.bookId)||txt(state.book?.book_id);
    await openBookById(bookId,{historyMode:'none',unitId:route.unitId});
    return;
  }
  if(screen==='wordtest'){
    openWordTestScreen({historyMode:'none'});
    return;
  }
  setMainScreen('home');
}
async function startHistoryNavigation(initialScreen='home'){
  if(navController)return;
  navController=createVocabHistoryNavigation({applyRoute:applyNavigationRoute});
  await navController.start(initialScreen==='book'?currentBookRoute():{screen:'home'});
}
function activityParentRoute(){
  const current=navController?.current?.()||{};
  if(current.screen==='book'||current.screen==='wordtest')return current;
  if(state.activeScreen==='wordtest')return{screen:'wordtest'};
  return currentBookRoute();
}
function writeActivityNavigation(activityKind,mode='push'){
  if(!navController||navController.applying||mode==='none')return;
  const parent=activityParentRoute();
  const route={
    screen:'activity',
    parentScreen:parent.screen==='wordtest'?'wordtest':'book',
    bookId:txt(parent.bookId||state.book?.book_id),
    unitId:txt(parent.unitId||state.unit?.id),
    activityKind:txt(activityKind),
    teacherAssignmentId:txt(state.activeTeacherAssignment?.assignment?.id)
  };
  if(mode==='replace')navController.replace(route);
  else navController.push(route);
}
function activityParentFromRoute(route){
  return route?.parentScreen==='wordtest'
    ?{screen:'wordtest'}
    :{screen:'book',bookId:txt(route?.bookId),unitId:txt(route?.unitId)};
}
async function reopenActivityRoute(route){
  const teacherId=txt(route?.teacherAssignmentId);
  const kind=txt(route?.activityKind);
  if(teacherId){
    const row=arr(state.teacherAssignments).find(item=>String(item?.assignment?.id)===String(teacherId));
    if(row){
      const mode=kind==='quiz'?'quiz':kind==='spelling_test'?'spelling_test':kind==='spelling_coach'?'spelling_coach':kind==='speaking'?'speaking':'';
      if(mode){startTeacherAssignment(row,mode,{historyMode:'none'});return}
    }
  }
  if(privatePilotId){openWordTestScreen({historyMode:'none'});return}
  if(kind==='quiz'){await startSession(null,{historyMode:'none'});return}
  if(kind==='spelling_menu'){openSpellingMenu({historyMode:'none'});return}
  if(kind==='spelling_coach'){await openSpellingPreview({historyMode:'none'});return}
  if(kind==='spelling_test'){await openSpellingTest({historyMode:'none'});return}
  if(kind==='speaking'){await openSpeakingSession({historyMode:'none'});return}
  await applyNavigationRoute(activityParentFromRoute(route));
}
function frontBookRows(){
  const seen=new Set(),rows=[];
  arr(state.books).forEach((loaded,index)=>{
    const id=txt(loaded?.book?.book_id);
    if(!id||seen.has(id))return;
    seen.add(id);
    rows.push({
      bookId:id,
      title:txt(loaded?.book?.book_title||'Book'),
      assignment:state.assignments.find(item=>String(item?.book_id)===String(id))||null,
      index
    });
  });
  arr(state.assignments).forEach((assignment,index)=>{
    const id=txt(assignment?.book_id);
    if(!id||seen.has(id))return;
    seen.add(id);
    rows.push({
      bookId:id,
      title:txt(assignment?.book_title||assignment?.title||'Book'),
      assignment,
      index
    });
  });
  return rows;
}
async function openBookById(bookId,{historyMode='push',unitId=''}={}){
  const id=txt(bookId);if(!id)return;
  let index=state.books.findIndex(item=>String(item?.book?.book_id)===String(id));
  if(index<0){
    const assignment=state.assignments.find(item=>String(item?.book_id)===String(id));
    if(!assignment)return;
    setStatus('교재를 불러오는 중...');
    const loaded=await withVocabLoading('교재를 불러오는 중...',()=>loadAssignedBook(assignment));
    if(!loaded)return;
    state.books.push(loaded);
    index=state.books.length-1;
  }
  activateBook(index,{updateHistory:false});
  const wantedUnit=txt(unitId);
  if(wantedUnit&&String(state.unit?.id)!==String(wantedUnit)){
    await selectUnit(wantedUnit,{updateHistory:false});
  }
  setMainScreen('book');
  if(historyMode!=='none')writeNavigation(currentBookRoute(),historyMode);
}
function renderFrontMenu(){
  if(!frontBookListEl)return;
  const books=frontBookRows();
  frontBookListEl.innerHTML=books.length?books.map(row=>
    '<button class="vocab-front-book-card" type="button" data-front-book="'+escapeHtml(row.bookId)+'">'+
      '<span class="vocab-front-card-main">'+
        '<span class="vocab-front-card-copy"><strong>'+escapeHtml(row.title)+'</strong></span>'+
      '</span>'+
      '<span class="vocab-front-arrow" aria-hidden="true">›</span>'+
    '</button>'
  ).join(''):'<div class="vocab-front-empty">No assigned books found.</div>';
  const current=arr(state.teacherAssignments);
  if(frontWordTestRingEl){
    const modePercents=[];
    current.forEach(row=>{
      const assignment=row?.assignment||{};
      const student=arr(row?.students)[0]||{};
      const modes=arr(assignment.required_modes).length?arr(assignment.required_modes):['quiz','spelling_test','speaking'];
      modes.forEach(mode=>{
        const modeState=teacherModeProgress(row,student,mode);
        modePercents.push(Math.max(0,Math.min(100,Number(modeState.percent)||0)));
      });
    });
    const overall=modePercents.length?Math.round(modePercents.reduce((sum,value)=>sum+value,0)/modePercents.length):0;
    frontWordTestRingEl.style.setProperty('--progress',overall);
    const ringLabel=frontWordTestRingEl.querySelector('span');
    if(ringLabel)ringLabel.textContent=overall+'%';
    frontWordTestRingEl.setAttribute('aria-label',overall+'% 완료');
  }
  if(frontWordTestCardEl){
    frontWordTestCardEl.hidden=state.adminMode;
    if(frontWordTestMetaEl){
      if(current.length){
        const due=current.map(row=>row?.assignment?.due_at).filter(Boolean).sort()[0];
        frontWordTestMetaEl.textContent=due?formatTeacherDue(due):'';
      }else{
        frontWordTestMetaEl.textContent='';
      }
    }
  }
}
function assignmentBookId(row){
  return txt(row?.assignment?.list_meta?.source_book_id||row?.assignment?.source_book_id||'');
}
async function resolveAssignmentBookIds(envelopes){
  const rows=arr(envelopes);
  const missing=rows.filter(a=>!txt(a?.list_meta?.source_book_id)&&txt(a?.list_meta?.word_builder_collection_id));
  const ids=unique(missing.map(a=>a.list_meta.word_builder_collection_id));
  if(ids.length){
    try{
      const collections=await content('collections?select=id,book_id&id=in.'+encodeURIComponent('('+ids.join(',')+')'));
      const by={};arr(collections).forEach(row=>{by[txt(row.id)]=txt(row.book_id)});
      rows.forEach(a=>{
        const cid=txt(a?.list_meta?.word_builder_collection_id);
        const bookId=by[cid];
        if(bookId){
          a.list_meta=Object.assign({},a.list_meta||{},{source_book_id:bookId});
        }
      });
    }catch(error){
      console.warn('[Vocab Study] assignment book lookup unavailable',error);
    }
  }
  return rows;
}
function renderOldWordTests(){
  if(!oldTestsBooksEl||!oldTestsListEl)return;
  const history=arr(state.teacherAssignmentHistory);
  const bookMap=new Map();
  history.forEach(row=>{
    const bookId=assignmentBookId(row)||'other';
    if(!bookMap.has(bookId))bookMap.set(bookId,[]);
    bookMap.get(bookId).push(row);
  });
  const knownBooks=frontBookRows();
  const bookTitle=id=>{
    const known=knownBooks.find(b=>String(b.bookId)===String(id));
    if(known)return known.title;
    const row=bookMap.get(id)?.[0];
    return txt(row?.assignment?.title||'Other word tests').replace(/\s+Unit\b.*$/i,'')||'Other word tests';
  };
  const bookIds=[...bookMap.keys()];
  if(oldTestsMetaEl)oldTestsMetaEl.textContent=history.length?('지난 시험 '+history.length+'개 · 교재별 보기'):'지난 단어 시험이 없어요';
  if(!history.length){
    oldTestsBooksEl.innerHTML='';
    oldTestsListEl.innerHTML='<div class="vocab-old-empty">완료한 단어 시험이 여기에 표시됩니다.</div>';
    return;
  }
  if(!state.wordTestBookFilter||!bookMap.has(state.wordTestBookFilter))state.wordTestBookFilter=bookIds[0]||'';
  oldTestsBooksEl.innerHTML=bookIds.map(id=>
    '<button class="vocab-old-book'+(String(id)===String(state.wordTestBookFilter)?' is-active':'')+'" type="button" data-old-book="'+escapeHtml(id)+'">'+escapeHtml(bookTitle(id))+'</button>'
  ).join('');
  const selected=bookMap.get(state.wordTestBookFilter)||[];
  oldTestsListEl.innerHTML=selected.map((row,index)=>{
    const a=row.assignment||{},student=arr(row.students)[0]||{},modes=arr(a.required_modes);
    const starTotal=modes.reduce((sum,mode)=>sum+Math.max(0,Number(student?.modes?.[mode]?.stars)||0),0);
    const starMax=modes.length*10;
    const labels={quiz:'퀴즈',spelling_test:'철자',spelling_coach:'철자 코치',speaking:'말하기'};
    const reviewButtons=modes.map(mode=>
      '<button type="button" class="vocab-old-review-mode" data-old-test="'+index+'" data-old-mode="'+escapeHtml(mode)+'">'+escapeHtml(labels[mode]||mode)+'</button>'
    ).join('');
    return '<article class="vocab-old-test-row">'+
      '<div class="vocab-old-test-summary">'+
        '<div><strong>'+escapeHtml(a.title||'Word Test')+'</strong><small>'+teacherAssignmentWords(row).length+' words'+(a.due_at?' · '+escapeHtml(formatTeacherHistoryDate(a.due_at)):'')+'</small></div>'+
        '<span>★ '+starTotal+'/'+starMax+'</span>'+
      '</div>'+
      '<div class="vocab-old-review-modes"><span>다시 연습</span>'+reviewButtons+'</div>'+
    '</article>';
  }).join('');
  oldTestsBooksEl.querySelectorAll('[data-old-book]').forEach(btn=>btn.addEventListener('click',()=>{
    state.wordTestBookFilter=btn.dataset.oldBook||'';
    renderOldWordTests();
  }));
  oldTestsListEl.querySelectorAll('[data-old-test]').forEach(btn=>btn.addEventListener('click',()=>{
    const row=selected[Number(btn.dataset.oldTest)];
    if(row)startPastTestReview(row,btn.dataset.oldMode);
  }));
}
function openWordTestScreen({historyMode='push'}={}){
  renderTeacherAssignments();
  renderOldWordTests();
  setMainScreen('wordtest');
  if(historyMode!=='none')writeNavigation({screen:'wordtest'},historyMode);
}
function formatTeacherDue(value){
  const d=new Date(value||'');
  if(Number.isNaN(d.getTime()))return'';
  const now=new Date();
  const dueDay=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const days=Math.round((dueDay-today)/86400000);
  if(days===0)return'D-Day';
  return days>0?'D-'+days:'D+'+Math.abs(days);
}
function formatTeacherHistoryDate(value){
  const d=new Date(value||'');
  if(Number.isNaN(d.getTime()))return'';
  try{return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}catch(_){return''}
}
function teacherWorkloadMode(row){
  return txt(row?.assignment?.list_meta?.workload_mode||'all').toLowerCase()==='split'?'split':'all';
}
function teacherModeTargetIds(row,mode){
  if(teacherWorkloadMode(row)!=='split')return null;
  const raw=row?.assignment?.list_meta?.mode_target_ids?.[mode];
  const ids=arr(raw).map(txt).filter(Boolean);
  return new Set(ids);
}
// Classroom vocabulary targets must not require students to say grammar notation.
// Preserve lexical IDs and the original authored patterns for progress and other apps.
function naturalVocabTarget(item){
  const word=txt(item.word),ko=txt(item.ko);
  const key=word.toLowerCase().replace(/\s+/g,' ').replace(/\bv\s*-?\s*ing\b/g,'ving');
  const replacements={
    'start ving':['start','시작하다'],
    'stop ving':['stop','멈추다'],
    'like ving':['like','좋아하다'],
    'love ving':['love','아주 좋아하다'],
    'have trouble ving':['have trouble','어려움을 겪다'],
    'have problems ving':['have problems','문제가 있다'],
    'was/were ving':['was/were','be동사의 과거형 (두 가지)']
  };
  const replacement=Object.prototype.hasOwnProperty.call(replacements,key)?replacements[key]:null;
  if(replacement)return {...item,word:replacement[0],ko:item.contextualKo?ko:replacement[1]};
  if(!item.contextualKo&&key==='high'&&ko==='높이')return {...item,word,ko:'높게'};
  return item;
}
function teacherAssignmentWords(row,mode=''){
  const allowed=mode?teacherModeTargetIds(row,mode):null;
  return arr(row?.targets).map((target,index)=>{
    const id=txt(target?.lexical_entry_id),word=txt(target?.english),ko=txt(target?.korean);
    if(!id||!word||!ko)return null;
    if(allowed&& !allowed.has(id))return null;
    return naturalVocabTarget({id,word,ko,position:Number(target?.position)||index});
  }).filter(Boolean);
}
function teacherModeWordCount(row,mode){
  return teacherAssignmentWords(row,mode).length;
}
function teacherCoachWords(row){
  // Use the spelling allocation in split assignments; otherwise all assigned words.
  const required=arr(row?.assignment?.required_modes);
  const assignedSpelling=!required.length||required.includes('spelling_test')||required.includes('spelling_coach');
  return teacherAssignmentWords(row,required.includes('spelling_coach')?'spelling_coach':(assignedSpelling?'spelling_test':'')).map(word=>{
    const spellingTarget=getSpellingTarget(word.word);
    return spellingTarget?Object.assign({},word,{spellingTarget}):null;
  }).filter(Boolean);
}
function teacherModeProgress(row,student,mode){
  const raw=student?.modes?.[mode]||{};
  const split=teacherWorkloadMode(row)==='split';
  const expected=split?teacherModeWordCount(row,mode):Number(raw.total);
  const total=Number.isFinite(expected)&&expected>0?expected:0;
  const clean=Math.min(total,Math.max(0,Number(raw.clean)||0));
  const percent=total>0?Math.round(100*clean/total):0;
  return{...raw,total,clean,percent,complete:total>0&&clean>=total};
}
function teacherAssignmentActivities(row,mode='quiz'){
  const items=teacherAssignmentWords(row,mode);
  const koPool=unique(items.map(x=>x.ko)),enPool=unique(items.map(x=>x.word)),out=[];
  items.forEach((item,index)=>{
    const koChoices=shuffle(unique([item.ko,...shuffle(koPool.filter(x=>x!==item.ko)).slice(0,3)]));
    if(koChoices.length>=2)out.push({
      id:'teacher-vocab-en-ko-'+item.id+'-'+index,sourceType:'lexical_entry',sourceId:item.id,skill:'vocabulary',
      stimulus:{type:'text',prompt:item.word,context:'한국어 뜻을 고르세요.'},
      response:{type:'multiple_choice',choices:koChoices},answer:item.ko,
      metadata:{lexical_entry_id:item.id,canonical_lookup:item.word,translation_ko:item.ko,...(item.contextualKo?{contextual_translation:true}:{}),pair_form:'en_ko',pool_source:'teacher_assignment'}
    });
    const enChoices=shuffle(unique([item.word,...shuffle(enPool.filter(x=>x!==item.word)).slice(0,3)]));
    if(enChoices.length>=2)out.push({
      id:'teacher-vocab-ko-en-'+item.id+'-'+index,sourceType:'lexical_entry',sourceId:item.id,skill:'vocabulary',
      stimulus:{type:'text',prompt:item.ko,context:'알맞은 영어 표현을 고르세요.'},
      response:{type:'multiple_choice',choices:enChoices},answer:item.word,
      metadata:{lexical_entry_id:item.id,canonical_lookup:item.word,translation_ko:item.ko,...(item.contextualKo?{contextual_translation:true}:{}),pair_form:'ko_en',pool_source:'teacher_assignment'}
    });
  });
  return out;
}
function teacherStudentProgress(row){
  return arr(row?.students)[0]||{};
}
function teacherCompletedQuizKeys(row){
  const done=new Set();
  arr(teacherStudentProgress(row)?.completed?.quiz).forEach(entry=>{
    const id=txt(entry?.lexical_entry_id);
    const pair=txt(entry?.pair_form);
    if(id&&pair)done.add(id+'|'+pair);
  });
  return done;
}
function teacherCompletedWordIds(row,mode){
  return new Set(arr(teacherStudentProgress(row)?.completed?.[mode]).map(txt).filter(Boolean));
}
function teacherRemainingActivities(row){
  const done=teacherCompletedQuizKeys(row);
  return teacherAssignmentActivities(row,'quiz').filter(item=>{
    const id=txt(item?.metadata?.lexical_entry_id||item?.sourceId);
    const pair=txt(item?.metadata?.pair_form);
    return !done.has(id+'|'+pair);
  });
}
function teacherRemainingWords(row,mode){
  const done=teacherCompletedWordIds(row,mode);
  return teacherAssignmentWords(row,mode).filter(word=>!done.has(txt(word?.id)));
}

function clearFocusedHomework(){
 if(privatePilotId){location.href='/students/homework-pilot/';return}
 focusedHomeworkId='';
 try{const url=new URL(location.href);url.searchParams.delete('assignment_id');url.searchParams.delete('homework');url.searchParams.set('open','wordtest');history.replaceState(history.state,'',url.pathname+url.search+url.hash)}catch(_){}
 renderTeacherAssignments();
}
function renderTeacherAssignments(){
 const title=wordTestScreenEl?.querySelector('.vocab-subscreen-head > span');
 if(title)title.textContent=inClasswork?'수업 활동 / Classwork':'숙제 / Homework';
 if(wordTestScreenEl)wordTestScreenEl.classList.toggle('vocab-focused-homework',!!focusedHomeworkId);
 const focusToolbar=el('vocabFocusedHomeworkToolbar');
 if(focusToolbar){
   focusToolbar.hidden=!focusedHomeworkId;
   focusToolbar.innerHTML=focusedHomeworkId?'<span class="vocab-focused-label">'+(inClasswork?'선택한 수업 활동 · Your Classwork':'선택한 숙제 · Your Homework')+'</span><button type="button" class="vocab-view-all-homework">모든 숙제 보기 · View all</button>':'';
   const back=focusToolbar.querySelector('button');
   if(back&&inClasswork){back.textContent='수업 활동으로 돌아가기';back.dataset.classworkBack='true'}
   else if(back&&privatePilotId)back.textContent='숙제 바구니로 돌아가기';
   focusToolbar.querySelector('button')?.addEventListener('click',clearFocusedHomework);
 }
  if(!teacherPracticeEl||!teacherPracticeListEl)return;
  if(state.adminMode){
    teacherPracticeEl.hidden=true;
    teacherPracticeListEl.innerHTML='';
    if(wordTestEmptyEl)wordTestEmptyEl.hidden=true;
    return;
  }
  if(state.teacherAssignmentsLoading){
    teacherPracticeEl.hidden=true;
    teacherPracticeListEl.innerHTML='';
    if(wordTestEmptyEl){
      wordTestEmptyEl.hidden=false;
      wordTestEmptyEl.innerHTML='<div class="vocab-wordtest-inline-loader" aria-hidden="true"><span class="vocab-wordtest-loader-ring"></span><span class="vocab-wordtest-loader-dot"></span></div><strong>워드 테스트를 불러오는 중이에요</strong><span>잠시만 기다려 주세요.</span>';
      wordTestEmptyEl.classList.add('is-loading');
    }
    return;
  }
  if(!state.teacherAssignments.length){
    teacherPracticeEl.hidden=true;
    teacherPracticeListEl.innerHTML='';
    if(wordTestEmptyEl){
      wordTestEmptyEl.hidden=false;
      wordTestEmptyEl.innerHTML='<strong>진행 중인 단어 시험이 없어요</strong><span>지난 단어 시험은 아래에서 다시 볼 수 있어요.</span>';
      wordTestEmptyEl.classList.remove('is-loading');
    }
    return;
  }
  teacherPracticeEl.hidden=false;
  if(wordTestEmptyEl){
    wordTestEmptyEl.hidden=true;
    wordTestEmptyEl.classList.remove('is-loading');
  }
  const visibleAssignments=focusedHomeworkId
    ? state.teacherAssignments.map((row,index)=>({row,index})).filter(({row})=>String(row?.assignment?.id)===String(focusedHomeworkId))
    : state.teacherAssignments.map((row,index)=>({row,index}));
  if(teacherPracticeCountEl)teacherPracticeCountEl.textContent=visibleAssignments.length+' assignment'+(visibleAssignments.length===1?'':'s');
  if(focusedHomeworkId&&!visibleAssignments.length){
    teacherPracticeEl.hidden=true;
    if(wordTestEmptyEl){
      wordTestEmptyEl.hidden=false;
      wordTestEmptyEl.classList.remove('is-loading');
      wordTestEmptyEl.innerHTML=inClasswork?'<strong>선택한 수업 활동을 찾을 수 없어요</strong><span>수업 활동으로 돌아가 다시 선택해 주세요.</span>':'<strong>선택한 숙제를 찾을 수 없어요</strong><span>완료되었거나 현재 계정에 배정되지 않은 숙제일 수 있어요. 모든 숙제를 확인해 주세요.</span>';
    }
    teacherPracticeListEl.innerHTML='';
    return;
  }
  teacherPracticeListEl.innerHTML=visibleAssignments.map(({row,index})=>{
    const a=row.assignment||{},student=arr(row.students)[0]||{},modes=arr(a.required_modes);
    const labels={quiz:'퀴즈',spelling_test:'철자',spelling_coach:'철자 코치',speaking:'말하기'};
    const modeClasses={quiz:'vocab-skill-quiz',spelling_test:'vocab-skill-spelling',spelling_coach:'vocab-skill-spelling',speaking:'vocab-skill-pronunciation'};
    const stepNumbers={quiz:1,spelling_test:2,spelling_coach:2,speaking:3};
    const modeHtml=modes.map(mode=>{
      const m=teacherModeProgress(row,student,mode);
      const complete=m.complete;
      const progress=m.percent;
      const stars=Math.max(0,Math.min(10,Number(m.stars)||0));
      const modeCount=teacherModeWordCount(row,mode);
      return '<button class="vocab-teacher-mode vocab-skill-card '+escapeHtml(modeClasses[mode]||'')+(complete?' is-complete':'')+'" type="button" data-teacher-assignment="'+index+'" data-teacher-mode="'+escapeHtml(mode)+'">'+
        '<span class="vocab-skill-ring" style="--progress:'+progress+'"><span>'+progress+'%</span></span>'+
        '<span class="vocab-skill-copy"><small class="vocab-teacher-step">STEP '+(stepNumbers[mode]||'')+'</small><strong>'+escapeHtml(labels[mode]||mode)+'</strong><span class="vocab-teacher-mode-count">'+modeCount+' words</span>'+(row._pilot?'':'<span class="vocab-teacher-stars" aria-label="'+stars+' out of 10 stars">★ '+stars+'/10</span>')+'</span>'+
      '</button>';
    }).join('');
    const wordCount=teacherAssignmentWords(row).length;
    const coachCount=teacherCoachWords(row).length;
    const coachHtml=!row._pilot&&coachCount&&!modes.includes('spelling_coach')
      ?'<button type="button" class="vocab-teacher-optional-coach" data-teacher-coach="'+index+'">'+
        '<span><strong>철자 코치 <small>선택 연습</small></strong><span>'+coachCount+' words · 힌트와 재도전 · 숙제 완료율에 미반영</span></span>'+
        '<span class="vocab-teacher-optional-arrow">연습하기 →</span>'+
      '</button>'
      :'';
    return '<article class="vocab-teacher-card'+(focusedHomeworkId?' is-focused':'')+'">'+
      '<div class="vocab-teacher-card-title">'+
        '<div><strong>'+(inClasswork?'수업 활동 / Classwork':'숙제 / Homework')+'</strong><small>'+wordCount+' words'+(!inClasswork&&a.due_at?' · '+escapeHtml(formatTeacherDue(a.due_at)):'')+(a.teacher_name?' · 선생님: '+escapeHtml(a.teacher_name):'')+'</small></div>'+
        '<button class="vocab-teacher-words" type="button" data-teacher-words="'+index+'">'+wordCount+' 단어 보기</button>'+
      '</div>'+
      '<div class="vocab-teacher-modes">'+modeHtml+'</div>'+coachHtml+
    '</article>';
  }).join('');
  teacherPracticeListEl.querySelectorAll('[data-teacher-assignment]').forEach(btn=>btn.addEventListener('click',()=>{
    const row=state.teacherAssignments[Number(btn.dataset.teacherAssignment)];
    if(row)chooseTeacherPracticeFormat(row,btn.dataset.teacherMode);
  }));
  teacherPracticeListEl.querySelectorAll('[data-teacher-coach]').forEach(btn=>btn.addEventListener('click',()=>{
    const row=state.teacherAssignments[Number(btn.dataset.teacherCoach)];
    if(row)startTeacherAssignment(row,'spelling_coach');
  }));
  teacherPracticeListEl.querySelectorAll('[data-teacher-words]').forEach(btn=>btn.addEventListener('click',()=>{
    const row=state.teacherAssignments[Number(btn.dataset.teacherWords)];
    if(row)openTeacherWordList(row,btn);
  }));
}
async function loadTeacherAssignments({showLoader=false}={}){
  if(state.adminMode)return[];
  state.teacherAssignmentsLoading=true;
  renderTeacherAssignments();
  if(showLoader)beginVocabLoading('워드 테스트를 불러오는 중...');
  try{
    if(privatePilotId){
      const row=privatePilotBootstrap||await loadPrivatePilotWord();privatePilotBootstrap=null;
      state.teacherAssignments=[row];state.teacherAssignmentHistory=[];
      return state.teacherAssignments;
    }
    const list=await api('/.netlify/functions/homework_api?action=list_assignments&mode=student&include_history=1&_='+Date.now());
    const envelopes=await resolveAssignmentBookIds(arr(list.assignments).filter(a=>txt(a?.source_type)==='vocab_study'));
    // Fetch progress in bounded parallel batches rather than serially.
    // Preserve original assignment order, and display results as each batch lands.
    const hydrated=[];
    const fetchProgress=async assignment=>{
      try{
        const row=await api('/.netlify/functions/homework_api?action=vocab_assignment_progress&assignment_id='+encodeURIComponent(assignment.id)+'&_='+Date.now());
        if(!row?.success)return null;
        row.assignment=Object.assign({},row.assignment||{},{
          list_meta:assignment.list_meta||{},
          teacher_name:assignment.teacher_name||row.assignment?.teacher_name||null,
          list_key:assignment.list_key||null,
          active:assignment.active,
          ended_at:assignment.ended_at||null,
          status:assignment.status||row.assignment?.status
        });
        return row;
      }catch(error){
        console.warn('[Vocab Study] homework assignment unavailable',assignment?.id,error);
        return null;
      }
    };
    for(let index=0;index<envelopes.length;index+=4){
      const batch=await Promise.all(envelopes.slice(index,index+4).map(fetchProgress));
      hydrated.push(...batch.filter(Boolean));
      state.teacherAssignments=hydrated.filter(row=>row?.assignment?.active!==false&&!row?.assignment?.ended_at);
      state.teacherAssignmentHistory=hydrated.filter(row=>row?.assignment?.active===false||!!row?.assignment?.ended_at);
      state.teacherAssignmentsLoading=false;
      renderTeacherAssignments();
    }
    state.teacherAssignments=hydrated.filter(row=>row?.assignment?.active!==false&&!row?.assignment?.ended_at);
    state.teacherAssignmentHistory=hydrated.filter(row=>row?.assignment?.active===false||!!row?.assignment?.ended_at);
    renderTeacherAssignments();
    renderOldWordTests();
    renderFrontMenu();
    return state.teacherAssignments;
  }catch(error){
    console.warn('[Vocab Study] word test assignments unavailable',error);
    state.teacherAssignments=[];
    state.teacherAssignmentHistory=[];
    renderTeacherAssignments();
    renderOldWordTests();
    renderFrontMenu();
    return[];
  }finally{
    state.teacherAssignmentsLoading=false;
    renderTeacherAssignments();
    if(showLoader)endVocabLoading();
  }
}
function teacherTitle(mode){
  const title=txt(state.activeTeacherAssignment?.assignment?.title||'Word Test Study');
  const suffix={quiz:'Quiz',spelling_test:'Spelling Test',spelling_coach:'Spelling Coach',speaking:'Speaking'}[mode]||'Practice';
  return title+' · '+suffix;
}
function chooseTeacherPracticeFormat(row,mode){
 const a=row?.assignment,meta=a?.list_meta,dialog=document.getElementById('wgPracticeChoice');
 if(!row?._pilot||state.adminMode||!['quiz','spelling_test'].includes(mode)||!a?.required_modes?.includes(mode)||!dialog?.showModal)return startTeacherAssignment(row,mode);
 let destination;try{destination=assignedGameUrl(a.id,mode,meta.source_book_id,meta.source_unit_id)}catch(_){return startTeacherAssignment(row,mode)}
 const spelling=mode==='spelling_test',title=spelling?'철자':'퀴즈';
 document.getElementById('wgPracticeHeading').textContent=title;
 const classic=document.getElementById('wgPracticeClassic'),worlds=document.getElementById('wgPracticeWorlds');
 classic.querySelector('strong').textContent='기본 '+title;
 worlds.querySelector('strong').textContent=spelling?'Beyond Spelling':'Beyond';
 document.getElementById('wgWorldsScope').textContent='게임으로 '+title+' 연습';
 document.getElementById('wgPracticeCancel').onclick=()=>dialog.close();
 classic.onclick=()=>{dialog.close();startTeacherAssignment(row,mode)};
 worlds.onclick=()=>{dialog.close();location.assign(destination)};
 dialog.showModal();
}
function startTeacherAssignment(row,mode,{historyMode='push'}={}){
  // Assigned activities can be reopened from history navigation without closeSession
  // reaching its normal state cleanup. Always clear competing activity state here
  // so the shared Check Answer button routes to the mode the student actually opened.
  state.queue=[];
  state.index=0;
  state.checked=false;
  state.renderer=null;
  state.spellingPractice=null;
  state.spellingTest=null;
  state.speakingSession=null;
  state.rewardSession=null;
  state.activeTeacherItems=[];
  state.assignedSpellingRecovery=null;
  state.optionalTeacherCoach=mode==='spelling_coach'&&!arr(row?.assignment?.required_modes).includes('spelling_coach');
  state.activeTeacherAssignment=row;
  state.progressSnapshot=null;

  if(mode==='quiz'){
    const items=teacherRemainingActivities(row);
    if(!items.length)return;
    state.activeTeacherItems=items;
    startSession(items,{teacher:true,historyMode});
    return;
  }

  const words=mode==='spelling_coach'?(state.optionalTeacherCoach?teacherCoachWords(row):teacherRemainingWords(row,'spelling_coach').map(word=>{const spellingTarget=getSpellingTarget(word.word);return spellingTarget?Object.assign({},word,{spellingTarget}):null}).filter(Boolean)):teacherRemainingWords(row,mode);
  if(!words.length)return;
  if(mode==='spelling_test')openSpellingTest({teacherWords:words,historyMode});
  else if(mode==='spelling_coach')openSpellingPreview({teacherWords:words,historyMode});
  else if(mode==='speaking')openSpeakingSession({teacherWords:words,historyMode});
}

function startPastTestReview(row,mode,{historyMode='push'}={}){
  if(!row)return;
  state.queue=[];
  state.index=0;
  state.checked=false;
  state.renderer=null;
  state.spellingPractice=null;
  state.spellingTest=null;
  state.speakingSession=null;
  state.rewardSession=null;
  state.activeTeacherItems=[];
  state.assignedSpellingRecovery=null;
  state.optionalTeacherCoach=false;
  state.activeTeacherAssignment=Object.assign({},row,{_reviewOnly:true});
  state.progressSnapshot=null;

  if(mode==='quiz'){
    const items=teacherAssignmentActivities(row,'quiz');
    if(!items.length)return;
    state.activeTeacherItems=items;
    startSession(items,{teacher:true,historyMode});
    return;
  }

  const words=teacherAssignmentWords(row,mode);
  if(!words.length)return;
  if(mode==='spelling_test')openSpellingTest({teacherWords:words,historyMode});
  else if(mode==='speaking')openSpeakingSession({teacherWords:words,historyMode});
}

function ringPercent(value){
  return Math.max(0,Math.min(100,Math.round(Number(value)||0)));
}
function setSkillRing(ring,value){
  if(!ring)return;
  const pct=ringPercent(value);
  ring.style.setProperty('--progress',pct);
  const label=ring.querySelector('span');
  if(label)label.textContent=pct+'%';
}
function starsText(count){
  const n=Math.max(0,Math.min(5,Math.round(Number(count)||0)));
  return '★ '+n+'/5';
}
function setSkillCardStars({skill,ids,starsEl}){
  const stars=snapshotStars(state.progressSnapshot,skill,ids);
  if(starsEl){
    starsEl.textContent=starsText(stars);
    starsEl.setAttribute('aria-label',stars+' out of 5 stars');
  }
}
function renderSkillProgress(){
  const vocabIds=unitVocabularyWords(state.items).map(w=>w.id).filter(isUuid);
  const spellingIds=spellingWords(state.items).map(w=>w.id).filter(isUuid);
  const speakingIds=speakingWords(state.items).map(w=>w.id).filter(isUuid);
  setSkillRing(quizRingEl,snapshotPercent(state.progressSnapshot,'vocabulary',vocabIds));
  setSkillRing(spellingRingEl,snapshotPercent(state.progressSnapshot,'spelling',spellingIds));
  setSkillRing(speakingRingEl,snapshotPercent(state.progressSnapshot,'speaking',speakingIds));
  setSkillCardStars({skill:'vocabulary',ids:vocabIds,starsEl:quizStarsEl});
  setSkillCardStars({skill:'spelling',ids:spellingIds,starsEl:spellingStarsEl});
  setSkillCardStars({skill:'speaking',ids:speakingIds,starsEl:speakingStarsEl});
}
async function loadSkillProgress(){
  const bookId=state.book?.book_id,unitId=state.unit?.id;
  state.progressSnapshot=null;
  renderSkillProgress();
  if(state.adminMode||!bookId||!unitId)return;
  try{
    const data=await timed('progress snapshot '+bookId+' unit '+unitId,()=>loadVocabSnapshot(bookId,unitId));
    if(String(bookId)!==String(state.book?.book_id)||String(unitId)!==String(state.unit?.id))return;
    state.progressSnapshot=data||null;
    renderSkillProgress();
  }catch(error){
    console.warn('[Vocab Study] progress snapshot unavailable',error);
  }
}
async function ensureProgressSnapshot(){
  if(state.adminMode)return state.progressSnapshot;
  if(state.progressSnapshot)return state.progressSnapshot;
  const bookId=state.book?.book_id,unitId=state.unit?.id;
  if(!bookId||!unitId)return null;
  try{
    const data=await loadVocabSnapshot(bookId,unitId);
    if(String(bookId)!==String(state.book?.book_id)||String(unitId)!==String(state.unit?.id))return null;
    state.progressSnapshot=data||null;
    renderSkillProgress();
    return state.progressSnapshot;
  }catch(error){
    console.warn('[Vocab Study] progress snapshot unavailable',error);
    return null;
  }
}


function isUuid(value){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(txt(value))}
function recordVocabAttempt({skill,responseType,lexicalEntryId,activityId,prompt,studentAnswer,correctAnswer,correct,metadata,hintsUsed=0,retryCount=0,attemptNumber=1,sessionSource='student'}){
  if(state.adminMode)return;
  const reviewOnly=!!state.activeTeacherAssignment?._reviewOnly;
  const pointValue=reviewOnly?0:vocabPointValue(skill,responseType,{correct,hintsUsed,metadata});
  noteRewardAttempt(correct,retryCount,pointValue);
  const pointOrigin=pointValue>0
    ? (state.pointTapOrigin||capturePointOrigin(root?.querySelector?.('.question-card')||root||actionBtn))
    : null;
  state.pointTapOrigin=null;
  if(pointValue>0)showPointAward({amount:pointValue,origin:pointOrigin}).catch(()=>{});

  const lexicalId=isUuid(lexicalEntryId)?txt(lexicalEntryId):null;
  const teacherContext=state.activeTeacherAssignment;
  // Optional Coach is a student practice attempt, NOT an assigned Spelling Test attempt.
  const optionalCoach=!!state.optionalTeacherCoach&&txt(metadata?.vocab_mode)==='spelling_coach';
  const teacher=teacherContext?._reviewOnly||optionalCoach?null:teacherContext;
  const sourceContext=teacher||(optionalCoach?teacherContext:null);
  if(reviewOnly)return;
  const baseMeta=Object.assign({
    book_id:sourceContext?(sourceContext?.assignment?.list_meta?.source_book_id||sourceContext?.assignment?.book_id||null):(state.book?.book_id||null),
    unit_id:sourceContext?(sourceContext?.assignment?.list_meta?.source_unit_id||sourceContext?.assignment?.list_meta?.unit_id||sourceContext?.assignment?.unit_id||null):(state.unit?.id||null),
    lexical_entry_id:lexicalId,
    mastery_content_type:'lexical_entry',
    mastery_content_id:lexicalId,
    vocab_study:true,
    points_override:pointValue,
    assignment_id:teacher?._pilot?null:(teacher?.assignment?.id||null),
    ...(teacher?._pilot?{homework_pilot_activity_id:teacher.assignment.id}:{}),
    optional_assigned_coach:optionalCoach
  },metadata||{});

  const recorder=window.WillenaStudyProgress;
  if(!recorder||typeof recorder.record!=='function'){
    console.warn('[Vocab Study] canonical study recorder unavailable');
    return;
  }

  const detail={
    activity:{
      id:txt(activityId)||('vocab-study-'+skill),
      skill:txt(skill),
      sourceType:'lexical_entry',
      sourceId:lexicalId,
      stimulus:{type:'text',prompt:txt(prompt)},
      response:{type:txt(responseType)},
      answer:correctAnswer,
      metadata:baseMeta
    },
    result:{selected:studentAnswer,answer:correctAnswer,correct:!!correct,score:correct?1:0},
    responseTimeMs:state.questionStartedAt?Math.max(0,Date.now()-state.questionStartedAt):0,
    hintsUsed:Math.max(0,Number(hintsUsed)||0),
    retryCount:Math.max(0,Number(retryCount)||0),
    attemptNumber:Math.max(1,Number(attemptNumber)||1),
    sessionSource:teacher?'teacher':(txt(sessionSource)||'student')
  };

  const save=recorder.record(detail);
  if(teacher&&save&&typeof save.then==='function'){
    state.pendingTeacherRecords.add(save);
    save.then(()=>state.pendingTeacherRecords.delete(save),()=>state.pendingTeacherRecords.delete(save));
  }
}


async function api(url,opts){
  const fn=window.WillenaAPI&&typeof window.WillenaAPI.fetch==='function'?window.WillenaAPI.fetch.bind(window.WillenaAPI):window.fetch.bind(window);
  const r=await fn(url,Object.assign({credentials:'include',cache:'no-store'},opts||{}));
  const d=await r.json().catch(()=>({}));
  if(!r.ok||(d&&d.success===false))throw new Error(d&&d.error||('Request failed ('+r.status+').'));
  return d;
}
async function whoami(){return api('/.netlify/functions/supabase_auth?action=whoami&_='+Date.now())}
const fetchAssignmentsNetwork=fetchClassBookAssignments;
async function assignments(className){
  const cached=getAssignment(className);
  if(cached){
    markPerf('assignment cache',0);
    background(async()=>{
      const fresh=await fetchAssignmentsNetwork(className);
      setAssignment(className,fresh);
    },'assignment revalidate');
    return cached;
  }
  const fresh=await timed('assignment lookup',()=>fetchAssignmentsNetwork(className));
  setAssignment(className,fresh);
  return fresh;
}
async function content(path){
  const out=[];let offset=0;const pageSize=1000;
  while(true){
    const sep=path.includes('?')?'&':'?';
    const r=await fetch(CONTENT_URL+'/rest/v1/'+path+sep+'limit='+pageSize+'&offset='+offset,{
      headers:{apikey:CONTENT_KEY,Authorization:'Bearer '+CONTENT_KEY},cache:'no-store'
    });
    if(!r.ok)throw new Error('Content DB '+r.status);
    const rows=await r.json();
    if(!Array.isArray(rows))throw new Error('Content DB returned invalid data.');
    out.push(...rows);
    if(rows.length<pageSize)break;
    offset+=pageSize;
    if(offset>100000)throw new Error('Content DB pagination safety limit exceeded.');
  }
  return out;
}

function resolveUnit(rows,assignment){
  if(!rows.length)return null;
  let saved='';try{saved=localStorage.getItem('willena-study-v2-unit:'+assignment.book_id)||''}catch(_){}
  const hint=saved||assignment.current_unit||assignment.starting_unit||'';
  const n=(String(hint).match(/\d+/)||[])[0];
  return rows.find(u=>String(u.id)===String(hint)||String(u.unit_number)===String(n))||rows[0];
}
function adminParams(){
  const p=new URLSearchParams(location.search);
  return{enabled:p.get('admin')==='1',bookId:txt(p.get('book_id')),unit:txt(p.get('unit'))};
}
async function requireAdminMode(){
  const params=adminParams();
  if(adminPickerEl)adminPickerEl.hidden=true;
  if(!params.enabled)return params;
  const who=await whoami();
  if(!who?.success||!who.user_id)throw new Error('Admin preview requires a signed-in administrator.');
  const roleData=await api('/.netlify/functions/supabase_auth?action=get_role&user_id='+encodeURIComponent(who.user_id)+'&_='+Date.now());
  if(txt(roleData?.role).toLowerCase()!=='admin')throw new Error('Admin preview is restricted to administrators.');
  state.adminMode=true;
  return params;
}
async function loadAdminCatalog(selectedId){
  if(!state.adminMode||!adminBookSelect)return;
  const books=await content('content_books?select=id,title,public_level,internal_level_id&status=in.(review,published)&order=title.asc');
  adminBookSelect.innerHTML='<option value="">Choose a book…</option>'+books.map(b=>{
    const level=Number(b.public_level)||Number(b.internal_level_id)||'';
    return '<option value="'+String(b.id).replace(/"/g,'&quot;')+'"'+(String(b.id)===String(selectedId)?' selected':'')+'>'+String(b.title||'Untitled book')+(level?' · L'+level:'')+'</option>';
  }).join('');
  adminPickerEl.hidden=false;
  adminBookSelect.onchange=()=>{
    const id=txt(adminBookSelect.value);if(!id)return;
    const p=new URLSearchParams(location.search);p.set('admin','1');p.set('book_id',id);p.delete('unit');location.search=p.toString();
  };
}
async function resolveAdminBookAndUnit(params){
  if(!params.bookId)throw new Error('Choose a book above to start admin preview.');
  const [books,units]=await Promise.all([
    content('content_books?select=id,title,public_level,internal_level_id&id=eq.'+encodeURIComponent(params.bookId)+'&status=in.(review,published)'),
    content('content_units?select=id,unit_number,title,metadata&book_id=eq.'+encodeURIComponent(params.bookId)+'&status=in.(review,published)&order=unit_number.asc')
  ]);
  const meta=books[0];if(!meta)throw new Error('That book could not be found.');
  if(!units.length)throw new Error('That book has no available units.');
  let unit=params.unit?units.find(u=>String(u.id)===String(params.unit)||String(u.unit_number)===String(params.unit)):null;
  unit=unit||units[0];
  return{book:{book_id:meta.id,book_title:txt(meta.title||'Vocabulary'),public_level:Number(meta.public_level)||null,internal_level_id:Number(meta.internal_level_id)||null},unit,units};
}
async function fetchBookMetaNetwork(id){
  const [books,units]=await Promise.all([
    content('content_books?select=id,public_level,internal_level_id&id=eq.'+encodeURIComponent(id)+'&status=in.(review,published)'),
    content('content_units?select=id,unit_number,title,metadata&book_id=eq.'+encodeURIComponent(id)+'&status=in.(review,published)&order=unit_number.asc')
  ]);
  return{books,units};
}
async function loadBookMeta(id){
  const cached=getBookMeta(id);
  if(cached){
    markPerf('book/unit metadata cache '+id,0);
    background(async()=>setBookMeta(id,await fetchBookMetaNetwork(id)),'book metadata revalidate');
    return cached;
  }
  const fresh=await timed('book/unit metadata '+id,()=>fetchBookMetaNetwork(id));
  setBookMeta(id,fresh);
  return fresh;
}
async function loadUnitVocabulary(book,unit){
  const vocabularyCacheKey=unit.id+':context-v1';
  const cached=getVocabulary(book.book_id,vocabularyCacheKey);
  if(cached){
    markPerf('vocabulary cache '+book.book_id+' unit '+unit.id,0);
    background(async()=>setVocabulary(book.book_id,vocabularyCacheKey,await loadVocabularyItems(book,unit)),'vocabulary revalidate');
    return cached;
  }
  const fresh=await timed('vocabulary '+book.book_id+' unit '+unit.id,()=>loadVocabularyItems(book,unit));
  setVocabulary(book.book_id,vocabularyCacheKey,fresh);
  return fresh;
}
async function loadAssignedBook(assignment,preferredUnit=''){
  if(!assignment?.book_id)return null;
  const id=assignment.book_id;
  const metaPayload=await loadBookMeta(id);
  const books=arr(metaPayload?.books),units=arr(metaPayload?.units);
  const meta=books[0]||{},unit=(preferredUnit&&units.find(u=>String(u.id)===String(preferredUnit)))||resolveUnit(units,assignment);
  if(!unit)return null;
  const book=Object.assign({},assignment,{book_id:id,book_title:txt(assignment.book_title||assignment.title||'Vocabulary'),public_level:Number(meta.public_level)||null,internal_level_id:Number(meta.internal_level_id)||null});
  const items=await loadUnitVocabulary(book,unit);
  return{book,unit,units,items};
}
async function hydrateSecondaryBooks(list,activeBookId){
  const remaining=list.filter(item=>String(item?.book_id)!==String(activeBookId));
  if(!remaining.length)return;
  background(async()=>{
    const loaded=(await Promise.all(remaining.map(loadAssignedBook))).filter(Boolean);
    if(!loaded.length)return;
    const current=state.books.find(item=>String(item?.book?.book_id)===String(activeBookId));
    state.books=[...(current?[current]:[]),...loaded];
    state.activeIndex=0;
    renderBookPicker();
    renderFrontMenu();
  },'secondary books');
}
async function resolveAssignedBooks(authData){
  let className=txt(authData?.class);
  if(!className){
    const own=await api('/.netlify/functions/supabase_auth?action=get_profile_name&_='+Date.now());
    className=txt(own?.class);
  }
  if(!className)throw new Error('No active class is assigned.');
  const a=await assignments(className);
  const list=extractClassBookAssignments(a);
  if(!list.length)throw new Error('No active book is assigned.');
  let wanted='';try{wanted=localStorage.getItem(ACTIVE_BOOK_KEY)||''}catch(_){}
  const fallback=a.assignment&&a.assignment.book_id;
  let activeAssignment=list.find(x=>String(x.book_id)===String(wanted||fallback));
  if(!activeAssignment)activeAssignment=list[0];
  const q=new URLSearchParams(location.search),mapped=!focusedHomeworkId&&q.get('book')&&q.get('unit')?list.find(x=>String(x.book_id)===q.get('book')):null;
  if(mapped)activeAssignment=mapped;
  const active=await loadAssignedBook(activeAssignment,mapped?q.get('unit'):'');
  if(!active)throw new Error('No assigned book has available vocabulary units.');
  return{books:[active],assignments:list,activeIndex:0,deferredAssignments:list};
}
function activateBook(index,{updateHistory=true}={}){
  const loaded=state.books[index];if(!loaded)return;
  state.activeIndex=index;state.book=loaded.book;state.unit=loaded.unit;state.units=arr(loaded.units);state.items=loaded.items;
  try{localStorage.setItem(ACTIVE_BOOK_KEY,state.book.book_id)}catch(_){}
  renderHome();
  renderFrontMenu();
  if(updateHistory&&state.activeScreen==='book')writeNavigation(currentBookRoute(),'replace');
}

async function selectUnit(id,{updateHistory=true}={}){
  const unit=state.units.find(u=>String(u.id)===String(id));
  if(!unit||String(unit.id)===String(state.unit?.id))return;
  startBtn.disabled=true;
  if(spellingPreviewBtn)spellingPreviewBtn.disabled=true;
  setStatus('단어를 불러오는 중...');
  try{
    const items=await withVocabLoading('단어를 불러오는 중...',()=>loadUnitVocabulary(state.book,unit));
    state.unit=unit;
    state.items=items;
    const loaded=state.books[state.activeIndex];
    if(loaded){loaded.unit=unit;loaded.items=items}
    try{localStorage.setItem('willena-study-v2-unit:'+state.book.book_id,unit.id)}catch(_){}
    renderHome();
    // Reconcile 100%-mastered units when revisiting them, in case the
    // award request was missed during the last session.
    void checkGoldenUnit();
    if(updateHistory&&state.activeScreen==='book')writeNavigation(currentBookRoute(),'replace');
  }catch(error){
    console.error('[Vocab Study] unit switch',error);
    setStatus(error?.message||'단원을 불러오지 못했습니다.');
    renderHome();
  }
}
function renderUnits(){
  if(!unitStripEl)return;
  const units=arr(state.units);
  unitStripEl.innerHTML=units.map(u=>{
    const golden=isGoldenUnit(u.id);
    return '<button class="study-v2-unit'+(String(state.unit?.id)===String(u.id)?' is-current':'')+(golden?' is-golden':'')+'" type="button" data-unit-id="'+escapeHtml(u.id)+'">Unit '+escapeHtml(u.unit_number)+(golden?'<img class="vocab-unit-gold" src="/shared/svgs/golden-unit.svg?v=20260927-icons1" alt="Golden Unit">':'')+'</button>';
  }).join('');
  unitStripEl.querySelectorAll('[data-unit-id]').forEach(btn=>btn.addEventListener('click',()=>selectUnit(btn.dataset.unitId)));
}
function renderBookPicker(){
  if(!bookPickerEl||!bookChoicesEl)return;
  const list=arr(state.books);
  if(state.adminMode||list.length<2){
    bookPickerEl.hidden=true;
    bookChoicesEl.innerHTML='';
    return;
  }
  bookChoicesEl.innerHTML=list.map((loaded,i)=>{
    const title=txt(loaded?.book?.book_title||'Book');
    const active=i===state.activeIndex;
    return '<button class="vocab-book-choice'+(active?' is-active':'')+'" type="button" data-book-index="'+i+'">'+escapeHtml(title)+'</button>';
  }).join('');
  bookChoicesEl.querySelectorAll('[data-book-index]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const index=Number(btn.dataset.bookIndex);
      if(!Number.isInteger(index)||index===state.activeIndex)return;
      activateBook(index,{updateHistory:true});
    });
  });
  bookPickerEl.hidden=false;
}

const UNIT_OCCURRENCE_SENSE='sense:lexical_senses!source_content_occurrences_lexical_sense_id_fkey(lexical_entry_id,translation_ko,status)';
function unitOccurrenceQuery(bookId,unitId,fields){
  return 'source_content_occurrences?select='+fields+'&book_id=eq.'+encodeURIComponent(bookId)+'&unit_id=eq.'+encodeURIComponent(unitId)+'&occurrence_type=eq.lexical_entry&status=in.(review,published)';
}
function unitContextualTranslations(occurrences){
  const candidates=new Map();
  for(const occurrence of occurrences){
    const id=occurrence.lexical_entry_id;
    const sense=occurrence.sense;
    const ko=txt(sense?.translation_ko);
    if(!id||sense?.lexical_entry_id!==id||!['review','published'].includes(sense?.status)||!ko)continue;
    if(!candidates.has(id))candidates.set(id,new Set());
    candidates.get(id).add(ko);
  }
  // Progress and quizzes have one target per entry per unit. Do not choose
  // arbitrarily if different occurrences teach different meanings in that unit.
  return new Map([...candidates].filter(([,values])=>values.size===1).map(([id,values])=>[id,[...values][0]]));
}
async function loadExplicitUnitVocabulary(bookId,unitId){
  const targets=await content('unit_vocab_targets?select=lexical_entry_id,source_kind,source_collection_id,priority&unit_id=eq.'+encodeURIComponent(unitId)+'&active=eq.true&order=priority.desc');
  const ids=unique(targets.map(row=>row.lexical_entry_id));if(!ids.length)return[];
  const entryQuery='lexical_entries?select=id,canonical_text,translation_ko,emoji&id=in.'+encodeURIComponent('('+ids.join(',')+')')+'&status=in.(review,published)';
  const senseQuery=unitOccurrenceQuery(bookId,unitId,'lexical_entry_id,'+UNIT_OCCURRENCE_SENSE)+'&lexical_sense_id=not.is.null';
  const [rows,occurrences]=await Promise.all([
    content(entryQuery),
    content(senseQuery).catch(error=>{console.warn('[Vocab Study] unit senses unavailable',error);return[]})
  ]);
  const contextual=unitContextualTranslations(occurrences);
  const by={};rows.forEach(r=>by[r.id]=r);
  return targets.map(target=>{
    const e=by[target.lexical_entry_id];if(!e)return null;
    const word=txt(e.canonical_text),contextualKo=contextual.get(e.id),ko=contextualKo||txt(e.translation_ko);
    return word&&ko?{
      id:e.id,
      occurrenceId:'unit-vocab-'+e.id,
      word,ko,contextualKo:!!contextualKo,
      emoji:e.emoji||null,
      source:'unit_vocab_target',
      sourceKind:txt(target.source_kind),
      sourceCollectionId:target.source_collection_id||null,
      priority:Number(target.priority)||0
    }:null;
  }).filter(Boolean);
}
async function loadSourceVocabulary(bookId,unitId){
  const fields='id,lexical_entry_id,source_text';
  const occ=await content(unitOccurrenceQuery(bookId,unitId,fields+','+UNIT_OCCURRENCE_SENSE)).catch(error=>{
    console.warn('[Vocab Study] source senses unavailable',error);
    return content(unitOccurrenceQuery(bookId,unitId,fields));
  });
  const contextual=unitContextualTranslations(occ);
  const ids=unique(occ.map(o=>o.lexical_entry_id));if(!ids.length)return[];
  const rows=await content('lexical_entries?select=id,canonical_text,translation_ko,emoji&id=in.'+encodeURIComponent('('+ids.join(',')+')')+'&status=in.(review,published)');
  const by={};rows.forEach(r=>by[r.id]=r);
  return occ.map(o=>{const e=by[o.lexical_entry_id];const contextualKo=contextual.get(o.lexical_entry_id);return e?{id:e.id,occurrenceId:o.id,word:txt(e.canonical_text||o.source_text),ko:contextualKo||txt(e.translation_ko),contextualKo:!!contextualKo,emoji:e.emoji||null,source:'source_content'}:null}).filter(x=>x&&x.word&&x.ko);
}
function legacyUnitNumbers(meta){
  const raw=txt(meta?.legacy?.unit);
  return [...raw.matchAll(/\d+/g)].map(m=>Number(m[0])).filter(Number.isFinite);
}
function isWordTestCollection(row){
  const name=txt(row?.name).toLowerCase();
  const languagePoint=txt(row?.metadata?.legacy?.language_point).toLowerCase();
  const unitNumbers=legacyUnitNumbers(row?.metadata);
  return name.includes('word test')||
    name.includes('wordtest')||
    languagePoint.includes('word test')||
    unitNumbers.length>1;
}
async function loadWordBuilderVocabulary(book,unit){
  const collections=await content('collections?select=id,name,unit_id,metadata&collection_type=eq.word_builder&book_id=eq.'+encodeURIComponent(book.book_id));
  const unitNumber=Number(unit.unit_number);
  const matched=collections.filter(row=>{
    if(isWordTestCollection(row))return false;
    return String(row.unit_id||'')===String(unit.id)||
      (!row.unit_id&&legacyUnitNumbers(row.metadata).includes(unitNumber));
  });
  const collectionIds=unique(matched.map(row=>row.id));if(!collectionIds.length)return[];
  const items=await content('collection_items?select=id,collection_id,content_id,settings&content_type=eq.lexical_entry&collection_id=in.'+encodeURIComponent('('+collectionIds.join(',')+')'));
  const lexIds=unique(items.map(row=>row.content_id));if(!lexIds.length)return[];
  const rows=await content('lexical_entries?select=id,canonical_text,translation_ko,emoji&id=in.'+encodeURIComponent('('+lexIds.join(',')+')')+'&status=in.(review,published)');
  const by={};rows.forEach(r=>by[r.id]=r);
  return items.map(item=>{
    const e=by[item.content_id];if(!e)return null;
    const settings=item.settings&&typeof item.settings==='object'?item.settings:{};
    const word=txt(e.canonical_text||settings.display_english);
    const ko=txt(e.translation_ko||settings.display_korean);
    return word&&ko?{
      id:e.id,
      occurrenceId:'wb-'+item.id,
      word,ko,
      displayWord:txt(settings.display_english),
      displayKo:txt(settings.display_korean),
      emoji:e.emoji||null,
      source:'word_builder'
    }:null;
  }).filter(Boolean);
}
function mergeVocabularyTargets(...groups){
  const map=new Map();
  groups.flat().forEach(item=>{
    if(!item?.id||!item?.word||!item?.ko)return;
    const key=txt(item.id);
    const existing=map.get(key);
    if(!existing||item.source==='source_content')map.set(key,item);
  });
  return [...map.values()];
}
function sourceVocabularyActivities(book,unit,items){
  items=items.map(naturalVocabTarget);
  const out=[],koPool=unique(items.map(x=>x.ko)),enPool=unique(items.map(x=>x.word));
  items.forEach(item=>{
    const koChoices=shuffle(unique([item.ko,...shuffle(koPool.filter(x=>x!==item.ko)).slice(0,3)]));
    if(koChoices.length>=2)out.push({
      id:'vocab-study-en-ko-'+item.occurrenceId,sourceType:'lexical_entry',sourceId:item.id,skill:'vocabulary',
      stimulus:{type:'text',prompt:(item.emoji?item.emoji+'  ':'')+item.word,context:'한국어 뜻을 고르세요.'},
      response:{type:'multiple_choice',choices:koChoices},answer:item.ko,
      metadata:{book_id:book.book_id,unit_id:unit.id,lexical_entry_id:item.id,canonical_lookup:item.word,translation_ko:item.ko,...(item.contextualKo?{contextual_translation:true}:{}),pair_form:'en_ko',pool_source:item.source||'lexical_entry'}
    });
    const enChoices=shuffle(unique([item.word,...shuffle(enPool.filter(x=>x!==item.word)).slice(0,3)]));
    if(enChoices.length>=2)out.push({
      id:'vocab-study-ko-en-'+item.occurrenceId,sourceType:'lexical_entry',sourceId:item.id,skill:'vocabulary',
      stimulus:{type:'text',prompt:item.ko,context:'알맞은 영어 표현을 고르세요.'},
      response:{type:'multiple_choice',choices:enChoices},answer:item.word,
      metadata:{book_id:book.book_id,unit_id:unit.id,lexical_entry_id:item.id,canonical_lookup:item.word,translation_ko:item.ko,...(item.contextualKo?{contextual_translation:true}:{}),pair_form:'ko_en',pool_source:item.source||'lexical_entry'}
    });
  });
  return out;
}
async function loadVocabularyItems(book,unit){
  const explicitRows=await loadExplicitUnitVocabulary(book.book_id,unit.id).catch(e=>{console.warn('[Vocab Study] explicit unit vocabulary unavailable',e);return[]});
  if(explicitRows.length)return sourceVocabularyActivities(book,unit,explicitRows);

  // Fallback for units that have not yet been backfilled into the explicit unit-vocab layer.
  const authoredPromise=window.WillenaStudyQuestionBank
    ?window.WillenaStudyQuestionBank.loadUnit(null,{bookId:book.book_id,unitId:unit.id,bookTitle:book.book_title,unitNumber:Number(unit.unit_number)}).catch(e=>{console.warn('[Vocab Study] authored bank unavailable',e);return[]})
    :Promise.resolve([]);
  const sourcePromise=loadSourceVocabulary(book.book_id,unit.id).catch(e=>{console.warn('[Vocab Study] source vocabulary unavailable',e);return[]});
  const wordBuilderPromise=loadWordBuilderVocabulary(book,unit).catch(e=>{console.warn('[Vocab Study] Word Builder vocabulary unavailable',e);return[]});
  const [authoredRows,sourceRows,wordBuilderRows]=await Promise.all([authoredPromise,sourcePromise,wordBuilderPromise]);
  const lexicalTargets=mergeVocabularyTargets(arr(sourceRows),arr(wordBuilderRows));
  if(lexicalTargets.length)return sourceVocabularyActivities(book,unit,lexicalTargets);
  return arr(authoredRows).filter(a=>a&&a.skill==='vocabulary');
}

function activityKey(item){
  const m=item?.metadata||{};
  return txt(m.lexical_entry_id||item?.sourceId||m.canonical_lookup||m.canonical_text||item?.id);
}
function activityWord(item){
  const m=item?.metadata||{};
  const canonical=txt(m.canonical_lookup||m.canonical_text);
  if(canonical)return canonical;
  const prompt=txt(item?.stimulus?.prompt).replace(/^\S+\s{2}/,'');
  return /[A-Za-z]/.test(prompt)?prompt:txt(item?.answer||prompt);
}
function buildSession(items,size=Infinity){
  const groups=new Map();
  shuffle(items).forEach(item=>{
    const key=activityKey(item);if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(item);
  });
  const keys=shuffle([...groups.keys()]),out=[];
  keys.forEach(key=>{if(out.length<size){const group=groups.get(key);if(group?.length)out.push(group.shift())}});
  if(out.length<size){
    const leftovers=shuffle([...groups.values()].flat());
    for(const item of leftovers){if(out.length>=size)break;out.push(item)}
  }
  return out;
}
function activityToQuestion(item){
  const choices=arr(item?.response?.choices).map(txt).filter(Boolean);
  const correct=txt(item?.answer);
  let correctIndex=choices.findIndex(x=>x===correct);
  if(correctIndex<0){choices.push(correct);correctIndex=choices.length-1}
  return{
    id:txt(item.id),form:'choice',prompt:txt(item?.stimulus?.prompt),context:{},
    choices,answer:[String(correctIndex+1)],input:{language:'mixed'},
    grading:{constraints:{}},metadata:item.metadata||{}
  };
}
function unitVocabularyWords(items){
  const map=new Map();
  arr(items).forEach(item=>{
    const m=item?.metadata||{};
    const prompt=txt(item?.stimulus?.prompt).replace(/^\S+\s{2}/,'');
    const answer=txt(item?.answer);
    let word=txt(m.canonical_lookup||m.canonical_text);
    let ko=txt(m.translation_ko);
    if(!word){
      if(/[A-Za-z]/.test(answer))word=answer;
      else if(/[A-Za-z]/.test(prompt))word=prompt;
    }
    if(!ko){
      if(answer&&!/[A-Za-z]/.test(answer))ko=answer;
      else if(prompt&&!/[A-Za-z]/.test(prompt))ko=prompt;
    }
    if(!word||!ko||!/[A-Za-z]/.test(word))return;
    const key=txt(m.lexical_entry_id||item?.sourceId)||(word.toLowerCase()+'|'+ko);
    if(!map.has(key))map.set(key,naturalVocabTarget({id:key,word,ko,contextualKo:m.contextual_translation===true}));
  });
  return [...map.values()];
}
function renderWordModal(words,{meta='',title='단어 목록',opener=null}={}){
  if(!words?.length||!wordModalEl)return;
  wordModalReturnFocus=opener||document.activeElement||null;
  if(wordModalTitleEl)wordModalTitleEl.textContent=title;
  if(wordModalMetaEl)wordModalMetaEl.textContent=meta;
  wordModalListEl.innerHTML=words.map((w,index)=>
    '<div class="vocab-word-row">'+
      '<div class="vocab-word-row-copy"><strong>'+escapeHtml(w.word)+'</strong><span>'+escapeHtml(w.ko)+'</span></div>'+
      '<button class="vocab-word-audio" type="button" data-modal-word="'+index+'" aria-label="'+escapeHtml(w.word)+' 듣기">'+
        '<img src="/shared/svgs/headphones.svg?v=20260927-icons1" alt="" aria-hidden="true">'+
      '</button>'+
    '</div>'
  ).join('');
  wordModalListEl.querySelectorAll('[data-modal-word]').forEach(btn=>btn.addEventListener('click',()=>{
    const word=words[Number(btn.dataset.modalWord)];
    if(word)playPreviewWord(word.word);
  }));
  wordModalEl.hidden=false;
  wordModalEl.setAttribute('aria-hidden','false');
  document.body.classList.add('vocab-modal-open');
  wordModalCloseBtn?.focus();
}
function openWordList(){
  const words=unitVocabularyWords(state.items);if(!words.length)return;
  renderWordModal(words,{
    title:'단어 목록',
    meta:'Unit '+state.unit.unit_number+' · '+words.length+' words',
    opener:wordListOpenBtn
  });
}
function openTeacherWordList(row,opener){
  const words=teacherAssignmentWords(row);if(!words.length)return;
  const title=txt(row?.assignment?.title||'Word Test');
  renderWordModal(words,{
    title:'단어 목록',
    meta:title+' · '+words.length+' words',
    opener
  });
}
function closeWordList(){
  if(!wordModalEl)return;
  wordModalEl.hidden=true;
  wordModalEl.setAttribute('aria-hidden','true');
  document.body.classList.remove('vocab-modal-open');
  const target=wordModalReturnFocus;
  wordModalReturnFocus=null;
  if(target?.isConnected)target.focus();
}
function renderHome(){
  if(!state.book||!state.unit)return;
  renderBookPicker();
  renderUnits();
  unitTitleEl.textContent='Unit '+state.unit.unit_number+(state.unit.title?' · '+state.unit.title:'');
  const words=unitVocabularyWords(state.items);
  itemCountEl.textContent=words.length+' 단어 보기';
  if(wordListOpenBtn)wordListOpenBtn.disabled=!state.items.length;
  startBtn.disabled=!state.items.length;
  if(spellingPreviewBtn)spellingPreviewBtn.disabled=!state.items.length;
  if(pronunciationStartBtn)pronunciationStartBtn.disabled=!speakingWords(state.items).length;
  setStatus(state.items.length?'준비됐어요.':'이 단원에는 사용할 수 있는 단어 문제가 없어요.');
  renderSkillProgress();
  renderMotivation();
  loadSkillProgress();
  loadMotivation(state.book.book_id);
}
function updateProgress(){
  const total=Math.max(1,state.queue.length),current=Math.min(state.index+1,total);
  progressEl.textContent=current+' / '+total;
  progressFill.style.width=(state.index/total*100)+'%';
}
function resetQuestionChrome(){
  state.checked=false;state.nextReadyAt=0;
  if(speakingSkipBtn)speakingSkipBtn.hidden=true;
  actionBtn.disabled=true;actionBtn.textContent='Check Answer';actionBtn.classList.remove('is-next');
  answerNote.hidden=true;answerNote.innerHTML='';
  instructionEl.hidden=false;
  bottomEl.hidden=false;questionStage.hidden=false;
}
function renderQuestion(){
  if(state.index>=state.queue.length)return finishSession();
  resetQuestionChrome();
  const item=state.queue[state.index],q=activityToQuestion(item);
  instructionEl.textContent=txt(item?.stimulus?.context)||'가장 알맞은 답을 고르세요.';
  root.innerHTML='<div class="question-card" id="vocabQuestionHost"></div>';
  const host=el('vocabQuestionHost');
  state.renderer=new QuestionRenderer(host).render(q,{onChange:(_,has)=>{if(!state.checked)actionBtn.disabled=!has}});
  state.questionStartedAt=Date.now();
  updateProgress();
  sessionMain.scrollTop=0;
}
function scheduleRetry(item){
  const key=activityKey(item),count=state.retryCounts.get(key)||0;
  if(count>=1)return;
  state.retryCounts.set(key,count+1);
  const retry=Object.assign({},item,{__vocabRetry:true});
  const insertAt=Math.min(state.queue.length,state.index+4);
  state.queue.splice(insertAt,0,retry);
}

// Inline recovery is part of the current question, not a second reward session.
function startInlineCoach(word, resume){
  const target=getSpellingTarget(word?.word||'');
  if(!target){resume();return;}
  state.inlineCoach={word:Object.assign({},word,{spellingTarget:target}),resume,lastRejectedAnswer:null,submitting:false};
  renderInlineCoach();
}
function renderInlineCoach(){
  const recovery=state.inlineCoach;if(!recovery)return;
  enableSpellingKeyboard();
  const word=recovery.word;
  instructionEl.hidden=false;
  instructionEl.textContent='철자 코치 · Spelling Coach — 맞게 쓸 때까지 연습해요.';
  answerNote.hidden=true;bottomEl.hidden=false;
  root.innerHTML='<div class="question-card" id="vocabQuestionHost"></div>';
  const host=el('vocabQuestionHost');
  state.renderer=new QuestionRenderer(host).render(spellingCoachQuestion(word,0),{
    onChange:(_,has)=>{
      const response=txt(state.renderer?.getResponse());
      actionBtn.disabled=!has||recovery.submitting||recovery.lastRejectedAnswer===response;
    }
  });
  actionBtn.textContent='Check Answer';actionBtn.disabled=true;actionBtn.classList.remove('is-next');
  const input=host.querySelector('[data-spelling-input]');
  wireSpellingField(input,{focus:true});
  sessionMain.scrollTop=0;
}
function checkInlineCoach(){
  const recovery=state.inlineCoach,renderer=state.renderer;
  if(!recovery||!renderer||recovery.submitting)return;
  const answer=txt(renderer.getResponse()),word=recovery.word,target=word.spellingTarget;
  if(!answer)return;
  if(recovery.lastRejectedAnswer===answer){actionBtn.disabled=true;return;}
  recovery.submitting=true;
  actionBtn.disabled=true;
  const correct=matchesSpellingTarget(answer,target);
  renderer.showFeedback({correct,correctAnswer:correct?[target]:[],message:correct?'잘했어요! / Good job!':'다시 해보세요. / Try again.'});
  if(!correct){
    recovery.lastRejectedAnswer=answer;
    recovery.submitting=false;
    actionBtn.disabled=true;
    playStudentSfx('wrong');
    return;
  }
  playStudentSfx('correct');
  renderer.setDisabled(true);actionBtn.disabled=true;
  state.inlineCoach=null;
  setTimeout(()=>{if(state.inlineCoach===null)recovery.resume()},350);
}

function checkCurrent(){
  if(state.checked){
    if(Date.now()<state.nextReadyAt)return;
    state.index++;
    renderQuestion();
    return;
  }
  const item=state.queue[state.index],renderer=state.renderer;if(!item||!renderer)return;
  const response=renderer.getResponse();
  const selected=Array.isArray(response)?String(response[0]||''):String(response||'');
  if(!selected)return;
  const q=renderer.question,correctIndex=String(q.answer?.[0]||'');
  const correct=selected===correctIndex,correctText=q.choices[Number(correctIndex)-1]||txt(item.answer);
  const key=activityKey(item);
  state.outcomes.set(key,correct);
  if(!correct){state.reviewKeys.add(key);scheduleRetry(item)}
  const retryCount=item?.__vocabRetry?Math.max(1,Number(state.retryCounts.get(key)||1)):0;
  const selectedText=q.choices[Number(selected)-1]||selected;
  recordVocabAttempt({
    skill:'vocabulary',
    responseType:'multiple_choice',
    lexicalEntryId:item?.metadata?.lexical_entry_id||item?.sourceId,
    activityId:item?.id,
    prompt:item?.stimulus?.prompt,
    studentAnswer:selectedText,
    correctAnswer:correctText,
    correct,
    metadata:{
      pair_form:item?.metadata?.pair_form||null,
      retry:!!item?.__vocabRetry,
      vocab_mode:'quiz',
      recorded_from:'vocab-study-quiz'
    },
    retryCount,
    attemptNumber:retryCount+1,
    sessionSource:'student'
  });
  playStudentSfx(correct?'correct':'wrong');
  renderer.setDisabled(true);
  renderer.showFeedback({
    correct,
    correctAnswer:[correctText],
    message:correct?'정답입니다!':'정답을 확인해 보세요.'
  });
  state.checked=true;
  state.nextReadyAt=Date.now()+350;
  if(!correct){
    answerNote.hidden=false;
    answerNote.innerHTML='<strong>'+escapeHtml(activityWord(item))+'</strong> = '+escapeHtml(correctText);
  }
  actionBtn.disabled=false;
  actionBtn.classList.add('is-next');
  actionBtn.textContent=state.index>=state.queue.length-1?'Finish':'Next';
  updateProgress();
  if(!correct){
    const currentIndex=state.index;
    const source=state.activeTeacherAssignment?state.activeTeacherItems:state.items;
    const lexical=source.find(x=>activityKey(x)===key);
    const word={id:item?.metadata?.lexical_entry_id||item?.sourceId,word:activityWord(lexical||item),ko:item?.metadata?.translation_ko||''};
    if(word.ko&&word.word)setTimeout(()=>{
      if(state.index!==currentIndex||sessionEl.hidden||!state.checked)return;
      startInlineCoach(word,()=>{state.index++;renderQuestion()});
    },300);
  }
}
function speakingWords(items){
  return unitVocabularyWords(items).map(word=>{
    const speakingTarget=getSpellingTarget(word.word);
    return speakingTarget&&isSpeakableTarget(speakingTarget)?Object.assign({},word,{speakingTarget}):null;
  }).filter(Boolean);
}
async function openSpeakingSession({teacherWords=null,historyMode='push'}={}){
  let words;
  if(teacherWords&&teacherWords.length){
    words=shuffle(teacherWords.map(w=>{
      const speakingTarget=getSpellingTarget(w.word);
      return speakingTarget&&isSpeakableTarget(speakingTarget)?Object.assign({},w,{speakingTarget}):null;
    }).filter(Boolean));
  }else{
    await ensureProgressSnapshot();
    words=state.goldPracticeMode?shuffle(speakingWords(state.items)):shuffle(nextSkillTargets(state.progressSnapshot,'speaking',speakingWords(state.items),item=>item?.id,'speaking'));
  }
  if(!words.length){disableSpellingKeyboard();return}
  state.spellingPractice=null;
  state.spellingTest=null;
  state.inlineCoach=null;
  state.speakingSession={words,index:0,results:[],checked:false,initialTotal:words.length};
  startRewardSession('speaking');
  titleEl.textContent=state.activeTeacherAssignment?teacherTitle('speaking'):(state.book.book_title+' · Unit '+state.unit.unit_number+' · Speaking');
  sessionEl.hidden=false;
  document.body.classList.add('vocab-session-open');
  writeActivityNavigation('speaking',historyMode);
  renderSpeakingQuestion();
  if(!state.adminMode)speakingGradesGuide.showOnSessionStart(state.rewardSession?.rewardSessionId||String(Date.now()));
}
function speakingQuestion(word,index){
  return{
    id:'vocab-speaking-'+index,
    form:'speaking',
    prompt:word.ko,
    context:{},
    answer:[word.speakingTarget||word.word],
    input:{language:'en'},
    grading:{constraints:{}}
  };
}
function renderSpeakingQuestion(){
  state.aiSpeechUi?.dispose?.();state.aiSpeechUi=null;
  state.bestSpeakingProgress?.dispose?.();state.bestSpeakingProgress=null;
  const session=state.speakingSession;
  if(!session||session.index>=session.words.length)return finishSpeakingSession();
  if(speakingSkipBtn)speakingSkipBtn.hidden=false;
  const word=session.words[session.index],current=session.index+1,total=session.words.length;
  session.aiAcceptedTranscript=null;
  session.checked=false;
  progressEl.textContent=current+' / '+total;
  progressFill.style.width=((current-1)/Math.max(1,total)*100)+'%';
  instructionEl.hidden=false;
  instructionEl.textContent='우리말을 보고 영어로 말해 보세요.';
  answerNote.hidden=true;
  bottomEl.hidden=false;
  actionBtn.disabled=true;
  actionBtn.textContent='Check Answer';
  actionBtn.classList.remove('is-next');
  root.innerHTML='<div class="question-card speaking-card" id="vocabQuestionHost"></div>';
  const host=el('vocabQuestionHost'),questionIndex=session.index;
  const isShowing=()=>state.speakingSession===session&&session.index===questionIndex&&state.renderer?.host===host&&!sessionEl.hidden;
  state.renderer=new QuestionRenderer(host).render(speakingQuestion(word,session.index),{
    onChange:(response,has)=>{
      // Android can deliver callbacks after stopping the previous recognizer.
      if(session.checked||!isShowing())return;
      actionBtn.disabled=!has&&!txt(state.bestSpeakingProgress?.best?.transcript);
      // Renderer.emit() runs whenever a browser speech result is displayed.
      // Colour from the actual response, rather than relying on a secondary
      // recognition callback that some browsers do not deliver.
      const preview=host.querySelector('[data-speaking-transcript]');
      if(preview){
        if(!has){delete preview.dataset.accepted;return;}
        const candidates=state.renderer?.getSpeechAlternatives?.()||[];
        const heard=candidates.length?candidates:[response];
        const grade=state.bestSpeakingProgress?.observe(gradeSpeaking(word.speakingTarget||word.word,heard,{mode:'word',exactMatcher:matchSpeakingTarget}),heard)||gradeSpeaking(word.speakingTarget||word.word,heard,{mode:'word',exactMatcher:matchSpeakingTarget});
        preview.dataset.accepted=grade.level==='green'?'true':grade.level;
        preview.style.color=({green:'#168345',lime:'#719D19',yellow:'#A87C07',orange:'#B9631A',red:'#cf304c'})[grade.level];
      }
    }
  });
  state.bestSpeakingProgress=createSpeakingBestProgress(host);
  // Let students hear the target as often as they need without changing
  // scores, speech transcripts, or their unlimited microphone retries.
  const speakingControl=host.querySelector('.speaking-control');
  if(speakingControl){
    const listenButton=document.createElement('button');
    listenButton.type='button';
    listenButton.className='vocab-speaking-listen';
    const listenLabel=document.createElement('span');
    listenLabel.className='vocab-speaking-listen-label';
    listenLabel.textContent='🔊 Listen · 발음 듣기';
    listenButton.append(listenLabel);
    listenButton.setAttribute('aria-label','영어 발음 듣기 · Listen to the English word');
    listenButton.hidden=true;
    const speakingMic=host.querySelector('[data-speaking-mic]');
    const expected=word.speakingTarget||word.word;
    const teacher=state.activeTeacherAssignment;
    const assignment=teacher?.assignment;
    session.speechRetryState ||= new Map();
    const retryKey=word.id||expected;
    if(!session.speechRetryState.has(retryKey))session.speechRetryState.set(retryKey,{attempts:0,failures:0,aiUsed:false});
    const retryState=session.speechRetryState.get(retryKey);
    const questionId=window.crypto?.randomUUID?.();
    const bookId=assignment?.list_meta?.source_book_id||assignment?.book_id||state.book?.book_id;
    const unitId=assignment?.list_meta?.source_unit_id||assignment?.list_meta?.unit_id||assignment?.unit_id||state.unit?.id;
    const adminPreview=state.adminMode;
    let speakingAttempts=retryState.attempts,failedAttempts=retryState.failures,startedAt=0,browserPending=false;
    const diagnostic=(event_type,engine,outcome,extra={})=>{
      if(adminPreview||!questionId||!window.crypto?.randomUUID)return;
      const event={event_id:window.crypto.randomUUID(),question_id:questionId,
        lexical_entry_id:word.id,book_id:bookId,
        unit_id:unitId,
        assignment_id:assignment?.id||null,target:expected,attempt_no:speakingAttempts,
        event_type,engine,outcome,...extra};
      const headers={'Content-Type':'application/json'};
      const token=window.WillenaAPI?.getLocalAccessToken?.();
      if(token&&token.length>40)headers.Authorization='Bearer '+token;
      void fetch('/api/vocab-ai-speech',{method:'POST',credentials:'include',keepalive:true,headers,
        body:JSON.stringify({action:'diagnostic',event})})
        .then(r=>{if(!r.ok)console.warn('[Word Genius] speech diagnostic HTTP',r.status)})
        .catch(()=>{});
    };
    const browserDiagnostic=(outcome,grade=null)=>{
      if(!browserPending)return;
      browserPending=false;
      diagnostic('recognition','browser',outcome,{
        duration_ms:Math.min(180000,Math.max(0,Date.now()-startedAt)),
        grade_points:grade?.points??null,match_reason:grade?.matchedBy||null});
      if(outcome==='no_speech'||grade?.points===0){failedAttempts++;retryState.failures=failedAttempts;}
      else if(grade?.points>0){failedAttempts=0;retryState.failures=0;}
    };
    let listenRequired=false;
    function requireListeningBeforeRetry(){
      if(listenRequired||session.checked||state.renderer?.host!==host)return;
      listenRequired=true;
      diagnostic('listening_required','none','required');
      if(speakingMic){speakingMic.hidden=true;speakingMic.style.display='none';}
      listenLabel.innerHTML='<img src="/shared/svgs/headphones.svg?v=20260927-icons1" alt="" aria-hidden="true"> Listen · 발음 듣기';
      listenButton.hidden=false;
      host.querySelector('[data-speaking-status]')?.replaceChildren(document.createTextNode('헤드폰을 눌러 정답을 들어 보세요.'));
    }
    speakingControl.insertBefore(listenButton,speakingControl.firstChild);
    const voiceNotice=document.createElement('small');
    voiceNotice.className='vocab-speaking-ai-voice-notice';
    voiceNotice.textContent='Voice by AI Willi · AI Willi - 생성 음성';
    voiceNotice.hidden=true;
    speakingControl.insertBefore(voiceNotice,listenButton.nextSibling);
    listenButton.addEventListener('click',async()=>{
      if(listenButton.disabled)return;
      try{state.renderer?.speechRecognition?.stop?.()}catch(_){}
      listenButton.disabled=true;
      listenButton.classList.add('is-loading');
      listenButton.setAttribute('aria-busy','true');
      listenLabel.textContent='🔊 음성 준비 중…';
      try{
        const played=await playSpeakingModelAudio(word.speakingTarget||word.word);
        diagnostic('listening_played','none',played?'played':'unavailable');
        if(listenRequired&&played&&state.renderer?.host===host&&!session.checked){
          listenRequired=false;
          if(speakingMic){speakingMic.hidden=false;speakingMic.style.removeProperty('display');}
          listenButton.hidden=true;
          host.querySelector('[data-speaking-status]')?.replaceChildren(document.createTextNode('이제 마이크를 누르고 다시 말해 보세요.'));
        }
      }catch(error){console.warn('[Vocab Study] speaking audio failed',error)}
      finally{
        listenButton.disabled=false;
        listenButton.classList.remove('is-loading');
        listenButton.removeAttribute('aria-busy');
        if(!listenRequired)listenLabel.textContent='🔊 Listen · 발음 듣기';
      }
    });
    // Prevent the microphone from transcribing our own model playback.
    host.querySelector('[data-speaking-mic]')?.addEventListener('click',()=>{
      speakingAudioRequestId++;
      try{vocabWordAudio?.pause?.()}catch(_){}
      try{window.speechSynthesis?.cancel?.()}catch(_){}
    },{capture:true});
    // Count genuine microphone starts and unsubmitted recognition results.
    // Keep the retry count when a failed word comes around again.
    const renderer=state.renderer;
    host.classList.add('vocab-speech-cues');
    const recognition=renderer.speechRecognition;
    const canRecord=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
    const fallbackMessage='음성 인식 방식이 변경됐어요. 마이크를 다시 눌러 말해 보세요.';
    const isCurrent=()=>state.speakingSession===session&&!session.checked&&session.words[session.index]===word&&state.renderer===renderer&&!sessionEl.hidden;
    const waitingCue=createSpeechWaitingCue(()=>isCurrent()&&!document.hidden&&host.querySelector('[data-speaking-status]')?.dataset.speechPhase==='starting');
    renderer.onSpeechStartRequest=waitingCue.start;
    renderer.onSpeechReady=({duration_ms,source})=>{
      waitingCue.stop();
      if(!isCurrent())return;
      playSpeechReadyCue();
      diagnostic('mic_ready','browser',source,{duration_ms:Math.min(180000,duration_ms),attempt_no:speakingAttempts+(browserPending?0:1)});
    };
    if(recognition?.addEventListener){
      recognition.addEventListener('start',()=>{
        if(!isCurrent())return;
        speakingAttempts++;retryState.attempts=speakingAttempts;startedAt=Date.now();browserPending=true;
      });
      recognition.addEventListener('error',e=>{
        waitingCue.stop();
        const code=String(e?.error||'unknown');
        if(browserPending)browserDiagnostic(code==='no-speech'?'no_speech':'error_'+code);
        else if(isCurrent())diagnostic('startup_error','browser','error_'+code);
        if(isCurrent()&&canRecord()&&['service-not-allowed','network','not-allowed','audio-capture'].includes(code)){
          browserSpeechUnavailable=true;
          try{sessionStorage.setItem('wg-browser-speech-unavailable','1')}catch{}
          const status=host.querySelector('[data-speaking-status]');
          if(status){status.textContent=fallbackMessage;status.dataset.speechPhase='idle';}
        }
      });
      recognition.addEventListener('end',()=>{
        waitingCue.stop();
        if(browserPending)browserDiagnostic('no_speech');
        if(!isCurrent())return;
        const response=renderer.getResponse();
        if(String(response||'').trim()){
          const alternatives=renderer.getSpeechAlternatives?.()||[response];
          const grade=gradeSpeaking(expected,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget});
          if(grade.points===0&&failedAttempts<2&&!state.bestSpeakingProgress?.best?.correct)requireListeningBeforeRetry();
        }
        if(speakingAttempts>=2){
          listenButton.hidden=false;
          voiceNotice.hidden=false;
        }
      });
    }
    const unitKeywords=unique(session.words.map(w=>w.speakingTarget||w.word)).filter(w=>w!==expected).slice(0,15);
    state.aiSpeechUi=attachSilentAISpeaking({
      host,target:expected,keywords:unitKeywords,isCurrent,
      shouldFallback:()=>browserSpeechUnavailable&&!browserPending,
      shouldAssist:()=>failedAttempts>=2&&!retryState.aiUsed&&!browserPending&&!state.bestSpeakingProgress?.best?.correct,
      onStart:({fallback}={})=>{waitingCue.start();if(!fallback)retryState.aiUsed=true;speakingAttempts++;retryState.attempts=speakingAttempts;},
      onReady:({duration_ms,source})=>{
        waitingCue.stop();
        if(!isCurrent())return;
        playSpeechReadyCue();
        diagnostic('mic_ready','openai',source,{duration_ms:Math.min(180000,duration_ms)});
      },
      callApi:callVocabSpeechAI,
      onDiagnostic:({outcome,transcript,duration_ms})=>{
        waitingCue.stop();
        const grade=transcript?gradeSpeaking(expected,[transcript],{mode:'word',exactMatcher:matchSpeakingTarget}):null;
        diagnostic('ai_check','openai',outcome,{attempt_no:speakingAttempts,duration_ms,
          grade_points:grade?.points??null,match_reason:grade?.matchedBy||null});
      },
      onResult:(transcript,{fallback}={})=>{
        if(!isCurrent())return;
        const matched=matchSpeakingTarget(expected,[transcript]);
        session.aiAcceptedTranscript=transcript;
        renderer.state.speakingTranscript=transcript;
        renderer.state.speakingAlternatives=[transcript];
        const preview=host.querySelector('[data-speaking-transcript]');
        if(preview){preview.hidden=false;preview.textContent='“'+transcript+'”';}
        renderer.emit();
        // Only independently matched exact/true homophone answers auto-submit.
        if(!fallback&&matched.correct&&['exact','spacing','homophone','in_sentence','in_sentence_homophone','numeric_equivalent'].includes(matched.matchedBy))checkSpeaking();
      }
    });
    // Dispose both audio paths on navigation, skip, or the next question.
    const speechUi=state.aiSpeechUi;
    state.aiSpeechUi={...speechUi,dispose(){waitingCue.stop();speechUi.dispose();}};
    // Show acceptance before the student presses Check Answer.
    // Use exactly the same matcher as scoring, including full-word matches
    // inside sentences, so the preview never contradicts the result.
    const transcriptEl=host.querySelector('[data-speaking-transcript]');
    const updateSpeakingPreview=alternatives=>{
      if(session.checked||!isShowing())return;
      const grade=state.bestSpeakingProgress?.observe(gradeSpeaking(expected,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget}),alternatives)||gradeSpeaking(expected,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget});
      if(transcriptEl){
        transcriptEl.style.color=({green:'#168345',lime:'#719D19',yellow:'#A87C07',orange:'#B9631A',red:'#cf304c'})[grade.level];
        transcriptEl.style.borderColor=({green:'#77c99a',lime:'#B5DB70',yellow:'#F1D079',orange:'#F3B477',red:'#efa4ae'})[grade.level];
        transcriptEl.setAttribute('data-accepted',grade.level==='green'?'true':grade.level);
      }
    };
    renderer.onSpeechResult=alternatives=>{
      waitingCue.stop();
      if(!isShowing()||session.checked)return;
      updateSpeakingPreview(alternatives);
      if(txt(renderer.getResponse())||txt(state.bestSpeakingProgress?.best?.transcript))actionBtn.disabled=false;
      browserDiagnostic('result',gradeSpeaking(expected,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget}));
    };
    host.querySelector('[data-speaking-mic]')?.addEventListener('click',()=>{
      // The next recording may be worse; keep the best grade and progress visible.
      state.bestSpeakingProgress?.render();
    });
  }
  // Prepare a small window in the background while students try the normal mic.
  // Silent preload does not show the target or play anything.
  scheduleSpeakingAudioPrefetch(session);
  state.questionStartedAt=Date.now();
  sessionMain.scrollTop=0;
}
function checkSpeaking(){
  const session=state.speakingSession,renderer=state.renderer;
  if(!session||!renderer||sessionEl.hidden)return;
  if(session.checked){
    session.index++;
    renderSpeakingQuestion();
    return;
  }
  const word=session.words[session.index];
  if(!word)return;
  const best=state.bestSpeakingProgress?.best;
  const response=txt(renderer.getResponse())||txt(best?.transcript);
  if(!response){
    const notice=renderer.host?.querySelector('[data-speaking-status]');
    if(notice)notice.textContent='아직 들은 답이 없어요. 마이크를 눌러 다시 말해 보세요.';
    return;
  }
  const target=word.speakingTarget||word.word;
  const alternatives=unique([...(renderer.getSpeechAlternatives?.()||[]),response,...(best?.alternatives||[])]);
  const match=state.bestSpeakingProgress?.observe(gradeSpeaking(target,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget}),alternatives)||gradeSpeaking(target,alternatives,{mode:'word',exactMatcher:matchSpeakingTarget});
  const aiFallback=!!session.aiAcceptedTranscript&&session.aiAcceptedTranscript===response;
  const correct=match.points>=1;
  const savedAlternatives=state.bestSpeakingProgress?.best?.alternatives?.length?state.bestSpeakingProgress.best.alternatives:alternatives;
  const savedResponse=correct?(match.transcript||response):response;
  const retryCount=Math.max(0,Number(word.__vocabRetryCount)||0);
  session.results.push({
    lexicalEntryId:word.id||null,
    word:target,
    ko:word.ko,
    response:savedResponse,
    alternatives:savedAlternatives,
    correct,
    gradePoints:match.points,
    gradeLevel:match.level,
    matchedBy:match.matchedBy
  });
  if(repeatUntilCorrect(correct))appendRetry(session.words,word);
  // Once the local grade is known, acknowledge the tap before any optional UI or save work.
  session.checked=true;
  actionBtn.disabled=false;
  actionBtn.classList.add('is-next');
  actionBtn.textContent=session.index>=session.words.length-1?'Finish':'Next';
  try{recordVocabAttempt({
    skill:'speaking',
    responseType:'speech',
    lexicalEntryId:word.id,
    activityId:'vocab-speaking-'+word.id,
    prompt:word.ko,
    studentAnswer:savedResponse,
    correctAnswer:target,
    correct,
    metadata:{
      stt_alternatives:savedAlternatives,
      stt_match:match.matchedBy||null,
      speaking_grade_points:match.points,
      speaking_grade_level:match.level,
      stt_source:aiFallback?'openai_ai_fallback':'browser',
      vocab_mode:'speaking',
      recorded_from:'vocab-study-speaking'
    },
    retryCount,
    attemptNumber:retryCount+1,
    sessionSource:'student'
  });}catch(error){console.error('[Vocab Study] speaking attempt recording failed; allowing question navigation',error);}
  playStudentSfx(correct?'correct':'wrong');
  try{
    renderer.setDisabled(true);
    renderer.showFeedback({
      correct,
      correctAnswer:[target],
      message:match.points===4?'정답입니다! +4':match.points===3?'좋아요! 거의 맞았어요. +3':match.points===2?'잘했어요! 조금 더 연습해요. +2':match.points===1?'좋아요! 조금 알아들었어요. +1':'다시 확인해 보세요.'
    });
  }catch(error){console.warn('[Vocab Study] speaking feedback rendering failed',error);}
  // Once speaking is accepted, display the textbook's target phrase rather than
  // the speech recognizer's spelling (e.g. "so a button" → "sew a button").
  // The raw transcript is already stored above for tracking/debugging.
  if(correct){
    const transcriptEl=renderer.host?.querySelector('[data-speaking-transcript]');
    if(transcriptEl){
      transcriptEl.hidden=false;
      transcriptEl.textContent='“'+target+'”';
    }
  }
}
function skipSpeaking(){
  const session=state.speakingSession;
  if(!session)return;
  const word=session.words[session.index];
  if(!word)return;
  try{state.renderer?.speechRecognition?.stop?.()}catch(_){}
  session.results.push({
    lexicalEntryId:word.id||null,
    word:word.speakingTarget||word.word,
    ko:word.ko,
    response:'',
    alternatives:[],
    correct:false,
    skipped:true,
    matchedBy:'skip'
  });
  const skippedId=String(word.id||'');
  const skippedWord=String(word.speakingTarget||word.word||'').toLowerCase();
  session.words=session.words.filter((candidate,index)=>
    index<=session.index||
    !(
      (skippedId&&String(candidate?.id||'')===skippedId)||
      (!skippedId&&String(candidate?.speakingTarget||candidate?.word||'').toLowerCase()===skippedWord)
    )
  );
  session.index++;
  renderSpeakingQuestion();
}
async function finishSpeakingSession(){
  playStudentSfx('complete');
  if(speakingSkipBtn)speakingSkipBtn.hidden=true;
  const session=state.speakingSession;
  const summary=summarizeSpeakingSession(session);
  // Completion and pronunciation energy are separate. Only this session's
  // accepted grades and retries contribute to the student-facing energy bar.
  const reward=state.rewardSession;
  void completeRewardSession().catch(error=>console.warn('[Vocab Study] background completion failed',error));
  progressEl.textContent='완료';
  progressFill.style.width='100%';
  instructionEl.hidden=true;
  answerNote.hidden=true;
  bottomEl.hidden=true;
  const hardest=summary.hardestWord;
  root.innerHTML=
    '<section class="vocab-finish vocab-speaking-finish">'+
      '<span class="eyebrow">SPEAKING COMPLETE</span>'+
      '<h2>Great speaking!</h2>'+
      '<div class="vocab-pronunciation-panel" aria-label="Pronunciation practice score">'+
        '<div class="vocab-pronunciation-heading"><span>PRONUNCIATION ENERGY</span>'+
          '<strong>'+summary.score+'%</strong></div>'+
        '<div class="vocab-pronunciation-energy" role="progressbar" aria-label="Pronunciation energy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+summary.score+'">'+
          '<div class="vocab-pronunciation-energy-fill" style="width:'+summary.score+'%"></div>'+
        '</div>'+
        (hardest?
          '<div class="vocab-pronunciation-hardest">'+
            '<div class="vocab-pronunciation-hardest-copy"><span>LET\'S PRACTICE AGAIN</span>'+
              '<strong>'+escapeHtml(hardest)+'</strong></div>'+
            '<button type="button" id="vocabHardestWordListen" class="vocab-pronunciation-listen" aria-label="Listen to '+escapeHtml(hardest)+'">'+
              '<span aria-hidden="true">▶</span> Listen</button>'+
          '</div>':
          '<div class="vocab-pronunciation-perfect">Wonderful! No tricky words this time.</div>')+
      '</div>'+
      rewardSummaryHtml(reward)+
      goldenAwardHtml()+
      '<div class="vocab-finish-actions"><button id="vocabSpeakingDone" class="vocab-done-btn" type="button">Finish</button></div>'+
    '</section>';
  const listen=el('vocabHardestWordListen');
  listen?.addEventListener('click',async()=>{
    if(listen.disabled)return;
    listen.disabled=true;listen.setAttribute('aria-busy','true');
    try{await playSpeakingModelAudio(hardest)}
    catch(error){console.warn('[Vocab Study] hardest word playback failed',error)}
    finally{if(listen.isConnected){listen.disabled=false;listen.removeAttribute('aria-busy')}}
  });
  el('vocabSpeakingDone')?.addEventListener('click',closeSession);
  sessionMain.scrollTop=0;
}

function spellingWords(items){
  return unitVocabularyWords(items).map(word=>{
    const spellingTarget=getSpellingTarget(word.word);
    return spellingTarget?Object.assign({},word,{spellingTarget}):null;
  }).filter(Boolean);
}
function spellingPreviewWords(items){
  return spellingWords(items);
}
let vocabWordAudio=null;
const vocabWordAudioCache=new Map();

function cleanBrowserTtsText(text){
  return txt(text)
    .replace(/_+/g,' ')
    .replace(/[~～]+/g,' ')
    .replace(/[\\/|]+/g,' ')
    .replace(/[()[\]{}<>]+/g,' ')
    .replace(/[•·…]+/g,' ')
    .replace(/[-–—]{2,}/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function browserTtsWord(text){
  if(!('speechSynthesis' in window))return false;
  try{
    const spoken=cleanBrowserTtsText(text);
    if(!spoken)return false;
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(spoken);
    utterance.lang='en-US';
    speechSynthesis.speak(utterance);
    return true;
  }catch(_){
    return false;
  }
}

async function playPreviewWord(word,{rate=1}={}){
  const text=txt(word);
  if(!text)return false;

  try{
    speechSynthesis?.cancel?.();
  }catch(_){}

  try{
    if(vocabWordAudio){
      try{vocabWordAudio.pause()}catch(_){}
      vocabWordAudio=null;
    }

    let objectUrl=vocabWordAudioCache.get(text.toLowerCase())||'';
    if(!objectUrl){
      const endpoint='https://get-audio-urls.willena.workers.dev/word-audio?word='+encodeURIComponent(text);
      const response=await fetch(endpoint,{cache:'force-cache'});
      if(!response.ok)throw new Error('R2 audio '+response.status);
      const blob=await response.blob();
      if(!blob.size)throw new Error('Empty R2 audio');
      objectUrl=URL.createObjectURL(blob);
      vocabWordAudioCache.set(text.toLowerCase(),objectUrl);
    }

    const audio=new Audio(objectUrl);
    audio.playbackRate=Math.max(.65,Math.min(1.25,rate));
    vocabWordAudio=audio;
    await audio.play();
    audio.addEventListener('ended',()=>{if(vocabWordAudio===audio)vocabWordAudio=null},{once:true});
    return true;
  }catch(error){
    console.debug('[Vocab Study] R2 word audio unavailable; using browser TTS',text,error);
    return browserTtsWord(text);
  }
}

// OpenAI Shimmer listening, played at the source's normal speed.
const speakingModelAudioCache=createSpeakingAudioCache(text=>callVocabSpeechAI({action:'listen',text}));
let speakingAudioRequestId=0;
async function callVocabSpeechAI(body){
  const endpoint='/api/vocab-ai-speech';
  // All calls stay on the student Pages origin. Browser STT needs no AI request.
  const postOnce=()=>{
    const headers={'Content-Type':'application/json'};
    const accessToken=window.WillenaAPI?.getLocalAccessToken?.();
    if(accessToken&&accessToken.length>40)headers.Authorization='Bearer '+accessToken;
    return fetch(endpoint,{
      method:'POST',headers,credentials:'include',cache:'no-store',
      body:JSON.stringify(body),signal:AbortSignal.timeout(35000)
    });
  };
  async function diagnoseNetwork(error){
    let route='probe_not_reached';
    try{
      // The existing unauthenticated health check has no audio or user data.
      const check=await fetch(endpoint,{method:'GET',credentials:'same-origin',cache:'no-store',
        signal:AbortSignal.timeout(6500)});
      const info=await check.json().catch(()=>null);
      route=check.status+'_'+(info?.service==='vocab-ai-speech'?'ai_route':'unexpected_route');
      if(info?.service==='vocab-ai-speech'&&!info?.configured)route+='_unconfigured';
    }catch(probeError){route='probe_failed_'+String(probeError?.name||'network')}
    const detail=(error?.name||'TypeError')+': '+(error?.message||'Failed to fetch');
    const online=navigator.onLine===false?'offline':'online_unknown';
    const issue=new Error('AI POST connection failed ('+online+', '+route+') · '+detail);
    console.warn('[Word Genius] AI endpoint transport failure',{route,online,error:String(error?.message||error)});
    return issue;
  }
  async function postWithRetry(){
    try{return await postOnce()}
    catch(firstError){
      // A short mobile-network interruption should not consume an AI chance.
      await new Promise(resolve=>setTimeout(resolve,650));
      try{return await postOnce()}
      catch(secondError){throw await diagnoseNetwork(secondError)}
    }
  }
  let response=await postWithRetry();
  if(response.status===401){
    try{
      const refresh=await (window.WillenaAPI?.fetch
        ?window.WillenaAPI.fetch('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{credentials:'include',cache:'no-store'})
        :fetch('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{credentials:'include',cache:'no-store'}));
      const data=await refresh.json().catch(()=>null);
      if(refresh.ok&&data?.success){
        if(data?.access_token)window.WillenaAPI?.setLocalTokens?.(data.access_token,data.refresh_token||'');
        response=await postWithRetry();
      }
    }catch(error){console.warn('[Word Genius] AI session refresh unavailable',error?.message||error);throw error}
  }
  const result=await response.json().catch(()=>null);
  if(!response.ok||result?.success!==true){
    const code=result?.error_code?' ['+String(result.error_code).slice(0,60)+']':'';
    throw new Error((result?.error||'AI speech server unavailable')+' (HTTP '+response.status+')'+code);
  }
  return result;
}
function femaleBrowserVoice(text){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;
  const voices=speechSynthesis.getVoices();
  const female=/\b(samantha|zira|ava|jenny|aria|susan|victoria|allison|joanna|kendra|female|shimmer|nova)\b/i;
  const voice=voices.find(v=>/^en[-_]US$/i.test(v.lang)&&female.test(v.name));
  if(!voice)return false;
  try{
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(cleanBrowserTtsText(text));
    utterance.lang='en-US';utterance.voice=voice;utterance.rate=1;
    speechSynthesis.speak(utterance);return true;
  }catch(_){return false}
}
function scheduleSpeakingAudioPrefetch(session){
  const index=session.index;
  setTimeout(()=>{
    if(state.speakingSession!==session||sessionEl.hidden||session.index!==index)return;
    const windowOfWords=session.words.slice(index,index+3)
      .map(word=>word.speakingTarget||word.word).filter(Boolean);
    speakingModelAudioCache.prefetch(windowOfWords);
  },250);
}
async function playSpeakingModelAudio(word){
  const text=txt(word);
  if(!text)return false;
  const requestId=++speakingAudioRequestId;
  try{vocabWordAudio?.pause?.();window.speechSynthesis?.cancel?.()}catch(_){}
  try{
    // A background prefetch and a click share exactly the same in-flight request.
    const cached=await speakingModelAudioCache.get(text);
    if(requestId!==speakingAudioRequestId)return false;
    const audio=new Audio(cached.url);
    audio.playbackRate=1;
    vocabWordAudio=audio;
    await audio.play();
    audio.addEventListener('ended',()=>{if(vocabWordAudio===audio)vocabWordAudio=null},{once:true});
    return true;
  }catch(error){
    if(requestId!==speakingAudioRequestId)return false;
    console.warn('[Vocab Study] Shimmer listening unavailable; fallback',error?.message||error);
    if(femaleBrowserVoice(text))return true;
    return playPreviewWord(text,{rate:1});
  }
}
window.WillenaPlayWordAudio=playPreviewWord;
function createSpellingPractice(words){
  const unique=uniqueCoachWords(words);
  return{words:unique,index:0,currentAttemptCount:0,attempts:[],results:[],initialTotal:unique.length};
}
function classifySpellingResult(attempt){
  if(attempt.attemptCount>1)return'retry';
  if(attempt.supportLevel>0)return'supported';
  return'clean';
}
function recordSpellingAttempt(practice,word,renderer,correct){
  practice.currentAttemptCount+=1;
  const attempt={
    lexicalEntryId:word.id||null,
    word:word.spellingTarget||word.word,
    ko:word.ko,
    correct:!!correct,
    supportLevel:Number(renderer?.getSupportLevel?.()||0),
    attemptCount:practice.currentAttemptCount
  };
  practice.attempts.push(attempt);
  if(correct){
    const result=Object.assign({},attempt,{result:classifySpellingResult(attempt)});
    practice.results.push(result);
    practice.currentAttemptCount=0;
    return result;
  }
  return attempt;
}
function spellingSummary(practice){
  const counts={clean:0,supported:0,retry:0};
  arr(practice?.results).forEach(result=>{if(Object.prototype.hasOwnProperty.call(counts,result.result))counts[result.result]++});
  return counts;
}
function openSpellingMenu({historyMode='push'}={}){
  const words=spellingWords(state.items);if(!words.length)return;
  state.spellingPractice=null;
  state.renderer=null;
  titleEl.textContent=state.book.book_title+' · Unit '+state.unit.unit_number+' · Spelling';
  progressEl.textContent='';
  progressFill.style.width='0%';
  instructionEl.hidden=true;
  answerNote.hidden=true;
  bottomEl.hidden=true;
  questionStage.hidden=false;

  const total=Math.max(1,words.filter(w=>isUuid(w.id)).length);
  const coachPassed=Number(state.progressSnapshot?.spelling?.coach_passed_count)||0;
  const testPassed=Number(state.progressSnapshot?.spelling?.test_passed_count)||0;
  const coachPct=Math.max(0,Math.min(100,Math.round(coachPassed*100/total)));
  const testPct=Math.max(0,Math.min(100,Math.round(testPassed*100/total)));

  root.innerHTML=
    '<section class="spelling-mode-panel">'+
      '<div class="spelling-mode-grid">'+
        '<button id="vocabSpellingTrainer" class="spelling-mode-card" type="button">'+
          '<span class="vocab-skill-ring spelling-mode-ring" style="--skill-color:var(--pink);--progress:'+coachPct+'"><span>'+coachPct+'%</span></span>'+
          '<strong>철자 코치</strong>'+
        '</button>'+
        '<button id="vocabSpellingTest" class="spelling-mode-card" type="button">'+
          '<span class="vocab-skill-ring spelling-mode-ring" style="--skill-color:var(--pink);--progress:'+testPct+'"><span>'+testPct+'%</span></span>'+
          '<strong>철자 테스트</strong>'+
        '</button>'+
      '</div>'+
    '</section>';
  el('vocabSpellingTrainer')?.addEventListener('click',()=>openSpellingPreview({historyMode:'replace'}));
  el('vocabSpellingTest')?.addEventListener('click',()=>openSpellingTest({historyMode:'replace'}));
  sessionEl.hidden=false;
  document.body.classList.add('vocab-session-open');
  writeActivityNavigation('spelling_menu',historyMode);
  sessionMain.scrollTop=0;
}
function spellingTestWords(items){
  return shuffle(spellingWords(items));
}
async function openSpellingTest({teacherWords=null,historyMode=null}={}){
  enableSpellingKeyboard();
  let words;
  if(teacherWords&&teacherWords.length){
    words=shuffle(teacherWords.map(w=>{
      const spellingTarget=getSpellingTarget(w.word);
      return spellingTarget?Object.assign({},w,{spellingTarget}):null;
    }).filter(Boolean));
  }else{
    await ensureProgressSnapshot();
    words=state.goldPracticeMode?spellingTestWords(state.items):shuffle(nextSkillTargets(state.progressSnapshot,'spelling',spellingTestWords(state.items),item=>item?.id,'spelling_test'));
  }
  if(!words.length)return;
  state.speakingSession=null;
  state.spellingPractice=null;
  state.spellingTest={words,index:0,results:[],checked:false,initialTotal:words.length};
  startRewardSession('spelling_test');
  titleEl.textContent=state.activeTeacherAssignment?teacherTitle('spelling_test'):(state.book.book_title+' · Unit '+state.unit.unit_number+' · Spelling Test');
  instructionEl.hidden=false;
  instructionEl.textContent='우리말을 보고 영어 철자를 입력하세요.';
  answerNote.hidden=true;
  questionStage.hidden=false;
  bottomEl.hidden=false;
  sessionEl.hidden=false;
  document.body.classList.add('vocab-session-open');
  const navMode=historyMode||(navController?.current?.().screen==='activity'?'replace':'push');
  writeActivityNavigation('spelling_test',navMode);
  renderSpellingTestQuestion();
}
function spellingTestQuestion(word,index){
  return{
    id:'vocab-spelling-test-'+index,
    form:'write',
    prompt:word.ko,
    context:{},
    answer:[word.spellingTarget||word.word],
    input:{language:'en'},
    grading:{constraints:{}}
  };
}
function renderSpellingTestQuestion(){
  const test=state.spellingTest;
  if(!test||test.index>=test.words.length)return finishSpellingTest();
  const word=test.words[test.index],current=test.index+1,total=test.words.length;
  test.checked=false;
  progressEl.textContent=current+' / '+total;
  progressFill.style.width=((current-1)/Math.max(1,total)*100)+'%';
  instructionEl.hidden=false;
  instructionEl.textContent='우리말을 보고 영어 철자를 입력하세요.';
  answerNote.hidden=true;
  bottomEl.hidden=false;
  actionBtn.disabled=true;
  actionBtn.textContent='Check Answer';
  actionBtn.classList.remove('is-next');
  root.innerHTML='<div class="question-card spelling-test-card" id="vocabQuestionHost"></div>';
  const host=el('vocabQuestionHost');
  state.renderer=new QuestionRenderer(host).render(spellingTestQuestion(word,test.index),{
    onChange:(_,has)=>{if(!test.checked)actionBtn.disabled=!has}
  });
  state.questionStartedAt=Date.now();
  const spellingInput=host.querySelector('[data-write]');
  wireSpellingField(spellingInput,{focus:true});
  const skip=document.createElement('button');skip.type='button';skip.className='vocab-review-btn';
  skip.textContent='건너뛰기 / Skip';skip.style.marginTop='12px';
  skip.addEventListener('click',()=>checkSpellingTest(true));host.appendChild(skip);
  sessionMain.scrollTop=0;
}
function checkSpellingTest(skipped=false){
  const test=state.spellingTest,renderer=state.renderer;
  if(!test||!renderer)return;
  if(test.checked){
    test.index++;
    renderSpellingTestQuestion();
    return;
  }
  const word=test.words[test.index];
  const response=txt(renderer.getResponse());
  if(!response&&!skipped)return;
  const target=word.spellingTarget||word.word;
  const correct=!skipped&&matchesSpellingTarget(response,target);
  const retryCount=Math.max(0,Number(word.__vocabRetryCount)||0);
  test.results.push({lexicalEntryId:word.id||null,word:target,ko:word.ko,response,correct});
  recordVocabAttempt({
    skill:'spelling',
    responseType:'write',
    lexicalEntryId:word.id,
    activityId:'vocab-spelling-test-'+word.id,
    prompt:word.ko,
    studentAnswer:response,
    correctAnswer:target,
    correct,
    metadata:{
      cold_test:true,
      vocab_mode:'spelling_test',
      recorded_from:'vocab-study-spelling-test'
    },
    retryCount,
    attemptNumber:retryCount+1,
    sessionSource:'student'
  });
  if(repeatUntilCorrect(correct))appendRetry(test.words,word);
  playStudentSfx(correct?'correct':'wrong');
  renderer.setDisabled(true);
  renderer.showFeedback({
    correct,
    correctAnswer:[target],
    message:correct?'정답입니다!':'정답을 확인해 보세요.'
  });
  test.checked=true;
  actionBtn.disabled=false;
  actionBtn.classList.add('is-next');
  actionBtn.textContent=test.index>=test.words.length-1?'Finish':'Next';
  if(!correct){
    const currentIndex=test.index;
    setTimeout(()=>{
      if(state.spellingTest!==test||test.index!==currentIndex||sessionEl.hidden)return;
      startInlineCoach(word,()=>{test.index++;renderSpellingTestQuestion()});
    },300);
  }
}
function assignedSpellingWrongWords(test){
  // A successful independent retry in this session clears recovery status.
  const latestById=new Map();
  arr(test?.results).forEach(result=>{const id=txt(result?.lexicalEntryId);if(id)latestById.set(id,!!result.correct)});
  const wrongIds=new Set([...latestById].filter(([,correct])=>!correct).map(([id])=>id));
  if(!wrongIds.size)return[];
  const seen=new Set();
  return arr(test?.words).filter(word=>{
    const id=txt(word?.id);
    if(!id||!wrongIds.has(id)||seen.has(id))return false;
    seen.add(id);
    return true;
  }).map(word=>Object.assign({},word,{__vocabRetryCount:0,__vocabRepeat:false}));
}
function startAssignedSpellingCoachReview(words){
  const review=arr(words).filter(Boolean);
  if(!review.length)return;
  state.assignedSpellingRecovery={words:review.map(word=>Object.assign({},word))};
  state.spellingTest=null;
  state.speakingSession=null;
  state.spellingPractice=createSpellingPractice(review.map(word=>{
    const spellingTarget=word.spellingTarget||getSpellingTarget(word.word);
    return spellingTarget?Object.assign({},word,{spellingTarget}):null;
  }).filter(Boolean));
  titleEl.textContent=teacherTitle('spelling_test')+' · Coach Review';
  instructionEl.hidden=true;
  answerNote.hidden=true;
  questionStage.hidden=false;
  bottomEl.hidden=false;
  startSpellingPractice();
}
function retryAssignedSpellingReview(){
  const words=arr(state.assignedSpellingRecovery?.words).map(word=>Object.assign({},word));
  if(!words.length)return;
  state.assignedSpellingRecovery=null;
  state.spellingPractice=null;
  openSpellingTest({teacherWords:words,historyMode:'none'});
}

async function finishSpellingTest(){
  playStudentSfx('complete');
  disableSpellingKeyboard();
  const test=state.spellingTest;
  const passed=uniquePassedCount(test?.results);
  const total=test?.initialTotal||0;
  const retries=wrongAttemptCount(test?.results);
  const assignedWrongWords=state.activeTeacherAssignment?assignedSpellingWrongWords(test):[];
  // Render completion immediately: server saves and teacher/gold refreshes must never trap a child on the last question.
  const reward=state.rewardSession;
  void completeRewardSession().catch(error=>console.warn('[Vocab Study] background completion failed',error));
  progressEl.textContent='완료';
  progressFill.style.width='100%';
  instructionEl.hidden=true;
  answerNote.hidden=true;
  bottomEl.hidden=true;
  root.innerHTML=
    '<section class="vocab-finish">'+
      '<span class="eyebrow">SPELLING TEST COMPLETE</span>'+
      '<h2>'+passed+' / '+total+'</h2>'+
      '<p>모든 단어를 맞힐 때까지 다시 해봤어요.</p>'+
      '<div class="vocab-finish-stats">'+
        '<div><strong>'+total+'</strong><span>PASSED</span></div>'+
        '<div><strong>'+retries+'</strong><span>RETRIES</span></div>'+
      '</div>'+
      rewardSummaryHtml(reward)+
      goldenAwardHtml()+
      (assignedWrongWords.length
        ?'<div class="vocab-review-words"><strong>'+assignedWrongWords.length+'개 단어 복습</strong><br>틀린 단어를 철자 코치로 연습한 뒤 다시 시험해 볼 수 있어요.</div>'
        :'')+
      '<div class="vocab-finish-actions">'+
        (assignedWrongWords.length?'<button id="vocabAssignedSpellCoach" class="vocab-review-btn" type="button">철자 코치로 복습</button>':'')+
        '<button id="vocabSpellingTestDone" class="vocab-done-btn" type="button">Finish</button>'+
      '</div>'+
    '</section>';
  el('vocabAssignedSpellCoach')?.addEventListener('click',()=>startAssignedSpellingCoachReview(assignedWrongWords));
  el('vocabSpellingTestDone')?.addEventListener('click',closeSession);
  sessionMain.scrollTop=0;
}

async function openSpellingPreview({teacherWords=null,historyMode='replace'}={}){
  let words;
  if(Array.isArray(teacherWords)){
    words=shuffle(teacherWords.map(word=>{
      const spellingTarget=getSpellingTarget(word.word);
      return spellingTarget?Object.assign({},word,{spellingTarget}):null;
    }).filter(Boolean));
  }else{
    await ensureProgressSnapshot();
    words=state.goldPracticeMode?spellingPreviewWords(state.items):nextSkillTargets(state.progressSnapshot,'spelling',spellingPreviewWords(state.items),item=>item?.id,'spelling_coach');
  }
  words=uniqueCoachWords(words);
  if(!words.length)return;
  state.spellingPractice=createSpellingPractice(words);
  titleEl.textContent=state.optionalTeacherCoach?teacherTitle('spelling_coach'):(state.book.book_title+' · Unit '+state.unit.unit_number+' · Spelling');
  progressEl.textContent='Practice';
  progressFill.style.width='0%';
  instructionEl.hidden=true;
  answerNote.hidden=true;
  bottomEl.hidden=true;
  questionStage.hidden=false;
  root.innerHTML=
    '<section class="practice-panel vocab-coach-preview">'+
      '<div class="practice-toolbar vocab-coach-toolbar">'+
        '<button id="vocabStartSpelling" class="vocab-coach-start" type="button">시작</button>'+
      '</div>'+
      '<div class="lesson-word-grid vocab-coach-word-grid">'+
        words.map((w,i)=>
          '<div class="lesson-word vocab-coach-word">'+
            '<div class="vocab-coach-word-copy"><strong>'+escapeHtml(w.spellingTarget||w.word)+'</strong><span>'+escapeHtml(w.ko)+'</span></div>'+
            '<button class="speak-mini vocab-coach-audio" type="button" data-preview-word="'+i+'" aria-label="'+escapeHtml(w.spellingTarget||w.word)+' 듣기"><img src="/shared/svgs/headphones.svg?v=20260927-icons1" alt="" aria-hidden="true"></button>'+
          '</div>'
        ).join('')+
      '</div>'+
    '</section>';
  root.querySelectorAll('[data-preview-word]').forEach(btn=>btn.addEventListener('click',()=>{
    const w=words[Number(btn.dataset.previewWord)];if(w)playPreviewWord(w.spellingTarget||w.word);
  }));
  el('vocabStartSpelling')?.addEventListener('click',startSpellingPractice);
  sessionEl.hidden=false;
  document.body.classList.add('vocab-session-open');
  writeActivityNavigation('spelling_coach',historyMode);
  sessionMain.scrollTop=0;
}

function startSpellingPractice(){
  const practice=state.spellingPractice;
  if(!practice?.words?.length)return;
  enableSpellingKeyboard();
  startRewardSession('spelling_coach');
  practice.index=0;
  practice.currentAttemptCount=0;
  practice.attempts=[];
  practice.results=[];
  renderSpellingCoach();
}
function spellingCoachQuestion(word,index){
  return{
    id:'vocab-spelling-coach-'+index,
    form:'spelling_coach',
    prompt:word.ko,
    context:{target_en:word.spellingTarget||word.word,audio_text:word.spellingTarget||word.word},
    answer:[word.spellingTarget||word.word],
    hints:{scramble:true,chunks:true},
    input:{language:'en'},
    grading:{constraints:{}}
  };
}
function renderSpellingCoach(){
  const practice=state.spellingPractice;
  if(!practice||practice.index>=practice.words.length)return finishSpellingPractice();
  const word=practice.words[practice.index];
  // A new prompt may be answered once; retrying requires a changed response.
  practice.lastRejectedAnswer=null;
  practice.submitting=false;
  const current=practice.index+1,total=practice.words.length;
  progressEl.textContent=current+' / '+total;
  progressFill.style.width=((current-1)/Math.max(1,total)*100)+'%';
  instructionEl.hidden=true;
  bottomEl.hidden=false;
  answerNote.hidden=true;
  actionBtn.disabled=true;
  actionBtn.textContent='Check Answer';
  actionBtn.classList.remove('is-next');
  root.innerHTML='<div class="question-card" id="vocabQuestionHost"></div>';
  const host=el('vocabQuestionHost');
  state.renderer=new QuestionRenderer(host).render(spellingCoachQuestion(word,practice.index),{
    onChange:(_,has)=>{
      const response=txt(state.renderer?.getResponse());
      actionBtn.disabled=!has||practice.submitting||practice.lastRejectedAnswer===response;
    }
  });
  state.questionStartedAt=Date.now();
  const spellingInput=host.querySelector('[data-spelling-input]');
  wireSpellingField(spellingInput);
  spellingInput?.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&state.renderer?.hasResponse()){e.preventDefault();state.pointTapOrigin=capturePointOrigin(e.currentTarget);checkSpellingCoach()}
  });
  sessionMain.scrollTop=0;
}
function checkSpellingCoach(){
  const practice=state.spellingPractice,renderer=state.renderer;
  if(!practice||!renderer||practice.submitting)return;
  const word=practice.words[practice.index];
  if(!word)return;
  const response=txt(renderer.getResponse());
  if(!response)return;
  if(practice.lastRejectedAnswer===response){
    actionBtn.disabled=true;
    return;
  }
  practice.submitting=true;
  actionBtn.disabled=true;
  const target=word.spellingTarget||word.word;
  const correct=matchesSpellingTarget(response,target);
  const result=recordSpellingAttempt(practice,word,renderer,correct);
  const supportLevel=Number(result?.supportLevel||0);
  const retryCount=Math.max(0,Number(word.__vocabRetryCount)||0)+Math.max(0,Number(result?.attemptCount||1)-1);
  const flow=coachAttempt({correct,supportLevel});
  recordVocabAttempt({
    skill:'spelling',
    responseType:'write',
    lexicalEntryId:word.id,
    activityId:'vocab-spelling-coach-'+word.id,
    prompt:word.ko,
    studentAnswer:response,
    correctAnswer:target,
    correct,
    metadata:{
      vocab_mode:'spelling_coach',
      assisted:flow.assisted,
      support_level:supportLevel,
      retry:retryCount>0,
      recorded_from:'vocab-study-spelling-coach'
    },
    hintsUsed:supportLevel,
    retryCount,
    attemptNumber:retryCount+1,
    sessionSource:'student'
  });
  if(!correct){
    practice.lastRejectedAnswer=response;
    practice.submitting=false;
    playStudentSfx('wrong');
    renderer.showFeedback({correct:false,correctAnswer:[],message:'다시 해보세요.'});
    // Keep Check disabled until the student edits the wrong answer.
    actionBtn.disabled=true;
    return;
  }
  const repeat=shouldRepeatCoach(flow,word);
  if(repeat)appendRetry(practice.words,word);
  playStudentSfx('correct');
  renderer.setDisabled(true);
  renderer.showFeedback({
    correct:true,
    correctAnswer:[target],
    message:repeat?'도움을 받았어요. 마지막에 한 번 더 해볼게요.':flow.assisted?'정답입니다! 다음 연습에서 다시 도전해 보세요.':'정답입니다!'
  });
  actionBtn.disabled=true;
  const submittedIndex=practice.index;
  setTimeout(()=>{if(state.spellingPractice!==practice||practice.index!==submittedIndex||state.renderer!==renderer||sessionEl.hidden)return;practice.index++;renderSpellingCoach()},350);
}
async function finishSpellingPractice(){
  playStudentSfx('complete');
  disableSpellingKeyboard();
  const practice=state.spellingPractice;
  const assignedCoach=!!state.activeTeacherAssignment&&!state.optionalTeacherCoach&&arr(state.activeTeacherAssignment?.assignment?.required_modes).includes('spelling_coach');
  if(assignedCoach){
    // Persist/refresh in the background so the Coach finish screen cannot hang on the network.
    const teacherAssignment=state.activeTeacherAssignment;
    void (async()=>{
      try{
        await Promise.allSettled([...state.pendingTeacherRecords]);
        await loadTeacherAssignments({showLoader:false});
        await checkTeacherGoldenUnit(teacherAssignment);
      }catch(error){console.warn('[Vocab Study] assigned Coach completion refresh failed',error);}
    })();
  }
  const passedIds=new Set(arr(practice?.results).filter(r=>Number(r.supportLevel||0)===0).map(r=>txt(r.lexicalEntryId||r.word)).filter(Boolean));
  const supported=arr(practice?.results).filter(r=>Number(r.supportLevel||0)>0).length;
  const wrongs=arr(practice?.attempts).filter(r=>!r.correct).length;
  const total=practice?.initialTotal||0;
  const reward=state.rewardSession;
  if(reward){
    reward.completed=true;
    reward.stars=0;
    reward.percent=rewardPercent(reward);
  }
  progressEl.textContent='완료';
  progressFill.style.width='100%';
  bottomEl.hidden=true;
  root.innerHTML=
    '<section class="vocab-finish">'+
      '<span class="eyebrow">SPELLING COACH COMPLETE</span>'+
      '<h2>'+passedIds.size+' / '+total+'</h2>'+
      '<p>'+(passedIds.size>=total?'모든 단어를 도움 없이 한 번씩 완성했어요.':'연습을 완료했어요. 도움이 필요했던 단어는 다음에 다시 도전해요.')+'</p>'+
      '<div class="vocab-finish-stats">'+
        '<div><strong>'+passedIds.size+'</strong><span>PASSED</span></div>'+
        '<div><strong>'+supported+'</strong><span>HELPED</span></div>'+
        '<div><strong>'+wrongs+'</strong><span>RETRIES</span></div>'+
      '</div>'+
      rewardSummaryHtml(reward,{pointsOnly:true})+goldenAwardHtml()+
      '<div class="vocab-finish-actions">'+
        (state.assignedSpellingRecovery?'<button id="vocabAssignedSpellRetry" class="vocab-review-btn" type="button">틀린 단어 다시 시험</button>':'')+
        '<button id="vocabSpellingDone" class="vocab-done-btn" type="button">Finish</button>'+
      '</div>'+
    '</section>';
  el('vocabAssignedSpellRetry')?.addEventListener('click',retryAssignedSpellingReview);
  el('vocabSpellingDone')?.addEventListener('click',closeSession);
}

function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function startSession(items=null,{teacher=false,historyMode='push'}={}){
  let source=items&&items.length?items:null;
  if(!source){
    await ensureProgressSnapshot();
    source=state.goldPracticeMode?state.items:nextSkillTargets(state.progressSnapshot,'vocabulary',state.items,activityKey,'quiz');
  }
  if(!source.length)return;
  state.inlineCoach=null;
  state.queue=buildSession(source);
  startRewardSession('quiz');
  state.index=0;state.outcomes=new Map();state.reviewKeys=new Set();state.retryCounts=new Map();
  titleEl.textContent=teacher?teacherTitle('quiz'):(state.book.book_title+' · Unit '+state.unit.unit_number);
  sessionEl.hidden=false;document.body.classList.add('vocab-session-open');
  writeActivityNavigation('quiz',historyMode);
  renderQuestion();
}
function reviewSession(){
  const wanted=new Set(state.reviewKeys);
  const source=state.activeTeacherAssignment?state.activeTeacherItems:state.items;
  const reviewItems=source.filter(item=>wanted.has(activityKey(item)));
  if(!reviewItems.length)return closeSession();
  startSession(reviewItems,{historyMode:'none'});
}
async function finishSession(){
  playStudentSfx('complete');
  // Render completion immediately: server saves and teacher/gold refreshes must never trap a child on the last question.
  const reward=state.rewardSession;
  void completeRewardSession().catch(error=>console.warn('[Vocab Study] background completion failed',error));
  progressFill.style.width='100%';
  progressEl.textContent='완료';
  bottomEl.hidden=true;
  const studied=[...state.outcomes.keys()];
  const review=[...state.reviewKeys];
  const solid=Math.max(0,studied.length-review.length);
  // Assigned quizzes use their own question set, not the current book unit.
  // Otherwise a lexical UUID appears as the review label when the unit differs.
  const reviewSource=state.activeTeacherAssignment?state.activeTeacherItems:state.items;
  const reviewWords=review.map(key=>{
    const item=reviewSource.find(x=>activityKey(x)===key)||state.queue.find(x=>activityKey(x)===key);
    if(item)return activityWord(item);
    const target=arr(state.activeTeacherAssignment?.targets).find(x=>String(x?.lexical_entry_id)===String(key));
    return txt(target?.english)||'Review word';
  }).filter(Boolean);
  questionStage.hidden=false;
  instructionEl.hidden=true;
  instructionEl.textContent='';
  root.innerHTML=renderStudentSessionFinish({
    title:'잘했어요!',
    description:'이번 단어 학습이 끝났어요.',
    stats:[{value:studied.length,label:'STUDIED'},{value:solid,label:'SOLID'},{value:review.length,label:'REVIEW'}],
    rewardHtml:rewardSummaryHtml(reward),
    goldHtml:goldenAwardHtml(),
    reviewHtml:reviewWords.length?'<div class="vocab-review-words"><strong>한 번 더 볼 단어</strong><br>'+reviewWords.map(escapeHtml).join(' · ')+'</div>':'',
    actionsHtml:(reviewWords.length?'<button id="vocabReviewAgain" class="vocab-review-btn" type="button">Review '+reviewWords.length+'</button>':'')+
      '<button id="vocabDone" class="vocab-done-btn" type="button">Finish</button>'
  });
  answerNote.hidden=true;
  el('vocabReviewAgain')?.addEventListener('click',reviewSession);
  el('vocabDone')?.addEventListener('click',closeSession);
  sessionMain.scrollTop=0;
}
async function closeSession({historyMode='back'}={}){
  state.aiSpeechUi?.dispose?.();state.aiSpeechUi=null;
  disableSpellingKeyboard();
  if(speakingSkipBtn)speakingSkipBtn.hidden=true;
  if(historyMode==='back'&&navController?.current?.().screen==='activity'){
    navController.back(activityParentFromRoute(navController.current()));
    return;
  }
  const wasTeacher=!!state.activeTeacherAssignment&&!state.activeTeacherAssignment?._reviewOnly&&!state.optionalTeacherCoach;
  document.body.classList.remove('vocab-session-open');
  sessionEl.hidden=true;root.innerHTML='';answerNote.hidden=true;bottomEl.hidden=false;instructionEl.hidden=false;
  if(state.renderer?.setDisabled)state.renderer.setDisabled(true);

  if(wasTeacher&&state.pendingTeacherRecords.size){
    try{await Promise.allSettled([...state.pendingTeacherRecords])}catch(_){}
  }
  if(wasTeacher){
    try{await loadTeacherAssignments({showLoader:false})}catch(error){console.warn('[Vocab Study] partial homework refresh failed',error)}
  }

  state.queue=[];state.index=0;state.checked=false;state.renderer=null;state.inlineCoach=null;state.spellingPractice=null;state.spellingTest=null;state.speakingSession=null;state.rewardSession=null;state.pendingGoldenAward=null;state.activeTeacherAssignment=null;state.activeTeacherItems=[];state.assignedSpellingRecovery=null;state.optionalTeacherCoach=false;state.goldPracticeMode=false;state.inlineCoach=null;
  try{window.scrollTo({top:0,behavior:'auto'})}catch(_){}
}
async function boot(){
  let bootLoaderReleased=false,bootStatus='error';
  const deepLinkAssignmentId=focusedHomeworkId;
  const openWordTestRequested=(()=>{
    try{return new URLSearchParams(location.search).get('open')==='wordtest'}catch(_){return false}
  })();
  beginVocabLoading('단어 지니어스를 준비하는 중...');
  try{
    wireShellNavigation();
    if(frontWordTestCardEl)frontWordTestCardEl.hidden=true;
    let authData=null;
    if(window.WillenaVocabStudyAuthReady){
      authData=await window.WillenaVocabStudyAuthReady;
      if(!authData)return;
      markPerf('auth/whoami',Number(authData.auth_elapsed_ms)||0);
    }
    if(!window.WillenaStudyQuestionBank)throw new Error('Study question bank failed to load.');
    const params=await requireAdminMode();
    if(privatePilotId&&state.adminMode)throw Error('Private homework requires the student account');
    if(state.adminMode){
      await loadAdminCatalog(params.bookId);
      if(!params.bookId){
        setStatus('관리자 미리보기 · 교재를 선택하세요.');
        unitTitleEl.textContent='Choose a book above.';startBtn.disabled=true;bootStatus='ready';return;
      }
    }
    if(state.adminMode){
      const resolved=await resolveAdminBookAndUnit(params);
      state.book=resolved.book;state.unit=resolved.unit;state.units=arr(resolved.units);state.items=await loadVocabularyItems(state.book,state.unit);
      renderHome();
      setMainScreen('book');
      await startHistoryNavigation('book');
    }else{
      let resolved;
      if(privatePilotId){
        const row=await loadPrivatePilotWord();privatePilotBootstrap=row;
        const meta=row.assignment.list_meta;
        const assignment={book_id:meta.source_book_id,book_title:row.assignment.title};
        const loaded=await loadAssignedBook(assignment,meta.source_unit_id);
        if(!loaded||String(loaded.unit?.id)!==String(meta.source_unit_id))throw Error('Homework book or unit unavailable');
        loaded.units=[loaded.unit];
        resolved={books:[loaded],assignments:[assignment],activeIndex:0,deferredAssignments:[]};
      }else resolved=await resolveAssignedBooks(authData);
      state.books=resolved.books;state.assignments=resolved.assignments;state.activeIndex=resolved.activeIndex;
      const active=state.books[state.activeIndex];
      state.book=active.book;state.unit=active.unit;state.units=arr(active.units);state.items=active.items;
      renderHome();
      renderFrontMenu();
      setMainScreen('home');
      await startHistoryNavigation('home');
      const mapParams=new URLSearchParams(location.search);
      if(!deepLinkAssignmentId&&mapParams.get('book')&&mapParams.get('unit'))await openBookById(mapParams.get('book'),{unitId:mapParams.get('unit')});

      // The app is usable now. Do not block the whole UI on secondary
      // books or teacher Word Test hydration.
      // Keep the cover over focused homework until the correct assignment is
      // hydrated and visible. Normal Word Genius startup stays unchanged.
      if(!deepLinkAssignmentId)endVocabLoading();
      bootLoaderReleased=true;

      hydrateSecondaryBooks(resolved.deferredAssignments,state.book.book_id);
      const homeworkBoot=(async()=>{
        try{
          await loadTeacherAssignments({showLoader:false});
          if(privatePilotId){const current=state.teacherAssignments.find(row=>row._pilot&&row.assignment?.id===privatePilotId);if(current&&Number(teacherStudentProgress(current).completion_percent)===100)void checkTeacherGoldenUnit(current);}
          renderFrontMenu();
          if((openWordTestRequested||deepLinkAssignmentId)&&state.activeScreen==='home'){
            openWordTestScreen({historyMode:'replace'});
          }
          if(privatePilotId){const mode=window.WillenaAssignmentSteps?.takeStep('word');const row=state.teacherAssignments.find(r=>r._pilot&&r.assignment?.id===privatePilotId);if(mode&&row?.assignment?.required_modes?.includes(mode)&&!teacherModeProgress(row,teacherStudentProgress(row),mode).complete)chooseTeacherPracticeFormat(row,mode);}
        }catch(error){
          console.warn('[Vocab Study] homework startup',error);
          if(deepLinkAssignmentId){
            openWordTestScreen({historyMode:'replace'});
            const notice=document.createElement('p');
            notice.setAttribute('role','alert');
            notice.textContent='숙제를 불러오지 못했어요. 모든 숙제를 확인하거나 다시 시도해 주세요.';
            notice.className='vocab-focused-load-error';
            wordTestScreenEl?.prepend(notice);
          }
        }finally{
          if(deepLinkAssignmentId){
            document.documentElement.classList.remove('vocab-focused-boot');
            endVocabLoading();
          }
        }
      })();
      void homeworkBoot;
    }
    startBtn.addEventListener('click',()=>{if(confirmGoldenPractice())startSession()});
    spellingPreviewBtn?.addEventListener('click',()=>{if(confirmGoldenPractice())openSpellingMenu()});
    pronunciationStartBtn?.addEventListener('click',()=>{if(confirmGoldenPractice())openSpeakingSession()});
    wordListOpenBtn?.addEventListener('click',openWordList);
    wordModalCloseBtn?.addEventListener('click',closeWordList);
    wordModalEl?.addEventListener('click',e=>{if(e.target===wordModalEl)closeWordList()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!wordModalEl?.hidden)closeWordList()});
    closeBtn.addEventListener('click',closeSession);
    el('vocabSessionHome')?.addEventListener('click',navigateBackHome);
    speakingSkipBtn?.addEventListener('click',skipSpeaking);
    actionBtn.addEventListener('pointerdown',event=>{
      if(Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)){
        state.pointTapOrigin={x:event.clientX,y:event.clientY};
      }
    });
    actionBtn.addEventListener('click',event=>{
      if(!state.pointTapOrigin&&Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)&&(event.clientX||event.clientY)){
        state.pointTapOrigin={x:event.clientX,y:event.clientY};
      }
      state.speakingSession?checkSpeaking():state.inlineCoach?checkInlineCoach():state.spellingTest?checkSpellingTest():state.spellingPractice?checkSpellingCoach():checkCurrent();
    });
    window.addEventListener('willena:vocab-snapshot-updated',event=>{
      const detail=event?.detail||{};
      if(String(detail.book_id)!==String(state.book?.book_id)||String(detail.unit_id)!==String(state.unit?.id))return;
      state.progressSnapshot=detail.data||null;
      renderSkillProgress();
    });
    bootStatus='ready';
    reportStartupPerf();
    if('requestIdleCallback' in window)requestIdleCallback(()=>preloadStudentSfx(),{timeout:2000});else setTimeout(()=>preloadStudentSfx(),300);

window.WillenaVocabStudy={version:'0.102',getState:()=>state,start:startSession,openSpellingMenu,openSpellingPreview,openSpellingTest,openSpeakingSession,close:closeSession};
  }catch(error){
    console.error('[Vocab Study] boot',error);
    document.documentElement.classList.remove('vocab-focused-boot');
    const startupError=el('vocabStartupError');
    if(startupError){startupError.hidden=false;startupError.querySelector('[data-startup-message]').textContent=error?.message||'Please refresh and try again.';}
    if(frontWordTestCardEl)frontWordTestCardEl.hidden=true;
    setMainScreen('home');
    setStatus(error?.message||'불러오지 못했습니다. 새로고침해 주세요.');
    if(unitTitleEl)unitTitleEl.textContent='Please try again.';startBtn.disabled=true;if(spellingPreviewBtn)spellingPreviewBtn.disabled=true;
  }finally{
    if(!bootLoaderReleased){document.documentElement.classList.remove('vocab-focused-boot');endVocabLoading();}
    window.WillenaGeniusBoot?.finish(bootStatus);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
