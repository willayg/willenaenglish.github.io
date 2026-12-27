// Shared hand-written, lowercase phonics glyphs: one path per pen stroke.
// Match the hunt orbs to the tracing shape (notably single-storey a and g).
export const glyphs={
 a:['M89 59 C72 38 30 44 30 79 C30 115 73 121 89 88','M89 51 L89 110'],
 b:['M33 15 L33 110','M33 72 C43 42 91 42 94 79 C96 119 48 120 33 94'],
 c:['M91 58 C73 36 30 47 30 80 C30 112 73 121 91 102'],
 d:['M89 15 L89 110','M89 61 C72 40 30 49 29 80 C27 117 74 121 89 94'],
 e:['M31 79 L92 79 C92 37 29 43 29 80 C29 114 73 121 93 101'],
 f:['M83 21 C58 5 44 20 44 45 L44 110','M25 56 L76 56'],
 g:['M89 58 C69 39 30 47 30 79 C30 117 76 119 89 87','M89 51 L89 115 Q88 141 62 139 Q41 139 32 129'],
 h:['M32 15 L32 110','M32 74 Q42 49 65 50 Q92 50 92 77 L92 110'],
 i:['M60 52 L60 110','M60 27 l0 .8'],
 j:['M72 52 L72 112 Q72 139 51 139 Q39 139 33 131','M72 27 l0 .8'],
 k:['M32 15 L32 110','M91 50 L33 83 L96 110'],
 l:['M60 15 L60 110'],
 m:['M19 51 L19 110','M19 72 Q28 48 47 50 Q63 50 63 73 L63 110','M63 72 Q72 48 91 50 Q108 50 108 77 L108 110'],
 n:['M32 51 L32 110','M32 74 Q44 49 65 50 Q93 50 93 77 L93 110'],
 o:['M61 50 A31 30 0 1 0 61 110 A31 30 0 1 0 61 50'],
 p:['M33 51 L33 139','M33 73 C45 44 92 43 94 80 C96 116 48 121 33 93'],
 q:['M89 51 L89 139','M89 61 C73 41 30 48 30 80 C30 116 73 121 89 94'],
 r:['M33 51 L33 110','M33 72 Q48 47 81 51'],
 s:['M89 59 C66 39 30 50 34 69 C38 85 87 76 88 95 C89 117 49 121 30 103'],
 t:['M53 30 L53 89 Q53 119 83 108','M29 56 L83 56'],
 u:['M30 51 L30 86 Q30 111 56 111 Q80 111 90 83 L90 51 L90 110'],
 v:['M28 51 L60 110 L92 51'],
 w:['M15 51 L39 110 L62 60 L84 110 L109 51'],
 x:['M30 51 L91 110','M91 51 L30 110'],
 y:['M29 51 L59 109','M91 51 L48 139'],
 z:['M30 51 L92 51 L30 110 L92 110']
};
const NS='http://www.w3.org/2000/svg';
const el=(name,attrs={})=>{const n=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const paths=new Map();
export function drawHandwrittenGlyph(g,letter,x,y) {
 const data=glyphs[letter];if(!data)return false;
 if(!paths.has(letter))paths.set(letter,data.map(d=>new Path2D(d)));
 g.save();g.translate(x,y);g.scale(.30,.30);g.translate(-62,-79);
 g.strokeStyle='#e6fff6';g.lineWidth=10;g.lineCap='round';g.lineJoin='round';
 for(const p of paths.get(letter))g.stroke(p);g.restore();return true;
}
// The pale handwriting guide is stable; the travelling point demonstrates
// the direction. Finger progress is deliberately tolerant, not a score.
export function createLetterTrace(scene,{onComplete,onHear}){
 const shell=document.createElement('div');shell.className='letter-trace';
 shell.innerHTML='<svg class="trace-paper" viewBox="0 0 120 155" role="img" aria-label="Trace the letter"><g class="trace-rules" stroke="#b8eddb" opacity=".2" stroke-width="1"><path d="M8 15H114 M8 110H114 M8 139H114"/><path d="M8 50H114" stroke-dasharray="3 4"/></g><g class="trace-shape"></g></svg><span class="trace-status" aria-live="polite"></span>';
 const hear=document.createElement('button');hear.type='button';hear.className='trace-hear';hear.setAttribute('aria-label','Hear the letter sound');hear.innerHTML='<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 16v-3a9 9 0 0 1 18 0v3 M5 16h4v7H5q-2 0-2-2v-3q0-2 2-2 M23 16h-4v7h4q2 0 2-2v-3q0-2-2-2"/></svg>';hear.onclick=onHear;
 scene.append(shell,hear);
 const style=document.createElement('style');style.textContent=`
 div:has(>.mission-scene.trace-mode){background:radial-gradient(ellipse at center,#203f50e6,#142338f5)!important}
 .mission-scene.trace-mode{width:min(420px,96vw,94dvh)}
 .trace-mode .mission-art{opacity:.76}
 .trace-mode button.mission-letter{display:none!important}
 .trace-mode .mission-number{top:6%;letter-spacing:2px}
 .trace-mode .mission-instruction{top:77%;font-size:clamp(13px,3.5vw,18px)}
 .trace-mode .mission-growth-caption{top:91%}
 .letter-trace,.trace-hear{display:none!important}
 .trace-mode .letter-trace{display:block!important;position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:56%;height:70%;touch-action:none;user-select:none}
 .trace-paper{width:100%;height:100%;overflow:visible;touch-action:none;filter:drop-shadow(0 0 11px #16434c88)}
 .trace-mode button.trace-hear{display:grid!important;place-items:center;width:44px;height:44px;border-radius:50%;left:auto;right:0;top:13%;transform:none;background:#263e53df;border:1px solid #9adbc5;color:#dcfff3;padding:9px;touch-action:manipulation}
 .trace-hear svg{width:100%;height:100%}
 .trace-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .letter-trace.done .trace-ink{stroke:#f4f8bb;filter:drop-shadow(0 0 5px #ddff9b)}
 @media(max-height:420px){.trace-mode .mission-instruction{top:79%;font-size:13px}.trace-mode .mission-growth-caption{font-size:11px}}
 `;document.head.append(style);
 const svg=shell.querySelector('svg'),group=shell.querySelector('.trace-shape'),status=shell.querySelector('.trace-status');
 let tracks=[],index=0,step=0,pointer=null,prev=null,frame=0,timer=0,shown=false,started=false,startTime=0;
 let guide=null,dot=null;
 function stop(){shown=false;cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0;pointer=null;prev=null;scene.classList.remove('trace-mode');}
 function setup(letter){
  stop();const strokes=glyphs[letter];if(!strokes)return false;
  scene.classList.add('trace-mode');shell.classList.remove('done');group.replaceChildren();svg.setAttribute('aria-label','Trace lowercase '+letter);
  tracks=strokes.map(d=>{
   const path=el('path',{d,fill:'none',stroke:'#d7fff2','stroke-opacity':'.34','stroke-width':17,'stroke-linecap':'round','stroke-linejoin':'round'});
   group.append(path);const len=path.getTotalLength(),n=Math.max(1,Math.ceil(len/4));
   const points=Array.from({length:n+1},(_,i)=>path.getPointAtLength(len*i/n));
   const ink=el('path',{d,fill:'none',stroke:'#a7ffdc','stroke-width':10,'stroke-linecap':'round','stroke-linejoin':'round',class:'trace-ink',opacity:0,'stroke-dasharray':len+' '+(len+1),'stroke-dashoffset':len});
   group.append(ink);return{path,ink,len,n,points}
  });
  guide=el('circle',{r:6,fill:'#e9fff2',stroke:'#7de4c0','stroke-width':2});dot=el('circle',{r:8,fill:'#ffe6a5',stroke:'#f5ffef','stroke-width':1.4});group.append(guide,dot);
  step=index=0;started=false;shown=true;position(dot,tracks[0].points[0]);position(guide,tracks[0].points[0]);startTime=performance.now();status.textContent='Trace from the glowing start point';frame=requestAnimationFrame(animate);return true
 }
 function position(node,p){node.setAttribute('cx',p.x);node.setAttribute('cy',p.y)}
 function animate(t){if(!shown||index>=tracks.length)return;const tr=tracks[index];position(dot,tr.points[step]);const n=started?Math.min(tr.n,step+Math.max(1,Math.floor((t%650)/110))):Math.min(tr.n,Math.floor(((Math.max(0,t-startTime))%Math.max(1000,tr.len*13))/Math.max(1000,tr.len*13)*tr.n));position(guide,tr.points[n]);frame=requestAnimationFrame(animate)}
 function local(e){const m=svg.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null}
 function advance(p){
  const tr=tracks[index];if(!shown||!tr)return false;
  const near=q=>Math.hypot(p.x-q.x,p.y-q.y);
  if(tr.n===1){if(near(tr.points[0])<=20){finishStroke();return true}return false}
  let next=step;
  // A bounded forward window prevents jumping from the start to the end
  // of a loop; interpolated finger movement keeps quick traces responsive.
  for(let j=step+1;j<=Math.min(tr.n,step+6);j++){if(near(tr.points[j])<=13&&near(tr.points[step])<=22)next=j;else if(j>step+1)break}
  if(next!==step){step=next;tr.ink.setAttribute('opacity',1);tr.ink.setAttribute('stroke-dashoffset',Math.max(0,tr.len*(1-step/tr.n)));if(step===tr.n){finishStroke();return true}}
  return false
 }
 function finishStroke(){
  const tr=tracks[index];tr.ink.setAttribute('opacity','1');tr.ink.setAttribute('stroke-dashoffset','0');index++;step=0;started=false;startTime=performance.now();pointer=null;prev=null;
  if(index===tracks.length){shell.classList.add('done');guide.setAttribute('opacity',0);dot.setAttribute('opacity',0);status.textContent='Well done!';cancelAnimationFrame(frame);timer=setTimeout(()=>{if(shown){stop();onComplete()}},530)}
  else status.textContent='Trace the next stroke';
 }
 svg.addEventListener('pointerdown',e=>{if(!shown||index>=tracks.length||pointer!==null)return;const p=local(e);if(!p)return;const tr=tracks[index];if(Math.hypot(p.x-tr.points[step].x,p.y-tr.points[step].y)>24)return;e.preventDefault();pointer=e.pointerId;prev=p;started=true;svg.setPointerCapture(e.pointerId);if(tr.n===1)advance(p)});
 svg.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!prev)return;e.preventDefault();const p=local(e);if(!p)return;const old=prev,n=Math.max(1,Math.ceil(Math.hypot(p.x-old.x,p.y-old.y)/5));for(let i=1;i<=n&&pointer===e.pointerId;i++){advance({x:old.x+(p.x-old.x)*i/n,y:old.y+(p.y-old.y)*i/n})}if(pointer===e.pointerId)prev=p});
 function lift(e){if(pointer===e.pointerId){pointer=null;prev=null;started=false;startTime=performance.now()}}
 svg.addEventListener('pointerup',lift);svg.addEventListener('pointercancel',lift);svg.addEventListener('lostpointercapture',lift);
 return{show:setup,hide:stop};
}
