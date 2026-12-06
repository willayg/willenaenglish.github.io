// Scene-aware, bounded NPC conversation. Does not grant inventory or skip mission prerequisites.
const actors=['messenger',null,'pirate','octopus','king'];
const names={messenger:'the King’s messenger',pirate:'Captain Redfin',octopus:'the guardian of this cave',king:'the King'};
const normalize=s=>String(s).toLowerCase().trim().replace(/[’‘']/g,'').replace(/[,.!?]+/g,' ').replace(/\s+/g,' ').trim();
export function dismissal(raw,s){return s.stage===0&&s.flags[0].doorOpen&&/^(?:oh )?i (?:dont|do not) care about (?:the )?king (?:please )?go away$/.test(normalize(raw));}
export function npcConversation(raw,s){
 const who=actors[s.stage],f=s.flags[s.stage];if(!who||who==='messenger'&&!f.doorOpen||who==='octopus'&&!f.octopusAwake)return null;
 let t=normalize(raw);const alias={messenger:'(?:messenger crab|messenger|crab)',pirate:'(?:shark pirate|pirate shark|captain redfin|captain|pirate|shark)',octopus:'(?:octopus|guardian)',king:'(?:your majesty|turtle king|king|turtle)'}[who];
 t=t.replace(new RegExp('^(?:(?:hey|hi|hello|a|have) )?'+alias+'\\s+'),'').replace(new RegExp('\\s+'+alias+'$'),'').replace(/^(?:hey|oh|well) /,'').trim();
 const answer=(line,kind='chat',extra={})=>({speaker:who,line,kind,...extra});
 if(dismissal(raw,s))return answer('You may not care, but the King needs our help. Please read his letter.','dismissal');
 if(who==='messenger'&&/^(?:what(?:s| is) (?:the|your|this) letter about|what(?:s| is) (?:in|inside) (?:the|your|this) letter|why (?:are you here|did you come)|what (?:does|did) the king (?:want|say))$/.test(t))return answer(f.read?'The King has lost his crown. He needs you to find it!':'It is an important message from the King. Read it and you will see.','question');
 if(/^(?:hi|hello|hey|good morning|good afternoon|good evening)(?: there)?$/.test(t))return answer(f[who+'Angry']?'Hello. I am still rather upset.':({messenger:'Hello, Pigfish! I have something for you.',pirate:f.friend?'Ahoy, my friend!':'Ahoy, little fish!',octopus:'Hello, dear. What can I do for you?',king:'Greetings, young Pigfish.'}[who]),'greeting');
 if(/^(?:how (?:are you|are you doing|do you do)(?: today| doing)?|how(?:s| is) it going|what(?:s| is) up|how have you been)(?: though| today)?$/.test(t)){
  return answer(f[who+'Angry']?'Not very well. That was not kind.':({messenger:'Busy, thank you! I have letters to deliver.',pirate:f.friend?'Never better! Both my fins are warm now.':'Not too bad, but I have lost my favourite sock.',octopus:'A little sleepy, thank you. And you?',king:s.complete?'Very happy, thanks to you!':'Rather worried. My crown is missing.'}[who]),'greeting');
 }
 if(/^(?:i(?:m| am) (?:fine|good|great|okay|ok|well|happy|tired|sad)(?: thanks| thank you)?|(?:very )?(?:good|fine|great|well) thanks)$/.test(t))return answer(/tired|sad/.test(t)?'Oh dear. Take your time, little fish.':'Glad to hear it!','followup');
 if(/^(?:what(?:s| is) your name|who are you|may i ask your name)$/.test(t))return answer('I am '+names[who]+'.','question');
 if(/^(?:thank you(?: very much)?|thanks(?: a lot)?|thankyou)$/.test(t))return answer('You are very welcome.','thanks');
 if(/^(?:im sorry|i am sorry|sorry|please forgive me|forgive me|i apologise|i apologize)(?: for (?:hitting|punching|kicking) you)?$/.test(t)&&!(who==='octopus'&&f.octopusAngry))return answer(f[who+'Angry']?'Thank you for apologising. We can be friends again.':'That is all right.','apology',{clearAnger:true});
 if(who==='pirate'&&/^(?:what(?:s| is) wrong|why (?:are you sad|are you angry|do you look sad)|where(?:s| is) your (?:other )?sock|what happened to your sock|do you need help)$/.test(t))return answer(f.friend?'Nothing now! You found my sock.':'I lost my other sock near the kelp forest. Could you find it?','question');
 if(who==='octopus'&&/^(?:why are you here|what are you doing|why are you sleeping|are you tired)$/.test(t))return answer('I look after this cave. It is a lovely place for a nap.','question');
 if(who==='king'&&/^(?:how can i help|what(?:s| is) wrong|where(?:s| is) your crown|what happened to your crown)$/.test(t))return answer(s.complete?'You have already helped me!':'My crown is missing. Please help me find it.','question');
 if(/^(?:bye|goodbye|see you(?: later)?|have a nice day)$/.test(t))return answer('Goodbye, Pigfish. Safe travels!','farewell');
 return null;
}
