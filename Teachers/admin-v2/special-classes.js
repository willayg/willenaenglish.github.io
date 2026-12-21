import {loadStaffPermissions} from '/Teachers/shared/staff-permissions.js?v=4';
import {ensureTeacherSession} from '/Teachers/auth-refresh.js?v=20261021-sessionfix1';
const root=document.querySelector('#view-special-classes');
const by=id=>root.querySelector('#special-'+id);
let programs=[],records=[],selected='all',year=2027,season='winter',loaded=false,bound=false,seq=0,access=0,manualBusy=false,manualContext=null,editBusy=false,editContext=null;
const fmt=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function phone(s){return String(s||'').replace(/^(0\d{1,2})(\d{3,4})(\d{4})$/,'$1-$2-$3');}
const available=()=>programs.filter(p=>p.is_open&&p.start_date>=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
function draw(){by('add').hidden=access<2;by('add').disabled=!loaded||available().length===0;const title=year+'년 '+(season==='winter'?'겨울방학':'여름방학')+' 특강';by('title').textContent=title;root.querySelectorAll('[data-special-season]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.specialSeason===season)));
 const counts=new Map(programs.map(p=>[p.id,0]));for(const r of records)counts.set(r.program_id,(counts.get(r.program_id)||0)+1);
 const groups=[['all','전체',records.length],...programs.map(p=>[p.id,p.title,counts.get(p.id)||0])];
 if(loaded&&selected!=='all'&&!programs.some(p=>p.id===selected))selected='all';
 by('courses').replaceChildren(...groups.map(([id,label,count])=>{const b=el('button',undefined,'control');b.type='button';b.setAttribute('aria-pressed',String(id===selected));b.append(el('span',label),el('strong',count+'명'));b.addEventListener('click',()=>{selected=id;draw()});return b;}));
 const q=by('search').value.trim().replace(/[\s-]/g,'').toLowerCase(), byProgram=new Map(programs.map(p=>[p.id,p.title]));
 const rows=records.filter(r=>(selected==='all'||r.program_id===selected)&&(!q||[r.student_name,r.student_english_name,r.current_class,r.grade,r.guardian_phone].some(v=>String(v||'').replace(/[\s-]/g,'').toLowerCase().includes(q))));
 by('summary').textContent=loaded?'총 신청 '+records.length+'건 · 현재 표시 '+rows.length+'건':'';
 by('body').replaceChildren(...rows.map(r=>{const tr=el('tr'),name=[r.student_name,r.student_english_name].filter(Boolean).join(' / '),cell=el('td');if(access>=2){const b=el('button',name,'special-student-link');b.type='button';b.addEventListener('click',()=>openEdit(r));cell.append(b)}else cell.textContent=name;tr.append(cell);for(const val of [r.current_class,r.grade||'—',phone(r.guardian_phone),byProgram.get(r.program_id)||'—',r.registration_source==='manual'?'전화신청':'온라인신청',fmt.format(new Date(r.created_at))])tr.append(el('td',val));return tr;}));
 by('empty').hidden=!loaded||rows.length>0;by('empty').textContent=programs.length===0?'이 시즌에 등록된 특강이 없습니다.':q?'검색 결과가 없습니다.':'접수된 신청이 없습니다.';
}
async function refresh(){const ticket=++seq;loaded=false;programs=[];records=[];draw();by('message').textContent='특강 신청 내역을 불러오고 있습니다.';try{
 access=(await loadStaffPermissions(true)).admissions||0;if(access<1)throw Error('특강 관리 권한이 필요합니다.');
 if(ticket!==seq)return;
 const url='/api/special-classes?'+new URLSearchParams({year:String(year),season});const opts={credentials:'same-origin',cache:'no-store'};let response=await fetch(url,opts);
 if(response.status===401){const s=await ensureTeacherSession();if(s?.success)response=await fetch(url,opts);}
 const data=await response.json().catch(()=>({}));if(!response.ok||data.success!==true)throw Error(data.error||'특강 명단에 연결할 수 없습니다.');
 if(ticket!==seq)return;programs=data.programs||[];records=data.records||[];loaded=true;by('message').textContent='';draw();
 }catch(e){if(ticket!==seq)return;by('message').textContent=e.message||'명단을 불러오지 못했습니다.';draw();}
}

function openManual(){
 if(access<2||!loaded||!available().length)return;
 const dialog=by('manual-dialog'),form=by('manual-form'),select=by('manual-program'),choices=available();
 form.reset();form.elements.registration_source.value='manual';by('manual-message').textContent='';
 select.replaceChildren(...choices.map(p=>{const o=el('option',p.title);o.value=p.id;return o}));
 if(choices.some(p=>p.id===selected))select.value=selected;
 manualContext={year,season,programs:new Set(choices.map(p=>p.id))};
 by('manual-season').textContent=year+'년 '+(season==='winter'?'겨울방학':'여름방학');
 dialog.showModal();
}
function bindManual(){
 const dialog=by('manual-dialog'),form=by('manual-form'),submit=by('manual-submit'),message=by('manual-message');
 by('add').addEventListener('click',openManual);
 const close=()=>{if(!manualBusy)dialog.close()};
 by('manual-close').addEventListener('click',close);by('manual-cancel').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{if(manualBusy)e.preventDefault()});
 dialog.addEventListener('close',()=>{form.reset();manualContext=null;message.textContent=''});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(manualBusy||access<2||!manualContext)return;
  const data=Object.fromEntries(new FormData(form));const ctx=manualContext;
  data.name=data.name.trim();data.english_name=data.english_name.trim();data.current_class=data.current_class.trim();data.phone=data.phone.replace(/[\s()-]/g,'');data.consent=form.elements.consent.checked;
  if(!['manual','online'].includes(data.registration_source)||!ctx.programs.has(data.program)||!/[가-힣]/.test(data.name)||!/[A-Za-z]/.test(data.english_name)||!data.current_class||!/^0\d{8,10}$/.test(data.phone)||!data.consent){message.textContent='학생 이름, 현재 반, 보호자 연락처 및 동의를 확인해 주세요.';return}
  manualBusy=true;submit.disabled=true;by('manual-close').disabled=true;by('manual-cancel').disabled=true;submit.textContent='등록 중…';message.textContent='';
  try{
   const url='/api/special-classes?'+new URLSearchParams({year:String(ctx.year),season:ctx.season});
   const opts={method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};
   let response=await fetch(url,opts);
   if(response.status===401){const s=await ensureTeacherSession();if(s?.success)response=await fetch(url,opts)}
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.success!==true)throw Error(result.error||'등록에 실패했습니다.');
   if(result.state==='duplicate'){message.textContent='이미 동일한 특강에 신청한 학생입니다. 중복 저장하지 않았습니다.';await refresh();return;}
   if(result.state!=='received')throw Error('등록 상태를 확인할 수 없습니다.');
   dialog.close();
   if(year===ctx.year&&season===ctx.season){selected=data.program;by('search').value='';await refresh();}
   by('message').textContent='직접 신청 등록이 완료되었습니다.';
  }catch(e){message.textContent=e.message||'등록에 실패했습니다. 다시 시도해 주세요.'}
  finally{manualBusy=false;submit.disabled=false;by('manual-close').disabled=false;by('manual-cancel').disabled=false;submit.textContent='신청 등록'}
 });
}


