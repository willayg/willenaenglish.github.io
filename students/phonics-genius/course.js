export const worlds=[
 {name:"Bunny Fox’s Garden",letters:['s','a','t','p'],icon:'🌱'},
 {name:'Pigfish Bay',letters:['i','n','m','d'],icon:'🐠'},
 {name:'Mushroom Forest',letters:['g','o','c','k'],icon:'🍄'},
 {name:'Crystal Caves',letters:['e','u','r','h','b'],icon:'💎'},
 {name:'Cloud Kingdom',letters:['f','l','j','v','w'],icon:'☁️'},
 {name:"Turtle King’s Palace",letters:['x','y','z','q'],icon:'🐢'}
];
const audioRoot='https://get-audio-urls.willena.workers.dev/audio/';
const item=(letter,id,ipa,examples)=>({letter,id,ipa,sound:audioRoot+'bunny_fox_v4_phonics_'+id+'.mp3',name:audioRoot+'bunny_fox_v4_letter_'+letter+'.mp3',examples:examples.map(([word,icon])=>({word,icon,audio:audioRoot+word+'.mp3'}))});
export const worldOne={
 s:item('s','consonant_s','s',[['sun','☀️'],['snake','🐍']]),
 a:item('a','short_a','æ',[['apple','🍎'],['ant','🐜']]),
 t:item('t','consonant_t','t',[['tiger','🐯'],['tent','⛺']]),
 p:item('p','consonant_p','p',[['pig','🐷'],['pan','🍳']])
};
export const letterOrder=worlds[0].letters;
export function getUnlocked(profile){const out=[];for(const letter of letterOrder){out.push(letter);if(!profile.learned.includes(letter))break};return out;}
export function isWorldOneComplete(p){return letterOrder.every(l=>p.learned.includes(l))&&p.runner&&p.swim}
export function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function distractorsFor(letter,learned){const eligible=letterOrder.filter(l=>l!==letter&&learned.includes(l));if(!eligible.length)eligible.push(...letterOrder.filter(l=>l!==letter).slice(0,1));return shuffle([letter,...shuffle(eligible).slice(0,2)])}
