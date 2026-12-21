/* Shared HUD: markup, display state, controls and route rendering.
   Level adapters own game state, timing, scoring, rewards and scene rules. */
(function(global){
'use strict';
const byId=id=>document.getElementById(id);
function put(id,value){const el=byId(id);if(el&&value!==undefined){const text=String(value);if(el.textContent!==text)el.textContent=text;}}
function mount(config){
 const subway=config.layout==='subway',school=config.layout==='school';
 const header=byId('hud-header');
 const home=header.querySelector('.willena-game-home');
 header.innerHTML='<div><div class="small"></div><div class="brand">EXAM<em>TRAP</em></div></div>'+
 (subway?'<div class="hud" id="gameHud"><span id="lives">♥ ♥ ♥</span><span id="count">0/15</span><span id="time">0.0s</span>':'<div class="headerActions">')+
 '<button id="sound" type="button"'+(subway?' class="tiny"':'')+' aria-label="Mute sound effects" aria-pressed="true">♪</button>'+
 '<button id="full"'+(subway?' class="tiny"':' hidden')+' aria-label="Toggle fullscreen">⛶</button>'+
 '<button id="'+(subway?'reset':'restart')+'"'+(subway?' class="tiny"':' hidden')+'>Restart</button></div>';
 header.querySelector('.small').textContent=config.subtitle;
 const map=document.createElement('button');
 map.id='map-return';map.type='button';map.setAttribute('aria-label','Return to world map');map.title='World map';
 if(subway)map.className='tiny';
 map.style.cssText='display:inline-grid;place-items:center;flex-shrink:0;min-width:34px;padding:6px 10px;line-height:1';
 map.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/></svg>';
 byId('sound').before(map);
 if(home)map.before(home);
 if(global.ExamTrapVoice){
  const voice=document.createElement('button');voice.id='voice-toggle';voice.type='button';if(subway)voice.className='tiny';
  voice.style.cssText='display:inline-grid;place-items:center;flex-shrink:0;min-width:34px;padding:6px 8px;line-height:1';
  const renderVoice=()=>{const on=global.ExamTrapVoice.voicesEnabled();voice.setAttribute('aria-pressed',String(on));voice.setAttribute('aria-label',on?'Mute character voices':'Enable character voices');voice.title=on?'Voices on':'Voices off';voice.style.opacity=on?'1':'.55';voice.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4Z"/><path d="M8 10h1m3 0h1m3 0h1"/>'+(on?'':'<path d="m3 3 18 18" stroke-width="2.3"/>')+'</svg>';};
  voice.addEventListener('click',()=>{global.ExamTrapVoice.setVoicesEnabled(!global.ExamTrapVoice.voicesEnabled());renderVoice()});
  byId('sound').before(voice);renderVoice();
 }
 map.addEventListener('click',()=>{config.onReturn?.();(window.ExamTrapTransition?.navigate||location.assign.bind(location))(config.returnHref||('../map/'+(new URLSearchParams(location.search).get('story')==='1'?'?story=1':'')));});
 if(!subway){
  const hud=byId('gameHud');
  hud.innerHTML='<div><span id="playerName"></span><strong class="life" id="lives">♥ ♥ ♥</strong>'+(school?'<span id="streak">STREAK 0</span>':'')+'</div><div class="right">'+(school?'<span id="location">1F / ENTRANCE</span>':'')+'<strong id="floor"></strong><span id="score">00 / 15</span>'+(school?'':'<span id="timer">00:00</span>')+'</div>';
  put('playerName',config.player);put('floor',config.floor);
 }
}
function update(state){
 const {stage,total=15,lives,maxLives=3,compact=false,zones,route,player,floor,location,streak}=state;
 if(lives!==undefined){const n=Math.max(0,Math.min(maxLives,lives));put('lives','♥ '.repeat(n)+'♡ '.repeat(maxLives-n));}
 if(stage!==undefined){put(compact?'count':'score',compact?stage+'/'+total:String(stage).padStart(2,'0')+' / '+total);const p=byId('progress');if(p)p.style.width=(stage/total*100)+'%';}
 put('playerName',player);put('floor',floor);put('location',location);if(streak!==undefined)put('streak','STREAK '+streak);
 const el=byId('route'),items=route||zones?.map(([label,from,to])=>[label,stage>=to?'done':stage>=from?'active':'']);
 if(el&&items){el.replaceChildren();for(const [label,status] of items){const span=document.createElement('span');span.textContent=label;span.className=status;el.append(span);}}
}
function timer(value){put(byId('timer')?'timer':'time',value);}
function sound(enabled){const b=byId('sound');if(!b)return;put('sound',enabled?'♪':'♪̸');b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'Mute sound effects':'Enable sound effects');}
function fullscreen({hideUnsupported=true}={}){const b=byId('full');if(!b)return;if(hideUnsupported&&!(document.fullscreenEnabled&&document.documentElement.requestFullscreen))return;b.hidden=false;b.onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>{});}catch(e){}};}
global.ExamTrapHUD=Object.freeze({mount,update,timer,sound,fullscreen,put});
})(window);
