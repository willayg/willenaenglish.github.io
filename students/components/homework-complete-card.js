/* One-time, date-scoped celebration of a verified transition to completed homework. */
(function(root){
'use strict';
const dateKey=v=>{try{return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v))}catch{return ''}};
function observe(view,student,storage,now=Date.now()){
 if(!student||!view||view.partial)return null;
 const groups=new Map();
 for(const [state,rows] of [['pending',view.active],['pending',view.late],['done',view.history]])for(const row of rows||[]){
  const id=String(row.a?.id||row.x?.id||''),date=row.p?.lesson_date||dateKey(row.x?.created);
  if(!id||!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
  const g=groups.get(date)||{ids:[],count:0,total:0,current:false,pending:false,valid:true};
  g.ids.push(id);g.pending||=state==='pending';
  const due=Date.parse(row.p?.due_at||row.x?.dueAt||'');g.current||=Number.isFinite(due)&&due>=now;
  const p=row.a?.progress;
  if(p&&Number(p.total)>0&&Number.isFinite(Number(p.done))&&p.available!==false){g.count+=Math.min(Number(p.total),Math.max(0,Number(p.done)));g.total+=Number(p.total)}
  else if(row.x&&state==='done'&&row.x.done){}else if(state==='done')g.valid=false;
  groups.set(date,g);
 }
 let saved={};const key='willena:homework-day-celebration:v1:'+student;
 try{saved=JSON.parse(storage.getItem(key)||'{}')||{}}catch{}
 let celebration=null;const next={};
 // A newly assigned additional task changes the set. Celebrate again only after a new pending set was observed.
 for(const [date,g] of [...groups].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,45)){
  const sig=[...new Set(g.ids)].sort().join('|'),previous=saved[date];
  if(g.pending&&g.current)next[date]={sig,pending:true};
  else if(!g.pending&&g.valid&&g.current&&previous?.pending&&previous.sig===sig&&!celebration){
   next[date]={sig,pending:false};celebration={date,total:g.total,done:g.count};
  }else if(previous?.sig===sig)next[date]=previous;
 }
 try{storage.setItem(key,JSON.stringify(next))}catch{}
 return celebration;
}
function show(result){
 if(!result||document.getElementById('willenaHomeworkDone'))return;
 const dialog=document.createElement('dialog');dialog.id='willenaHomeworkDone';dialog.setAttribute('aria-labelledby','willenaHomeworkDoneTitle');
 dialog.style.cssText='width:min(88vw,370px);box-sizing:border-box;text-align:center;border:2px solid #72dce3;border-radius:26px;background:#fff;color:#234e58;padding:27px 22px;box-shadow:0 18px 60px #132b4355;font-family:Poppins,"Noto Sans KR",sans-serif';
 dialog.innerHTML='<style>#willenaHomeworkDone::backdrop{background:#152d477d;backdrop-filter:blur(3px)}#willenaHomeworkDone button:focus-visible{outline:3px solid #ff67ad;outline-offset:3px}@media(prefers-reduced-motion:no-preference){#willenaHomeworkDone[open]{animation:hwWin .3s ease-out}@keyframes hwWin{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:scale(1)}}}</style><svg aria-hidden="true" viewBox="0 0 100 100" width="92" height="92" fill="none"><circle cx="50" cy="50" r="42" fill="#e6fbfc" stroke="#72dce3" stroke-width="3"/><path d="m31 51 13 13 26-30" stroke="#247f88" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="m79 10 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ff67ad"/></svg><h2 id="willenaHomeworkDoneTitle" style="font-size:26px;margin:8px 0;color:#b23e76">숙제 완료!</h2><p style="margin:6px 0 12px;font-weight:650">Great job! 모든 숙제를 마쳤어요.</p><p data-completed-count style="font-size:23px;font-weight:900;margin:8px 0 20px;color:#247f88"></p><button type="button" style="width:100%;background:#e9fbfc;border:2px solid #72dce3;border-radius:15px;padding:12px;font:700 16px Poppins,sans-serif;color:#246e77;cursor:pointer">확인</button>';
 dialog.querySelector('[data-completed-count]').textContent=result.total&&result.done===result.total?result.done+' / '+result.total+' · 100%':'100%';
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);
 if(typeof dialog.showModal==='function')dialog.showModal();else{dialog.setAttribute('open','');dialog.style.position='fixed';dialog.style.zIndex='99999';dialog.querySelector('button').onclick=()=>dialog.remove()}
}
root.WillenaHomeworkCelebration={observe,show};
})(typeof window==='undefined'?globalThis:window);
