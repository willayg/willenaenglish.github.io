import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const dir=process.env.PHONICS_TEST_DIR?path.resolve(process.env.PHONICS_TEST_DIR)+path.sep:fileURLToPath(new URL('../students/phonics-genius/',import.meta.url));
function storage(){const m=new Map;return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}
function setup(){let now=1000,tid=0;const timers=new Map(),listeners=new Map(),nodes=new Map();const body={append(b){nodes.set(b.id,b)},remove(){}};const mk=()=>({dataset:{},style:{},setAttribute(){},remove(){nodes.delete(this.id)},append(){},querySelector(){return mk()},classList:{add(){},remove(){}}});const window={addEventListener:(t,f)=>{if(!listeners.has(t))listeners.set(t,[]);listeners.get(t).push(f)},dispatchEvent:e=>{for(const f of listeners.get(e.type)||[])f(e)}};
 class D extends Date {static now(){return now}};const ctx=vm.createContext({console,Date:D,localStorage:storage(),sessionStorage:storage(),window,document:{body,head:{append(){}},getElementById:id=>nodes.get(id)||null,createElement:mk,querySelector(){return true}},CustomEvent:class{constructor(type,params={}){this.type=type;this.detail=params.detail}},setTimeout:(f,n)=>{timers.set(++tid,{f,at:now+n});return tid},clearTimeout:t=>timers.delete(t),AbortSignal,atob,location:{pathname:'/',search:'',hash:'',replace(){}},crypto:globalThis.crypto||{randomUUID:()=>String(Math.random())}});ctx.globalThis=ctx;
 const advance=ms=>{now+=ms;for(const [id,t] of [...timers])if(t.at<=now){timers.delete(id);t.f()}};
 return {ctx,advance,nodes,timers,window}
}
async function modules({ctx},actualNames,stub){
 const map=new Map;
 const get=name=>{if(map.has(name))return map.get(name);const clean=name.split('?')[0].split('/').at(-1);let m;if(actualNames.includes(clean)){m=new vm.SourceTextModule(fs.readFileSync(dir+clean,'utf8'),{context:ctx,identifier:name,importModuleDynamically:async n=>{const q=get(n);if(q.status==='unlinked')await q.link(link);if(q.status==='linked')await q.evaluate();return q}})}else{const defs=stub(name);m=new vm.SyntheticModule(Object.keys(defs),function(){for(const [k,v] of Object.entries(defs))this.setExport(k,v)},{context:ctx,identifier:name})}map.set(name,m);return m};
 const link=async s=>get(s);
 return async name=>{const m=get(name);if(m.status==='unlinked')await m.link(link);if(m.status==='linked')await m.evaluate();return m.namespace}
}
const fixture={id:'qa',reward_eligible:true,preview:false};
const st=setup();let poison=true,hang=false,poisonActive=false,currentLost='new';const committed=new Map;const calls=[];const good=s=>({next_seq:s.at(-1).seq+1,new_points:2,realm_done:false,completed_stages:[],stars:0});
const mod=await modules(st,['phonics-outbox.js','phonics-stage-rewards.js','phonics-rewards.js','finale-ledger.js'],name=>{
 if(name.includes('phonics-account'))return {phonicsAccount:()=>fixture,mergeServerRealm(){},phonicsStageRpc:async b=>{calls.push(['stage',b.p_run]);if(hang&&b.p_run==='hang')return new Promise(()=>{});if(poison&&b.p_run==='p500')throw Object.assign(Error('500'),{status:500});if(poison&&b.p_run==='net')throw Error('network unavailable');if(poison&&b.p_run==='stuck')return {next_seq:0};return good(b.p_events)},phonicsRpc:async b=>{calls.push(['lost',b.p_run||b.p_action]);if(b.p_action==='start'){if(b.p_restart)currentLost='fresh';return {run_id:currentLost,next_seq:committed.get(currentLost)||0,status:'active',row:0,part:0}}if(poison&&b.p_run==='old'||poisonActive&&b.p_run===currentLost)return {next_seq:b.p_events[0].seq};const data={...good(b.p_events),status:'active',run_id:b.p_run};committed.set(b.p_run,data.next_seq);return data}};
 throw Error(name)
});
const stage=await mod('./phonics-stage-rewards.js?v=reward4');const prefix='willena:phonics-stage-run:v2:qa:';
const put=(k,v)=>st.ctx.localStorage.setItem(k,JSON.stringify(v));const read=k=>JSON.parse(st.ctx.localStorage.getItem(k));
const seed=(id,created)=>put(prefix+id,{id,realm:'forest',stage:1,created,closed:true,events:[{seq:0,kind:'answer'}]});
['p500','net','stuck','healthy'].forEach((id,i)=>seed(id,i+1));await stage.flushStageRewards();
assert.deepEqual(calls.splice(0).map(c=>c[1]),['p500','net','stuck','healthy']);assert.equal(read(prefix+'healthy'),null);
for(const id of ['p500','net','stuck'])assert.equal(read(prefix+id).delivery_failures,1);
for(const ms of [5000,15000,45000]){st.advance(ms);await stage.flushStageRewards()}
for(const id of ['p500','net','stuck'])assert.ok(read(prefix+id).blocked);
calls.length=0;st.advance(999999);await stage.flushStageRewards();assert.equal(calls.length,0);
seed('healthy2',5);await stage.flushStageRewards();assert.equal(read(prefix+'healthy2'),null);assert.equal(calls.length,1);
console.log('PASS stage 500/network/nonadvance do not block healthy and quarantine after four failures; no endless retry');
hang=true;seed('hang',6);seed('behind-hang',7);const hangFlush=stage.flushStageRewards();st.advance(20000);await hangFlush;assert.equal(read(prefix+'hang').delivery_failures,1);assert.equal(read(prefix+'behind-hang'),null);hang=false;
const lost=await mod('./phonics-rewards.js?v=reward4');
const lp='willena:phonics-reward-outbox:v2:qa:lost-isles:',legacy='willena:phonics-reward-outbox:v1:qa:lost-isles';
put(legacy,{run:'old',created:1,events:[{seq:0,row:0,part:0,value:'a'}]});put(lp+'later',{run:'later',created:99,closed:true,events:[{seq:0,row:0,part:0,value:'b'}]});
await lost.recoverLostRewards('lost-isles','qa');assert.equal(read(legacy),null);assert.equal(read(lp+'later'),null);assert.equal(read(lp+'old').delivery_failures,1);
const session=lost.createPhonicsRewardSession('lost-isles');assert.equal((await session.start()).run_id,'new');
session.answer(0,0,'a');await session.flush();assert.equal(read(lp+'new'),null);
for(const ms of [5000,15000,45000]){st.advance(ms);await lost.recoverLostRewards('lost-isles','qa')};
assert.ok(read(lp+'old').blocked);assert.ok(st.nodes.get('phonics-reward-notice'));
poison=false;st.nodes.get('phonics-reward-notice').onclick();await Promise.all([stage.flushStageRewards(),lost.recoverLostRewards('lost-isles','qa')]);assert.equal(read(lp+'old'),null);assert.equal(read(prefix+'p500'),null);assert.equal(st.nodes.has('phonics-reward-notice'),false);
console.log('PASS Lost Isles legacy migrates, nonadvancing run isolated, later rewards flush, Lost Isles starts independently, manual retry clears both queues');
// If the poisoned queue is the SAME active run, don't reuse its unconfirmed
// sequence. The user gets the retry/restart path, not an endless loading loop.
poisonActive=true;put(lp+'new',{run:'new',created:1,closed:true,events:[{seq:1,row:0,part:1,value:'b'}],blocked:{message:'poison'}});await assert.rejects(session.start(),e=>e.rewardPending===true);assert.ok(read(lp+'new').blocked);
poisonActive=false;await session.retry();assert.equal(read(lp+'new'),null);assert.equal((await session.start()).next_seq,2);
poisonActive=true;put(lp+'new',{run:'new',created:1,closed:true,events:[{seq:2,row:0,part:2,value:'c'}],blocked:{message:'poison again'}});await assert.rejects(session.start(),e=>e.rewardPending===true);
poisonActive=false;assert.equal((await session.start(true)).run_id,'fresh');assert.equal(read(lp+'new').events.length,1);assert.ok(read(lp+'new').blocked);session.answer(0,0,'d');await session.flush();assert.equal(read(lp+'fresh'),null);
console.log('PASS same active Lost Isles poison surfaces retry, retry resumes authoritative seq, explicit restart preserves old pending and fresh rewards flow');

