// Per-tab adventure receipts. No local score is ever credited to school.
const key=(owner,realm)=>'willena:phonics-finale:v1:'+owner+':'+realm;
function read(owner,realm){try{return JSON.parse(sessionStorage.getItem(key(owner,realm)))||{}}catch{return {}}}
function write(owner,realm,value){try{sessionStorage.setItem(key(owner,realm),JSON.stringify(value))}catch{}}
export function trackFinaleRun(owner,realm,stage,id){const data=read(owner,realm),old=data[stage];if(old?.id===id)return;if(stage===1){for(const k of Object.keys(data))delete data[k]}data[stage]={id,points:0,seq:-1,done:false};write(owner,realm,data)}
export function recordFinaleReceipt(owner,realm,stage,id,receipt){const data=read(owner,realm),s=data[stage];if(!s||s.id!==id)return;const seq=Number(receipt.next_seq);if(Number.isSafeInteger(seq)&&seq>s.seq){s.seq=seq;s.points+=Math.max(0,Number(receipt.new_points)||0)}s.done=receipt.status==='complete'||s.done;s.realmDone=receipt.realm_done===true||s.realmDone;s.stars=Number(receipt.stars)||s.stars||0;s.jelly=Math.max(s.jelly||0,Math.max(0,Number(receipt.jelly)||0));write(owner,realm,data)}
export function readFinaleReceipt(owner,realm,last){const data=read(owner,realm),s=data[last],all=Object.values(data);return {started:all.length>0,complete:!!s?.done&&all.every(x=>x.done),realmDone:!!s?.realmDone,points:all.reduce((n,x)=>n+x.points,0),jelly:all.reduce((n,x)=>n+(x.jelly||0),0),stars:s?.stars||0}}
export function clearFinaleReceipt(owner,realm){write(owner,realm,{})}
