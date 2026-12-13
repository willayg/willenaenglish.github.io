/* Shared district progression facade; existing save keys remain compatible. */
(function(g){'use strict';
const S=()=>g.ExamTrapStory,C=()=>g.ExamTrapCentral;
function stages(){return {...S().stages,...C().stages}}
function ids(district){return district==='school'||district==='central'?Object.keys(C().stages).filter(id=>(C().stages[id].district==='school')===(district==='school')):Object.keys(S().stages)}
function status(id,state=S().read()){return id in C().stages?(C().completed(id)?'done':C().unlocked(id)?'next':'locked'):S().status(id,state)}
function count(district){return district==='central'||district==='school'?ids(district).filter(id=>C().completed(id)).length:S().read()?.everCompleted?.length||0}
function gameURL(id,test=false,state=S().read()){if(id in C().stages)return C().gameURL(test,id);return S().gameURL(id,'../',!test&&status(id,state)==='next',state)}
function fromNode(node){return node.getAttribute('data-mission')||S().fromHref(node.getAttribute('href'))}
function render(node,district,suffix=''){g.ExamTrapMapUI.progress(node,count(district),ids(district).length,suffix)}
g.ExamTrapMapProgress=Object.freeze({stages,ids,status,count,gameURL,fromNode,render});
})(window);