import {guardSVG} from '../mission/assets/royal-guard.js?v=1';
import {characters} from '../mission/assets/characters.js?v=20261206-ocean1';
import {scenery} from '../mission/assets/flat-scenery.js?v=20261206-ocean1';
const $=id=>document.getElementById(id);
const names={pirate:'Shark pirate',king:'Sea turtle king',octopus:'Octopus',messenger:'Messenger crab',guard:'Royal guard'};
const storageKey='pigfish-character-workshop-v1';
const originals=Object.fromEntries(Object.keys(names).map(id=>[id,id==='guard'?guardSVG():characters[id]]));
let drafts={},active='pirate',partId='',selectedColor='',history={},baseline=null;
try{drafts=JSON.parse(localStorage.getItem(storageKey)||'{}')||{};}catch{}
const values={dx:0,dy:0,sx:100,sy:100,rotation:0};
const controls=Object.keys(values);
const tags=new Set(['svg','g','path','circle','ellipse','rect','line','polyline','polygon','defs','linearGradient','radialGradient','stop','clipPath','title','desc']);
const attrs=new Set(['xmlns','viewBox','width','height','id','class','role','aria-hidden','aria-labelledby','fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','stroke-opacity','fill-opacity','opacity','fill-rule','clip-rule','clip-path','transform','d','cx','cy','r','rx','ry','x','y','x1','x2','y1','y2','points','offset','stop-color','stop-opacity','gradientUnits','gradientTransform','display','visibility']);
const safePaint=v=>/^(?:#[0-9a-f]{3,8}|none|currentColor|transparent|[a-z]{1,24}|url\(#[a-z0-9_-]+\))$/i.test(v);
function parse(src){
 if(typeof src!=='string'||src.length>300000||/<!DOCTYPE|<!ENTITY/i.test(src))throw Error('Use a standalone SVG under 300 KB.');
 const doc=new DOMParser().parseFromString(src,'image/svg+xml'),root=doc.documentElement;
 if(root.localName!=='svg'||doc.querySelector('parsererror'))throw Error('The SVG source is not valid XML.');
 if(!root.hasAttribute('viewBox'))throw Error('The SVG needs a viewBox.');
 for(const node of [root,...root.querySelectorAll('*')]){
  if(!tags.has(node.localName)||node.namespaceURI!=='http://www.w3.org/2000/svg')throw Error('Unsupported SVG element: '+node.localName);
  for(const a of [...node.attributes]){
   if(!attrs.has(a.name)||a.name.startsWith('on'))throw Error('Unsupported SVG attribute: '+a.name);
   if(['fill','stroke','stop-color'].includes(a.name)&&!safePaint(a.value))throw Error('Unsupported paint: '+a.value);
   if(a.name==='clip-path'&&!/^url\(#[a-z0-9_-]+\)$/i.test(a.value))throw Error('Only internal clip paths are supported.');
  }
 }
 return root;
}
function serialize(root){return new XMLSerializer().serializeToString(root);}
function status(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
function current(){return typeof drafts[active]==='string'?drafts[active]:originals[active];}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(drafts));}catch{status('Browser storage is full or unavailable. Export your SVG to keep it.',true);}}
function remember(){(history[active]||=[]).push(current());if(history[active].length>40)history[active].shift();$('undo').disabled=false;}
function commit(src,message){
 const root=parse(src);remember();drafts[active]=serialize(root);persist();resetControls();render();status(message);
}
function resetControls(){for(const k of controls){$(k).value=values[k];$(k+'Value').textContent=values[k]+(k==='sx'||k==='sy'?'%':k==='rotation'?'°':'');}baseline=null;}
function groups(root){return [...root.querySelectorAll('g[id]')];}
function findPart(root,id){return groups(root).find(n=>n.id===id);}
function updatePalette(root){
 const colors=[...new Set([root,...root.querySelectorAll('*')].flatMap(n=>['fill','stroke','stop-color'].map(a=>n.getAttribute(a))).filter(v=>v&&/^#[0-9a-f]{6}$/i.test(v)).map(v=>v.toLowerCase()))];
 if(!colors.includes(selectedColor))selectedColor=colors[0]||'';
 $('palette').replaceChildren(...colors.map(c=>{const b=document.createElement('button');b.className='swatch'+(c===selectedColor?' active':'');b.style.background=c;b.title=c;b.setAttribute('aria-label',c);b.onclick=()=>{selectedColor=c;$('newColor').value=c;updatePalette(root);};return b;}));
 if(selectedColor)$('newColor').value=selectedColor;
 $('applyColor').disabled=!selectedColor;
}
function highlight(root){root.querySelectorAll('.selected-part').forEach(e=>e.classList.remove('selected-part'));findPart(root,partId)?.classList.add('selected-part');const n=findPart(root,partId);$('togglePart').textContent=n?.getAttribute('display')==='none'?'Show part':'Hide part';for(const id of ['applyShape','cancelShape','togglePart'])$(id).disabled=!n;}
function render(){
 let root;try{root=parse(current());}catch(e){delete drafts[active];root=parse(originals[active]);status('Invalid local draft was ignored: '+e.message,true);}
 $('characterName').textContent=names[active];document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.id===active));
 $('drawing').replaceChildren(document.importNode(root,true));const live=$('drawing').firstElementChild;
 const items=groups(live);if(!items.some(e=>e.id===partId))partId=items[0]?.id||'';
 $('part').replaceChildren(...items.map(n=>{const option=document.createElement('option');option.value=n.id;option.textContent=n.id.replaceAll('-',' ');return option;}));$('part').value=partId;
 highlight(live);updatePalette(root);$('source').value=serialize(root);$('undo').disabled=!(history[active]?.length);
}
function previewShape(){
 const live=$('drawing').firstElementChild,node=findPart(live,partId);if(!node)return;
 if(!baseline){const original=findPart(parse(current()),partId);let box;try{box=node.getBBox();}catch{box={x:0,y:0,width:0,height:0};}baseline={old:original?.getAttribute('transform')||'',cx:box.x+box.width/2,cy:box.y+box.height/2};}
 const b=baseline,v=Object.fromEntries(controls.map(k=>[k,Number($(k).value)]));
 for(const k of controls)$(k+'Value').textContent=v[k]+(k==='sx'||k==='sy'?'%':k==='rotation'?'°':'');
 node.setAttribute('transform',b.old+' translate('+v.dx+' '+v.dy+') translate('+b.cx+' '+b.cy+') rotate('+v.rotation+') scale('+(v.sx/100)+' '+(v.sy/100)+') translate('+(-b.cx)+' '+(-b.cy)+')');
}
for(const id of controls)$(id).oninput=previewShape;
$('part').onchange=()=>{partId=$('part').value;resetControls();render();};
$('drawing').onclick=e=>{const g=e.target.closest?.('g[id]');if(g&&g.id!==partId){partId=g.id;resetControls();render();}};
$('applyShape').onclick=()=>{try{previewShape();const live=findPart($('drawing').firstElementChild,partId),root=parse(current()),target=findPart(root,partId);if(!live||!target)return;target.setAttribute('transform',live.getAttribute('transform')||'');commit(serialize(root),'Shape saved.');}catch(e){status(e.message,true);}};
$('cancelShape').onclick=()=>{resetControls();render();status('Unapplied movement cancelled.');};
$('togglePart').onclick=()=>{try{const root=parse(current()),node=findPart(root,partId);if(!node)return;if(node.getAttribute('display')==='none')node.removeAttribute('display');else node.setAttribute('display','none');commit(serialize(root),'Visibility saved.');}catch(e){status(e.message,true);}};
$('applyColor').onclick=()=>{try{const root=parse(current()),color=$('newColor').value;if(!selectedColor)return;for(const node of [root,...root.querySelectorAll('*')])for(const a of ['fill','stroke','stop-color'])if(node.getAttribute(a)?.toLowerCase()===selectedColor)node.setAttribute(a,color);selectedColor=color;commit(serialize(root),'Palette updated.');}catch(e){status(e.message,true);}};
$('undo').onclick=()=>{const prev=history[active]?.pop();if(prev){drafts[active]=prev;persist();resetControls();render();status('Last edit undone.');}};
$('reset').onclick=()=>{if(confirm('Reset this character to the original draft?')){remember();delete drafts[active];persist();resetControls();render();status('Original character restored.');}};
$('applySource').onclick=()=>{try{commit($('source').value,'SVG source applied.');}catch(e){status(e.message,true);}};
$('importBtn').onclick=()=>$('file').click();
$('file').onchange=async()=>{try{const f=$('file').files[0];if(f){if(f.size>300000)throw Error('SVG is too large.');commit(await f.text(),'SVG imported into this local draft.');}}catch(e){status(e.message,true);}finally{$('file').value='';}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current());status('SVG copied.');}catch{$('source').closest('details').open=true;$('source').focus();$('source').select();status('Copy the selected source manually.');}};
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([current()],{type:'image/svg+xml'})),a=document.createElement('a');a.href=url;a.download=active+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('SVG exported.');};
$('backdrop').onchange=()=>{const v=$('backdrop').value;$('preview').dataset.bg=v;$('bg').hidden=!scenery[v];if(scenery[v])$('bg').src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(scenery[v]);else $('bg').removeAttribute('src');};
$('tabs').replaceChildren(...Object.entries(names).map(([id,name])=>{const b=document.createElement('button');b.textContent=name;b.dataset.id=id;b.onclick=()=>{active=id;partId='';selectedColor='';resetControls();render();status('');};return b;}));
render();
