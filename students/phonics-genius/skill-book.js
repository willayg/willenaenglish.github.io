// A single magical reference book, separate from the progression gate.
// Reading/listening never completes a level or awards school points.
import {SKILL_CHAPTERS,skillLearned} from './skill-book-data.js?v=book1';
import {silence} from './audio.js?v=3';
import {renderBlendWord,blendSteps,createLessonSpeaker,blendCss} from './word-blending.js?v=1';
const svg=(d,fill='none')=>'<svg viewBox="0 0 48 48" aria-hidden="true" fill="'+fill+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const motifs={
 leaf:svg('<path d="M24 42V19M24 26C7 26 6 13 7 7c14 0 24 11 17 19ZM24 31c18-1 19-12 18-19-14 0-24 9-18 19Z"/><path d="M10 10l14 16m15-11L24 31"/>'),
 sun:svg('<circle cx="24" cy="24" r="9"/><path d="M24 3v9m0 24v9M3 24h9m24 0h9M9 9l6 6m18 18 6 6M9 39l6-6m18-18 6-6"/>'),
 book:svg('<path d="M5 10q10-5 19 3 9-8 19-3v27q-10-3-19 4-9-7-19-4ZM24 13v28m-15-24q7-2 11 3m-11 6q7-2 11 3m19-12q-7-2-11 3m11 6q-7-2-11 3"/>'),
 crystal:svg('<path d="M24 3 41 18 24 45 7 18ZM7 18h34M24 3l8 15-8 27-8-27Z"/>'),
 bridge:svg('<path d="M3 28q21-33 42 0M3 35h42M7 24v17m34-17v17M15 15v20m9-23v23m9-20v20M3 35v9m42-9v9"/>'),
 wave:svg('<path d="M3 17q6-9 13 0t13 0 16 0M3 27q6-9 13 0t13 0 16 0M3 37q6-9 13 0t13 0 16 0"/>'),
 mushroom:svg('<path d="M7 27C7 3 41 3 41 27 32 30 16 30 7 27Zm14 2-3 12q6 4 12 0l-3-12M17 17h.1m14 3h.1M26 11h.1"/>'),
 wind:svg('<path d="M4 18h27c13 0 12-13 4-13-4 0-6 3-6 6M3 27h37c9 0 8 12 0 12-3 0-5-2-5-5M4 35h14c8 0 8 10 0 10"/>'),
 stars:svg('<path d="M24 3l4 13 13 4-13 4-4 13-4-13-13-4 13-4ZM39 28l2 6 6 2-6 2-2 7-2-7-6-2 6-2ZM7 28v12m-6-6h12"/>'),
 listen:svg('<path d="M6 21v8h8l10 9V12l-10 9ZM31 17q9 7 0 14m5-20q16 13 0 26"/>'),
 x:svg('<path d="m13 13 22 22m0-22L13 35"/>'),
 next:svg('<path d="m19 9 15 15-15 15"/>'),
 prev:svg('<path d="M29 9 14 24l15 15"/>')
};
const corner='<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M8 112Q7 30 112 8" fill="none" stroke="#608e73" stroke-width="2.2"/><g fill="#77aa87" stroke="#d2c9a3" stroke-width=".7"><path d="M13 75Q6 36 50 38 47 71 13 75"/><path d="M32 42Q21 14 68 20 63 44 32 42"/><path d="M68 16Q76-5 104 4 94 23 68 16"/><path d="M18 99Q36 60 67 77 52 105 18 99"/></g><g fill="#d8a0b3"><circle cx="53" cy="47" r="5"/><circle cx="61" cy="43" r="5"/><circle cx="65" cy="51" r="5"/><circle cx="57" cy="55" r="5"/><circle cx="60" cy="49" r="3" fill="#f4d39a"/></g><circle cx="89" cy="27" r="3" fill="#eed19b"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const attrs=(title,ko)=>'title="'+esc(title)+'" aria-label="'+esc(ko||title)+'"';
const caption=(c)=>c.entries.slice(0,3).map(e=>e.text).join(' · ');
let styleReady=false;
function ensureCss(){
 if(styleReady)return;styleReady=true;
 const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./skill-book.css?v=book1',import.meta.url);document.head.append(link);const style=document.createElement('style');style.textContent=blendCss+' .skillbook-word.listening,.skillbook-sound.listening,.skillbook-name.listening{outline:2px solid #6abda1;} .skillbook-word .phonics-blended,.skillbook-word .phonics-blending .phonics-lit,.skillbook-sound .phonics-blended,.skillbook-sound .phonics-blending .phonics-lit{color:#216e5f;text-shadow:0 0 8px #a8f5d2}';document.head.append(style);
}
ensureCss();
export function showSkillBook(pop,{profile,stats,close}){
 ensureCss();
 let chapter=null,page=0,size=6,closed=false;const reader=createLessonSpeaker();
 const measure=()=>{const w=pop.parentElement.clientWidth||innerWidth,h=pop.parentElement.clientHeight||innerHeight;return w>h&&h<470?3:h<420?2:h<720?4:6};
 const inChapter=()=>chapter!==null;
 const list=()=>inChapter()?SKILL_CHAPTERS[chapter].entries:SKILL_CHAPTERS;
 const stop=()=>{reader.stop();silence()};
 const cleanup=()=>{if(closed)return;closed=true;stop();reader.destroy();observer.disconnect();resizer.disconnect();window.removeEventListener('resize',resize);pop.classList.remove('skillbook-modal');pop.removeAttribute('aria-label')};
 const finish=()=>{cleanup();close()};
 const observer=new MutationObserver(()=>{if(pop.hidden||!pop.querySelector('.skillbook-shell'))cleanup()});
 const resizer=new ResizeObserver(resize);
 function resize(){if(closed)return;const next=measure();if(next===size)return;const first=page*size;size=next;page=Math.floor(first/size);draw()}
 function mark(e){return skillLearned(e,stats)?'skill-earned':''}
 function chapterCard(c,i){
  const earned=c.entries.filter(e=>skillLearned(e,stats)).length;
  const complete=earned===c.entries.length&&earned>0;
  return '<button class="skillbook-chapter '+(complete?'skill-earned':'')+'" data-chapter="'+i+'" style="--skill-accent:'+c.accent+'" '+attrs(c.title,c.ko+' '+c.title)+'><span class="skillbook-seal">'+motifs[c.icon]+'</span><span class="skillbook-label"><b>'+esc(c.title)+'</b><small>'+esc(c.ko)+'</small><em>'+esc(caption(c))+'</em></span><span class="skillbook-chapter-progress" aria-hidden="true">'+Array.from({length:Math.min(6,c.entries.length)},(_,k)=>'<i class="'+((k+1)/Math.min(6,c.entries.length)<=earned/c.entries.length?'lit':'')+'"></i>').join('')+'</span></button>';
 }
 function card(e,i){
  const learned=mark(e),single=e.examples.length===1;
  const face=e.letter?'<span class="skillbook-uppercase">'+e.letter.toUpperCase()+'</span> '+e.letter:esc(e.text);
  const main='<button class="skillbook-sound" data-sound="'+i+'" '+attrs('Hear '+e.text, e.wordOnly?'Hear '+e.example:'Hear the sound '+e.text)+'><span class="skillbook-glyph">'+face+'</span><span class="skillbook-listen">'+motifs.listen+'</span></button>';
  const label=e.letter?'<button class="skillbook-name" data-name="'+i+'" '+attrs('Letter name '+e.letter,'알파벳 이름 '+e.letter)+'>'+e.letter.toUpperCase()+' 이름 '+motifs.listen+'</button>':'';
  return '<article class="skillbook-entry '+learned+(single?' single-example':'')+'" '+(learned?'aria-label="Learned skill"':'')+'>'+main+'<div class="skillbook-examples">'+e.examples.map((x,j)=>'<button class="skillbook-word '+(single?'with-art':'')+'" data-example="'+i+':'+j+'" '+attrs('Hear '+x.word)+'>'+(x.image?'<img alt="" loading="eager" src="'+esc(x.image)+'" onerror="this.hidden=true">':'')+'<strong>'+esc(x.word)+'</strong>'+motifs.listen+'</button>').join('')+'</div>'+label+'</article>';
 }
 function draw(){
  if(closed)return;
  stop();
  const c=SKILL_CHAPTERS[chapter],items=list(),pages=Math.max(1,Math.ceil(items.length/size));
  page=Math.max(0,Math.min(page,pages-1));const start=page*size;
  const heading=c?c.title:'My Sound Book',sub=c?c.ko:'나의 마법 소리책';
  const scene=c?motifs[c.icon]:motifs.book;
  pop.innerHTML='<section class="skillbook-shell" style="--skill-accent:'+(c?.accent||'#83d6bd')+'"><div class="skillbook-binding"></div><div class="skillbook-corner tl">'+corner+'</div><div class="skillbook-corner br">'+corner+'</div><header class="skillbook-header"><span class="skillbook-header-mark">'+scene+'</span><div><h2>'+esc(heading)+'</h2><span>'+esc(sub)+'</span></div><button class="skillbook-close" '+attrs('Close book','닫기')+'>'+motifs.x+'</button></header><div class="skillbook-leaves" data-count="'+size+'" data-kind="'+(c?'skills':'chapters')+'">'+items.slice(start,start+size).map((u,i)=>c?card(u,start+i):chapterCard(u,start+i)).join('')+'</div><footer class="skillbook-footer"><button data-action="prev" '+attrs('Previous page','이전 페이지')+(page===0?' disabled':'')+'>'+motifs.prev+'</button><span class="skillbook-page">'+(page+1)+' / '+pages+'</span>'+(c?'<button data-action="contents" class="skillbook-contents" '+attrs('Contents','목차')+'>'+motifs.book+'<span>목차</span></button>':'<span class="skillbook-cover-hint">Tap a chapter</span>')+'<button data-action="next" '+attrs('Next page','다음 페이지')+(page+1===pages?' disabled':'')+'>'+motifs.next+'</button></footer><div class="skillbook-status" aria-live="polite"></div></section>';
  pop.querySelector('.skillbook-close').onclick=finish;
  pop.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{if(b.dataset.action==='contents'){chapter=null;page=0}else page+=b.dataset.action==='next'?1:-1;draw()});
  pop.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{chapter=Number(b.dataset.chapter);page=0;draw()});
  function audio(src,el,word,span){if(!src)return;silence();reader.play(word?blendSteps(word,src,span,el):[{src}],el,span)}
  if(c){
   pop.querySelectorAll('[data-sound]').forEach(b=>b.onclick=()=>{const e=c.entries[+b.dataset.sound],w=e.wordOnly&&e.text===e.example?e.example:null;if(w){const container=b.querySelector('.skillbook-glyph');let span=container.querySelector('.phonics-blend-word');if(!span){span=renderBlendWord(w);container.replaceChildren(span)}audio(e.sound,b,w,span)}else audio(e.sound,b)});
   pop.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>audio(c.entries[+b.dataset.name].name,b));
   pop.querySelectorAll('[data-example]').forEach(b=>{const [i,j]=b.dataset.example.split(':').map(Number);b.querySelector('strong')?.replaceChildren(renderBlendWord(c.entries[i].examples[j].word));b.onclick=()=>{const [i,j]=b.dataset.example.split(':').map(Number),x=c.entries[i].examples[j];audio(x.audio,b,x.word,b.querySelector('.phonics-blend-word'))}});
  }
 }
 size=measure();pop.classList.add('skillbook-modal');pop.setAttribute('aria-label','My Sound Book');pop.hidden=false;draw();
 observer.observe(pop,{attributes:true,attributeFilter:['hidden'],childList:true});resizer.observe(pop.parentElement);window.addEventListener('resize',resize);
 // Closing via the hub's Escape handler must also silence any word in flight.
 pop.querySelector('.skillbook-close')?.focus({preventScroll:true});
 return cleanup;
}