const actual=setup(),ac=actual.ctx;let stageFlushCalled=0,lostRecoverCalled=0;const token='e30.'+Buffer.from(JSON.stringify({sub:'qa'})).toString('base64url')+'.x';
ac.fetch=async (url,req)=>{const b=JSON.parse(req.body);let payload;if(url.includes('phonics_journey_v1'))payload={success:true,account:fixture,worlds:[],stages:[]};else if(b.p_action==='start')payload={success:true,account:fixture,realm:'lost-isles',run_id:'new',next_seq:0,row:0,part:0,status:'active'};else payload={success:true,account:fixture,realms:{}};return {status:200,ok:true,json:async()=>payload}};
const am=await modules(actual,['phonics-account.js'],name=>{
 if(name.includes('opening-splash'))return {};
 if(name.includes('journey-progress'))return {testMode:()=>false};
 if(name.includes('content.js'))return {studentIdentity:async()=>({id:'qa'}),staffAccessToken:async()=>token};
 if(name.includes('phonics-rewards'))return {recoverLostRewards:()=>{lostRecoverCalled++;return new Promise(()=>{})}};
 if(name.includes('phonics-stage-rewards'))return {bootstrapStageRewards:async()=>{},flushStageRewards:()=>{stageFlushCalled++;return new Promise(()=>{})}};
 throw Error(name)
});
const account=await am('./phonics-account.js?v=reward4');assert.equal((await account.ensurePhonicsAccount()).id,'qa');const started=await account.phonicsRpc({p_action:'start',p_realm:'lost-isles'});assert.equal(started.run_id,'new');await new Promise(r=>setImmediate(r));assert.equal(stageFlushCalled,1);assert.equal(lostRecoverCalled,1);
console.log('PASS actual account boot/start returns despite never-resolving background queue requests');


