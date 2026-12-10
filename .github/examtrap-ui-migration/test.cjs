const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2];
const calls=[],selected=[];
const context={window:{ExamTrapEnglish:{option:(b,v)=>calls.push(['option',v]),finish:c=>calls.push(['finish',c.children.length])}},document:{createElement:t=>{assert.equal(t,'button');return {}}}};
vm.runInNewContext(fs.readFileSync(root+'/shared/ui.js','utf8'),context);
const c={children:[{}],replaceChildren(){this.children=[]},append(b){this.children.push(b)}};
context.window.ExamTrapUI.renderAnswers(c,['am','is','are'],(b,v)=>selected.push([b,v]));
assert.equal(c.children.length,3);assert.equal(c.children[1].textContent,'is');c.children[1].onclick();assert.equal(selected[0][0],c.children[1]);assert.equal(selected[0][1],'is');assert.equal(calls.length,4);assert.equal(calls[3][1],3);
for(const level of ['sunrise','villa','danji','market-arcade','subway','v6','story']){
 const html=fs.readFileSync(root+'/'+level+'/index.html','utf8');
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(!/\bsrc\s*=/.test(m[1])&&m[2].trim())new vm.Script(m[2],{filename:level+'/index.html'});
 if(level!=='story'){assert.equal((html.match(/ExamTrapUI\.renderAnswers\(/g)||[]).length,1);assert(html.includes('../shared/ui.js?v=1'));assert(html.includes('english-guard.js'));for(const id of ['quiz','answers','question','feedback','finish'])assert(html.includes('id="'+id+'"'));}
}
console.log('Shared answer component, language guard integration, and all inline scripts passed.');