function openEdit(row){
 if(access<2||!loaded||!records.some(r=>r.id===row.id))return;
 const dialog=by('edit-dialog'),form=by('edit-form'),select=by('edit-program');
 form.reset();by('edit-message').textContent='';by('delete-confirm').hidden=true;by('edit-actions').hidden=false;
 // Existing 2027 winter registrations can be moved after public applications close.
 const choices=year===2027&&season==='winter'?programs:programs.filter(p=>p.id===row.program_id||available().some(a=>a.id===p.id));
 select.replaceChildren(...choices.map(p=>{const o=el('option',p.title);o.value=p.id;return o}));
 select.value=row.program_id;form.elements.name.value=row.student_name||'';form.elements.english_name.value=row.student_english_name||'';form.elements.english_name.required=Boolean(row.student_english_name);
 form.elements.registration_source.value=row.registration_source==='manual'?'manual':'online';form.elements.current_class.value=row.current_class||'';form.elements.phone.value=phone(row.guardian_phone);
 editContext={id:row.id,year,season,program:row.program_id,programs:new Set(choices.map(p=>p.id))};
 by('edit-season').textContent=year+'년 '+(season==='winter'?'겨울방학':'여름방학');
 dialog.showModal();
}
function bindEdit(){
 const dialog=by('edit-dialog'),form=by('edit-form'),message=by('edit-message'),confirm=by('delete-confirm'),actions=by('edit-actions');
 const close=()=>{if(!editBusy)dialog.close()};
 by('edit-close').addEventListener('click',close);by('edit-cancel').addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{if(editBusy)e.preventDefault()});
 dialog.addEventListener('close',()=>{form.reset();editContext=null;message.textContent='';confirm.hidden=true;actions.hidden=false});
 by('delete').addEventListener('click',()=>{if(editBusy||!editContext)return;confirm.hidden=false;actions.hidden=true;message.textContent='';by('delete-cancel').focus()});
 by('delete-cancel').addEventListener('click',()=>{confirm.hidden=true;actions.hidden=false;by('delete').focus()});
 async function change(action){
  if(editBusy||access<2||!editContext)return;
  const ctx=editContext;let data={id:ctx.id};
  if(action==='edit'){
   const fields=Object.fromEntries(new FormData(form));fields.name=fields.name.trim();fields.english_name=fields.english_name.trim();fields.current_class=fields.current_class.trim();fields.phone=fields.phone.replace(/[\s()-]/g,'');
   if(!['manual','online'].includes(fields.registration_source)||!ctx.programs.has(fields.program)||!/[가-힣]/.test(fields.name)||(fields.english_name&&!/[A-Za-z]/.test(fields.english_name))||(form.elements.english_name.required&&!fields.english_name)||!fields.current_class||!/^0\d{8,10}$/.test(fields.phone)){message.textContent='학생 이름, 현재 반, 보호자 연락처를 확인해 주세요.';return;}
   data={...data,...fields};
  }
  editBusy=true;const controls=[...form.querySelectorAll('button,input,select')];const prior=controls.map(b=>b.disabled);controls.forEach(b=>b.disabled=true);message.textContent=action==='edit'?'저장 중…':'삭제 중…';
  try{
   const url='/api/special-classes?'+new URLSearchParams({action,year:String(ctx.year),season:ctx.season});
   const opts={method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};
   let response=await fetch(url,opts);
   if(response.status===401){const s=await ensureTeacherSession();if(s?.success)response=await fetch(url,opts)}
   const result=await response.json().catch(()=>({}));
   if(!response.ok||result.success!==true||result.state!==(action==='edit'?'updated':'deleted'))throw Error(result.error||'처리에 실패했습니다.');
   dialog.close();
   if(year===ctx.year&&season===ctx.season){if(action==='edit'&&selected!=='all')selected=data.program;by('search').value='';await refresh();}
   by('message').textContent=action==='edit'?'신청 정보가 수정되었습니다.':'신청 내역이 삭제되었습니다.';
  }catch(e){message.textContent=e.message||'처리에 실패했습니다. 다시 시도해 주세요.';}
  finally{editBusy=false;controls.forEach((b,i)=>b.disabled=prior[i]);}
 }
 form.addEventListener('submit',e=>{e.preventDefault();if(confirm.hidden)change('edit')});
 by('delete-confirm-button').addEventListener('click',()=>change('delete'));
}

export function openSpecialClasses(){if(!root||!root.classList.contains('active'))return;if(!bound){bound=true;bindManual();bindEdit();const selector=by('year');for(let y=2027;y<=2100;y++)selector.append(el('option',y+'년'));Array.from(selector.options).forEach((o,i)=>o.value=String(2027+i));selector.value=String(year);
 selector.addEventListener('change',()=>{year=Number(selector.value);selected='all';refresh()});root.querySelectorAll('[data-special-season]').forEach(b=>b.addEventListener('click',()=>{if(season===b.dataset.specialSeason)return;season=b.dataset.specialSeason;selected='all';refresh()}));by('search').addEventListener('input',draw);by('refresh').addEventListener('click',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root.classList.contains('active'))refresh()});
 }return refresh();}
