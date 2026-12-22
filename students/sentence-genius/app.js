// Sentence Genius composition root. No exam rules, presentation markup, or
// attempt calculations belong here: those are owned by dedicated modules.
import {assignedGameUrl} from '/students/components/assigned-game-practice.js?v=assigned-game-release1';
import {studentIdentity,signedInProfile,assignedBooks,loadUnits,loadSentences,
  loadTeacherClasses,loadTeacherBookCatalog,loadTeacherClassHomework} from './content.js?v=sg-no-approval-v4.1';
import {openUnit} from './scoring.js?v=20261111-simple-average2';
import {geniusSessionContext,geniusHomeworkFromUrl} from '/students/components/genius-session-context.js?v=20261104-a';
import {getSentenceMastery} from './tracking.js';
import {createNavigation} from './navigation.js';
import {createScreens} from './screens.js?v=20261223-homework-shell1';
import {createSession} from './session.js?v=20261223-homework-shell1';
import {loadSentenceHomework} from './homework.js?v=20261210-homework-pilot1';

const state={student:null,books:[],book:null,units:[],unit:null,items:[],store:null,
  loadToken:0,loading:null,teacher:false,homework:[],simMode:'class',simClasses:[],simCatalog:[],
  simClass:null,simToken:0,homeworkSession:null,homeworkStore:null};
const privatePilotId=new URLSearchParams(location.search).get('pilot_homework')||'';
let navigation;
let homeworkRefresh=0;
let goldBookRefresh=0;
let achievementsRefresh=0;
async function refreshHomeAchievements(){
 if(state.teacher||!state.student?.id)return;
 try{await window.WillenaAchievements?.refresh?.()}
 catch(e){console.warn('[Sentence Genius] shared achievements unavailable',e)}
}

