import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const mod=src=>import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const {puzzle}=await mod(source('locks.js'));
const {findOutboxes,createRewardDrainer,writeOutbox,readOutbox,setRewardOutboxNotice}=await mod(source('phonics-outbox.js'));
const gorge=source('gorge.js');
const key=Function('stage','index','kind','lock','return '+gorge.match(/const rewardKey=(.*);/)[1]);
const combos=['pet','ten','pen'];
for(const a of combos)for(const b of combos.filter(w=>w!==a)){
 const order=[a,b,combos.find(w=>w!==a&&w!==b)];
 const make=()=>puzzle('repair',{code:'pet',all:combos,combos,repairWords:order,wordAudio:w=>w,shuffle:a=>[...a].reverse()});
 for(let i=0;i<3;i++){
  const lock=make()(i);
  assert.equal(lock.audio[0],order[i]);
  assert.equal(key(4,i,'repair',lock),order[i]);
  assert.equal(lock.answer,order[i][i]);
  assert.equal(lock.face[i],'_');
 }
}
assert.equal(key(4,0,'rhyme',{face:'cot'}),'cot');
const map=new Map();
globalThis.localStorage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const prefix='test:student1:';
const list=()=>findOutboxes(prefix);
const events=[{seq:1,kind:'answer',row:1,part:0,key:'p_n',response:'e'},{seq:2,kind:'answer',row:2,part:0,key:'pe_',response:'t'},{seq:3,kind:'finish'}];
const run={realm:'short-e',stage:5,events,closed:true,delivery_failures:4,blocked:{at:Date.now(),code:'P0001'}};
writeOutbox(prefix+'a',run);writeOutbox('test:student2:a',run);
setRewardOutboxNotice('stage','pending',()=>assert.fail());
let calls=0;
const drainer=createRewardDrainer({list,send:async(s,batch)=>{
 calls++;assert.deepEqual(batch,events);
 if(calls===1)throw Error('offline');
 return {next_seq:4};
}});
await Promise.all([drainer.flush(),drainer.flush()]);
assert.equal(calls,1);
assert.deepEqual(readOutbox(prefix+'a').events,events);
await drainer.flush();
assert.equal(calls,1);
await drainer.flush({type:'online'});
assert.equal(calls,2);
assert.equal(drainer.pending,false);
assert.deepEqual(readOutbox('test:student2:a'),run);
writeOutbox(prefix+'b',{...run,realm:'frozen',stage:1,blocked:{code:'delivery',at:Date.now()-310000}});
writeOutbox(prefix+'c',{...run,realm:'lost-isles',stage:1,blocked:{code:'restart',at:Date.now()-310000}});
await drainer.flush();
assert.equal(calls,3);
assert.equal(readOutbox(prefix+'b'),null);
assert.deepEqual(readOutbox(prefix+'c').events,events);
assert.doesNotMatch(source('phonics-stage-rewards.js')+source('phonics-rewards.js')+source('phonics-finale.js'),/Rewards pending|Rewards need retry|저장 다시 시도|Rewards paused/);
console.log('Passed all repair permutations, silent delivery, concurrent flush, offline retry, account isolation and restart preservation.');
