/* Read-only reconciliation for both the pilot Homework badge and cards. */
(function(root){
'use strict';
function project(data,legacy,now=Date.now()){
 const native=new Set(),seen=new Set(),active=[],late=[],history=[],previews=[];
 const add=(entry,due,done)=>{const time=Date.parse(due||'');(done?history:Number.isFinite(time)&&time<now?late:active).push(entry)};
 for(const p of data.packages||[])for(const r of p.recipients||[])for(const a of r.activities||[]){
  const entry={p,r,a},done=+a.progress?.total>0&&+a.progress?.done>=+a.progress?.total;
  if(p.state==='preview'){previews.push(entry);continue}
  if(r.excused_at||p.state!=='published')continue;
  const id=a.start_mode==='continue'&&a.native_assignment_id?String(a.native_assignment_id).toLowerCase():'';
  if(id&&native.has(id))continue;
  if(id)native.add(id);
  add(entry,p.due_at,done);
 }
 for(const x of legacy.rows||[]){
  const id=String(x.id||'');if(!id||seen.has(id))continue;seen.add(id);
  const linked=/^(?:standard|sentence):([0-9a-f-]{36})$/i.exec(id)?.[1]?.toLowerCase();
  if(linked&&native.has(linked))continue;
  add({x},x.dueAt,x.done||x.archived);
 }
 return {active,late,history,previews,count:active.length+late.length,partial:!!legacy.partial};
}
root.WillenaHomeworkCoexistence={project};
})(typeof window==='undefined'?globalThis:window);