async function refreshStudentHomework(){
  if(state.teacher||!state.student?.id)return;
  const current=++homeworkRefresh;
  try{
    const assignments=await loadSentenceHomework();
    if(current!==homeworkRefresh)return;
    state.homework=assignments;
    if(state.homeworkSession){
      const next=assignments.find(a=>String(a.id)===String(state.homeworkSession.id));
      if(next){state.homeworkSession=next;state.homeworkStore=null;if(state.unit?.id)currentContext();screens.setHomeworkSession(next,state.homeworkStore)}
      else clearHomeworkSession();
    }
    screens.homework(assignments);
  }catch(error){console.warn('[Sentence Genius] homework refresh unavailable',error)}
}
const screens=createScreens({
  book:id=>{clearHomeworkSession();void openBook(id)},
  homework:assignment=>void openHomeworkSession(assignment),
  viewAllHomework:()=>{if(privatePilotId&&window.parent===window){void goHomework();return}clearHomeworkSession();screens.progress()},
  unit:id=>{if(state.homeworkSession&&String(id)!==String(state.homeworkSession.unit_id))clearHomeworkSession();void selectUnit(id)},
  start:mode=>chooseSessionFormat(mode),
  home:()=>privatePilotId&&window.parent===window?void goHomework():navigation.home(),
  simMode:mode=>void changeSimulationMode(mode),
  simClass:id=>void simulateClass(id),
  simBook:id=>void simulateBook(id),
  simOpenBook:(id,unit)=>void openBook(id,{unitId:unit})
});
const session=createSession({
  onBack:()=>privatePilotId&&window.parent===window?void goHomework():navigation.back(),
  onHome:()=>{if(privatePilotId&&window.parent===window){void goHomework();return}clearHomeworkSession();navigation.home()},
  onProgress:()=>screens.progress(),
  onFinish:()=>{window.WillenaMissionBasket?.recordCompletedActivity?.('sentence-session:'+Date.now());screens.progress();void refreshStudentHomework();void refreshHomeAchievements()},
  onMessage:message=>screens.notice(message)
});
if(privatePilotId)window.WillenaHomeworkFlush=()=>session.flush();
async function goHomework(){const safe=await session.flush();if(safe===false){screens.notice('저장 중이에요. 잠시 후 다시 눌러 주세요.');return}location.assign('/students/dashboard?home=homework');}
function clearHomeworkSession(){
 state.homeworkSession=null;state.homeworkStore=null;
 screens.setHomeworkSession(null);
 const u=new URL(location.href);
 if(u.searchParams.has('homework')){u.searchParams.delete('homework');history.replaceState(history.state,'',u.pathname+u.search)}
}
async function openHomeworkSession(assignment){
 if(state.teacher||!assignment?.id)return;
 const record=state.homework.find(a=>String(a.id)===String(assignment.id));
 if(!record)return screens.notice('This homework is no longer assigned to you.');
 state.homeworkSession=record;state.homeworkStore=null;
 const u=new URL(location.href);u.searchParams.set('homework',record.id);
 history.replaceState(history.state,'',u.pathname+u.search);
 await openBook(record.book_id,{unitId:record.unit_id});
 if(state.homeworkSession?.id===record.id){if(state.unit?.id)currentContext();screens.setHomeworkSession(record,state.homeworkStore)}
}
function currentContext(){
 const hw=state.homeworkSession;
 if(!hw)return{book:state.book,unit:state.unit,items:state.items,store:state.store,
   preview:state.teacher,sessionContext:geniusSessionContext({bookId:state.book?.id,unitId:state.unit?.id})};
 const targets=new Set((hw.target_sentence_ids||[]).map(String));
 const items=state.items.filter(item=>targets.has(String(item.id)));
 if(!state.homeworkStore){
  state.homeworkStore=openUnit(state.student.id,state.unit.id,{preview:true});
  state.homeworkStore.hydrateServer((hw.passed_items||[]).map(p=>({id:p.sentence_id,mode:p.mode,passed:true,attempts:1})));
 }
 return {book:state.book,unit:state.unit,items,store:state.homeworkStore,
  preview:state.teacher,homework:hw,
  sessionContext:geniusSessionContext({assignmentId:hw.id,bookId:state.book.id,unitId:state.unit.id})};
}
async function selectUnit(id,{routeUpdate=true}={}){
  const unit=state.units.find(x=>String(x.id)===String(id));
  if(!unit)return;
  const token=++state.loadToken;
  session.dispose();state.unit=unit;state.items=[];state.store=null;
  screens.showBook({newBook:state.book,newUnits:state.units,newUnit:unit,newItems:[],newStore:null});
  screens.notice('교재 문장을 불러오는 중…');
  try{
    const items=await loadSentences(state.book.id,unit.id,unit);
    if(token!==state.loadToken)return;
    state.items=items;
    state.store=openUnit(state.student.id,unit.id,{preview:state.teacher});
    screens.showBook({newBook:state.book,newUnits:state.units,newUnit:unit,newItems:items,newStore:state.store});
    if(state.homeworkSession)screens.setHomeworkSession(state.homeworkSession,state.homeworkStore);
    screens.notice(items.length?'':'이 단원에 사용할 수 있는 영어·한국어 문장이 없습니다.');
    if(!state.teacher)try{
      const rows=await getSentenceMastery(state.book.id,unit.id);
      if(token!==state.loadToken)return;
      state.store.hydrateServer(rows);
      screens.progress();
    }catch(error){console.warn('[Sentence Genius] mastery reload unavailable',error)}
    if(routeUpdate)navigation.replace({screen:'book',bookId:state.book.id,unitId:unit.id});
  }catch(error){
    if(token!==state.loadToken)return;
    console.warn('[Sentence Genius] unit load failed',error);
    screens.notice('문장을 불러올 수 없습니다. 다시 선택해 주세요.');
  }
}

// Check every unit's saved mastery, not only the selected unit.
// Keep all other unit buttons visible while the checks complete.
async function refreshGoldenUnitButtons(book,units,token){
  if(state.teacher||!state.student?.id||!units.length)return;
  const earned=new Set();
  let next=0;
  async function worker(){
    while(next<units.length){
      const u=units[next++];
      try{
        const [sentences,rows]=await Promise.all([
          loadSentences(book.id,u.id,u),
          getSentenceMastery(book.id,u.id)
        ]);
        if(token!==goldBookRefresh||state.book?.id!==book.id)return;
        const mastery=openUnit(state.student.id,u.id);
        mastery.hydrateServer(rows);
        if(mastery.gold(sentences))earned.add(String(u.id));
        // Refresh progressively to avoid waiting for the slowest unit.
        screens.setGoldenUnits([...earned]);
      }catch(error){
        console.warn('[Sentence Genius] unit gold status unavailable',u.unit_number,error);
      }
    }
  }
  await Promise.all(Array.from({length:Math.min(3,units.length)},()=>worker()));
}

