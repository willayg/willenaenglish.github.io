import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const map=new Map;globalThis.sessionStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
const src=await readFile(new URL('../students/phonics-genius/finale-ledger.js',import.meta.url),'utf8');
const {trackFinaleRun,recordFinaleReceipt,readFinaleReceipt,clearFinaleReceipt}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
trackFinaleRun('a','short-a',1,'one');recordFinaleReceipt('a','short-a',1,'one',{next_seq:1,new_points:2,status:'active'});
recordFinaleReceipt('a','short-a',1,'one',{next_seq:1,new_points:2,status:'active'}); // duplicate receipt
recordFinaleReceipt('a','short-a',1,'one',{next_seq:2,new_points:0,status:'complete'});
trackFinaleRun('a','short-a',2,'two');recordFinaleReceipt('a','short-a',2,'two',{next_seq:1,new_points:2,status:'active'});
assert.deepEqual(readFinaleReceipt('a','short-a',2),{started:true,complete:false,realmDone:false,points:4,stars:0});
recordFinaleReceipt('a','short-a',2,'two',{next_seq:2,new_points:0,status:'complete',realm_done:true,stars:4});
assert.deepEqual(readFinaleReceipt('a','short-a',2),{started:true,complete:true,realmDone:true,points:4,stars:4});
assert.equal(readFinaleReceipt('b','short-a',2).started,false);
trackFinaleRun('a','short-a',1,'replay');recordFinaleReceipt('a','short-a',1,'one',{next_seq:9,new_points:18,status:'complete',realm_done:true,stars:5});
assert.deepEqual(readFinaleReceipt('a','short-a',2),{started:true,complete:false,realmDone:false,points:0,stars:0});
clearFinaleReceipt('a','short-a');assert.equal(readFinaleReceipt('a','short-a',2).started,false);
console.log('finale ledger: confirmed deltas, duplicate protection, pending, replay isolation, account separation passed');
