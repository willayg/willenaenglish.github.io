import {trackFinaleRun,recordFinaleReceipt} from './finale-ledger.js?v=jelly1';
// Every production decision uses this durable stage event queue. The server,
// not this client, selects the expected answer from its immutable catalogue.
import {phonicsAccount,phonicsStageRpc,mergeServerRealm} from './phonics-account.js?v=starsgate1';
import {createRewardDrainer,setRewardOutboxNotice,findOutboxes,readOutbox as read,writeOutbox as write} from './phonics-outbox.js?v=1';
const PREFIX='willena:phonics-stage-run:v2:',ACTIVE='willena:phonics-stage-active:v2:',STAR='willena:phonics-stars:v1:',PREVIEW='willena:phonics-preview-ratings:v2:';
const account=()=>phonicsAccount()||globalThis.__phonicsAccount;
const runKey=(u,id)=>PREFIX+u+':'+id;
const activeKey=(u,realm,stage)=>ACTIVE+u+':'+realm+':'+stage;
const active=(u,realm,stage)=>{try{return sessionStorage.getItem(activeKey(u,realm,stage))}catch{return null}};
const setActive=(u,realm,stage,id)=>{try{if(id)sessionStorage.setItem(activeKey(u,realm,stage),id);else sessionStorage.removeItem(activeKey(u,realm,stage))}catch{}};
let drainer=null,drainerOwner=null,onlineHooked=false;
function rewardNotice(message){const a=account();if(!a?.reward_eligible||a.preview)return;setRewardOutboxNotice('stage',message,()=>void stageDrainer(a).retry())}
function stageDrainer(a){
 if(drainer&&drainerOwner===a.id)return drainer;
 drainerOwner=a.id;
 drainer=createRewardDrainer({
  list:()=>account()?.id===a.id?findOutboxes(PREFIX+a.id+':'):[],
  send:(s,batch)=>phonicsStageRpc({p_action:'sync',p_realm:s.realm,p_stage:s.stage,p_run:s.id,p_events:batch}),
  onPending:(e,s)=>window.dispatchEvent(new CustomEvent('phonics:reward-pending',{detail:{realm:s.realm,error:e.message}})),
  onReceipt:(result,s)=>{recordFinaleReceipt(a.id,s.realm,s.stage,s.id,result);mergeServerRealm(s.realm,{done:result.realm_done,stages:result.completed_stages,best_stars:result.stars},a.id);notify(result);if(result.status==='complete')window.dispatchEvent(new CustomEvent('phonics:checkpoints-changed'))},
  onState:({blocked,pending})=>rewardNotice(blocked?'Rewards need retry · 다시 저장':pending?'Rewards pending · 다시 저장':null)
 });
 return drainer
}
function queue(){const a=account();if(a?.reward_eligible&&!a.preview)void stageDrainer(a).flush()}
function notify(result){window.__phonicsRewardReceipt=result;window.dispatchEvent(new CustomEvent('phonics:reward-receipt',{detail:result}));if(result.new_points||result.new_stars||result.jelly){window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.new_stars||0}}));try{localStorage.setItem('stars:refresh',String(Date.now()))}catch{}}}
export function retryStageRewards(){const a=account();return a?.reward_eligible&&!a.preview?stageDrainer(a).retry():Promise.resolve(null)}
export function flushStageRewards(){const a=account();return a?.reward_eligible&&!a.preview?stageDrainer(a).flush():Promise.resolve(null)}
export async function bootstrapStageRewards(){const a=account();if(!a?.reward_eligible||a.preview)return;if(!onlineHooked){onlineHooked=true;window.addEventListener('online',queue)}try{const result=await phonicsStageRpc({p_action:'status'});for(const [realm,p] of Object.entries(result.realms||{}))mergeServerRealm(realm,p,a.id)}finally{queue()}}
function createRun(a,realm,stage){const id=crypto.randomUUID(),s={id,realm,stage,created:Date.now(),seq:0,row:0,part:0,correct:0,wrong:0,events:[],closed:false};setActive(a.id,realm,stage,id);return s}
// A tracker cursor can fall behind game progress (e.g. a stale pre-rewards save).
// Never invent the missing answer(s) or grade a different question. Keep all
// already queued events, and make the affected stage explicitly replayable.
const TRACKING='willena:phonics-stage-tracking:v2:';
const trackingKey=(u,realm,stage)=>TRACKING+u+':'+realm+':'+stage;
const trackingIssue=(a,realm,stage)=>read(trackingKey(a.id,realm,stage));
const transientIssues=new Map(),recoveryActions=new Map();
export function registerStageRecovery(realm,action){if(typeof action==='function'){recoveryActions.set(realm,action);const n=document.getElementById('phonics-tracking-notice');if(n?.dataset.realm===realm)n.disabled=false}}
function hasPendingFinish(a,realm,stage){for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(PREFIX+a.id+':'))continue;const s=read(k);if(s?.realm===realm&&s.stage===stage&&s.events?.some(e=>e.kind==='finish'))return true}return false}
function issueFor(a,realm,stage){return trackingIssue(a,realm,stage)||transientIssues.get(trackingKey(a.id,realm,stage))}
function showTrackingIssue(a,realm,stage,reason,detail={}){
 const k=trackingKey(a.id,realm,stage),prior=issueFor(a,realm,stage);
 const issue=prior||{realm,stage,reason,at:Date.now(),...detail};
 if(reason==='practice-course'||!write(k,issue))transientIssues.set(k,issue);
 const legacy=issue.reason==='practice-course',label=legacy?'Practice course · Play again for rewards · 연습 모드':'Rewards paused · Play again to save this level · 다시 플레이';
 if(document.body){
  let b=document.getElementById('phonics-tracking-notice');
  if(!b){b=document.createElement('button');b.id='phonics-tracking-notice';b.type='button';b.setAttribute('aria-live','assertive');b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:48px;max-width:calc(100vw - 18px);z-index:2147483001;background:#60455fed;color:#fff3d9;border:1px solid #e5bddc;border-radius:13px;padding:8px 11px;font:600 12px Poppins,sans-serif;box-sizing:border-box;pointer-events:auto';document.body.append(b)}
  b.dataset.realm=realm;b.dataset.stage=String(stage);b.textContent=label;b.onclick=()=>{const action=recoveryActions.get(realm);if(action){void Promise.resolve(action(stage)).catch(()=>{})}};b.disabled=!recoveryActions.has(realm);
 }
 if(!prior){window.dispatchEvent(new CustomEvent('phonics:reward-tracker-error',{detail:issue}));window.dispatchEvent(new CustomEvent('phonics:reward-pending',{detail:{realm,stage,error:reason,replayRequired:true}}))}
 return false;
}
export function markRewardPractice(realm,stage=1){const a=account();if(a?.reward_eligible&&!a.preview)return showTrackingIssue(a,realm,stage,'practice-course');return false}
function clearTrackingIssue(a,realm,stage){
 const k=trackingKey(a.id,realm,stage);transientIssues.delete(k);try{localStorage.removeItem(k)}catch{}
 const b=document.getElementById('phonics-tracking-notice');if(b?.dataset.realm===realm&&Number(b.dataset.stage)===stage)b.remove();
}
function getRun(a,realm,stage,row,part){
 let id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;
 if(s?.closed)s=null;
 // Recover a cursor from durable storage if sessionStorage was lost. Do not
 // switch between open runs merely because a replay has a stale local cursor.
 if(!s&&(row>0||part>0)){
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(PREFIX+a.id+':'))continue;const q=read(k);if(q?.realm===realm&&q.stage===stage&&!q.closed&&q.row===row&&q.part===part&&(!s||q.created>s.created))s=q}
  if(s)setActive(a.id,realm,stage,s.id)
 }
 if(!s&&row===0&&part===0)s=createRun(a,realm,stage);
 return s;
}
export function resetStageRewards(realm,stage){const a=account();if(!a)return;const id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;if(s){s.closed=true;if(s.events.length)write(runKey(a.id,id),s);else try{localStorage.removeItem(runKey(a.id,id))}catch{}}setActive(a.id,realm,stage,null);clearTrackingIssue(a,realm,stage)}
const normal=x=>String(x??'').toLowerCase().trim();
export function rewardAnswer(realm,stage,row,part,key,response,expected,parts=1,demo=false){
 const a=account();if(!a||(!a.reward_eligible&&!a.preview)||!realm||stage<1)return false;
 const issue=issueFor(a,realm,stage);if(issue)return showTrackingIssue(a,realm,stage,issue.reason);
 key=normal(key);response=normal(response);expected=normal(expected);
 if(!/^[a-z0-9_]{1,24}$/.test(key)||!(/^[a-z_]{1,24}$/.test(response))||!(/^[a-z_]{1,24}$/.test(expected))||!Number.isInteger(row)||row<0||!Number.isInteger(part)||part<0||!Number.isInteger(parts)||parts<=part)return showTrackingIssue(a,realm,stage,'invalid-answer',{row,part});
 const s=getRun(a,realm,stage,row,part);
 // A browser history restore can replay an already logged animation or a
 // partial word whose visual save lagged the durable answer cursor. Do not
 // send those previous answers again; the original queued events are intact.
 if(globalThis.__phonicsNavigationResume&&s&&(row<s.row||row===s.row&&part<s.part))return true;
 if(!s||row!==s.row||part!==s.part)return showTrackingIssue(a,realm,stage,'cursor-mismatch',{row,part,trackerRow:s?.row??null,trackerPart:s?.part??null});
 if(!a.preview)trackFinaleRun(a.id,realm,stage,s.id);const correct=response===expected;if(!a.preview)s.events.push({seq:s.seq++,kind:'answer',row,part,key,response,...(demo?{demo:true}:{})});
 if(correct){if(!demo)s.correct++;if(++s.part>=parts){s.part=0;s.row++}}else s.wrong++;
 if(!write(runKey(a.id,s.id),s))return showTrackingIssue(a,realm,stage,'local-save-failed',{row,part});
 if(!a.preview)queue();
 return true;
}
const numStages=realm=>realm.startsWith('echo-')?4:realm.startsWith('short-')||realm.startsWith('long-')||['whisper','windcliff'].includes(realm)?5:1;
export function rewardFinish(realm,stage){
 const a=account();if(!a||(!a.reward_eligible&&!a.preview))return false;const issue=issueFor(a,realm,stage);if(issue)return showTrackingIssue(a,realm,stage,issue.reason);const id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;if(!s||s.closed||s.part!==0||s.row<1){if(globalThis.__phonicsJourney?.stages?.includes(realm+':'+stage)||hasPendingFinish(a,realm,stage)||a.preview&&read(PREVIEW+a.id+':'+realm,{})[stage])return true;return showTrackingIssue(a,realm,stage,'finish-without-tracker',{trackerRow:s?.row??null,trackerPart:s?.part??null})}
 if(a.preview){const k=PREVIEW+a.id+':'+realm,stats=read(k,{}),prev=stats[stage],pct=x=>x.correct/Math.max(1,x.correct+x.wrong);if(!prev||pct(s)>=pct(prev))stats[stage]={correct:s.correct,wrong:s.wrong};write(k,stats);const all=Object.values(stats);if(all.length===numStages(realm)){const correct=all.reduce((n,x)=>n+x.correct,0),wrong=all.reduce((n,x)=>n+x.wrong,0),p=correct/Math.max(1,correct+wrong),stars=p===1?5:p>=.9?4:p>=.8?3:p>=.7?2:1;const ratings=read(STAR+a.id,{});ratings[realm]=Math.max(stars,ratings[realm]||0);write(STAR+a.id,ratings);notify({realm,stage,stars:ratings[realm],realm_done:true,preview:true,new_points:0,new_stars:0})}try{localStorage.removeItem(runKey(a.id,id))}catch{}}
 else{s.events.push({seq:s.seq++,kind:'finish'});s.closed=true;if(!write(runKey(a.id,id),s))return showTrackingIssue(a,realm,stage,'local-save-failed');queue()}
 setActive(a.id,realm,stage,null);return true;
}
