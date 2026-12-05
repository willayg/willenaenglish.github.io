import {createContextMemory,resolveContextSpeech,splitActionClauses} from './context-engine.js';
// Pure regression tests, callable from a browser module or ESM test harness.
export function runContextRegression(){
 const results=[],memory=createContextMemory();memory.sync('home');memory.mention(['letter'],'messenger');
 const letter={id:'letter',key:'letter',aliases:['letter','envelope'],intents:['acquire','inspect'],decision:{rule:{id:'letter'}}};
 const resolve=(phrase,candidates)=>resolveContextSpeech(phrase,{memory,candidates,group:opts=>opts.map(o=>o.id).join(','),clarify:()=> 'clarify'});
 const check=(phrase,actual,expected)=>results.push({phrase,pass:JSON.stringify(actual)===JSON.stringify(expected),actual,expected});
 for(const phrase of ['take it','get it','pick it up','give it to me','give me that','can I have that please','would you mind handing it over','I will take it','let us pick it up','okay lets have a look at it together why dont we','why dont we look at it','shall we have a peek inside it','what does it say'])check(phrase,resolve(phrase,[letter])?.rule?.id,'letter');
 for(const phrase of ["don't take it","I never want to take it","she said take it"])check(phrase,resolve(phrase,[letter]),null);
 memory.sync('boxes');const boxes=['red','blue','yellow'].map(id=>({id,key:id,aliases:[id,id+' box','box'],group:'box',intents:['open','inspect'],decision:{rule:{id}}}));
 for(const phrase of ['open the boxes','open all the boxes','open them one by one','open the rest'])check(phrase,resolve(phrase,boxes),'red,blue,yellow');
 check('open red and blue boxes',resolve('open red and blue boxes',boxes),'red,blue');
 check('open it without focus',resolve('open it',boxes),'clarify');
 memory.mention(['blue']);check('open it with focus',resolve('open it',boxes)?.rule?.id,'blue');
 memory.clarify({options:boxes});check('the yellow one',resolve('the yellow one',boxes)?.rule?.id,'yellow');
 check('take it and read it',splitActionClauses('take it and read it'),['take it','read it']);
 check('red and blue boxes',splitActionClauses('open red and blue boxes'),null);
 check('negated sequence',splitActionClauses("don't open it and take it"),null);
 return results;
}
