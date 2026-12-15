(function(){
 'use strict';
 const base='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/classwork_pilot_v1';
 const key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
 const ownerHash='6433e736a9f9169ee0225f16e322b6baeaf61f5ed55e8225fb1225b13d3cb305';
 const $=id=>document.getElementById(id);
 const page=$('classworkOwnerPage');
 function jwt(){try{return window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||''}catch(_){return ''}}
 function sub(token){try{const part=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(part)).sub||''}catch(_){return ''}}
 const embedded=!!page&&window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
 let drawer=null;
 let identity='',eligible=false,current=null,pending=false,loading=false,epoch=0,startRequest=null;
 const hashCache=new Map();
 function hash(s){
  if(!hashCache.has(s))hashCache.set(s,crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(buffer=>Array.from(new Uint8Array(buffer),x=>x.toString(16).padStart(2,'0')).join('')));
  return hashCache.get(s);
 }
 async function rpc(token,p_action,payload={}){
  const r=await fetch(base,{method:'POST',cache:'no-store',credentials:'omit',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_action,...payload})});
  if(!r.ok)throw new Error(r.status===401||r.status===403?'Teacher sign-in is required.':'Could not reach Classwork. Refresh and try again.');
  return r.json();
 }
 function notice(text,error=false){if(page){const el=$('classworkStatus');el.textContent=text;el.classList.toggle('error',!!error)}}
 let launcher=null,launcherObserver=null;
 function slot(){
  if(!eligible){launcherObserver?.disconnect();launcherObserver=null;launcher?.remove();launcher=null;drawer?.dialog.remove();drawer=null;return}
  const anchor=$('view-lesson-log');if(!anchor)return;
  if(!launcherObserver){launcherObserver=new MutationObserver(slot);launcherObserver.observe(anchor,{childList:true,subtree:true})}
  if(!launcher){
  const link=document.createElement('a');link.id='willenaPrivateClassworkLink';link.href='/Teachers/classwork-pilot/';
  link.addEventListener('click',event=>{
   if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   if(!eligible||sub(jwt())!==identity){event.preventDefault();void refresh();return}
   if(!window.WillenaLessonDrawer)return;
   event.preventDefault();
   if(!drawer)drawer=window.WillenaLessonDrawer.create({id:'privateClassworkDrawer',title:'Classwork · A & B',frameTitle:'Private Classwork controls for A and B',url:'/Teachers/classwork-pilot/?embedded=1&v=20261215-cw-drawer1',opener:link});
   if(!drawer.dialog.open){drawer.dialog.showModal();drawer.frame.contentWindow?.postMessage({type:'willena:classwork-drawer-open'},location.origin)}
  });
  link.textContent='Classwork pilot · A & B →';
  link.style.cssText='display:block;width:fit-content;margin:10px 12px;padding:8px 12px;border:1px solid #a4d5d8;border-radius:9px;background:#eaf8f8;color:#155f68;font:700 13px system-ui;text-decoration:none;cursor:pointer';
  launcher=link;
  }
  const homework=$('privateHomeworkPilotLink');
  const stack=homework?.tagName==='DIV'&&homework.firstElementChild?.tagName==='BUTTON'&&anchor.contains(homework)?homework:null;
  if(stack){
   if(launcher.parentElement!==stack){launcher.style.margin='0';stack.append(launcher)}
  }else if(launcher.parentElement!==anchor){launcher.style.margin='10px 12px';anchor.prepend(launcher)}
 }
 function controls(){
  if(!page)return;
  $('classworkStart').disabled=pending||!eligible||!$('classworkStartForm').querySelector('input[name="app"]:checked');
  $('classworkEnd').disabled=pending||!eligible||!current;
  $('classworkRefresh').disabled=pending;
 }
 function render(){
  if(!page){slot();return}
  const active=eligible&&!!current;
  $('classworkPrivateTag').hidden=!eligible;
  $('classworkIntro').hidden=!eligible;
  $('classworkInactive').hidden=!eligible||active;
  $('classworkActive').hidden=!active;
  if(active){
   $('classworkEndTime').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(current.ends_at))+' KST';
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
  eligible=data?.eligible===true&&data.role==='teacher';
  current=eligible&&data.active===true&&data.session?.id?data.session:null;
  render();
 }
 async function refresh(){
  const token=jwt(),who=sub(token);
  if(who!==identity){identity=who;epoch++;eligible=false;current=null;render()}
  if(pending||loading)return;
  const turn=epoch;
  if(!who){notice('Sign in as the pilot owner to use Classwork.');return}
  loading=true;
  try{
   if(await hash(who)!==ownerHash){notice('This private test is not available for this account.');return}
   if(turn!==epoch||sub(jwt())!==who)return;
   const before=!!current;
   const result=await rpc(token,'state');
   if(turn!==epoch||sub(jwt())!==who)return;
   updateState(result);
   if(!eligible)notice('This private test is not available for this account.');
   else if(before&&!current)notice('Class ended. Students return to their normal menu.');
   else if($('classworkStatus')?.textContent==='Checking access…'||$('classworkStatus')?.classList.contains('error'))notice('');
  }catch(e){if(turn===epoch)notice(e.message||'Could not check Classwork.',true)}
  finally{loading=false;if(turn!==epoch&&!pending&&sub(jwt())!==who)void refresh()}
 }
 async function mutate(action,payload){
  if(!eligible||pending||!identity||sub(jwt())!==identity)return;
  const who=identity,turn=++epoch;
  pending=true;controls();
  notice(action==='start'?'Starting classwork…':'Ending classwork…');
  try{
   const result=await rpc(jwt(),action,payload);
   if(turn!==epoch||sub(jwt())!==who)return;
   updateState(result);
   if(action==='start'&&current)startRequest=null;
   if(!eligible)notice('This private test is not available for this account.',true);
   else if(action==='start'&&current)notice('Classwork is open for A and B.');
   else if(action==='end'&&!current)notice('Class ended. Students return to their normal menu.');
   else notice('The session changed. Refresh to check its current status.',true);
  }catch(e){if(turn===epoch)notice(e.message||'Could not update Classwork.',true)}
  finally{pending=false;controls()}
 }
 if(!page)window.addEventListener('message',event=>{
  if(event.origin===location.origin&&drawer&&event.source===drawer.frame.contentWindow&&event.data?.type==='willena:classwork-drawer-close')drawer.close();
 });
 if(page){
  const form=$('classworkStartForm');
  form.addEventListener('change',()=>{startRequest=null;controls()});
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const values=new FormData(form),unit=Number(values.get('unit'));
   const p_activities=values.getAll('app').map(app=>({app,unit}));
   if(!p_activities.length)return;
   startRequest ||= crypto.randomUUID();
   void mutate('start',{p_session:startRequest,p_activities,p_end_minutes:Number(values.get('minutes'))});
  });
  $('classworkEnd').addEventListener('click',()=>{if(current)void mutate('end',{p_session:current.id})});
  $('classworkRefresh').addEventListener('click',refresh);
  if(embedded){
   document.body.classList.add('embedded');
   document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)window.parent.postMessage({type:'willena:classwork-drawer-close'},location.origin)});
   window.addEventListener('message',event=>{if(event.origin===location.origin&&event.source===window.parent&&event.data?.type==='willena:classwork-drawer-open')void refresh()});
  }
  setInterval(()=>{if(current&&!document.hidden&&(!embedded||window.frameElement?.closest('dialog')?.open))void refresh()},12000);
 }
 ['auth:changed','auth:refreshed','pageshow','focus'].forEach(event=>window.addEventListener(event,refresh));
 window.addEventListener('storage',e=>{if(e.key==='sb_access_token'||e.key===null)void refresh()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh()});
 void refresh();setTimeout(refresh,1200);
})();