// Actual stage tracker, with the same production shared drainer.
const tr=setup();const sent=[];const tm=await modules(tr,['phonics-stage-rewards.js','phonics-outbox.js','finale-ledger.js'],name=>{
 if(name.includes('phonics-account'))return {phonicsAccount:()=>fixture,mergeServerRealm(){},phonicsStageRpc:async b=>{sent.push(b);return good(b.p_events)}};
 throw Error(name)
});
const tracker=await tm('./phonics-stage-rewards.js?v=reward4');
const step=()=>new Promise(r=>setImmediate(r));
const reset=()=>tracker.resetStageRewards('forest',1);
tracker.registerStageRecovery('forest',reset);
assert.equal(tracker.rewardAnswer('forest',1,0,0,'0','s','s'),true);await step();
const first=sent.at(-1).p_run;
assert.equal(tracker.rewardAnswer('forest',1,2,0,'2','a','a'),false);
const notice=tr.nodes.get('phonics-tracking-notice');assert.match(notice.textContent,/Rewards paused/);assert.equal(notice.disabled,false);
assert.equal(tracker.rewardFinish('forest',1),false);
assert.equal(JSON.parse(tr.ctx.localStorage.getItem(prefix+first)).correct,1);
notice.onclick();assert.equal(tr.nodes.has('phonics-tracking-notice'),false);
assert.equal(tracker.rewardAnswer('forest',1,0,0,'0','s','s'),true);await step();const replay=sent.at(-1).p_run;assert.notEqual(replay,first);
const pointer='willena:phonics-stage-active:v2:qa:forest:1';tr.ctx.sessionStorage.removeItem(pointer);
assert.equal(tracker.rewardAnswer('forest',1,1,0,'1','a','a'),true);await step();assert.equal(sent.at(-1).p_run,replay);
assert.equal(tracker.rewardFinish('forest',1),true);await step();
assert.equal(tracker.rewardAnswer('river',1,0,0,'0','!!!','b'),false);assert.match(tr.nodes.get('phonics-tracking-notice').textContent,/Rewards paused/);
tracker.resetStageRewards('river',1);assert.equal(tracker.rewardAnswer('river',1,0,0,'0','b','b'),true);await step();
tracker.markRewardPractice('frozen',1);assert.match(tr.nodes.get('phonics-tracking-notice').textContent,/Practice course/);assert.equal(tracker.rewardFinish('frozen',1),false);
tracker.resetStageRewards('frozen',1);
for(const [i,c] of [...'cat'].entries())assert.equal(tracker.rewardAnswer('frozen',1,0,i,'cat',c,c,3),true);
await step();assert.equal(tracker.rewardFinish('frozen',1),true);await step();
console.log('PASS tracker mismatch and regex errors visible, recovery restart preserves prior event, durable cursor restores, legacy practice can replay scored course');
