import {decode,endpoint} from './runtime.js';
const $=id=>document.getElementById(id),cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const title=s=>s.split(/[-_]/).map(x=>x[0]?.toUpperCase()+x.slice(1)).join(' ');
const characters=new Set(['yerin','jihoon','subin','jimin','bunny-fox','pig-fish','teacher','soldier','alien-a']);
const legacy={
 yerin:[['y5','reviewYerin',['idle','walk','talk','explain']],['subway','girlBag',['idle','run','jump','slide','rail','hit']],['subway','gestureBag',['run','eat','tap']],['subway','flipBag',['flip','roll']],['subway','railHandstand',['handstand']]],
 jihoon:[['j5','reviewJihoon',['idle','walk']],['subway','boyBag',['idle','run','jump','rail','slide','kick','round','sweep','airkick','vault','hang','hit','crouch','stretch','sleep','rideBoard','heroLand','celebrate','blink']]],
 jimin:[['j5','reviewJimin',['idle','walk']]],subin:[['y5','reviewSubin',['idle','walk','talk','worry','listen']]]
};
let character='yerin',admin=false,rows=[],next=null,frames=[],sheet='',frameWidth=96,frameHeight=96,columns=4,playing=true,mirror=false,step=0,last=0,busy=false,legacyReady=null,serial=0,selected=null,selectionEpoch=0,activeLegacy='',loadingClip=false;
const say=(s,error=false)=>{$('status').textContent=s;$('status').classList.toggle('error',error)};
const button=(label,fn,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;return b};
const num=id=>Number($(id).value);
function order(){const v=$('sequence').value.trim();if(!v||!/^\d+(?:\s*,\s*\d+)*$/.test(v))return [];return v.split(',').map(Number)}
// Fit the complete animation into the existing preview window.
let previewFit=null;
function fitPreview(){
 const canvas=$('preview'),w=canvas.width,h=canvas.height;
 const boxes=frames.map(bounds).filter(Boolean);
 const box=boxes.length?{l:Math.min(...boxes.map(b=>b.l)),t:Math.min(...boxes.map(b=>b.t)),r:Math.max(...boxes.map(b=>b.r)),b:Math.max(...boxes.map(b=>b.b))}:{l:0,t:0,r:frameWidth-1,b:frameHeight-1};
 if($('pivot').checked){box.l=Math.min(box.l,num('anchor_x'));box.t=Math.min(box.t,num('anchor_y'));box.r=Math.max(box.r,num('anchor_x'));box.b=Math.max(box.b,num('anchor_y'))}
 const bw=box.r-box.l+1,bh=box.b-box.t+1;
 const s=Math.min(w*.78/bw,h*.78/bh,1.5);
 previewFit={box,bw,bh,s,left:(w-bw*s)/2,top:(h-bh*s)/2};
}
function drawFrame(f){
 const canvas=$('preview'),g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 g.clearRect(0,0,w,h);if(!f)return;
 if(!previewFit)fitPreview();
 const {box,bw,s,left,top}=previewFit;
 g.imageSmoothingEnabled=!$('pixel').checked;g.save();
 g.translate(mirror?left+bw*s:left,top);g.scale(mirror?-s:s,s);
 g.drawImage(f,-box.l,-box.t);g.restore();
 if($('pivot').checked){const px=(num('anchor_x')-box.l)*s,py=(num('anchor_y')-box.t)*s,x=left+(mirror?bw*s-px:px),y=top+py;g.strokeStyle='#59d5dd';g.beginPath();g.moveTo(x-6,y);g.lineTo(x+6,y);g.moveTo(x,y-6);g.lineTo(x,y+6);g.stroke()}
}
function display(){const seq=order();if(!seq.length||seq.some(i=>!frames[i]))return;step=Math.min(step,seq.length-1);$('mascotPreview').hidden=true;$('emptyPreview').hidden=true;drawFrame(frames[seq[step]]);for(const b of $('strip').children)b.classList.toggle('active',Number(b.dataset.frame)===seq[step]);$('scrub').max=seq.length-1;$('scrub').value=step;$('info').textContent=frameWidth+' × '+frameHeight+' · '+seq.length+' frames · '+(step+1)+'/'+seq.length}
function tick(now){if(playing&&frames.length){const seq=order(),ms=1000/Math.max(1,Math.min(60,num('fps')||12));if(seq.length&&now-last>=ms){const n=Math.floor((now-last)/ms);last=now-(now-last)%ms;step=$('loop').checked?(step+n)%seq.length:Math.min(seq.length-1,step+n);if(!$('loop').checked&&step===seq.length-1){playing=false;$('play').textContent='Play'}display()}}requestAnimationFrame(tick)}
function filmstrip(){const strip=$('strip');strip.replaceChildren();frames.forEach((f,i)=>{const b=button('',()=>{const j=order().indexOf(i);if(j>=0){step=j;playing=false;$('play').textContent='Play';display()}else drawFrame(f)});b.dataset.frame=i;const thumb=cv(f.width,f.height);thumb.getContext('2d').drawImage(f,0,0);b.append(thumb,document.createTextNode(String(i)));strip.append(b)});display()}
function pack(fs){const w=fs[0].width,h=fs[0].height,c=Math.min(8,fs.length);const a=cv(w*c,h*Math.ceil(fs.length/c)),g=a.getContext('2d');fs.forEach((f,i)=>g.drawImage(f,i%c*w,Math.floor(i/c)*h));return {sheet:a.toDataURL('image/png'),columns:c,frame_width:w,frame_height:h,frame_count:fs.length}}
function resetPreview(){fitPreview();step=0;last=performance.now();playing=true;$('play').textContent='Pause';filmstrip()}
async function setClip(row,epoch=selectionEpoch){const clip=await decode(row);if(epoch!==selectionEpoch)return false;frames=clip.frames;sheet=row.sheet;frameWidth=row.frame_width;frameHeight=row.frame_height;columns=row.columns;selected=row.id||null;
 for(const id of ['character_id','variant','animation','fps','anchor_x','anchor_y','notes'])$(id).value=row[id]??'';
 $('sequence').value=row.sequence.join(', ');$('loop').checked=row.loop;$('game_links').value=(row.game_links||[]).join('\n');
 $('outW').value=frameWidth;$('outH').value=frameHeight;character=row.character_id;characters.add(character);renderCharacters();renderList();renderLegacy();suggestLinks();resetPreview();return true;
}
async function request(url,opts){const res=await fetch(url,{credentials:'same-origin',...opts});const data=await res.json();if(!res.ok)throw Error(data.error||'Request failed');return data}
function renderCharacters(){const el=$('characters');el.replaceChildren();for(const c of characters)el.append(button(title(c),()=>choose(c),'character'+(c===character?' active':'')));$('characterTitle').textContent=title(character)}
function placeholder(message='No animation yet'){
 drawFrame(null);$('mascotPreview').hidden=character!=='bunny-fox';$('emptyPreview').hidden=character==='bunny-fox';$('emptyPreview').textContent=message;
 $('info').textContent=message;$('strip').replaceChildren();$('scrub').max=0;$('scrub').value=0;
}
function clearClip(){frames=[];sheet='';selected=null;activeLegacy='';step=0;$('sequence').value='';$('animation').value='';$('notes').value='';$('game_links').value='';placeholder('Choose an animation')}
function choose(c){if(busy)return;selectionEpoch++;loadingClip=false;clearClip();character=c;$('character_id').value=c;$('variant').value=c==='bunny-fox'?'side-view':'school-uniform';$('filterVariant').value='';$('search').value='';$('filterStatus').value='';renderCharacters();renderList();renderLegacy();suggestLinks();autoSelect()}
const animationOrder=['idle','walk','run','jump','fall','land','talk','explain','kick','airkick','flip','roll','handstand'];
function rank(a){const i=animationOrder.indexOf(a);return i<0?100:i}
function currentRows(){return rows.filter(r=>r.character_id===character)}
function filteredRows(){
 const v=$('filterVariant').value,q=$('search').value.toLowerCase(),filter=$('filterStatus').value;
 let list=currentRows().filter(r=>(!v||r.variant===v)&&(!filter||filter==='all'||r.status===filter)&&(!q||[r.animation,r.variant,r.notes].join(' ').toLowerCase().includes(q)));
 if(filter!=='all'){const map=new Map();for(const r of list){const k=r.animation+'|'+r.variant;if(!map.has(k)||Number(r.id)>Number(map.get(k).id))map.set(k,r)}list=[...map.values()]}
 return list.sort((a,b)=>rank(a.animation)-rank(b.animation)||a.animation.localeCompare(b.animation)||Number(b.id)-Number(a.id))
}
async function selectStored(r){
 if(busy)return;const epoch=++selectionEpoch;loadingClip=true;activeLegacy='';selected=r.id;renderList();renderLegacy();say('');$('info').textContent='Loading '+title(r.animation)+'…';
 try{const d=await request(endpoint+'?id='+r.id+(admin?'&admin=1':''));if(epoch!==selectionEpoch)return;if(await setClip(d.row,epoch))say('')}
 catch(e){if(epoch===selectionEpoch){placeholder('Preview unavailable');say(e.message,true)}}finally{if(epoch===selectionEpoch)loadingClip=false}
}
function renderList(){const el=$('library');el.replaceChildren();const relevant=currentRows(),variants=[...new Set(relevant.map(r=>r.variant))],v=$('filterVariant').value;$('filterVariant').replaceChildren(new Option('All variants',''),...variants.map(x=>new Option(title(x),x)));if(variants.includes(v))$('filterVariant').value=v;
 const list=filteredRows();$('count').textContent=list.length+' saved';if(!list.length&&!(legacy[character]||[]).length){const p=document.createElement('p');p.className='muted';p.textContent='No saved animations';el.append(p)}
 for(const r of list){const b=button('',()=>selectStored(r),'asset'+(selected===r.id?' active':''));const name=document.createElement('span');name.textContent=title(r.animation);const tag=document.createElement('span');tag.className='asset-sub';tag.textContent=title(r.variant)+(r.status==='draft'?' · Draft':'')+($('filterStatus').value==='all'?' #'+r.id:'');b.append(name,tag);el.append(b)}
}
async function loadLibrary(append=false){try{const data=await request(endpoint+'?'+(admin?'admin=1&':'')+(append&&next?'before='+next:''));rows=append?[...rows,...data.rows]:data.rows;next=data.next;for(const r of rows)characters.add(r.character_id);$('more').hidden=!next;renderCharacters();renderList();renderLegacy();if(!frames.length&&!loadingClip&&!busy)autoSelect()}catch(e){say(e.message,true);if(!frames.length&&!loadingClip&&!busy)autoSelect()}}
function legacyItems(){return (legacy[character]||[]).flatMap(([mission,asset,names])=>names.map(animation=>({mission,asset,animation,key:mission+':'+asset+':'+animation}))).sort((a,b)=>rank(a.animation)-rank(b.animation))}
async function selectLegacy(item){if(busy)return;const epoch=++selectionEpoch,c=character;loadingClip=true;activeLegacy=item.key;selected=null;renderList();renderLegacy();$('info').textContent='Loading '+title(item.animation)+'…';say('');
 try{const source=await importLegacy(item.mission,item.asset,item.animation);if(epoch!==selectionEpoch)return;await setClip({...source,character_id:c,variant:'school-uniform',animation:item.animation,notes:'Original Exam Trap artwork: '+item.mission+' / '+item.asset,game_links:[],loop:['idle','walk','run','talk','explain','listen','worry'].includes(item.animation)},epoch)}
 catch(e){if(epoch===selectionEpoch){placeholder('Preview unavailable');say(e.message,true)}}finally{if(epoch===selectionEpoch)loadingClip=false}
}
function renderLegacy(){const el=$('legacySource');el.replaceChildren();const saved=new Set(currentRows().map(r=>r.animation));const items=legacyItems().filter(x=>!saved.has(x.animation));const dedup=new Map();for(const x of items)if(!dedup.has(x.animation)||x.key===activeLegacy)dedup.set(x.animation,x);const list=[...dedup.values()];
 el.hidden=!list.length;if(!list.length)return;
 const h=document.createElement('small');h.textContent='Original game animations';const group=document.createElement('div');group.className='legacy-actions';for(const item of list){const b=button(title(item.animation),()=>selectLegacy(item),'asset'+(activeLegacy===item.key?' active':''));b.title=item.mission+' / '+item.asset;group.append(b)}el.append(h,group)
}
function autoSelect(){if(busy||loadingClip||frames.length)return;const list=filteredRows(),first=list.find(r=>r.animation==='idle'&&r.status==='published')||list.find(r=>r.animation==='idle')||list.find(r=>r.animation==='walk')||list[0];if(first){selectStored(first);return}const originals=legacyItems();const item=originals.find(x=>x.animation==='idle')||originals[0];if(item)selectLegacy(item);else placeholder('No animation yet')}
function suggestLinks(){const box=$('suggestions');box.replaceChildren();const map={yerin:['y5','reviewYerin',['idle','walk','talk','explain']],subin:['y5','reviewSubin',['idle','walk','talk','worry','listen']],jihoon:['j5','reviewJihoon',['idle','walk']],jimin:['j5','reviewJimin',['idle','walk']]};const s=map[$('character_id').value],a=$('animation').value;if(s&&s[2].includes(a)){const key='exam-trap:'+s[0]+':'+s[1]+':'+a;box.append(button('Link to Exam Trap review',()=>{const keys=new Set($('game_links').value.split(/\s+/).filter(Boolean));keys.add(key);$('game_links').value=[...keys].join('\n')},'pink'))}if($('character_id').value==='bunny-fox'&&a)box.append(button('Add Bunny Fox binding',()=>{const key='bunny-fox:main:'+a;$('game_links').value=[...new Set([...$('game_links').value.split(/\s+/).filter(Boolean),key])].join('\n')}))}
function ensureBridge(){if(legacyReady)return legacyReady;legacyReady=new Promise((resolve,reject)=>{const iframe=$('legacy');const timer=setTimeout(()=>{legacyReady=null;window.removeEventListener('message',listen);reject(Error('Legacy importer did not respond'))},25000);function listen(e){if(e.origin!==location.origin||e.source!==iframe.contentWindow||e.data?.type!=='sprite-studio-ready')return;clearTimeout(timer);window.removeEventListener('message',listen);resolve(iframe.contentWindow)}window.addEventListener('message',listen);iframe.src='../exam-trap-adventure/lab/?view=character&spriteStudioBridge=1'});return legacyReady}
async function importLegacy(mission,asset,animation){const win=await ensureBridge(),id=++serial;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{window.removeEventListener('message',listener);reject(Error('Legacy animation import timed out'))},60000);function listener(e){if(e.origin!==location.origin||e.source!==win||e.data?.type!=='sprite-studio-result'||e.data.id!==id)return;clearTimeout(timer);window.removeEventListener('message',listener);e.data.error?reject(Error(e.data.error)):resolve(e.data.clip)}window.addEventListener('message',listener);win.postMessage({type:'sprite-studio-import',id,mission,asset,animation},location.origin)})}
async function imageFile(file){const url=URL.createObjectURL(file);try{return await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Image decode failed'));im.src=url})}finally{URL.revokeObjectURL(url)}}
function bounds(f){const a=f.getContext('2d').getImageData(0,0,f.width,f.height).data;let l=f.width,r=-1,t=f.height,b=-1;for(let y=0;y<f.height;y++)for(let x=0;x<f.width;x++)if(a[(y*f.width+x)*4+3]>110){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}return r<0?null:{l,r,t,b,w:r-l+1,h:b-t+1}}
async function importFiles(){if(busy)return;selectionEpoch++;loadingClip=false;activeLegacy='';busy=true;$('import').disabled=true;try{const files=[...$('files').files];if(!files.length)throw Error('Choose at least one source file');if(files.length>64)throw Error('Maximum 64 frames');let source=[],fps=num('fps')||12;
 if(files.length===1&&files[0].type==='image/gif'){if(!globalThis.ImageDecoder)throw Error('GIF decoding is unavailable in this browser; import the PNG sheet');const decoder=new ImageDecoder({data:await files[0].arrayBuffer(),type:'image/gif'});try{await decoder.tracks.ready;const count=decoder.tracks.selectedTrack.frameCount;if(count>64)throw Error('GIF exceeds 64 frames');let sum=0;for(let i=0;i<count;i++){const {image}=await decoder.decode({frameIndex:i});const f=cv(image.displayWidth,image.displayHeight);f.getContext('2d').drawImage(image,0,0);source.push(f);sum+=image.duration||0;image.close()}if(sum>0)fps=Math.max(1,Math.min(60,Math.round(count*1000000/sum*10)/10))}finally{decoder.close()}}
 else if(files.length>1){for(const file of files){const im=await imageFile(file),f=cv(im.width,im.height);f.getContext('2d').drawImage(im,0,0);source.push(f)}}
 else{const im=await imageFile(files[0]),c=num('cols'),r=num('rows'),n=num('importCount')||c*r;if(!Number.isInteger(c)||!Number.isInteger(r)||c<1||r<1||c>16||r>16||n>64||n>c*r||n<1||!Number.isInteger(n)||im.width%c||im.height%r)throw Error('Sheet must divide evenly into the specified grid (1–64 frames)');const w=im.width/c,h=im.height/r;for(let i=0;i<n;i++){const f=cv(w,h);f.getContext('2d').drawImage(im,i%c*w,Math.floor(i/c)*h,w,h,0,0,w,h);source.push(f)}}
 const w=num('outW'),h=num('outH'),th=num('targetH');if(![w,h].every(v=>Number.isInteger(v)&&v>=8&&v<=512)||th<0||th>h)throw Error('Invalid output dimensions or target height');
 const ax=Math.floor(w/2),ay=Math.round(h*.93),boxes=source.map(bounds);if(boxes.some(b=>!b))throw Error('One or more frames are empty');const maxH=Math.max(...boxes.map(b=>b.h)),maxW=Math.max(...boxes.map(b=>b.w)),scale=Math.min((th||ay)/maxH,(w-2)/maxW);
 const out=source.map((f,i)=>{const a=cv(w,h),g=a.getContext('2d');g.imageSmoothingEnabled=false;if($('normalize').checked){const b=boxes[i],dw=Math.max(1,Math.round(b.w*scale)),dh=Math.max(1,Math.round(b.h*scale));g.drawImage(f,b.l,b.t,b.w,b.h,Math.round(ax-dw/2),ay-dh,dw,dh)}else{const s=Math.min(w/f.width,h/f.height),dw=Math.round(f.width*s),dh=Math.round(f.height*s);g.drawImage(f,Math.round((w-dw)/2),Math.round((h-dh)/2),dw,dh)}return a});
 const a=pack(out);await setClip({...a,character_id:$('character_id').value||character,variant:$('variant').value||'base',animation:$('animation').value||'new-animation',fps,anchor_x:ax,anchor_y:ay,sequence:out.map((_,i)=>i),loop:$('loop').checked,notes:$('notes').value,game_links:[]});say('Imported '+out.length+' frames · '+w+' × '+h+'. Review anchor, scale and loop before saving.');
 }catch(e){say(e.message,true)}finally{busy=false;$('import').disabled=false}}
function record(status){const seq=order(),fps=num('fps'),ax=num('anchor_x'),ay=num('anchor_y'),slug=/^[a-z0-9][a-z0-9_-]{0,63}$/,links=[...new Set($('game_links').value.split(/\s+/).filter(Boolean))];if(!frames.length||!sheet)throw Error('Import or select an animation first');if(!['character_id','variant','animation'].every(k=>slug.test($(k).value)))throw Error('Use lowercase IDs with hyphens or underscores');if(!seq.length||seq.length>64||seq.some(i=>!Number.isInteger(i)||i<0||i>=frames.length)||!Number.isFinite(fps)||fps<1||fps>60||![ax,ay].every(Number.isInteger)||ax<0||ax>frameWidth||ay<0||ay>frameHeight)throw Error('Invalid frame order, FPS or anchor');if(links.some(k=>!/^[a-z0-9][a-z0-9_-]*(?::[A-Za-z0-9_-]+){1,4}$/.test(k)))throw Error('Invalid game binding ID');if(status==='published'&&links.some(k=>k.startsWith('exam-trap:'))&&(frameWidth!==96||frameHeight!==96||ax!==48||fps>30))throw Error('Exam Trap review needs 96×96, center X 48 and FPS ≤30');
 return {character_id:$('character_id').value,variant:$('variant').value,animation:$('animation').value,status,sheet,frame_width:frameWidth,frame_height:frameHeight,columns,frame_count:frames.length,sequence:seq,fps,loop:$('loop').checked,anchor_x:ax,anchor_y:ay,notes:$('notes').value,game_links:links}}
async function save(status){if(busy||loadingClip||!admin)return;try{const data=record(status);if(status==='published'&&!confirm(data.game_links.length?'Publish new revision to these exact game bindings?\n'+data.game_links.join('\n'):'Publish to shared library only? No games will change.'))return;busy=true;$('publish').disabled=$('draft').disabled=true;const result=await request(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});selected=result.row.id;character=data.character_id;characters.add(character);await loadLibrary();say((status==='published'?'Published':'Draft saved')+' · revision #'+selected+(status==='published'&&data.game_links.length?' · game bindings recorded':''))}catch(e){say(e.message,true)}finally{busy=false;$('publish').disabled=$('draft').disabled=!admin}}
function download(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
function basename(){return [$('character_id').value,$('variant').value,$('animation').value].join('-')||'sprite'}
function canvasDownload(f,name){if(f)f.toBlob(b=>{if(b)download(b,name)},'image/png')}
// GIF preview encoder: a transparent palette of up to 255 most frequent colors; PNG source stays lossless.
function makeGif(){if(frameWidth*frameHeight*frames.length>6000000)throw Error('Preview too large; use smaller frame dimensions or fewer frames');const seq=order();if(!seq.length||seq.some(i=>!frames[i]))throw Error('Invalid frame order');const w=frameWidth,h=frameHeight,data=frames.map(f=>f.getContext('2d').getImageData(0,0,w,h).data),counts=new Map();
 for(const a of data)for(let i=0;i<a.length;i+=4)if(a[i+3]>=128){const k=(a[i]<<16)|(a[i+1]<<8)|a[i+2];counts.set(k,(counts.get(k)||0)+1)}
 const palette=[0,...[...counts].sort((a,b)=>b[1]-a[1]).slice(0,255).map(x=>x[0])];const map=new Map(palette.slice(1).map((k,i)=>[k,i+1]));function lookup(k){if(map.has(k))return map.get(k);let best=1,dist=Infinity;for(let i=1;i<palette.length;i++){const p=palette[i],d=((p>>16)-(k>>16))**2+(((p>>8)&255)-((k>>8)&255))**2+((p&255)-(k&255))**2;if(d<dist){best=i;dist=d}}map.set(k,best);return best}
 const b=[],word=n=>b.push(n&255,(n>>8)&255),ascii=s=>b.push(...Array.from(s,x=>x.charCodeAt(0)));ascii('GIF89a');word(w);word(h);b.push(0xf7,0,0);for(let i=0;i<256;i++){const k=palette[i]||0;b.push(k>>16,(k>>8)&255,k&255)}if($('loop').checked){b.push(0x21,0xff,11);ascii('NETSCAPE2.0');b.push(3,1,0,0,0)}
 for(const index of seq){const a=data[index];b.push(0x21,0xf9,4,9);word(Math.max(1,Math.round(100/(num('fps')||12))));b.push(0,0,0x2c);word(0);word(0);word(w);word(h);b.push(0,8);
 // Clear the LZW dictionary every 200 literal pixels to keep all codes at nine bits.
 const bytes=[];let acc=0,n=0;const put=v=>{acc|=v<<n;n+=9;while(n>=8){bytes.push(acc&255);acc>>>=8;n-=8}};for(let i=0;i<w*h;i++){if(i%200===0)put(256);const j=i*4;put(a[j+3]<128?0:lookup((a[j]<<16)|(a[j+1]<<8)|a[j+2]))}put(257);if(n)bytes.push(acc&255);for(let i=0;i<bytes.length;i+=255){const block=bytes.slice(i,i+255);b.push(block.length,...block)}b.push(0)}
 b.push(0x3b);return new Blob([Uint8Array.from(b)],{type:'image/gif'})}
$('addChar').onclick=()=>{const c=$('newChar').value.trim().toLowerCase().replace(/\s+/g,'-');if(!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(c))return say('Invalid character ID',true);characters.add(c);choose(c);$('newChar').value=''};
$('refresh').onclick=()=>loadLibrary();$('more').onclick=()=>loadLibrary(true);$('filterVariant').onchange=$('filterStatus').onchange=$('search').oninput=renderList;$('character_id').oninput=$('animation').oninput=suggestLinks;
$('play').onclick=()=>{playing=!playing;if(playing&&step>=order().length-1)step=0;last=performance.now();$('play').textContent=playing?'Pause':'Play';display()};$('step').onclick=()=>{playing=false;$('play').textContent='Play';step=(step+1)%Math.max(1,order().length);display()};$('mirror').onclick=()=>{mirror=!mirror;display()};$('scrub').oninput=()=>{playing=false;$('play').textContent='Play';step=num('scrub');display()};
for(const id of ['anchor_x','anchor_y','sequence','pixel','pivot'])$(id).oninput=()=>{if(frames.length)fitPreview();display()};
$('import').onclick=importFiles;$('draft').onclick=()=>save('draft');$('publish').onclick=()=>save('published');
$('exportSheet').onclick=async()=>{if(sheet)download(await(await fetch(sheet)).blob(),basename()+'.png')};$('exportFrame').onclick=()=>canvasDownload(frames[order()[step]],basename()+'-'+String(step).padStart(2,'0')+'.png');$('exportJson').onclick=()=>{try{const {sheet,...meta}=record('draft');download(new Blob([JSON.stringify(meta,null,2)],{type:'application/json'}),basename()+'.json')}catch(e){say(e.message,true)}};$('exportGif').onclick=()=>{try{download(makeGif(),basename()+'.gif')}catch(e){say(e.message,true)}};
$('openImport').onclick=()=>{$('importPanel').open=true;$('importPanel').scrollIntoView({block:'nearest',behavior:'smooth'})};$('draft').disabled=$('publish').disabled=true;renderCharacters();renderList();renderLegacy();placeholder('Loading animations…');requestAnimationFrame(tick);

// Load the staged cartwheel as an editable clip. This never saves or publishes.
async function loadYerinCartwheel(){
 if(busy)return;
 const epoch=++selectionEpoch;loadingClip=true;
 $('loadYerinCartwheel').disabled=true;say('Loading Yerin cartwheel…');
 try{
  const image=await new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Cartwheel sheet could not be loaded'));
   img.src=new URL('./yerin-cartwheel-source.png',import.meta.url).href;
  });
  if(epoch!==selectionEpoch)return;
  if(image.width!==1774||image.height!==887)throw Error('Unexpected cartwheel sheet dimensions');
  const size=192, atlas=cv(size*4,size*2), g=atlas.getContext('2d');
  g.imageSmoothingEnabled=false;
  const xs=[0,443,887,1330],ys=[0,444];
  for(let i=0;i<8;i++)g.drawImage(image,xs[i%4],ys[Math.floor(i/4)],443,443,i%4*size,Math.floor(i/4)*size,size,size);
  const row={character_id:'yerin',variant:'school-uniform',animation:'cartwheel',
   sheet:atlas.toDataURL('image/png'),frame_width:size,frame_height:size,columns:4,frame_count:8,
   sequence:[0,1,2,3,4,5,6,7],fps:10,loop:true,anchor_x:96,anchor_y:191,
   notes:'Yerin cartwheel · eight frames. Review before saving.',game_links:[]};
  activeLegacy='';$('filterVariant').value='';$('search').value='';$('filterStatus').value='';
  if(await setClip(row,epoch))say('Yerin cartwheel loaded · 8 frames · 10 FPS. Unsaved.');
 }catch(e){if(epoch===selectionEpoch)say(e.message,true)}
 finally{if(epoch===selectionEpoch)loadingClip=false;$('loadYerinCartwheel').disabled=false}
}
$('loadYerinCartwheel').onclick=loadYerinCartwheel;

