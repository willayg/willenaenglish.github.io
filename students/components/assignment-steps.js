/* Shared, presentation-only assignment step routes. The apps still enforce the assigned modes. */
(function(root){
'use strict';
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const labels={quiz:'퀴즈',spelling_test:'철자',spelling_coach:'철자 코치',speaking:'말하기',coach:'문장 코치',unscramble:'문장 배열',choose:'빈칸 선택',check:'Right or Wrong?',hunt:'Spot the Mistake'};
const modes={word:['quiz','spelling_test','spelling_coach','speaking'],sentence:['coach','unscramble','speaking'],grammar:['choose','check','hunt']};
function allowed(app,mode){return !!modes[app]?.includes(mode)}
function steps(a){
 if(!uuid.test(String(a?.id||''))||a.start_mode==='continue'||!Array.isArray(a.required_modes)||!modes[a.app])return [];
 return [...new Set(a.required_modes)].filter(mode=>allowed(a.app,mode)).map(mode=>{
  const p=a.progress?.modes?.[mode],total=Number(p?.total),clean=Number(p?.clean??p?.done);
  const known=Number.isFinite(total)&&total>0&&Number.isFinite(clean);
  return {mode,label:labels[mode],done:known&&clean>=total,count:known?Math.max(0,Math.min(total,clean))+'/'+total:''};
 });
}
function addStep(href,mode){const u=new URL(href,location.origin);u.searchParams.set('practice_step',mode);return u.pathname+u.search}
function validLaunchStep(u){
 const q=u.searchParams,vals=q.getAll('practice_step');
 if(!vals.length)return true;
 const app={'/students/vocab-study/':'word','/students/sentence-genius/':'sentence','/students/grammar-books/':'grammar'}[u.pathname];
 if(vals.length!==1||!allowed(app,vals[0])||!uuid.test(q.get('pilot_homework')||''))return false;
 const keys={word:['open','pilot_homework','practice_step'],sentence:['homework','pilot_homework','practice_step'],grammar:['book','homework','pilot_homework','practice_step']}[app];
 if([...q].length!==keys.length||!keys.every(k=>q.getAll(k).length===1))return false;
 if(app==='word'&&q.get('open')!=='wordtest'||app!=='word'&&q.get('homework')!==q.get('pilot_homework')||app==='grammar'&&!uuid.test(q.get('book')||''))return false;
 return true;
}
function takeStep(app){const u=new URL(location.href),mode=u.searchParams.get('practice_step');if(!mode)return '';u.searchParams.delete('practice_step');history.replaceState(history.state,'',u.pathname+u.search+u.hash);return allowed(app,mode)?mode:''}
root.WillenaAssignmentSteps={steps,allowed,addStep,validLaunchStep,takeStep};
})(typeof window==='undefined'?globalThis:window);
