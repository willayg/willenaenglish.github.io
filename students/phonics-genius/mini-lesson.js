import {renderBlendWord,blendSteps,createLessonSpeaker,blendCss} from './word-blending.js?v=1';
import {lessonTitles,intros} from './lesson-catalogue.js?v=1';
const headset='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 17v-3a11 11 0 0 1 22 0v3M5 16H3v9h6v-9H5Zm22 0h2v9h-6v-9h4Z" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const arrow=dir=>'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="'+(dir==='left'?'M20 7l-10 9 10 9':'M12 7l10 9-10 9')+'" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const section=(tag,cl,txt)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(txt!=null)n.textContent=txt;return n};
const control=(text,label,cl)=>{const b=section('button',cl,text);b.type='button';if(label)b.setAttribute('aria-label',label);return b};
function soundPlayer(){
 const player=new Audio();player.preload='none';let selected=null;
 function stop(){player.pause();if(selected){selected.classList.remove('listening');selected.setAttribute('aria-pressed','false')}selected=null}
 player.onended=stop;player.onerror=stop;
 function play(src,button){if(!src)return;stop();selected=button;if(button){button.classList.add('listening');button.setAttribute('aria-pressed','true')}player.src=src;const promise=player.play();if(promise?.catch)promise.catch(stop)}
 return {play,stop,player}
}
function css(){if(document.getElementById('mini-lesson-css'))return;const style=section('style');style.id='mini-lesson-css';style.textContent=`
#phonics-prelesson,#phonics-new-story{position:fixed;inset:0;z-index:2147483600;box-sizing:border-box;display:grid;place-items:center;padding:clamp(9px,2.4vw,28px);color:#fffae6;font-family:Poppins,system-ui,sans-serif;overscroll-behavior:none;touch-action:manipulation;overflow:hidden;background:radial-gradient(ellipse at 48% 22%,color-mix(in srgb,var(--lesson-accent) 23%,var(--lesson-deep)),var(--lesson-deep) 74%);text-align:center}
#phonics-prelesson * ,#phonics-new-story *{box-sizing:border-box}
#phonics-prelesson .lesson-book{width:min(100%,760px);height:min(100%,710px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(8px,1.6vh,16px);border:1px solid color-mix(in srgb,var(--lesson-accent) 55%,transparent);border-radius:clamp(18px,4vw,38px);padding:clamp(13px,3vw,28px);background:linear-gradient(150deg,#ffffff0e,#121d3a22);box-shadow:inset 0 0 0 5px #f6fffa0b,0 14px 48px #09232c40;position:relative;overflow:hidden}
#phonics-prelesson .lesson-book:before,#phonics-prelesson .lesson-book:after{content:"";pointer-events:none;position:absolute;width:120px;height:170px;border:1px solid var(--lesson-accent);opacity:.14;border-radius:75% 20% 70% 30%;top:-50px;left:-55px;transform:rotate(-30deg)}
#phonics-prelesson .lesson-book:after{left:auto;right:-60px;top:auto;bottom:-50px;transform:rotate(146deg)}
#phonics-prelesson .lesson-heading{position:static;display:grid;grid-template-columns:52px minmax(0,1fr) 58px;align-items:center;gap:10px}
#phonics-prelesson .lesson-heading img{width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 3px 6px #10233288)}
#phonics-prelesson h1{padding:0;margin:0;font-size:clamp(19px,4.7vw,32px);line-height:1.15;color:var(--lesson-accent);text-shadow:0 2px 12px #0006}
#phonics-prelesson .lesson-ko{font-size:clamp(11px,2.4vw,15px);margin:.15em 0 0;line-height:1.25;font-weight:600;color:#ffeec7}
#phonics-prelesson button,#phonics-new-story button{appearance:none;min-width:0;display:grid;place-items:center;border:1px solid #c8eddf80;color:inherit;font:inherit;cursor:pointer;border-radius:18px;background:#ffffff0c;margin:0;text-shadow:none;box-shadow:none;transform:none;touch-action:manipulation}
#phonics-prelesson button:focus-visible,#phonics-new-story button:focus-visible{outline:3px solid #fffbc8;outline-offset:3px}
#phonics-prelesson .lesson-skip{height:45px;border:0;background:none;font-weight:700;font-size:14px;color:#fff3cd}
#phonics-prelesson .lesson-grid{display:grid;grid-template-columns:repeat(var(--lesson-cols,2),minmax(0,1fr));grid-template-rows:repeat(var(--lesson-rows,3),minmax(0,1fr));gap:clamp(8px,1.6vw,14px);min-height:0}
#phonics-prelesson .lesson-card{position:relative;display:grid;grid-template-rows: minmax(0,1fr) auto;min-width:0;min-height:0;overflow:hidden;border-radius:18px;border:1px solid #d6f3df55;background:radial-gradient(ellipse at 50% 10%,color-mix(in srgb,var(--lesson-accent) 25%,var(--lesson-deep)),color-mix(in srgb,var(--lesson-deep) 90%,#000));box-shadow:inset 0 1px 0 #f0fff42d}
#phonics-prelesson .lesson-tile{height:100%;min-height:0;padding:5px 6px;display:flex;justify-content:center;align-items:center;flex-direction:column;border:0;background:transparent;color:#fffce6;font-size:clamp(25px,7vw,46px);font-weight:700;line-height:1}
#phonics-prelesson .lesson-tile.word{font-size:clamp(20px,5.7vw,34px)}
#phonics-prelesson .lesson-tile svg{width:clamp(17px,3.4vw,24px);height:clamp(17px,3.4vw,24px);margin-top:4px;color:var(--lesson-accent);flex-shrink:0}
#phonics-prelesson .lesson-example{display:flex;align-items:center;justify-content:center;gap:6px;padding:5px 3px;min-height:44px;font-size:clamp(12px,3.3vw,19px);line-height:1.1;border:0;border-top:1px solid #f6fff323;background:#f1f8de0a;border-radius:0;color:#f7efd1}
#phonics-prelesson .lesson-example svg{width:18px;height:18px;color:var(--lesson-accent);flex-shrink:0}
#phonics-prelesson .lesson-card.single{grid-template-rows:1fr}
#phonics-prelesson .lesson-card:has(.listening){border-color:var(--lesson-accent);box-shadow:inset 0 0 14px var(--lesson-accent),0 0 13px color-mix(in srgb,var(--lesson-accent) 65%,transparent)}
#phonics-prelesson .lesson-controls{display:grid;grid-template-columns:44px 1fr 44px auto;align-items:center;gap:8px}
#phonics-prelesson .lesson-page-arrow{width:44px;height:44px;border-radius:50%;background:#132c4255}
#phonics-prelesson .lesson-page-arrow svg,#phonics-prelesson .lesson-enter svg{width:26px;height:26px}
#phonics-prelesson button:disabled{opacity:.2;pointer-events:none}
#phonics-prelesson .lesson-count{font-size:13px;color:#fff4d6;white-space:nowrap}
#phonics-prelesson .lesson-enter{height:46px;display:flex;gap:6px;align-items:center;justify-content:center;padding:0 14px;font-weight:800;color:#193748;background:var(--lesson-accent);border:1px solid #fff8d6}
#phonics-prelesson .lesson-enter:active{filter:brightness(1.18)}
#phonics-new-story{background:linear-gradient(180deg,transparent 25%,#12253633 50%,#0a192ce6 100%);align-content:end;justify-items:center;gap:13px;padding-bottom:max(22px,env(safe-area-inset-bottom));animation:lesson-story-in .5s}
#phonics-new-story .story-box{max-width:min(88%,740px);font-size:clamp(17px,4.2vw,27px);font-weight:700;text-shadow:0 2px 5px #000;line-height:1.4;padding:12px}
#phonics-new-story .story-box p{margin:7px 0}
#phonics-new-story .story-box p[lang=ko]{font-size:.65em;color:#f2e8cd}
#phonics-new-story .story-skip{justify-self:end;border-radius:999px;padding:10px 22px;min-height:44px;background:#192c41b0;font-weight:700}
@keyframes lesson-story-in{from{opacity:0}to{opacity:1}}
@media(max-height:420px) and (orientation:landscape){#phonics-prelesson .lesson-book{padding:8px 14px;gap:5px}#phonics-prelesson .lesson-heading img{width:35px;height:35px}#phonics-prelesson h1{font-size:21px}#phonics-prelesson .lesson-ko{font-size:10px}#phonics-prelesson .lesson-example{min-height:39px;padding:2px;font-size:13px}#phonics-prelesson .lesson-tile{font-size:26px;flex-direction:row;gap:8px}#phonics-prelesson .lesson-tile.word{font-size:22px}#phonics-prelesson .lesson-tile svg{width:18px;height:18px;margin:0}#phonics-prelesson .lesson-enter,#phonics-prelesson .lesson-page-arrow{height:36px}#phonics-prelesson .lesson-page-arrow{width:36px}#phonics-prelesson .lesson-controls{grid-template-columns:36px 1fr 36px auto}#phonics-prelesson .lesson-skip{height:33px}}
@media(prefers-reduced-motion:reduce){#phonics-new-story{animation:none}}
`+blendCss;document.head.append(style)}
function palette(el,realm){const [title,ko,accent,deep]=lessonTitles[realm]||['Bunny Fox','바니 폭스','#b9f0d9','#285575'];el.style.setProperty('--lesson-accent',accent);el.style.setProperty('--lesson-deep',deep);return {title,ko}}
export function openMiniLesson(realm,items,next){
 css();const player=createLessonSpeaker(),root=section('section');root.id='phonics-prelesson';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');const {title,ko}=palette(root,realm);
 const book=section('article','lesson-book'),header=section('div','lesson-heading');const fox=section('img');fox.src='./bunny-fox.png';fox.alt='Bunny Fox';
 const heading=section('div');heading.append(section('h1','',title),section('p','lesson-ko',ko+' · 소리를 들어요'));
 const skip=control('Skip','Skip mini lesson','lesson-skip');header.append(fox,heading,skip);
 const grid=section('div','lesson-grid');const controls=section('div','lesson-controls');controls.setAttribute('aria-label','Lesson pages');controls.setAttribute('role','navigation');
 const prev=control('','Previous sounds','lesson-page-arrow'),nextPage=control('','More sounds','lesson-page-arrow'),count=section('span','lesson-count'),enter=control('Start','Begin adventure','lesson-enter');prev.innerHTML=arrow('left');nextPage.innerHTML=arrow('right');enter.insertAdjacentHTML('beforeend',arrow('right'));controls.append(prev,count,nextPage,enter);
 book.append(header,grid,controls);root.append(book);document.body.append(root);
 const valid=items.filter(i=>i?.audio&&i.label),seen=new Set(),ordered=valid.filter(i=>{const key=i.label+'|'+i.audio;if(seen.has(key))return false;seen.add(key);return true});let page=0,size=6,closed=false;
 function layout(){const wide=innerWidth>innerHeight&&innerWidth>500;const cols=wide?(innerWidth>820?4:3):2;const rows=wide?2:3;const oldFirst=page*size;size=cols*rows;page=Math.floor(oldFirst/size);page=Math.min(page,Math.max(0,Math.ceil(ordered.length/size)-1));grid.style.setProperty('--lesson-cols',cols);grid.style.setProperty('--lesson-rows',Math.max(1,Math.min(rows,Math.ceil(ordered.slice(page*size,page*size+size).length/cols))));paint()}
 function paint(){player.stop();grid.replaceChildren();const pageItems=ordered.slice(page*size,(page+1)*size);for(const item of pageItems){const box=section('div','lesson-card'+(item.example&&item.exampleAudio?'':' single'));const b=control(item.label,'Listen to '+item.label,'lesson-tile '+(item.kind==='word'?'word':''));const word=item.kind==='word'?renderBlendWord(item.label):null;if(word)b.replaceChildren(word);b.insertAdjacentHTML('beforeend',headset);b.onclick=()=>player.play(word?blendSteps(item.label,item.audio,word,b):[{src:item.audio}],b,word);b.setAttribute('aria-pressed','false');box.append(b);if(item.example&&item.exampleAudio){const ex=control(item.example,'Listen to '+item.example,'lesson-example');const example=renderBlendWord(item.example);ex.replaceChildren(example);ex.insertAdjacentHTML('beforeend',headset);ex.onclick=()=>player.play(blendSteps(item.example,item.exampleAudio,example,ex),ex,example);ex.setAttribute('aria-pressed','false');box.append(ex)}grid.append(box)}count.textContent=(page+1)+' / '+Math.max(1,Math.ceil(ordered.length/size));prev.disabled=page===0;nextPage.disabled=(page+1)*size>=ordered.length}
 function close(){if(closed)return;closed=true;player.destroy();root.remove();removeEventListener('resize',layout);document.removeEventListener('visibilitychange',pauseLesson);next()}
 skip.onclick=enter.onclick=close;prev.onclick=()=>{if(page>0){page--;paint()}};nextPage.onclick=()=>{if((page+1)*size<ordered.length){page++;paint()}};
 const pauseLesson=()=>{if(document.hidden)player.stop()};document.addEventListener('visibilitychange',pauseLesson);addEventListener('resize',layout);layout();if(!ordered.length)close()
}
export function playMissingIntro(realm,done){
 const intro=intros[realm];if(!intro||new URLSearchParams(location.search).get('story')==='0'){done();return}
 css();const player=soundPlayer(),root=section('section');root.id='phonics-new-story';root.setAttribute('role','dialog');root.setAttribute('aria-label','Story');palette(root,realm);
 const box=section('div','story-box'),en=section('p','',intro.en),ko=section('p','',intro.ko);ko.lang='ko';box.append(en,ko);const skip=control('Skip','Skip story','story-skip');root.append(box,skip);document.body.append(root);
 let closed=false,timer;const close=()=>{if(closed)return;closed=true;clearTimeout(timer);player.stop();root.remove();done()};skip.onclick=close;player.player.onended=()=>{clearTimeout(timer);timer=setTimeout(close,500)};player.player.onerror=()=>{clearTimeout(timer);timer=setTimeout(close,2500)};
 player.play(intro.url);timer=setTimeout(close,12000)
}
