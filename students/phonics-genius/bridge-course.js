// Twin Vowel Islands: reusable grapheme-assembly and bridge content.
// A team has one spoken sound; don't concatenate its individual letter sounds.
export const bridgeCourse={
 id:'vowel-teams-1', title:'Twin Vowel Islands', subtitle:'Build the bridge',
 rounds:[
  {id:'rain-ai',word:'rain',before:'r',team:['a','i'],after:'n',sound:'long_a',distractors:['e','o']},
  {id:'play-ay',word:'play',before:'pl',team:['a','y'],after:'',sound:'long_a',distractors:['i','e']},
  {id:'tree-ee',word:'tree',before:'tr',team:['e','e'],after:'',sound:'long_e',distractors:['a','i']},
  {id:'leaf-ea',word:'leaf',before:'l',team:['e','a'],after:'f',sound:'long_e',distractors:['i','o']},
  {id:'boat-oa',word:'boat',before:'b',team:['o','a'],after:'t',sound:'long_o',distractors:['e','u']},
  {id:'snow-ow',word:'snow',before:'sn',team:['o','w'],after:'',sound:'long_o',distractors:['a','u']}
 ]
};
export function validateCourse(course){
 if(!course?.id||!Array.isArray(course.rounds)||course.rounds.length<1||course.rounds.length>8)throw Error('Bridge needs 1–8 sections');
 const ids=new Set();
 for(const r of course.rounds){if(ids.has(r.id)||!r.team?.length||r.team.length>3||r.team.some(c=>!/^[a-z]$/.test(c))||r.before+r.team.join('')+r.after!==r.word||!r.sound||r.distractors.some(c=>r.team.includes(c))||r.team.length+r.distractors.length>6)throw Error('Invalid bridge word: '+r.id);ids.add(r.id)}
 return course
}
export function makeOrbs(round,random=Math.random){
 const o=[...round.team,...round.distractors].map((letter,i)=>({id:round.id+':'+i,letter}));for(let i=o.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o
}
export function chooseOrb(round,orbs,picked,id){
 const item=orbs.find(x=>x.id===id);
 if(!item||picked.includes(id)||picked.length>=round.team.length)return {ok:false,picked,complete:false};
 if(item.letter!==round.team[picked.length])return {ok:false,picked,complete:false};
 const next=[...picked,id];return {ok:true,picked:next,complete:next.length===round.team.length}
}
export function restoreProgress(course,value){
 if(value?.course!==course.id)return 0;
 const seq=Array.isArray(value.solved)?value.solved:[];
 let i=0;while(i<course.rounds.length&&seq[i]===course.rounds[i].id)i++;return i
}
export function progressRecord(course,index){return {course:course.id,solved:course.rounds.slice(0,index).map(r=>r.id)}}
