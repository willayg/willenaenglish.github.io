/* Exam Trap Chapter One: browser-local story progress, separate from individual game records. */
(function(global){
'use strict';
const KEY='exam-trap-chapter-one-v1';
const stages={
 y1:{id:'y1',who:'예린',character:'girl',name:'Apt',grammar:'Be Verb',path:'sunrise/',time:'06:10',art:'yerin.webp'},
 j1:{id:'j1',who:'지훈',character:'boy',name:'빌라',grammar:'Be Verb',path:'villa/',time:'06:10',art:'jihoon.webp'},
 y2:{id:'y2',who:'예린',character:'girl',name:'단지',grammar:'Present Simple',path:'danji/',time:'06:25'},
 j2:{id:'j2',who:'지훈',character:'boy',name:'시장',grammar:'Imperatives',path:'market-arcade/',time:'07:10'},
 y3:{id:'y3',who:'예린',character:'girl',name:'지하철역',grammar:'Present Progressive',path:'subway/?character=girl&v=14',time:'07:30'},
 j3:{id:'j3',who:'지훈',character:'boy',name:'잘못 탄 전철',grammar:'Do / Does',path:'subway/?character=boy&v=14',time:'07:30'}
};
function order(first){return first==='boy'?['j1','y1','j2','y2','j3','y3']:['y1','j1','y2','j2','y3','j3']}
function read(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(!x||!['girl','boy'].includes(x.first)||!Number.isInteger(x.index)||x.index<0||x.index>6||typeof x.run!=='string')return null;return x}catch(_){return null}}
function write(x){try{localStorage.setItem(KEY,JSON.stringify(x));return true}catch(_){return false}}
function start(first){if(!['girl','boy'].includes(first))return null;const s={first,index:0,run:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};return write(s)?s:null}
function current(s=read()){return s&&stages[order(s.first)[s.index]]||null}
function status(id,s=read()){if(!s)return 'locked';const i=order(s.first).indexOf(id);return i<0?'locked':i<s.index?'done':i===s.index?'next':'locked'}
function finish(id,run){const s=read();if(!s||s.run!==run||current(s)?.id!==id)return false;return write({...s,index:s.index+1})}
function gameURL(id,from='../',story=true,s=read()){const q=stages[id];if(!q)return from+'story/';const u=new URL(from+q.path,location.href);if(story&&s){u.searchParams.set('story','1');u.searchParams.set('step',id);u.searchParams.set('run',s.run);u.searchParams.set('rev','chapter1-v1')}return u.href}
function fromHref(h){const u=new URL(h,location.href),p=u.pathname;return p.endsWith('/sunrise/')?'y1':p.endsWith('/villa/')?'j1':p.endsWith('/danji/')?'y2':p.endsWith('/market-arcade/')?'j2':p.endsWith('/subway/')?(u.searchParams.get('character')==='boy'?'j3':'y3'):null}
function installGame(id){const p=new URLSearchParams(location.search);if(p.get('story')!=='1')return;const s=read();if(!s||s.run!==p.get('run')||p.get('step')!==id||current(s)?.id!==id){location.replace('../map/?story=1');return}
const menu=document.getElementById('menu'),finishPanel=document.getElementById('finish'),startButton=document.getElementById('start');if(!menu||!finishPanel||!startButton)return;
const q=stages[id],sel=document.getElementById('character');if(sel){sel.value=q.character;sel.dispatchEvent(new Event('change'));sel.disabled=true;sel.closest('label')?.setAttribute('hidden','')}
for(const a of menu.querySelectorAll('a')){if(a.getAttribute('href')?.includes('../map/'))a.href='../map/?story=1';else a.hidden=true}for(const details of menu.querySelectorAll('details'))details.hidden=true;
/* During story mode the old standalone menu is never visible, even while art loads. */
const loading=global.ExamTrapLoading;loading?.mount();
let autoPending=true;const readyObserver=new MutationObserver(tryAutoStart);
function cleanup(){readyObserver.disconnect();document.removeEventListener('visibilitychange',tryAutoStart);}
function tryAutoStart(){if(!autoPending||document.hidden||startButton.disabled||menu.hidden)return;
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
const next=document.createElement('a');next.className='primary';next.style.cssText='display:block;text-decoration:none;text-align:center;padding:14px;box-sizing:border-box';next.textContent='다음 이야기 →';next.href='../story/?continue=1';finishPanel.append(next);
const map=document.createElement('a');map.href='../map/?story=1';map.textContent='← 지도';map.style.cssText='display:block;color:#bacbd3;padding:12px 0';finishPanel.append(map);
let recorded=false;
global.ExamTrapStoryComplete=function(){if(recorded)return;recorded=finish(id,p.get('run'));if(!recorded){next.href='../map/?story=1';next.textContent='지도에서 계속하기';return}const n=current();next.textContent=n?'다음: '+n.who+' · '+n.name+' →':'챕터 1 완료 →';};
}
global.ExamTrapStory={stages,order,read,start,current,status,finish,gameURL,fromHref,installGame};
})(window);