/* Shared Chapter 2 access and lifetime progress. Chapter 1 save format stays intact. */
(function(g){'use strict';
const approachStages=Object.freeze({j4:{id:'j4',who:'지훈',character:'boy',name:'버스 추격',time:'07:45',location:'중앙동',art:'bus-sparrow.webp',path:'bus-chase/'},y4:{id:'y4',who:'예린',character:'girl',name:'폭주 버스',time:'07:40',location:'중앙동',art:'bus-dragonfly.webp',path:'runaway-bus/'},j5:{id:'j5',who:'지훈',character:'boy',name:'한 정거장 더',time:'07:55',location:'중앙동 · 학교 앞',art:'school-swallow.webp',path:'review-walk/',requires:'j4'},y5:{id:'y5',who:'예린',character:'girl',name:'시험 직전',time:'07:50',location:'중학교 운동장',art:'schoolyard-butterfly.webp',path:'review-walk/',requires:'y4'}});
// School finale is registered in the campaign; preserve existing saves.
const schoolStages=Object.freeze({school12b:{id:'school12b',district:'school',who:'지훈',character:'boy',requires:'school11',art:'school12b-snail.webp',name:'지민을 찾아서 · 지훈',time:'09:30',location:'중학교 · 학교 탈출',path:'school-escape-boys/',camera:'pan',grammar:'Can / Could / Be Able To'},school12a:{id:'school12a',district:'school',who:'예린',character:'girl',requires:'school11',art:'school12a-hamster.webp',name:'학교 탈출 · 예린',time:'09:30',location:'중학교 · 학교 탈출',path:'school-escape/',camera:'pan',grammar:'There Is / There Are · 존재 구문'},school11:{id:'school11',district:'school',who:'함께',character:null,requires:['j5','y5'],art:'school11-sparrow.webp',name:'킬러문항',time:'08:40',location:'중학교 · 교실',path:'killer-exam/',camera:'static',grammar:'기말고사 · 킬러문항 15개'}});
const stages=Object.freeze({...approachStages,school11:schoolStages.school11,school12a:schoolStages.school12a,school12b:schoolStages.school12b});
const previewStages=Object.freeze({});
const IDS=Object.keys(stages),KEY='exam-trap-central-v1',P=()=>g.ExamTrapPilot;
function ready(){const s=g.ExamTrapStory?.read();return ['y1','y2','y3','j1','j2','j3'].every(id=>s?.everCompleted?.includes(id))}
function completedIds(){if(P()?.requested)return P().active?P().completed().filter(id=>IDS.includes(id)):[];try{const v=JSON.parse(localStorage.getItem(KEY)||'{}').completed;return Array.isArray(v)?IDS.filter(id=>v.includes(id)):[]}catch(_){return []}}
function completed(id='j4'){return completedIds().includes(id)}
async function admin(){try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);let r;try{r=await fetch('https://api.willenaenglish.com/.netlify/functions/supabase_auth?action=whoami',{credentials:'include',cache:'no-store',signal:controller.signal})}finally{clearTimeout(timeout)}if(!r.ok)return null;const u=await r.json();return u.success===true&&u.approved===true&&String(u.role).toLowerCase()==='admin'&&u.user_id?u:null}catch(_){return null}}
async function access(){if(P()?.requested&&!await P().ready)return {ready:false,admin:false,identity:null,test:false,allowed:false};if(P()?.active){const normal=ready();return {ready:normal,admin:false,identity:null,test:false,allowed:normal}}const normal=ready(),u=await admin();let testing=false;if(u){try{testing=JSON.parse(sessionStorage.getItem('exam-trap-playtest-v1:'+u.user_id)||'{}').enabled===true}catch(_){}}return {ready:normal,admin:!!u,identity:u,test:!!u&&(testing||!normal),allowed:normal||!!u}}
function unlocked(id){return !!stages[id]&&ready()&&(!stages[id].requires||[].concat(stages[id].requires).every(completed))}
async function verifyLaunch(id='j4'){const p=new URLSearchParams(location.search);if(p.get('playtest')==='1'){return (await admin())?{allowed:true,test:true}:{allowed:false,test:false}}if(P()?.requested&&!await P().ready)return {allowed:false,test:false};if(P()?.active){const allowed=(p.get('story')==='1'||p.get('map')==='1')&&unlocked(id)&&P().authorize(id);return {allowed,test:false}}return {allowed:unlocked(id),test:false}}

let firstClearMission=null;
function finish(auth,id='j4'){
 if(!IDS.includes(id)||!auth?.allowed||auth.test||!unlocked(id))return false;
 if(P()?.requested)return P().active;
 const wasClear=chapterClear();
 try{localStorage.setItem(KEY,JSON.stringify({completed:[...new Set([...completedIds(),id])]}));}catch(_){return false}
 if(!wasClear&&chapterClear())firstClearMission=id;
 return true;
}
function gameURL(test=false,id='j4'){const q=stages[id];const href='../'+q.path+'?'+(test?'playtest=1':'story=1')+(q.requires?'&mission='+id:'');return !test&&P()?.active?P().url(href):href}
function endingHref(id){return firstClearMission===id?'../chapter-ending/':null}
function chapterClear(){return ready()&&IDS.every(completed)}
async function installSchool(id,returnHref='../school-map/'){const p=new URLSearchParams(location.search);if(!['story','playtest','map'].some(k=>p.get(k)==='1')){if(P()?.requested){location.replace(P().url(returnHref));return {allowed:false,test:false}}return {allowed:true,test:true,standalone:true}}const auth=await verifyLaunch(id);if(!auth.allowed){location.replace(returnHref);return auth}g.ExamTrapStory.installLaunch({returnHref});return auth;}
g.ExamTrapCentral=Object.freeze({chapterClear,endingHref,installSchool,stages,previewStages,ready,unlocked,completed,completedIds,admin,access,verifyLaunch,finish,gameURL});
})(window);