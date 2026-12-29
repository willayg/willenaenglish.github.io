// Reusable word-lock component: deterministic stone wheels, supplied picture
// clue, an optional audio hint, and one exact full-word acceptance callback.
// No storage or reward writes here: the host owns persistence and mastery.
const VOWELS='aeiou',CONFUSABLES={b:'dpq',c:'ksg',d:'bpt',f:'vth',g:'ckj',h:'nmr',j:'giy',k:'cgt',l:'irt',m:'nwb',n:'mrt',p:'bqtd',q:'pgk',r:'lnt',s:'czf',t:'dpk',v:'fwz',w:'vym',x:'ksz',y:'ijv',z:'scx'};
const esc=s=>String(s).toLowerCase();
function hash(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619)}return n>>>0}
function shuffle(a,seed){a=a.slice();let n=seed;for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
// Alternatives from the course are preferred over generic neighbours.
export function makeStoneWheels(word,alternatives=[]){
 const w=esc(word);if(!/^[a-z]{2,9}$/.test(w))throw Error('Invalid alphabetic target');
 return Array.from(w,(c,i)=>{const matching=alternatives.map(esc).filter(x=>x.length===w.length).map(x=>x[i]);const similar=VOWELS.includes(c)?[...VOWELS]:[...(CONFUSABLES[c]||'ntsl')];const pool=[...new Set([c,...matching,...similar,...(VOWELS.includes(c)?VOWELS:'bcdfghjklmnpqrstvwxyz')])].slice(0,4);const letters=shuffle(pool,hash(w+':'+i));const right=letters.indexOf(c),offset=1+hash(w+'initial'+i)%(letters.length-1);return {letters,index:(right+offset)%letters.length}})
}
const arrow=dir=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(dir>0?'m6 9 6 6 6-6':'m6 15 6-6 6 6')+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h5l5 4V5L9 9H4zM17 9q3 3 0 6m2-9q6 6 0 12"/></svg>';
const key='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="9" r="5"/><path d="m11.5 12.5 8 8m-4-4 2.5-2.5m-.5 4.5 2.5-2.5"/></svg>';
const warmImages=new Map();
export function warmStoneGlyphs(words){for(const word of words){const w=esc(word);if(!/^[a-z]{2,9}$/.test(w)||warmImages.has(w))continue;const im=new Image();im.src=new URL('./hiero/'+w+'.svg',import.meta.url).href;warmImages.set(w,im)}}
export function mountStoneRotationLock(root,{onCorrect,onWrong,onTurn,onHear,onChange,onCancel}={}){
 if(!root)throw Error('Lock root missing');
 root.innerHTML='<div class="stone-lock-chamber" role="dialog" aria-modal="true" aria-label="Ancient word lock"><button class="lock-close" aria-label="Close stone lock"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg></button><div class="stone-lock-border"><div class="lock-glyph-frame"><img class="lock-glyph" alt="Ancient picture clue"><div class="lock-glyph-fallback" hidden></div><button class="lock-hear" aria-label="Listen to clue">'+speaker+'</button></div><div class="lock-puzzle"><h2>Turn the stones</h2><div class="lock-wheels" aria-label="Letter wheels"></div><div class="lock-bottom"><button class="lock-try" aria-label="Try key">'+key+'<span>Unlock</span></button><small class="lock-feedback" aria-live="polite"></small></div></div></div></div>';
 let target='',wheels=[],busy=false,epoch=0;
 const g=root.querySelector('.lock-glyph'),fallback=root.querySelector('.lock-glyph-fallback'),list=root.querySelector('.lock-wheels'),check=root.querySelector('.lock-try'),feedback=root.querySelector('.lock-feedback'),hear=root.querySelector('.lock-hear'),cancel=root.querySelector('.lock-close');
 function current(){return wheels.map(a=>a.letters[a.index]).join('')}
 function snapshot(){return {word:target,indices:wheels.map(a=>a.index)}}
 function renderOne(i,turn=0){
  const w=wheels[i],el=list.children[i],n=w.letters.length,body=el.querySelector('.lock-drum'),prev=el.querySelector('.lock-prev-char'),mid=el.querySelector('.lock-current-char'),next=el.querySelector('.lock-next-char');
  prev.textContent=w.letters[(w.index+n-1)%n];mid.textContent=w.letters[w.index];next.textContent=w.letters[(w.index+1)%n];body.setAttribute('aria-label','Letter '+(i+1)+': '+w.letters[w.index]);el.dataset.letter=w.letters[w.index];
  if(turn){body.animate?.([{transform:'rotateX('+(-turn*63)+'deg)',filter:'brightness(.7)'},{transform:'rotateX(0deg)',filter:'brightness(1)'}],{duration:190,easing:'cubic-bezier(.15,.75,.3,1)'})}
 }
 function rotate(i,d){
  if(busy||root.hidden)return;const w=wheels[i];w.index=(w.index+w.letters.length+d)%w.letters.length;root.classList.remove('lock-wrong');feedback.textContent='';renderOne(i,d);onTurn?.();onChange?.(snapshot())
 }
 function open(word,{alternatives=[],saved=null,imageUrl=null,fallbackSvg=null}={}){
  epoch++;target=esc(word);wheels=makeStoneWheels(target,alternatives);if(saved?.word===target&&Array.isArray(saved.indices)&&saved.indices.length===wheels.length){for(let i=0;i<wheels.length;i++){const n=saved.indices[i];if(Number.isInteger(n)&&n>=0&&n<wheels[i].letters.length)wheels[i].index=n}}
  busy=false;root.classList.remove('lock-wrong','lock-right');feedback.textContent='';check.disabled=false;hear.disabled=false;cancel.disabled=false;fallback.hidden=true;fallback.replaceChildren();g.hidden=false;g.removeAttribute('src');const token=epoch;g.onerror=()=>{if(token!==epoch)return;g.hidden=true;if(fallbackSvg){fallback.innerHTML=fallbackSvg;fallback.hidden=false}};g.src=imageUrl||new URL('./hiero/'+target+'.svg',import.meta.url).href;
  list.style.setProperty('--columns',wheels.length);list.replaceChildren();
  wheels.forEach((w,i)=>{const el=document.createElement('div');el.className='lock-wheel';el.innerHTML='<button class="lock-up" aria-label="Rotate letter '+(i+1)+' up">'+arrow(-1)+'</button><button class="lock-drum" aria-label="Letter '+(i+1)+'"><span class="lock-prev-char" aria-hidden="true"></span><span class="lock-current-char"></span><span class="lock-next-char" aria-hidden="true"></span></button><button class="lock-down" aria-label="Rotate letter '+(i+1)+' down">'+arrow(1)+'</button>';list.append(el);const body=el.querySelector('.lock-drum');el.querySelector('.lock-up').onclick=()=>rotate(i,-1);el.querySelector('.lock-down').onclick=()=>rotate(i,1);let down=null,suppress=false;body.addEventListener('pointerdown',ev=>{down=ev.clientY;suppress=false;body.setPointerCapture?.(ev.pointerId)});body.addEventListener('pointerup',ev=>{if(down==null)return;const delta=ev.clientY-down;down=null;if(Math.abs(delta)>18){suppress=true;rotate(i,delta<0?1:-1)}});body.addEventListener('pointercancel',()=>{down=null;suppress=false});body.onclick=()=>{if(!suppress)rotate(i,1);suppress=false};body.onkeydown=ev=>{if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();rotate(i,ev.key==='ArrowDown'?1:-1)}};renderOne(i)});
  root.hidden=false;root.setAttribute('aria-hidden','false');requestAnimationFrame(()=>list.querySelector('.lock-drum')?.focus({preventScroll:true}));onChange?.(snapshot())
 }
 function close(){epoch++;root.hidden=true;root.setAttribute('aria-hidden','true');busy=false}
 function exit(){if(busy||root.hidden)return;close();onCancel?.()}
 cancel.onclick=exit;root.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();exit()}});
 hear.onclick=()=>{if(!busy)onHear?.()};
 check.onclick=async()=>{if(busy||root.hidden)return;const token=epoch;if(current()!==target){root.classList.remove('lock-wrong');void root.offsetWidth;root.classList.add('lock-wrong');feedback.textContent='Try again';onWrong?.(current());return}
  busy=true;check.disabled=true;hear.disabled=true;cancel.disabled=true;root.classList.add('lock-right');feedback.textContent='';await new Promise(r=>setTimeout(r,440));if(token!==epoch)return;close();await onCorrect?.(target)
 };
 return {open,close,current,snapshot}
}
