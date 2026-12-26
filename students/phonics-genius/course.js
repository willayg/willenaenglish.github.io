import {modules} from './modules.js?v=phoneme-clarity-dog-20261226';
import {families} from './phonics.js?v=phoneme-clarity-dog-20261226';

// The original six-world plan. Only curated routes are advertised to children.
export const worlds=[
  {name:'Bunny Fox’s Garden',letters:[...'satp']},
  {name:'Pigfish Bay',letters:[...'inmd']},
  {name:'Mushroom Forest',letters:[...'gock']},
  {name:'Crystal Caves',letters:[...'eurhb']},
  {name:'Cloud Kingdom',letters:[...'fljvw']},
  {name:'Turtle King’s Palace',letters:[...'xyzq']}
];
const byLetter=text=>[...text].map(l=>'letter:'+l);
export const familyIds=family=>families[family].map(id=>'sound:'+id);
const garden=byLetter('satp');
const bay=['word:at','word:sat','word:tap','word:pat'];
export const review=(name,scene,members)=>({
  id:'review:'+scene+':'+[...members].sort().join('+'),kind:'review',text:name,scene,members
});
const run=review('Letter Run','garden',garden);
const swim=review('Word Hunt','reef',bay);
export const classicSwim=review('Jewel Hunt','reef',garden);
export const courses={
  garden:[...byLetter(worlds[0].letters.join('')),run,...bay,swim],
  // Example textbook order. Same objectives, optional early blending.
  vowels:['letter:a','letter:t','word:at','letter:s','word:sat','letter:p',run,'word:tap','word:pat',swim]
};
export function resolveCourse(order=courses.garden) {
  const route=order.map(entry=>typeof entry==='string'?modules[entry]:entry);
  if(!route.length || route.some(unit=>!unit?.id)) throw Error('Unknown or empty phonics module');
  return route;
}
export const nextUnit=(route,mastery)=>route.find(unit=>!mastery[unit.id]);
export const sceneFor=unit=>unit.scene || (unit.kind==='word'?'reef':'garden');

// Bind v1 booleans to the *original* objectives, never to the first entries of a new route.
export function migrateMastery(profile) {
  const mastery=Object.fromEntries(Object.entries(profile.mastery||{}).filter(([,v])=>Number.isSafeInteger(v)&&v>0));
  if(Array.isArray(profile.learned)) for(const letter of profile.learned){
    const id='letter:'+letter;
    if(modules[id]) mastery[id] ||= 1;
  }
  if(profile.runner===true) mastery[run.id] ||= 1;
  if(profile.swim===true) mastery[classicSwim.id] ||= 1;
  return mastery;
}
export function award(profile,unit) {
  profile.mastery[unit.id]=(profile.mastery[unit.id]||0)+1;
  if(unit.kind==='letter'&&!profile.learned.includes(unit.text))profile.learned.push(unit.text);
  if(unit.id===run.id)profile.runner=true;
  if(unit.id===classicSwim.id)profile.swim=true;
}
