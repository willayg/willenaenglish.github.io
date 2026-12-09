/* Shared homework recipient control. Class-wide is the default; targeted mode never silently falls back to class-wide. */
(()=>{'use strict';
const pickers=new WeakMap();
const OP='https://fiieuiktlsivwfgyivai.supabase.co';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const token=()=>window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
async function roster(cls){
 const call=t=>fetch(OP+'/rest/v1/rpc/teacher_class_student_roster_v1',{method:'POST',cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({p_class:cls})});
 let res=await call(token());
 if(res.status===401){
  const path='/.netlify/functions/supabase_auth?action=refresh';
  const r=await (window.WillenaAPI?.fetch?window.WillenaAPI.fetch(path,{credentials:'include'}):fetch(path,{credentials:'include'}));
  const auth=await r.json().catch(()=>({}));
  if(r.ok&&auth.access_token){window.WillenaAPI?.setLocalTokens?.(auth.access_token,auth.refresh_token||'');res=await call(auth.access_token)}
 }
 const rows=await res.json().catch(()=>null);
 if(!res.ok||!Array.isArray(rows))throw Error('Could not load students ('+res.status+').');
 const byId=new Map();
 for(const row of rows){const id=String(row.id||row.user_id||row.student_id||'').trim();if(id)byId.set(id,{id,name:String(row.english_name||'').trim()||String(row.name||row.korean_name||row.username||'Student'),registered:String(row.registered_name||row.name||''),korean:String(row.korean_name||''),username:String(row.username||'')})}
 return [...byId.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function mount(form,classSelect,{onChange=()=>{}}={}){
 if(!form||!classSelect)throw Error('Recipient selector requires a class field.');
 if(pickers.has(form))return;
 const box=document.createElement('fieldset');box.className='willena-hw-recipient';
 box.innerHTML='<legend>Assign to</legend><div class="whr-scope"><label><input type="radio" value="class" name="whrScope" checked> Entire class</label><label><input type="radio" value="students" name="whrScope"> Selected students</label></div><div class="whr-target" hidden><div class="whr-tools"><input type="search" class="control" placeholder="Find student" aria-label="Find student"><button type="button" class="control" data-whr-all>Select all</button><button type="button" class="control" data-whr-clear>Clear</button></div><div class="whr-list"></div><button type="button" class="control" data-whr-retry hidden>Retry loading</button></div><p class="whr-summary" aria-live="polite"></p>';
 const q=s=>box.querySelector(s),selected=new Set();
 let rows=[],loadedClass='',epoch=0,state='idle',err='';
 const mode=()=>q('input[name="whrScope"]:checked')?.value||'class';
 const search=q('input[type="search"]');
 function render(){
  const isSelected=mode()==='students';q('.whr-target').hidden=!isSelected;
  const list=q('.whr-list');list.replaceChildren();
  const cls=classSelect.value;
  q('[data-whr-all]').disabled=state!=='ready';q('[data-whr-clear]').disabled=state!=='ready';
  q('[data-whr-retry]').hidden=state!=='error';
  if(isSelected){
   if(!cls)list.textContent='Choose a class first.';
   else if(state==='loading')list.textContent='Loading class roster…';
   else if(state==='error')list.textContent=err;
   else if(state==='ready'){
    const term=search.value.trim().toLowerCase(),visible=rows.filter(r=>(r.name+' '+r.registered+' '+r.korean+' '+r.username).toLowerCase().includes(term));
    for(const row of visible){
     const label=document.createElement('label'),input=document.createElement('input'),name=document.createElement('span');
     input.type='checkbox';input.value=row.id;input.checked=selected.has(row.id);name.textContent=row.name+(row.korean&&row.korean!==row.name?' · '+row.korean:'');
     input.addEventListener('change',()=>{if(input.checked)selected.add(row.id);else selected.delete(row.id);summary()});
     label.append(input,name);list.append(label)
    }
    if(!visible.length)list.textContent=rows.length?'No matching students.':'No eligible students in this class.';
   }
  }
  summary();
 }
 function summary(){q('.whr-summary').textContent=mode()==='class'?(classSelect.value?'Entire class · '+classSelect.value:'Choose a class'):(selected.size+' of '+rows.length+' students selected');onChange(snapshot())}
 function snapshot(){return {mode:mode(),count:selected.size,valid:!!classSelect.value&&(mode()==='class'||(state==='ready'&&loadedClass===classSelect.value&&selected.size>0))}}
 async function load(){
  const cls=classSelect.value,stamp=++epoch;selected.clear();rows=[];loadedClass='';err='';search.value='';
  if(!cls||mode()!=='students'){state='idle';render();return}
  state='loading';render();
  try{const result=await roster(cls);if(stamp!==epoch||!form.isConnected||cls!==classSelect.value)return;rows=result;loadedClass=cls;state='ready'}
  catch(e){if(stamp!==epoch)return;state='error';err=e.message}
  if(stamp===epoch)render()
 }
 box.querySelectorAll('input[name="whrScope"]').forEach(el=>el.addEventListener('change',()=>{if(el.checked)void load()}));
 classSelect.addEventListener('change',()=>void load());
 search.addEventListener('input',render);
 q('[data-whr-all]').onclick=()=>{if(state==='ready'){rows.forEach(r=>selected.add(r.id));render()}};
 q('[data-whr-clear]').onclick=()=>{selected.clear();render()};
 q('[data-whr-retry]').onclick=()=>void load();
 form.addEventListener('reset',()=>queueMicrotask(()=>{if(form.isConnected)void load()}));
 // Keep recipient selection next to the final assignment controls, after content selection.
 const fresh=form.querySelector('label.ua-fresh-session,label.sgt-fresh-option');
 const submit=form.querySelector('button[type="submit"],input[type="submit"]');
 let anchor=fresh||submit;
 // Insert at the form level, outside any action-row wrapper.
 while(anchor&&anchor.parentElement!==form)anchor=anchor.parentElement;
 if(anchor)anchor.before(box);
 else (classSelect.closest('.sgt-fields,.ua-catalog-fields')||classSelect.closest('label')||classSelect).after(box);
 pickers.set(form,{snapshot,read(){if(mode()==='class')return null;if(state!=='ready'||loadedClass!==classSelect.value)throw Error('Wait for the selected class roster to load.');const ids=[...selected].filter(id=>rows.some(r=>r.id===id)).sort();if(!ids.length)throw Error('Choose at least one student.');return ids;}});
 render();
}
function read(form){const picker=pickers.get(form);if(!picker)throw Error('Recipient selector is unavailable. Reload before assigning.');return picker.read()}
function same(a,b){const normalize=v=>Array.isArray(v)?[...new Set(v.map(String))].sort().join('|'):'';return normalize(a)===normalize(b)}
const css=document.createElement('style');css.textContent='.willena-hw-recipient{min-width:0;margin:10px 0;padding:12px;border:1px solid #d8e7e8;border-radius:12px;background:#fff;grid-column:1/-1}.willena-hw-recipient legend{font-size:13px;font-weight:800;color:#395c64;padding:0 5px}.whr-scope,.whr-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.whr-scope label,.whr-list label{display:flex!important;align-items:center;gap:8px;cursor:pointer;padding:8px;border:1px solid #e0eaeb;border-radius:8px;background:#f7fafb;font-size:13px}.whr-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;max-height:220px;overflow:auto;margin:8px 0}.whr-tools{margin-top:8px}.whr-tools input{flex:1;min-width:120px}.willena-hw-recipient input[type=radio],.willena-hw-recipient input[type=checkbox]{accent-color:#218e86;width:17px;height:17px;flex:none}.whr-summary{margin:8px 0 0;font-size:12px;color:#55767c;font-weight:650}.whr-target[hidden]{display:none!important}';document.head.append(css);
window.WillenaHomeworkRecipients=Object.freeze({mount,read,same,roster,snapshot:form=>pickers.get(form)?.snapshot()||{mode:'class',count:0,valid:false}});
})();