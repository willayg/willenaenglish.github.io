// Floor-only caustics, based on the illustrated bedroom's warped light-cell mesh.
// No duplicated room textures, no per-pixel processing, and no light on the cast.
const round=n=>Math.round(n*10)/10;
const fmt=([x,y])=>round(x)+' '+round(y);
const profiles={
 kelp:{top:341,spacing:27,alpha:.24,soft:.09,beams:.18},
 ship:{top:334,spacing:29,alpha:.25,soft:.09,beams:.17},
 cave:{top:326,spacing:30,alpha:.23,soft:.08,beams:.13},
 palace:{top:330,spacing:27,alpha:.24,soft:.08,beams:.14}
};
export function causticPaths(scene,ms=0){
 const p=profiles[scene];if(!p)return {mesh:'',beams:''};
 const t=ms/1000;
 // Same connected, perspective-widening grid as the bedroom. Each cell
 // shares its vertices with the adjacent cell; changing phase bends the mesh.
 const point=(i,j)=>{const scale=1+j*.23;return [400+(i-7)*52*scale+Math.sin(t*.65+j*1.8+i*.72)*10,p.top+j*p.spacing+Math.sin(t*.8+i*.9+j*1.45)*6];};
 let mesh='';
 for(let j=0;j<6;j++)for(let i=-1;i<16;i++){
  const a=point(i,j),b=point(i+1,j),c=point(i,j+1);
  mesh+='M'+fmt(a)+'Q'+fmt([(a[0]+b[0])/2,(a[1]+b[1])/2+4*Math.sin(t+i)])+' '+fmt(b);
  mesh+='M'+fmt(a)+'Q'+fmt([(a[0]+c[0])/2+6*Math.cos(t+j+i),(a[1]+c[1])/2])+' '+fmt(c);
 }
 let beams='';
 for(let i=0;i<3;i++){
  const d=Math.sin(t*.37+i*.9)*33,x=310+i*146+d,w=34+i*15;
  beams+='M'+fmt([140+i*32,163])+'L'+fmt([x+w,490])+'L'+fmt([x-w,490])+'Z';
 }
 return {mesh,beams};
}
export function floorCaustics(scene,floorPath){
 const p=profiles[scene];if(!p)return '';
 const id='floor-light-'+scene,{mesh,beams}=causticPaths(scene);
 return '<defs><clipPath id="'+id+'"><path d="'+floorPath+'"/></clipPath><linearGradient id="'+id+'-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eeffe8" stop-opacity="0"/><stop offset="1" stop-color="#eeffe8" stop-opacity=".9"/></linearGradient></defs>'+
 '<g class="world-floor-caustics" data-floor="'+scene+'" clip-path="url(#'+id+')" aria-hidden="true" pointer-events="none">'+
 '<path class="world-light-beams" d="'+beams+'" fill="url(#'+id+'-fade)" opacity="'+p.beams+'"/>'+
 '<path class="world-light-soft" d="'+mesh+'" fill="none" stroke="#deffe1" stroke-width="5.5" opacity="'+p.soft+'" stroke-linecap="round" stroke-linejoin="round"/>'+
 '<path class="world-light-mesh" d="'+mesh+'" fill="none" stroke="#e8ffe7" stroke-width="1.6" opacity="'+p.alpha+'" stroke-linecap="round" stroke-linejoin="round"/></g>';
}
export function installFloorLighting(stage){
 if(!stage)return null;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 let stopped=false,handle=0,last=-Infinity,group=null,nodes=null;
 function tick(now){
  if(stopped)return;
  if(now-last>=1000/24&&!document.hidden&&!stage.classList.contains('hide-ambient')){
   const next=stage.querySelector('#scene .world-floor-caustics');
   if(next!==group){group=next;nodes=group?[group.querySelector('.world-light-beams'),group.querySelector('.world-light-soft'),group.querySelector('.world-light-mesh')]:null;}
   if(group&&nodes&&(!reduced||group.dataset.drawn!=='true')){
    const {mesh,beams}=causticPaths(group.dataset.floor,reduced?0:now);
    nodes[0]?.setAttribute('d',beams);nodes[1]?.setAttribute('d',mesh);nodes[2]?.setAttribute('d',mesh);group.dataset.drawn='true';
   }
   last=now;
  }
  handle=requestAnimationFrame(tick);
 }
 handle=requestAnimationFrame(tick);
 const stop=()=>{stopped=true;cancelAnimationFrame(handle);};
 window.addEventListener('pagehide',e=>{if(!e.persisted)stop();},{once:true});
 return {stop};
}
