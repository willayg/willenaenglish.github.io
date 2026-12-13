/* Shared Chapter 2 access and lifetime progress. Chapter 1 save format stays intact. */
(function(g){'use strict';
const stages=Object.freeze({j4:{id:'j4',who:'지훈',character:'boy',name:'버스 추격',time:'07:45',location:'중앙동',art:'bus-sparrow.webp',path:'bus-chase/'},y4:{id:'y4',who:'예린',character:'girl',name:'폭주 버스',time:'07:40',location:'중앙동',art:'bus-dragonfly.webp',path:'runaway-bus/'},j5:{id:'j5',who:'지훈',character:'boy',name:'한 정거장 더',time:'07:55',location:'중앙동 · 학교 앞',art:'school-swallow.webp',path:'review-walk/',requires:'j4'},y5:{id:'y5',who:'예린',character:'girl',name:'시험 직전',time:'07:50',location:'중학교 운동장',art:'schoolyard-butterfly.webp',path:'review-walk/',requires:'y4'}});
// Preview metadata uses the canonical opening lookup but is excluded from unlocks, saves and map counts.
const previewStages=Object.freeze({school12a:{id:'school12a',name:'학교 탈출 · 예린',time:'09:30',location:'중학교 · 학교 탈출',path:'school-escape/',camera:'pan',grammar:'There Is / There Are · 존재 구문'},school11:{id:'school11',name:'킬러문항',time:'08:40',location:'중학교 · 교실',path:'killer-exam/',camera:'static',grammar:'기말고사 · 킬러문항 15개'}});
const IDS=Object.keys(stages),KEY='exam-trap-central-v1';
function ready(){const s=g.ExamTrapStory?.read();return ['y1','y2','y3','j1','j2','j3'].every(id=>s?.everCompleted?.includes(id))}
function completedIds(){try{const v=JSON.parse(localStorage.getItem(KEY)||'{}').completed;return Array.isArray(v)?IDS.filter(id=>v.includes(id)):[]}catch(_){return []}}
function completed(id='j4'){return completedIds().includes(id)}
async function admin(){try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);let r;try{r=await fetch('https://api.willenaenglish.com/.netlify/functions/supabase_auth?action=whoami',{credentials:'include',cache:'no-store',signal:controller.signal})}finally{clearTimeout(timeout)}if(!r.ok)return null;const u=await r.json();return u.success===true&&u.approved===true&&String(u.role).toLowerCase()==='admin'&&u.user_id?u:null}catch(_){return null}}
async function access(){const normal=ready(),u=await admin();let testing=false;if(u){try{testing=JSON.parse(sessionStorage.getItem('exam-trap-playtest-v1:'+u.user_id)||'{}').enabled===true}catch(_){}}return {ready:normal,admin:!!u,identity:u,test:!!u&&(testing||!normal),allowed:normal||!!u}}
function unlocked(id){return !!stages[id]&&ready()&&(!stages[id].requires||completed(stages[id].requires))}
async function verifyLaunch(id='j4'){const p=new URLSearchParams(location.search);if(p.get('playtest')==='1'){return (await admin())?{allowed:true,test:true}:{allowed:false,test:false}}return {allowed:unlocked(id),test:false}}
function finish(auth,id='j4'){if(!IDS.includes(id)||!auth?.allowed||auth.test||!unlocked(id))return false;try{localStorage.setItem(KEY,JSON.stringify({completed:[...new Set([...completedIds(),id])]}));return true}catch(_){return false}}
function gameURL(test=false,id='j4'){const q=stages[id];return '../'+q.path+'?'+(test?'playtest=1':'story=1')+(q.requires?'&mission='+id:'')}
g.ExamTrapCentral=Object.freeze({stages,previewStages,ready,unlocked,completed,completedIds,admin,access,verifyLaunch,finish,gameURL});
})(window);