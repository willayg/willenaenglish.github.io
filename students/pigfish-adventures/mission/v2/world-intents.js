// World-directed intentions learned from real novice playtests.
// Target resolution is independent of the mission's puzzle rules.
const norm=t=>String(t||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim();
const stripped=t=>norm(t).replace(/^(?:(?:hey|okay|ok|now|then|please|pig\s*fish|big\s*fish)\s+)+/,'').replace(/^(?:can you|could you|would you|will you|i want you to|i want to|i will|ill|lets|let us|try to|try and)\s+/,'').replace(/\s+please$/,'').trim();
const bare=t=>t.replace(/\b(?:the|a|an|this|that|your|his|her)\b/g,'').replace(/\s+/g,' ').trim();
const aliases={messenger:['crab','messenger','visitor','messenger crab'],pirate:['shark','pirate','pirate shark','shark pirate','captain'],octopus:['octopus','guardian'],king:['king','turtle','sea turtle','turtle king'],door:['door','entrance'],letter:['letter','envelope','message'],key:['key','golden key'],sock:['sock','smelly sock','stocking'],duck:['duck','rubber duck','toy'],map:['map'],crown:['crown','golden crown']};
const boxAliases={red:['red','large','big'],blue:['blue','small','little'],yellow:['yellow','gold','golden','medium','middle-sized']};
export function worldTarget(text,objects,{selected=null}={}){
 const t=bare(norm(text)),available=id=>objects.find(o=>o.id===id);
 if(['it','that one','this one','one','that','this'].includes(t)&&selected)return available(selected)||null;
 const boxes=objects.filter(o=>o.id.startsWith('box-')).sort((a,b)=>a.x-b.x);
 if(boxes.length){
  let m=t.match(/^(?:box|chest) (?:number )?(1|2|3|one|two|three|first|second|third)$/)||t.match(/^(first|second|third|last|left|right|middle|leftmost|rightmost) (?:box|chest)$/);
  if(m){const n={1:0,one:0,first:0,left:0,leftmost:0,2:1,two:1,second:1,middle:1,3:2,three:2,third:2,last:boxes.length-1,right:boxes.length-1,rightmost:boxes.length-1}[m[1]];return boxes[n]||null;}
  for(const [c,labels] of Object.entries(boxAliases))if(labels.some(a=>t===a+' box'||t===a+' chest'||t==='box '+a||t==='chest '+a))return available('box-'+c)||null;
  if(/^(?:box|chest)$/.test(t)&&selected?.startsWith('box-'))return available(selected)||null;
 }
 return objects.find(o=>t===o.id||(aliases[o.id]||[]).includes(t))||null;
}
export function worldIntent(raw,s,objects,{selected=null,hasItem=id=>s.inventory.includes(id)}={}){
 const t=stripped(raw),f=s.flags[s.stage]||{},has=hasItem;
 if(!t||/\b(?:dont|do not|never|not|cannot|cant|shouldnt)\b/.test(t))return null;
 const target=t=>worldTarget(t,objects,{selected});
 if(/^(?:what(?:s| is) happening|what(?:s| is) going on|what (?:are you|you) doing|what (?:to do|do i do|should i do|can i do)(?: next| now)?|what next|what now|how (?:do|can) (?:i|we) (?:play|continue|help)|help(?: me)?|hint)$/.test(t))return {cmd:'worldHelp'};
 if(s.stage===0&&/^(?:read|open|look at|examine|inspect) (?:the |a |that |this )?letter$/.test(t)&&!has('letter')&&objects.some(o=>o.id==='letter'))return {cmd:'readOfferedLetter'};
 if(s.stage===0&&/^(?:close|shut) (?:the |your )?door$/.test(t)&&!f.sleeping)return {cmd:'closeHomeDoor'};
 if(s.stage===0&&f.doorOpen&&!f.messengerDismissed&&/^(?:(?:go away|leave me alone|go and leave me alone|go now|you can go(?: now)?|you may go|off you go|goodbye|bye(?: bye|-bye)?|see you(?: later)?)(?: crab| messenger)?|(?:crab|messenger) (?:go away|leave|goodbye|bye))$/.test(t))return {cmd:'dismissMessenger'};
 const move=t.match(/^(?:go|swim|move|walk|come|head) (?:over )?(?:to|towards|toward|up to|next to|near) (.+)$/)||t.match(/^(?:approach|visit|stand next to) (.+)$/);
 if(move){
  const o=target(move[1]);
  if(o)return {cmd:'approachTarget',targetId:o.id};
  if(/^(?:the )?(?:box|chest)$/.test(move[1])&&objects.filter(o=>o.id.startsWith('box-')).length>1)return {cmd:'worldClarify',message:'Which box? Red, blue or yellow?'};
 }
 if(s.stage===1){
  const open=t.match(/^(?:open|unlock) (.+)$/);
  const o=open&&target(open[1]);
  if(o?.id.startsWith('box-'))return {ruleId:o.id.slice(4)};
  const use=t.match(/^(?:try|use|put) (?:the |a |my )?(?:golden )?key (?:on|in|into|with) (.+)$/);
  const box=use&&target(use[1]);
  if(box?.id.startsWith('box-'))return {cmd:'tryBoxKey',targetId:box.id};
  if(/^(?:keep (?:on )?(?:going|swimming)|continue (?:on|the adventure)|move on|go on)$/.test(t)&&s.inventory.includes('key'))return {ruleId:'leave'};
 }
 const smell=t.match(/^(?:smell|sniff|have a sniff of) (.+)$/);
 if(smell){const id=target(smell[1])?.id||Object.keys(aliases).find(id=>has(id)&&aliases[id].includes(bare(smell[1])));if(id)return {cmd:'smellTarget',targetId:id};}
 return null;
}
