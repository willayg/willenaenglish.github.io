import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
import {bunnyFoxPilotAccess} from './access.js?v=2-release';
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
// Startup and book switches: one authenticated operational-DB read.
export async function loadBootstrap(uid,book=null){
 let token=await staffAccessToken();if(sub(token)!==uid)token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');
 const url=endpoint.replace('bunny_fox_campaign_v1','bunny_fox_bootstrap_v1');
 const post=t=>fetch(url,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({p_book:book||null})});
 let response=await post(token);if(response.status===401){token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');response=await post(token)}
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw Error(data?.message||'Campaign unavailable');
 if(data?.code==='not_allowed')return null;
 if(data?.success!==true||String(data.user_id)!==String(uid)||!Array.isArray(data.books)||!Array.isArray(data.levels))throw Error('Campaign unavailable');
 return data;
}
const worlds=[
 {name:'Emerald Valley',alias:'Emerald Valley',color:'#7fc4a1',light:'#c9f1d2',dark:'#315c63',sky:'#79bfd8',haze:'#e2efd1',stone:'#8b725c',motif:'forest'},
 {name:'Pale Ruins',alias:'Pale Ruins',color:'#c9cad3',light:'#f4e5d2',dark:'#666582',sky:'#24233e',haze:'#8b879e',stone:'#868398',motif:'ruins'},
 {name:'Spore Garden',alias:'Spore Garden',color:'#e8b36b',light:'#fff1ab',dark:'#985457',sky:'#764d70',haze:'#e9af77',stone:'#ab6858',motif:'fungi'},
 {name:'Ember Forge',alias:'Ember Forge',color:'#d98b70',light:'#ffd19b',dark:'#4e3c57',sky:'#282439',haze:'#9c6264',stone:'#544754',motif:'forge'},
 {name:'Bone Desert',alias:'Bone Desert',color:'#d98b78',light:'#ffcfab',dark:'#934f69',sky:'#753f60',haze:'#e2a189',stone:'#a35d57',motif:'bones'},
 {name:'Storm Isles',alias:'Storm Isles',color:'#b7a7d9',light:'#f7d8b6',dark:'#5e567c',sky:'#42456f',haze:'#bca5c6',stone:'#756c9a',motif:'isles'},
 {name:'Ring Sea',alias:'Ring Sea',color:'#f2c99b',light:'#fff3c8',dark:'#8c6686',sky:'#41344f',haze:'#cdab98',stone:'#aa839b',motif:'rings'},
 {name:'Blue Hollow',alias:'Blue Hollow',color:'#69bdca',light:'#bff8e3',dark:'#384876',sky:'#1e325b',haze:'#659eb7',stone:'#4f7195',motif:'jellies'},
 {name:'Ghost Garden',alias:'Ghost Garden',color:'#9bdfd4',light:'#dcfff1',dark:'#516a95',sky:'#394b75',haze:'#a1d6d3',stone:'#729ca7',motif:'ice'},
 {name:'Silver Expanse',alias:'The Silver Expanse',color:'#bcb6d6',light:'#f5e9fd',dark:'#574d70',sky:'#25233d',haze:'#9b93bb',stone:'#827c9d',motif:'ruins'},
 {name:'The Red Rift',alias:'Ash Lanterns',color:'#dd867d',light:'#ffe3b1',dark:'#693a63',sky:'#49253f',haze:'#c16c79',stone:'#925568',motif:'forge'},
 {name:'Crystal Belt',alias:'Glass Orchard',color:'#8ccedb',light:'#effff8',dark:'#615c99',sky:'#32325b',haze:'#a1c6e3',stone:'#7585b5',motif:'ice'},
 {name:'Void Garden',alias:'Dream Spores',color:'#bb96d6',light:'#f1d2fc',dark:'#53457a',sky:'#262541',haze:'#987bbc',stone:'#7e679d',motif:'fungi'},
 {name:'Ochre Dunes',alias:'Ochre Dunes',color:'#d5a36c',light:'#ffe1a6',dark:'#835747',sky:'#9ec2ca',haze:'#f6d7a2',stone:'#ad7653',motif:'dunes'},
 {name:'Rainwood',alias:'Rainwood',color:'#568e67',light:'#b8dc91',dark:'#254f55',sky:'#629d9a',haze:'#c3d8b0',stone:'#697b56',motif:'jungle'},
 {name:'Azure Shoals',alias:'Azure Shoals',color:'#4faebe',light:'#c4f4e4',dark:'#284c80',sky:'#7fbad7',haze:'#bde6ed',stone:'#b3c5a2',motif:'ocean'},
 {name:'High Crown',alias:'High Crown',color:'#9baab3',light:'#f1efe4',dark:'#48566c',sky:'#83aac9',haze:'#dce8eb',stone:'#727e89',motif:'alpine'},
 {name:'Golden Steppe',alias:'Golden Steppe',color:'#c7b26b',light:'#f5dfa0',dark:'#68774c',sky:'#a2c6c7',haze:'#eadbb0',stone:'#8b7958',motif:'savanna'},
 {name:'Stillwater',alias:'Stillwater',color:'#729f83',light:'#c4dfb4',dark:'#344f60',sky:'#849b9e',haze:'#c2cfbe',stone:'#596f62',motif:'marsh'},
 {name:'Black Caldera',alias:'Black Caldera',color:'#706477',light:'#ffd1a0',dark:'#303043',sky:'#69566a',haze:'#c49586',stone:'#58535f',motif:'volcano'}
];
export const WORLD_COUNT=worlds.length;
export function worldAt(i){if(i<worlds.length)return worlds[Math.max(0,i)];const v=worlds[2+(i*5)%(worlds.length-2)];return {...v,name:'World '+i,alias:['The Wandering Isles','The Silent Grove','The Star Wells','The Far Shore'][i%4]}}
export function journey(level){return {from:worldAt(level-1),to:worldAt(level)}}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function terrestrialSurface(w){
 const fill=(d,c,opacity=.65)=>'<path d="'+d+'" fill="'+c+'" opacity="'+opacity+'"/>';
 const line=(d,c,width=3,opacity=.5)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-linecap="round" opacity="'+opacity+'"/>';
 switch(w.motif){
 case 'dunes':return fill('M0 43Q24 15 48 37T100 32V62Q71 53 51 74T0 66Z',w.dark,.26)+line('M0 34Q24 12 49 35T100 28M0 58Q29 36 54 60T100 52M0 83Q28 61 54 84T100 76',w.light,5,.6);
 case 'jungle':return fill('M0 15Q25 3 43 24L59 18 67 43 42 59 21 49 0 65ZM55 67L78 50 100 61V100H55Z',w.dark,.6)+line('M14 18Q47 33 36 54T67 91',w.light,2.5,.6);
 case 'ocean':return fill('M17 31L27 24 34 30 30 40 21 43ZM66 63L79 56 85 68 72 75ZM49 18L55 16 58 22 52 25Z',w.stone,.9)+line('M3 45Q27 32 48 46T98 39M4 70Q35 54 60 71T99 65',w.light,4,.52);
 case 'alpine':return fill('M0 60L23 31 34 48 49 15 72 47 84 34 100 63V100H0Z',w.dark,.65)+fill('M10 51L23 31 34 48 49 15 72 47 84 34 94 53 83 49 77 61 60 40 50 30 43 46 34 61 23 43Z',w.light,.9);
 case 'savanna':return fill('M0 12Q35 5 53 31T100 32V66Q77 51 55 70T0 64Z',w.dark,.43)+line('M4 57Q26 45 47 61T95 56M14 80Q42 64 67 78',w.light,6,.5);
 case 'marsh':return fill('M0 20L25 9 40 30 29 49 53 58 45 82 16 84 0 66ZM65 5L100 15V89L78 92 67 74 82 49 58 35Z',w.dark,.65)+line('M18 16Q50 37 40 54T68 84',w.light,4,.55);
 case 'volcano':return fill('M0 0H100V100H0Z',w.dark,.52)+line('M28 8L44 32 37 45 58 56 52 74 72 98M44 32L69 23 79 8M58 56L83 51 99 65M37 45L14 60 1 53', '#f99567',4,.85)+line('M28 8L44 32 37 45 58 56 52 74 72 98',w.light,1.5,.9);
 default:return '';
 }
}
export function planetIcon(w,id){const k=escape(id);let pattern='';
 if(terrestrialSurface(w))pattern=terrestrialSurface(w);
 else if(w.motif==='rings')pattern='<ellipse cx="50" cy="50" rx="46" ry="12" transform="rotate(-27 50 50)" fill="none" stroke="'+w.light+'" stroke-width="5"/>';
 else if(w.motif==='ruins')pattern='<g fill="'+w.dark+'" opacity=".38"><circle cx="35" cy="40" r="13"/><circle cx="64" cy="63" r="9"/><circle cx="63" cy="29" r="5"/></g>';
 else if(w.motif==='fungi')pattern='<g fill="'+w.light+'" opacity=".65"><path d="M19 62Q30 21 46 54Q43 61 19 62M55 47Q72 12 86 45Q74 55 55 47"/><circle cx="64" cy="74" r="8"/></g>';
 else if(w.motif==='ice')pattern='<path d="M18 63L32 23 47 67 63 25 83 61 59 82Z" fill="'+w.light+'" opacity=".65"/>';
 else pattern='<path d="M7 40Q38 19 62 40T96 37M8 59Q30 43 52 59T94 62M18 75Q49 59 82 76" fill="none" stroke="'+w.light+'" stroke-width="9" opacity=".5"/>';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="p'+k+'" cx="28%" cy="22%"><stop stop-color="'+w.light+'"/><stop offset=".48" stop-color="'+w.color+'"/><stop offset="1" stop-color="'+w.dark+'"/></radialGradient><clipPath id="c'+k+'"><circle cx="50" cy="50" r="35"/></clipPath></defs><circle cx="50" cy="50" r="39" fill="'+w.color+'" opacity=".14"/><circle cx="50" cy="50" r="35" fill="url(#p'+k+')"/><g '+(w.motif==='rings'?'':'clip-path="url(#c'+k+')"')+'>'+pattern+'</g></svg>';
}

