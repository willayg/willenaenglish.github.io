import {loadStaffPermissions} from '/Teachers/shared/staff-permissions.js?v=2';
let access=0;
import {ensureTeacherSession} from '/Teachers/auth-refresh.js?v=20261021-sessionfix1';

const root = document.querySelector('#view-admissions');
const t=v=>window.WillenaAdminLanguage?.t(v)??v;
const tx=(en,ko)=>window.WillenaAdminLanguage?.tx(en,ko)??ko;
let activeAdmission=null, activeDetailMode='admission';
const byId = id => root.querySelector('#admission-'+id);
const detail = byId('detail');
const dateFormat = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const date = value => value ? new Intl.DateTimeFormat(tx('en-GB','ko-KR'),{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(value)) : '—';
const phone = number => number.replace(/^(0\d{1,2})(\d{3,4})(\d{4})$/,'$1-$2-$3');
let year = 2027, tab = 'wait', records = [], requestNumber = 0, loaded = false, bound = false, changing = false;

async function request(action, cohort, id) {
  const url = '/api/admissions?' + new URLSearchParams({action,year:cohort});
  const options = {credentials:'same-origin',cache:'no-store'};
  if (id) Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});
  let response = await fetch(url,options);
  if (response.status === 401) {
    const session = await ensureTeacherSession();
    if (session?.success) response = await fetch(url,options);
  }
  const result = await response.json().catch(()=>({}));
  if (!response.ok || result.success !== true) throw new Error(result.error || '입학 관리 서버에 연결할 수 없습니다.');
  return result;
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function button(label, handler, style) {
  const el = element('button',label,style);
  el.type = 'button'; el.addEventListener('click',handler); return el;
}
function badge(label,done) { return element('span',t(label),'adm-badge'+(done?' done':'')); }
const orientationStatus=r=>r.orientation_attendance==='yes'?tx('Attending','참석 가능'):r.orientation_attendance==='no'?tx('Individual consultation','개별 상담'):tx('Pending','미회신');
const orientationSchedule=r=>r.orientation_attendance==='yes'?tx('Jan 9, 11:00','1/9 오전 11시'):r.orientation_attendance==='no'&&r.orientation_date&&r.orientation_time?String(r.orientation_date).slice(5).replace('-','/')+' '+String(r.orientation_time).slice(0,5):'—';
function addCells(row, values) {
  values.forEach(value => {
    const cell = element('td');
    if (value instanceof Node) cell.append(value); else cell.textContent = value;
    row.append(cell);
  });
}

function draw() {
  const seminar = tab === 'seminar';
  for (const b of root.querySelectorAll('[data-admission-tab]')) b.setAttribute('aria-pressed',String(b.dataset.admissionTab === tab));
  for (const b of root.querySelectorAll('[data-cohort]')) b.setAttribute('aria-pressed',String(Number(b.dataset.cohort) === year));
  byId('title').textContent = seminar ? tx(year+' new class applications & orientation',year+'년 신규반 입학 신청 및 오리엔테이션') : tx(year+' waitlist',year+'년 대기 명단');
  const event = byId('event'); event.hidden = !seminar;
  event.textContent = year===2027 ? tx('9 January 2027 (Sat), 11am · 83 Daeun-ro, Ruby Plaza, 6F','2027년 1월 9일(토) 오전 11시 · 대은로 83 루비프라자 6층') : t('등록된 설명회 일정이 없습니다.');
  const confirmed = records.filter(row => row.confirmed_at);
  const waiting = records.filter(row => row.renewal_received !== false);
  const march = records.filter(row => row.march_applied_at);
  const list = seminar ? records.filter(row => row.confirmed_at || row.march_applied_at) : waiting;
  const counts = seminar
    ? [['3월 입학 신청',march.length],['안내 대상',confirmed.length],['안내 완료',confirmed.filter(r=>r.notified_at).length],[tx('Orientation responses','오리엔테이션 회신'),confirmed.filter(r=>r.orientation_responded_at).length],[tx('Attending','참석 가능'),confirmed.filter(r=>r.orientation_attendance==='yes').length],[tx('Individual consultation','개별 상담'),confirmed.filter(r=>r.orientation_attendance==='no').length],[tx('Pending','미회신'),confirmed.filter(r=>!r.orientation_responded_at).length]]
    : [['접수',waiting.length],['확인 대기',waiting.filter(r=>!r.confirmed_at).length],['연장 확정',waiting.filter(r=>r.confirmed_at).length]];
  byId('counts').replaceChildren(...(loaded ? counts.map(([label,n])=>{
    const span=element('span',t(label)); span.append(element('b',tx(String(n),n+'명')));return span;
  }) : []));
  const columns = seminar ? ['학생 이름','보호자 연락처','3월 입학 신청','입학 신청 일시','안내 상태',tx('Briefing registration','설명회 신청'),tx('Schedule','참석 일정')] : ['학생 이름','출생연도 / 학년','보호자 연락처','접수 일시','연장 상태','설명회 안내'];
  byId('head').replaceChildren(...columns.map(title=>{const th=element('th',t(title));th.scope='col';return th;}));
  const q = byId('search').value.replace(/[\s-]/g,'').toLowerCase();
  const matches = list.filter(r=>!q||r.student_name.replace(/\s/g,'').toLowerCase().includes(q)||r.guardian_phone.includes(q));
  byId('body').replaceChildren(...matches.map(r=>{
    const row=element('tr'), name=button(r.student_name,()=>openDetail(r),'adm-row-btn');
    if(seminar) addCells(row,[name,phone(r.guardian_phone),badge(r.march_applied_at?'신청 완료':'미신청',!!r.march_applied_at),date(r.march_applied_at),badge(r.notified_at?'안내 완료':r.confirmed_at?'안내 전':'확인 대기',!!r.notified_at),r.orientation_responded_at?button(tx('Registered','신청'),()=>openOrientationDetail(r),'adm-badge done adm-orientation-btn'):r.confirmed_at?badge('미신청',false):'—',orientationSchedule(r)]);
    else addCells(row,[name,r.birth_grade,phone(r.guardian_phone),date(r.created_at),badge(r.confirmed_at?'연장 확정':'확인 대기',!!r.confirmed_at),r.confirmed_at?t('안내 대상'):'—']);
    return row;
  }));
  const empty=byId('empty');
  empty.hidden=!loaded||matches.length>0;
  empty.textContent=t(q?'검색 결과가 없습니다.':(seminar?'3월 입학 신청자 또는 대기 연장 확정 학생이 여기에 표시됩니다.':'접수된 대기 연장 신청이 없습니다.'));
}

