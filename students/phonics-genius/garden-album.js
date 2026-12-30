// Illustrated reward album. The cards are invitations to actual playable
// awakened landscapes, not scores, not speculative gardens.
export const GARDEN_REWARDS=Object.freeze([
 {id:'forest',title:'Awakened forest',ko:'깨어난 숲',href:'sound-awakening.html?explore=1',accent:'#ffc4a0',palette:['#34244e','#7b5375','#436e76','#285453']},
 {id:'river',title:'Restored river',ko:'되살아난 강',href:'forgotten-river.html?explore=1',accent:'#a6f0cc',palette:['#796070','#e5a77e','#b87657','#6a6654']},
 {id:'frozen',title:'Spring forest',ko:'봄이 온 숲',href:'frozen-awakening.html?explore=1',accent:'#ffbcd7',palette:['#52628e','#b4ceda','#729ba4','#4d8275']},
 {id:'crystal',title:'Crystal garden',ko:'수정 정원',href:'crystal-lake.html?vowel=u&stage=5&garden=1',accent:'#d7c3ff',palette:['#191c3b','#493764','#394071','#294958'],requires:['long-a','long-i','long-o','long-u']},
 {id:'bridge',title:'Secret oasis',ko:'비밀 오아시스',href:'twin-vowel-islands.html?explore=1',accent:'#ffdb9d',palette:['#514f78','#cd9ba0','#5d7e73','#365a65']},
 {id:'roaring',title:'Echo Garden',ko:'메아리 정원',href:'roaring-canyons.html?explore=1&v=explore2',accent:'#ffd6a6',palette:['#593c50','#cc8d6f','#ad9875','#725459']},
 {id:'dunes',title:'Dune Sanctuary',ko:'모래 정원',href:'shifting-dunes.html?explore=1&v=explore2',accent:'#bff3d5',palette:['#62506a','#dab27a','#9bb8a6','#ac815f']},
 {id:'lost-isles',title:'The Lost Island',ko:'잃어버린 섬',href:'lost-isles.html?explore=1&v=explore2',accent:'#ffe4bc',palette:['#3a596a','#c4999b','#578f83','#2c707c']},
 {id:'tombs',title:'Fairy lights',ko:'요정의 빛',href:'fairy-light-tombs.html?explore=1',accent:'#ffe7a0',palette:['#242043','#6b567c','#69576c','#433c59']},
 {id:'alien',title:'Living Sporelands',ko:'깨어난 외계 숲',href:'alien-sporelands.html?explore=1',accent:'#d4ffaa',palette:['#36284e','#bf746b','#955b69','#574352']}
]);
export const gardenUnlocked=(d,done,preview=false)=>preview||(d.requires||[d.id]).every(id=>done.has(id));
// These are actual deterministic frames from the live game renderers at
// full awakening: native scenery, life, terrain and authentic Bunny Fox.
// No UI chrome or game execution occurs while the static WebP cards load.
const gardenScene=d=>'<img src="./garden-portraits/'+d.id+'.webp?v='+(d.id==='lost-isles'?'voyage1':['roaring','dunes'].includes(d.id)?'lift1':'realms2')+'" alt="" width="640" height="360" decoding="async" draggable="false"/>';
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
const lock='<svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14v-4a7 7 0 0 1 14 0v4"/><rect x="5" y="13" width="20" height="15" rx="5"/><path d="M15 19v3"/></svg>';
const openGlyph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V9a8 8 0 0 1 16 0v10M4 19H20M12 7v8m-3-3 3 3 3-3"/></svg>';
export function mountGardenAlbum(host,{done,preview=false,onVisit,initialPage=0,onPage=()=>{}}){
 if(!document.querySelector('link[data-garden-album-style]')){const link=document.createElement('link');link.rel='stylesheet';link.href='./garden-album.css?v=realms1';link.dataset.gardenAlbumStyle='1';document.head.append(link)}
 const count=Math.ceil(GARDEN_REWARDS.length/4);let page=Math.max(0,Math.min(count-1,initialPage));
 function render(){
  const items=GARDEN_REWARDS.slice(page*4,page*4+4);
  host.innerHTML='<div class="garden-album-info"><span class="album-petal">'+openGlyph+'</span><span>모험을 끝내면 정원이 열려요</span><span class="album-count">'+GARDEN_REWARDS.filter(d=>gardenUnlocked(d,done,preview)).length+' / '+GARDEN_REWARDS.length+'</span></div><div class="garden-album-grid">'+items.map(d=>{
   const open=gardenUnlocked(d,done,preview);
   return '<button type="button" data-garden="'+d.id+'" class="garden-album-card'+(open?' opened':' sealed')+'" style="--garden-accent:'+d.accent+'" '+(open?'':'disabled')+' aria-label="'+d.title+(open?' · Explore':' · Not yet unlocked')+'"><span class="garden-album-picture">'+gardenScene(d)+(open?'':'<span class="album-lock">'+lock+'</span>')+'</span><span class="garden-album-name"><strong>'+d.ko+'</strong><small>'+d.title+'</small><i>'+(open?arrow:lock)+'</i></span></button>'
  }).join('')+'</div><nav class="garden-album-pages" aria-label="Garden album pages"><button class="album-prev" aria-label="Previous page" '+(page===0?'disabled':'')+'>'+arrow+'</button><span class="album-page-dots">'+Array.from({length:count},(_,i)=>'<b class="'+(i===page?'active':'')+'"></b>').join('')+'</span><button class="album-next" aria-label="Next page" '+(page===count-1?'disabled':'')+'>'+arrow+'</button></nav>';
  host.querySelector('.album-prev').onclick=()=>{if(page>0){page--;render();onPage(page)}};
  host.querySelector('.album-next').onclick=()=>{if(page<count-1){page++;render();onPage(page)}};
  host.querySelectorAll('[data-garden]').forEach(b=>{if(b.disabled)return;b.onclick=()=>{const d=GARDEN_REWARDS.find(g=>g.id===b.dataset.garden);if(d&&gardenUnlocked(d,done,preview))onVisit(d)}});
 }
 render();
}
