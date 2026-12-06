import {installFloorLighting} from '../mission/assets/floor-caustics.js?v=light1';
// Art inspection only: no mission controller, storage, microphone or telemetry.
import {mission} from '../mission/missions/01.js?v=20261206-ocean1';
import {characters} from '../mission/assets/characters.js?v=20261206-ocean1';
import {scenery,homeBedCover} from '../mission/assets/flat-scenery.js?v=palace1';
import {objectArt} from '../mission/assets/objects.js?v=20261206-ocean1';
import {installCastSprites} from '../mission/assets/cast-renderer.js?v=cast16';
import {installIllustratedBedroom} from '../mission/assets/illustrated-bedroom.js?v=cast11';
const $=id=>document.getElementById(id), stage=$('stage');
const states={
 home:[{label:'Asleep',flags:{sleeping:true}},{label:'Awake',flags:{sleeping:false}},{label:'Door open',flags:{sleeping:false,doorOpen:true}}],
 kelp:[{label:'Boxes closed',flags:{}},{label:'Red open',flags:{openRed:true}},{label:'Blue open',flags:{openBlue:true}},{label:'Yellow open',flags:{openYellow:true}},{label:'All open',flags:{openRed:true,openBlue:true,openYellow:true}}],
 ship:[{label:'One sock',flags:{}},{label:'Both socks',flags:{friend:true}}],
 cave:[{label:'Octopus asleep',flags:{}},{label:'Octopus awake',flags:{},awakePreview:true},{label:'Octopus moved',flags:{octopusAwake:true}},{label:'Door unlocked',flags:{octopusAwake:true,doorOpen:true}}],
 palace:[{label:'Before crown',flags:{}},{label:'Crown returned',flags:{},complete:true},{label:'Celebration',flags:{},complete:true,celebration:true}]
};
let index=0,variant=0,castle=null,bedroom=null;
const tabs=$('sceneTabs'),stateBar=$('sceneStates');
function button(label,active,onClick){const b=document.createElement('button');b.type='button';b.textContent=label;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));b.onclick=onClick;return b;}
function placed(o,isActor,flags){
 const el=document.createElement('div');el.className=isActor?'npc':'object';el.dataset.id=o.id;
 el.style.left=o.x+'%';el.style.top=o.y+'%';
 if(!isActor){el.style.width=o.size+'%';if(o.height)el.style.height=o.height+'%';}
 const color=o.id.slice(4);
 el.innerHTML=isActor?characters[o.id]:objectArt(o.id,!!flags['open'+color[0]?.toUpperCase()+color.slice(1)]);
 return el;
}
function updateLayers(){
 for(const box of $('layers').querySelectorAll('[data-layer]'))stage.classList.toggle('hide-'+box.dataset.layer,!box.checked);
 stage.classList.toggle('inspect-guides',$('guides').checked);stage.dataset.fullColor=String($('fullColor').checked);
 const clean=[...$('layers').querySelectorAll('[data-layer]')].every(b=>!b.checked||b.dataset.layer==='ambient');
 $('cleanView').textContent=clean?'Show full scene':'Background only';
}
function render(){
 const current=mission.stages[index],preset=states[current.id]?.[variant]??{label:'Default',flags:{...current.initial}},flags={...current.initial,...preset.flags};
 castle?.wake(false);castle?.speak('');
 stage.dataset.scene=current.id;stage.dataset.pirateFriend=String(!!flags.friend);
 // Keep the real renderer's cave state; the optional awake preview is a
 // local inspection override, not a modification to the mission.
 stage.dataset.inspectOctopusAwake=String(!!preset.awakePreview);
 $('scene').innerHTML=scenery[current.id];
 $('location').textContent=current.name;
 const check=c=>c.startsWith('!')?!check(c.slice(1)):Boolean(flags[c]);
 const visible=o=>(!o.when||check(o.when))&&(!o.unless||!check(o.unless));
 const objects=current.objects.filter(visible),actors=current.actors.filter(visible);
 $('props').replaceChildren(...objects.map(o=>placed(o,false,flags)));
 $('cast').replaceChildren(...actors.map(o=>placed(o,true,flags)));
 $('pig').className='pig';$('pig').classList.toggle('sleep',!!flags.sleeping);$('pig').style.left='25%';$('pig').style.top='58%';$('face').style.transform='scaleX(-1)';
 $('fx').replaceChildren();
 if(current.id==='home'&&flags.sleeping){const cover=document.createElement('div');cover.className='bed-cover';cover.innerHTML=homeBedCover;$('fx').append(cover);}
 if(preset.complete&&mission.finale){
  const f=mission.finale,el=document.createElement('div');el.className='received-gift';el.innerHTML=objectArt(f.reward);el.style.left=f.rewardX+'%';el.style.top=f.rewardY+'%';$('cast').append(el);
  if(preset.celebration){
   $('cast').querySelector('[data-id="'+f.recipient+'"]')?.classList.add('royal-cheer');
   for(const [i,id] of f.guests.entries()){const guest=document.createElement('div');guest.className='finale-guest guest-'+i;guest.dataset.castId=id;guest.innerHTML=characters[id];guest.style.left=(18+i*20)+'%';guest.style.top='79%';guest.style.setProperty('--delay',i*.18+'s');$('cast').append(guest);}
   $('pig').classList.add('dance');$('pig').style.left='42%';$('pig').style.top='48%';
  }
 }
 // The sleeping octopus is normally removed by the story when she wakes.
 // For inspection keep her in place and play her talking/awake pose.
 if(preset.awakePreview)castle?.speak('octopus');
 tabs.replaceChildren(...mission.stages.map((s,i)=>button((i+1)+'. '+s.name,i===index,()=>{index=i;variant=0;render();})));
 stateBar.replaceChildren(...(states[current.id]??[{label:'Default'}]).map((s,i)=>button(s.label,i===variant,()=>{variant=i;render();})));
 $('sceneInfo').textContent=current.name+' · '+preset.label+' · '+actors.length+' scene character'+(actors.length===1?'':'s')+' · '+objects.length+' props · '+(current.id==='home'?'Illustrated bedroom renderer':current.id==='kelp'?'Kelp cove · layered environment':current.id==='ship'?'Sunken ship · layered environment':current.id==='cave'?'Magic cave · layered environment':current.id==='palace'?'Royal palace · layered throne hall':'Flat scenery + shared character sprites');
 updateLayers();
}
$('art').innerHTML=characters.pigfish;
$('layers').addEventListener('change',updateLayers);
$('cleanView').onclick=()=>{const boxes=[...$('layers').querySelectorAll('[data-layer]')],clean=boxes.every(b=>!b.checked||b.dataset.layer==='ambient');for(const b of boxes)b.checked=b.dataset.layer==='ambient'||clean&&b.dataset.layer!=='label';$('guides').checked=false;updateLayers();};
$('fullScene').onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return;}if(stage.requestFullscreen){await stage.requestFullscreen();return;}}catch{}if(parent!==window){parent.postMessage({type:'pigfish-scene-expand'},location.origin);return;}stage.classList.toggle('inspect-expanded');};
render();
installFloorLighting(stage);
castle=installCastSprites(stage);
installIllustratedBedroom().then(value=>{bedroom=value;}).catch(error=>{$('retroNotice').hidden=false;$('retroNotice').textContent='Illustrated bedroom unavailable; showing the original scenery.';console.warn(error);});
function reportSize(){if(parent!==window)parent.postMessage({type:'pigfish-scene-height',height:Math.ceil($('inspectMain').getBoundingClientRect().height)+4},location.origin);}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(reportSize).observe($('inspectMain'));window.addEventListener('resize',reportSize);reportSize();
