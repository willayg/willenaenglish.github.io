// A single magical reference book, separate from the progression gate.
// Reading/listening never completes a level or awards school points.
import {SKILL_CHAPTERS,skillLearned,CVC_PAGES} from './skill-book-data.js?v=wordart2';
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
 const link=document.createElement('link');link.rel='stylesheet';link.href=new URL('./skill-book.css?v=art1',import.meta.url);document.head.append(link);const style=document.createElement('style');style.textContent=blendCss+' .skillbook-word.listening,.skillbook-sound.listening,.skillbook-name.listening{outline:2px solid #6abda1;} .skillbook-word .phonics-blended,.skillbook-word .phonics-blending .phonics-lit,.skillbook-sound .phonics-blended,.skillbook-sound .phonics-blending .phonics-lit{color:#216e5f;text-shadow:0 0 8px #a8f5d2}';style.textContent+=' .skillbook-word img[src*="/word-art-v2/"]{filter:brightness(1.08)}';document.head.append(style);
}
ensureCss();

// Small hand-drawn chapter landscapes, matching the actual Willena realms.
const artWrap=(body,bg)=>'<svg viewBox="0 0 170 96" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><rect width="170" height="96" rx="12" fill="'+bg+'"/>'+body+'</svg>';
const chapterArt={
 alphabet:artWrap('<path d="M0 80Q40 51 87 73T170 62V96H0Z" fill="#8fb6a0"/><path d="M0 88Q45 72 79 84Q120 66 170 79V96H0Z" fill="#658f7a"/><path d="M67 90Q84 71 80 48L61 26 68 23 84 37 90 15 98 17 92 47 119 29 125 35 96 59 99 78 118 90Z" fill="#567c67"/><g fill="#71a27d"><circle cx="58" cy="32" r="21"/><circle cx="89" cy="24" r="27"/><circle cx="121" cy="37" r="20"/><circle cx="86" cy="49" r="24"/></g><g fill="#9bc692"><circle cx="51" cy="27" r="10"/><circle cx="85" cy="18" r="13"/><circle cx="118" cy="31" r="10"/></g><g fill="#f7dc9d"><circle cx="40" cy="72" r="3"/><circle cx="136" cy="61" r="3"/></g>','#c7ddbc'),
 short:artWrap('<circle cx="121" cy="24" r="15" fill="#ffe8a3"/><path d="M0 53 29 37 62 46 86 72 111 50 144 41 170 57V96H0Z" fill="#d7a375"/><path d="M0 60 29 50 64 57 76 77 65 96H0ZM170 63 143 54 116 65 103 96H170Z" fill="#a86e54"/><path d="M0 65 29 57 64 64M170 68 143 61 120 71" stroke="#f1c88d" stroke-width="3" fill="none"/><path d="M72 96Q85 82 100 85L109 96Z" fill="#7aa8a0"/><path d="M139 52V38M139 42Q131 32 127 38M139 43Q149 31 153 38" stroke="#6a9077" stroke-width="3" fill="none" stroke-linecap="round"/>','#efd1a9'),
 cvc:artWrap('<path d="M0 67 36 31 69 69 101 19 151 67 170 50V96H0Z" fill="#8eb2c1"/><path d="M17 51 36 31 55 50 36 45ZM80 41 101 19 121 43 101 37Z" fill="#f0f5e9"/><path d="M0 82Q43 63 75 80Q124 63 170 80V96H0Z" fill="#dcebe6"/><path d="M56 88V64Q56 35 85 35Q114 35 114 64V88Z" fill="#597e92"/><path d="M65 88V63Q65 46 85 46Q105 46 105 63V88Z" fill="#a7e0d8"/><g fill="#f6ffff"><circle cx="20" cy="30" r="2"/><circle cx="145" cy="24" r="3"/></g>','#b6d8df'),
 magic:artWrap('<path d="M0 0H170V26L150 17 136 37 122 18 109 30 91 8 72 29 55 16 39 37 24 17 0 31Z" fill="#5d547d"/><path d="M0 82Q53 66 87 82Q134 65 170 81V96H0Z" fill="#695882"/><g stroke="#eee0fc" stroke-width="1.5"><path d="M24 87V60L39 40 55 60V87Z" fill="#b79bda"/><path d="M51 89V73L62 58 73 73V89Z" fill="#91cbd0"/><path d="M101 88V54L122 28 141 54V88Z" fill="#c6a2de"/><path d="M141 90V75L152 58 163 75V90Z" fill="#a7dfd6"/></g><path d="M39 40V87M122 28V88" stroke="#766aa7" stroke-width="2"/><circle cx="83" cy="37" r="3" fill="#ffefd8"/>','#9791b6'),
 teams:artWrap('<path d="M0 49 46 40 62 72 53 96H0ZM170 49 126 40 109 72 117 96H170Z" fill="#b68b76"/><path d="M45 51Q85 78 125 51" fill="none" stroke="#507e68" stroke-width="9"/><g fill="#e5b78b" stroke="#735e54" stroke-width="1.5"><rect x="49" y="53" width="23" height="13" rx="4"/><rect x="74" y="59" width="22" height="13" rx="4"/><rect x="99" y="53" width="23" height="13" rx="4"/></g><path d="M59 96Q87 78 112 96Z" fill="#77b6b0"/>','#e4c7ad'),
 island:artWrap('<path d="M0 62Q42 52 85 65T170 62V96H0Z" fill="#6faab1"/><path d="M7 69Q20 55 55 57Q78 68 61 76L19 76Z" fill="#d1bc82"/><path d="M107 61Q125 42 151 50Q168 54 165 68L114 69Z" fill="#9fbe9e"/><path d="M46 58V36M46 42Q31 25 24 38M46 42Q59 26 69 36" fill="none" stroke="#537f70" stroke-width="4" stroke-linecap="round"/><path d="M64 84q22-7 45 0" stroke="#d1e5da" stroke-width="2" fill="none"/>','#c1dde2'),
 digraph:artWrap('<path d="M0 81Q43 63 89 78T170 70V96H0Z" fill="#8a7b9e"/><path d="M45 85L48 51H57L61 85ZM108 87L110 38H121L123 87Z" fill="#e3d0b9"/><path d="M23 52Q34 19 53 22Q75 25 85 52Q52 67 23 52Z" fill="#b884af"/><path d="M81 39Q95 3 116 7Q139 11 150 39Q115 54 81 39Z" fill="#d7a0c8"/><g fill="#f4e2c6"><circle cx="38" cy="39" r="4"/><circle cx="67" cy="42" r="4"/><circle cx="116" cy="23" r="5"/></g>','#bdb1d4'),
 initial:artWrap('<path d="M0 92 31 44 59 77 89 30 130 71 170 48V96H0Z" fill="#8baac2"/><path d="M21 63 31 44 43 62 31 57ZM72 53 89 30 108 54 89 47Z" fill="#e4f1ea"/><path d="M109 18 128 32 112 51 95 34Z" fill="#e9bf83" stroke="#f7ebcd" stroke-width="2"/><path d="M112 51q-12 8-5 20" stroke="#f4ead0" stroke-width="2" fill="none"/>','#bfdce3'),
 final:artWrap('<path d="M0 81 30 62 68 76 103 57 142 74 170 60V96H0Z" fill="#9aaac0"/><path d="M33 30h60q13 0 13-10t-13-9q-9 0-9 9M20 45h109q12 0 12 10t-12 10q-8 0-8-6" stroke="#f5f2da" stroke-width="5" stroke-linecap="round" fill="none"/>','#a7c5d5'),
 extras:artWrap('<path d="M0 88Q48 65 86 83T170 74V96H0Z" fill="#696e89"/><g fill="#fae1a6"><path d="M82 10 89 27 107 34 89 41 82 59 75 41 57 34 75 27Z"/><path d="M132 48 136 56 145 60 136 64 132 73 128 64 119 60 128 56Z"/><circle cx="33" cy="32" r="3"/><circle cx="148" cy="22" r="2"/></g>','#8f91a9')
};
export function showSkillBook(pop,{profile,stats,close,pageSound=()=>{},initial={},onState=()=>{},onChapter=()=>{},onContents=()=>true}){
 ensureCss();
 let chapter=initial.chapter!==null&&initial.chapter!==undefined&&/^\d+$/.test(initial.chapter)?Math.min(SKILL_CHAPTERS.length-1,Number(initial.chapter)):null,chapterPage=initial.chapterPage||0,page=initial.page||0,size=1,split=false,closed=false,landscape=false;
 const reader=createLessonSpeaker(),CHAPTERS_PER_PAGE=4;
 function measure(){
  const w=pop.parentElement.clientWidth||innerWidth,h=pop.parentElement.clientHeight||innerHeight;
  return {split:false,landscape:w>h,size:1};
 }
 const stop=()=>{reader.stop();silence()};
 const cleanup=()=>{if(closed)return;closed=true;stop();reader.destroy();observer.disconnect();resizer.disconnect();window.removeEventListener('resize',resize);pop.removeEventListener('pointerdown',swipeStart,true);pop.removeEventListener('pointerup',swipeEnd,true);pop.removeEventListener('pointercancel',swipeCancel,true);pop.removeEventListener('click',swipeClick,true);pop.removeEventListener('dragstart',swipeDrag);pop.classList.remove('skillbook-modal');pop.removeAttribute('aria-label')};
 const contents=()=>{if(chapter===null)return;if(!onContents({chapter:null,page:null,chapterPage}))return;chapter=null;page=0;draw();pageSound('page-turn')};
 const finish=()=>{if(chapter!==null){contents();return}cleanup();close()};
 const observer=new MutationObserver(()=>{if(pop.hidden||!pop.querySelector('.skillbook-shell'))cleanup()});
 const resizer=new ResizeObserver(resize);
 const entriesFor=c=>c?.id==='cvc'?CVC_PAGES:c?.entries||[];
 const pageSizeFor=()=>1;
 // Swiping either spread uses exactly the same pagination as its arrows.
 let swipe=null,suppressUntil=0;
 function turnPage(kind,delta){
  if(closed)return false;
  if(kind==='chapter'){
   const end=Math.max(0,Math.ceil(SKILL_CHAPTERS.length/CHAPTERS_PER_PAGE)-1),next=Math.max(0,Math.min(end,chapterPage+delta));
   if(next===chapterPage)return false;
   chapterPage=next;
  }else{
   if(chapter===null)return false;
   const c=SKILL_CHAPTERS[chapter],end=Math.max(0,Math.ceil(entriesFor(c).length/pageSizeFor(c))-1),next=Math.max(0,Math.min(end,page+delta));
   if(next===page)return false;
   page=next;
  }
  draw();pageSound('page-turn');return true;
 }
 function swipeStart(e){
  if(e.isPrimary===false){swipe=null;return}
  if(e.button!==0)return;
  suppressUntil=0;
  const section=e.target.closest?.('.skillbook-index,.skillbook-reading');
  swipe=section?{id:e.pointerId,x:e.clientX,y:e.clientY,kind:section.classList.contains('skillbook-index')?'chapter':'skill'}:null;
 }
 function swipeEnd(e){
  if(!swipe||swipe.id!==e.pointerId)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,kind=swipe.kind;swipe=null;
  if(Math.abs(dx)<38||Math.abs(dx)<=Math.abs(dy)*1.35)return;
  suppressUntil=performance.now()+450;
  if(e.cancelable)e.preventDefault();
  turnPage(kind,dx<0?1:-1);
 }
 function swipeCancel(e){if(swipe?.id===e.pointerId)swipe=null}
 function swipeClick(e){if(performance.now()<suppressUntil&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}}
 function swipeDrag(e){if(e.target.closest?.('.skillbook-index,.skillbook-reading'))e.preventDefault()}
 function resize(){
  if(closed)return;
  const next=measure();if(next.split===split&&next.size===size&&next.landscape===landscape)return;
  split=next.split;size=next.size;landscape=next.landscape;
  draw();
 }
 function mark(e){return skillLearned(e,stats)?'skill-earned':''}
 function chapterCard(c,i){
  const earned=c.entries.filter(e=>skillLearned(e,stats)).length,steps=Math.min(6,c.entries.length),complete=earned===c.entries.length&&earned>0;
  const selected=chapter===i;
  return '<button class="skillbook-chapter '+(complete?'skill-earned ':'')+(selected?'is-selected':'')+'" data-chapter="'+i+'" style="--skill-accent:'+c.accent+'" '+(selected?'aria-current="page" ':'')+attrs(c.title,c.ko+' '+c.title)+'><span class="skillbook-chapter-art">'+(chapterArt[c.id]||motifs[c.icon])+'</span><span class="skillbook-label"><b>'+esc(c.title)+'</b><small>'+esc(c.ko)+'</small><span class="skillbook-chapter-progress" aria-hidden="true">'+Array.from({length:steps},(_,k)=>'<i class="'+((k+1)/steps<=earned/c.entries.length?'lit':'')+'"></i>').join('')+'</span></span><span class="skillbook-chapter-arrow">'+motifs.next+'</span></button>';
 }
 // Highlight the studied grapheme without changing the reviewed blend plan.
 function focusedWord(entry,word){
  const el=renderBlendWord(word),w=word.toLowerCase(),id=entry.id;let spans=[];
  if(id.startsWith('magic:')){const v=id.split(':')[1][0],at=w.lastIndexOf(v,w.length-2);if(at>=0)spans.push([at,at+1]);if(w.endsWith('e'))spans.push([w.length-1,w.length])}
  else if(entry.letter){const graph=entry.letter==='q'?'qu':entry.letter,at=entry.letter==='x'?w.lastIndexOf('x'):w.indexOf(graph);if(at>=0)spans.push([at,at+graph.length])}
  else if(!entry.extra){const g=String(entry.text).toLowerCase(),at=id.startsWith('final_blend_')?w.lastIndexOf(g):w.indexOf(g);if(at>=0)spans.push([at,at+g.length])}
  if(!spans.length)return el;
  if(!el.children.length){el.replaceChildren(...[...word].map(ch=>{const p=document.createElement('span');p.textContent=ch;return p}))}
  let offset=0;for(const n of el.children){const end=offset+n.textContent.length;if(spans.some(([a,b])=>offset<b&&end>a))n.classList.add('book-focus-graph');offset=end}
  return el
 }
 function pictureMarkup(x,i,j){
  if(!x.image)return '';
  if(!x.crop||!x.sheet)return '<img alt="" loading="eager" src="'+esc(x.image)+'">';
  const [cx,cy,cw,ch]=x.crop,[sw,sh]=x.sheet,id='book-raster-'+i+'-'+j;
  // Raster source cropped to the reviewed subject; no other sheet cells show.
  return '<svg class="book-raster-image" viewBox="'+cx+' '+cy+' '+cw+' '+ch+'" width="'+cw+'" height="'+ch+'" aria-hidden="true" focusable="false"><defs><clipPath id="'+id+'"><rect x="'+cx+'" y="'+cy+'" width="'+cw+'" height="'+ch+'"/></clipPath></defs><image href="'+esc(x.image)+'" x="0" y="0" width="'+sw+'" height="'+sh+'" clip-path="url(#'+id+')" /></svg>';
 }
 function card(e,i){
  const learned=mark(e),single=e.examples.length===1;
  const face=e.letter?esc(e.letter):esc(e.text),hint=e.disambiguation||(e.id==='magic:u'?'cube':e.id==='magic:u-oo'?'tube':null);
  const main='<button class="skillbook-sound" data-sound="'+i+'" '+attrs('Hear '+e.text, e.wordOnly?'Hear '+e.example:'Hear the sound '+e.text)+'><span class="skillbook-glyph">'+face+'</span>'+(hint?'<small class="sound-example-hint">'+esc(hint)+'</small>':'')+'<span class="skillbook-listen">'+motifs.listen+'</span></button>';
  const label=e.letter?'<button class="skillbook-name" data-name="'+i+'" '+attrs('Letter name '+e.letter,'알파벳 이름 '+e.letter)+'>'+e.letter.toUpperCase()+' 이름 '+motifs.listen+'</button>':'';
  return '<article class="skillbook-entry focus-sound '+learned+'" '+(learned?'aria-label="Learned skill"':'')+'><div class="skillbook-phoneme">'+main+label+'</div><div class="skillbook-examples practice-grid" data-examples="'+e.examples.length+'">'+e.examples.map((x,j)=>'<button class="skillbook-word practice-word '+(x.image?'with-art':'no-art')+'" data-length="'+x.word.length+'" data-example="'+i+':'+j+'" '+attrs('Hear '+x.word)+'>'+pictureMarkup(x,i,j)+'<strong>'+esc(x.word)+'</strong><span class="practice-listen">'+motifs.listen+'</span></button>').join('')+'</div></article>';
 }

 function pager(kind,p,total,back=false){
  const btn=(dir,disabled)=>'<button data-action="'+kind+'-'+dir+'" '+attrs(dir==='prev'?'Previous page':'Next page',dir==='prev'?'이전 페이지':'다음 페이지')+(disabled?' disabled':'')+'>'+motifs[dir]+'</button>';
  return '<footer class="skillbook-footer '+kind+'-pager">'+btn('prev',p===0)+'<span class="skillbook-page">'+(p+1)+' / '+total+'</span>'+(back?'<button data-action="contents" class="skillbook-contents" '+attrs('Contents','목차')+'>'+motifs.book+'<span>목차</span></button>':'')+btn('next',p+1===total)+'</footer>';
 }
 function draw(){
  if(closed)return;stop();
  const chapterPages=Math.max(1,Math.ceil(SKILL_CHAPTERS.length/CHAPTERS_PER_PAGE));
  chapterPage=Math.max(0,Math.min(chapterPage,chapterPages-1));
  const c=chapter===null?null:SKILL_CHAPTERS[chapter],entries=entriesFor(c),shown=1,pages=c?Math.max(1,entries.length):1;
  page=Math.max(0,Math.min(page,pages-1));onState({chapter,page,chapterPage});
  const showIndex=split||!c,showReading=split||!!c;
  const title=split||!c?'My Sound Book':c.title,sub=split||!c?'나의 마법 소리책':c.ko;
  const listStart=chapterPage*CHAPTERS_PER_PAGE,start=page*shown;
  const left=showIndex?'<section class="skillbook-index" aria-label="Chapters"><div class="skillbook-chapter-list">'+SKILL_CHAPTERS.slice(listStart,listStart+CHAPTERS_PER_PAGE).map((u,i)=>chapterCard(u,listStart+i)).join('')+'</div>'+pager('chapter',chapterPage,chapterPages)+'</section>':'';
  const right=showReading&&c?'<section class="skillbook-reading" aria-label="'+esc(c.title)+'" style="--skill-accent:'+c.accent+'">'+(split?'<div class="skillbook-reading-heading"><h3>'+esc(c.title)+'</h3><span>'+esc(c.ko)+'</span></div>':'')+'<div class="skillbook-leaves single-sound" data-count="'+shown+'" data-kind="skills">'+entries.slice(start,start+shown).map((u,i)=>card(u,start+i)).join('')+'</div>'+pager('skill',page,pages,!split)+'</section>':'';
  pop.innerHTML='<section class="skillbook-shell '+(split?'skillbook-split':landscape?'skillbook-compact landscape':'skillbook-compact')+'" style="--skill-accent:'+(c?.accent||'#83d6bd')+'"><header class="skillbook-header"><div><h2>'+esc(title)+'</h2><span>'+esc(sub)+'</span></div><button class="skillbook-close" '+attrs(c?'Back to contents':'Close book',c?'목차로 돌아가기':'닫기')+'>'+motifs.x+'</button></header><div class="skillbook-spread">'+left+right+'</div><div class="skillbook-status" aria-live="polite"></div></section>';
  pop.querySelector('.skillbook-close').onclick=finish;
  for(const img of pop.querySelectorAll('.practice-word img,.book-raster-image image'))img.addEventListener('error',()=>{const card=img.closest('button');card?.classList.replace('with-art','no-art');(img.closest('.book-raster-image')||img).remove()},{once:true});
  pop.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
   const action=b.dataset.action;
   if(action==='contents'){contents();return}
   turnPage(action.startsWith('chapter-')?'chapter':'skill',action.endsWith('next')?1:-1);
  });
  pop.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{
   const nextChapter=Number(b.dataset.chapter);if(chapter===nextChapter&&page===0)return;
   onChapter({chapter:nextChapter,page:null,chapterPage});chapter=nextChapter;page=0;draw();pageSound('page-turn');
  });
  function audio(src,el,word,span){if(!src)return;silence();reader.play(word?blendSteps(word,src,span,el):[{src}],el,span)}
  if(c){
   pop.querySelectorAll('[data-sound]').forEach(b=>b.onclick=()=>{const e=entries[+b.dataset.sound],w=e.wordOnly&&e.text===e.example?e.example:null;if(w){const container=b.querySelector('.skillbook-glyph');let span=container.querySelector('.phonics-blend-word');if(!span){span=renderBlendWord(w);container.replaceChildren(span)}audio(e.sound,b,w,span)}else audio(e.sound,b)});
   pop.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>audio(entries[+b.dataset.name].name,b));
   pop.querySelectorAll('[data-example]').forEach(b=>{const [i,j]=b.dataset.example.split(':').map(Number);b.querySelector('strong')?.replaceChildren(focusedWord(entries[i],entries[i].examples[j].word));b.onclick=()=>{const [i,j]=b.dataset.example.split(':').map(Number),x=entries[i].examples[j];audio(x.audio,b,x.word,b.querySelector('.phonics-blend-word'))}});
  }
 }
 const measured=measure();split=measured.split;size=measured.size;landscape=measured.landscape;
 pop.classList.add('skillbook-modal');pop.setAttribute('aria-label','My Sound Book');pop.hidden=false;draw();
 pop.addEventListener('pointerdown',swipeStart,true);pop.addEventListener('pointerup',swipeEnd,true);pop.addEventListener('pointercancel',swipeCancel,true);pop.addEventListener('click',swipeClick,true);pop.addEventListener('dragstart',swipeDrag);
 observer.observe(pop,{attributes:true,attributeFilter:['hidden'],childList:true});resizer.observe(pop.parentElement);window.addEventListener('resize',resize);
 pop.querySelector('.skillbook-close')?.focus({preventScroll:true});return cleanup;
}
