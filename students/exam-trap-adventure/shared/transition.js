/* Chapter transitions. Keep campaign URLs, input, audio and loading behavior separate. */
(function(g){'use strict';
const ROOT='/students/exam-trap-adventure/', KEY='exam-trap-transition-v1';
const maps=new Set(['map','city','school-map']),levels=new Set(['sunrise','villa','danji','market-arcade','subway','bus-chase','runaway-bus','review-walk','killer-exam','school-escape','school-escape-boys']);
const here=location.pathname.startsWith(ROOT)?location.pathname.slice(ROOT.length).split('/')[0]:'';
const reduce=()=>g.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
const group=r=>maps.has(r)?'map':levels.has(r)?'level':r==='story'?'opening':'';
const target=u=>u.pathname.slice(ROOT.length).split('/')[0];
const name=u=>({map:'가람동',city:u.searchParams.get('district')==='school'?'중앙역':'도시 지도','school-map':'중학교',story:'CHAPTER 1'})[target(u)]||'';
let busy=false,screen=null,arrival=null,timer=0,recover=0,arrivalTimer=0;
const css=document.createElement('style');
css.textContent=`
html.et-transition-arrival{background:#111b2a!important}
.et-transition-screen{position:fixed;inset:0;z-index:2147483600;box-sizing:border-box;display:grid;place-items:center;overflow:hidden;isolation:isolate;touch-action:none;pointer-events:auto;padding:24px;background:#111b2a;color:#fff8e7;animation:et-curtain-in .16s ease-out both}
.et-transition-screen::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(152deg,transparent 58%,#fb9a4933 58% 59%,transparent 59% 68%,#ffc06918 68% 71%,transparent 71%),radial-gradient(ellipse at center,#243d5b,#101827 72%)}
.et-transition-screen.is-arrival{pointer-events:none;animation:none}.et-transition-screen.is-done{opacity:0;transition:opacity .14s ease-out}
.et-transition-art{position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .19s ease}
.et-transition-art.is-ready{opacity:.88}
.et-transition-screen.has-art .et-transition-copy{align-self:end;margin-bottom:clamp(14px,7vh,80px)}
.et-transition-copy{display:grid;justify-items:center;gap:12px;text-align:center;max-width:100%}
.et-transition-badge{display:inline-block;font:italic 950 clamp(26px,8vw,66px)/.96 system-ui,sans-serif;letter-spacing:-.05em;color:#fff6e2;text-shadow:0 3px 0 #101827,0 4px 16px #0008;white-space:nowrap;background:#101827e8;border:1px solid #7293b9;border-radius:10px;padding:.24em .43em .30em;transform:skewX(-5deg)}
.et-transition-badge b{color:#ffac49}.et-transition-caption{color:#fff0d2;font:850 clamp(13px,3.8vw,21px)/1.2 system-ui,sans-serif;letter-spacing:.09em;text-shadow:0 1px 5px #000,0 0 12px #000}
#story-loading-screen .et-transition-badge{font-size:clamp(27px,9vw,64px);background:transparent;border:0;padding:0}
@keyframes et-curtain-in{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.et-transition-screen,.et-transition-screen.is-done,.et-transition-art{animation:none;transition:none}}
`;document.head.append(css);
const badge=()=>'<span class="et-transition-badge">EXAM <b>TRAP</b></span>';
function paint({arrival=false,art='',label=''}={}){
 if(!document.body)return null;
 const el=document.createElement('div');el.className='et-transition-screen'+(arrival?' is-arrival':'');el.setAttribute('aria-hidden','true');
 if(art){const img=new Image();img.className='et-transition-art';img.alt='';img.onload=()=>{el.classList.add('has-art');img.classList.add('is-ready')};img.src=art;if(img.complete&&img.naturalWidth)img.onload();el.append(img)}
 const copy=document.createElement('div');copy.className='et-transition-copy';copy.innerHTML=badge();
 if(label){const caption=document.createElement('span');caption.className='et-transition-caption';caption.textContent=label;copy.append(caption)}
 el.append(copy);document.body.append(el);return el;
}
function clearArrival(){clearTimeout(arrivalTimer);arrival?.remove();arrival=null;document.documentElement.classList.remove('et-transition-arrival')}
function reset(){clearTimeout(timer);clearTimeout(recover);screen?.remove();screen=null;busy=false;clearArrival()}
function route(href){try{const u=new URL(href,location.href);if(u.origin===location.origin&&u.pathname.startsWith(ROOT))return u}catch(_){}return null}
function eligible(u){if(!u||u.href===location.href)return false;const a=group(here),b=group(target(u));return !!a&&!!b&&(a!==b||a==='map')&&(u.pathname!==location.pathname||u.search!==location.search)}
function navigate(href,{art='',label=''}={}){
 const u=new URL(href,location.href);
 if(busy)return;
 clearArrival();
 if(!eligible(route(u.href))||reduce()){location.assign(u.href);return}
 busy=true;screen=paint({art,label:label||name(u)});
 timer=setTimeout(()=>{
  if(group(target(u))!=='level')try{sessionStorage.setItem(KEY,JSON.stringify({url:u.href,expires:Date.now()+5000,label:label||name(u)}))}catch(_){}
  location.assign(u.href);
 },screen?(art?650:270):0);
 recover=setTimeout(reset,4200);
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button>0)return;
 const a=e.target?.closest?.('a[href]');if(!a||a.hasAttribute('download')||(a.getAttribute('target')&&a.getAttribute('target')!=='_self')||a.getAttribute('aria-disabled')==='true')return;
 const u=route(a.getAttribute('href'));if(!eligible(u)||reduce())return;
 e.preventDefault();navigate(u.href);
});
let arrived=null;try{const m=JSON.parse(sessionStorage.getItem(KEY)||'null');if(m?.url===location.href&&m.expires>Date.now()&&!reduce()){arrived=m;sessionStorage.removeItem(KEY)}else if(m&&m.expires<=Date.now())sessionStorage.removeItem(KEY)}catch(_){}
if(arrived){
 document.documentElement.classList.add('et-transition-arrival');
 const reveal=()=>{if(busy){clearArrival();return}arrival=paint({arrival:true,label:arrived.label});arrivalTimer=setTimeout(()=>{arrival?.classList.add('is-done');arrivalTimer=setTimeout(clearArrival,150)},90)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',reveal,{once:true});else reveal();
}
g.addEventListener('pageshow',e=>{if(e.persisted)reset()});
g.ExamTrapTransition=Object.freeze({navigate,badge});
})(window);
