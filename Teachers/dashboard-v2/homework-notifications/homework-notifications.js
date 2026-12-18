/* Shared unread-completion state: sidebar, class buttons, and existing homework cards. */
(()=>{'use strict';
 const state={items:new Map(),reviewed:new Set(),ready:false,refreshing:false,complete:false,teacherId:null};
 const api=()=>window.WillenaHomeworkNotificationAPI;
 const highlighted=new WeakMap();
 let clearing=false,clearError='',lastRefresh=0,retryAt=0,failures=0;
 const isOwn=x=>String(x.createdBy)===String(state.teacherId);
 const forTone=(items,tone)=>items.filter(x=>tone==='red'?isOwn(x):!isOwn(x));
 function renderClearControls(unread){
  document.querySelectorAll('.cc-mission-toolbar').forEach(toolbar=>{
   let controls=toolbar.querySelector('.whn-clear-controls');
   if(!controls){controls=document.createElement('div');controls.className='whn-clear-controls';controls.style.cssText='display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;margin-left:auto';
    for(const tone of ['amber','red']){const b=document.createElement('button');b.type='button';b.className='cc-btn';b.dataset.whnClear=tone;b.style.color=tone==='red'?'#b91c1c':'#a65305';b.textContent=tone==='red'?'Clear red alerts':'Clear orange alerts';b.addEventListener('click',()=>void clearTone(tone));controls.appendChild(b)}
    const load=document.createElement('button');load.type='button';load.className='cc-btn';load.dataset.whnLoad='1';load.textContent='Load all alerts';load.addEventListener('click',()=>void refresh({force:true}));controls.appendChild(load);
     const status=document.createElement('span');status.setAttribute('role','status');status.style.cssText='font-size:12px;color:#a22';controls.appendChild(status);toolbar.insertBefore(controls,toolbar.querySelector('#ccMissionRefresh'));
   }
   controls.querySelectorAll('[data-whn-clear]').forEach(b=>{const count=forTone(unread,b.dataset.whnClear).length;b.disabled=clearing||state.refreshing||!state.ready||!state.complete||!state.teacherId||!count;b.hidden=!count&&!clearing;b.title='Mark '+count+' alerts as read across all classes'});
   const load=controls.querySelector('[data-whn-load]');if(load){load.hidden=state.complete;load.disabled=state.refreshing||clearing;}
   const status=controls.querySelector('[role=status]');const message=clearing?'Clearing alerts…':clearError;if(status.textContent!==message)status.textContent=message;
  });
 }
 async function clearTone(tone){
  if(clearing||state.refreshing||!state.ready||!state.complete||!state.teacherId||!['red','amber'].includes(tone))return;
  const entries=forTone(pending(),tone);if(!entries.length)return;
  clearing=true;clearError='';render();
  try{let failed=0;for(let i=0;i<entries.length;i+=12){failed+=await acknowledgeMany(entries.slice(i,i+12));}if(failed)clearError=failed+' alerts could not be cleared. Try again.';}
  catch(error){clearError='Could not clear alerts. Try again.';console.warn('[Homework Notifications] Clear failed',error)}
  finally{clearing=false;render();notifyBell()}
 }
 function paint(details,ids){details.querySelectorAll('.ghc-student-row').forEach(row=>{const id=row.querySelector('[data-jelly-id]')?.dataset.jellyId;row.classList.toggle('whn-new-student',Boolean(id&&ids.has(id)))});}
 function clearHighlights(details){highlighted.delete(details);paint(details,new Set())}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pending=()=>[...state.items.values()].filter(x=>!state.reviewed.has(x.key));
 // The header bell consumes this same per-teacher unread state. It never
 // acknowledges items merely because the bell was opened.
 const ownUnread=()=>!state.ready||!state.teacherId?null:
  forTone(pending(),'red');
 const notifyBell=()=>window.dispatchEvent(new CustomEvent('willena:teacher-homework-unread-change',{
  detail:{teacherId:state.teacherId,items:ownUnread()}
 }));

 const badge=(node,count,nav=false,tone='red')=>{if(!node)return;let b=[...node.children].find(el=>el.classList?.contains('whn-badge')&&el.dataset.whnTone===tone);if(!count){b?.remove();return}if(!b){b=document.createElement('span');b.className='whn-badge whn-'+tone+(nav?' whn-nav-badge':'');b.dataset.whnTone=tone;b.setAttribute('aria-label','Unread homework completions');node.appendChild(b)}{const label=count>99?'99+':String(count);if(b.textContent!==label)b.textContent=label}};
 function render(){
  const unread=pending(),byClass=new Map(),byAssignment=new Map();
  const counts=(items)=>({red:forTone(items,'red').length,amber:forTone(items,'amber').length});
  renderClearControls(unread);
  for(const x of unread){const cls=x.className.trim().toLowerCase();byClass.set(cls,(byClass.get(cls)||[]).concat(x));byAssignment.set(x.assignmentId,(byAssignment.get(x.assignmentId)||[]).concat(x));}
  const paintBadges=(el,items,nav=false)=>{const n=counts(items);badge(el,n.red,nav,'red');badge(el,n.amber,nav,'amber')};
  document.querySelectorAll('.rail .nav[data-view="assignments"],.mobile-tabs .mobile-tab[data-view="assignments"]').forEach(el=>paintBadges(el,unread,true));
  document.querySelectorAll('.cc-assignment-class-tabs [data-cc-switch-class]').forEach(el=>paintBadges(el,byClass.get((el.dataset.ccSwitchClass||'').trim().toLowerCase())||[]));
  document.querySelectorAll('[data-genius-card^="class-mission-"]').forEach(card=>{
   const assignmentId=card.dataset.geniusCard.slice('class-mission-'.length),items=byAssignment.get(assignmentId)||[];
   const details=card.querySelector('.ghc-details'),summary=details?.querySelector('summary');
   if(!details||!summary)return;
   paintBadges(summary,items);
   if(details.open&&highlighted.has(details))paint(details,highlighted.get(details));
   // The student progress dropdown is the acknowledgement action, not card viewing.
   // Keep the listener attached to this details element through ordinary badge redraws.
   if(!details.dataset.whnBound){
    details.dataset.whnBound='1';
    details.addEventListener('toggle',()=>{
     if(!details.open){clearHighlights(details);return;}
     const unread=pending().filter(x=>x.assignmentId===assignmentId);
     const ids=new Set(unread.map(x=>String(x.studentId)));
     highlighted.set(details,ids);
     paint(details,ids);
     if(unread.length)void acknowledgeMany(unread);
    });
   }
   // Remove the previous review panel, including any old Mark reviewed controls.
   card.querySelector(':scope > .whn-review-panel')?.remove();
  });
 }
 async function acknowledgeMany(entries){
  if(!entries.length)return 0;
  // Persist every student's acknowledgement independently; a failed write remains unread.
  const outcomes=await Promise.allSettled(entries.map(entry=>api().acknowledge(entry)));
  let failed=0;
  outcomes.forEach((outcome,index)=>{if(outcome.status==='fulfilled')state.reviewed.add(entries[index].key);else{failed++;console.warn('[Homework Notifications] Save failed',outcome.reason)}});
  render();notifyBell();
  if(failed)console.warn('[Homework Notifications] '+failed+' completion acknowledgement(s) could not be saved');
  return failed;
 }
 async function sync(){try{const teacherId=await api().identity();if(state.teacherId&&state.teacherId!==teacherId){state.items.clear();state.reviewed.clear();state.ready=false;state.complete=false;lastRefresh=0;}state.teacherId=teacherId;const rows=await api().list();state.reviewed=new Set((rows||[]).map(r=>r.completion_key));state.ready=true;render();notifyBell();return true}catch(error){console.warn('[Homework Notifications] Acknowledgements unavailable',error);return false}}
 function receive(items,{complete=false,errors=[]}={}){if(!Array.isArray(items))return;if(complete){if(errors.length){console.warn('[Homework Notifications] Incomplete progress snapshot',errors);return}state.items.clear();state.complete=true}for(const item of items){if(item.key&&item.assignmentId&&item.studentId)state.items.set(item.key,item)}render();notifyBell()}
 async function refresh({force=false}={}){
   const now=Date.now();
   if(state.refreshing||clearing||document.hidden||now<retryAt||(!force&&lastRefresh&&now-lastRefresh<120000))return;
   state.refreshing=true;render();
   try{
    if(!await sync())throw Error('Could not load alert acknowledgements');
    if(!await window.UniversalAssignmentTracker?.loadCompletionSnapshot?.())throw Error('Some progress sources are unavailable');
    lastRefresh=Date.now();failures=0;retryAt=lastRefresh+5000;clearError='';
   }catch(error){
    failures++;retryAt=Date.now()+Math.min(180000,15000*2**(failures-1));
    clearError='Could not refresh all alerts. Try again shortly.';
    console.warn('[Homework Notifications] Refresh failed',error);
   }finally{state.refreshing=false;render()}
  }
 const observer=new MutationObserver(()=>{if(state.ready||state.items.size)requestAnimationFrame(render)});
 // Academy-wide completion data is read only when requested, not on idle/focus.
 function start(){observer.observe(document.body,{subtree:true,childList:true});void sync()}
 window.WillenaHomeworkNotifications={receive,refresh,render,getOwnUnread:ownUnread};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();