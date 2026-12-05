import {createLanguage} from '../../../shared/voice-games/language.js?v=2';
const nounAliases={socks:'sock',stocking:'sock',stockings:'sock',crabs:'crab',pirates:'pirate',boxes:'box',chest:'box',chests:'box',doors:'door',keys:'key',ducks:'duck',letters:'letter',maps:'map',crowns:'crown',octopuses:'octopus',octopi:'octopus',kings:'king'};
const verbs={give:['give','gives','giving','offer','offers','hand','hands','pass','passes','bring','return','deliver'],take:['take','takes','taking','get','gets','getting','grab','grabs','pick','collect','accept','fetch'],open:['open','opens','opening','unlock'],read:['read','reads','reading'],wake:['wake','wakes','waking','wakeup','awaken','tickle'],unlock:['use','uses','using','unlock','open','put'],talk:['talk','speak','ask','tell','greet'],wear:['wear','wearing','put','try'],bow:['bow','bowing']};
const targets=new Set(['sock','duck','key','letter','crown','map','door','box','octopus','king','pirate','crab','him','poop','poo','self']);
const colours=new Set(['red','blue','yellow','green','purple','pink','black','white','orange','brown']);
const sizes=new Set(['small','little','big','large','medium','middle','tiny','huge']);
const filler=new Set(['to','for','with','in','on','at','up','back','over','out','of','and','my','your','his','her','our','their','it','that','this','there','one','some','other','gold','golden','rubber','smelly','treasure','please','now','pigfish','pig','fish','want','you','me','i','have','can','should','need','the','a','an']);

export const language=createLanguage({names:['pigfish','pig fish','pick fish','big fish'],nounAliases,verbs,targets,colours,sizes,filler});
export const speechAliases={
 sock:['song','songs','fox','foxes','sok','socks','stock','stocks','suck','shock','sack','sox','soc','talk'],
 box:['fox','foxes','blocks','bocks','bock','books','book','boxes','bucks'],
 key:['kee','tea','ki','keys','k e y','knee'],
 crown:['clown','crowns','clowns','cown','crown'],
 crab:['clab','clap','crabs','grab','crap'],
 duck:['duk','ducks','dock','dog'],
 letter:['later','letters','leter'],
 map:['mop','maps','mat'],
 door:['dore','doors','doll'],
 octopus:['octupus','octopuss','octopuses','octopus'],
 king:['kings','kin','qing']
};

export function allowCorrection(target,t){
 if(target==='box')return /\b(?:open|close|unlock)\b/.test(t);
 if(target==='sock')return /\b(?:get|take|pick|grab|collect|fetch|eat|swallow|give|hand|pass|offer|bring|wear)\b/.test(t);
 return true;
}
