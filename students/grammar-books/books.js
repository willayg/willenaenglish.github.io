import {guideFeedback} from './grammar-guide-feedback.js?v=20261126-guide1';
import {geniusSessionContext,geniusHomeworkFromUrl,geniusSessionHeader} from '../components/genius-session-context.js?v=20261104-a';
import {renderStudentSessionFinish} from '../components/student-session-finish.js?v=1';
import {createMissedOnlyRetry} from '../vocab-study/vocab-pass-flow.js?v=20261103-missed-only1';
import {playStudentSfx,preloadStudentSfx} from '../shared/student-sfx.js?v=20260927-startup2';
import {grammarEngine} from './engine.js?v=1';
import {studentIdentity,signedInProfile,assignedBooks} from '../sentence-genius/content.js?v=20261024-wg-auth1';
const DB='https://gxwfsqxyuufqtitspfqg.supabase.co';
const KEY=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
const $=id=>document.getElementById(id),list=$('grammarBookList'),home=$('grammarBooksHome'),detail=$('grammarBookDetail'),back=$('grammarBookBack'),title=$('grammarBookTitle');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes=[{id:'choose',label:'빈칸 선택',ko:'빈칸에 알맞은 말을 고르시오.',icon:'◉'},{id:'check',label:'Right or Wrong?',ko:'어법에 맞는 문장이나 틀린 문장을 고르시오.',icon:'✓'},{id:'hunt',label:'Spot the Mistake',ko:'밑줄 친 부분 중 어법상 틀린 것을 고르시오.',icon:'⌕'}];
const QUEST5_ID='ddf14a78-3de8-454e-9173-0ba2c1bbcb38';
const COURSE_BOOKS={
 [QUEST5_ID]:{key:'quest5',title:'Bricks Quest 5'},
 '8e949813-fa91-4adc-a709-905efc980d8b':{key:'buzz6',title:'Oxford Buzz 6'},
 '8543cf9b-a5ea-477e-8479-8a32ebcf98cb':{key:'buzz1',title:'Oxford Buzz 1'},
 '552afb86-40ca-4cfe-8980-956982da1799':{key:'eu2',title:'Everybody Up 2 (3rd Edition)'},
 '23e0ff51-d41c-4a28-bf2f-8d51e320b5d6':{key:'buzz3',title:'Oxford Buzz 3'},
 '1a591740-46d2-4375-a22e-fb4b5ec6737d':{key:'buzz4',title:'Oxford Buzz 4'},
 'c437909b-f399-468a-bc31-996147d82fd8':{key:'eu5',title:'Everybody Up 5 (3rd Edition)'},
 '89872c50-a590-4879-aa0c-7273aabcaf8c':{key:'eu6',title:'Everybody Up 6 (3rd Edition)'}
};
const TEN_BOOK_ID='1e3a2112-07be-45e2-a8fc-ce20011e0e57';
const courseKey=book=>COURSE_BOOKS[String(book?.id||'')]?.key||'';
const isTen=book=>book?.title?.trim()==='Grammar Ten 완성 2';
const unitRoundSize=()=>isTen(activeBook)?8:5;
let coursePacks=null;
async function loadCoursePacks(){
 if(coursePacks)return coursePacks;
 const response=await fetch('./coursebook-question-packs.json?v=20261105-buzz1-eu2-v1',{cache:'no-store'});
 if(!response.ok)throw Error('Coursebook grammar questions unavailable ('+response.status+')');
 const data=await response.json();
 if(!Array.isArray(data.books)||data.books.length!==7)throw Error('Coursebook grammar inventory incomplete');
 for(const book of data.books){
  if(!Array.isArray(book.chapters)||book.chapters.length!==8)throw Error('Incomplete book '+book.key);
  for(const chapter of book.chapters){
   for(const mode of ['choose','check','hunt']){
    const qs=chapter.modes?.[mode];
    if(!Array.isArray(qs)||qs.length!==5||qs.some(q=>!Array.isArray(q.options)||q.options.length!==(book.key==='buzz1'||book.key==='eu2'||mode==='hunt'?4:5)||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=q.options.length))
     throw Error('Invalid grammar unit '+book.key+' '+chapter.unit+' '+mode);
   }
  }
 }
 coursePacks=data;
 return data;
}
async function saveCourseProgress(chapter,mode,ids){
 if(!courseKey(activeBook))throw Error('Not a coursebook assignment');
 const result=await homeworkFetch('rpc/record_grammar_coursebook_round_v1',{
  method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({p_book_key:courseKey(activeBook),p_chapter:chapter,p_mode:mode,p_mastered_ids:ids})
 });
 if(result?.success!==true)throw Error('Coursebook results not saved');
 return result;
}
let homeworkAttemptIds=new Set(),activeHomework=null,homeworkModeEvidence=new Map(),homeworkWrite=Promise.resolve();
if(new URLSearchParams(location.search).has('pilot_homework'))window.WillenaHomeworkFlush=()=>homeworkWrite;
let books=[],catalog=null,chapterPack=null,activeBook=null,activeMode=null,position=0,checked=false,correct=0,renderer=null,units=[],activeUnit=1,activeQuestions=[],masteredIds=new Set(),retryingWrong=false,chapterProgress=[],rewardSession=null,navEpoch=0;
const retryQueue=createMissedOnlyRetry({idOf:q=>q.id});
const roundTotal=()=>rewardSession?.total||unitRoundSize();
const questionBank=()=>catalog?.modes||{};
function beginRewardSession(mode){
 const reviewOnly=goldChapter(activeUnit);
 rewardSession={id:window.crypto?.randomUUID?.()||('grammar-'+Date.now()+'-'+Math.random().toString(16).slice(2)),
  chapter:activeUnit,mode,startedAt:new Date().toISOString(),firstCorrect:0,
  bookId:isTen(activeBook)?TEN_BOOK_ID:activeBook?.id,answers:Object.create(null),
  awardedIds:new Set(),reviewOnly,completed:false};
}
async function completeRewardSession(reward=rewardSession){
 if(!reward||reward.completed||reward.reviewOnly)return null;
 const answers=reward.answers;
 if(!Object.keys(answers).length)return null;
 reward.completed=true;
 try{
  const data=await homeworkFetch('rpc/save_grammar_books_reward_v2',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({p_session:reward.id,p_book:reward.bookId,p_chapter:reward.chapter,
     p_mode:reward.mode,p_answers:answers,p_first_correct:reward.firstCorrect})
  });
  if(data?.success!==true||!Number.isInteger(data.points_earned)||!Number.isInteger(data.stars))
   throw Error('Grammar reward save not confirmed');
  window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:data.stars}}));
  try{localStorage.setItem('stars:refresh',String(Date.now()))}catch(_){}
  return {percent:data.percent,stars:data.stars,points:data.points_earned};
 }catch(error){
  reward.completed=false;
  throw error;
 }
}
async function showSavedGrammarReward(reward){
 if(!reward||reward.reviewOnly||reward.completed)return;
 const mount=$('grammarRewardMount');
 const controls=['grammarResultBack','grammarResultHome'].map(id=>$(id)).filter(Boolean);
 if(mount)mount.textContent='보상을 저장하는 중…';
 controls.forEach(button=>button.disabled=true);
 try{
  const result=await completeRewardSession(reward);
  if(rewardSession===reward){
   showGrammarReward(result);
   if(reward.bookId===QUEST5_ID&&activeBook?.id===QUEST5_ID)await refreshGrammarProgress();
  }
 }catch(error){
  console.warn('[Grammar Books] reward save failed',error);
  if(!mount||rewardSession!==reward)return;
  mount.textContent='보상을 저장하지 못했어요. ';
  const retry=document.createElement('button');
  retry.type='button';retry.className='vocab-done-btn';retry.textContent='다시 저장';
  retry.onclick=()=>void showSavedGrammarReward(reward);
  mount.append(retry);
 }finally{controls.forEach(button=>button.disabled=false)}
}
async function recordAssignedGrammarHomework(chapter,mode,sessionId,ids){
 const apiFetch=window.WillenaAPI?.fetch?.bind(window.WillenaAPI);
 const token=window.WillenaAPI?.getLocalAccessToken?.();
 if(!token||!sessionId||!ids?.length)return;
 const response=await fetch('https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/record_grammar_book_homework_questions_v1',{
  method:'POST',cache:'no-store',
  headers:{'Content-Type':'application/json','apikey':'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e','Authorization':'Bearer '+token},
  body:JSON.stringify({p_chapter:chapter,p_mode:mode,p_session_id:sessionId,p_mastered_ids:ids})
 });
 if(!response.ok)throw Error('Assignment recognition HTTP '+response.status);
 const result=await response.json();
 if(result?.eligible_assignments>0)void window.WillenaMissionBasket?.refresh?.();
}
const HOMEWORK_DB='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/';
const HOMEWORK_KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
async function homeworkFetch(path,options={}){
 const token=window.WillenaAPI?.getLocalAccessToken?.();
 if(!token)throw Error('Student sign-in required for homework');
 const response=await fetch(HOMEWORK_DB+path,{...options,cache:'no-store',headers:{apikey:HOMEWORK_KEY,Authorization:'Bearer '+token,...options.headers}});
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw Error(data?.message||'Homework request failed ('+response.status+')');
 return data;
}
async function loadGrammarHomework(){
 const id=geniusHomeworkFromUrl();
 if(!id)return null;
 const pilot=new URLSearchParams(location.search).get('pilot_homework')===id;
 if(pilot){
  const j=await homeworkFetch('rpc/homework_pilot_grammar_v1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_activity:id})});
  const a=j?.assignment;
  if(j?.success!==true||!a||String(a.id)!==id)throw Error('This homework is not available.');
  activeHomework={...a,pilot:true,chapter:Number(a.list_meta.chapter),required_modes:a.list_meta.required_modes};
  homeworkModeEvidence=new Map((j.evidence||[]).map(row=>[row.mode,row]));
  return activeHomework;
 }
 const rows=await homeworkFetch('homework_assignments?select=id,title,list_meta,active,status,created_at,due_at&source_type=eq.grammar_books&id=eq.'+encodeURIComponent(id)+'&active=eq.true&limit=1');
 const a=rows?.[0];
 if(!a||a.status!=='active'||(a.list_meta?.book_key!=='grammar_ten_2'&&!Object.values(COURSE_BOOKS).some(book=>book.key===a.list_meta?.book_key))||!((a.list_meta?.book_key==='grammar_ten_2'?TEN_BOOK_ID:Object.keys(COURSE_BOOKS).find(id=>COURSE_BOOKS[id].key===a.list_meta?.book_key))===a.list_meta?.source_book_id))throw Error('This textbook homework is no longer available.');
 const chapter=Number(a.list_meta.chapter);
 if(!Number.isInteger(chapter)||chapter<1||chapter>(a.list_meta.book_key==='grammar_ten_2'?11:8))throw Error('Invalid textbook homework chapter');
 const modesRequired=(a.list_meta.required_modes||[]).filter(mode=>modes.some(m=>m.id===mode));
 if(!modesRequired.length)throw Error('No assigned Grammar activities');
 const evidence=await homeworkFetch('grammar_book_homework_completions?select=mode,correct_count,mastered_question_ids&assignment_id=eq.'+encodeURIComponent(id));
 activeHomework={...a,chapter,required_modes:modesRequired};
 homeworkModeEvidence=new Map((evidence||[]).map(row=>[row.mode,row]));
 return activeHomework;
}
function currentGrammarContext(mode=activeMode){
 return geniusSessionContext({assignmentId:activeHomework?.id,bookId:activeBook?.id,unitId:activeUnit,mode});
}
function saveHomeworkQuestions(){
 if(!activeHomework||!homeworkAttemptIds.size||!rewardSession?.id||!activeMode)return homeworkWrite;
 const assignment=activeHomework.id,chapter=activeUnit,mode=activeMode,session=rewardSession.id,ids=[...homeworkAttemptIds],pilot=activeHomework.pilot===true;
 homeworkWrite=homeworkWrite.catch(()=>{}).then(async()=>{
  const result=await homeworkFetch(pilot?'rpc/homework_pilot_grammar_v1':'rpc/record_grammar_book_homework_questions_v2',{
   method:'POST',keepalive:pilot,headers:{'Content-Type':'application/json'},
   body:JSON.stringify(pilot?{p_activity:assignment,p_mode:mode,p_session:session,p_ids:ids}:{p_assignment_id:assignment,p_chapter:chapter,p_mode:mode,p_session_id:session,p_mastered_ids:ids})
  });
  if(result?.success!==true)throw Error('Homework is not active or eligible');
  if(activeHomework?.id===assignment){
   if(pilot&&Array.isArray(result.evidence)){homeworkModeEvidence=new Map(result.evidence.map(row=>[row.mode,row]));if(activeMode===mode&&activeUnit===chapter)renderModeCards();return}
   const previous=homeworkModeEvidence.get(mode)?.mastered_question_ids||[];
   const merged=[...new Set([...previous,...ids])];
   homeworkModeEvidence.set(mode,{mastered_question_ids:merged,correct_count:Math.min(activeHomework?.list_meta?.book_key==='grammar_ten_2'?8:5,merged.length)});
   if(activeMode===mode&&activeUnit===chapter)renderModeCards();
  }
  await window.WillenaMissionBasket?.refresh?.();
 });
 return homeworkWrite;
}
function updateHomeworkIdentity(){
 const existing=document.getElementById('grammarHomeworkIdentity');
 existing?.remove();
 const focused=!!activeHomework&&!!activeBook&&Number(activeUnit)===activeHomework.chapter;
 const parent=$('grammarModePanel');
 parent?.classList.toggle('grammar-focused-homework',focused);
 // Hide the actual strip container as well as styling its parent. This avoids
 // inherited Word Genius CSS overriding the homework-only layout.
 const unitSelector=$('grammarUnitStrip')?.closest('.vocab-unit-selector');
 if(unitSelector)unitSelector.hidden=focused;
 if(!focused)return;
 const box=document.createElement('div');
 box.id='grammarHomeworkIdentity';
 box.className='grammar-focused-toolbar';
 const label=document.createElement('span');
 label.className='grammar-focused-label';
 label.textContent='선택한 숙제 · Your Homework';
 const all=document.createElement('button');
 all.type='button';
 all.className='grammar-view-all';
 all.textContent='모든 단원 보기 · View all';
 all.addEventListener('click',()=>{
   activeHomework=null;
   homeworkModeEvidence.clear();
   updateUrl(activeBook?.id,activeUnit);
   renderModeCards();
   updateHomeworkIdentity();
 });
 box.append(label,all);
 parent.prepend(box);
}
function showGrammarReward(reward){
 const mount=$('grammarRewardMount');
 if(!mount)return;
 mount.replaceChildren();
 if(!reward||!(reward.stars||reward.points))return;
 const celebration=document.createElement('student-reward-celebration');
 celebration.setAttribute('percent',String(reward.percent));
 celebration.setAttribute('stars',String(reward.stars));
 celebration.setAttribute('star-max','5');
 if(reward.points>0)celebration.setAttribute('points',String(reward.points));
 else celebration.setAttribute('stars-only','');
 celebration.setAttribute('label','SESSION REWARD');
 mount.append(celebration);
}
function drawFinishScreen(){
 const mastered=masteredIds.size,missed=retryQueue.pendingCount;
 $('grammarFinishMain').innerHTML=renderStudentSessionFinish({
   title:'잘했어요!',
   description:missed?'틀린 문제만 다시 풀어보세요.':'이번 문법 학습이 끝났어요.',
   stats:[{value:roundTotal(),label:'STUDIED'},{value:mastered,label:'SOLID'},{value:missed,label:'REVIEW'}],
   rewardHtml:'<div id="grammarRewardMount" aria-live="polite"></div>',
   actionsHtml:(missed?'<button id="grammarRetry" class="vocab-review-btn" type="button">Review '+missed+'</button>':'')+
    '<button id="grammarResultBack" class="vocab-done-btn" type="button">Finish</button>'+
    '<button id="grammarResultHome" class="vocab-done-btn" type="button">홈</button>'
 });
 $('grammarFinishMain').scrollTop=0;
}

const bestScore=(chapter,mode)=>{
 const row=chapterProgress.find(p=>Number(p.chapter_number)===Number(chapter)&&p.mode===mode&&(courseKey(activeBook)?p.book_key===courseKey(activeBook):(!p.book_key||p.book_key==='grammar_ten_2')));
 if(isTen(activeBook)&&Number(chapter)>=2){
  const ids=Array.isArray(row?.mastered_question_ids)?row.mastered_question_ids:[];
  return ids.filter(id=>id.startsWith('gt2-c'+chapter+'-'+mode+'-') && id.endsWith('-r2')).length;
 }
 return Number(row?.best_correct)||0;
};
const goldChapter=chapter=>modes.every(mode=>bestScore(chapter,mode.id)>=unitRoundSize());
const starsForPercent=p=>p>=100?5:p>=90?4:p>=80?3:p>=70?2:p>=60?1:0;
async function refreshGrammarProgress(){
 try{chapterProgress=courseKey(activeBook)?await homeworkFetch('rpc/get_grammar_coursebook_progress_v1',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}):await window.WillenaMissionBasket?.getGrammarBookProgress?.()||[];renderUnitsProgress();renderModeCards();}
 catch(e){console.warn('[Grammar Books] saved mastery unavailable',e)}
}
function renderUnitsProgress(){
 $('grammarUnitStrip')?.querySelectorAll('[data-unit]').forEach(el=>{
  const number=Number(el.dataset.unit),gold=goldChapter(number);
  el.classList.toggle('is-golden',gold);
  el.querySelector('.vocab-unit-gold')?.remove();
  if(gold)el.insertAdjacentHTML('beforeend','<img class="vocab-unit-gold" src="/shared/svgs/golden-unit.svg?v=20260927-icons1" alt="골드 메달">');
 });
 const count=$('grammarGoldCount');if(count)count.textContent=String(units.filter(u=>goldChapter(u.unit_number)).length);
}
function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function prepareRound(questions,mode){
 return shuffle(questions).map(q=>{
  if(mode==='hunt'&&q.displayStyle!=='sentence-options'){
   const wrong=q.options[q.answerIndex];
   const options=[...q.options];let ordered=null;
   const walk=(parts,left)=>{
    if(ordered)return;
    if(!left.length){if(parts.join(' ').replace(/\s+([,.!?;:])/g,'$1')===q.sentence.replace(/\s+([,.!?;:])/g,'$1'))ordered=parts;return}
    left.forEach((part,i)=>walk([...parts,part],left.filter((_,j)=>j!==i)));
   };
   walk([],options);
   if(!ordered)throw Error('Error Hunt spans do not reconstruct sentence: '+q.id);
   const answerIndex=ordered.indexOf(wrong);
   // Shuffle answer cards independently: the underlined sentence must remain in reading order.
   const huntChoices=shuffle(ordered.map((value,index)=>({value,index})));
   return {...q,options:ordered,answerIndex,underlined:ordered,huntChoices};
  }
  const opts=shuffle(q.options.map((value,i)=>({value,i})));
  return {...q,options:opts.map(o=>o.value),answerIndex:opts.findIndex(o=>o.i===q.answerIndex)};
 });
}
function markedSentence(q){
 const markers=['①','②','③','④'];
 // The four underlined spans already follow the original sentence order.
 // Avoid indexOf collisions when a short expression repeats elsewhere.
 if(q.sentence===q.options.join(' '))return q.options.map((part,i)=>markers[i]+' '+part).join(' ');
 const tokens=q.options.map((part,i)=>({part,marker:markers[i],at:q.sentence.indexOf(part)})).sort((a,b)=>a.at-b.at);
 let out='',cursor=0;
 for(const token of tokens){
  if(token.at<cursor)return q.sentence;
  out+=q.sentence.slice(cursor,token.at)+token.marker+' '+token.part;
  cursor=token.at+token.part.length;
 }
 return out+q.sentence.slice(cursor);
}
function updateUrl(bookId='',unitNumber=null,mode='',{replace=false}={}){
 const p=new URLSearchParams(location.search);
 bookId?p.set('book',bookId):p.delete('book');
 if(bookId&&unitNumber)p.set('unit',String(unitNumber));else p.delete('unit');
 if(bookId&&mode)p.set('mode',mode);else p.delete('mode');
 if(activeHomework&&bookId)p.set('homework',activeHomework.id);else p.delete('homework');
 if(activeHomework?.pilot&&bookId)p.set('pilot_homework',activeHomework.id);else p.delete('pilot_homework');
 const url=location.pathname+(p.size?'?'+p.toString():'');
 if(url===location.pathname+location.search)return;
 history[replace?'replaceState':'pushState']({grammarBook:true,book:bookId||'',unit:unitNumber||null,mode:mode||''},'',url);
}
function bookCard(book){return '<button class="vocab-front-book-card" type="button" data-grammar-book="'+esc(book.id)+'"><span class="vocab-front-card-main"><span class="vocab-front-card-copy"><strong>'+esc(book.title)+'</strong></span></span><span class="vocab-front-arrow" aria-hidden="true">›</span></button>'}
async function loadGrammarBooks(){
 try{
  // Only textbooks assigned to the student's verified class may appear here,
  // including grammar-specific books such as Grammar Ten.
  const identity=await studentIdentity();
  const profile=await signedInProfile(identity.id);
  if(profile.role!=='student'||!profile.approved)throw Error('Approved student account required');
  const assignedRows=await assignedBooks(profile.className||identity.className);
  const assigned=new Set(assignedRows.map(row=>String(row.id)));

  const response=await fetch(DB+'/rest/v1/content_books?select=id,title,book_number,series_id,metadata&status=eq.published&metadata->>subject=eq.grammar&order=title.asc&limit=100',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
  if(!response.ok)throw Error('Book catalog '+response.status);
  const grammarBooks=await response.json();
  const extraIds=Object.keys(COURSE_BOOKS);
  const extraResponse=await fetch(DB+'/rest/v1/content_books?select=id,title&status=eq.published&id=in.('+extraIds.join(',')+')',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
  if(!extraResponse.ok)throw Error('Coursebook catalog '+extraResponse.status);
  const extras=await extraResponse.json();
  const pilotId=new URLSearchParams(location.search).get('pilot_homework');
  if(pilotId){await loadGrammarHomework();if(!activeHomework?.pilot)throw Error('Private homework could not be verified.');}
  const available=new Map();
  for(const book of [...grammarBooks,...extras]){
   if(assigned.has(String(book.id))||activeHomework?.pilot&&String(book.id)===String(activeHomework.list_meta.source_book_id))available.set(String(book.id),book);
  }
  books=[...available.values()];
  list.innerHTML=books.length?books.map(bookCard).join(''):'<div class="vocab-front-empty">등록된 문법 교재가 없습니다.</div>';
  const id=new URLSearchParams(location.search).get('book');
  const found=books.find(book=>String(book.id)===(activeHomework?.pilot?String(activeHomework.list_meta.source_book_id):id));
  if(geniusHomeworkFromUrl()&&!pilotId){
   try{await loadGrammarHomework()}catch(error){console.warn('[Grammar Textbooks] invalid assignment',error);activeHomework=null;$('grammarNotReady').textContent=error.message;$('grammarNotReady').hidden=false}
  }
  if(found){await showBook(found,false,activeHomework?.chapter||null);
    if(activeHomework?.pilot){const mode=window.WillenaAssignmentSteps?.takeStep('grammar');if(mode&&activeHomework.required_modes?.includes(mode)&&Number(homeworkModeEvidence.get(mode)?.correct_count||0)<unitRoundSize())await startMode(mode);}
  }
  else if(id||geniusHomeworkFromUrl())$('grammarNotReady').textContent='This textbook is not assigned to your class.';
 }catch(error){
  // Fail closed: a catalog or assignment lookup failure never exposes Grammar Ten.
  console.warn('[Grammar books] catalog or class assignment unavailable',error);
  books=[];list.innerHTML='<div class="vocab-front-empty">교재 목록을 불러오지 못했어요. 다시 시도해 주세요.</div>';
 }
 finally{window.WillenaHomeworkDeepLinkSplash?.hide()}
}
async function loadChapterPack(){
 if(chapterPack)return chapterPack;
 const response=await fetch('./grammar-ten-2-chapters.json?v=2',{cache:'no-store'});
 if(!response.ok)throw Error('Grammar Ten chapter content unavailable');
 const data=await response.json();
 if(!Array.isArray(data.chapters)||data.chapters.length!==11)throw Error('Invalid Grammar Ten chapters');
 for(const chapter of data.chapters){
  for(const mode of modes){
   const questions=chapter.modes?.[mode.id];
   if(!Array.isArray(questions)||questions.length!==8||questions.some(q=>q.options?.length!==4||!Number.isInteger(q.answerIndex)||q.answerIndex<0||q.answerIndex>=4))throw Error('Invalid chapter '+chapter.chapter+' '+mode.id);
  }
 }
 chapterPack=data;return data;
}
const QUEST5_GUIDES=["현재완료(경험·결과)는 have/has + 과거분사예요: She has used AI before. 계속해 온 행동을 강조할 때는 have/has been + -ing를 써요: She has been studying since May. 시작점은 since May, 기간은 for three months예요.","처음 말하는 셀 수 있는 명사 하나에는 a/an을 써요. 철자가 아니라 소리를 기준으로 골라요: an old coin, a useful tool. 셀 수 있는 복수에는 a few witnesses, 셀 수 없는 명사에는 a little evidence처럼 써요. Evidence는 단수 취급해요: The evidence was useful.","과거의 습관이나 상태는 used to + 동사원형으로 말해요: She used to exercise. did/didn’t 뒤에는 use to예요: Did she use to exercise? 부가의문문은 보통 앞이 긍정이면 뒤가 부정, 앞이 부정이면 뒤가 긍정이에요: He didn’t take it, did he?","행동을 받은 대상이 주어이면 be + 과거분사를 써요: The photo was taken yesterday. 주어와 시제에 따라 be가 바뀌어요: The photos were taken yesterday. 의문문은 be를 앞으로 보내요: Was the window cleaned yesterday? clean은 상태, cleaned는 청소한 행동을 뜻해요.","will과 be going to 뒤에는 동사원형을 써요: It will rain. We are going to visit the museum. 너무 ~해서 할 수 없으면 too + 형용사 + to: too dark to read. 충분히 ~하면 형용사 + enough + to: light enough to carry.","말을 전할 때 say (that)과 tell + 사람 + (that)을 구분해요: She said she liked jazz. She told me she liked jazz. 질문을 전할 때는 평서문 어순이에요: She asked where I lived. 예·아니요 질문은 if나 whether를 쓸 수 있어요.","누가 행동했는지 물으면 Who discovered it?처럼 who가 주어예요. 목적어를 물으면 What did you find?처럼 did 뒤에 동사원형을 써요. 문장 안에 넣는 질문은 어디에 있는지 묻더라도 주어 + 동사 순서예요: I wonder where the ruins are.","현재와 다른 일을 상상할 때 If + 과거형, would/could + 동사원형을 써요: If germs were visible, we could see them. make, let, have로 누군가에게 행동하게 할 때는 목적어 뒤에 동사원형을 써요: The teacher made us wash our hands."];
async function loadQuest5Chapter(unit){
 const response=await fetch(DB+'/rest/v1/grammar_coursebook_live_questions?select=question_id,mode,prompt,sentence,options,answer_index,explanation&book_id=eq.'+QUEST5_ID+'&book_key=eq.quest5&unit_number=eq.'+encodeURIComponent(unit)+'&status=eq.published&order=question_id.asc',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
 if(!response.ok)throw Error('Quest 5 grammar questions unavailable ('+response.status+')');
 const rows=await response.json(),bank={choose:[],check:[],hunt:[]};
 for(const row of rows){
  const mode=row.mode, options=row.options, answerIndex=row.answer_index;
  if(!Object.hasOwn(bank,mode)||!Array.isArray(options)||options.length!==(mode==='hunt'?4:5)||new Set(options).size!==options.length||!Number.isInteger(answerIndex)||typeof options[answerIndex]!=='string'||typeof row.prompt!=='string'||typeof row.explanation!=='string'||typeof row.question_id!=='string')
   throw Error('Invalid Quest 5 grammar item');
  bank[mode].push({id:row.question_id,prompt:row.prompt,sentence:row.sentence,options,answerIndex,explanation:row.explanation,displayStyle:mode==='hunt'?'beginner-underlined':'sentence-options'});
 }
 if(Object.values(bank).some(items=>items.length!==5||new Set(items.map(q=>q.id)).size!==5))throw Error('Incomplete Quest 5 grammar unit '+unit);
 return {unit,modes:bank};
}
async function loadQuestions(){
 if(catalog)return catalog;
 if(courseKey(activeBook)==='quest5'){
  const book=activeBook,unit=activeUnit;
  const chapter=await loadQuest5Chapter(unit);
  if(activeBook===book&&activeUnit===unit)catalog=chapter;
  return chapter;
 }
 if(courseKey(activeBook)){
  const data=await loadCoursePacks();
  const book=data.books.find(b=>b.key===courseKey(activeBook));
  const chapter=book?.chapters.find(c=>Number(c.unit)===Number(activeUnit));
  if(!chapter)throw Error('Coursebook grammar unit not found');
  catalog=chapter;return chapter;
 }
 if(!isTen(activeBook))throw Error('No questions for this book');
 const data=await loadChapterPack();
 const chapter=data.chapters.find(c=>Number(c.chapter)===Number(activeUnit));
 if(!chapter)throw Error('Chapter not found');
 catalog=chapter;return chapter;
}
async function loadBookUnits(book){
 const match=isTen(book);
 const bookId=match?'1e3a2112-07be-45e2-a8fc-ce20011e0e57':book.id;
 try{
  const response=await fetch(DB+'/rest/v1/content_units?select=id,unit_number,title,metadata&book_id=eq.'+encodeURIComponent(bookId)+'&status=eq.published&order=unit_number.asc&limit=100',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}});
  if(!response.ok)throw Error('Unit catalog '+response.status);
  const rows=await response.json();
  if(!match){
   if(!courseKey(book)||courseKey(book)==='quest5')return rows;
   const packs=await loadCoursePacks();
   const chapters=packs.books.find(item=>item.key===courseKey(book))?.chapters||[];
   return rows.map(row=>({...row,title:chapters.find(ch=>ch.unit===Number(row.unit_number))?.title||row.title}));
  }
  const map=new Map();
  for(const row of rows){
   const chapter=Number(row.metadata?.chapter_number);
   if(!Number.isInteger(chapter)||chapter<1||chapter>11)continue;
   if(!map.has(chapter))map.set(chapter,{unit_number:chapter,title:row.metadata?.chapter_title||'문법 학습',subunits:[]});
   map.get(chapter).subunits.push(row);
  }
  if(map.size===11)return [...map.values()].sort((a,b)=>a.unit_number-b.unit_number);
  throw Error('Incomplete chapter grouping');
 }catch(error){
  console.warn('[grammar books] unit catalog fallback',error);
  if(!match)return [];
  const data=await loadChapterPack();
  return data.chapters.map(c=>({unit_number:c.chapter,title:c.title,subunits:c.topics.map((title,i)=>({unit_number:i+1,title}))}));
 }
}
function selectUnit(number,{push=true}={}){
 if(activeHomework&&number!==activeHomework.chapter){activeHomework=null;homeworkModeEvidence.clear()}
 activeUnit=number;catalog=null;
 const unit=units.find(u=>Number(u.unit_number)===number);
 $('grammarUnitStrip').querySelectorAll('[data-unit]').forEach(el=>{const active=Number(el.dataset.unit)===number;el.classList.toggle('is-current',active);active?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current')});
 $('grammarUnitTitle').textContent=unit?'Unit '+number+' · '+unit.title:'Unit '+number;
 const playable=(isTen(activeBook)||!!courseKey(activeBook))&&!!unit;
 $('grammarModeCards').hidden=!playable;$('grammarNotReady').hidden=playable;
 $('grammarGuideOpen').disabled=!unit;
 if(playable)renderModeCards();
 updateHomeworkIdentity();
 renderUnitsProgress();
 if(push&&activeBook)updateUrl(activeBook.id,number);
}
function renderModeCards(){
 const mount=$('grammarModeCards');if(!mount)return;
 mount.innerHTML=modes.filter(mode=>!activeHomework||activeHomework.required_modes.includes(mode.id)).map((mode,i)=>{
 const max=unitRoundSize();
 const count=activeHomework?Math.min(max,Number(homeworkModeEvidence.get(mode.id)?.correct_count)||0):bestScore(activeUnit,mode.id);
 const pct=Math.round(count/max*100),stars=starsForPercent(pct);
 return '<button class="vocab-skill-card '+['vocab-skill-quiz','vocab-skill-spelling','vocab-skill-pronunciation'][i]+'" type="button" data-grammar-mode="'+mode.id+'"><span class="vocab-skill-ring" style="--progress:'+pct+'"><span>'+pct+'%</span></span><span class="vocab-skill-copy"><small class="vocab-skill-step">'+(activeHomework?'HOMEWORK':'STEP '+(i+1))+'</small><strong>'+mode.label+'</strong><span class="vocab-card-stars">'+(activeHomework?count+'/'+max+' correct':'★ '+stars+'/5')+'</span></span></button>'}).join('');
}
async function showBook(book,push=true,requestedUnit=null){
 if(!book)return;
 if(activeHomework&&courseKey(book)&&!activeHomework.pilot){activeHomework=null;homeworkModeEvidence.clear()}
 if(activeHomework?.pilot&&String(book.id)!==String(activeHomework.list_meta.source_book_id)){activeHomework=null;homeworkModeEvidence.clear()}
 const token=++navEpoch;activeBook=book;activeMode=null;catalog=null;
 title.textContent=book.title;home.hidden=true;detail.hidden=false;
 $('grammarModePanel').hidden=false;$('grammarRound').hidden=true;$('grammarResult').hidden=true;
 $('grammarModeCards').hidden=true;
 $('grammarUnitTitle').textContent='단원을 불러오는 중…';
 const loaded=await loadBookUnits(book);
 if(token!==navEpoch||activeBook!==book)return;
 units=loaded;
 const strip=$('grammarUnitStrip');
 strip.innerHTML=units.map(u=>'<button type="button" class="study-v2-unit" data-unit="'+Number(u.unit_number)+'">Unit '+Number(u.unit_number)+'</button>').join('');
 strip.hidden=!units.length;
 if(units.length){
  const wanted=Number(requestedUnit||new URLSearchParams(location.search).get('unit')||units[0].unit_number);
  const chosen=units.some(u=>Number(u.unit_number)===wanted)?wanted:Number(units[0].unit_number);
  selectUnit(chosen,{push:false});
  void refreshGrammarProgress();
  if(push)updateUrl(book.id,chosen);
 }else{
  $('grammarUnitTitle').textContent='등록된 단원이 없습니다.';$('grammarNotReady').hidden=false;
  if(push)updateUrl(book.id);
 }
 window.scrollTo(0,0);
}
function showHome(push=true,confirmed=false){if(!confirmed&&!confirmDiscardRound())return;discardRound();activeHomework=null;homeworkModeEvidence.clear();++navEpoch;activeBook=null;activeMode=null;detail.hidden=true;home.hidden=false;$('grammarRound').hidden=true;$('grammarResult').hidden=true;if(push)updateUrl();window.scrollTo(0,0)}
function toSharedQuestion(q){
  if(q.displayStyle==='beginner-underlined'){
    const markers=['①','②','③','④'];
    const sentence=q.options.map((part,index)=>markers[index]+' '+part).join(' ').replace(/\s+([,.!?;:])/g,'$1');
    return {id:q.id,form:'choice',prompt:q.prompt+'\n'+sentence,choices:q.huntChoices?q.huntChoices.map(item=>markers[item.index]+' '+item.value):q.options.map((part,index)=>markers[index]+' '+part),answer:[String((q.huntChoices?q.huntChoices.findIndex(item=>item.index===q.answerIndex):q.answerIndex)+1)],context:{},metadata:{sourceKey:q.id,practiceType:'grammar_books',chapter:activeUnit}};
  }
 if(q.displayStyle==='sentence-options'){
  return {id:q.id,form:'choice',prompt:q.prompt,choices:q.options,answer:[String(q.answerIndex+1)],context:{},metadata:{sourceKey:q.id,practiceType:'grammar_books',chapter:activeUnit,subunit:q.subunit}};
 }
 if(q.instruction){
  return {id:q.id,form:'choice',prompt:q.instruction+'\n'+q.prompt,choices:q.huntChoices?q.huntChoices.map(item=>item.value):q.options,answer:[String((q.huntChoices?q.huntChoices.findIndex(item=>item.index===q.answerIndex):q.answerIndex)+1)],context:{},metadata:{sourceKey:q.id,practiceType:'grammar_books',chapter:activeUnit,subunit:q.subunit}};
 }
 const hunt=activeMode==='hunt';
 const sentence=hunt?markedSentence(q):'';
 const instruction=hunt?'다음 문장에서 어법상 틀린 부분을 고르시오.':activeMode==='choose'&&q.prompt.startsWith('다음 중')?'':activeMode==='choose'&&((q.prompt.match(/____/g)||[]).length>1)?'빈칸에 들어갈 말이 바르게 짝지어진 것을 고르시오.':activeMode==='choose'?'빈칸에 들어갈 알맞은 말을 고르시오.':q.prompt;
 return {id:q.id,form:'choice',prompt:instruction+(hunt?'\n'+sentence:activeMode==='choose'?(instruction?'\n':'')+q.prompt:''),choices:hunt&&q.huntChoices?q.huntChoices.map(item=>item.value):q.options,answer:[String((hunt&&q.huntChoices?q.huntChoices.findIndex(item=>item.index===q.answerIndex):q.answerIndex)+1)],context:hunt?{underlined_spans:['①','②','③','④']}:{},metadata:{sourceKey:q.id,practiceType:'grammar_books',chapter:activeUnit,subunit:q.subunit}};
}
function renderQuestion(){
 const questions=activeQuestions,q=questions[position];
 if(!q)return finishRound();
 const mode=modes.find(m=>m.id===activeMode);
 $('grammarRoundTitle').textContent=(activeHomework?'숙제 · ':'')+mode.label+' · '+mode.ko;
 $('grammarRoundCounter').textContent=(position+1)+' / '+questions.length;
 $('grammarRoundProgress').style.width=(position/questions.length*100)+'%';
 const old=$('grammarSharedQuestionHost');
 const host=old.cloneNode(false);old.replaceWith(host);
 renderer=new grammarEngine.QuestionRenderer(host).render(toSharedQuestion(q),{onChange:(_,has)=>{if(!checked)$('grammarCheck').disabled=!has}});
 $('grammarNext').hidden=true;$('grammarNext').classList.remove('is-next');$('grammarCheck').hidden=false;$('grammarCheck').disabled=true;$('grammarSkip').hidden=false;
 
 checked=false;
}
async function startMode(mode,{push=true}={}){
 preloadStudentSfx();
 if(!modes.some(x=>x.id===mode)||!activeBook)return;
 const panel=$('grammarModeCards');
 if(panel.getAttribute('aria-busy')==='true')return;
 panel.setAttribute('aria-busy','true');
 const book=activeBook,chapter=activeUnit,token=++navEpoch;
 try{
  await Promise.all([loadQuestions(),refreshGrammarProgress(),activeHomework?.pilot?homeworkWrite.catch(()=>{}):null]);
  if(token!==navEpoch||activeBook!==book||activeUnit!==chapter)return;
  const all=prepareRound(questionBank()[mode]||[],mode);
  const saved=chapterProgress.find(p=>Number(p.chapter_number)===chapter&&p.mode===mode&&(courseKey(book)?p.book_key===courseKey(book):(!p.book_key||p.book_key==='grammar_ten_2')));
  const eligibleIds=new Set(all.map(q=>q.id));
  const inHomework=!!activeHomework&&activeHomework.chapter===chapter&&activeHomework.required_modes.includes(mode);
  if(activeHomework&&!inHomework)throw Error('This mode is not included in the assignment');
  const savedIds=inHomework?(homeworkModeEvidence.get(mode)?.mastered_question_ids||[]):(Array.isArray(saved?.mastered_question_ids)?saved.mastered_question_ids:[]);
  const alreadyMastered=!inHomework&&bestScore(chapter,mode)>=unitRoundSize();
  masteredIds=alreadyMastered?new Set():new Set(savedIds.filter(id=>eligibleIds.has(id)));
  activeQuestions=alreadyMastered?all:all.filter(q=>!masteredIds.has(q.id));
  if(!activeQuestions.length)activeQuestions=all;
  homeworkAttemptIds=new Set(masteredIds);
  activeMode=mode;retryQueue.begin(activeQuestions);retryingWrong=false;position=0;correct=0;checked=false;
  beginRewardSession(mode);
  rewardSession.total=all.length;
  if(courseKey(book))rewardSession.firstCorrect=masteredIds.size;
  // Already-mastered questions are not resubmitted for points.
  if(rewardSession){
   rewardSession.reviewOnly=inHomework||bestScore(chapter,mode)>=unitRoundSize();
   rewardSession.awardedIds=new Set(masteredIds);
  }
  $('grammarModePanel').hidden=true;$('grammarResult').hidden=true;$('grammarRound').hidden=false;
  if(push)updateUrl(book.id,chapter,mode);renderQuestion();window.scrollTo(0,0);
 }catch(err){
  console.error('[Grammar Books] could not resume mode',err);
  if(token!==navEpoch)return;
  $('grammarNotReady').textContent='학습 기록이나 문제를 불러오지 못했어요. 다시 시도해 주세요.';
  $('grammarNotReady').hidden=false;
 }finally{panel.removeAttribute('aria-busy')}
}
async function checkAnswer(){
 if(checked||!renderer)return;
 const q=activeQuestions[position],shared=toSharedQuestion(q),response=renderer.getResponse(),token=navEpoch;
 if(!Array.isArray(response)||!response.length)return;
 const btn=$('grammarCheck');btn.disabled=true;renderer.setDisabled(true);
 let result;
 try{result=await grammarEngine.gradeQuestion(shared,response)}catch(e){console.error('[grammar books] grading failed',e);if(token===navEpoch){renderer.setDisabled(false);btn.disabled=false}return}
 if(token!==navEpoch)return;
 checked=true;
 if(result.correct){
  correct++;masteredIds.add(q.id);
  if(activeHomework)homeworkAttemptIds.add(q.id);
  if(rewardSession&&!rewardSession.awardedIds.has(q.id)){
   rewardSession.awardedIds.add(q.id);
   const choiceIndex=Number(response[0])-1;
   const rawChoice=q.huntChoices?q.huntChoices[choiceIndex]?.value:q.options[choiceIndex];
   if(typeof rawChoice==='string')rewardSession.answers[q.id]=rawChoice;
   if(!retryingWrong)rewardSession.firstCorrect++;
  }
 }
  retryQueue.record(q,result.correct);
 playStudentSfx(result.correct?'correct':'wrong');
 renderer.showFeedback(result);
 const explanation=guideFeedback(q);if(explanation){const feedback=$('grammarSharedQuestionHost')?.querySelector('[data-feedback]');if(feedback){const note=document.createElement('p');note.className='grammar-book-explanation';note.textContent=explanation;feedback.append(note)}}
 btn.hidden=true;$('grammarSkip').hidden=true;$('grammarNext').hidden=false;$('grammarNext').classList.add('is-next');
 $('grammarNext').textContent=position===activeQuestions.length-1?'Finish':'Next Question →';
 if(result.correct&&activeHomework?.pilot){
  void saveHomeworkQuestions().catch(error=>{
   console.warn('[Grammar Books] homework answer save failed',error);
   if(token!==navEpoch||activeQuestions[position]!==q)return;
   const feedback=$('grammarSharedQuestionHost')?.querySelector('[data-feedback]');
   if(feedback){
    const notice=document.createElement('p');notice.className='grammar-book-explanation';notice.setAttribute('role','status');
    notice.textContent='아직 저장되지 않았어요. 지금 나가지 말고 계속해 주세요. 다음 정답이나 학습을 마칠 때 다시 저장해요.';
    feedback.append(notice);
   }
  });
 }
}
async function finishRound(){
 playStudentSfx('complete');
 $('grammarRound').hidden=true;
 drawFinishScreen();
 $('grammarResult').hidden=false;
 const completed=retryQueue.pendingCount===0;
 const completedReward=rewardSession;
 if(completed){
  try{
   if(isTen(activeBook)&&!currentGrammarContext().isHomework&&typeof window.WillenaMissionBasket?.recordGrammarBookRound!=='function')throw Error('Grammar progress writer unavailable');
   const alreadyGold=goldChapter(activeUnit);
   if(currentGrammarContext().isHomework){
     await saveHomeworkQuestions();
     if(!activeHomework?.pilot)homeworkModeEvidence.set(activeMode,{correct_count:masteredIds.size,mastered_question_ids:[...masteredIds]});
     renderModeCards();
   }else{
     if(courseKey(activeBook)==='quest5')await showSavedGrammarReward(completedReward);
     else if(courseKey(activeBook))await saveCourseProgress(activeUnit,activeMode,[...masteredIds]);
     else await window.WillenaMissionBasket.recordGrammarBookRound(activeUnit,activeMode,masteredIds.size,[...masteredIds]);
     await refreshGrammarProgress();
   }
   if(!activeHomework&&!alreadyGold&&goldChapter(activeUnit)){
    const actions=$('grammarFinishMain').querySelector('.vocab-finish-actions');
    actions?.insertAdjacentHTML('beforebegin',
      '<div class="vocab-golden-award"><img class="vocab-golden-award-icon" src="/shared/svgs/golden-unit.svg?v=20260927-icons1" alt=""><div><strong>Golden Unit earned!</strong><span>Unit '+activeUnit+' is mastered.</span></div></div>');
   }
  }catch(error){
   console.error('[Grammar Books] progress save failed',error);
   showFinishSaveWarning('학습 기록이 저장되지 않았어요.');
  }
  if(completed){
   if(courseKey(activeBook)!=='quest5')await showSavedGrammarReward(completedReward);
   if(!activeHomework?.pilot)void window.WillenaMissionBasket?.recordCompletedActivity?.('grammar-'+(courseKey(activeBook)||'ten2')+'-unit-'+activeUnit+'-'+activeMode,'Grammar Genius Books');
   void window.WillenaAchievements?.refresh?.();
  }
 }
 window.scrollTo(0,0);
}
function showFinishSaveWarning(message){
 const mount=$('grammarFinishMain');
 if(!mount)return;
 let warning=$('grammarFinishSaveWarning');
 if(!warning){
  warning=document.createElement('p');
  warning.id='grammarFinishSaveWarning';
  warning.setAttribute('role','status');
  warning.style.cssText='margin:12px auto;font-size:14px;font-weight:700;color:#a33';
  mount.querySelector('.vocab-finish-actions')?.before(warning);
 }
 warning.textContent=[warning.textContent,message].filter(Boolean).join(' ');
}
function hasUnfinishedRound(){
 return !!activeMode&&(!$('grammarRound').hidden||(!$('grammarResult').hidden&&retryQueue.pendingCount>0));
}
function confirmDiscardRound(){
 return !hasUnfinishedRound()||window.confirm(activeHomework?.pilot?'이 활동을 나갈까요? 저장된 정답은 유지돼요.\n\nLeave this activity? Saved answers will be kept.':'이 활동을 나가면 현재 진행 상황이 사라집니다.\n\nLeave this activity? Your unfinished progress will be lost.');
}
function discardRound(){
 homeworkAttemptIds=new Set();masteredIds=new Set();activeQuestions=[];rewardSession=null;retryingWrong=false;
}
function goToModes(push=true){
 if(!confirmDiscardRound())return;
 discardRound();
 ++navEpoch;
 $('grammarRound').hidden=true;$('grammarResult').hidden=true;
 $('grammarModePanel').hidden=false;activeMode=null;
 if(activeBook){detail.hidden=false;home.hidden=true;}
 if(push&&activeBook)updateUrl(activeBook.id,activeUnit);
 renderModeCards();window.scrollTo(0,0);
}
$('grammarUnitStrip')?.addEventListener('click',event=>{const el=event.target.closest('[data-unit]');if(el)selectUnit(Number(el.dataset.unit))});
let guideEpoch=0;
$('grammarGuideOpen')?.addEventListener('click',async()=>{
 const unit=units.find(u=>Number(u.unit_number)===activeUnit);
 const book=activeBook,chapter=activeUnit,key=isTen(book)?'ten':courseKey(book),epoch=++guideEpoch;
 const heading=$('grammarGuideHeading'),body=$('grammarGuideContent'),dialog=$('grammarGuideDialog');
 heading.textContent=(book?.title||'문법 지니어스')+' · Unit '+chapter;
 body.textContent='문법 설명을 불러오는 중…';
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 try{
  const {renderGrammarGuide}=await import('./grammar-guide-renderer.js?v=20261126-guide1');
  if(epoch!==guideEpoch||!dialog.open||book!==activeBook||chapter!==activeUnit)return;
  if(key==='quest5'&&QUEST5_GUIDES[chapter-1]){body.textContent=QUEST5_GUIDES[chapter-1];return}
  if(renderGrammarGuide(body,key,chapter))return;
  if(isTen(book)){
   const pack=await loadChapterPack();if(epoch!==guideEpoch||!dialog.open)return;
   body.textContent=pack.chapters.find(c=>Number(c.chapter)===chapter)?.explanation||'해당 단원의 설명이 없습니다.';
  }else body.textContent='이 교재의 문법 설명을 준비 중입니다.';
 }catch(error){
  console.warn('[grammar books] explanation failed',error);
  if(epoch===guideEpoch&&dialog.open)body.textContent='문법 설명을 불러오지 못했어요. 닫았다가 다시 열어 주세요.';
 }
});
$('grammarGuideClose')?.addEventListener('click',()=>$('grammarGuideDialog').close());
list?.addEventListener('click',e=>{const el=e.target.closest('[data-grammar-book]');if(el)showBook(books.find(b=>String(b.id)===el.dataset.grammarBook))});
$('grammarModeCards')?.addEventListener('click',e=>{const el=e.target.closest('[data-grammar-mode]');if(el)startMode(el.dataset.grammarMode)});
$('grammarCheck')?.addEventListener('click',checkAnswer);
$('grammarSkip')?.addEventListener('click',()=>{if(checked||!activeMode)return;retryQueue.record(activeQuestions[position],false);position++;renderQuestion()});
$('grammarNext')?.addEventListener('click',()=>{position++;renderQuestion()});
$('grammarResult')?.addEventListener('click',event=>{
 const button=event.target.closest('button');
 if(!button)return;
 if(button.id==='grammarRetry'){
  if(!activeMode||!retryQueue.pendingCount)return;
  activeQuestions=retryQueue.retry();retryingWrong=true;position=0;correct=0;checked=false;
  $('grammarResult').hidden=true;$('grammarRound').hidden=false;renderQuestion();
 }else if(button.id==='grammarResultBack')goToModes();
 else if(button.id==='grammarResultHome')showHome();
});
$('grammarRoundBack')?.addEventListener('click',goToModes);
$('grammarSessionHome')?.addEventListener('click',()=>showHome());
$('grammarResultHome')?.addEventListener('click',()=>showHome());
back?.addEventListener('click',()=>{if(!$('grammarRound').hidden||!$('grammarResult').hidden){goToModes();return}showHome()});
window.addEventListener('beforeunload',event=>{
 if(!hasUnfinishedRound())return;
 event.preventDefault();event.returnValue='';
});
window.addEventListener('popstate',()=>{
 if(!confirmDiscardRound()){
  if(activeBook&&activeMode)updateUrl(activeBook.id,activeUnit,activeMode);
  return;
 }
 discardRound();
 const params=new URLSearchParams(location.search),id=params.get('book'),book=books.find(b=>String(b.id)===id);
 const unit=Number(params.get('unit'))||null,mode=params.get('mode');
 if(!book){showHome(false,true);return}
 if(activeBook&&String(activeBook.id)===String(book.id)&&units.length){
  ++navEpoch;
  if(unit&&units.some(u=>Number(u.unit_number)===unit))selectUnit(unit,{push:false});
  if(mode&&modes.some(m=>m.id===mode)){void startMode(mode,{push:false});return}
  $('grammarRound').hidden=true;$('grammarResult').hidden=true;activeMode=null;
  $('grammarModePanel').hidden=false;detail.hidden=false;home.hidden=true;
  renderModeCards();return;
 }
 void showBook(book,false,unit).then(()=>{if(mode&&activeBook===book)void startMode(mode,{push:false})});
});
document.addEventListener('DOMContentLoaded',()=>{const mission=window.WillenaMissionBasket?.mount($('appMissionBasket'),{app:'Grammar Genius Books',stableLoading:true});window.WillenaGeniusBoot?.trackMission?.(mission);void loadGrammarBooks().finally(()=>window.WillenaGeniusBoot?.finish?.('ready'))});
