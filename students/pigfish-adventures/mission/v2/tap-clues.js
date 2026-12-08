// Tap-to-discover clues; no actions are executed by this module.
export function clueFor(s,target,fallback){
 const f=s.flags[s.stage]||{},has=id=>s.inventory.includes(id),taken=id=>has(id)||s.delivered.includes(id)||s.eaten===id;
 if(s.complete)return null;
 if(s.eaten&&target==='pig')return ['Pigfish swallowed something!','Try saying: poop.'];
 if(target==='pig'){
  if(s.stage===0&&f.sleeping)return ['Pigfish is fast asleep.','Try saying: wake up.'];
  return ['Pigfish can understand your English.','Try telling him something to do.'];
 }
 if(target==='door'){
  if(s.stage===0)return f.sleeping?['Someone is outside. Pigfish is still asleep.','Try saying: wake up.']:['Someone is knocking.','Try saying: open the door.'];
  if(s.stage===3)return !f.octopusAwake?['The octopus is sleeping nearby.','Try saying: wake up the octopus.']:!f.octopusMoved?['The octopus is in the way.','Try saying: move aside.']:has('key')?['The door has a lock.','Try saying: use the key.']:['The door is locked.','We need a key.'];
 }
 if(target?.startsWith('box-')){
  const color=target.slice(4),opened=f['open'+color[0].toUpperCase()+color.slice(1)];
  if(!opened)return ['A '+color+' box. What is inside?','Try saying: open the '+color+' box.'];
  const item={red:'duck',blue:'key',yellow:'sock'}[color];
  return taken(item)?['You have already opened this box.','What else can you explore?']:['Something is inside!','Try saying: take the '+item+'.'];
 }
 if(target==='messenger')return has('letter')?['A messenger from the King.','Try saying: thank you.']:['The crab has a letter for you.','Try saying: take the letter.'];
 if(target==='pirate')return f.friend?['The pirate is your friend.','Try asking him a question.']:has('sock')?['The pirate has only one sock.','Try saying: give the sock to the shark.']:['He is missing a sock.','Try saying: go back.'];
 if(target==='octopus')return f.octopusAngry?['She looks angry.','Try saying: I am sorry.']:!f.octopusAwake?['The octopus is asleep.','Try saying: wake up the octopus.']:!f.octopusMoved?['She is blocking the way.','Try saying: move aside.']:['The octopus is awake.','Try asking her a question.'];
 if(target==='king')return has('crown')?['The King is missing his crown.','Try saying: give the crown to the king.']:['The King is waiting for something.','Try speaking to the King.'];
 if(['letter','key','sock','duck','map','crown'].includes(target)){
  if(has(target)){
   if(target==='letter')return ['A letter from the King.','Try saying: read the letter.'];
   if(target==='map')return ['A map showing the way.','Try saying: go to the cave.'];
   if(target==='key')return ['A golden key.','Try saying: use the key.'];
   if(target==='sock')return ['A smelly sock. Who could it belong to?','Try saying: give the sock to the shark.'];
   if(target==='crown')return ['The King’s crown.','Try saying: give the crown to the king.'];
   return ['A rubber duck.','Try saying: squeeze the duck.'];
  }
  return ['Look! A '+target+'.','Try saying: take the '+target+'.'];
 }
 return fallback;
}
export function createTapClues({stage,readState,fallback,onReveal=()=>{},canReveal=()=>true}){
 const wrap=stage.parentElement,box=document.createElement('div');box.className='tap-clue';box.hidden=true;box.setAttribute('role','status');wrap.append(box);
 let last='',count=0,timer=0,signature='';
 function clear(){clearTimeout(timer);box.hidden=true;}
 function reveal(target,node){
  if(!canReveal())return;
  const s=readState(),sig=JSON.stringify([s.stage,s.flags[s.stage],s.inventory,s.eaten,s.complete]);
  if(sig!==signature){signature=sig;last='';count=0;}
  const lines=clueFor(s,target,fallback());if(!lines?.length)return;
  count=last===target?Math.min(count+1,lines.length-1):0;last=target;
  const text=lines[count];box.textContent=text;
  const bounds=stage.getBoundingClientRect(),r=node?.getBoundingClientRect();
  const cx=r&&bounds.width?(r.left+r.width/2-bounds.left)/bounds.width*100:50;
  const cy=r&&bounds.height?(r.top-bounds.top)/bounds.height*100:16;
  box.style.left=Math.max(24,Math.min(76,cx))+'%';
  box.style.top=Math.max(9,Math.min(72,cy-5))+'%';
  box.hidden=false;clearTimeout(timer);timer=setTimeout(clear,6500);
  node?.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.18)'},{filter:'brightness(1)'}],{duration:450});
  onReveal({target,level:count+1,text});
 }
 stage.addEventListener('click',e=>{
  if(e.target.closest('#completion,button,a,[role="region"]'))return;
  const node=e.target.closest('.object,.npc,#pig');
  reveal(node?.id==='pig'?'pig':node?.dataset.id||'scene',node);
 });
 stage.addEventListener('keydown',e=>{const node=e.target.closest('.object,.npc,#pig');if(!node||!['Enter',' '].includes(e.key))return;e.preventDefault();reveal(node.id==='pig'?'pig':node.dataset.id,node)});
 return {clear,reveal};
}