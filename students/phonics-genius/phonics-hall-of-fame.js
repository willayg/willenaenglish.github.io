// The Hall of Fame reads server-verified Phonics checkpoints and existing best stars.
// No new score ledger, no guest data, and no participant IDs in the response.
import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
export const trophy='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10v7a5 5 0 0 1-10 0V3ZM7 5H3v2a4 4 0 0 0 5 4M17 5h4v2a4 4 0 0 1-5 4M12 15v5m-5 1h10"/></svg>';
const star='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.1 6.8-6-3.2-6 3.2 1.1-6.8-4.9-4.8 6.8-1z"/></svg>';
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
const example=[{name:'Explorer A',rank:1,adventures:7,stages:19,stars:30},{name:'Explorer B',rank:2,adventures:6,stages:17,stars:25},{name:'Explorer C',rank:3,adventures:5,stages:14,stars:20},{name:'Explorer D',rank:4,adventures:4,stages:11,stars:16},{name:'Explorer E',rank:5,adventures:3,stages:8,stars:12},{name:'Explorer F',rank:6,adventures:2,stages:5,stars:8}];
const n=x=>Math.max(0,Math.floor(Number(x)||0));
function tokenOwner(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||null}catch{return null}}
async function request(profile,signal){
 const url='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/phonics_hall_of_fame_v1',apikey='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
 let token=await staffAccessToken();if(tokenOwner(token)!==profile.id)token=await staffAccessToken(true);
 if(tokenOwner(token)!==profile.id)throw Error('Sign in again');
 const post=t=>fetch(url,{method:'POST',cache:'no-store',signal,headers:{apikey,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'});
 let response=await post(token);
 if(response.status===401){token=await staffAccessToken(true);if(tokenOwner(token)!==profile.id)throw Error('Sign in again');response=await post(token)}
 if(!response.ok)throw Error('Could not load');
 const data=await response.json();if(!data.success||!Array.isArray(data.leaders))throw Error('Could not load');
 return data;
}
export function mountHallOfFame(node,{profile,preview=false}){
 const abort=new AbortController();let page=0,leaders=[],me=null,live=true;const compact=matchMedia('(max-height:500px) and (orientation:landscape)');
 node.innerHTML='<div class="hof-banner">'+trophy+'<div><strong>Hall of Fame</strong><small>모험가 명예의 전당</small></div></div><div class="hof-legend"><span>모험</span><span>단계</span><span>별</span></div><div class="hof-list" aria-live="polite"></div><div class="hof-footer"><button type="button" class="hof-prev" aria-label="Previous page">'+chevron+'</button><span class="hof-pages"></span><button type="button" class="hof-next" aria-label="Next page">'+chevron+'</button></div><div class="hof-personal"></div>';
 const list=node.querySelector('.hof-list'),legend=node.querySelector('.hof-legend'),footer=node.querySelector('.hof-footer'),personal=node.querySelector('.hof-personal'),prev=node.querySelector('.hof-prev'),next=node.querySelector('.hof-next'),pages=node.querySelector('.hof-pages');
 let loaded=false;
 function render(){
  if(!live||!loaded)return;const size=compact.matches?3:5,total=Math.max(1,Math.ceil(leaders.length/size));page=Math.min(page,total-1);
  list.replaceChildren();legend.hidden=!leaders.length;footer.hidden=total<2;
  if(!leaders.length){list.innerHTML='<div class="hof-message">첫 번째 모험가를 기다리고 있어요!</div>'}
  for(const row of leaders.slice(page*size,(page+1)*size)){
   const el=document.createElement('div');el.className='hof-row rank-'+Math.min(4,n(row.rank))+(row.isMe?' hof-you':'');
   el.innerHTML='<b class="hof-rank"><span></span></b><strong class="hof-name"></strong><span class="hof-count"></span><span class="hof-count"></span><span class="hof-stars">'+star+'<b></b></span>';
   el.querySelector('.hof-rank span').textContent=n(row.rank);el.querySelector('.hof-name').textContent=row.isMe?'나 · '+String(row.name||'Explorer'):String(row.name||'Explorer');const counts=el.querySelectorAll('.hof-count');counts[0].textContent=n(row.adventures);counts[1].textContent=n(row.stages);el.querySelector('.hof-stars b').textContent=n(row.stars);list.append(el);
  }
  prev.disabled=page===0;next.disabled=page>=total-1;pages.textContent=String(page+1)+' / '+total;
  personal.textContent=preview?'예시 화면 · 실제 학생 기록 없음':me?'나의 기록  ·  '+n(me.stages)+' 단계  ·  '+n(me.stars)+' 별':'모험을 끝내고 별을 모아 보세요!';
 }
 prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};compact.addEventListener('change',render);
 let x=null;list.addEventListener('touchstart',e=>{x=e.touches[0]?.clientX??null},{passive:true});list.addEventListener('touchend',e=>{if(x===null)return;const d=(e.changedTouches[0]?.clientX??x)-x;x=null;if(Math.abs(d)>48){if(d<0&&!next.disabled&&!footer.hidden)next.click();if(d>0&&!prev.disabled&&!footer.hidden)prev.click()}},{passive:true});
 let timeout;
 function load(){
  loaded=false;legend.hidden=true;footer.hidden=true;personal.textContent='';list.innerHTML='<div class="hof-message">불러오는 중…</div>';
  if(preview){leaders=example;loaded=true;render();return}
  timeout=setTimeout(()=>abort.abort(),15000);
  request(profile,abort.signal).then(data=>{if(!live)return;leaders=data.leaders;me=data.me;loaded=true;render()}).catch(()=>{if(!live)return;list.innerHTML='<div class="hof-message">기록을 불러오지 못했어요.<br>잠시 후 다시 열어 주세요.</div>'}).finally(()=>clearTimeout(timeout));
 }
 load();return ()=>{live=false;abort.abort();clearTimeout(timeout);compact.removeEventListener('change',render)};
}
