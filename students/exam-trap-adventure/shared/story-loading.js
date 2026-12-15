/* Shared story transition, loaded before first paint. No audio changes. */
(function(){
const params=new URLSearchParams(location.search);if(!['story','map','playtest'].some(key=>params.get(key)==='1'))return;
// D-0 is a story-run title, not a recurring loading label.
let showDayTitle=false;
try{
 const state=JSON.parse(localStorage.getItem('exam-trap-chapter-one-v1')||'null');
 const path=location.pathname;
 const firstPath=state?.first==='boy'?'/villa/':'/sunrise/';
 if(state?.run && path.endsWith(firstPath) && params.get('playtest')!=='1' && (state.completed?.length??state.index??0)===0){
  const key='exam-trap-day-title:'+state.run;
  showDayTitle=!sessionStorage.getItem(key);
  if(showDayTitle)sessionStorage.setItem(key,'1');
 }
}catch(_){}
document.documentElement.classList.add('story-loading');
const style=document.createElement('style');style.textContent=`
html.story-loading,html.story-loading body{background:#000!important;color:#fff}
html.story-loading body>main{visibility:hidden}
html.story-loading #story-loading-screen{display:grid}
#story-loading-screen{position:fixed;inset:0;z-index:99999;background:#000;color:#f7f1e7;display:none;place-content:center;justify-items:center;text-align:center;padding:24px;font-family:system-ui,sans-serif}
#story-loading-screen strong{font-size:clamp(52px,15vw,112px);font-weight:950;line-height:1;letter-spacing:-.055em;color:#ee796d}
#story-loading-screen .loading-dot{margin-top:24px;width:24px;height:3px;background:#efbd91;animation:story-pulse 1.3s ease-in-out infinite}
#story-loading-screen p{max-width:26rem;font-size:14px;color:#d8c8bf;margin:16px 0}
#story-loading-screen button,#story-loading-screen a{font:inherit;color:#f5dfc8;background:#222;border:1px solid #888;padding:12px 18px;border-radius:5px;margin:4px;text-decoration:none}
#story-loading-screen [hidden]{display:none!important}
@keyframes story-pulse{0%,100%{opacity:.25;transform:scaleX(.6)}50%{opacity:1;transform:scaleX(1.6)}}
@media(prefers-reduced-motion:reduce){#story-loading-screen .loading-dot{animation:none}}
`;document.head.append(style);
let screen=null,failed=false,closed=false;function mount(){if(screen)return screen;if(!document.body)return null;screen=document.createElement('div');screen.id='story-loading-screen';screen.setAttribute('role','status');screen.innerHTML=(showDayTitle?'<strong>D-0</strong>':window.ExamTrapTransition?.badge()||'')+'<div class="loading-dot" aria-hidden="true"></div><p id="story-loading-message" hidden></p><div id="story-loading-actions" hidden><button type="button">다시 시도</button><a href="../story/">돌아가기</a></div>';document.body.append(screen);screen.querySelector('button').onclick=()=>location.reload();return screen}
function fail(reason){if(closed||failed)return;failed=true;const el=mount();if(!el)return;const message=el.querySelector('#story-loading-message');message.textContent=reason||'게임을 불러오지 못했습니다.';message.hidden=false;el.querySelector('#story-loading-actions').hidden=false;el.querySelector('.loading-dot').hidden=true}
function close(){closed=true;clearTimeout(timeout);document.documentElement.classList.remove('story-loading');screen?.remove()}
const timeout=setTimeout(()=>fail('게임을 불러오는 데 시간이 걸리고 있습니다.'),25000);
document.addEventListener('DOMContentLoaded',()=>{if(!closed)mount()},{once:true});
window.addEventListener('error',e=>{if(e.message&&!closed)fail('게임을 불러오지 못했습니다. '+String(e.message).slice(0,120))});
window.ExamTrapLoading={mount,fail,close,setReturnHref(href){const el=mount();if(el)el.querySelector('a').href=href}};
})();