/* World-map presentation only. Campaign data and launch callback are unchanged. */
const chartCSS = `
#pilotMenu{background-color:#090f23;background-image:radial-gradient(ellipse at 12% 19%,#25385b77,transparent 50%),radial-gradient(ellipse at 88% 74%,#35245777,transparent 56%),radial-gradient(1px 1px at 12px 17px,#d6e6ff88 90%,transparent),radial-gradient(1px 1px at 39px 47px,#a9cfff77 90%,transparent);background-size:100% 100%,100% 100%,113px 107px,173px 137px}
#campaignMap .space-chart{display:block;position:relative;padding:0;margin:0;overflow:hidden;isolation:isolate;border-radius:16px;background:radial-gradient(ellipse at 74% 25%,#4d3f7c22,transparent 55%),radial-gradient(ellipse at 19% 76%,#287f9420,transparent 53%);min-height:130px}
#campaignMap .chart-sky,#campaignMap .chart-route{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
#campaignMap .chart-orbit{fill:none;stroke:#9aadd7;stroke-width:.65;opacity:.15}
#campaignMap .chart-route .trail{fill:none;stroke:#97aedb;stroke-width:1.1;stroke-dasharray:1.3 5.6;stroke-linecap:round;opacity:.66}
#campaignMap .chart-route .traveled{fill:none;stroke:#9fe7d9;stroke-width:1.6;stroke-linecap:round;opacity:.88;filter:drop-shadow(0 0 3px #6edfc780)}
#campaignMap .chart-node.visited .chart-planet{filter:drop-shadow(0 0 7px var(--planet-glow)) drop-shadow(0 0 4px #78d5bf66)}
#campaignMap .chart-node.visited:not(.selected):before{content:"";position:absolute;inset:9%;border:1px solid #9fe7d94d;border-radius:50%;pointer-events:none}
#campaignMap .chart-sky .twinkle{animation:bfTwinkle 5s ease-in-out infinite alternate}
#campaignMap .chart-node,#campaignMap .chart-home{position:absolute;z-index:2;left:0;top:0;transform:translate(-50%,-50%);width:var(--hit,80px);height:var(--hit,80px);min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;padding:0;background:transparent;border:0;border-radius:50%;box-shadow:none;cursor:pointer;touch-action:manipulation}
#campaignMap .chart-home{cursor:default;pointer-events:none}
#campaignMap .chart-node:disabled{opacity:1;cursor:default}
#campaignMap .chart-node:disabled .chart-planet{opacity:.48;filter:saturate(.65)}
#campaignMap .chart-planet{position:relative;display:block;width:var(--orb,72px);height:var(--orb,72px);flex:none;transition:transform .18s ease,filter .18s ease;filter:drop-shadow(0 0 7px var(--planet-glow))}
#campaignMap .chart-planet svg{display:block;width:100%;height:100%;overflow:visible}
#campaignMap .chart-node:not(:disabled):hover .chart-planet{transform:scale(1.07);filter:drop-shadow(0 0 11px var(--planet-glow))}
#campaignMap .chart-node:not(:disabled):active .chart-planet{transform:scale(.94)}
#campaignMap .chart-node:focus-visible{outline:1.5px solid #e5f8ff;outline-offset:2px}
#campaignMap .chart-node.selected .chart-planet{filter:drop-shadow(0 0 10px var(--planet-glow)) drop-shadow(0 0 16px var(--planet-glow))}
#campaignMap .chart-node.selected:before{content:"";position:absolute;inset:5%;border:1px solid #d1f3ff99;border-radius:50%;box-shadow:0 0 14px #a1dfff33;animation:bfBeacon 3.6s ease-in-out infinite;pointer-events:none}
#campaignMap .chart-node.selected:not(:disabled){z-index:3}
#campaignMap .chart-node.selected:not(:disabled) .chart-planet{animation:bfPlanetBreathe 3.2s ease-in-out infinite}
#campaignMap .chart-node.selected:not(:disabled):after{content:"";position:absolute;inset:12%;border:1px solid #a5eaff;border-radius:50%;box-shadow:0 0 9px #8edbff55;animation:bfTouchWave 3.2s ease-out infinite;pointer-events:none}
#campaignMap .chart-node:not(:disabled):not(.selected) .chart-planet{filter:drop-shadow(0 0 8px var(--planet-glow))}
#campaignMap .chart-node.selected:not(:disabled):active .chart-planet{animation:none;transform:scale(.92)}
#campaignMap .chart-orbiter{position:absolute;inset:5%;pointer-events:none;animation:bfOrbiter 7s linear infinite}
#campaignMap .chart-orbiter:before{content:"";position:absolute;top:0;left:50%;width:4px;height:4px;border-radius:50%;background:#e8ffff;box-shadow:0 0 5px 2px #a5eaffaa,0 0 10px 3px #6ccfff66;transform:translate(-50%,-50%)}
@keyframes bfPlanetBreathe{0%,100%{transform:scale(1)}48%{transform:scale(1.085)}}
@keyframes bfTouchWave{0%,10%{transform:scale(.9);opacity:.65}80%,100%{transform:scale(1.35);opacity:0}}
@keyframes bfOrbiter{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
#campaignMap .chart-stars{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);white-space:nowrap;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:1px;color:#ffe3a1;text-shadow:0 0 6px #ffda7b99;pointer-events:none}
#campaignMap .chart-lock{position:absolute;bottom:5%;right:12%;display:grid;place-items:center;color:#aebbd8;background:#101a32;border:1px solid #8197bf55;border-radius:50%;width:15px;height:15px;pointer-events:none}
#campaignMap .chart-lock svg{width:9px;height:9px}
#campaignMap .chart-surface{animation:bfSurface 15s ease-in-out infinite alternate;transform-box:fill-box}
@keyframes bfBeacon{0%,100%{opacity:.48;transform:scale(.94)}50%{opacity:.95;transform:scale(1.06)}}
@keyframes bfTwinkle{0%{opacity:.18}100%{opacity:.9}}
@keyframes bfSurface{from{transform:translateX(-1.6px)}to{transform:translateX(1.6px)}}
@media(prefers-reduced-motion:reduce){#campaignMap *{animation:none!important;transition:none!important}}
`;
function installChartStyle(){
 if(document.getElementById('bf-space-chart-style'))return;
 const s=document.createElement('style');s.id='bf-space-chart-style';s.textContent=chartCSS;document.head.append(s);
}
function chartPlanet(w,id){
 const k='chart-'+escape(id), clip='clip-'+k, grad='body-'+k, shade='shade-'+k, rim='rim-'+k, glow='glow-'+k;
 const ring=w.motif==='rings', rocky=['ruins','forge','bones'].includes(w.motif);
 let surface=terrestrialSurface(w);
 if(surface){}else if(rocky){
  const craters=[[27,34,8],[46,51,12],[69,31,6],[65,71,9],[29,70,4],[81,52,4],[43,19,3]];
  surface=craters.map(([x,y,r])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*.82)+'" fill="'+w.dark+'" opacity=".28"/><path d="M'+(x-r*.8)+' '+y+'q'+(r*.65)+' '+(-r*.9)+' '+(r*1.5)+' '+(-r*.2)+'" fill="none" stroke="'+w.light+'" stroke-width="1.4" opacity=".38"/>').join('');
  if(w.motif!=='ruins')surface+='<path d="M8 58Q25 49 38 60T66 53T98 58L98 78Q70 69 54 82T8 75Z" fill="'+w.dark+'" opacity=".24"/>';
 }else if(w.motif==='forest'||w.motif==='ice'){
  surface='<path d="M5 27Q24 14 39 28L49 25 58 41 49 50 33 45 22 59 9 52ZM57 58L76 49 96 62 83 82 69 89 58 72Z" fill="'+w.light+'" opacity=".55"/><path d="M13 66Q32 55 55 63T93 61M15 22Q36 36 67 27" stroke="'+w.light+'" stroke-width="3" opacity=".38" fill="none"/>';
 }else if(w.motif==='fungi'){
  surface='<path d="M8 72Q17 37 42 42T70 14L95 20 93 55Q69 66 52 60T8 84Z" fill="'+w.dark+'" opacity=".65"/>'+[[28,37,10],[66,54,14],[40,76,8],[78,24,7]].map(([x,y,r])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+(r*.65)+'" fill="'+w.light+'" opacity=".7"/>').join('');
 }else if(w.motif==='jellies'){
  surface='<path d="M4 39Q25 15 51 37T98 29M4 65Q30 44 55 67T100 56" fill="none" stroke="'+w.light+'" stroke-width="4" opacity=".62"/>'+[[25,46],[57,25],[73,74],[46,75]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.7" fill="'+w.light+'" opacity=".85"/>').join('');
 }else{
  surface=Array.from({length:7},(_,i)=>{const y=15+i*12;return '<path d="M0 '+y+'Q28 '+(y-10)+' 55 '+(y+1)+'T104 '+(y-3)+'" fill="none" stroke="'+(i%2?w.dark:w.light)+'" stroke-width="'+(3+i%3*2)+'" opacity="'+(i%2?.22:.46)+'"/>'}).join('');
  if(w.motif==='isles')surface+='<ellipse cx="64" cy="56" rx="11" ry="5" transform="rotate(-8 64 56)" fill="'+w.dark+'" opacity=".4"/><ellipse cx="64" cy="55" rx="7" ry="2.5" fill="'+w.light+'" opacity=".3"/>';
 }
 const rear=ring?'<g transform="rotate(-27 50 50)" fill="none"><ellipse cx="50" cy="50" rx="48" ry="14" stroke="'+w.dark+'" stroke-width="8" opacity=".65"/><ellipse cx="50" cy="50" rx="47" ry="13" stroke="'+w.light+'" stroke-width="5" opacity=".65"/><ellipse cx="50" cy="50" rx="51" ry="16" stroke="'+w.light+'" stroke-width="1" opacity=".38"/></g>':'';
 const front=ring?'<g transform="rotate(-27 50 50)" fill="none"><path d="M3 50A47 13 0 0 0 97 50" stroke="'+w.dark+'" stroke-width="8"/><path d="M3 50A47 13 0 0 0 97 50" stroke="'+w.light+'" stroke-width="5" opacity=".8"/><path d="M-1 50A51 16 0 0 0 101 50" stroke="'+w.light+'" stroke-width="1" opacity=".5"/></g>':'';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="'+clip+'"><circle cx="50" cy="50" r="34"/></clipPath><radialGradient id="'+grad+'" cx="28%" cy="20%" r="85%"><stop stop-color="'+w.light+'"/><stop offset=".55" stop-color="'+w.color+'"/><stop offset="1" stop-color="'+w.dark+'"/></radialGradient><radialGradient id="'+shade+'" cx="23%" cy="15%" r="88%"><stop offset=".25" stop-color="#0a122b" stop-opacity="0"/><stop offset=".6" stop-color="#0a122b" stop-opacity=".08"/><stop offset="1" stop-color="#070b20" stop-opacity=".42"/></radialGradient><radialGradient id="'+glow+'"><stop offset=".55" stop-color="'+w.color+'" stop-opacity=".17"/><stop offset=".76" stop-color="'+w.color+'" stop-opacity=".17"/><stop offset="1" stop-color="'+w.color+'" stop-opacity="0"/></radialGradient><linearGradient id="'+rim+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+w.light+'" stop-opacity=".7"/><stop offset=".45" stop-color="'+w.color+'" stop-opacity=".36"/><stop offset="1" stop-color="'+w.dark+'" stop-opacity=".15"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="url(#'+glow+')"/>'+rear+'<circle cx="50" cy="50" r="34" fill="url(#'+grad+')"/><g clip-path="url(#'+clip+')"><g class="chart-surface">'+surface+'</g><circle cx="50" cy="50" r="34" fill="url(#'+shade+')"/></g><circle cx="50" cy="50" r="34" fill="none" stroke="url(#'+rim+')" stroke-width="1.2"/>'+front+'</svg>';
}
export function renderCampaign(root,levels,units,selected,onChoose){
 installChartStyle();root._campaignObserver?.disconnect();root.replaceChildren();
 const map=document.createElement('div');map.className='space-chart';
 const ns='http://www.w3.org/2000/svg';
 const sky=document.createElementNS(ns,'svg'),route=document.createElementNS(ns,'svg');
 sky.classList.add('chart-sky');route.classList.add('chart-route');sky.setAttribute('aria-hidden','true');route.setAttribute('aria-hidden','true');map.append(sky,route);
 const entries=[];
 function add(w,id,row){
  const isHome=!row,unit=row&&units.find(u=>String(u.id)===String(row.unit_id)),unlocked=!!(row&&row.unlocked===true&&unit);
  const recommended=unlocked&&String(row.unit_id)===String(selected),visited=!!(row&&Number(row.runs)>0);
  const el=document.createElement(isHome?'div':'button');el.className=isHome?'chart-home':'chart-node'+(visited?' visited':'')+(recommended?' selected':'');
  el.style.setProperty('--planet-glow',w.color+'75');
  const stars=row?Math.max(0,Math.min(5,Number(row.stars)||0)):0;
  const lock='<span class="chart-lock" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V3.8a2 2 0 0 1 4 0v1.7"/></svg></span>';
  el.innerHTML='<span class="chart-planet">'+chartPlanet(w,id)+'</span>'+(!isHome&&!unlocked?lock:'')+(stars?'<span class="chart-stars" aria-hidden="true">'+('★'.repeat(stars))+'</span>':'')+(recommended?'<span class="chart-orbiter" aria-hidden="true"></span>':'');
  if(isHome){el.setAttribute('aria-label','Departure planet')}else{el.type='button';el.disabled=!unlocked;el.setAttribute('aria-label','Level '+row.level+' · Unit '+row.unit_number+' · '+stars+' of 5 stars'+(visited?' · Visited':'')+(unlocked?'':' · Locked'));el.onclick=()=>onChoose(row)}
  map.append(el);entries.push({el,w,row});
 }
 // Each playable world represents the departure point of its journey.
 for(const row of levels)add(worldAt(Number(row.level)-1),'level-'+row.level,row);
 root.append(map);
 function layout(){
  const width=map.clientWidth;if(!width||!entries.length)return;
  const cols=width>=540?4:width>=360?3:2,slot=width/cols,step=Math.min(125,Math.max(94,slot*.81));
  const count=Math.ceil(entries.length/cols),height=Math.ceil(count*step+22);
  map.style.height=height+'px';sky.setAttribute('viewBox','0 0 '+width+' '+height);route.setAttribute('viewBox','0 0 '+width+' '+height);
  const pts=[];
  entries.forEach(({el,w,row},i)=>{
   const band=Math.floor(i/cols),col=i%cols,lane=band%2?cols-1-col:col;
   const x=slot*(lane+.5)+Math.sin(i*2.31)*slot*.085;
   const y=step*(band+.5)+11+Math.sin(i*1.73+.4)*step*.075;
   const factor=w.motif==='rings'?.99:w.motif==='isles'?.96:w.motif==='ruins'?.65:w.motif==='forge'?.74:w.motif==='bones'?.78:.86;
   const orb=Math.min(110,slot*.88,step*.77)*factor;
   el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--orb',orb+'px');el.style.setProperty('--hit',Math.max(48,orb+6)+'px');pts.push([x,y]);
  });
  function routeD(start,end){let d='M'+pts[start].join(' ');for(let i=start+1;i<=end;i++){const [x,y]=pts[i],[px,py]=pts[i-1];if(Math.floor(i/cols)===Math.floor((i-1)/cols)){const mx=(x+px)/2,bend=(i%2?1:-1)*step*.21;d+=' Q'+mx+' '+((y+py)/2+bend)+' '+x+' '+y}else{const edge=x<width/2?Math.max(7,x-slot*.32):Math.min(width-7,x+slot*.32);d+=' C'+edge+' '+py+' '+edge+' '+y+' '+x+' '+y}}return d}
  route.innerHTML='<path class="trail" d="'+routeD(0,pts.length-1)+'"/>'+entries.map((e,i)=>i<entries.length-1&&e.row&&Number(e.row.runs)>0?'<path class="traveled" d="'+routeD(i,i+1)+'"/>':'').join('');
  let stars='',orbits='';
  for(let i=0;i<Math.min(230,Math.ceil(width*height/1400));i++){const x=(i*137.51+17)%width,y=(i*i*19.73+i*57.7+13)%height;stars+='<circle '+(i%13===0?'class="twinkle" style="animation-delay:-'+(i%7)+'s" ':'')+'cx="'+x+'" cy="'+y+'" r="'+(i%17===0?1.25:.45+i%3*.17)+'" fill="'+(i%7===0?'#ffe0ad':'#bfd9ff')+'" opacity="'+(.17+i%5*.12)+'"/>'}
  for(let i=0;i<count;i+=2){orbits+='<ellipse class="chart-orbit" cx="'+(width*.51)+'" cy="'+(step*(i+1))+'" rx="'+(width*.48)+'" ry="'+(step*.63)+'" transform="rotate(-12 '+(width*.51)+' '+(step*(i+1))+')"/>'}
  sky.innerHTML=orbits+stars;
 }
 if(typeof ResizeObserver!=='undefined'){root._campaignObserver=new ResizeObserver(layout);root._campaignObserver.observe(root)}
 requestAnimationFrame(layout);
}