async function openBook(id,{unitId=null,routeUpdate=true}={}){
  const book=state.books.find(x=>String(x.id)===String(id));
  if(!book)return;
  const token=++state.loadToken;
  session.dispose();
  ++goldBookRefresh;
  state.book=book;state.unit=null;state.units=[];state.items=[];state.store=null;
  screens.setGoldenUnits([]);
  screens.visible('book');screens.notice('교재 단원을 불러오는 중…');
  try{
    const units=await loadUnits(book.id);
    if(token!==state.loadToken)return;
    state.units=units;
    if(!units.length){
      screens.showBook({newBook:book,newUnits:units,newUnit:null,newItems:[],newStore:null});
      screens.notice('이 교재에 등록된 단원이 없습니다.');return;
    }
    const found=units.find(x=>String(x.id)===String(unitId)||
      String(x.unit_number)===String(unitId))||units[0];
    // Unit selection owns the book UI and loads mastery from Supabase.
    await selectUnit(found.id,{routeUpdate:false});
    if(token!==state.loadToken&&state.book?.id!==book.id)return;
    const goldToken=++goldBookRefresh;
    if(!privatePilotId)void refreshGoldenUnitButtons(book,units,goldToken);
    if(routeUpdate)navigation.push({screen:'book',bookId:book.id,unitId:found.id});
  }catch(error){
    if(token!==state.loadToken)return;
    console.error('[Sentence Genius] book load failed',error);
    screens.notice('교재를 불러올 수 없습니다. 다른 교재를 선택해 주세요.');
  }
}
// The normal unit can use either interface; keep assigned homework in its existing submission flow.
function chooseSessionFormat(mode){
 if(mode!=='unscramble'||(state.homeworkSession&&!state.homeworkSession._pilot)||!state.book||!state.unit||!state.store||!state.items.length)return openSession(mode);
 if(state.teacher&&String(state.book.id)!=='8e949813-fa91-4adc-a709-905efc980d8b')return openSession(mode);
 const candidateItems=state.homeworkSession?currentContext().items.filter(i=>!state.homeworkStore.passed(mode,i.id)):state.items;
 const supported=candidateItems.filter(item=>{
  const text=String(item.en||'').trim().replace(/\s+/g,' '),body=text.replace(/[.!?]+$/,'');
  const words=body.split(/\s+/);return !/[.!?]/.test(body)&&words.length>=2&&words.length<=10&&words.every(w=>/[A-Za-z]/.test(w)&&w.length<=22)&&/[가-힣]/.test(String(item.ko||''));
 });
 const dialog=document.getElementById('sgUnscrambleChoice');if(!supported.length||!dialog?.showModal)return openSession(mode);
 const bookId=String(state.book.id),unitId=String(state.unit.id);
 document.getElementById('sgWorldsScope').textContent=supported.length===candidateItems.length?'게임으로 문장 배열 연습':supported.length+' / '+candidateItems.length+' 문장으로 게임 연습';
 document.getElementById('sgUnscrambleCancel').onclick=()=>dialog.close();
 document.getElementById('sgUnscrambleClassic').onclick=()=>{dialog.close();openSession('unscramble')};
 document.getElementById('sgUnscrambleWorlds').onclick=()=>{dialog.close();if(String(state.book?.id)!==bookId||String(state.unit?.id)!==unitId)return;if(state.homeworkSession?._pilot){location.assign(assignedGameUrl(state.homeworkSession.id,mode,bookId,unitId));return;} const url=new URL('/students/bunny-fox/',location.origin);url.searchParams.set('book',bookId);url.searchParams.set('unit',unitId);location.assign(url.href)};
 dialog.showModal();
}
function openSession(mode,{routeUpdate=true}={}){
  if(!state.book||!state.unit||!state.store||!state.items.length)return;
  if(state.homeworkSession&&!state.homeworkSession.required_modes?.includes(mode))return;
  const context=currentContext();if(!context.items.length)return screens.notice('Assigned sentence content unavailable.');
  if(state.homeworkSession)screens.setHomeworkSession(state.homeworkSession,state.homeworkStore);
  const started=session.start(mode,context);
  if(!started)return;
  screens.visible('activity');
  if(routeUpdate)navigation.push({
    screen:'activity',bookId:state.book.id,unitId:state.unit.id,mode
  });
}
async function applyRoute(route){
  if(route.screen==='home'){
    if(state.homeworkSession)clearHomeworkSession();
    session.dispose();
    screens.home(state.books);screens.homework(state.homework);screens.visible('home');return;
  }
  if(!state.books.length){screens.visible('home');return}
  if(state.book?.id!==route.bookId){
    await openBook(route.bookId,{unitId:route.unitId,routeUpdate:false});
  }else if(route.unitId&&state.unit?.id!==route.unitId){
    await selectUnit(route.unitId,{routeUpdate:false});
  }
  if(route.screen==='book'){
    session.dispose();
    if(state.book&&state.unit)screens.showBook({
      newBook:state.book,newUnits:state.units,newUnit:state.unit,newItems:state.items,newStore:state.store
    });
    screens.visible('book');return;
  }
  if(route.screen==='activity'&&state.items.length){
    openSession(route.mode,{routeUpdate:false});
  }
}

