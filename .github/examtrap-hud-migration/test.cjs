const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2];const nodes={};
function node(){return {textContent:'',style:{},children:[],attrs:{},replaceChildren(){this.children=[]},append(n){this.children.push(n)},setAttribute(k,v){this.attrs[k]=v},querySelector(){return this.small||(this.small=node())}}}
for(const id of ['hud-header','gameHud','lives','score','count','progress','floor','timer','route','playerName','location','streak','sound','full'])nodes[id]=node();
const ctx={window:{},document:{getElementById:id=>nodes[id],createElement:()=>node(),fullscreenEnabled:true,documentElement:{requestFullscreen(){return Promise.resolve()}}}};
vm.runInNewContext(fs.readFileSync(root+'/shared/hud.js','utf8'),ctx);const H=ctx.window.ExamTrapHUD;
H.mount({layout:'platform',subtitle:'Test',player:'YERIN',floor:'15F'});assert(nodes['hud-header'].innerHTML.includes('id="restart"'));assert(nodes.gameHud.innerHTML.includes('id="timer"'));assert.equal(nodes.playerName.textContent,'YERIN');
H.update({stage:5,total:15,lives:2,floor:'2F',zones:[['A',0,5],['B',5,10],['C',10,15]]});assert.equal(nodes.score.textContent,'05 / 15');assert.equal(nodes.lives.textContent,'♥ ♥ ♡ ');assert.equal(nodes.route.children[0].className,'done');assert.equal(nodes.route.children[1].className,'active');assert.equal(nodes.route.children[2].className,'');
H.update({stage:22,total:22,lives:0,compact:true});assert.equal(nodes.count.textContent,'22/22');assert.equal(nodes.progress.style.width,'100%');
H.timer('12:34');assert.equal(nodes.timer.textContent,'12:34');H.sound(false);assert.equal(nodes.sound.attrs['aria-pressed'],'false');H.fullscreen();assert.equal(typeof nodes.full.onclick,'function');
H.mount({layout:'school',subtitle:'School',player:'JIHOON',floor:'01F'});assert(nodes.gameHud.innerHTML.includes('id="streak"'));H.mount({layout:'subway',subtitle:'Subway'});assert(nodes['hud-header'].innerHTML.includes('id="count"'));
for(const level of ['sunrise','villa','danji','market-arcade','subway','v6']){
 const html=fs.readFileSync(root+'/'+level+'/index.html','utf8');
 for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(!/\bsrc\s*=/.test(m[1])&&m[2].trim())new vm.Script(m[2],{filename:level+'/index.html'});
 for(const name of ['mount','update','sound','fullscreen'])assert(html.includes('ExamTrapHUD.'+name+'('));
 assert(html.includes('ExamTrapUI.renderAnswers'));assert(html.includes('english-guard.js'));
}
console.log('HUD component, all variants, state transitions and six level scripts passed.');
