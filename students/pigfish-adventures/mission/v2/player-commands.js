// V2 player-facing prompt contract. Explicit scene actions take precedence over generic movement.
export function playerCommand(raw,state){
 const t=String(raw).toLowerCase().trim().replace(/[’']/g,'').replace(/[.!?]+$/,'').replace(/\s+/g,' ').replace(/^(?:please |pigfish |(?:can|could|would) you (?:please )?)/,'').replace(/ please$/,'').trim();
 const stage=state.stage, f=state.flags[stage],has=x=>state.inventory.includes(x);
 if(stage===0){
  if(/^(?:get (?:out of|up from) (?:the |your )?bed|rise and shine|time to wake up)$/.test(t))return {rule:'wake'};
  if(t==='door')return f.sleeping?{hint:'Try: wake up.'}:{rule:'door'};
  if(t==='open')return f.sleeping?{hint:'Try: wake up.'}:{rule:'door'};
  if(/^(?:i (?:can|will|want to) help (?:you|the king) (?:to )?find (?:your|his|the) crown|i (?:can|will) help (?:you|the king))$/.test(t))return {rule:'leave'};
 }
 if(stage===1){
  if(/^(red|blue|yellow)(?: box)?$/.test(t))return {rule:t.split(' ')[0]};
  if(t==='open'||t==='box'||t==='boxes')return {hint:'Which box? Try: open the red box.'};
 }
 if(stage===4&&/^(?:here(?:s| is) (?:your|the) crown|you can have (?:your|the) crown|(?:can i )?give it back to you)$/.test(t))return {rule:'finish'};
 if(stage===2&&/^(?:here (?:is|are)|heres|this is) (?:your|the) (?:other )?sock$/.test(t))return {rule:'giveSock'};
 if(stage===3&&/^(?:(?:excuse me )?(?:(?:can|could|may|would) (?:i|we|you) )?(?:get past you|go past you|let (?:me|us) past|let (?:me|us) through))$/.test(t))return f.octopusMoved?{hint:f.doorOpen?'Try: take the crown.':'Try: use the key.'}:{rule:'moveOctopus'};
 if(stage===3&&/^(?:(?:i want to |i need to |may i |can i )?(?:go|swim|walk|get) (?:into|inside|in) (?:the )?cave|move (?:over|out of) (?:the )?way|move over|move aside|let me through)(?: how are you today though)?$/.test(t)&&!f.octopusMoved)return {rule:'moveOctopus'};
 if(stage===3&&/^(?:(?:go|swim|move) (?:on )?through|go inside|enter (?:the )?cave)$/.test(t)){
  if(!f.octopusAwake)return {hint:'The octopus is asleep. Try: wake up the octopus.'};
  if(f.octopusAngry)return {hint:'She is angry. Try: I am sorry.'};
  if(!f.octopusMoved)return {rule:'moveOctopus'};
  if(!f.doorOpen)return {hint:has('key')?'The door is locked. Try: use the key.':'The door is locked. We need the golden key.'};
  if(!has('crown'))return {hint:'The door is open. Try: take the crown.'};
  return {rule:'leave'};
 }
 if(stage<4&&/^(?:(?:lets |let us |we can )?(?:swim|go|move|head) (?:onward|onwards|forward|forwards|on|out|outside|ahead|through)|(?:go|swim) (?:on )?through|continue(?: the adventure)?|leave)$/.test(t))return {rule:'leave'};
 return null;
}
export function nextCommand(s){
 const has=x=>s.inventory.includes(x),f=s.flags[s.stage];
 if(s.eaten)return 'poop';
 if(s.complete)return 'dance';
 if(s.stage===0)return f.sleeping?'wake up':!f.doorOpen?'open the door':!has('letter')?'take the letter':!f.read?'read the letter':'go forward';
 if(s.stage===1){if(!f.openBlue)return 'open the blue box';if(!has('key'))return 'take the key';if(!f.openYellow)return 'open the yellow box';if(!has('sock')&&!s.delivered.includes('sock'))return 'take the sock';return 'swim onward';}
 if(s.stage===2)return !f.friend?(has('sock')?'give the sock to the shark':'go back'):!has('map')?'take the map':'go to the cave';
 if(s.stage===3)return f.octopusAngry?'I am sorry':!f.octopusAwake?'wake up the octopus':!f.octopusMoved?'excuse me':!f.doorOpen?'use the key':!has('crown')?'take the crown':'go forward';
 return 'give the crown to the king';
}
export function blockerText(rule,state,check){const failures=(rule?.need||[]).filter(c=>!check(state,c));const f=failures[0];if(f==='read')return 'Read the King’s letter first.';if(f==='!sleeping')return 'Pigfish is sleeping.';if(f==='friend')return 'The shark still needs his sock.';if(f==='octopusAwake')return 'The octopus is sleeping.';if(f==='octopusMoved')return 'Ask the octopus to move aside first.';if(f==='!octopusAngry')return 'The octopus is angry.';if(f==='doorOpen')return 'The door is closed.';if(f?.startsWith('has:'))return 'We still need the '+f.slice(4)+'.';if(f?.startsWith('open'))return 'Open that box first.';return 'That action is not available yet.';}
