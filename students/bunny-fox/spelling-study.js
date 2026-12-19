import {studentIdentity,loadUnits} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
import {loadBootstrap} from './campaign.js?v=13-release';
import {checkTunnelPilot,getTunnelWords} from './tunnel-study.js?v=20261219-quiz-rewards';
import {spellingThemeForUnitIndex} from './spelling-levels.js?v=1';

// Staff-only integration preview. Student sessions will use a verified server bank.
export function makeSpellingBank(words) {
 const unique=new Map();
 for(const row of words){
  const en=String(row.en??'').trim().toLowerCase(),ko=String(row.ko??'').trim();
  if(!row.id||!ko||! /^[a-z]+(?:[ -][a-z]+)*$/.test(en)||en.length>80||unique.has(en))continue;
  unique.set(en,Object.assign([ko,en],{lexicalId:row.id}));
 }
 const bank=[...unique.values()];
 for(let i=bank.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]];}
 if(!bank.length)throw Error('No spelling vocabulary in this unit.');
 return bank.slice(0,8);
}
export async function prepareSpelling(params){
 const b=params.get('book'),u=params.get('unit');
 if(!b||!u)throw Error('Choose a textbook and unit.');
 const me=await studentIdentity();
 if(!await checkTunnelPilot(me.id))throw Error('Spelling is in private preview.');
 const data=await loadBootstrap(me.id,b);

 const book=data.books.find(x=>String(x.id)===b);
 if(!book)throw Error('Book unavailable.');
 const units=(await loadUnits(b)).slice().sort((a,b)=>Number(a.unit_number)-Number(b.unit_number));
 const index=units.findIndex(x=>String(x.id)===u);
 if(index<0)throw Error('Unit unavailable.');
 const unit=units[index],theme=spellingThemeForUnitIndex(index);
 const session={id:me.id,book,unit,theme,staff:data.staff===true};
 if(session.staff)return {...session,bank:makeSpellingBank(await getTunnelWords(book,unit))};
 if(params.get('level')!==String(theme.id))return session;
 const {startSpellingRun}=await import('./spelling-rewards.js?v=3');return {...session,...await startSpellingRun(session)};
}
