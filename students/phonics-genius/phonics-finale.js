import {goAdventure,returnHome} from './phonics-navigation.js?v=nav1';
import {ORDER,isTest,isRealmOpen,MIN_PASS_STARS} from './journey-progress.js?v=starsgate1';
import {readStars,readPractice} from './achievement-ledger.js?v=account1';
import {readFinaleReceipt,clearFinaleReceipt} from './finale-ledger.js?v=jelly1';
const world={
 forest:['Sleeping Forest','숲','#738c75','#e3b89b','sound-awakening.html'],
 river:['Forgotten River','강','#c28f65','#f0cc9c','forgotten-river.html'],
 'short-a':['Orchard Heights','a','#8d9b66','#eed99b','short-a.html?v=a'],
 'short-e':['Mushroom Vale','e','#a589bb','#f2bbcf','short-a.html?v=e'],
 'short-i':['Crystal Fjord','i','#7d9db7','#a9e8e4','short-a.html?v=i'],
 'short-o':['Ember Canyon','o','#af7965','#ffca91','short-a.html?v=o'],
 'short-u':['Moonlit Spires','u','#8c89bc','#a1d8dc','short-a.html?v=u'],
 frozen:['Frozen Portal','얼음 숲','#729eae','#d5edee','frozen-awakening.html'],
 'long-a':['Amethyst Depths','a–e','#a98bc7','#eed2fb','crystal-lake.html?vowel=a&stage=1'],
 'long-i':['Emerald River','i–e','#689b86','#b5efd3','crystal-lake.html?vowel=i&stage=1'],
 'long-o':['Ruby Caverns','o–e','#b56f79','#f3ab86','crystal-lake.html?vowel=o&stage=1'],
 'long-u':['Sapphire Falls','u–e','#7f99cb','#b7e0fb','crystal-lake.html?vowel=u&stage=1'],
 bridge:['Broken Bridge','다리','#ac9164','#ffe0a5','twin-vowel-islands.html'],
 'lost-isles':['Lost Isles','섬','#709e9e','#f6d3a4','lost-isles.html'],
 tombs:['Fairy Light Tombs','빛','#ad8dba','#ffcfcb','fairy-light-tombs.html'],
 'echo-long':['Echo Temple','신전','#7f9b94','#e7d8ae','echo-temple.html?route=long'],
 whisper:['Whispering Woods','숲','#a284ac','#f8c5cb','whispering-woods.html'],
 windcliff:['Windcliff Peaks','바람','#8cacc2','#e9dbad','windcliff-peaks.html'],
 alien:['Alien Sporelands','별','#a586ab','#ded5ff','alien-sporelands.html'],
 'echo-review':['Echo Temple','신전','#809c97','#ead7ad','echo-temple.html?route=review'],
 roaring:['Roaring Canyons','협곡','#b87562','#ffd6a6','roaring-canyons.html'],
 dunes:['Shifting Dunes','모래 언덕','#bd9669','#bff3d5','shifting-dunes.html'],
 sky:['Sky Kingdom','하늘 왕국','#7c96b9','#f5dfb0','sky-kingdom.html']
};
const icon=(name)=>({next:'<path d="M5 12h13m-6-6 6 6-6 6"/>',again:'<path d="M18 9a7 7 0 1 0 1 6M18 3v6h-6"/>',home:'<path d="M3 10 12 3l9 7v10h-7v-6h-4v6H3Z"/>',explore:'<path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>'}[name]||'');
const svgIcon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon(name)+'</svg>';
const star='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3 40 22 61 24 45 38 50 59 32 48 14 59 19 38 3 24 24 22Z"/><path class="star-shine" d="M32 11 33 27 49 27 36 34 41 48 32 39 23 48 28 34 15 27 30 27Z"/></svg>';
function href(realm){const url=new URL(world[realm][4],location.href);if(isTest())url.searchParams.set('test','bf-orchard-29p7m4k2');return url.href}
const home=()=>new URL('./?temple=1'+(isTest()?'&test=bf-orchard-29p7m4k2':''),location.href).href;
const stages=r=>r.startsWith('short-')||r.startsWith('long-')||['whisper','windcliff'].includes(r)?5:r.startsWith('echo-')?4:1;
let modal,lastOptions,styleReady=false,retryPending=false,trackingError=false;
function style(){if(styleReady)return;styleReady=true;const el=document.createElement('style');el.textContent=`
.phonics-finale-legacy{visibility:hidden!important;pointer-events:none!important}
#phonics-finale{position:fixed;inset:0;z-index:2147483002;display:grid;place-items:center;padding:clamp(6px,2vw,20px);box-sizing:border-box;background:radial-gradient(ellipse at center,#37574965,#0c192cc9);font:600 15px Poppins,system-ui,sans-serif;touch-action:manipulation;color:#fff6df}
#phonics-finale *{box-sizing:border-box}#phonics-finale .pgf-card{position:relative;isolation:isolate;overflow:hidden;width:min(440px,96vw);max-height:96dvh;border-radius:32px;border:1px solid #e7d4b0b0;background:radial-gradient(ellipse at 50% 23%,color-mix(in srgb,var(--accent),transparent 45%),transparent 60%),linear-gradient(145deg,#263b49 0%,color-mix(in srgb,var(--base),#21374b 48%) 48%,#253e40 100%);box-shadow:0 24px 88px #050d1d8c,inset 0 0 28px #ffe3bb12;display:flex;flex-direction:column;align-items:center;text-align:center;gap:clamp(4px,1.4dvh,12px);padding:clamp(12px,3dvh,30px) clamp(14px,4vw,30px);animation:pgf-in .55s ease-out both}#phonics-finale .pgf-bg{position:absolute;width:100%;height:100%;inset:0;z-index:-1;opacity:.8;pointer-events:none}#phonics-finale .pgf-art{width:clamp(75px,24dvh,168px);aspect-ratio:1;position:relative;flex:none}#phonics-finale .pgf-art img{position:absolute;top:17%;left:18%;width:64%;height:71%;object-fit:contain;filter:drop-shadow(0 0 9px var(--accent));animation:pgf-float 3.2s ease-in-out infinite}#phonics-finale .pgf-orbit{position:absolute;width:100%;height:100%;inset:0}#phonics-finale .pgf-name{font-size:11px;letter-spacing:.12em;color:#f7e9c7;text-transform:uppercase;text-shadow:0 1px 4px #2d3346}#phonics-finale h1{all:unset;display:block;font:700 clamp(24px,5dvh,37px)/1.06 Poppins,system-ui,sans-serif;letter-spacing:-.04em;color:#fff5dc;text-shadow:0 2px 5px #2f353f}#phonics-finale .pgf-stars{display:flex;gap:clamp(4px,1.8vw,10px);width:min(95%,325px);justify-content:center;align-items:center}#phonics-finale .pgf-star{aspect-ratio:1;width:19%;max-width:60px;color:#172a3d;filter:drop-shadow(0 2px 3px #15222b)}#phonics-finale .pgf-star path:first-child{fill:#293c4a;stroke:#e9d4ac66;stroke-width:1.6}#phonics-finale .pgf-star .star-shine{fill:#fdf2c1;opacity:.08}#phonics-finale .pgf-star.lit{animation:pgf-star .62s cubic-bezier(.2,1.4,.5,1) both;animation-delay:calc(var(--i)*90ms);filter:drop-shadow(0 0 7px #fff4b9)}#phonics-finale .pgf-star.lit path:first-child{fill:#fff9df;stroke:#ffda8e;stroke-width:2}#phonics-finale .pgf-star.lit .star-shine{fill:#edb56d;opacity:.39}#phonics-finale .pgf-score{display:flex;align-items:baseline;gap:6px;min-height:26px;color:#fff4df;font-weight:600}#phonics-finale .pgf-score:empty{display:none}#phonics-finale .pgf-score .pgf-jelly{display:inline-flex;align-items:center;gap:4px;margin-left:8px;color:#ffe4e8;font-size:clamp(12px,2.6dvh,15px);white-space:nowrap}#phonics-finale .pgf-jelly svg{width:20px;height:20px;flex:none}#phonics-finale .pgf-jelly b{font-size:clamp(19px,4.5dvh,25px);line-height:1}#phonics-finale .pgf-score strong{font-size:clamp(24px,5dvh,34px);font-weight:700;color:#ffecc1;line-height:1}#phonics-finale .pgf-note{font-size:10px;line-height:1.3;min-height:12px;color:#efe3ce}#phonics-finale .pgf-note:empty{display:none}#phonics-finale .pgf-actions{width:100%;display:grid;grid-template-columns:repeat(var(--pgf-button-count,2),minmax(0,1fr));gap:7px}#phonics-finale button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;border:1px solid #f4dbad80;color:#fff6df;background:#203d46aa;border-radius:16px;padding:9px 7px;min-height:43px;font:600 clamp(10px,2.5vw,14px) Poppins,system-ui,sans-serif;text-align:center;line-height:1.1}#phonics-finale button svg{width:21px;height:21px;flex:none}#phonics-finale button:focus-visible{outline:3px solid #fff5c4;outline-offset:2px}#phonics-finale button[disabled]{opacity:.48;cursor:default}#phonics-finale .pgf-next{grid-column:1/-1;min-height:49px;background:linear-gradient(135deg,#eac59b,#f0d6b1);color:#344b48;border-color:#fff0d0;box-shadow:0 3px 15px #e9c39258;font-size:16px}#phonics-finale .pgf-next span{display:flex;flex-direction:column;gap:3px}#phonics-finale .pgf-next small{font-size:10px;color:#52605b}#phonics-finale .pgf-retry{grid-column:1/-1;min-height:34px!important;font-size:11px!important}#phonics-finale button[hidden]{display:none!important}
@keyframes pgf-in{from{opacity:0;transform:translateY(16px) scale(.95)}to{opacity:1;transform:none}}@keyframes pgf-star{from{opacity:.35;transform:scale(.5) rotate(-12deg)}to{opacity:1;transform:none}}@keyframes pgf-float{50%{transform:translateY(-5px)}}@media(max-height:420px) and (min-width:580px){#phonics-finale .pgf-card{width:min(680px,96vw);display:grid;grid-template-columns:35% 1fr;grid-template-rows:auto auto auto auto auto;gap:5px 14px;padding:12px 24px;text-align:center}#phonics-finale .pgf-art{grid-row:1/6;width:min(180px,28vw);align-self:center;justify-self:center}#phonics-finale .pgf-actions,#phonics-finale .pgf-name,#phonics-finale h1,#phonics-finale .pgf-stars,#phonics-finale .pgf-score,#phonics-finale .pgf-note{grid-column:2;justify-self:center}#phonics-finale .pgf-star{max-width:42px}#phonics-finale .pgf-actions{grid-row:6;grid-column:1/-1;display:grid;justify-content:center}#phonics-finale .pgf-actions button{min-height:42px}}@media(prefers-reduced-motion:reduce){#phonics-finale *,#phonics-finale .pgf-card{animation:none!important}}`;document.head.append(el)}
function close(){modal?.remove();modal=null;lastOptions=null}
function art(base,accent){return '<svg class="pgf-orbit" viewBox="0 0 160 160"><circle cx="80" cy="80" r="69" stroke="'+accent+'" opacity=".65" fill="none" stroke-dasharray="2 7" stroke-width="2"/><circle cx="80" cy="80" r="56" stroke="'+accent+'" opacity=".7" fill="'+base+'" fill-opacity=".3" stroke-width="1.2"/>'+Array.from({length:14},(_,i)=>{const a=i*Math.PI*2/14,x=80+66*Math.cos(a),y=80+66*Math.sin(a);return '<path d="M-4 0 0 -7 4 0 0 7Z" transform="translate('+x+' '+y+') rotate('+i*37+')" fill="'+(i%2?accent:'#f5d9a4')+'" opacity=".85"/>'}).join('')+'</svg><img src="./bunny-fox.png" alt="">'}
function greenery(){return '<svg class="pgf-bg" viewBox="0 0 440 480" preserveAspectRatio="none">'+[0,1].map((side)=>'<g transform="'+(side?'translate(440 0) scale(-1 1)':'')+'"><path d="M0 480Q88 313 35 192T0 60M0 405Q48 343 73 294" stroke="var(--accent)" stroke-width="2" fill="none" opacity=".48"/>'+Array.from({length:7},(_,i)=>'<path d="M0 0q16 -18 27 -8q-5 18 -27 8Z" transform="translate('+(18+Math.sin(i)*19)+' '+(410-i*45)+') rotate('+(-45+i*22)+')" fill="var(--accent)" opacity="'+(.25+i*.025)+'"/>').join('')+'</g>').join('')+'</svg>'}
function button(name,label,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=svgIcon(name)+'<span>'+label+'</span>';b.onclick=fn;return b}
export function showPhonicsFinale(realm,options={}){
 if(!world[realm])return false;close();style();lastOptions={realm,options};const [,ko,base,accent]=world[realm];modal=document.createElement('div');modal.id='phonics-finale';modal.innerHTML='<article class="pgf-card" role="dialog" aria-modal="true" aria-label="Adventure complete" style="--base:'+base+';--accent:'+accent+'">'+greenery()+'<div class="pgf-art">'+art(base,accent)+'</div><div class="pgf-name">'+world[realm][0]+'</div><h1>잘했어요!</h1><div class="pgf-stars" role="img"></div><div class="pgf-score" role="status"></div><div class="pgf-note"></div><div class="pgf-actions"></div></article>';
 const actions=modal.querySelector('.pgf-actions'),next=ORDER[ORDER.indexOf(realm)+1],owner=globalThis.__phonicsAccount?.id;
 actions.style.setProperty('--pgf-button-count',options.explore?'3':'2');const call=fn=>{close();fn?.()};const go=()=>{if(options.next&&next)options.next();else if(next)goAdventure(href(next));else returnHome()};
 const primary=button(next?'next':'home',next?'다음':'홈',()=>call(go),'pgf-next pgf-primary');primary.setAttribute('aria-label',next?'다음: '+world[next][0]:'홈');actions.append(primary);
 if(options.explore)actions.append(button('explore','탐험',()=>call(options.explore),'pgf-explore'));
 actions.append(button('again','다시 하기',()=>{if(owner)clearFinaleReceipt(owner,realm);call(options.replay||(()=>goAdventure(href(realm))))},'pgf-again'));
 actions.append(button('home','홈',()=>call(returnHome)));
 const retry=button('again','저장 다시 시도',()=>options.retry?.(),'pgf-retry');retry.hidden=true;actions.append(retry);document.body.append(modal);paint();primary.focus({preventScroll:true});return true;
}
function paint(){if(!modal||!lastOptions)return;const {realm,options}=lastOptions,a=globalThis.__phonicsAccount,preview=a?.preview===true||options.demo===true,school=a?.reward_eligible===true&&!preview;
 const receipt=options.result?.()||readFinaleReceipt(a?.id,realm,stages(realm)),legacyStars=readStars(a?.id)[realm]||0,complete=receipt.complete===true,done=receipt.realmDone===true,priorDone=readPractice(a?.id).worlds.includes(realm)&&legacyStars>0;
 const confirmed=complete&&done,stars=options.demo?4:preview?(Number(receipt.stars)||legacyStars):school?(confirmed?receipt.stars:(!receipt.started&&priorDone?legacyStars:0)):0;
 const score=modal.querySelector('.pgf-score'),note=modal.querySelector('.pgf-note'),starbox=modal.querySelector('.pgf-stars'),next=ORDER[ORDER.indexOf(realm)+1];
 const n=Math.max(0,Math.min(5,Number(stars)||0));if(starbox.dataset.rating!==String(n)){starbox.dataset.rating=String(n);starbox.setAttribute('aria-label',n+' of 5 stars');starbox.innerHTML=Array.from({length:5},(_,i)=>'<span class="pgf-star '+(i<n?'lit':'')+'" style="--i:'+i+'">'+star+'</span>').join('')}
 if(options.demo){score.innerHTML='<strong>+24</strong>';score.setAttribute('aria-label','예시 점수 24, 실제 점수 아님');note.textContent=''}
 else if(preview){score.textContent='';note.textContent=''}
 else if(school&&confirmed){const jelly=Math.max(0,Number(receipt.jelly)||0);score.innerHTML='<strong>+'+Math.max(0,Number(receipt.points)||0)+'</strong> 점'+(jelly?'<span class="pgf-jelly"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19c-3 0-5-2-4-5 1-4 4-8 8-10 4-1 8 2 10 7 2 4 0 8-4 8Z" fill="#f4bcd5" stroke="#fff1d5" stroke-width="1.2"/><path d="M7 10c1-2 2-3 4-3" fill="none" stroke="#fff7ed" stroke-width="2" stroke-linecap="round"/></svg><b>+'+jelly+'</b> 젤리 에너지</span>':'');note.textContent=''}
 else if(school&&!receipt.started&&priorDone){score.textContent='';note.textContent=''}
 else if(school){score.textContent=trackingError?'다시 하기':retryPending?'저장 다시 시도':'저장 중…';note.textContent=trackingError?'다시 플레이하면 저장돼요':''}
 else{score.textContent='';note.textContent=''}
 const primary=modal.querySelector('.pgf-primary'),blocked=!!next&&!preview&&(!school||(!confirmed&&!(!receipt.started&&priorDone))||!isRealmOpen(next));
 const needsStars=!!next&&school&&(confirmed||(!receipt.started&&priorDone))&&n<MIN_PASS_STARS&&!isRealmOpen(next);
 primary.disabled=blocked;
 primary.hidden=needsStars;
 const again=modal.querySelector('.pgf-again');
 if(again){again.classList.toggle('pgf-next',needsStars);}
 if(needsStars){note.textContent='별 3개를 모으면 다음 모험이 열려요!';note.style.fontSize='clamp(13px,2.4dvh,16px)';}
 else note.style.fontSize='';modal.querySelector('.pgf-retry').hidden=!(school&&!confirmed&&receipt.started&&options.retry&&retryPending&&!trackingError);const explore=modal.querySelector('.pgf-explore');if(explore&&realm==='long-u')explore.disabled=!preview&&school&&!confirmed&&!priorDone;
}
let hooks=false;
const by=(s)=>document.querySelector(s);
export function installPhonicsFinale(realm){if(!world[realm])return;if(!hooks){hooks=true;for(const event of ['phonics:reward-receipt','phonics:finale-receipt','phonics:checkpoints-changed','phonics:journey-synced'])window.addEventListener(event,e=>{if(e.detail?.realm===realm||event==='phonics:finale-receipt'){retryPending=!!e.detail?.pending;trackingError=false}paint()});window.addEventListener('phonics:reward-pending',e=>{if(e.detail?.realm===realm){retryPending=true;trackingError=!!e.detail.replayRequired;paint()}})}
 const selector=realm.startsWith('short-')?'#cover':realm.startsWith('echo-')?'#echo-end':['windcliff','whisper'].includes(realm)?'#wind-finish':['forest','river','frozen','bridge','tombs','alien','roaring','dunes','lost-isles','sky'].includes(realm)?'#forest-celebration':null;
 if(!selector)return;const old=by(selector);if(!old)return;const show=()=>{const visible=!old.hidden&&old.style.display!=='none'&&(selector!=='#cover'||document.body.classList.contains('victory-screen'));if(!visible){old.classList.remove('phonics-finale-legacy');return}if(old.classList.contains('phonics-finale-legacy'))return;
 const replay=old.querySelector('#finale-replay,#echo-again,#wind-again,#again,#go'),explore=old.querySelector('#finale-explore,#echo-explore,#wind-explore,#explore'),retry=old.querySelector('#reward-retry');
 const run=el=>()=>{old.classList.remove('phonics-finale-legacy');el.click()};
 old.classList.add('phonics-finale-legacy');
 showPhonicsFinale(realm,{replay:realm.startsWith('short-')?()=>goAdventure(href(realm)):replay?run(replay):null,explore:explore&&!explore.hidden?run(explore):null,retry:retry?()=>retry.click():()=>import('./phonics-stage-rewards.js?v=starsgate1').then(m=>m.retryStageRewards())});
 };
 const o=new MutationObserver(show);o.observe(old,{attributes:true,attributeFilter:['hidden','style']});if(selector==='#cover')o.observe(document.body,{attributes:true,attributeFilter:['class']});show();window.addEventListener('pagehide',()=>o.disconnect(),{once:true});
}
