// Cloud playtest transport: private, explicitly opted-in, no audio or identity.
export function createCloudPlaytest({storage,gameId,version,endpoint,sessionId:fixedSessionId=null,maxAgeMs=Infinity,onStatus=()=>{},fetcher=globalThis.fetch?.bind(globalThis),clock=globalThis}){
 const queueKey=gameId+'-cloud-outbox-v1';let queue=[],code='',sessionId='',timer=null,sending=false,failures=0,active=false;
 const max=3000;
 const fresh=v=>v?.entry&&(maxAgeMs===Infinity||Date.parse(v.entry.time)>Date.now()-maxAgeMs);
 try{const saved=JSON.parse(storage.getItem(queueKey)||'[]');if(Array.isArray(saved))queue=saved.filter(v=>fresh(v)&&v.sessionId&&v.version).slice(-max);}catch{}
 function persist(){queue=queue.filter(fresh);try{storage.setItem(queueKey,JSON.stringify(queue));}catch{}}
 function status(message){onStatus({active,pending:queue.length,message});}
 function schedule(delay=800){if(timer!==null||!code||!queue.length||sending)return;timer=clock.setTimeout(()=>{timer=null;void flush();},delay);}
 async function flush(){
  if(sending||!code||!fetcher)return false;persist();if(!queue.length)return true;
  sending=true;const first=queue[0],batch=queue.filter(v=>v.sessionId===first.sessionId&&v.version===first.version).slice(0,12);
  const sentCode=code;
  try{const response=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-playtest-code':sentCode},body:JSON.stringify({gameId,sessionId:first.sessionId,version:first.version,entries:batch.map(v=>v.entry)}),keepalive:true,credentials:'omit'});
   if(!response.ok){if(response.status===401||response.status===403){code='';status('Invalid test code. Pending data remains on this device.');return false;}throw Error('HTTP '+response.status);}
   const delivered=new Set(batch.map(v=>v.sessionId+':'+v.entry.id));queue=queue.filter(v=>!delivered.has(v.sessionId+':'+v.entry.id));persist();failures=0;status(queue.length?'Uploading…':'Synced to private test database');return true;
  }catch{failures++;status('Offline or upload unavailable. Will retry.');return false;}
  finally{sending=false;if(code&&queue.length)schedule(Math.min(30000,800*Math.pow(2,Math.min(failures,5))));}
 }
 function start(testCode){if(!/^[a-f0-9]{48}$/.test(testCode))return false;code=testCode;sessionId=fixedSessionId||crypto.randomUUID();active=true;failures=0;status('Cloud test recording');schedule();return true;}
 function add(entry){if(!active||!fresh({entry}))return;queue.push({sessionId,version,entry});if(queue.length>max){queue=queue.slice(-max);status('Offline buffer full; oldest pending events removed.');}persist();schedule();}
 function stop(){active=false;status(queue.length?'Recording stopped; finishing uploads':'Recording stopped; synced');schedule();}
 function clear(){queue=[];persist();status('Pending uploads cleared');}
 persist();
 return {start,add,stop,clear,flush,get active(){return active;},get pending(){return queue.length;}};
}