async function refresh({silent=false}={}) {
  const ticket=++requestNumber, requestedYear=year;
  if(!silent) byId('message').textContent='신청 내역을 불러오고 있습니다.';
  try {
    const {records:rows}=await request('list',requestedYear);
    if(ticket!==requestNumber||requestedYear!==year)return;
    records=rows; loaded=true; byId('message').textContent=''; draw();
  } catch(e) {
    if(ticket!==requestNumber)return;
    records=[];loaded=false; if(detail.open)detail.close();
    byId('message').textContent=e.message; draw();
  }
}

function openOrientationDetail(row) {
  activeAdmission=row;activeDetailMode='orientation';
  const schedule=row.orientation_attendance==='yes'?tx('9 January 2027 (Sat), 11am','2027년 1월 9일(토) 오전 11시'):row.orientation_attendance==='no'&&row.orientation_date&&row.orientation_time?date(row.orientation_date+'T'+String(row.orientation_time).slice(0,5)+':00+09:00'):'—';
  const pairs=[[tx('Student name','학생 이름'),row.student_name],['보호자 연락처',phone(row.guardian_phone)],[tx('Attendance','참석 여부'),row.orientation_attendance==='yes'?tx('Attending','참석 가능'):row.orientation_attendance==='no'?tx('Not attending (individual consultation)','참석 불가능 (개별 상담)'):'—'],[tx('Schedule','참석 일정'),schedule],[tx('Orientation note','메모란'),row.orientation_note||tx('None','없음')],[tx('Response date','신청 일시'),date(row.orientation_responded_at)]];
  byId('detail-name').textContent=row.student_name+' · '+tx('Orientation','오리엔테이션');
  byId('fields').replaceChildren(...pairs.flatMap(([label,value])=>[element('dt',t(label)),element('dd',value)]));
  byId('link-label').hidden=true;byId('link').value='';byId('action-status').textContent='';byId('actions').replaceChildren();
  if(!detail.open)detail.showModal();
}
function openDetail(row) {
  activeAdmission=row;activeDetailMode='admission';
  const fields=byId('fields');
  const pairs=[['출생연도 / 학년',row.birth_grade],['보호자 연락처',phone(row.guardian_phone)],['현재 유치원 또는 학교',row.school],['접수 일시',date(row.created_at)],['학원에 전할 내용',row.parent_note||'—']];
  if(row.march_applied_at){const m=row.march_application||{};pairs.push(['3월 입학 신청 일시',date(row.march_applied_at)],['입학 신청 학년',m.birth_grade||row.birth_grade],['입학 신청 학교',m.school||row.school],['입학 신청 메모',m.parent_note||'—']);}
  if(row.confirmed_at)pairs.push(['연장 확정',date(row.confirmed_at)]);
  if(row.notified_at)pairs.push(['안내 완료',date(row.notified_at)]);
  if(row.seminar_applied_at)pairs.push(['설명회 신청',date(row.seminar_applied_at)]);
  if(row.confirmed_at)pairs.push([tx('Orientation response','오리엔테이션 회신'),orientationStatus(row)],[tx('Orientation schedule','참석 일정'),orientationSchedule(row)],[tx('Response date','회신 일시'),date(row.orientation_responded_at)],[tx('Orientation note','오리엔테이션 메모'),row.orientation_note||'—']);
  byId('detail-name').textContent=row.student_name;
  fields.replaceChildren(...pairs.flatMap(([label,value])=>[element('dt',t(label)),element('dd',value)]));
  byId('link-label').hidden=true; byId('link').value=''; byId('action-status').textContent='';
  const actions=byId('actions'); actions.replaceChildren();
  if(access>=2&&!row.confirmed_at) actions.append(button(t(row.renewal_received===false?'대기 확인 · 안내 대상 확정':'연장 확정'),()=>change('confirm',row),'primary'));
  if(row.confirmed_at && tab==='seminar' && row.invitation_key) {
    const url = 'https://willenaenglish.com/admissions/briefing-2027/#'+row.invitation_key;
    actions.append(button(t('초대 링크 복사'),async()=>{
      try { await navigator.clipboard.writeText(url); byId('action-status').textContent='개별 초대 링크를 복사했습니다.'; }
      catch { byId('link-label').hidden=false;const link=byId('link');link.value=url;link.select();byId('action-status').textContent='선택된 링크를 복사해 주세요.'; }
    },'primary'));
    if(access>=2&&!row.notified_at)actions.append(button(t('안내 완료 표시'),()=>change('notified',row)));
  }
  if(access>=2)actions.append(button(t('신청 삭제'),()=>change('remove',row),'danger'));
  if(!detail.open)detail.showModal();
}