// Load a verified Toolbox export as an unsaved edit. No API write or publish.
async function loadToolboxGif(){
 const prefix='#toolbox-gif=';
 if(!location.hash.startsWith(prefix))return false;
 const token=location.hash.slice(prefix.length);
 history.replaceState(history.state,'',location.pathname+location.search);
 try{
  if(!token||token.length>1550000||!/^[A-Za-z0-9_-]+$/.test(token))throw Error('Invalid Toolbox handoff');
  const raw=atob(token.replace(/-/g,'+').replace(/_/g,'/'));
  const m=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
  const slug=/^[a-z0-9][a-z0-9-]{0,47}$/;
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  if(!m||!slug.test(m.animation??'')||!slug.test(m.variant??'')||
   (m.character_id!==null&&!slug.test(m.character_id??''))||
   !int(m.frame_width,8,512)||!int(m.frame_height,8,512)||!int(m.columns,1,16)||!int(m.frame_count,1,64)||
   m.frame_width*m.frame_height*m.frame_count>2200000||
   !int(m.anchor_x,0,m.frame_width)||!int(m.anchor_y,0,m.frame_height)||
   !Number.isFinite(m.fps)||m.fps<1||m.fps>60||typeof m.loop!=='boolean'||
   typeof m.sheet!=='string'||m.sheet.length>1133400||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(m.sheet))throw Error('Invalid Toolbox animation');
  const row={character_id:m.character_id??character,variant:m.variant,animation:m.animation,sheet:m.sheet,
   frame_width:m.frame_width,frame_height:m.frame_height,columns:m.columns,frame_count:m.frame_count,
   fps:m.fps,loop:m.loop,anchor_x:m.anchor_x,anchor_y:m.anchor_y,
   sequence:Array.from({length:m.frame_count},(_,i)=>i),notes:'Imported from Toolbox GIF. Review before saving.',game_links:[]};
  activeLegacy='';loadingClip=false;
  if(await setClip(row,++selectionEpoch))say('Toolbox GIF loaded · '+m.frame_count+' frames. Not saved or published.');
  return true;
 }catch(e){say(e.message,true);return false}
}

(async()=>{await loadToolboxGif();try{admin=(await request(endpoint+'?capability=1')).canPublish===true}catch{}$('auth').textContent=admin?'Admin · publishing enabled':'Read-only · admin login required';$('draft').disabled=$('publish').disabled=!admin;await loadLibrary()})();
