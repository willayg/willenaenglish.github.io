/* Dedicated illustrated 중앙동 map. Artwork contains no interactive controls. */
window.ExamTrapCentralMap={mount({svg,vp,access,C,state}){
 const ns='http://www.w3.org/2000/svg',W=1200,H=1380;
 const make=(t,a,p=svg)=>{const n=document.createElementNS(ns,t);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);p.append(n);return n};
 svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('aria-label','중앙동 미션 지도');
 make('image',{href:'./jungangdong.svg?v=2',width:W,height:H,'pointer-events':'none'});
 const defs=make('defs',{}),filter=make('filter',{id:'badge-shadow',x:'-30%',y:'-30%',width:'160%',height:'170%'},defs);make('feDropShadow',{dx:0,dy:5,stdDeviation:4,'flood-color':'#26343d','flood-opacity':.46},filter);
 const routes=make('g',{'pointer-events':'none'});
 // All three journeys branch from the shared subway exit.
 const paths=[['#227bd4','M586 866 C548 887 493 867 452 829'],['#cf477e','M586 866 C639 889 707 865 745 829'],['#d8ad52','M586 866 C587 905 600 922 600 954']];
 for(const [color,d] of paths){make('path',{d,fill:'none',stroke:'#344a50','stroke-width':12,'stroke-linecap':'round',opacity:.8},routes);make('path',{d,fill:'none',stroke:color,'stroke-width':7,'stroke-linecap':'round'},routes)}
 const school=make('text',{x:909,y:233,'text-anchor':'middle',fill:'#fff5df',stroke:'#3c5158','stroke-width':5,'paint-order':'stroke','font-size':24,'font-weight':900,'pointer-events':'none'});school.textContent='중학교';
 const station=make('text',{x:607,y:752,'text-anchor':'middle',fill:'#fff5df',stroke:'#3c5158','stroke-width':4,'paint-order':'stroke','font-size':22,'font-weight':900,'pointer-events':'none'});station.textContent='중앙동역';
 const missions=[{id:'j4',x:405,y:795,name:'버스 추격',who:'지훈',color:'#227bd4'},{id:'y4',x:795,y:795,name:'폭주 버스',who:'예린',color:'#cf477e'}];
 for(const m of missions){
  const done=C.completed(m.id),g=make('g',{transform:'translate('+m.x+' '+m.y+')',role:'link',tabindex:0,'aria-label':m.who+' '+m.name,'class':'central-detail-node','data-mission':m.id});
  make('circle',{r:73,fill:'#fff',stroke:m.color,'stroke-width':5,filter:'url(#badge-shadow)'},g);
  make('circle',{r:65,fill:'#fff',stroke:done?'#26985b':'#e8ad35','stroke-width':6},g);
  make('rect',{x:-43,y:-83,width:86,height:31,rx:15.5,fill:m.color,stroke:'#fff','stroke-width':3},g);
  const name=make('text',{x:0,y:-61,'text-anchor':'middle',fill:'#fff','font-size':20,'font-weight':900,'pointer-events':'none'},g);name.textContent=m.who;
  if(done){const check=make('text',{x:0,y:-19,'text-anchor':'middle',fill:'#26985b','font-size':30,'font-weight':900,'pointer-events':'none'},g);check.textContent='✓'}
  const title=make('text',{x:0,y:done?20:8,'text-anchor':'middle',fill:'#182635','font-size':25,'font-weight':950,'pointer-events':'none'},g);title.textContent=m.name;
  const go=()=>window.ExamTrapMapLaunch.launch(C.gameURL(access.test,m.id),m.id,g,{confirm:!access.test});
  g.addEventListener('click',go);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
 }
 const home=make('g',{transform:'translate(600 1010)',role:'link',tabindex:0,'aria-label':'가람동으로 돌아가기','class':'central-detail-node','data-return':'home'});
 make('circle',{r:73,fill:'#fff8df',stroke:'#e5b34c','stroke-width':6,filter:'url(#badge-shadow)'},home);
 make('path',{d:'M25 -22 H-25 M-25 -22 L-9 -36 M-25 -22 L-9 -8',fill:'none',stroke:'#815c24','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'},home);
 const text=make('text',{x:0,y:23,'text-anchor':'middle',fill:'#26343c','font-size':26,'font-weight':950,'pointer-events':'none'},home);text.textContent='가람동';
 const goHome=()=>location.assign('../map/?district=1'+(state?'&story=1':''));
 home.addEventListener('click',goHome);home.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goHome()}});
 document.querySelector('.back').hidden=true;
 document.getElementById('progress').textContent=C.completedIds().length+' / 2 완료'+(access.test?' · PLAYTEST':'');
 let zoom=1;function fit(){return Math.min(vp.clientWidth,vp.clientHeight*W/H)}
 function size(z,center=true){const old=svg.getBoundingClientRect(),cx=(vp.clientWidth/2-old.left)/Math.max(1,old.width),cy=(vp.clientHeight/2-old.top)/Math.max(1,old.height);zoom=Math.max(1,Math.min(3,z));svg.style.width=Math.round(fit()*zoom)+'px';svg.style.height='auto';if(center&&old.width){const r=svg.getBoundingClientRect();vp.scrollLeft+=r.left+cx*r.width-vp.clientWidth/2;vp.scrollTop+=r.top+cy*r.height-vp.clientHeight/2}}
 document.getElementById('plus').onclick=()=>size(zoom+.35);document.getElementById('minus').onclick=()=>size(zoom-.35);document.getElementById('fit').onclick=()=>size(1,false);window.addEventListener('resize',()=>size(zoom,false));size(1,false);
}};