async function change(action,row) {
  if(changing||access<2)return;
  if(action==='remove'&&!window.confirm(tx('Delete the admission, waitlist and briefing records for '+row.student_name+'?',row.student_name+' 학생의 입학·대기·설명회 내역을 삭제할까요?')))return;
  if(action==='confirm'&&!window.confirm(tx('Have you checked '+row.student_name+' against the existing waitlist? Confirming makes the student eligible for the briefing invitation.',row.student_name+' 학생을 기존 대기 명단과 대조하셨나요? 확정하면 설명회 안내 대상이 됩니다.')))return;
  changing=true; const cohort=year;
  byId('actions').querySelectorAll('button').forEach(b=>{b.disabled=true;});byId('action-status').textContent='저장 중…';
  try {
    await request(action,cohort,row.id);
    if(detail.open)detail.close();
    await refresh();
  } catch(e) {
    byId('action-status').textContent=e.message;
    byId('actions').querySelectorAll('button').forEach(b=>{b.disabled=false;});
  } finally { changing=false; }
}

function refreshVisible() {
  if(root.classList.contains('active')&&!document.hidden&&!detail.open&&!changing) refresh({silent:true});
}
export async function openAdmissions() {
  access=(await loadStaffPermissions(true)).admissions||0;if(access<1){byId('message').textContent='Access denied';return;}
  if(!root.classList.contains('active'))return;
  if(!bound){
    bound=true;
    for(const b of root.querySelectorAll('[data-cohort]')) b.addEventListener('click',()=>{
      const next=Number(b.dataset.cohort); if(year===next)return;year=next;records=[];loaded=false;draw();refresh();
    });
    for(const b of root.querySelectorAll('[data-admission-tab]')) b.addEventListener('click',()=>{tab=b.dataset.admissionTab;draw();refresh({silent:loaded});});
    byId('search').addEventListener('input',draw);
    byId('close').addEventListener('click',()=>detail.close());
    detail.addEventListener('close',()=>{byId('link').value='';byId('actions').replaceChildren();byId('fields').replaceChildren();});
    byId('refresh').addEventListener('click',()=>refresh());
    document.addEventListener('visibilitychange',refreshVisible);
    window.addEventListener('focus',refreshVisible);
    setInterval(refreshVisible,15000);
  }
  draw();return refresh();
}

document.addEventListener('willena-language-change',()=>{if(!bound)return;root.lang=window.WillenaAdminLanguage?.language||'ko';draw();if(detail.open&&activeAdmission&&!changing){const link=byId('link').value,hidden=byId('link-label').hidden,status=byId('action-status').textContent;(activeDetailMode==='orientation'?openOrientationDetail:openDetail)(activeAdmission);byId('link').value=link;byId('link-label').hidden=hidden;byId('action-status').textContent=t(status)}});
