export function createWalk(field,runner,pan){
 const actor=field.querySelector('.actor'),bank=field.querySelector('.choices');
 field.classList.add('track','leap','forest-walk');
 const style=document.createElement('style');style.textContent='.forest-walk{touch-action:none}.forest-walk .actor{height:clamp(30px,8cqh,58px)!important;z-index:6;pointer-events:none}.forest-walk .choices .orb{width:clamp(42px,10cqh,68px);font-size:clamp(22px,5cqh,36px);translate:-50% -100%;z-index:7}.forest-ground{position:absolute;inset:0;pointer-events:none;z-index:1}.forest-walk .choices{z-index:7}.forest-walk .actor{z-index:8}';document.head.append(style);
 const canvas=document.createElement('canvas');canvas.className='forest-ground';field.prepend(canvas);const g=canvas.getContext('2d');
 let x=.18,target=x,cam=0,face=1,active=false,locked=false,resolve=null,points=[],last=0,W=1,H=1;
 const ground=z=>.79+.045*Math.sin(z*5)+.018*Math.sin(z*12);
 const resize=()=>{W=field.clientWidth;H=field.clientHeight;const d=Math.min(devicePixelRatio,1.5);canvas.width=W*d;canvas.height=H*d;g.setTransform(d,0,0,d,0,0)};new ResizeObserver(resize).observe(field);resize();
 function move(z){target=Math.max(.05,Math.min(30,z));return new Promise(r=>{resolve=r})}
 function input(e){if(!active||locked||e.target.closest('button'))return;const b=field.getBoundingClientRect();target=Math.max(.05,Math.min(30,cam+(e.clientX-b.left)/W))}
 field.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;field.setPointerCapture(e.pointerId);input(e)});field.addEventListener('pointermove',e=>{if(e.buttons||e.pressure>0)input(e)});
 function frame(t){const dt=Math.min(.05,(t-(last||t))/1000);last=t;const dx=target-x,walking=Math.abs(dx)>.008;if(walking){face=Math.sign(dx);x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*.48)}else if(resolve){const r=resolve;resolve=null;r()}cam+=(Math.max(0,x-.42)-cam)*Math.min(1,dt*6);pan(cam);
 g.clearRect(0,0,W,H);g.beginPath();g.moveTo(0,H);for(let i=0;i<=100;i++){const z=cam+i/100;g.lineTo(i/100*W,ground(z)*H)}g.lineTo(W,H);g.closePath();const grad=g.createLinearGradient(0,H*.72,0,H);grad.addColorStop(0,'#527b49');grad.addColorStop(.22,'#344f36');grad.addColorStop(1,'#202e30');g.fillStyle=grad;g.fill();g.beginPath();for(let i=0;i<=100;i++){const z=cam+i/100;g.lineTo(i/100*W,ground(z)*H)}g.strokeStyle='#a3c16a';g.lineWidth=5;g.stroke();
 actor.style.left=(x-cam)*100+'%';actor.style.top=ground(x)*100+'%';actor.style.scale=face+' 1';runner.frame(walking?'run':'idle',t/1000);points.forEach(p=>{p.el.style.left=(p.x-cam)*100+'%';p.el.style.top=ground(p.x)*100+'%'});requestAnimationFrame(frame)}requestAnimationFrame(frame);
 return {async enter(){active=true},layout(){points=[...bank.children].map((el,i)=>({el,x:x+.20+i*.19}))},async take(i,correct){locked=true;const p=points[i];if(!p){locked=false;return}await move(p.x);if(!correct){p.el.animate([{opacity:1,scale:1},{opacity:0,scale:1.5}],{duration:250,fill:'forwards'});await new Promise(r=>setTimeout(r,250))}locked=false},async advance(last){points=[];if(last){locked=true;await move(x+.4);locked=false}}}
}
