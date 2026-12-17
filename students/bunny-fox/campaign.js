import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
import {bunnyFoxPilotAccess} from './access.js';
const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/bunny_fox_campaign_v1',key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
function sub(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
export async function loadCampaign(uid,book){
 const access=await bunnyFoxPilotAccess();if(!access.allowed||access.id!==uid)throw Error('Account changed.');
 let token=await staffAccessToken();if(sub(token)!==uid)token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');
 const post=t=>fetch(endpoint,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({p_book:book})});
 let response=await post(token);if(response.status===401){token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');response=await post(token)}
 const data=await response.json().catch(()=>({}));if(!response.ok||data?.success!==true||!Array.isArray(data.levels))throw Error(data?.message||'Campaign unavailable');
 return data.levels;
}
const worlds=[
 {name:'Earth',alias:'Emerald Valley',color:'#7fc4a1',light:'#c9f1d2',dark:'#315c63',sky:'#79bfd8',haze:'#e2efd1',stone:'#8b725c',motif:'forest'},
 {name:'Moon',alias:'Pale Ruins',color:'#c9cad3',light:'#f4e5d2',dark:'#666582',sky:'#24233e',haze:'#8b879e',stone:'#868398',motif:'ruins'},
 {name:'Venus',alias:'Spore Garden',color:'#e8b36b',light:'#fff1ab',dark:'#985457',sky:'#764d70',haze:'#e9af77',stone:'#ab6858',motif:'fungi'},
 {name:'Mercury',alias:'Ember Forge',color:'#d98b70',light:'#ffd19b',dark:'#4e3c57',sky:'#282439',haze:'#9c6264',stone:'#544754',motif:'forge'},
 {name:'Mars',alias:'Bone Desert',color:'#d98b78',light:'#ffcfab',dark:'#934f69',sky:'#753f60',haze:'#e2a189',stone:'#a35d57',motif:'bones'},
 {name:'Jupiter',alias:'Storm Isles',color:'#b7a7d9',light:'#f7d8b6',dark:'#5e567c',sky:'#42456f',haze:'#bca5c6',stone:'#756c9a',motif:'isles'},
 {name:'Saturn',alias:'Ring Sea',color:'#f2c99b',light:'#fff3c8',dark:'#8c6686',sky:'#41344f',haze:'#cdab98',stone:'#aa839b',motif:'rings'},
 {name:'Neptune',alias:'Blue Hollow',color:'#69bdca',light:'#bff8e3',dark:'#384876',sky:'#1e325b',haze:'#659eb7',stone:'#4f7195',motif:'jellies'},
 {name:'Uranus',alias:'Ghost Garden',color:'#9bdfd4',light:'#dcfff1',dark:'#516a95',sky:'#394b75',haze:'#a1d6d3',stone:'#729ca7',motif:'ice'},
 {name:'Pluto',alias:'The Silver Expanse',color:'#bcb6d6',light:'#f5e9fd',dark:'#574d70',sky:'#25233d',haze:'#9b93bb',stone:'#827c9d',motif:'ruins'},
 {name:'The Red Rift',alias:'Ash Lanterns',color:'#dd867d',light:'#ffe3b1',dark:'#693a63',sky:'#49253f',haze:'#c16c79',stone:'#925568',motif:'forge'},
 {name:'Crystal Belt',alias:'Glass Orchard',color:'#8ccedb',light:'#effff8',dark:'#615c99',sky:'#32325b',haze:'#a1c6e3',stone:'#7585b5',motif:'ice'},
 {name:'Void Garden',alias:'Dream Spores',color:'#bb96d6',light:'#f1d2fc',dark:'#53457a',sky:'#262541',haze:'#987bbc',stone:'#7e679d',motif:'fungi'}
];
export function worldAt(i){if(i<worlds.length)return worlds[Math.max(0,i)];const v=worlds[2+(i*5)%(worlds.length-2)];return {...v,name:'World '+i,alias:['The Wandering Isles','The Silent Grove','The Star Wells','The Far Shore'][i%4]}}
export function journey(level){return {from:worldAt(level-1),to:worldAt(level)}}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function planetIcon(w,id){const k=escape(id);let pattern='';
 if(w.motif==='rings')pattern='<ellipse cx="50" cy="50" rx="46" ry="12" transform="rotate(-27 50 50)" fill="none" stroke="'+w.light+'" stroke-width="5"/>';
 else if(w.motif==='ruins')pattern='<g fill="'+w.dark+'" opacity=".38"><circle cx="35" cy="40" r="13"/><circle cx="64" cy="63" r="9"/><circle cx="63" cy="29" r="5"/></g>';
 else if(w.motif==='fungi')pattern='<g fill="'+w.light+'" opacity=".65"><path d="M19 62Q30 21 46 54Q43 61 19 62M55 47Q72 12 86 45Q74 55 55 47"/><circle cx="64" cy="74" r="8"/></g>';
 else if(w.motif==='ice')pattern='<path d="M18 63L32 23 47 67 63 25 83 61 59 82Z" fill="'+w.light+'" opacity=".65"/>';
 else pattern='<path d="M7 40Q38 19 62 40T96 37M8 59Q30 43 52 59T94 62M18 75Q49 59 82 76" fill="none" stroke="'+w.light+'" stroke-width="9" opacity=".5"/>';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="p'+k+'" cx="28%" cy="22%"><stop stop-color="'+w.light+'"/><stop offset=".48" stop-color="'+w.color+'"/><stop offset="1" stop-color="'+w.dark+'"/></radialGradient><clipPath id="c'+k+'"><circle cx="50" cy="50" r="35"/></clipPath></defs><circle cx="50" cy="50" r="39" fill="'+w.color+'" opacity=".14"/><circle cx="50" cy="50" r="35" fill="url(#p'+k+')"/><g '+(w.motif==='rings'?'':'clip-path="url(#c'+k+')"')+'>'+pattern+'</g></svg>';
}
export function renderCampaign(root,levels,units,selected,onChoose){
 root._campaignObserver?.disconnect();root.replaceChildren();const path=document.createElement('div');path.className='campaign-path';
 const ns='http://www.w3.org/2000/svg',route=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'path');route.classList.add('campaign-route');route.setAttribute('aria-hidden','true');route.append(line);path.append(route);
 const home=document.createElement('div');home.className='campaign-origin';home.innerHTML=planetIcon(worldAt(0),'origin')+'<span>START</span>';path.append(home);
 const nodes=[home.querySelector('svg')];
 for(const [i,row] of levels.entries()){
  const to=worldAt(Number(row.level)),unit=units.find(u=>String(u.id)===String(row.unit_id)),unlocked=row.unlocked===true&&!!unit;
  const btn=document.createElement('button');btn.type='button';btn.className='campaign-node '+(row.runs>0?'completed':unlocked?'unlocked':'locked')+(String(row.unit_id)===String(selected)?' selected':'');btn.disabled=!unlocked;
  const r=Math.floor(i/4),col=i%4;btn.style.gridRow=String(r+2);btn.style.gridColumn=String(r%2===0?col+1:4-col);
  btn.setAttribute('aria-label','Level '+row.level+' · Unit '+row.unit_number+(unlocked?'':' · Locked'));
  btn.innerHTML='<span class="campaign-orb">'+planetIcon(to,'l'+row.level)+(row.runs>0?'<b class="campaign-check">✓</b>':!unlocked?'<b class="campaign-check">🔒</b>':'')+'</span><span class="campaign-copy"><strong>Level '+escape(row.level)+'</strong><small>Unit '+escape(row.unit_number)+'</small><span class="campaign-stars" aria-label="'+row.stars+' of 5 stars">'+Array.from({length:5},(_,i)=>'<i class="'+(i<row.stars?'lit':'')+'">★</i>').join('')+'</span></span>';btn.onclick=()=>onChoose(row);path.append(btn);nodes.push(btn.querySelector('.campaign-orb'));
 }
 root.append(path);
 function drawRoute(){const bounds=path.getBoundingClientRect();if(!bounds.width||!bounds.height)return;route.setAttribute('viewBox','0 0 '+bounds.width+' '+bounds.height);const points=nodes.map(node=>{const r=node.getBoundingClientRect();return [r.left+r.width/2-bounds.left,r.top+r.height/2-bounds.top]});let d='M '+points[0].join(' ');for(let i=1;i<points.length;i++){const [x,y]=points[i], [px,py]=points[i-1];if(i===1){d+=' C '+px+' '+(py+22)+' '+x+' '+(py+12)+' '+x+' '+y}else if((i-1)%4===0){const edge=x<bounds.width/2?Math.max(3,x-40):Math.min(bounds.width-3,x+40);d+=' C '+edge+' '+py+' '+edge+' '+y+' '+x+' '+y}else{d+=' L '+x+' '+y}}line.setAttribute('d',d)}
 if(typeof ResizeObserver!=='undefined'){root._campaignObserver=new ResizeObserver(drawRoute);root._campaignObserver.observe(path)}requestAnimationFrame(drawRoute);
}
