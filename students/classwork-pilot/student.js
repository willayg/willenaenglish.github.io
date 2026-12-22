(() => {
  'use strict';
  const studentHashes = new Set(['52b288fef7813fa39f278d23ea4bd5f5a425f160988621a2464dacd0d0e61ef7','1ac550d6285c21dfcb30c3be627739b23035d9d85b754a1ab5e296287a661767']);
  const base = '/students/classwork-pilot/';
  const normal = '/students/dashboard?home=map';
  const paths = {word:'/students/vocab-study/',sentence:'/students/sentence-genius/',grammar:'/students/grammar-books/',writing:'/students/writing-genius/',talking:'/students/free-talking-genius/'};
  const labels = {word:'Word Genius',sentence:'Sentence Genius',grammar:'Grammar Genius',writing:'Writing Genius',talking:'Free Talking Genius'};
  const icons = {word:'/students/assets/icons/word-genius.svg?v=20260927-1',sentence:'/students/assets/icons/sentence-genius.svg?v=20261025-sentence-path-1',writing:'/students/assets/icons/writing-genius.svg',talking:'/students/assets/icons/free-talking-bunny-fox.svg'};
  const bookId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  const rpc = 'https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/classwork_pilot_v2';
  const key = 'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
  const inClass = /^\/students\/classwork-pilot(?:\/index\.html|\/)?$/.test(location.pathname);
  const panel = document.getElementById('classwork');
  const stage = document.getElementById('classworkStage');
  const pending = document.getElementById('classworkStatus');
  let auth = '', known = null, request = null, previousCheck = 0, timer, expiry, current = null, frame = null, isPilot=false;
  let fingerprint = '', currentActivity = '', currentMode='', leaving = false, generation = 0, returning=false, frameWasGame=false;
  let presenceInFlight=false, presenceLast=0, presenceInteraction=Date.now();
  function presenceSession(){
    try {
      let id=sessionStorage.getItem('willena:presence:session');
      if(!bookId.test(id||'')){
        id=crypto.randomUUID();
        sessionStorage.setItem('willena:presence:session',id);
      }
      return id;
    } catch {return null;}
  }
  async function showLandingPresence(force=false){
    if(!inClass||!current||known!==true||leaving||frame||document.hidden||presenceInFlight||(!force&&Date.now()-presenceLast<29000))return;
    const id=presenceSession();
    if(!id)return;
    presenceInFlight=true;
    presenceLast=Date.now();
    try{
      await fetch('/api/live-presence/heartbeat',{method:'POST',credentials:'same-origin',cache:'no-store',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({session_id:id,app:'dashboard',book:'',unit:'',activity:'Classwork · choosing activity',assignment_id:null,assignment_match:false,entered_via_homework:false,last_interaction_age_ms:Math.min(Date.now()-presenceInteraction,3600000)})});
    }catch{}finally{presenceInFlight=false;}
  }
  const accessToken = () => {try{return window.WillenaAPI?.getLocalAccessToken?.() || localStorage.getItem('sb_access_token') || ''}catch{return ''}};
  function subject(token) {
    try {
      const raw=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
      return String(JSON.parse(atob(raw)).sub || '');
    } catch {return '';}
  }
  async function eligible(uid) {
    if (!uid) return false;
    isPilot=false;
    if(window.crypto?.subtle){
      const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid)));
      isPilot=studentHashes.has(Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join(''));
    }
    // The server verifies approved student and active class membership.
    return true;
  }
  const cadence=()=>isPilot?(inClass?7000:12500):(inClass?15000:30000);
  function route(activity) {
    if (!Object.prototype.hasOwnProperty.call(paths,activity?.app) || typeof activity.href !== 'string' || !activity.href.startsWith('/students/')) return null;
    try {
      const url=new URL(activity.href,location.origin);
      if(url.origin!==location.origin || url.pathname!==paths[activity.app] || url.hash) return null;
      if(bookId.test(String(activity.id||''))&&url.searchParams.get('pilot_homework')===activity.id){
        const n=Array.from(url.searchParams).length;
        if(activity.app==='writing'||activity.app==='talking')return n===1?url:null;
        if(activity.app==='word')return n===2&&url.searchParams.get('open')==='wordtest'?url:null;
        if(activity.app==='sentence')return n===2&&url.searchParams.get('homework')===activity.id?url:null;
        return n===3&&url.searchParams.get('homework')===activity.id&&bookId.test(url.searchParams.get('book')||'')?url:null;
      }
      if(activity.app==='writing'||activity.app==='talking')return null;
      if(Array.from(url.searchParams).length!==2 || !bookId.test(url.searchParams.get('book')||''))return null;
      const unit=url.searchParams.get('unit')||'';
      if(activity.app==='grammar'?!/^(?:[1-9]|1[01])$/.test(unit):!bookId.test(unit))return null;
      return url;
    } catch {return null;}
  }
  function renderStatus(message,failed=false) {
    if(!pending)return;
    pending.hidden=!message;
    pending.querySelector('p').textContent=message||'';
    pending.querySelector('button').hidden=!failed;
  }
  function clearFrame() {
    currentActivity='';currentMode='';returning=false;frameWasGame=false;
    if(frame){frame.remove();frame=null}
    if(stage){stage.hidden=true;const b=document.getElementById('classworkBack');if(b){b.disabled=false;b.textContent='← 수업 활동으로 돌아가기'}}
    document.documentElement.classList.remove('classwork-exercise');
  }
  const handoffKey='willena:classwork:recently-ended:v1';
  function readHandoff(uid){
    try{
      const x=JSON.parse(sessionStorage.getItem(handoffKey)||'null');
      if(x?.uid===uid&&Number.isFinite(x.until)&&x.until>Date.now()&&Array.isArray(x.ids)&&x.ids.length&&x.ids.length<=9&&x.ids.every(id=>bookId.test(id)))return x;
      sessionStorage.removeItem(handoffKey);
    }catch(_){}
    return null;
  }
  function rememberHandoff(uid,session){
    const ids=(session?.activities||[]).filter(a=>route(a)&&bookId.test(a.id||'')).map(a=>a.id).slice(0,9);
    if(!ids.length)return null;
    const ended={uid,ids,until:Date.now()+120000};
    try{sessionStorage.setItem(handoffKey,JSON.stringify(ended))}catch(_){}
    return ended;
  }
  function forgetHandoff(){try{sessionStorage.removeItem(handoffKey)}catch(_){}}
  async function isAssignedHomework(ended,token){
    if(!ended)return false;
    const c=new AbortController();
    const kill=setTimeout(()=>c.abort(),2600);
    try{
      const resp=await fetch(rpc.replace(/classwork_pilot_v2$/,'homework_pilot_v1'),{method:'POST',cache:'no-store',credentials:'omit',signal:c.signal,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_action:'summary'})});
      if(!resp.ok)return false;
      const d=await resp.json();
      return d.allowed===true&&d.kind==='student'&&Array.isArray(d.packages)&&d.packages.some(p=>p.state==='published'&&Array.isArray(p.recipients)&&p.recipients.some(r=>!r.excused_at&&Array.isArray(r.activities)&&r.activities.some(a=>ended.ids.includes(a.id)&&(!Number(a.progress?.total)||Number(a.progress?.done)<Number(a.progress?.total)))));
    }catch(_){return false}
    finally{clearTimeout(kill)}
  }
  function goNormal(destination=normal) {
    if(leaving)return;
    leaving=true;
    clearTimeout(timer);clearTimeout(expiry);clearFrame();
    if(panel)panel.hidden=true;
    location.replace(destination);
  }
  function cardSelection() {
    try{return new URLSearchParams(location.hash.slice(1)).get('activity')||''}catch{return ''}
  }
  async function returnToCards({alreadyExited=false}={}){
    if(leaving||returning||!frame)return;
    const existing=frame, id=currentActivity, mode=currentMode, control=document.getElementById('classworkBack');
    returning=true;control.disabled=true;control.textContent='저장 확인 중…';
    let safe=true,timer;
    if(!alreadyExited){
      try{
        const w=existing.contentWindow,flush=w?.WillenaHomeworkFlush||w?.WillenaClassworkFlushWriting;
        if(typeof flush==='function'){
          const result=await Promise.race([Promise.resolve(flush()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('saving')),8000)})]);
          safe=result!==false;
        }
      }catch(_){safe=false}finally{clearTimeout(timer)}
    }
    if(frame!==existing||leaving)return;
    returning=false;control.disabled=false;control.textContent='← 수업 활동으로 돌아가기';
    if(!safe){
      control.textContent='← 수업 활동 · 다시 시도';
      history.replaceState(null,'',base+'#activity='+encodeURIComponent(id)+(mode?'&step='+encodeURIComponent(mode):''));
      return;
    }
    showCards();void check(true);
  }
  function handleHistory(){
    if(frame&&(cardSelection()!==currentActivity||(new URLSearchParams(location.hash.slice(1)).get('step')||'')!==currentMode)){void returnToCards();return}
    renderView();
  }
  function watchChildBack(iframe,w){
    const leave=event=>{
      if(frame!==iframe||leaving)return;
      event.stopImmediatePropagation?.();void returnToCards();
    };
    w.addEventListener('popstate',leave,true);
    w.addEventListener('pageshow',event=>{if(event.persisted)leave(event)},true);
    try{
      const state=w.history.state||{};
      if(!state.willenaClassworkChildEntry)w.history.pushState({...state,willenaClassworkChildEntry:true},'');
    }catch(_){}
  }
  function showCards() {
    if(location.hash){history.replaceState(null,'',base);renderView()}
    else renderView();
  }
  function watchExercise(iframe,assigned) {
    try {
      const w=iframe.contentWindow, doc=iframe.contentDocument, url=new URL(w.location.href);
      if(url.href==='about:blank')return;
      const pathKey=u=>u.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
      const matchingGame=(u,a)=>u.origin===location.origin&&u.searchParams.get('pilot_homework')===String(a?.id||'')&&bookId.test(u.searchParams.get('book')||'')&&bookId.test(u.searchParams.get('unit')||'')&&!u.hash&&((a?.app==='word'&&['/students/bunny-fox/caves/','/students/bunny-fox/spelling/'].includes(pathKey(u)))||(a?.app==='sentence'&&pathKey(u)==='/students/bunny-fox/'));
      const active=current?.activities?.find(a=>String(a.id)===currentActivity);
      const isGame=matchingGame(url,active);
      if(url.origin!==location.origin || (pathKey(url)!==pathKey(assigned)&&!isGame)||(frameWasGame&&!isGame)){void returnToCards({alreadyExited:true});return}
      frameWasGame=isGame;
      if(w.performance?.getEntriesByType?.('navigation')?.[0]?.type==='back_forward'){void returnToCards();return}
      watchChildBack(iframe,w);
      const activity=current?.activities?.find(a=>String(a.id)===currentActivity);
      if(bookId.test(activity?.id||'') && url.searchParams.get('pilot_homework')===activity.id){
        const presence=w.WillenaPresence;
        if(presence){
          presence.setActivity({assignment_id:activity.id});
          presence.refresh();
        }
      }
      doc.addEventListener('click',event=>{
        const control=event.target?.closest?.('a[href],button,[role=menuitem], [role=button]');
        if(!control)return;
        const raw=control.getAttribute('href');
        const href=raw&&new URL(raw,url.href);
        const label=String(control.getAttribute('aria-label')||control.textContent||'').trim().replace(/^[^\p{L}\p{N}]+/u,'');
        const explicitExit=control.matches('#vocabWordTestBack,#vocabBookBack,#vocabSessionHome,#vocabStudyClose,#vocabDone,#vocabSpellingTestDone,#vocabSpellingDone,#vocabSpeakingDone,#bookBack,#sessionBack,#sessionHome,#sentenceFinishBack,#grammarBookBack,#grammarRoundBack,#grammarSessionHome,#grammarResultBack,#grammarResultHome,#grammarHomeworkIdentity button');
        const isExit=explicitExit||control.dataset.classworkBack==='true'||(href&&(!['#',''].includes(raw))&&(href.origin!==location.origin||(pathKey(href)!==pathKey(assigned)&&!matchingGame(href,active))))
          || /^(?:Home|홈|다른 교재|다른 단원|모든 교재 보기|모든 단원 보기|View all)(?:\s|$)/iu.test(label);
        if(isExit && !/로그아웃|logout/iu.test(label)){event.preventDefault();event.stopImmediatePropagation();void returnToCards()}
      },true);
    }catch{void returnToCards({alreadyExited:true})}
  }
  // Completed classwork should not lock students on the activity list.
  function finishedSession(session) {
    const activities=session?.activities;
    return Array.isArray(activities)&&activities.length>0&&activities.every(a=>{
      const total=Number(a.progress?.total),done=Number(a.progress?.done);
      return Number.isFinite(total)&&total>0&&Number.isFinite(done)&&done>=total;
    });
  }
  function renderView() {
    if(!panel||!current||returning&&frame) return;
    const home=document.getElementById('classworkHome');
    if(home)home.hidden=!finishedSession(current);
    const chosen=cardSelection(), activity=current.activities.find(a=>String(a.id)===chosen), url=route(activity);
    const requested=new URLSearchParams(location.hash.slice(1)).get('step')||'';
    const step=(url?.searchParams.get('pilot_homework')===chosen?window.WillenaAssignmentSteps?.steps(activity)||[]:[]).find(s=>s.mode===requested&&!s.done);
    const mode=step?.mode||(frame&&currentActivity===chosen&&currentMode===requested?requested:'');
    if(url&&mode)url.searchParams.set('practice_step',mode);
    if(!url){const wasInExercise=!!frame;clearFrame();panel.hidden=false;void showLandingPresence(wasInExercise);return}
    if(!frame&&activity.progress?.available===false){showCards();return}
    if(!frame&&Number(activity.progress?.total)>0&&Number(activity.progress?.done)>=Number(activity.progress?.total)){showCards();return}
    if(frame&&currentActivity===chosen&&currentMode===mode)return;
    clearFrame();
    currentActivity=chosen;currentMode=mode;
    panel.hidden=true;
    stage.hidden=false;
    stage.querySelector('strong').textContent=String(activity.title||labels[activity.app]);
    document.documentElement.classList.add('classwork-exercise');
    const next=document.createElement('iframe');
    next.title=String(activity.title||labels[activity.app]);
    next.allow='microphone; autoplay; fullscreen';
    next.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms allow-modals');
    frame=next;
    next.addEventListener('load',()=>{if(frame===next) watchExercise(next,url)});
    presenceSession();
    next.src=url.pathname+url.search;
    stage.append(next);
  }
  function applySession(session) {
    const manual=session?.manual_end===true;
    const expires=Date.parse(session?.ends_at);
    if(!session?.id || (!manual && (!Number.isFinite(expires) || expires<=Date.now()))){goNormal();return}
    const sig=JSON.stringify([session.id,manual,session.ends_at,session.teacher_name,session.activities]);
    if(sig===fingerprint)return;
    if(current&&current.id!==session.id){clearFrame();history.replaceState(null,'',base)}
    fingerprint=sig;
    current={...session,activities:Array.isArray(session.activities)?session.activities.filter(a=>Boolean(route(a))):[]};
    clearTimeout(expiry);
    if(!manual) expiry=setTimeout(goNormal,Math.min(2147483647,Math.max(0,expires-Date.now())));
    const holder=document.getElementById('classworkCards');
    const frag=document.createDocumentFragment();
    current.activities.forEach(a=>{
      const total=Math.max(0,Number(a.progress?.total)||0),done=Math.min(total,Math.max(0,Number(a.progress?.done)||0));
      const complete=total>0&&done>=total,blocked=a.progress?.available===false,actionable=!complete&&!blocked;
      const steps=route(a)?.searchParams.get('pilot_homework')===String(a.id)?window.WillenaAssignmentSteps?.steps(a)||[]:[];
      const card=document.createElement(actionable&&!steps.length?'a':'article');card.className='assignment-activity '+a.app;
      if(actionable&&!steps.length)card.href='#activity='+encodeURIComponent(String(a.id));
      const icon=document.createElement('span');icon.className='activity-icon';icon.setAttribute('aria-hidden','true');
      if(icons[a.app]){const img=document.createElement('img');img.alt='';img.src=icons[a.app];icon.append(img)}
      else icon.textContent='G';
      const copied=document.createElement('div');copied.className='activity-copy';
      const line=(value,cls)=>{if(!value)return;const p=document.createElement('span');p.className=cls;p.textContent=value;copied.append(p)};
      line(labels[a.app],'activity-title');
      line(String(a.detail||((a.title===labels[a.app])?'':a.title)||'').trim().replace(/(\bUnit\s+\d+)(?:\s*[:·–—-]\s*.+)$/i,'$1'),'activity-meta');
      const teacher=String(current.teacher_name||'').trim().split(/\s+/)[0];
      line(teacher?(teacher.toLowerCase()==='will'?'William':teacher)+' Teacher':'','activity-meta');
      if(blocked&&!complete)line('Needs teacher','activity-state');
      const ring=document.createElement('span');ring.className='activity-ring';ring.setAttribute('role','img');
      const pct=total?Math.round(100*done/total):0;ring.style.setProperty('--pct',pct+'%');
      ring.setAttribute('aria-label',complete?'Complete: '+done+' of '+total+' done':done+' of '+total+' done');
      const value=document.createElement('span');value.textContent=complete?'✓':pct+'%';value.setAttribute('aria-hidden','true');ring.append(value);
      card.append(icon,copied,ring);
      if(steps.length){const group=document.createElement('div');group.className='assignment-steps';for(const item of steps){
        const enabled=actionable&&!item.done,link=document.createElement(enabled?'a':'span');link.className='assignment-step'+(item.done||complete?' is-done':'');
        if(enabled)link.href='#activity='+encodeURIComponent(String(a.id))+'&step='+encodeURIComponent(item.mode);
        const name=document.createElement('span');name.textContent=item.label;const count=document.createElement('small');count.textContent=item.done||complete?'✓':item.count||(enabled?'›':'—');link.append(name,count);group.append(link);
      }card.append(group)}frag.append(card);
    });
    if(!current.activities.length){const p=document.createElement('p');p.className='classwork-empty';p.textContent='아직 열 수 있는 활동이 없어요. 선생님께 알려 주세요.';frag.append(p)}
    holder.replaceChildren(frag);
    renderStatus('');
    renderView();
  }
  function arm(delay) {
    clearTimeout(timer);
    if(!leaving && known===true) timer=setTimeout(()=>void check(),delay);
  }
  async function check(force=false) {
    if(leaving)return;
    const token=accessToken(), uid=subject(token);
    if(uid!==auth){
      auth=uid;generation++;known=null;previousCheck=0;request=null;clearTimeout(timer);
      if(inClass && current){current=null;fingerprint='';clearFrame();panel.hidden=true;goNormal();return}
    }
    if(document.hidden&&!force){arm(cadence());return}
    if(!uid){if(inClass)goNormal();return}
    const runGeneration=generation;
    if(known===null){
      const allowed=await eligible(uid).catch(()=>false);
      if(uid!==auth||runGeneration!==generation||subject(accessToken())!==uid)return;
      known=allowed;
    }
    if(uid!==auth||runGeneration!==generation||subject(accessToken())!==uid)return;
    if(!known){if(inClass)goNormal();return}
    if(request)return;
    if(!force&&Date.now()-previousCheck<1800){arm(cadence());return}
    previousCheck=Date.now();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),6500);
    request=controller;
    try {
      const response=await fetch(rpc,{method:'POST',cache:'no-store',credentials:'omit',signal:controller.signal,headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}'});
      if(!response.ok)throw Error('Classwork unavailable');
      const data=await response.json();
      if(uid!==auth||runGeneration!==generation||subject(accessToken())!==uid||leaving)return;
      if(data.eligible!==true||data.role!=='student'){
        known=false;
        forgetHandoff();
        if(inClass)goNormal();
        return;
      }
      if(data.active!==true||!data.session){
        if(!inClass&&new URLSearchParams(location.search).get('home')==='homework'){forgetHandoff();return}
        const ended=inClass?rememberHandoff(uid,current):readHandoff(uid);
        if(inClass){clearTimeout(expiry);await flushActiveWriting();if(uid!==auth||runGeneration!==generation||subject(accessToken())!==uid||leaving)return;clearFrame();if(panel)panel.hidden=true}
        const transferred=await isAssignedHomework(ended,token);
        if(uid!==auth||runGeneration!==generation||subject(accessToken())!==uid||leaving)return;
        if(transferred){
          forgetHandoff();
          goNormal('/students/dashboard?home=homework');
        }else if(inClass)goNormal();
        return;
      }
      if(!inClass){forgetHandoff();if(!finishedSession(data.session))clearedDashboard();return}
      applySession(data.session);
      void showLandingPresence();
    }catch{
      if(uid===auth&&runGeneration===generation&&inClass&&!current&&!leaving)renderStatus('수업 활동을 연결할 수 없어요.',true);
    }finally{
      clearTimeout(timeout);
      if(request===controller)request=null;
      if(uid===auth&&runGeneration===generation)arm(cadence());
    }
  }
  function clearedDashboard() {
    leaving=true;clearTimeout(timer);location.replace(base);
  }
  function boot() {
    if(!inClass&&document.documentElement.classList.contains('leaderboard-only'))return;
    if(inClass){
      if(!panel||!stage||!pending)return;
      ['pointerdown','keydown','touchstart'].forEach(type=>addEventListener(type,e=>{if(e.isTrusted)presenceInteraction=Date.now()},{passive:true,capture:true}));
      document.getElementById('classworkHome')?.addEventListener('click',()=>{if(finishedSession(current))goNormal()});
      document.getElementById('classworkBack').addEventListener('click',()=>void returnToCards());
      addEventListener('message',event=>{
        if(event.origin!==location.origin||!frame||event.source!==frame.contentWindow)return;
        const active=current?.activities?.find(a=>a.id===currentActivity);
        if(!leaving&&((active?.app==='writing'&&event.data?.type==='willena:classwork-writing-back')||
          (active?.app==='talking'&&event.data?.type==='willena:classwork-talking-back')))showCards();
      });
      pending.querySelector('button').addEventListener('click',()=>void check(true));
      addEventListener('hashchange',handleHistory);
      addEventListener('popstate',handleHistory);
    }
    const refresh=()=>void check();
    const authChange=()=>void check(true);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    addEventListener('pageshow',refresh);
    addEventListener('focus',refresh);
    addEventListener('auth:changed',authChange);
    addEventListener('auth:refreshed',refresh);
    addEventListener('storage',e=>{if(e.key==='sb_access_token'||e.key===null)authChange()});
    refresh();
    if(!inClass) setTimeout(refresh,1300);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();
