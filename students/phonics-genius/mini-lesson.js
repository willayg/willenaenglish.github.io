import {lessonPage,setLessonPage,returnHome,navigationEpoch} from './phonics-navigation.js?v=nav1';
import {bindPhonicsFullscreen} from './phonics-display.js?v=pwa1';
import {renderBlendWord,blendSteps,createLessonSpeaker,blendCss} from './word-blending.js?v=1';
import {lessonWordPicture,approvedWordPicture} from './word-pictures.js?v=wordart2';
// Only the illustrated expansion lessons need the heavier book illustration catalogue.
const skyWordPicture=document.body?.dataset?.realm==='sky'?await import('./sky-kingdom-lesson-art.js?v=skymagnum1').then(m=>m.skyWordPicture):()=>null;
const BOOK_RASTER_ART=['roaring','dunes','lost-isles'].includes(document.body?.dataset?.realm)?await import('./skill-book-raster-art.js?v=art1').then(m=>m.BOOK_RASTER_ART).catch(()=>({})):{};
import {lessonTitles,intros} from './lesson-catalogue.js?v=sky1';
import {createCarryGuide} from './carry-guide.js?v=lessoncue1';
// A viewBox alone does not clip atlas art in the letterboxed margins.
let lessonCropSerial=0;
const headset='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 17v-3a11 11 0 0 1 22 0v3M5 16H3v9h6v-9H5Zm22 0h2v9h-6v-9h4Z" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrow=dir=>'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="'+(dir==='left'?'M20 7l-10 9 10 9':'M12 7l10 9-10 9')+'" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const section=(tag,cl,txt)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(txt!=null)n.textContent=txt;return n};
const control=(text,label,cl)=>{const b=section('button',cl,text);b.type='button';if(label)b.setAttribute('aria-label',label);return b};
function css(){if(document.getElementById('mini-lesson-css'))return;const style=section('style');style.id='mini-lesson-css';style.textContent=`
#phonics-prelesson,#phonics-new-story{position:fixed;inset:0;z-index:2147483600;box-sizing:border-box;display:grid;place-items:center;padding:clamp(9px,2.4vw,28px);color:#fffae6;font-family:Poppins,system-ui,sans-serif;overscroll-behavior:none;touch-action:manipulation;overflow:hidden;background:radial-gradient(ellipse at 48% 22%,color-mix(in srgb,var(--lesson-accent) 23%,var(--lesson-deep)),var(--lesson-deep) 74%);text-align:center}
#phonics-prelesson * ,#phonics-new-story *{box-sizing:border-box}

#phonics-prelesson{padding:clamp(5px,1.8vw,22px);touch-action:none;background:radial-gradient(ellipse at 50% 15%,color-mix(in srgb,var(--lesson-accent) 19%,var(--lesson-deep)),var(--lesson-deep) 80%)}
#phonics-prelesson .lesson-book{width:min(100%,1020px);height:min(100%,810px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(7px,1.4vh,15px);padding:clamp(8px,2vw,24px);border:1px solid #e8fbd54d;border-radius:clamp(20px,4vw,42px);background:linear-gradient(135deg,#f2fff20f,#10263a44);box-shadow:inset 0 0 0 4px #ffffff09,0 12px 38px #06142340;min-height:0;overflow:hidden}
#phonics-prelesson .lesson-heading{position:static;display:grid;grid-template-columns:clamp(34px,8vw,64px) minmax(0,1fr) clamp(34px,8vw,64px);align-items:center;gap:8px;min-height:0}
#phonics-prelesson .lesson-heading img{width:100%;height:clamp(34px,8vw,64px);object-fit:contain;filter:drop-shadow(0 3px 6px #10233288)}
#phonics-prelesson .lesson-heading h1{position:static!important;inset:auto!important;transform:none!important;rotate:none!important;translate:none!important;animation:none!important;display:block!important;padding:0!important;margin:0!important;width:auto!important;height:auto!important;line-height:1.12!important;font-family:inherit!important;font-size:clamp(19px,4vw,37px)!important;font-weight:800!important;letter-spacing:-.025em!important;text-shadow:0 2px 10px #0005!important;color:var(--lesson-accent)!important;white-space:normal!important;overflow-wrap:normal!important}
#phonics-prelesson .lesson-ko{position:static!important;transform:none!important;font-size:clamp(11px,2.15vw,16px);margin:4px 0 0!important;line-height:1.35!important;font-weight:600;color:#ffeec7}
#phonics-prelesson button:where(:not(#lesson-start-guide)),#phonics-new-story button{appearance:none;min-width:0;display:grid;place-items:center;border:1px solid #c8eddf80;color:inherit;font:inherit;cursor:pointer;border-radius:18px;background:#ffffff0c;margin:0;text-shadow:none;box-shadow:none;transform:none;touch-action:manipulation}
#phonics-prelesson button:focus-visible,#phonics-new-story button:focus-visible{outline:3px solid #fffbc8;outline-offset:2px}
#phonics-prelesson .lesson-skip{height:44px;border-radius:999px;background:#0d223b77;font-weight:700;font-size:clamp(11px,2.2vw,15px);color:#fff3cd}
#phonics-prelesson .lesson-carousel{display:grid;grid-template-columns:clamp(40px,7vw,72px) minmax(0,1fr) clamp(40px,7vw,72px);align-items:center;gap:clamp(3px,.8vw,10px);min-width:0;min-height:0}
#phonics-prelesson .lesson-deck{height:100%;min-height:0;min-width:0;padding:clamp(5px,1.2vw,15px);border:1px solid #daffeb4d;border-radius:clamp(18px,3vw,30px);box-shadow:inset 0 0 0 3px #deffe409,inset 0 7px 28px #07152d3b;background:linear-gradient(155deg,#07193655,#081e3444);touch-action:pan-y;overflow:hidden}
#phonics-prelesson .lesson-grid{height:100%;display:grid;grid-template-columns:repeat(var(--lesson-cols,2),minmax(0,1fr));grid-template-rows:repeat(var(--lesson-rows,3),minmax(0,1fr));gap:clamp(5px,1vw,12px);min-height:0;min-width:0;touch-action:pan-y}
#phonics-prelesson .lesson-card{display:grid;grid-template-rows:minmax(0,.78fr) minmax(0,1.22fr);gap:3px;min-width:0;min-height:0;overflow:hidden;padding:3px;border-radius:clamp(10px,2vw,20px);background:color-mix(in srgb,var(--lesson-deep) 68%,#dcebd5);border:1px solid #eeffd44f;box-shadow:0 3px 0 #071b2f99;touch-action:pan-y}
#phonics-prelesson .lesson-card.single{grid-template-rows:minmax(0,1fr)}
#phonics-prelesson .lesson-card button{position:relative;width:100%;min-height:0;min-width:0;overflow:hidden;border:1px solid #f8fff785;border-radius:clamp(8px,1.5vw,15px);box-shadow:inset 0 2px 0 #ffffff61,inset 0 -3px 0 #31535042;touch-action:pan-y;color:#193c43;transition:filter .15s,transform .15s}
#phonics-prelesson .lesson-card button:active{transform:translateY(2px);filter:brightness(1.12)}
#phonics-prelesson .lesson-card .listening{box-shadow:inset 0 0 0 3px #fffde0,0 0 12px var(--lesson-accent);filter:brightness(1.08)}
#phonics-prelesson .lesson-tile{display:grid;grid-template-rows:minmax(0,1fr);align-content:center;font-size:clamp(24px,5.5vmin,54px);font-weight:800;line-height:1.03;padding:3px;background:linear-gradient(150deg,#fffdeb,color-mix(in srgb,var(--lesson-accent) 70%,#e6efcc))}
#phonics-prelesson .lesson-tile>.lesson-letter{padding-right:clamp(12px,3vw,25px)}
#phonics-prelesson .lesson-tile.word,#phonics-prelesson .lesson-example{display:grid;grid-template-rows:minmax(0,1fr) auto;gap:2px;padding:4px 4px 6px;background:linear-gradient(145deg,#f9f8dc,color-mix(in srgb,var(--lesson-accent) 36%,#fbf1c9));font-size:clamp(13px,3vmin,28px);font-weight:800;line-height:1.05}
#phonics-prelesson .lesson-tile.word{font-size:clamp(17px,4.4vmin,40px)}
#phonics-prelesson .lesson-card .lesson-word{width:100%;min-width:0;white-space:nowrap;text-align:center;letter-spacing:-.035em;overflow:visible}
#phonics-prelesson .lesson-card .lesson-word.long{font-size:.76em}
#phonics-prelesson .lesson-art{min-height:0;min-width:0;display:grid;place-items:center;width:100%;height:100%;overflow:hidden}
#phonics-prelesson .lesson-art svg,#phonics-prelesson .lesson-art img{display:block;width:100%;height:100%;max-width:150px;max-height:150px;min-height:0;object-fit:contain;border-radius:8px;pointer-events:none}
#phonics-prelesson .lesson-card .lesson-noart{grid-template-rows:minmax(0,1fr);padding:7px}
#phonics-prelesson .lesson-card .lesson-noart .lesson-art{display:none}
#phonics-prelesson .lesson-card .lesson-sound-badge{position:absolute;right:4px;top:4px;width:clamp(17px,3.1vmin,30px);height:clamp(17px,3.1vmin,30px);border-radius:50%;display:grid;place-items:center;background:#143c46;color:#edfff5;box-shadow:0 1px 2px #17434a50;pointer-events:none}
#phonics-prelesson .lesson-card .lesson-sound-badge svg{width:75%;height:75%}
#phonics-prelesson .phonics-blending .phonics-blend-unit.phonics-lit,#phonics-prelesson .phonics-blended{color:#a54d35;text-shadow:0 0 6px #ffe7a7}
#phonics-prelesson .lesson-page-arrow{width:100%;aspect-ratio:1;border-radius:50%;color:#224652;background:linear-gradient(#f7f6cf,var(--lesson-accent));border:1px solid #fff9c9;box-shadow:0 4px 0 #173a46,inset 0 2px 0 #fff9d5}
#phonics-prelesson .lesson-page-arrow svg{width:80%;height:80%}
#phonics-prelesson .lesson-page-arrow:active{transform:translateY(3px);box-shadow:0 1px 0 #173a46}
#phonics-prelesson button:disabled{opacity:.23;pointer-events:none}
#phonics-prelesson .lesson-controls{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:5px}
#phonics-prelesson .lesson-count{font-size:clamp(13px,2.7vw,18px);color:#fff6d2;white-space:nowrap;justify-self:center;font-weight:700}
#phonics-prelesson .lesson-enter{width:clamp(57px,10vmin,86px);height:clamp(57px,10vmin,86px);border-radius:50%;display:flex;flex-direction:column;gap:1px;align-items:center;justify-content:center;font-weight:800;font-size:clamp(11px,2.2vmin,17px);line-height:1;color:#173b45;background:linear-gradient(145deg,#fff8c7,var(--lesson-accent));border:2px solid #fff8d6;box-shadow:0 4px 0 #173a46,0 0 18px #c4ffe433}
#phonics-prelesson .lesson-enter svg{width:43%;height:43%;margin-left:3px}
#phonics-prelesson .lesson-enter:active{transform:translateY(2px);filter:brightness(1.12)}
#phonics-prelesson .lesson-fullscreen{justify-self:end;width:clamp(36px,7vmin,44px);height:clamp(36px,7vmin,44px);border-radius:50%!important;border-color:#87cbc4!important;color:#2f777a!important;background:#fff9e8!important}
#phonics-prelesson .lesson-hint{justify-self:center;color:#fff6d2;font-size:clamp(10px,1.7vw,13px);opacity:.8}
@media(max-height:490px) and (orientation:landscape){#phonics-prelesson .lesson-book{padding:6px 12px;gap:5px}#phonics-prelesson .lesson-heading img{height:36px}#phonics-prelesson .lesson-heading h1{font-size:22px!important}#phonics-prelesson .lesson-ko{font-size:11px;margin-top:2px!important}#phonics-prelesson .lesson-skip{height:36px}#phonics-prelesson .lesson-enter{width:54px;height:54px}#phonics-prelesson .lesson-card .lesson-tile{font-size:30px}#phonics-prelesson .lesson-card .lesson-tile.word{font-size:23px}#phonics-prelesson .lesson-card .lesson-example{font-size:17px}}


/* Same paper, dark ink and restrained borders as the Sound Book, with Start as the focal point. */
#phonics-prelesson{background:#f7ecd5;color:#274a4d}
#phonics-prelesson .lesson-book{grid-template-rows:minmax(0,1fr) auto;background:#fbf1dc;border:2px solid #cabb9c;box-shadow:0 0 0 3px #e3d5b8;border-radius:24px}
#phonics-prelesson .lesson-heading h1{text-shadow:none!important;filter:none!important;-webkit-text-stroke:0!important;color:#274a4d!important}
#phonics-prelesson .lesson-ko{color:#6b857a}
#phonics-prelesson .lesson-skip{background:#fff7e5;color:#355e5b;border:1px solid #a7ba9e}
#phonics-prelesson .lesson-deck{background:transparent;border:0;box-shadow:none;padding:2px}
#phonics-prelesson .lesson-card{gap:4px;padding:4px;background:#f2e6cf;border:1px solid color-mix(in srgb,var(--lesson-accent) 40%,#a9aa8c);box-shadow:none;border-radius:15px}
#phonics-prelesson .lesson-card button{box-shadow:none;border:1px solid #d4c9ad;border-radius:11px;background:#fff7e4;color:#274a4d}
#phonics-prelesson .lesson-card button.lesson-tile:not(.word){background:#fff7e4;color:#274a4d}
#phonics-prelesson .lesson-card button.lesson-tile.word,#phonics-prelesson .lesson-card button.lesson-example{background:#fff7e4;color:#274a4d;isolation:isolate}
#phonics-prelesson .lesson-art{background:transparent}
#phonics-prelesson .lesson-art img[src*="/word-art-v2/"]{filter:brightness(1.08)}
#phonics-prelesson .lesson-art svg,#phonics-prelesson .lesson-art img{border-radius:0;mix-blend-mode:multiply;background:transparent;padding:clamp(3px,.5vmin,6px)}
#phonics-prelesson .lesson-card .lesson-sound-badge{background:#f1e9d3;border:1px solid #afc4af;box-shadow:none;color:#365e5a}
#phonics-prelesson .lesson-page-arrow{background:#fff7e4;color:#376663;border:1.5px solid #a6bba1;box-shadow:none}
#phonics-prelesson .lesson-page-arrow:active{box-shadow:none}
#phonics-prelesson .lesson-count,#phonics-prelesson .lesson-hint{color:#638477}
#phonics-prelesson .lesson-enter{
 width:clamp(83px,14vmin,128px);height:clamp(83px,14vmin,128px);
 background:#fff;color:#265c64;border:2.5px solid #73d8d8;
 font-size:clamp(17px,3.3vmin,25px);font-weight:800;gap:3px;
 box-shadow:0 0 0 4px #a9e5e66f,0 0 24px #70d5d680;
 animation:lesson-start-glow 2.7s ease-in-out infinite;position:relative;z-index:1
}
#phonics-prelesson .lesson-enter svg{width:44%;height:44%}
#phonics-prelesson .lesson-enter span{font-family:Poppins,'Noto Sans KR',system-ui,sans-serif}
#phonics-prelesson #lesson-start-guide[data-variant="journey"]{--guide-size:clamp(60px,12vmin,82px);z-index:3}
#phonics-prelesson #lesson-start-guide .guide-copy{font-size:clamp(19px,3.5vmin,25px)}
#phonics-prelesson #lesson-start-guide svg{width:23px;height:23px}
@keyframes lesson-start-glow{
 0%,100%{box-shadow:0 0 0 4px #a6e7e65c,0 0 15px #71d3d678}
 50%{box-shadow:0 0 0 6px #a6e7e688,0 0 24px #65cfd79c}
}
@media(prefers-reduced-motion:reduce){#phonics-prelesson .lesson-enter{animation:none}}
#phonics-prelesson .lesson-card .listening{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--lesson-accent) 70%,#6c947f),0 0 9px color-mix(in srgb,var(--lesson-accent) 55%,transparent);filter:brightness(1.03)}
@media(max-width:640px) and (orientation:portrait){
 #phonics-prelesson .lesson-book{padding:9px;gap:8px}
 #phonics-prelesson .lesson-carousel{grid-template-columns:32px minmax(0,1fr) 32px;gap:4px}
 #phonics-prelesson .lesson-card{grid-template-rows:minmax(0,.67fr) minmax(0,1.33fr)}
 #phonics-prelesson .lesson-card.single{grid-template-rows:minmax(0,1fr)}
 #phonics-prelesson .lesson-card .lesson-art svg,#phonics-prelesson .lesson-card .lesson-art img{max-width:125px;max-height:125px}
 #phonics-prelesson .lesson-tile{font-size:clamp(32px,10vmin,52px)}
 #phonics-prelesson .lesson-tile.word{font-size:clamp(19px,5.5vmin,31px)}
 #phonics-prelesson .lesson-example{font-size:clamp(17px,5vmin,25px)}
}
@media(max-height:490px) and (orientation:landscape){
 #phonics-prelesson .lesson-enter{width:clamp(72px,17vmin,84px);height:clamp(72px,17vmin,84px);font-size:17px}
}

#phonics-new-story{background:linear-gradient(180deg,transparent 25%,#12253633 50%,#0a192ce6 100%);align-content:end;justify-items:center;gap:13px;padding-bottom:max(22px,env(safe-area-inset-bottom));animation:lesson-story-in .5s}
#phonics-new-story .story-box{max-width:min(88%,740px);font-size:clamp(17px,4.2vw,27px);font-weight:700;text-shadow:0 2px 5px #000;line-height:1.4;padding:12px}
#phonics-new-story .story-box p{margin:7px 0}
#phonics-new-story .story-box p[lang=ko]{font-size:.65em;color:#f2e8cd}
#phonics-new-story .story-skip{justify-self:end;border-radius:999px;padding:10px 22px;min-height:44px;background:#192c41b0;font-weight:700}
@keyframes lesson-story-in{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){#phonics-new-story{animation:none}}
`+blendCss;document.head.append(style)}
function palette(el,realm){const [title,ko,accent,deep]=lessonTitles[realm]||['Bunny Fox','바니 폭스','#b9f0d9','#285575'];el.style.setProperty('--lesson-accent',accent);el.style.setProperty('--lesson-deep',deep);return {title,ko}}
export function openMiniLesson(realm,items,next,{review=false}={}){
 css();const player=createLessonSpeaker(),root=section('section');root.id='phonics-prelesson';if(review){root.dataset.review='1';root.style.zIndex='2147483601'}root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');const {title,ko}=palette(root,realm);root.setAttribute('aria-label',title);
 const book=section('article','lesson-book');
 const carousel=section('div','lesson-carousel'),deck=section('div','lesson-deck'),grid=section('div','lesson-grid');deck.append(grid);
 const controls=section('div','lesson-controls');controls.setAttribute('aria-label','Lesson pages');
 const prev=control('','Previous sounds','lesson-page-arrow'),nextPage=control('','More sounds','lesson-page-arrow'),count=section('span','lesson-count'),enter=control('','Begin adventure','lesson-enter');
 prev.innerHTML=arrow('left');nextPage.innerHTML=arrow('right');count.setAttribute('aria-live','polite');enter.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 5v22l17-11Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Start</span>';if(review){enter.setAttribute('aria-label','Return to mini lesson');enter.innerHTML=arrow('left')+'<span>Back</span>'}carousel.append(prev,deck,nextPage);const full=control('','Enter fullscreen','lesson-fullscreen');controls.append(count,enter,full);
 book.append(carousel,controls);root.append(book);document.body.append(root);const unbindFullscreen=bindPhonicsFullscreen(full);
 const seen=new Set(),ordered=items.filter(i=>{if(!i?.audio||!i.label)return false;const key=i.label+'|'+i.audio;if(seen.has(key))return false;seen.add(key);return true});let page=0,size=6,cols=2,rows=3,closed=false,cueReady=false,cueTimer;
 const back=control('','Back to adventures','lesson-fullscreen');back.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 5l-7 7 7 7"/></svg>';back.onclick=()=>{if(review)close();else{dispose();returnHome()}};const left=section('div','lesson-back-group');left.style.cssText='display:flex;align-items:center;gap:8px;justify-self:start';left.append(back,count);controls.prepend(left);
 const startGuide=createCarryGuide(close,{container:root,variant:'journey',id:'lesson-start-guide'});
 function positionStartGuide(){if(!cueReady||closed)return;const r=enter.getBoundingClientRect(),base=root.getBoundingClientRect(),radius=Math.max(30,Math.min(41,Math.min(innerWidth,innerHeight)*.06));const x=Math.min(base.width-radius-8,r.right-base.left+radius+24),y=(r.top+r.bottom)/2-base.top;startGuide.showAt({next:{id:'start',kind:'start',x},x,y,direction:Math.PI,copy:'Start',radius:radius+9})}
 function layout(){const w=innerWidth,h=innerHeight,wide=w>h&&w>500,compact=Math.min(w,h)<640;if(compact){cols=wide?4:2;rows=wide?1:2}else{cols=wide?4:3;rows=2}const oldFirst=page*size;size=cols*rows;page=Math.min(Math.floor(oldFirst/size),Math.max(0,Math.ceil(ordered.length/size)-1));paint();positionStartGuide()}
 function badge(b){const icon=section('span','lesson-sound-badge');icon.innerHTML=headset;b.append(icon);b.setAttribute('aria-pressed','false')}
 function illustrated(b,label,parts=null){const art=section('span','lesson-art'),replacement=approvedWordPicture(label),src=replacement||skyWordPicture(label)||lessonWordPicture(label),word=renderBlendWord(label);word.classList.add('lesson-word');if(parts){word.replaceChildren(...parts.map((p,i)=>{const el=section('span','phonics-blend-unit',p.text);el.style.color=i?'#487f8b':'#5a637d';return el}));word.style.gap='.13em'}if(label.length>5)word.classList.add('long');const raster=!replacement&&['roaring','dunes','lost-isles'].includes(realm)?BOOK_RASTER_ART[label]:null;const imageError=()=>{art.remove();b.classList.add('lesson-noart')};if(raster?.crop&&raster?.sheet){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),picture=document.createElementNS(ns,'image');const [x,y,w,h]=raster.crop,[sw,sh]=raster.sheet;svg.setAttribute('viewBox',[x,y,w,h].join(' '));svg.setAttribute('aria-hidden','true');svg.style.overflow='hidden';const id='lesson-crop-'+(++lessonCropSerial),defs=document.createElementNS(ns,'defs'),clip=document.createElementNS(ns,'clipPath'),rect=document.createElementNS(ns,'rect');clip.id=id;for(const [attr,value] of Object.entries({x,y,width:w,height:h}))rect.setAttribute(attr,value);clip.append(rect);defs.append(clip);svg.append(defs);picture.setAttribute('clip-path','url(#'+id+')');picture.setAttribute('href',raster.src);picture.setAttribute('width',sw);picture.setAttribute('height',sh);picture.addEventListener('error',imageError,{once:true});svg.append(picture);art.append(svg);b.append(art)}else if(raster?.src||src){const img=section('img');img.alt='';img.decoding='async';img.draggable=false;img.onerror=imageError;img.src=raster?.src||src;art.append(img);b.append(art)}else if(parts){art.style.display='flex';art.style.alignItems='center';art.style.justifyContent='center';art.style.gap='6px';for(const p of parts){const src=lessonWordPicture(p.text);if(src){const img=section('img');img.alt='';img.src=src;img.style.width='46%';img.style.height='100%';img.style.objectFit='contain';art.append(img)}else{const gem=section('span','lesson-syllable-bead',p.text);gem.style.cssText='background:#e1eedf;border:1px solid #83b2b2;border-radius:50%;display:grid;place-items:center;width:46%;aspect-ratio:1;font-size:clamp(13px,3vw,23px);color:#345662';art.append(gem)}}b.append(art)}else b.classList.add('lesson-noart');b.append(word);return word}
 function paint(){player.stop();grid.replaceChildren();grid.style.setProperty('--lesson-cols',cols);const pageItems=ordered.slice(page*size,(page+1)*size);grid.style.setProperty('--lesson-rows',Math.max(1,Math.min(rows,Math.ceil(pageItems.length/cols))));
  for(const item of pageItems){const box=section('div','lesson-card'+(item.example&&item.exampleAudio?'':' single'));const b=control('','Listen to '+item.label,'lesson-tile '+(item.kind==='word'?'word':''));const word=item.kind==='word'?illustrated(b,item.label,item.parts):null;if(!word)b.append(section('span','lesson-letter',item.label));badge(b);b.onclick=()=>player.play(word?(item.parts?[...item.parts.map((p,i)=>({src:p.src,start:()=>{word.classList.remove('phonics-blended');word.classList.add('phonics-blending');[...word.children].forEach((e,j)=>e.classList.toggle('phonics-lit',i===j))}})),{src:item.audio,start:()=>{word.classList.remove('phonics-blending');word.classList.add('phonics-blended')}}]:blendSteps(item.label,item.audio,word,b)):[{src:item.audio}],b,word);box.append(b);
   if(item.example&&item.exampleAudio){const ex=control('','Listen to '+item.example,'lesson-example'),example=illustrated(ex,item.example);badge(ex);ex.onclick=()=>player.play(blendSteps(item.example,item.exampleAudio,example,ex),ex,example);box.append(ex)}grid.append(box)}
  count.textContent=(page+1)+' / '+Math.max(1,Math.ceil(ordered.length/size));prev.disabled=page===0;nextPage.disabled=(page+1)*size>=ordered.length
 }
 function changePage(delta){const p=page+delta;if(p<0||p>=Math.ceil(ordered.length/size))return false;page=p;paint();if(!review)setLessonPage(page);return true}
 let gesture=null,suppressUntil=0;
 deck.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY}});
 deck.addEventListener('pointercancel',()=>{gesture=null});
 deck.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.25){suppressUntil=performance.now()+400;changePage(dx<0?1:-1)}});
 deck.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.stopImmediatePropagation();e.preventDefault()}},true);
 const keyPage=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changePage(e.key==='ArrowLeft'?-1:1)}};root.addEventListener('keydown',keyPage);
 function dispose(){if(closed)return false;closed=true;clearTimeout(cueTimer);startGuide.dispose();player.destroy();unbindFullscreen();root.remove();removeEventListener('resize',layout);document.removeEventListener('visibilitychange',pauseLesson);return true}
 function close(){if(dispose())next()}
 enter.onclick=close;prev.onclick=()=>changePage(-1);nextPage.onclick=()=>changePage(1);
 const pauseLesson=()=>{if(document.hidden)player.stop()};document.addEventListener('visibilitychange',pauseLesson);addEventListener('resize',layout);layout();page=review?0:Math.min(lessonPage(),Math.max(0,Math.ceil(ordered.length/size)-1));paint();if(!ordered.length)close();else if(!review)cueTimer=setTimeout(()=>{cueReady=true;positionStartGuide()},4000);return dispose
}
export function playMissingIntro(realm,done){
 const intro=intros[realm];if(!intro||new URLSearchParams(location.search).get('story')==='0'){done();return}
 css();const root=section('section');root.id='phonics-new-story';root.setAttribute('role','dialog');root.setAttribute('aria-label','Story');palette(root,realm);
 const box=section('div','story-box'),en=section('p','',intro.en),ko=section('p','',intro.ko);ko.lang='ko';box.append(en,ko);
 const retry=control('Listen again','Listen to the story again','story-skip'),skip=control('Skip','Skip story','story-skip'),actions=section('div','story-actions');actions.style.cssText='display:flex;gap:12px;align-items:center;justify-self:end';retry.hidden=true;actions.append(retry,skip);root.append(box,actions);
 const player=new Audio();player.id='phonics-story-speech';player.preload='auto';player.playsInline=true;player.hidden=true;root.append(player);document.body.append(root);
 const epoch=navigationEpoch();let closed=false,timer,attempt=0;
 function dispose(){if(closed)return false;closed=true;attempt++;clearTimeout(timer);player.onplaying=player.onended=player.onerror=null;player.pause();player.removeAttribute('src');player.load();root.remove();removeEventListener('pagehide',dispose);return true}
 function close(){if(dispose()&&navigationEpoch()===epoch)done()}
 function failed(token){if(closed||token!==attempt)return;attempt++;clearTimeout(timer);player.pause();player.dataset.status='retry';retry.hidden=false}
 function play(){if(closed)return;const token=++attempt;clearTimeout(timer);retry.hidden=true;player.dataset.status='loading';
  player.onplaying=()=>{if(closed||token!==attempt)return;player.dataset.status='playing';clearTimeout(timer);timer=setTimeout(()=>failed(token),Math.max(6000,(Number.isFinite(player.duration)?Math.max(0,player.duration-player.currentTime)*1000:15000)+4500))};
  player.onended=()=>{if(closed||token!==attempt)return;player.dataset.status='ended';clearTimeout(timer);timer=setTimeout(close,500)};
  player.onerror=()=>failed(token);
  // The load budget is separate from playback: a slow connection must not cut off a story.
  timer=setTimeout(()=>failed(token),20000);player.src=intro.url;try{player.load();player.play().catch(()=>failed(token))}catch{failed(token)}
 }
 skip.onclick=close;retry.onclick=play;addEventListener('pagehide',dispose,{once:true});
 let muted=false;try{muted=localStorage.getItem('willena:phonics:forest-ambience-muted')==='1'}catch{}
 if(muted){player.dataset.status='muted';timer=setTimeout(close,3500)}else play()
}
