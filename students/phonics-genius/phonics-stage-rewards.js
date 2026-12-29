// Every production decision uses this durable stage event queue. The server,
// not this client, selects the expected answer from its immutable catalogue.
import {phonicsAccount,phonicsStageRpc,mergeServerRealm} from './phonics-account.js?v=reward3';
const PREFIX='willena:phonics-stage-run:v2:',ACTIVE='willena:phonics-stage-active:v2:',STAR='willena:phonics-stars:v1:',PREVIEW='willena:phonics-preview-ratings:v2:';
const read=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const account=()=>phonicsAccount()||globalThis.__phonicsAccount;
const runKey=(u,id)=>PREFIX+u+':'+id;
const activeKey=(u,realm,stage)=>ACTIVE+u+':'+realm+':'+stage;
const active=(u,realm,stage)=>{try{return sessionStorage.getItem(activeKey(u,realm,stage))}catch{return null}};
const setActive=(u,realm,stage,id)=>{try{if(id)sessionStorage.setItem(activeKey(u,realm,stage),id);else sessionStorage.removeItem(activeKey(u,realm,stage))}catch{}};
let task=null,retry=null;
function rewardNotice(message){const a=account();if(!a?.reward_eligible||a.preview||!document.body)return;let b=document.getElementById('phonics-reward-notice');if(!message){b?.remove();return}if(!b){b=document.createElement('button');b.id='phonics-reward-notice';b.type='button';b.style.cssText='position:fixed;right:9px;bottom:9px;z-index:2147483000;background:#24485eea;color:#f3f1dd;border:1px solid #8cc3b7;border-radius:16px;padding:6px 10px;font:600 12px Poppins,sans-serif';b.onclick=()=>{for(const {k,s} of allRuns(a.id))if(s.blocked){delete s.blocked;write(k,s)}rewardNotice('Saving rewards…');queue()};document.body.append(b)}b.textContent=message;b.setAttribute('aria-label',message+' Tap to retry.');}
function allRuns(u){const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(PREFIX+u+':'))keys.push(k)}return keys.map(k=>({k,s:read(k)})).filter(x=>x.s?.events?.length).sort((a,b)=>a.s.created-b.s.created||a.s.id.localeCompare(b.s.id))}
function pendingRuns(u){return allRuns(u).filter(x=>!x.s.blocked)}
function queue(){if(task)return;clearTimeout(retry);void flushStageRewards().catch(()=>{})}
function notify(result){window.__phonicsRewardReceipt=result;window.dispatchEvent(new CustomEvent('phonics:reward-receipt',{detail:result}));if(result.new_points||result.new_stars){window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.new_stars||0}}));try{localStorage.setItem('stars:refresh',String(Date.now()))}catch{}}}
export async function flushStageRewards(){
 const a=account();if(!a?.reward_eligible||a.preview)return null;if(task)return task;
 task=(async()=>{for(;;){const next=pendingRuns(a.id)[0];if(!next){rewardNotice(allRuns(a.id).some(x=>x.s.blocked)?'Rewards need retry · 다시 저장':null);return null;}const {k,s}=next,batch=s.events.slice(0,100);let result;
 try{result=await phonicsStageRpc({p_action:'sync',p_realm:s.realm,p_stage:s.stage,p_run:s.id,p_events:batch})}
 catch(e){window.dispatchEvent(new CustomEvent('phonics:reward-pending',{detail:{realm:s.realm,error:e.message}}));if(e.status===400||e.status===403||e.status===422){const current=read(k,s);current.blocked={message:String(e.message).slice(0,240),code:e.code||e.status,at:Date.now()};write(k,current);rewardNotice('Rewards need retry · 다시 저장');continue}rewardNotice('Rewards pending · 다시 저장');throw e}
 const current=read(k,s);if(result.next_seq<=batch[0].seq)throw Error('Reward receipt did not advance.');
 current.events=current.events.filter(e=>e.seq>=result.next_seq);
 if(current.closed&&!current.events.length){try{localStorage.removeItem(k)}catch{}}
 else write(k,current);
 mergeServerRealm(s.realm,{done:result.realm_done,stages:result.completed_stages,best_stars:result.stars},a.id);
 notify(result);if(result.status==='complete')window.dispatchEvent(new CustomEvent('phonics:checkpoints-changed'));
 }})().catch(e=>{clearTimeout(retry);retry=setTimeout(queue,5000);throw e}).finally(()=>{task=null});return task
}
export async function bootstrapStageRewards(){const a=account();if(!a?.reward_eligible||a.preview)return;window.addEventListener('online',queue);try{const result=await phonicsStageRpc({p_action:'status'});for(const [realm,p] of Object.entries(result.realms||{}))mergeServerRealm(realm,p,a.id)}finally{queue()}}
function createRun(a,realm,stage){const id=crypto.randomUUID(),s={id,realm,stage,created:Date.now(),seq:0,row:0,part:0,correct:0,wrong:0,events:[],closed:false};setActive(a.id,realm,stage,id);return s}
function getRun(a,realm,stage,row,part){let id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;if(s?.closed)s=null;if(!s&&(row>0||part>0)){for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(PREFIX+a.id+':'))continue;const q=read(k);if(q?.realm===realm&&q.stage===stage&&!q.closed&&q.row===row&&q.part===part&&(!s||q.created>s.created))s=q}if(s)setActive(a.id,realm,stage,s.id)}if(!s&&row===0&&part===0)s=createRun(a,realm,stage);return s}
export function resetStageRewards(realm,stage){const a=account();if(!a)return;const id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;if(s){s.closed=true;if(s.events.length)write(runKey(a.id,id),s);else try{localStorage.removeItem(runKey(a.id,id))}catch{}}setActive(a.id,realm,stage,null)}
const normal=x=>String(x??'').toLowerCase().trim();
export function rewardAnswer(realm,stage,row,part,key,response,expected,parts=1,demo=false){
 const a=account();if(!a||(!a.reward_eligible&&!a.preview)||!realm||stage<1)return;
 key=normal(key);response=normal(response);expected=normal(expected);
 if(!/^[a-z0-9_]{1,24}$/.test(key)||!(/^[a-z_]{1,24}$/.test(response)))return;
 const s=getRun(a,realm,stage,row,part);if(!s||row!==s.row||part!==s.part)return;
 const correct=response===expected;if(!a.preview)s.events.push({seq:s.seq++,kind:'answer',row,part,key,response,...(demo?{demo:true}:{})});
 if(correct){if(!demo)s.correct++;if(++s.part>=parts){s.part=0;s.row++}}else s.wrong++;
 if(!a.preview){if(write(runKey(a.id,s.id),s))queue();else rewardNotice('Cannot save rewards · 다시 저장')}else write(runKey(a.id,s.id),s);
}
const numStages=realm=>realm.startsWith('echo-')?4:realm.startsWith('short-')||realm.startsWith('long-')||['whisper','windcliff'].includes(realm)?5:1;
export function rewardFinish(realm,stage){
 const a=account();if(!a||(!a.reward_eligible&&!a.preview))return;const id=active(a.id,realm,stage),s=id?read(runKey(a.id,id)):null;if(!s||s.closed||s.part!==0||s.row<1)return;
 if(a.preview){const k=PREVIEW+a.id+':'+realm,stats=read(k,{}),prev=stats[stage],pct=x=>x.correct/Math.max(1,x.correct+x.wrong);if(!prev||pct(s)>=pct(prev))stats[stage]={correct:s.correct,wrong:s.wrong};write(k,stats);const all=Object.values(stats);if(all.length===numStages(realm)){const correct=all.reduce((n,x)=>n+x.correct,0),wrong=all.reduce((n,x)=>n+x.wrong,0),p=correct/Math.max(1,correct+wrong),stars=p===1?5:p>=.9?4:p>=.8?3:p>=.7?2:1;const ratings=read(STAR+a.id,{});ratings[realm]=Math.max(stars,ratings[realm]||0);write(STAR+a.id,ratings);notify({realm,stage,stars:ratings[realm],realm_done:true,preview:true,new_points:0,new_stars:0})}try{localStorage.removeItem(runKey(a.id,id))}catch{}}
 else{s.events.push({seq:s.seq++,kind:'finish'});s.closed=true;write(runKey(a.id,id),s);queue()}
 setActive(a.id,realm,stage,null);
}
