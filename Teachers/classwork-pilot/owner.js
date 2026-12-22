(function(){
 'use strict';
 const base='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/classwork_pilot_v2';
 const key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
 const CBASE='https://gxwfsqxyuufqtitspfqg.supabase.co/rest/v1/',CKEY='sb_publishable_G-FYhHfDL4OGdL892gY1Zg_epdbEeqO';
 const contentBook='1a591740-46d2-4375-a22e-fb4b5ec6737d';
 const unitIds={1:'299aae24-2332-4ceb-9925-dad232120117',2:'ee9c152d-9d30-495e-be7f-e3428b95c8eb',3:'7a18ad6e-79fb-4b35-a484-e708bcf6dffc'};
 async function catalog(path){const r=await fetch(CBASE+path,{headers:{apikey:CKEY,Authorization:'Bearer '+CKEY},cache:'no-store'});if(!r.ok)throw Error('Content catalogue unavailable');return r.json()}
const targetCache=new Map();
async function getWordTargets(unit){if(!targetCache.has(unit))targetCache.set(unit,(async()=>{const rows=await catalog('unit_vocab_targets?select=lexical_entry_id&unit_id=eq.'+encodeURIComponent(unit)+'&active=eq.true&order=priority.desc&limit=1000');const ids=[...new Set(rows.map(r=>r.lexical_entry_id))];if(!ids.length)throw Error('This unit has no vocabulary targets');const entries=await catalog('lexical_entries?select=id,canonical_text,translation_ko&id=in.'+encodeURIComponent('('+ids.join(',')+')')+'&status=in.(review,published)&limit=1000');const by=new Map(entries.map(e=>[e.id,e]));const out=ids.map((id,position)=>{const e=by.get(id);return e?.canonical_text&&e?.translation_ko?{lexical_entry_id:id,english:e.canonical_text,korean:e.translation_ko,position}:null}).filter(Boolean);if(out.length<2||out.length>200)throw Error('Choose a unit with 2–200 translated words');return out})().catch(e=>{targetCache.delete(unit);throw e}));return targetCache.get(unit)}
async function getSentenceTargets(book,unit){
 const occurrences=await catalog('source_content_occurrences?select=id,sentence_id,page_number,source_key,status&status=in.(review,published)&sentence_id=not.is.null&book_id=eq.'+encodeURIComponent(book)+'&unit_id=eq.'+encodeURIComponent(unit)+'&order=page_number.asc&limit=900');
 const eu=occurrences.some(row=>/^eu3e\d+:/.test(String(row.source_key||'')));
 const occ=eu?occurrences.filter(row=>row.status==='published'&&/^eu3e\d+:(?:aligned-sentence:unit:|sentence-occurrence:)/.test(String(row.source_key||''))):occurrences;
 const ids=[...new Set(occ.map(x=>x.sentence_id).filter(Boolean))],sentences=[],linkedIds=new Set();
 for(let i=0;i<ids.length;i+=65){const part=ids.slice(i,i+65).join(',');const [rows,links]=await Promise.all([catalog('sentences?select=id,canonical_text,text,translation_ko,status&status=in.(review,published)&id=in.('+part+')&limit=100'),catalog('sentence_patterns?select=sentence_id&sentence_id=in.('+part+')&limit=900')]);sentences.push(...rows);links.forEach(l=>linkedIds.add(l.sentence_id))}
 const by=new Map(sentences.map(x=>[x.id,x])),seen=new Set(),linked=occ.filter(row=>linkedIds.has(row.sentence_id)),ordered=(linked.length>=3?linked:occ).slice().sort((a,b)=>Number(linkedIds.has(b.sentence_id))-Number(linkedIds.has(a.sentence_id)));
 const targets=ordered.flatMap(o=>{const s=by.get(o.sentence_id),en=String(s?.canonical_text||s?.text||'').trim(),ko=String(s?.translation_ko||'').trim();if(!s||!en||!ko||en.split(/\s+/).length<2||!/[a-z]/i.test(en)||seen.has(s.id))return [];seen.add(s.id);return [{sentence_id:s.id,english:en,korean:ko}]});
 if(!targets.length||targets.length>200)throw Error('Choose a unit with 1–200 eligible sentences');return targets;
}
async function checkStructuredSpeaking(book,unit){
 if(!book||!unit)throw Error('Choose a book and unit for Structured Speaking.');
 const rows=await catalog('free_talking_questions?select=id&is_published=eq.true&book_id=eq.'+encodeURIComponent(book)+'&unit_id=eq.'+encodeURIComponent(unit)+'&limit=12');
 const ids=new Set(rows.map(x=>x.id).filter(Boolean));
 if(ids.size!==8)throw Error('Structured Speaking requires a unit with eight published questions.');
}
 const neilHash='0d08d89ca5ae954ea79b91c239e781e7ab66131dee977ddde9930a9576570030';
 const allowedHashes=['6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305','6dd7d71bddf87f5f1a2044128a0efc6a5d84e31002f8d5e8654aece199f5dab4',neilHash];
 const $=id=>document.getElementById(id);
 const page=$('classworkOwnerPage');
 function jwt(){try{return window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||''}catch(_){return ''}}
 function sub(token){try{const part=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(part)).sub||''}catch(_){return ''}}
 const embedded=!!page&&window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
 let drawer=null,drawerKey='';
 let identity='',eligible=false,readOnly=false,current=null,last=null,pending=false,loading=false,epoch=0,startRequest=null,realEnabled=false,studentCount=0,realBook=null,realUnits=[],isNeil=false;
 const hashCache=new Map();
 function hash(s){
  if(!hashCache.has(s))hashCache.set(s,crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(buffer=>Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('')));
  return hashCache.get(s);
 }
 async function rpc(token,p_action,payload={}){
  const r=await fetch(base,{method:'POST',cache:'no-store',credentials:'omit',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_action,...payload})});
  if(!r.ok){const error=await r.json().catch(()=>null);throw new Error(r.status===401||r.status===403?'Teacher sign-in is required.':error?.message||'Could not reach Classwork. Refresh and try again.')}
  return r.json();
 }
 function notice(text,error=false){if(page){const el=$('classworkStatus');el.textContent=text;el.classList.toggle('error',!!error)}}
 let launcher=null,launcherObserver=null;
 function slot(){
  if(!eligible){launcherObserver?.disconnect();launcherObserver=null;launcher?.remove();launcher=null;drawer?.dialog.remove();drawer=null;return}
  const anchor=$('view-lesson-log');if(!anchor)return;
  if(!launcherObserver){launcherObserver=new MutationObserver(slot);launcherObserver.observe(anchor,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected','hidden']})}
  if(readOnly&&!isTestContext(window.WillenaLessonLog?.onlineContext?.())){launcher?.remove();return}
  if(!launcher){
  const link=document.createElement('a');link.id='willenaPrivateClassworkLink';link.href='/Teachers/classwork-pilot/';
  link.addEventListener('click',event=>{
   if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   if(!eligible||sub(jwt())!==identity){event.preventDefault();void refresh();return}
   if(!window.WillenaLessonDrawer)return;
   event.preventDefault();
   const lesson=window.WillenaLessonLog?.onlineContext?.();
   if(!lesson?.classId||(readOnly&&!isTestContext(lesson)))return;
   const nextKey=JSON.stringify([lesson?.classId,lesson?.book,lesson?.date,lesson?.lessonId]);
   if(drawer&&drawerKey!==nextKey){drawer.dialog.remove();drawer=null;}
   if(!drawer){
    const label=lesson?.className||'Choose a class';
    drawer=window.WillenaLessonDrawer.create({id:'privateClassworkDrawer',title:'Classwork · '+label,frameTitle:'Classwork for '+label,url:'/Teachers/classwork-pilot/?embedded=1&v=20261222-roster-cards1',opener:link});
    drawerKey=nextKey;
   }
   drawer.frame.willenaAssignmentLesson={...lesson};
   if(!drawer.dialog.open){drawer.dialog.showModal();drawer.frame.contentWindow?.postMessage({type:'willena:classwork-drawer-open'},location.origin)}
  });
  link.textContent='Classwork →';
  link.style.cssText='display:block;width:fit-content;margin:10px 12px;padding:8px 12px;border:1px solid #a4d5d8;border-radius:9px;background:#eaf8f8;color:#155f68;font:700 13px system-ui;text-decoration:none;cursor:pointer';
  launcher=link;
  }
  const rail=anchor.querySelector('#lessonLogRoot .ll-editor-grid > .ll-reference-col');
  if(!rail){launcher.remove();return}
  const homework=$('privateHomeworkPilotLink');
  const stack=homework?.tagName==='DIV'&&homework.firstElementChild?.tagName==='BUTTON'&&anchor.contains(homework)?homework:null;
  const target=stack||rail;
  if(launcher.parentElement!==target){
   launcher.style.margin='0';
   if(stack)stack.append(launcher);else rail.prepend(launcher);
  }
 }

 let rosterTurn=0,rosterScope='';
 function rosterVisible(){
  if(!page||document.hidden)return false;
  try{return !embedded||window.frameElement?.closest('dialog')?.open===true}catch(_){return false}
 }
 function clearRoster(){
  rosterTurn++;rosterScope='';
  if(!page)return;
  const panel=$('classworkRoster'),rows=$('classworkRosterRows');
  if(panel)panel.hidden=true;
  if(rows)rows.replaceChildren();
 }
 function element(tag,cls,value){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(value!=null)el.textContent=value;
  return el;
 }
 const appNames={word:'Word Genius',sentence:'Sentence Genius',grammar:'Grammar Genius',writing:'Writing Genius',talking:'Free Talking Genius'};
 const modeChoices={
  word:[['word','quiz','Quiz'],['word_spelling','spelling_test','Spelling'],['word_coach','spelling_coach','Spelling coach'],['word_speaking','speaking','Pronunciation']],
  sentence:[['sentence_coach','coach','Coach'],['sentence','unscramble','Unscramble'],['sentence_speaking','speaking','Speaking']],
  grammar:[['grammar','choose','Choose'],['grammar_check','check','Right or Wrong?'],['grammar_hunt','hunt','Spot the Mistake']]
 };
 function buildActivities(selected,unit){
  const activities=[];
  for(const [app,choices] of Object.entries(modeChoices)){
   const modes=choices.filter(([value])=>selected.includes(value)).map(([,mode])=>mode);
   if(modes.length)activities.push({app,unit,modes});
  }
  if(selected.includes('writing_sentence'))activities.push({app:'writing',kind:'sentence_writing',unit});
  if(selected.includes('talking_structured'))activities.push({app:'talking',mode:'structured',unit});
  return activities;
 }
 function safeApp(value){
  const key=String(value||'').toLowerCase().replace(/[^a-z]/g,'');
  const app=Object.keys(appNames).find(k=>key===k||key===k+'genius');
  return appNames[app]||({dashboard:'the Dashboard',classwork:'Classwork',homework:'Homework',writinggenius:'Writing Genius',listeninggenius:'Listening Genius',freetalkinggenius:'Free Talking Genius'})[key]||'';
 }
 function renderRoster(students,presence,active){
  const known=Array.isArray(presence?.sessions);
  const byId=new Map();
  for(const session of known?presence.sessions:[]){
   const id=session.student_id;
   if(!id)continue;
   const old=byId.get(id);
   if(!old||Date.parse(session.seen_at)>=Date.parse(old.seen_at))byId.set(id,session);
  }
  const root=$('classworkRosterRows');
  const opened=new Set(Array.from(root.querySelectorAll('details.roster-card[open]'),card=>card.dataset.studentId));
  const focused=document.activeElement?.closest?.('details.roster-card')?.dataset.studentId;
  const rows=students.map(student=>{
   const live=byId.get(student.id);
   const online=!!live;
   const idle=online&&live.status==='idle';
   const apps=Array.isArray(student.activities)?student.activities:[];
   const activeId=active&&!idle&&online&&live.assignment_id?String(live.assignment_id):'';
   const selected=activeId?apps.find(a=>String(a.id)===activeId):null;
   const status=online?(idle?'Online · idle':'Online'):(known?'Offline':'Status unavailable');
   const box=element('details','roster-card');
   box.dataset.studentId=String(student.id);
   box.open=opened.has(box.dataset.studentId);
   const summary=element('summary','roster-summary');
   const head=element('span','roster-head');
   const name=element('span','roster-name');
   name.append(element('strong','',student.name));
   const count=element('span','roster-overall-count');
   const right=element('span','roster-summary-right');
   const chevron=element('span','roster-chevron');chevron.setAttribute('aria-hidden','true');
   right.append(element('span',online?'roster-badge online':'roster-badge',status),chevron);head.append(name,right);summary.append(head);
   const overall=element('progress','roster-overall');
   overall.setAttribute('aria-label',student.name+' overall saved progress');
   const overallRow=element('span','roster-overall-row');overallRow.append(overall,count);summary.append(overallRow);box.append(summary);
   const detail=element('div','roster-details');
   if(online&&!idle){
    const app=selected?.title||safeApp(live.app);
    if(active&&live.activity==='Classwork · choosing activity')detail.append(element('p','roster-doing','Choosing a classwork activity'));
    else if(app)detail.append(element('p','roster-doing',selected?'Working on '+app:'In '+app));
    else detail.append(element('p','roster-doing','On Willena'));
   }
   if(!apps.length)detail.append(element('p','roster-doing','No activities assigned yet.'));
   let overallTotal=0,overallDone=0;
   for(const activity of apps){
    const label=activity.title||safeApp(activity.app)||'Activity';
    const record=activity.progress||{};
    const total=Number(record.total||0),done=Math.max(0,Number(record.done||0));
    const safeTotal=Number.isFinite(total)&&total>0?total:0;
    const safeDone=Number.isFinite(done)?Math.min(done,safeTotal):0;
    overallTotal+=safeTotal;overallDone+=safeDone;
    const item=element('div','roster-progress'+(selected===activity?' is-current':''));
    const line=element('div');
    line.append(element('span','',label),element('span','',safeTotal?safeDone+' / '+safeTotal+(safeDone===safeTotal?' · Done':''):'Not started'));
    item.append(line);
    if(safeTotal){
     const bar=element('progress');bar.max=safeTotal;bar.value=safeDone;bar.setAttribute('aria-label',label+' saved progress');item.append(bar);
    }
    if(modeChoices[activity.app]&&record.modes){
     for(const [,mode,caption] of modeChoices[activity.app]){
      const stats=record.modes[mode];
      if(stats&&Number(stats.total)>0)item.append(element('p','roster-doing',caption+': '+Number(stats.clean||0)+' / '+Number(stats.total)));
     }
    }
    detail.append(item);
   }
   count.textContent=overallTotal?overallDone+' / '+overallTotal:'—';
   overall.max=overallTotal||1;overall.value=overallDone;
   box.append(detail);
   return box;
  });
  root.replaceChildren(...rows);
  if(focused)rows.find(row=>row.dataset.studentId===focused)?.querySelector('summary')?.focus({preventScroll:true});
  return known;
 }
 async function refreshRoster(){
  if(!page||!eligible||!rosterVisible()||sub(jwt())!==identity)return;
  const panel=$('classworkRoster'),note=$('classworkRosterNote');
  if(!panel||!note)return;
  panel.hidden=false;
  const token=jwt(),who=identity,session=current?.id||last?.id||null,active=!!current,turn=++rosterTurn;
  if(!isTestLesson()&&!session){clearRoster();return}
  const scope=who+':'+(session||'none');
  if(scope!==rosterScope){rosterScope=scope;$('classworkRosterRows').replaceChildren();note.textContent='Checking student status…';}
  try{
   const [progress,presence]=await Promise.all([
    fetch(base.replace(/classwork_pilot_v2$/,'classwork_pilot_roster_v1'),{method:'POST',credentials:'omit',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_session:session}),signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Error('Could not refresh student progress');return r.json()}),
    fetch('/api/live-presence',{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null).catch(()=>null)
   ]);
   if(turn!==rosterTurn||sub(jwt())!==who||!eligible||!rosterVisible())return;
   if(!Array.isArray(progress?.students))throw Error('Could not refresh student progress');
   const onlineKnown=renderRoster(progress.students,presence,active);
   const prefix=session&&!active?'Last class · ':'';
   note.textContent=prefix+(onlineKnown?'Updates every 12 seconds while open.':'Online status unavailable. Showing saved progress.');
  }catch(_){
   if(turn===rosterTurn&&sub(jwt())===who&&eligible){
    $('classworkRosterRows').replaceChildren();
    note.textContent='Could not refresh student progress. Use Refresh to try again.';
   }
  }
 }

 const writingKinds=['diary','topic'];
 function writingSelection(form){
  if(form.dataset.writingHomework!=='on'||!form.querySelector('[data-cw-app-toggle="writing"]')?.checked)return [];
  return writingKinds.filter(kind=>form.elements['writing_'+kind]?.checked).map(kind=>({
   app:'writing',kind,title:form.elements['writing_'+kind+'_title'].value.trim(),prompt:form.elements['writing_'+kind+'_prompt'].value.trim()
  }));
 }
 const validWriting=activities=>activities.every(a=>a.title&&a.title.length<=120&&a.prompt&&a.prompt.length<=1500);
 function updateAppModes(form){
  for(const toggle of form.querySelectorAll('[data-cw-app-toggle]')){
   const modes=form.querySelector('[data-cw-app-modes="'+toggle.dataset.cwAppToggle+'"]');
   if(modes){modes.hidden=!toggle.checked;modes.disabled=!toggle.checked;}
  }
 }
 function updateWritingFields(form){
  const section=$('classworkWriting');
  if(!section)return;
  section.hidden=form.dataset.writingHomework!=='on';
  for(const kind of writingKinds){
   const fields=section.querySelector('[data-cw-writing-fields="'+kind+'"]');
   const active=!section.hidden&&!!form.querySelector('[data-cw-app-toggle="writing"]')?.checked&&form.elements['writing_'+kind].checked;
   fields.hidden=!active;
   for(const f of fields.querySelectorAll('textarea,input'))f.required=active;
  }
 }
 function transferAvailable(){
  return !!last&&(!last.transferred||(embedded&&last.lesson_linked===false));
 }
 function selectedSavedLesson(){
  if(!embedded)return null;
  const lesson=window.parent.WillenaLessonLog?.onlineContext?.();
  if(!lesson?.lessonId||lesson.dirty)throw new Error('Save the original lesson in Lesson Log before continuing as homework.');
  if(last?.lesson_date&&lesson.date!==last.lesson_date)throw new Error('This classwork started on '+last.lesson_date+'. Open that date in Lesson Log before continuing.');
  return lesson;
 }
 let prefillContext=null,prefillTurn=0;
 function readUnitLesson(){
  if(!embedded)return null;
  try{return window.parent.WillenaLessonLog?.onlineContext?.()||null}catch(_){return null}
 }
 // Keep the standalone legacy A/B drawer for old sessions. Every embedded
 // Lesson Log class, including Test, uses the selected textbook and live roster.
 function isTestLesson(){return !isNeil&&!embedded}
 function realLesson(live=readUnitLesson()){return embedded&&!!live?.classId}
 function canStart(){return isTestLesson()||realLesson()&&realEnabled&&readUnitLesson()?.date===new Date(Date.now()+9*3600000).toISOString().slice(0,10)}
 function unitValid(value){return isTestLesson()?!!unitIds[value]:!!realBook&&realUnits.some(u=>String(u.id)===String(value))}
 const previewBookCache=new Map();
 const catalogTitle=s=>String(s||'').replace(/\s+/g,' ').trim().toLowerCase().replace(/^oxford\s+/,'').replace(/\s*\+\s*app\s*$/i,'').replace(/[\s\-–—&/]+/g,' ').trim();
 function classworkPreviewCatalogue(title){
  const normalized=catalogTitle(title);
  if(!normalized)return Promise.resolve(null);
  if(!previewBookCache.has(normalized)){
   const task=(async()=>{
    const books=await catalog('content_books?select=id,title,metadata&status=in.(review,published)&order=title.asc&limit=1000');
    const matches=books.filter(book=>[book.title,...(Array.isArray(book.metadata?.lesson_page_map_v1?.aliases)?book.metadata.lesson_page_map_v1.aliases:[])].some(name=>catalogTitle(name)===normalized));
    if(matches.length!==1)return null;
    const book=matches[0];
    const units=await catalog('content_units?select=id,unit_number,title,metadata&status=in.(review,published)&book_id=eq.'+encodeURIComponent(book.id)+'&order=unit_number.asc&limit=500');
    return {book,units};
   })().catch(error=>{previewBookCache.delete(normalized);throw error});
   previewBookCache.set(normalized,task);
  }
  return previewBookCache.get(normalized);
 }
 async function previewClassworkUnit(form,live,map,turn){
  const sel=form.elements.unit,hint=$('classworkUnitHint');
  sel.replaceChildren(new Option('Choose unit…',''));realBook=null;realUnits=[];
  try{
   const found=live?await classworkPreviewCatalogue(live.book):null;
   if(turn!==prefillTurn)return;
   const units=(found?.units||[]).filter(u=>u.id&&!u._chapterLessons);realBook=found?.book||null;realUnits=units;
   if(!units.length){hint.textContent='No assignable units for this Lesson Log textbook.';return}
   for(const u of units)sel.add(new Option((u.title?'Unit '+u.unit_number+' · '+u.title:'Unit '+u.unit_number),String(u.id)));
   if(!map?.assignmentMatch){hint.textContent='Unit options loaded. Refresh Teachers to restore autofill.';return}
   let fit;
   try{fit=map.assignmentMatch(live,found.book,units)}catch(_){hint.textContent='Units loaded, but the Lesson Log entry could not be matched.';return}
   const suggested=fit?.unit;
   if(suggested?.id){sel.value=String(suggested.id);hint.textContent=fit.label+'. Change it if needed.'}
   else hint.textContent=map.assignmentHint(live,found.book,units);
  }catch(_){if(turn===prefillTurn)hint.textContent='Could not load units for this Lesson Log textbook.';}finally{if(turn===prefillTurn)controls()}
 }
 async function prefillClassworkUnit(form){
  const currentLesson=readUnitLesson(),capture=window.frameElement?.willenaAssignmentLesson;
  const live=capture&&currentLesson&&['classId','book','date','lessonId'].every(k=>capture[k]===currentLesson[k])?capture:currentLesson;
  const map=embedded?window.parent.WillenaBookUnitMap:null,sel=form.elements.unit,hint=$('classworkUnitHint');
  const signature=JSON.stringify(live?[live.classId,live.book,live.date,live.lessonId,live.classwork,live.homeworkSbRanges,live.wbRanges]:[]);
  if(signature===prefillContext&&sel.value)return;
  prefillContext=signature;
  const turn=++prefillTurn;
  sel.value='';startRequest=null;controls();
  if(!isTestLesson(live)){await previewClassworkUnit(form,live,map,turn);return}
  if(!live||!map?.assignmentUnit){hint.textContent=embedded?'No matching Test lesson unit. Choose one.':'';return}
  const units=Object.entries(unitIds).map(([n,id])=>({id,unit_number:Number(n)})),book={id:contentBook,title:'Oxford Buzz 4'};
  let fit;
  try{fit=map.assignmentMatch(live,book,units)}catch(_){};
  if(!fit&&(live.classwork.trim()||live.wbRanges?.length||live.homeworkSbRanges?.length)){
   try{book.metadata={lesson_page_map_v1:await map.load(contentBook)};fit=map.assignmentMatch(live,book,units)}catch(_){}
  }
  if(turn!==prefillTurn)return;
  const suggested=fit?.unit;
  if(suggested&&unitIds[suggested.unit_number]===suggested.id){sel.value=String(suggested.unit_number);hint.textContent=fit.label+'. Change it if needed.'}
  else hint.textContent='No matching unit in Lesson Log. Choose one.';
  controls();
 }
 function controls(){
  if(!page)return;
  const form=$('classworkStartForm'),writing=writingSelection(form);for(const el of form.querySelectorAll('input,select,textarea')){if(readOnly&&!el.disabled){el.disabled=true;el.dataset.cwViewerDisabled='1'}else if(!readOnly&&el.dataset.cwViewerDisabled){el.disabled=false;delete el.dataset.cwViewerDisabled}}
  const linkedMode=form.querySelector('input[name="app"]:checked:not(:disabled)');
  $('classworkStart').disabled=!canStart()||!!current||readOnly||pending||!eligible||!validWriting(writing)||(!writing.length&&!linkedMode)||!!linkedMode&&!unitValid(form.elements.unit.value);
  $('classworkEnd').disabled=readOnly||pending||!eligible||!current;
  $('classworkRefresh').disabled=pending;
  if($('classworkTransfer')){
   const button=$('classworkTransfer'),repair=!!last?.transferred&&embedded&&last.lesson_linked===false;
   button.disabled=readOnly||pending||!eligible||!transferAvailable();
   button.textContent=repair?'Link existing homework to Lesson Log':'Continue as Homework';
   if($('classworkDue')){$('classworkDue').required=!repair;$('classworkDue').closest('label').hidden=repair;}
  }
 }
 function render(){
  if(!page){slot();return}
  if(!eligible)clearRoster();
  const lesson=readUnitLesson(),pilot=isTestLesson(lesson);
  const active=eligible&&!!current;
  $('classworkClassName').textContent=lesson?.className||(pilot?'Test':'No class selected');
  $('classworkBookLabel').textContent=lesson?.book||(pilot?'Oxford Buzz 4':'No textbook selected');
  $('classworkAudience').textContent=pilot?'A and B':realEnabled?studentCount+' students':'Unavailable';
  $('classworkStart').textContent=pilot?'Start classwork for A and B':realEnabled?'Start classwork':'Classwork unavailable';
  $('classworkPrivateTag').hidden=!eligible||!pilot;
  $('classworkIntro').hidden=!eligible;
  $('classworkInactive').hidden=!eligible||active;
  $('classworkActive').hidden=!active;
  if($('classworkTransferPanel'))$('classworkTransferPanel').hidden=!eligible||!transferAvailable()||!!(active&&current.id!==last.id);
  if(active){
   const schedule=$('classworkEndTime');
   if(schedule)schedule.textContent=current.manual_end===true||!current.ends_at?'Classwork stays open until you end it.':`This earlier session is scheduled to end at ${new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(current.ends_at))} KST.`;
   const rows=(Array.isArray(current.activities)?current.activities:[]).map(a=>{
    const row=document.createElement('div');row.className='row';
    const title=document.createElement('strong');title.textContent=a.title;
    const detail=document.createElement('small');detail.textContent=a.detail||'';
    row.append(title,detail);return row;
   });
   $('classworkCards').replaceChildren(...rows);
  }else $('classworkCards').replaceChildren();
  controls();
 }
 function updateState(data){
  eligible=data?.eligible===true&&['teacher','viewer'].includes(data.role);readOnly=data?.role==='viewer';realEnabled=data?.class_enabled===true;studentCount=Number(data?.student_count)||0;
  current=eligible&&data.active===true&&data.session?.id?data.session:null;
  last=eligible&&data.last?.id?data.last:null;
  render();
  void refreshRoster();
 }
 async function refresh(){
  const token=jwt(),who=sub(token);
  if(who!==identity){identity=who;epoch++;eligible=false;current=null;last=null;clearRoster();render()}
  if(pending||loading)return;
  const turn=epoch;
  if(!who){notice('Sign in as the pilot owner to use Classwork.');return}
  loading=true;
  try{
   const accountHash=await hash(who);isNeil=accountHash===neilHash;if(!allowedHashes.includes(accountHash)){notice('Classwork is not available for this account.');return}
   if(turn!==epoch||sub(jwt())!==who)return;
   const before=!!current;
   const live=readUnitLesson();const result=await rpc(token,'state',page&&realLesson(live)?{p_targets:{class_id:live.classId}}:{});
   if(turn!==epoch||sub(jwt())!==who)return;
   updateState(result);
   if(page&&eligible&&!current)void prefillClassworkUnit($('classworkStartForm'));
   if(!eligible)notice('This private test is not available for this account.');
   else if(readOnly)notice('Read-only Classwork preview');
   else if(before&&!current)notice('Class ended. Students return to their normal menu.');
   else if($('classworkStatus')?.textContent==='Checking access…'||$('classworkStatus')?.classList.contains('error'))notice('');
  }catch(e){if(turn===epoch){if(e.message==='Teacher sign-in is required.'){eligible=false;current=null;last=null;render()}notice(e.message||'Could not check Classwork.',true)}}
  finally{loading=false;if(turn!==epoch&&!pending&&sub(jwt())!==who)void refresh()}
 }
 async function mutate(action,payload,lesson=null){
  if(!eligible||readOnly||pending||!identity||sub(jwt())!==identity||(action==='start'&&!canStart()))return;
  const who=identity,turn=++epoch;
  pending=true;controls();
  notice(action==='start'?'Preparing classwork…':action==='transfer'?'Publishing homework…':'Ending classwork…');
  try{
   const ctx=readUnitLesson(),real=realLesson(ctx);
   if(real){payload.p_targets={...(payload.p_targets||{}),class_id:ctx.classId,lesson_date:ctx.date};}
   if(action==='start'&&real){
    const book=realBook,units=realUnits;
    payload.p_activities=await Promise.all(payload.p_activities.map(async item=>{
     if(item.app==='writing'&&item.kind!=='sentence_writing')return {app:'writing',title:item.title,start_mode:'fresh',required_modes:[item.kind],targets:[{prompt:item.prompt}]};
     const unit=units.find(u=>String(u.id)===String(item.unit));if(!book||!unit)throw Error('Choose a unit for this class.');
     let targets=[],modes=item.modes;
     if(item.app==='word')targets=await getWordTargets(unit.id);
     else if(item.app==='sentence')targets=await getSentenceTargets(book.id,unit.id);
     else if(item.app==='grammar')targets=[{chapter:Number(unit.unit_number)}];
     else if(item.app==='talking'){await checkStructuredSpeaking(book.id,unit.id);modes=['structured'];}
     else if(item.app==='writing'){await getSentenceTargets(book.id,unit.id);modes=['sentence_writing'];}
     return {app:item.app,start_mode:'fresh',book_id:book.id,unit_id:unit.id,title:book.title+' · Unit '+unit.unit_number,required_modes:modes,targets};
    }));
   }else if(action==='start'){
    const targets={};
    await Promise.all(payload.p_activities.map(async ({app,unit})=>{
     if(app==='word')targets['word-'+unit]=await getWordTargets(unitIds[unit]);
     if(app==='sentence')targets['sentence-'+unit]=await getSentenceTargets(contentBook,unitIds[unit]);
     if(app==='talking')await checkStructuredSpeaking(contentBook,unitIds[unit]);
    }));
    if(turn!==epoch||sub(jwt())!==who)return;
    payload.p_targets=targets;
   }
   if(turn!==epoch||sub(jwt())!==who)return;
   if(action==='start'&&real){
    const log=window.parent.WillenaLessonLog;
    if(!log?.ensureSavedLessonForClasswork)throw Error('Refresh Teachers to enable automatic Lesson Log saving.');
    const names={word:'Word Genius',sentence:'Sentence Genius',grammar:'Grammar Genius',writing:'Writing Genius',talking:'Free Talking Genius'};
    const summary='Online classwork: '+[...new Set(payload.p_activities.map(x=>x.title+' · '+(names[x.app]||x.app)))].join(' / ');
    const saved=await log.ensureSavedLessonForClasswork(ctx,summary);
    if(saved.classId!==ctx.classId||saved.book!==ctx.book||saved.date!==ctx.date||!saved.lessonId)throw Error('Original lesson could not be saved.');
    payload.p_targets={...payload.p_targets,lesson_id:saved.lessonId};
   }
   if(turn!==epoch||sub(jwt())!==who)return;
   const result=await rpc(jwt(),action,payload);
   if(turn!==epoch||sub(jwt())!==who)return;
   updateState(result);
   if(action==='start'&&current)startRequest=null;
   if(!eligible)notice('This private test is not available for this account.',true);
   else if(action==='start'&&current)notice('Classwork is open for '+(real?ctx.className:'A and B')+'.');
   else if(action==='end'&&!current)notice('Class ended. Students return to their normal menu.');
   else if(action==='transfer'&&last?.transferred){
    if(lesson){
     const link=result.lesson_link;
     if(link?.lesson_id!==lesson.lessonId||!link.package_id||!link.summary)throw Error('Homework may be published, but the Lesson Log link was not confirmed. Refresh and use Link existing homework to retry.');
     try{
      const saved=await window.parent.WillenaLessonLog.linkOnlineHomework(lesson,link.summary,link.package_id);
      if(saved?.lessonId!==lesson.lessonId)throw Error('Could not confirm the Lesson Log display.');
      notice('Homework is published and saved in the Lesson Log. Each student keeps their progress.');
     }catch(_){notice('Homework was published and linked. Reopen the Lesson Log to see the saved summary.',true)}
    }else notice('Classwork ended and is now in Homework. Each student keeps their progress. No Lesson Log entry was selected.');
   }
   else notice('The session changed. Refresh to check its current status.',true);
  }catch(e){if(turn===epoch)notice(e.message||'Could not update Classwork.',true)}
  finally{pending=false;controls()}
 }
 if(!page)window.addEventListener('message',event=>{
  if(event.origin===location.origin&&drawer&&event.source===drawer.frame.contentWindow&&event.data?.type==='willena:classwork-drawer-close')drawer.close();
 });
 if(page){
  const form=$('classworkStartForm');
  form.addEventListener('change',event=>{
   const input=event.target;
   if(input===form.elements.unit){prefillTurn++;$('classworkUnitHint').textContent='';}
   if(input.name==='app'&&input.checked&&['word_spelling','word_coach'].includes(input.value)){
    const variant=input.value==='word_spelling'?'word_coach':'word_spelling';
    const other=form.querySelector('input[name="app"][value="'+variant+'"]');
    if(other)other.checked=false;
   }
   updateAppModes(form);updateWritingFields(form);startRequest=null;controls();
  });
  form.addEventListener('input',event=>{if(event.target.name?.startsWith('writing_')){startRequest=null;controls()}});
  updateAppModes(form);updateWritingFields(form);if(embedded)void prefillClassworkUnit(form);
  form.addEventListener('submit',event=>{
   event.preventDefault();
   if(!canStart())return;
   const values=new FormData(form),unit=isTestLesson()?Number(values.get('unit')):String(values.get('unit')||'');
   const writing=writingSelection(form);
   if(values.getAll('app').length&&!unitValid(unit)){notice('Choose a unit for the selected activities.',true);return}
   if(!validWriting(writing)){notice('Add a title and prompt for each writing activity.',true);return}
   const p_activities=[...buildActivities(values.getAll('app'),unit),...writing];
   if(!p_activities.length)return;
   startRequest ||= crypto.randomUUID();
   void mutate('start',{p_session:startRequest,p_activities});
  });
  $('classworkEnd').addEventListener('click',()=>{if(current)void mutate('end',{p_session:current.id})});
  $('classworkRefresh').addEventListener('click',refresh);
  $('classworkRosterRefresh')?.addEventListener('click',refresh);
  if($('classworkDue')){
   const due=$('classworkDue');
   due.value=new Date(Date.now()+33*3600000).toISOString().slice(0,10)+'T18:00';
   $('classworkTransferForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(!transferAvailable())return;
    let lesson;try{lesson=selectedSavedLesson()}catch(error){notice(error.message,true);return}
    const deadline=last.transferred?null:new Date(due.value+':00+09:00');
    if(!last.transferred&&(!Number.isFinite(+deadline)||deadline<=new Date())){notice('Choose a future homework deadline (Korea time).',true);return}
    if(!confirm(last.transferred?'Link the homework already assigned to this saved lesson?':current?'End class and give the remaining work as homework?':'Give the remaining classwork as homework?'))return;
    const payload={p_session:last.id};
    if(deadline)payload.p_due_at=deadline.toISOString();
    if(lesson)payload.p_targets={lesson_id:lesson.lessonId};
    void mutate('transfer',payload,lesson);
   });
  }
  if(embedded){
   document.body.classList.add('embedded');
   document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)window.parent.postMessage({type:'willena:classwork-drawer-close'},location.origin)});
   window.addEventListener('message',event=>{if(event.origin===location.origin&&event.source===window.parent&&event.data?.type==='willena:classwork-drawer-open'){void prefillClassworkUnit(form);void refresh()}});
  }
  setInterval(()=>{if(rosterVisible()&&eligible)void refresh()},12000);
 }
 ['auth:changed','auth:refreshed','pageshow','focus'].forEach(event=>window.addEventListener(event,refresh));
 window.addEventListener('storage',e=>{if(e.key==='sb_access_token'||e.key===null)void refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
 void refresh();setTimeout(refresh,1200);
})();
