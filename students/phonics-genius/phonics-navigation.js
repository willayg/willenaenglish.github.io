// One history contract for the living tree, books, lessons and adventure stages.
// URLs describe screens, not score mutations. No history callback resets rewards.
const ROOT='/students/phonics-genius/';
const PANEL='pg-panel',PAGE='pg-page',CHAPTER='pg-chapter',CHAPTER_PAGE='pg-chapter-page',PLAY='pg-play',LESSON_PAGE='pg-lesson-page',RETURN='pg-return',ORIGIN='pg-origin',DEPTH='pg-depth';
const test='bf-orchard-29p7m4k2';
const asUrl=value=>new URL(value,location.href);
const path=u=>u.pathname+u.search+u.hash;
const isHub=u=>u.origin===location.origin&&(u.pathname===ROOT||u.pathname===ROOT+'index.html');
const safeHub=value=>{try{const u=asUrl(value);return isHub(u)?u:null}catch{return null}};
const state=()=>history.state?.phonicsNav||{};
const originKey='willena:phonics-navigation-origin:';
function indexOrigin(u,delta){const id=u.searchParams.get(ORIGIN),depth=Number(u.searchParams.get(DEPTH));if(id&&Number.isInteger(depth)&&depth>0)u.searchParams.set(DEPTH,String(depth+delta))}
function establishOrigin(parent){let id=state().originId;try{if(!id||sessionStorage.getItem(originKey+id)!==path(parent)){id=crypto.randomUUID();sessionStorage.setItem(originKey+id,path(parent));stamp(location.href,'replace',state().parent,{originId:id})}return id}catch{return null}}
function knownOrigin(u,target){try{const id=u.searchParams.get(ORIGIN),d=Number(u.searchParams.get(DEPTH));return id&&Number.isInteger(d)&&d>0&&d<history.length&&sessionStorage.getItem(originKey+id)===path(target)?d:0}catch{return 0}}
let last=location.href,epoch=0,started=false,kind='',listeners=new Set();
function stamp(url,method,parent=state().parent||null,extra={}){
 const u=asUrl(url);if(u.origin!==location.origin||!u.pathname.startsWith(ROOT))throw Error('Invalid Phonics route');
 history[method+'State']({...history.state,phonicsNav:{...(method==='push'?{}:state()),...extra,parent}},'',u.href);last=u.href;
}
export function navigationEpoch(){return epoch}
export function onNavigation(fn){listeners.add(fn);return ()=>listeners.delete(fn)}
export function initNavigation(type){
 if(started)return;started=true;kind=type;
 const had=!!history.state?.phonicsNav,opening=asUrl(location.href);
 // A direct chamber/book link (including the installed app's Home action)
 // still has a real parent screen instead of Back immediately exiting.
 if(type==='hub'&&!had&&isHub(opening)&&(opening.searchParams.has('region')||opening.searchParams.has(PANEL))){
  const root=new URL(opening);for(const k of ['region',PANEL,PAGE,CHAPTER,CHAPTER_PAGE])root.searchParams.delete(k);stamp(root,'replace',null);
  if(opening.searchParams.has('region')){const chamber=new URL(opening);for(const k of [PANEL,PAGE,CHAPTER,CHAPTER_PAGE])chamber.searchParams.delete(k);stamp(chamber,'push',path(root))}
  if(opening.searchParams.has(PANEL)){
   if(opening.searchParams.get(PANEL)==='book'&&opening.searchParams.has(CHAPTER)){const contents=new URL(opening);contents.searchParams.delete(CHAPTER);contents.searchParams.delete(PAGE);stamp(contents,'push',path(asUrl(location.href)))}
   stamp(opening,'push',path(asUrl(location.href)));
  }
 }else{
  const parent=safeHub(state().parent);
  if(type==='hub'&&opening.searchParams.get(PANEL)==='book'&&opening.searchParams.has(CHAPTER)&&(!parent||parent.searchParams.get(PANEL)!=='book')){const contents=new URL(opening);contents.searchParams.delete(CHAPTER);contents.searchParams.delete(PAGE);stamp(contents,'replace',state().parent);stamp(opening,'push',path(contents))}
  else stamp(location.href,'replace');
 }
 if(type==='hub')bindInstallHistory();
 addEventListener('popstate',()=>{
  const old=asUrl(last),next=asUrl(location.href);epoch++;last=next.href;
  if(kind==='game'&&path(old)!==path(next)){location.reload();return}
  for(const fn of [...listeners])fn(next,old);
 });
 addEventListener('pagehide',()=>{epoch++});
 // Native history may restore a frozen document whose audio, observers and
 // session-bound reward transport were closed on pagehide. Rehydrate instead.
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
export function hubRoute(){const q=asUrl(location.href).searchParams;return {region:q.get('region')||null,panel:q.get(PANEL)||null,page:Math.max(0,Number(q.get(PAGE))||0),chapter:q.get(CHAPTER),chapterPage:Math.max(0,Number(q.get(CHAPTER_PAGE))||0)}}
function hubUrl(patch){
 const u=asUrl(location.href),q=u.searchParams;
 const keys={region:'region',panel:PANEL,page:PAGE,chapter:CHAPTER,chapterPage:CHAPTER_PAGE};
 for(const [key,value] of Object.entries(patch)){const k=keys[key];if(!k)continue;if(value===null||value===undefined||value===''||((key==='page'||key==='chapterPage')&&value===0))q.delete(k);else q.set(k,String(value))}
 return u
}
export function changeHub(patch,{replace=false}={}){
 const next=hubUrl(patch);if(next.href===location.href)return;
 stamp(next,replace?'replace':'push',replace?state().parent:path(asUrl(location.href)));
}
export function backHub(patch){
 const next=hubUrl(patch),parent=safeHub(state().parent);
 // The parent is an actual known prior entry, not an assumed browser history length.
 if(parent&&path(parent)===path(next)){history.back();return false}
 changeHub(patch,{replace:true});return true;
}
function bindInstallHistory(){
 let activeDialog=null;
 const watch=new MutationObserver(()=>{const d=document.querySelector('dialog.game-app-dialog[open]');if(!d||d===activeDialog)return;activeDialog=d;if(!state().installDialog)stamp(location.href,'push',state().parent,{installDialog:true});d.addEventListener('close',()=>{if(activeDialog===d)activeDialog=null;if(state().installDialog)history.back()},{once:true})});watch.observe(document.body,{childList:true});
 addEventListener('popstate',()=>{if(activeDialog?.open&&!state().installDialog)activeDialog.close();else if(!activeDialog&&state().installDialog)stamp(location.href,'replace',state().parent,{installDialog:false})});
}
export function lessonPage(){return Math.max(0,Number(asUrl(location.href).searchParams.get(LESSON_PAGE))||0)}
export function setLessonPage(n){const u=asUrl(location.href);if(n)u.searchParams.set(LESSON_PAGE,String(n));else u.searchParams.delete(LESSON_PAGE);stamp(u,'replace')}
export function isPlayRoute(){return asUrl(location.href).searchParams.get(PLAY)==='1'}
export function markPlaying({push=false,stage=null}={}){
 const u=asUrl(location.href);u.searchParams.set(PLAY,'1');if(stage&&!u.searchParams.has('stage'))u.searchParams.set('stage',String(stage));u.searchParams.delete(LESSON_PAGE);
 if(u.href!==location.href){if(push)indexOrigin(u,1);stamp(u,push?'push':'replace',push?path(asUrl(location.href)):state().parent)}
}
export function markResume(){const u=asUrl(location.href);u.searchParams.set('story','0');stamp(u,'replace')}
export function routeCheckpoint(){return state().checkpoint||null}
export function saveRouteCheckpoint(checkpoint){stamp(location.href,'replace',state().parent,{checkpoint})}
export function gameHref(value,{replace=false}={}){
 const u=asUrl(value),from=asUrl(location.href);if(u.origin!==location.origin||!u.pathname.startsWith(ROOT))throw Error('Invalid adventure');
 if(globalThis.__phonicsAccount?.preview===true)u.searchParams.set('test',test);
 let parent=isHub(from)?from:safeHub(from.searchParams.get(RETURN));
 if(parent){parent=new URL(parent);parent.searchParams.delete('locked');u.searchParams.set(RETURN,path(parent));if(isHub(from)){const id=establishOrigin(parent);if(id){u.searchParams.set(ORIGIN,id);u.searchParams.set(DEPTH,'1')}}else{const id=from.searchParams.get(ORIGIN),depth=Number(from.searchParams.get(DEPTH));if(id&&depth>0){u.searchParams.set(ORIGIN,id);u.searchParams.set(DEPTH,String(depth+(replace?0:1)))}}}
 return u;
}
export function goAdventure(value,{replace=false}={}){const u=gameHref(value,{replace});if(replace)location.replace(u.href);else location.assign(u.href)}
export function stageRoute(value,{inPlace=false}={}){
 const u=gameHref(value);u.searchParams.set(PLAY,'1');u.searchParams.delete(LESSON_PAGE);
 if(inPlace){u.searchParams.delete('fresh');const previous=asUrl(location.href);const sameGame=previous.pathname===u.pathname&&previous.searchParams.get('stage')===u.searchParams.get('stage');if(sameGame){indexOrigin(u,-1);stamp(u,'replace',state().parent,{checkpoint:null})}else stamp(u,'push',path(previous),{checkpoint:null})}
 else location.assign(u.href)
}
export function returnHome(){
 const u=asUrl(location.href);let target=safeHub(u.searchParams.get(RETURN));
 if(!target){target=new URL(ROOT,location.origin);target.searchParams.set('temple','1');const file=u.pathname.split('/').pop();const region=['sound-awakening.html','forgotten-river.html'].includes(file)?'alphabet':['short-a.html','frozen-awakening.html'].includes(file)?'short':['crystal-lake.html','twin-vowel-islands.html','fairy-light-tombs.html','lost-isles.html'].includes(file)?'long':['windcliff-peaks.html','whispering-woods.html','alien-sporelands.html'].includes(file)?'clusters':['roaring-canyons.html','shifting-dunes.html'].includes(file)?'more':null;if(region)target.searchParams.set('region',region)}
 if(globalThis.__phonicsAccount?.preview===true)target.searchParams.set('test',test);else target.searchParams.delete('test');
 const distance=knownOrigin(u,target);if(distance){history.go(-distance);return}location.assign(target.href);
}
export function bindAdventureHome(){
 document.addEventListener('click',e=>{const b=e.target.closest?.('#home,#wind-home,#echo-home,a[href="./"],a[href="./?temple=1&region=long"]');if(!b||b.closest('#phonics-prelesson'))return;e.preventDefault();e.stopImmediatePropagation();returnHome() },true)
}
