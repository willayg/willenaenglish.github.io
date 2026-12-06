// Context-specific V2 behavior. No new microphone capture or AI.
const norm=t=>String(t||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?]+/g,' ').replace(/\s+/g,' ').trim();
export function developerComment(raw){const t=norm(raw);return /\b(?:should|needs? to|must)\b.{0,80}\b(?:animation|expression|speech bubble|facial expression|z index|react angrily|want an apology|get angry with that kind of language)\b/.test(t)||/\b(?:animation|expression|speech bubble|facial expression)\b.{0,60}\b(?:should|needs? to|sucks|change|fix)\b/.test(t)||/\b(?:he|she|the crab|the shark|the octopus) should (?:like|be angry|want an apology|react|get angry)\b/.test(t)||/\b(?:be angry so she should|that kind of language)\b/.test(t);}
export function behaviorIntent(raw,s){const t=norm(raw),f=s.flags[s.stage];if(developerComment(raw))return {ignore:true};
 if(s.stage===0&&/^(?:please )?(?:get (?:out of|up from) (?:the |your )?bed|wake up)(?: (?:you(?:'re| are)? )?(?:lazy (?:bastard|fish|bones)|lazybones|pigfish|sleepyhead|you lazy fish))?$/.test(t))return {rule:'wake'};
 if(s.stage===0&&f.doorOpen&&/^(?:punch|hit|kick|slap|poke|hug|tickle) (?:the )?(?:crap|clab|clap)$/.test(t))return {repair:t.replace(/\b(?:crap|clab|clap)$/,'crab')};
 if(s.stage===1&&/^(?:(?:can|could|would) you (?:please )?|please |let's )?(?:look|peek|check|search)(?:ing)? (?:inside|in|into|on)? ?(?:all (?:of )?(?:the )?|the )?(?:boxes|chests)(?: please)?$/.test(t))return {cmd:'openRemaining'};
 if(s.stage===2&&/^(?:(?:can|could|would) you (?:please )?|please |(?:tell|ask) (?:the )?(?:shark|pirate) to )?(?:take|pull|remove) (?:off (?:your |the |both )?(?:socks?|them)|(?:your |the |both )?(?:socks?|them) off|(?:your |the |both )?socks)(?: please)?$/.test(t))return {cmd:'pirateSocks',wear:false};
 if(s.stage===2&&/^(?:(?:can|could|would) you (?:please )?|please |(?:tell|ask) (?:the )?(?:shark|pirate) to )?(?:put|pull) (?:on (?:your |the |both )?socks|(?:your |the |both )?socks on)(?: please)?$/.test(t))return {cmd:'pirateSocks',wear:true};
 if(s.stage===2&&/^(?:going|go|swim|head) (?:through|into|to) (?:the )?cave$/.test(t))return {rule:'leave'};
 if(s.stage===3){
 const rudeWords=/(?:\b(?:fuck(?:ing)?|damn(?:ed)?|bloody|stupid|idiot|bitch|asshole|bastard)\b|\bf\*{2,}[a-z]*|\bb\*{2,}[a-z]*)/i;
 const move=/^(?:(?:hey|you|octopus) )?(?:move(?: it)?|get|go) (?:[a-z*]+ ){0,5}(?:way|aside|over|out)(?: (?:you|now|stupid|idiot|octopus|bitch|bastard|please|[a-z*]*\*+[a-z*]*)){0,4}$/;
 const directRude=/^(?:move it|get out of my way|move out of my way|out of my way|move now|shut up|go away)(?: now)?$/;
 if(directRude.test(t)||(move.test(t)&&rudeWords.test(t))||/^(?:you (?:stupid|bloody) octopus|stupid octopus)$/.test(t))return {cmd:'octopusRude'};
 if(!f.octopusAwake&&/^(?:(?:please|pigfish|let's) )?(?:(?:scream|yell|shout)(?: (?:really |very |as )?(?:loud|loudly|out loud|as you can))?|make (?:a |some )?(?:really |very )?(?:loud )?(?:noise|noises)|a{3,}h*|a*h{3,})(?: please)?$/.test(t))return {rule:'wakeOctopus',noise:true};
 if(f.octopusAngry&&/^(?:excuse me|(?:please )?(?:move|move aside|let (?:me|us) (?:pass|past|through))|(?:can|could|would|may) (?:you|i|we) (?:please )?(?:move|move aside|get past you|go past you|let (?:me|us) (?:pass|past|through)))(?: please)?$/.test(t))return {hint:'Not until you say sorry! I am waiting for an apology.',speaker:'octopus'};
 }
 return null;
}
