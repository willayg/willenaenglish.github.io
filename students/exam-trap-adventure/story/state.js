/* Exam Trap Chapter One: browser-local story progress, separate from individual game records. */
(function(global){
'use strict';
const KEY='exam-trap-chapter-one-v1';
const P=()=>global.ExamTrapPilot;const pilotKey=()=>KEY+':pilot:'+P().owner;
const stages={
 y1:{id:'y1',who:'예린',character:'girl',name:'Apt',grammar:'Be Verb',path:'sunrise/',time:'06:10',location:'가람동',art:'yerin.webp'},
 j1:{id:'j1',who:'지훈',character:'boy',name:'빌라',grammar:'Be Verb',path:'villa/',time:'06:10',location:'가람동',art:'jihoon.webp'},
 y2:{id:'y2',who:'예린',character:'girl',name:'단지',grammar:'Present Simple',path:'danji/',time:'06:25',location:'가람동'},
 j2:{id:'j2',who:'지훈',character:'boy',name:'시장',grammar:'Imperatives',path:'market-arcade/',time:'07:10',location:'가람동'},
 y3:{id:'y3',who:'예린',character:'girl',name:'지하철역',grammar:'Present Progressive',path:'subway/?character=girl&v=14',time:'07:30',location:'가람동'},
 j3:{id:'j3',who:'지훈',character:'boy',name:'잘못 탄 전철',grammar:'Do / Does',path:'subway/?character=boy&v=14',time:'07:30',location:'가람동'}
};
function legacyOrder(first){return first==='boy'?['j1','y1','j2','y2','j3','y3']:['y1','j1','y2','j2','y3','j3']}
function order(first){return first==='boy'?['j1','j2','j3','y1','y2','y3']:['y1','y2','y3','j1','j2','j3']}
function completed(s){return Array.isArray(s.completed)?s.completed:legacyOrder(s.first).slice(0,s.index)}
function nextId(s){return order(s.first).find(id=>!completed(s).includes(id))}

function lifetime(s){const done=[...new Set([...(s.everCompleted||[]),...completed(s)])].filter(id=>stages[id]);const unlocked=new Set([...(s.unlocked||[]),...done]);const next=nextId(s);if(next)unlocked.add(next);return {everCompleted:done,unlocked:[...unlocked].filter(id=>stages[id])};}
function read(){try{
 if(P()?.requested){
  if(!P().active)return null;
  const done=P().completed().filter(id=>stages[id]);let x=JSON.parse(localStorage.getItem(pilotKey())||'null');
  if(!x||!['girl','boy'].includes(x.first)||typeof x.run!=='string'){
   if(!done.length)return null;
   x={first:done.includes('y1')?'girl':'boy',run:crypto.randomUUID()};localStorage.setItem(pilotKey(),JSON.stringify(x));
  }
  const state={first:x.first,run:x.run,index:done.length,completed:done,everCompleted:done,unlocked:done};
  return {...state,...lifetime(state)};
 }
 const x=JSON.parse(localStorage.getItem(KEY)||'null');if(!x||!['girl','boy'].includes(x.first)||!Number.isInteger(x.index)||x.index<0||x.index>6||typeof x.run!=='string')return null;const done=completed(x);return {...x,completed:done,index:done.length,...lifetime(x)}}catch(_){return null}}
function write(x){try{if(P()?.requested){if(!P().active)return false;localStorage.setItem(pilotKey(),JSON.stringify({first:x.first,run:x.run}));}else localStorage.setItem(KEY,JSON.stringify(x));return true}catch(_){return false}}
function start(first){if(!['girl','boy'].includes(first))return null;resetFullscreenChoice();if(P()?.requested){if(!P().active)return null;const x={first,run:crypto.randomUUID()};return write(x)?read():null}const previous=read();const s={first,index:0,completed:[],everCompleted:previous?.everCompleted||[],unlocked:[...new Set([...(previous?.unlocked||[]),order(first)[0]])],run:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};return write(s)?s:null}
function current(s=read()){return s&&stages[nextId(s)]||null}
function status(id,s=read()){if(!s)return 'locked';return nextId(s)===id?'next':lifetime(s).everCompleted.includes(id)?'done':lifetime(s).unlocked.includes(id)?'open':'locked'}
function finish(id,run){if(P()?.requested)return P().active;const s=read();if(!s||s.run!==run||current(s)?.id!==id)return false;const updated={...s,completed:[...completed(s),id],index:completed(s).length+1};return write({...updated,...lifetime(updated)})}
function gameURL(id,from='../',story=true,s=read()){const q=stages[id];if(!q)return from+'story/';const u=new URL(from+q.path,location.href);if(story&&s){u.searchParams.set('story','1');u.searchParams.set('step',id);u.searchParams.set('run',s.run);u.searchParams.set('rev','chapter1-v1')}else if(!story)u.searchParams.set('map','1');return P()?.active?P().url(u.href):u.href}
function fromHref(h){const u=new URL(h,location.href),p=u.pathname;return p.endsWith('/sunrise/')?'y1':p.endsWith('/villa/')?'j1':p.endsWith('/danji/')?'y2':p.endsWith('/market-arcade/')?'j2':p.endsWith('/subway/')?(u.searchParams.get('character')==='boy'?'j3':'y3'):null}
/* Fullscreen belongs to a document: ask on the actual level, not before navigation. */
const FULLSCREEN_KEY='exam-trap-fullscreen-choice';
function resetFullscreenChoice(){try{sessionStorage.removeItem(FULLSCREEN_KEY)}catch(_){}}
function fullscreenChoice(){try{return sessionStorage.getItem(FULLSCREEN_KEY)}catch(_){return null}}
function rememberFullscreenChoice(value){try{sessionStorage.setItem(FULLSCREEN_KEY,value)}catch(_){}}
function offerFullscreen(onDone){
 const el=document.documentElement,request=el.requestFullscreen||el.webkitRequestFullscreen;
 const active=document.fullscreenElement||document.webkitFullscreenElement;
 if(active||typeof request!=='function'||(document.fullscreenEnabled===false&&!document.webkitFullscreenEnabled)||fullscreenChoice()==='no')return false;
 const dialog=document.createElement('dialog');
 if(typeof dialog.showModal!=='function')return false;
 const css=document.createElement('style');css.textContent=`
 #exam-fullscreen-prompt{position:fixed;box-sizing:border-box;width:min(380px,calc(100vw - 32px));max-height:90dvh;overflow:auto;inset:0;margin:auto;padding:24px;border:1px solid #d7b985;border-radius:16px;background:#171d2b;color:#fff;text-align:center;box-shadow:0 20px 70px #0009;z-index:100001;font:15px system-ui,sans-serif}
 #exam-fullscreen-prompt::backdrop{background:#070a14e8}
 #exam-fullscreen-prompt .full-icon{font-size:38px;line-height:1;color:#ffe2aa;margin-bottom:14px}
 #exam-fullscreen-prompt h2{font:900 23px/1.3 system-ui,sans-serif;color:#fff;margin:0 0 12px}
 #exam-fullscreen-prompt p{font:500 15px/1.6 system-ui,sans-serif;color:#d7dfeb;margin:0 0 20px;word-break:keep-all}
 #exam-fullscreen-prompt .full-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #exam-fullscreen-prompt button{font:800 14px system-ui,sans-serif;min-height:46px;padding:12px 8px;border:1px solid #657187;border-radius:9px;cursor:pointer;background:#272f40;color:#fff}
 #exam-fullscreen-prompt #exam-full-yes{background:#eacb91;color:#172331;border-color:#eacb91}
 #exam-fullscreen-prompt button:focus-visible{outline:3px solid #fff;outline-offset:2px}
 `;
 document.head.append(css);dialog.id='exam-fullscreen-prompt';dialog.setAttribute('aria-labelledby','exam-full-title');dialog.setAttribute('aria-describedby','exam-full-text');
 dialog.innerHTML='<div class="full-icon" aria-hidden="true">⛶</div><h2 id="exam-full-title">전체 화면으로 플레이할까요?</h2><p id="exam-full-text">이 게임은 전체 화면에서 플레이하면 더 편하게 즐길 수 있어요.</p><div class="full-actions"><button id="exam-full-no" type="button">그냥 시작하기</button><button id="exam-full-yes" type="button">전체 화면으로</button></div>';
 document.body.append(dialog);
 let settled=false;
 function complete(choice){if(settled)return;settled=true;rememberFullscreenChoice(choice);if(dialog.open)dialog.close();dialog.remove();css.remove();onDone();}
 dialog.querySelector('#exam-full-no').onclick=()=>complete('no');
 dialog.querySelector('#exam-full-yes').onclick=()=>{try{const result=request.call(el);if(result&&typeof result.then==='function'){let timer=setTimeout(()=>complete('yes'),1500);Promise.resolve(result).catch(()=>{}).finally(()=>{clearTimeout(timer);complete('yes')});}else complete('yes');}catch(_){complete('yes');}};
 dialog.addEventListener('cancel',e=>{e.preventDefault();complete('no')});
 try{dialog.showModal();dialog.querySelector('#exam-full-yes').focus();return true}catch(_){dialog.remove();css.remove();return false}
}
/* One automatic launch lifecycle; chapter adapters own access and completion. */
function installLaunch({returnHref='../map/',manual=false}={}){
const p=new URLSearchParams(location.search);if(!['story','map','playtest'].some(key=>p.get(key)==='1'))return false;
const menu=document.getElementById('menu'),finishPanel=document.getElementById('finish'),startButton=document.getElementById('start');if(!menu||!finishPanel||!startButton)return false;
// Direct standalone preview: preserve explicit character selection and scene previews,
// but reuse the loader and return navigation. No automatic launch or progress writes.
if(manual){global.ExamTrapLoading?.setReturnHref(returnHref);const next=document.getElementById('result-continue');if(next)next.href=returnHref;return true;}
for(const a of menu.querySelectorAll('a')){if(a.getAttribute('href')?.includes('../map/')||a.getAttribute('href')?.includes('../city/'))a.href=returnHref;else a.hidden=true}for(const details of menu.querySelectorAll('details'))details.hidden=true;
/* During story mode the old standalone menu is never visible, even while art loads. */
const loading=global.ExamTrapLoading;loading?.mount();loading?.setReturnHref(returnHref);
let autoPending=true,fullscreenHandled=false,awaitingFullscreen=false;const readyObserver=new MutationObserver(tryAutoStart);
function cleanup(){readyObserver.disconnect();document.removeEventListener('visibilitychange',tryAutoStart);}
function tryAutoStart(){if(!autoPending||awaitingFullscreen||document.hidden||startButton.disabled||menu.hidden)return;
if(!fullscreenHandled){fullscreenHandled=true;awaitingFullscreen=true;const shown=offerFullscreen(()=>{awaitingFullscreen=false;tryAutoStart()});if(shown)return;awaitingFullscreen=false;}
autoPending=false;cleanup();
try{startButton.click();if(menu.hidden){loading?.close();}else{loading?.fail('게임을 시작하지 못했습니다.');}}catch(e){loading?.fail(String(e.message||e));}}
readyObserver.observe(startButton,{attributes:true,attributeFilter:['disabled']});
document.addEventListener('visibilitychange',tryAutoStart);
const statusNode=document.getElementById('loading')||document.getElementById('load');
if(statusNode){const statusObserver=new MutationObserver(()=>{const msg=statusNode.textContent;if(/error|failed/i.test(msg)&&!menu.hidden)loading?.fail(msg)});statusObserver.observe(statusNode,{childList:true,characterData:true,subtree:true});if(/error|failed/i.test(statusNode.textContent))loading?.fail(statusNode.textContent);}
setTimeout(tryAutoStart,0);
for(const a of finishPanel.querySelectorAll('a'))a.hidden=true;const again=document.getElementById('again');if(again)again.hidden=true;
const restart=document.getElementById('restart')||document.getElementById('reset');
if(restart){restart.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();location.reload();},true);}
const next=document.getElementById('result-continue');if(next){next.hidden=false;next.href=returnHref;}
return true;
}
async function installGame(id){const p=new URLSearchParams(location.search);const isStory=p.get('story')==='1',fromMap=p.get('map')==='1';if(P()?.requested){if(!await P().ready)return;if(!isStory&&!fromMap){location.replace(P().url('../map/'));return}}if(!isStory&&!fromMap)return;const s=read();if(isStory&&(!s||s.run!==p.get('run')||p.get('step')!==id||current(s)?.id!==id)){location.replace(P()?.active?P().url('../map/?story=1'):'../map/?story=1');return}if(P()?.active&&(!s||status(id,s)==='locked'||!P().authorize(id))){location.replace(P().url('../map/?story=1'));return}
const q=stages[id],sel=document.getElementById('character');if(sel){sel.value=q.character;sel.dispatchEvent(new Event('change'));sel.disabled=true;sel.closest('label')?.setAttribute('hidden','')}
if(!installLaunch({returnHref:isStory?'../map/?story=1':'../map/'}))return;
let recorded=false;
global.ExamTrapStoryComplete=function(){if(recorded||!isStory)return;recorded=finish(id,p.get('run'));};

}
global.ExamTrapStory={stages,order,read,start,current,status,finish,gameURL,fromHref,installGame,installLaunch};
})(window);