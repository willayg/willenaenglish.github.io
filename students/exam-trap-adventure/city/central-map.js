/* Dedicated illustrated 중앙동 map. Artwork contains no interactive controls. */
window.ExamTrapCentralMap={mount({svg,vp,access,C,state}){
 const ns='http://www.w3.org/2000/svg',W=1200,H=1380;
 const make=(t,a,p=svg)=>{const n=document.createElementNS(ns,t);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);p.append(n);return n};
 svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',W);svg.setAttribute('height',H);svg.setAttribute('aria-label','중앙동 미션 지도');
 const artLayer=make('g',{'pointer-events':'none'});window.ExamTrapMapArt.load(artLayer,'./jungangdong.svg?v=5-river',{commercial:true}).catch(err=>{console.error(err);const t=make('text',{x:600,y:500,'text-anchor':'middle',fill:'#fff'},artLayer);t.textContent='지도 로딩 실패 · 새로고침'});
 // Route vertices follow the isometric road centre lines in jungangdong.svg.
 const U=window.ExamTrapMapUI,routes=make('g',{'pointer-events':'none'});U.route(routes,{who:'지훈',d:'M600 760 L444.1 850'});U.route(routes,{who:'예린',d:'M600 760 L755.9 850'});
 const schoolReady=()=>['j5','y5'].every(id=>C.completed(id))||access.admin;
 // Link both approach missions to the existing campus gate, then to its building.
 U.route(routes,{who:'지훈',d:'M740 319 L755.9 310 L911.8 400 L911.8 380',cleared:C.completed('j5')});
 U.route(routes,{who:'예린',d:'M972 365.2 L911.8 400 L911.8 380',cleared:C.completed('y5')});
 const school=make('g',{role:'link',tabindex:0,'data-enter':'school',style:'cursor:pointer'});
 U.exit(school,{x:910,y:153,name:'학교',caption:'학교 입장',direction:null,scale:1.05,open:schoolReady(),recommended:!access.test&&['j5','y5'].every(id=>C.completed(id))&&!C.chapterClear()});
 // The illustrated building itself is a second, large touch target; no new art or obstruction.
 const campusHit=make('polygon',{points:'868.5,210 912.6,184.5 1022.6,248 1022.6,307 978.5,332.5 868.5,269',fill:'transparent','pointer-events':'all'},school);
 school.insertBefore(campusHit,school.firstChild);
 school.setAttribute('aria-label','중학교 입장 · '+(schoolReady()?'열림':'잠김'));school.setAttribute('aria-disabled',String(!schoolReady()));
 let schoolTimer;const enterSchool=()=>{if(schoolReady()){(window.ExamTrapTransition?.navigate||location.assign.bind(location))('../school-map/');return}const n=document.getElementById('notice');n.textContent='예린과 지훈의 학교 앞 미션을 모두 완료하세요.';n.classList.add('visible');clearTimeout(schoolTimer);schoolTimer=setTimeout(()=>n.classList.remove('visible'),2700)};
 school.addEventListener('click',enterSchool);school.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();enterSchool()}});
 const station=make('text',{x:607,y:752,'text-anchor':'middle',fill:'#fff5df',stroke:'#3c5158','stroke-width':4,'paint-order':'stroke','font-size':22,'font-weight':900,'pointer-events':'none'});station.textContent='중앙동역';
 U.route(routes,{who:'지훈',d:'M444.1 850 L288.2 760 L600 580 L444.1 490 L740 319'});U.route(routes,{who:'예린',d:'M755.9 850 L303 1111.5 L151.4 1199 L307.3 1289 L458.9 1201.5 L1067.7 850 L911.8 760 L1067.7 670 L755.9 490 L972 365.2'});
 const missions=[{id:'j4',x:405,y:795,name:'버스 추격',badge:'추격',who:'지훈',color:'#227bd4'},{id:'y4',x:795,y:795,name:'폭주 버스',badge:'폭주',who:'예린',color:'#cf477e'},{id:'j5',x:721,y:372,name:'한 정거장 더',badge:'도보',who:'지훈'},{id:'y5',x:972,y:347,name:'시험 직전',badge:'등교',who:'예린'}];
 for(const m of missions){const root=make('g',{role:'link',tabindex:0,'data-mission':m.id});U.marker(root,{...m,name:m.badge,scale:1.35,status:C.completed(m.id)?'done':C.unlocked(m.id)?'next':'locked',ariaLabel:m.who+' '+m.name});const go=()=>{if(C.unlocked(m.id))window.ExamTrapMapLaunch.launch(C.gameURL(false,m.id),m.id,root,{confirm:true})};root.addEventListener('click',go);root.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})}
 const home=make('g',{role:'link',tabindex:0,'aria-label':'가람동으로 돌아가기','data-return':'home'});U.exit(home,{x:600,y:1010,name:'가람동',direction:null,scale:1.35});
 const goHome=()=>(window.ExamTrapTransition?.navigate||location.assign.bind(location))('../map/?district=1'+(state?'&story=1':''));
 home.addEventListener('click',goHome);home.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goHome()}});
 document.querySelector('.back').hidden=true;
 const progress=document.getElementById('progress');progress.classList.add('et-map-progress');window.ExamTrapMapProgress.render(progress,'central',access.test?' · PLAYTEST':'');window.ExamTrapMapAdmin.mount({district:'central',identity:access.identity,forceTest:access.admin&&!access.ready,onRender:enabled=>{U.setRecommended(school,!enabled&&['j5','y5'].every(id=>C.completed(id))&&!C.chapterClear());window.ExamTrapMapProgress.render(progress,'central',enabled?' · PLAYTEST':'')}});U.controls(document.querySelector('.controls'));U.camera({svg,vp,W,H,initialWidth:vp=>Math.min(3600,Math.max(1000,vp.clientWidth*1.65,vp.clientHeight*W/H*1.3)),initialCenter:['j5','y5'].every(id=>C.completed(id))?[900,300]:[680,650],maxWidth:3600});
}};