// A teacher can preview textbook content, not impersonate a real student.
// No chosen class or student ID is sent to the attempt/progress recorders.
function resetSimulation(){
  ++state.simToken;++state.loadToken;
  session.dispose();state.book=null;state.unit=null;state.units=[];state.items=[];state.store=null;
  state.books=[];state.simClass=null;
}
function changeSimulationMode(mode){
  if(!state.teacher)return;
  if(mode!=='class'&&mode!=='book')return;
  state.simMode=mode;resetSimulation();
  screens.teacherMode(mode);
  screens.home([]);navigation.home();
}
function simulateClass(id){
  if(!state.teacher||state.simMode!=='class')return;
  const chosen=state.simClasses.find(row=>String(row.id)===String(id));
  const token=++state.simToken;
  ++state.loadToken;session.dispose();
  state.book=null;state.unit=null;state.units=[];state.items=[];state.store=null;
  state.simClass=chosen||null;
  state.books=(chosen?.books||[]).filter(row=>row.book_id).map(row=>({
    id:String(row.book_id),title:row.book_title||'Book',
    unitId:row.current_unit||row.starting_unit||null,
    currentUnit:row.current_unit||null,startingUnit:row.starting_unit||null
  }));
  screens.home(state.books);navigation.home();
  if(!chosen){
    screens.teacherMode('class');screens.teacherStatus('Choose a class to see its books and homework.');
    return;
  }
  const name=chosen.display_name||chosen.name;
  screens.teacherStatus('Simulating '+name+' · no student data will be saved.');
  screens.teacherOverview({name,books:state.books});
  // Real class homework, not the teacher's own assignments or guessed unit data.
  void loadTeacherClassHomework(chosen.name).then(homework=>{
    if(token!==state.simToken||state.simClass?.id!==chosen.id)return;
    screens.teacherOverview({name,books:state.books,homework});
  }).catch(error=>{
    if(token!==state.simToken)return;
    screens.teacherOverview({name,books:state.books,
      homeworkError:'Could not load homework: '+error.message});
  });
}
function simulateBook(id){
  if(!state.teacher||state.simMode!=='book')return;
  ++state.simToken;
  const selected=state.simCatalog.find(row=>String(row.id)===String(id));
  state.books=selected?[selected]:[];
  state.simClass=null;
  session.dispose();screens.home(state.books);
  if(!selected){
    ++state.loadToken;state.book=null;state.unit=null;state.items=[];state.store=null;
    navigation.home();screens.teacherStatus('Select any textbook to preview.');
    return;
  }
  screens.teacherStatus('Previewing '+selected.title+' · progress and rewards are disabled.');
  void openBook(selected.id);
}

