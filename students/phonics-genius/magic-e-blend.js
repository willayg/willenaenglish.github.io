// Reusable, Gorges-style teaching/recognition presentation for Magic E.
// The game owns progress and the jump loop. The card never grants a correct answer.
export const BLEND_STEPS=3;
export function blendTargets(round,vowel,letterClip,phoneme,blendSound){
 const consonants=['m','t','p','n','s','b','d','h','k','g','l','r','c'];
 const choices=(answer,salt)=>{const others=consonants.filter(c=>c!==answer&&!((answer==='c'||answer==='k')&&(c==='c'||c==='k')));return [answer,others[salt%others.length],others[(salt+4)%others.length]]};
 return [
  {answer:round.onset,options:choices(round.onset,round.word.charCodeAt(1)),audio:letterClip(round.onset),caption:'Choose the first sound'},
  {answer:round.vowel,options:[vowel,vowel+'_e',vowel==='a'?'i_e':'a_e'],audio:phoneme(blendSound(round)),caption:'Choose the vowel'},
  {answer:round.end,options:choices(round.end,round.word.charCodeAt(0)+3),audio:letterClip(round.end),caption:'Choose the last sound'}
 ];
}
export function buildBlendPlan(round){
 const long=round.vowel.endsWith('_e'),vowel=round.vowel[0];
 const word=round.word,base=long?word.slice(0,-1):word;
 // "cak" is a spelling stem; do not pronounce it as if it were an English word.
 return {word,base,long,vowel,baseIsWord:base!=='cak',letters:[...base]};
}
export function createMagicBlendPresenter({speak,wordClip,letterClip,phoneme,blendSound,playCue,sleep=ms=>new Promise(r=>setTimeout(r,ms))}){
 const root=document.createElement('section');root.className='magic-blend-card';root.id='magic-blend-card';root.hidden=true;root.setAttribute('aria-live','polite');
 root.innerHTML='<div class="magic-blend-panel"><div class="magic-blend-caption"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 18h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 18H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></svg><span></span></div><div class="magic-blend-layout"><div class="magic-blend-equation"><div class="magic-blend-base"></div><span class="magic-blend-plus" aria-hidden="true">+</span><span class="magic-blend-e">e</span></div><div class="magic-blend-clue" hidden><img alt="" decoding="async"/></div></div><div class="magic-blend-rays" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>';
 document.body.append(root);const eq=root.querySelector('.magic-blend-equation'),base=root.querySelector('.magic-blend-base'),e=root.querySelector('.magic-blend-e'),plus=root.querySelector('.magic-blend-plus'),clue=root.querySelector('.magic-blend-clue'),img=clue.querySelector('img'),caption=root.querySelector('.magic-blend-caption span');let generation=0;
 function hide(){generation++;root.hidden=true}
 const prepare=(plan,kind)=>{
  root.dataset.kind=kind;root.dataset.phase=kind==='result'?'joined':'pieces';root.dataset.long=String(plan.long);root.dataset.word=plan.word;
  caption.textContent=kind==='result'?'Well done!':'Listen first';
  root.setAttribute('aria-label',kind==='result'?'Completed word '+plan.word:'Listen and blend');
  base.replaceChildren();
  for(const [i,c] of plan.letters.entries()){const el=document.createElement('span');el.className='magic-blend-letter'+(i===1?' vowel':'');el.textContent=c;base.append(el)}
  e.hidden=plus.hidden=!plan.long;
  img.src=new URL('./hiero/'+plan.word+'.svg',import.meta.url).href;
  img.alt=plan.word+' picture';clue.hidden=kind!=='result';
  root.hidden=false;
 };
 function joined(plan){root.dataset.phase='joined';root.setAttribute('aria-label',plan.word);clue.hidden=false;}
 async function present(round,kind='preview'){
  const id=++generation,plan=buildBlendPlan(round);prepare(plan,kind);
  const alive=()=>id===generation;
  async function wait(ms){await sleep(ms);return alive()}
  async function say(steps){if(!alive())return false;await speak(steps);return alive()}
  try{
   if(kind==='preview'){
    if(!await wait(380))return;
    // A short CVC word is modelled phoneme by phoneme; a Magic E word
    // begins with its familiar short word. A silent e NEVER gets voiced.
    if(plan.long&&plan.baseIsWord){
     if(!await say([{src:wordClip(plan.base),el:base}]))return;
    }else{
     const cells=[...base.children];
     if(!await say([{src:letterClip(round.onset),el:cells[0]},{src:phoneme('short_'+plan.vowel),el:cells[1]},{src:letterClip(round.end),el:cells[2]}]))return;
    }
    if(!await wait(300))return;
    joined(plan);playCue?.('join');
    if(!await wait(620))return;
    if(plan.long){const cells=[...base.children];if(!await say([{src:letterClip(round.onset),el:cells[0]},{src:phoneme(blendSound(round)),el:cells[1]},{src:letterClip(round.end),el:cells[2]}]))return;}
    if(!await say([{src:wordClip(plan.word),el:eq}]))return;
    await wait(1700); // Always let the picture and complete word register.
   }else{
    playCue?.('result');if(!await wait(260))return;
    if(!await say([{src:wordClip(plan.word),el:eq}]))return;
    await wait(2200); // Do not rush away from a successfully finished word.
   }
  }finally{if(alive())root.hidden=true}
 }
 return {present,hide};
}
