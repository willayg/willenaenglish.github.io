(() => {
  const RPC='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/';
  const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
  const APPS=[['willena','Willena'],['worlds_beyond','Worlds Beyond'],['exam_trap','Exam Trap']];
  const PLATFORMS=[['android','Android'],['ios','iOS'],['desktop','Desktop'],['other','Other']];
  const DAY=86400000;
  const byId=id=>document.getElementById(id);
  const status=byId('aaStatus'), select=byId('aaClass'), summary=byId('aaSummary'), students=byId('aaStudents');
  if(!status||!select||!summary||!students)return;
  let allowed=false, rows=null, loading=false, version=0;
  const fmt=new Intl.DateTimeFormat('en',{timeZone:'Asia/Seoul',month:'short',day:'numeric',year:'numeric'});
  function el(tag,text,classes) {
    const n=document.createElement(tag);
    if(text!=null)n.textContent=text;
    if(classes)n.className=classes;
    return n;
  }
  async function rpc(name) {
    const refresh=async()=>{
      const session=await import('/Teachers/auth-refresh.js?v=20261021-sessionfix1');
      const result=await session.refreshTeacherCredentials();
      const token=result?.ok&&result.data?.access_token;
      if(!token)throw Error('Teacher session unavailable');
      return token;
    };
    const request=token=>fetch(RPC+name,{method:'POST',cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000),
      headers:{apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}'});
    const token=window.WillenaAPI?.getLocalAccessToken?.();
    let response=await request(token || await refresh());
    if(token&&response.status===401)response=await request(await refresh());
    if(!response.ok)throw Error('App Adoption not available');
    return await response.json();
  }
  async function authorize(role) {
    const run=++version;
    allowed=false; rows=null; loading=false;
    summary.replaceChildren(); students.replaceChildren();
    const buttons=document.querySelectorAll('[data-view="app-adoption"]');
    for(const button of buttons){button.hidden=true;button.style.display='none'}
    if(String(role||'').toLowerCase()!=='admin')return;
    try {
      if(await rpc('willena_app_adoption_access_v1')!==true||run!==version)return;
      allowed=true;
      for(const button of buttons){button.hidden=false;button.style.removeProperty('display')}
    } catch {}
  }
  const percent=(n,d)=>d?Math.round(100*n/d)+'%':'—';
  function render() {
    if(!rows||!allowed)return;
    const active=select.value?rows.filter(r=>r.classes.includes(select.value)):rows;
    summary.replaceChildren(); students.replaceChildren();
    status.textContent=active.length+' active students · last 7 days for recent usage';
    for(const [key,label] of APPS){
      const data=active.map(r=>r.apps[key]).filter(Boolean);
      const confirmed=data.filter(r=>r.confirmed);
      const recent=confirmed.filter(r=>r.last_open&&Date.now()-new Date(r.last_open).getTime()<7*DAY).length;
      const shown=data.reduce((n,r)=>n+r.shown,0), accepted=data.reduce((n,r)=>n+r.accepted,0);
      const platforms=PLATFORMS.map(([k,l])=>l+' '+confirmed.filter(r=>r.platforms.includes(k)).length).join(' · ');
      const card=el('article',null,'aa-card');
      card.append(el('h2',label),el('div',percent(confirmed.length,active.length),'aa-rate'),
        el('p',confirmed.length+' of '+active.length+' students with install evidence'),
        el('p',recent+' opened the installed app in the past 7 days'),
        el('p',(active.length-confirmed.length)+' with no install observed'),
        el('p',platforms),
        el('p',shown?'Prompt accepted on '+accepted+' of '+shown+' prompted devices ('+percent(accepted,shown)+')':'No prompts recorded'));
      summary.append(card);
    }
    for(const student of active){
      const details=el('details',null,'aa-student');
      details.append(el('summary',(student.name||'Student')+' · '+student.classes.join(', ')));
      for(const [key,name] of APPS){
        const app=student.apps[key];
        const last=app?.last_open?fmt.format(new Date(app.last_open)):null;
        details.append(el('p',name+': '+(app?.confirmed?'Install observed':'No install observed')+
          (last?' · Last standalone open '+last:'')+
          (app?.platforms?.length?' · '+PLATFORMS.filter(([p])=>app.platforms.includes(p)).map(([,l])=>l).join(', '):'')));
      }
      students.append(details);
    }
  }
  async function open(force=false) {
    if(!allowed||loading)return;
    if(rows&&!force){render();return;}
    const run=version;
    loading=true;status.textContent='Loading app adoption…';byId('aaRefresh').disabled=true;
    try {
      const result=await rpc('willena_app_adoption_report_v1');
      if(run!==version||!allowed)return;
      if(!Array.isArray(result))throw Error('Unexpected app adoption response');
      rows=result;
      const previous=select.value;
      const classes=[...new Set(rows.flatMap(r=>r.classes))].sort((a,b)=>a.localeCompare(b));
      select.replaceChildren(new Option('All classes',''),...classes.map(c=>new Option(c,c)));
      if(classes.includes(previous))select.value=previous;
      render();
    } catch {if(run===version)status.textContent='Couldn’t load app adoption. Try Refresh.';}
    finally {if(run===version){loading=false;byId('aaRefresh').disabled=false;}}
  }
  select.addEventListener('change',render);
  byId('aaRefresh').addEventListener('click',()=>void open(true));
  window.WillenaAppAdoption={authorize,allowed:()=>allowed,open};
})();