navigation=createNavigation(applyRoute);
async function boot(){
  let bootStatus='error';
  screens.visible('home');
  screens.notice('교재를 불러오는 중…');
  try{
    const early=window.WillenaGeniusBoot?.getAuth();
    const identity=early?await early:await (async()=>{const student=await studentIdentity();if(!student.id)throw Error('Student login is required');return {student,profile:await signedInProfile(student.id)}})();
    state.student=identity.student;
    const profile=identity.profile;
    state.teacher=profile.approved&&['teacher','admin'].includes(profile.role);
    if(!state.teacher&&profile.className.toLowerCase()==='teacher'){
      // Staff users must never fall through into a fake "Teacher" student class.
      throw Error('Staff login detected, but teacher/admin role verification failed. Please sign in again.');
    }
    if(privatePilotId&&state.teacher)throw Error('Private homework requires a student account');
    if(state.teacher){
      // Load teacher-only class catalog. The class RPC checks the signed-in
      // JWT's role server-side; students cannot call it.
      let classError='';
      const [classResult,catalogResult]=await Promise.allSettled([loadTeacherClasses(),loadTeacherBookCatalog()]);
      if(classResult.status==='fulfilled')state.simClasses=classResult.value;else{classError=classResult.reason?.message||'Classes unavailable';console.warn('[Sentence Genius] teacher classes',classResult.reason)}
      if(catalogResult.status==='fulfilled')state.simCatalog=catalogResult.value;else{console.warn('[Sentence Genius] textbook catalog',catalogResult.reason);if(!classError)classError='Textbook catalog: '+(catalogResult.reason?.message||'Unavailable')}
      screens.teacherSetup(state.simClasses,state.simCatalog);
      screens.teacherStatus(classError?'Could not load all preview options: '+classError:
        'Select a class to inspect its books and homework, or switch to any textbook.');
      screens.home([]);
      screens.notice('');
      await navigation.start();
      bootStatus='ready';
      return;
    }
    if(!state.student.className)state.student.className=profile.className;
    if(!state.student.className)throw Error('Student class is missing');
    const params=new URLSearchParams(location.search);
    const deep=!!(geniusHomeworkFromUrl()||(params.get('book')&&params.get('unit'))||history.state?.willenaSentenceGeniusNav?.screen==='book'||history.state?.route?.screen==='book'||history.state?.route?.screen==='activity');
    const bookTask=privatePilotId?Promise.resolve([]):assignedBooks(state.student.className),homeworkTask=Promise.allSettled([loadSentenceHomework()]).then(r=>r[0]);
    // For a normal home launch, show the verified class books as soon as they arrive.
    // Homework and restored activity routes still wait for their full assignment data.
    const bookResult=await Promise.allSettled([bookTask]).then(r=>r[0]);
    const earlyBooks=bookResult.status==='fulfilled'?bookResult.value:[];
    if(!deep&&earlyBooks.length){
      state.books=earlyBooks; screens.home(state.books);screens.notice('');
      await navigation.start();
      bootStatus='ready';window.WillenaGeniusBoot?.finish('ready');
    }
    const homeworkResult=await homeworkTask;
    const base=bookResult.status==='fulfilled'?bookResult.value:[];
    state.homework=homeworkResult.status==='fulfilled'?homeworkResult.value:[];
    if(bookResult.status==='rejected')console.warn('[Sentence Genius] regular books unavailable',bookResult.reason);
    if(homeworkResult.status==='rejected'){if(privatePilotId)throw homeworkResult.reason;console.warn('[Sentence Genius] homework list unavailable',homeworkResult.reason)}
    const books=new Map(base.map(b=>[String(b.id),b]));
    for(const a of state.homework)if(!books.has(String(a.book_id))){
      books.set(String(a.book_id),{id:String(a.book_id),title:a.book_title||'Sentence Genius'});
    }
    state.books=[...books.values()];
    screens.home(state.books);
    screens.homework(state.homework);
    void refreshHomeAchievements();
    if(navigation.current().screen==='home')screens.notice(state.books.length?'':'현재 배정된 교재가 없습니다.');
    await navigation.start();
    // A homework mission may deep-link to an assigned book and unit. Verify
    // the book belongs to this student's real assignment before opening.
    const assigned=privatePilotId||geniusHomeworkFromUrl();
    const hw=assigned&&state.homework.find(row=>String(row.id)===assigned);
    if(hw){
      await openHomeworkSession(hw);
      if(privatePilotId&&state.homeworkSession?.id===hw.id){
        const mode=window.WillenaAssignmentSteps?.takeStep('sentence');
        if(mode&&hw.required_modes?.includes(mode)&&String(state.unit?.id)===String(hw.unit_id)){
          const ctx=currentContext();if(ctx.items.some(i=>!ctx.store.passed(mode,i.id)))chooseSessionFormat(mode);
        }
      }
    }
    else{
     const homeworkBook=params.get('book'),homeworkUnit=params.get('unit');
     if(homeworkBook&&homeworkUnit&&state.books.some(b=>String(b.id)===homeworkBook)){
       await openBook(homeworkBook,{unitId:homeworkUnit});
     }
    }
    bootStatus='ready';
  }catch(error){
    console.warn('[Sentence Genius] startup failed',error);
    if(/session|expired|401|auth|unauthor/i.test(String(error.message))){
      location.replace('/students/signin.html?next='+encodeURIComponent(location.pathname+location.search));
      return;
    }
    screens.notice('교재를 불러올 수 없습니다: '+error.message);
  }finally{
    window.WillenaHomeworkDeepLinkSplash?.hide();
    window.WillenaGeniusBoot?.finish(bootStatus);
  }
}
void boot();
