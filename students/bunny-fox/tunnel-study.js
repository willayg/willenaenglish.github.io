import {studentIdentity,signedInProfile,loadUnits} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
import {loadBootstrap} from './campaign.js?v=13-release';
export const TUNNELS=Object.freeze([
 ['cave','Escape the Depths','#a9d5bd','crag'],['magma','Magma Tunnel','#ff976f','magma'],
 ['crystal','Crystal Hollow','#c4a3ff','crystal'],['ice','Frozen Abyss','#95e6ff','ice'],
 ['fungal','Fungal Depths','#d3e689','fungal'],['ruins','Forgotten Ruins','#eec98f','ruins'],
 ['water','Flooded Grotto','#6fdccc','water'],['bone','Bone Cavern','#e0b6a6','bone'],
 ['clock','Clockwork Vault','#efc572','clock'],['rift','Gravity Rift','#c5a4ff','rift']
]);
const txt=v=>String(v??'').trim(), norm=v=>txt(v).toLowerCase().replace(/\s+/g,' ');
const endpoint='https://gxwfsqxyuufqtitspfqg.supabase.co/rest/v1/';
const contentKey=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
const ids=(a)=>[...new Set(a.map(txt).filter(Boolean))];
const list=(a)=>encodeURIComponent('('+a.join(',')+')');
const status='&status=in.(review,published)';
const rand=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
export function isTunnelPilot(p){
 if(p?.approved!==true)return false;
 const name=norm(p.name);
 if(p.role==='admin')return name==='will gaule';
 return p.role==='student'&&norm(p.className)==='test'&&['a','b'].includes(name);
}
export async function checkTunnelPilot(userId){
 if(!userId)return false;
 try{return isTunnelPilot(await signedInProfile(userId))}catch{return false}
}
async function rows(query){
 const result=[];
 for(let offset=0;offset<10000;offset+=500){
  const r=await fetch(endpoint+query+'&limit=500&offset='+offset,{headers:{apikey:contentKey,Authorization:'Bearer '+contentKey},signal:AbortSignal.timeout(8500)});
  if(!r.ok)throw Error('Could not load the unit vocabulary.');
  const batch=await r.json();if(!Array.isArray(batch))throw Error('Could not read the unit vocabulary.');
  result.push(...batch);if(batch.length<500)return result;
 }
 throw Error('This unit vocabulary list is too large.');
}
async function lexical(a){
 const groups=[];for(let i=0;i<a.length;i+=60)groups.push(a.slice(i,i+60));
 return (await Promise.all(groups.map(g=>rows('lexical_entries?select=id,canonical_text,translation_ko&id=in.'+list(g)+status)))).flat();
}
const cleanPattern={
 'start ving':['start','시작하다'],'stop ving':['stop','멈추다'],'like ving':['like','좋아하다'],
 'love ving':['love','아주 좋아하다'],'have trouble ving':['have trouble','어려움을 겪다'],
 'have problems ving':['have problems','문제가 있다'],'was/were ving':['was/were','be동사의 과거형 (두 가지)']
};
const item=(lex,settings={})=>{
 let en=txt(lex?.canonical_text||settings.display_english),ko=txt(lex?.translation_ko||settings.display_korean);
 const name=norm(en).replace(/\bv\s*-?\s*ing\b/g,'ving');
 if(Object.hasOwn(cleanPattern,name))[en,ko]=cleanPattern[name];
 if(name==='high'&&ko==='높이')ko='높게';
 return {id:txt(lex?.id),en,ko};
};
export async function getTunnelWords(book,unit){
 const uid=encodeURIComponent(unit.id),bid=encodeURIComponent(book.id);
 const explicit=await rows('unit_vocab_targets?select=lexical_entry_id,priority&unit_id=eq.'+uid+'&active=eq.true&order=priority.desc');
 const indexed=new Map((await lexical(ids(explicit.map(r=>r.lexical_entry_id)))).map(x=>[String(x.id),x]));
 const primary=explicit.map(x=>item(indexed.get(String(x.lexical_entry_id)))).filter(x=>x.id&&x.en&&x.ko);
 if(primary.length)return primary;
 const [occ,collections]=await Promise.all([
  rows('source_content_occurrences?select=lexical_entry_id&unit_id=eq.'+uid+'&occurrence_type=eq.lexical_entry'+status),
  rows('collections?select=id,name,unit_id,metadata&collection_type=eq.word_builder&book_id=eq.'+bid)
 ]);
 const good=collections.filter(c=>{
  const name=norm(c.name),label=norm(c.metadata?.legacy?.language_point);
  const nums=[...txt(c.metadata?.legacy?.unit).matchAll(/\d+/g)].map(m=>Number(m[0]));
  return !/word\s*test/.test(name+' '+label)&&nums.length<=1&&(String(c.unit_id||'')===String(unit.id)||(!c.unit_id&&nums.includes(Number(unit.unit_number))));
 });
 const linked=good.length?await rows('collection_items?select=content_id,settings&content_type=eq.lexical_entry&collection_id=in.'+list(ids(good.map(x=>x.id)))):[];
 const terms=new Map((await lexical(ids([...occ.map(x=>x.lexical_entry_id),...linked.map(x=>x.content_id)]))).map(x=>[String(x.id),x]));
 return [...occ.map(x=>item(terms.get(String(x.lexical_entry_id)))),...linked.map(x=>item(terms.get(String(x.content_id)),x.settings||{}))].filter(x=>x.id&&x.en&&x.ko);
}
export function makeTunnelBank(words){
 const perPrompt=new Map();
 for(const row of words){const k=norm(row.ko);if(!k||!norm(row.en))continue;
  if(!perPrompt.has(k))perPrompt.set(k,new Map());perPrompt.get(k).set(norm(row.en),row);
 }
 const byAnswer=new Map(), pool=new Map();
 for(const [ko,forms] of perPrompt){
  if(forms.size!==1)continue;
  for(const [en,row] of forms){if(!byAnswer.has(en))byAnswer.set(en,row);pool.set(en,row.en)}
 }
 if(pool.size<3)throw Error('This unit needs at least three distinct English–Korean words for Tunnels. Choose another unit.');
 return rand([...byAnswer.values()]).slice(0,8).map(x=>Object.assign([x.ko,x.en,...rand([...pool.entries()].filter(([en])=>en!==norm(x.en)).map(([,v])=>v)).slice(0,2)],{lexicalId:x.id}));
}
export async function prepareTunnel(params){
 const b=params.get('book'),u=params.get('unit'),level=params.get('tunnel');
 if(!b||!u||!TUNNELS.some(x=>x[0]===level))throw Error('Choose a textbook, a unit and a tunnel from the map.');
 const me=await studentIdentity(),data=await loadBootstrap(me.id,b),staff=data?.staff===true;
 if(staff&&!await checkTunnelPilot(me.id))throw Error('This preview is not available on your account.');
 const book=(staff?data.books:data?.tunnel_books)?.find(x=>String(x.id)===b);if(!book||(!staff&&!book.unit_ids?.includes(u)))throw Error('This textbook or unit is not available on your account.');
 const unit=(await loadUnits(b)).find(x=>String(x.id)===u);if(!unit)throw Error('This unit is not part of the selected textbook.');
 const words=staff?await getTunnelWords(book,unit):null;if(staff)makeTunnelBank(words);
 return {id:me.id,book,unit,level,words,staff};
}
const progressKey=(id,b,u)=>'willena:tunnels:combined:v1:'+id+':'+b+':'+u;
export function readTunnelClears(id,b,u){
 try{return JSON.parse(localStorage.getItem(progressKey(id,b,u))||'{}')||{}}catch{return{}}
}
export function saveTunnelClear(session,mistakes){
 const key=progressKey(session.id,session.book.id,session.unit.id),prev=readTunnelClears(session.id,session.book.id,session.unit.id);
 prev[session.level]=Math.min(mistakes,prev[session.level]??mistakes);
 try{localStorage.setItem(key,JSON.stringify(prev));return true}catch{return false}
}
