// Phonics Genius — adapted from students/bunny-fox/spelling/index.html (Worlds Beyond).
// Reuses its choice-orbs, parabolic jumping, scrolling platform renderer, parallax
// scenery and published Bunny Fox animations through the shared Sprite Studio runtime.
// This is a standalone local practice mode: no assignment, reward, login or student APIs.
const BUNNY = '/students/phonics-genius/bunny-fox.png';
const VALLEY = '/students/bunny-fox/opening-green-valley.webp';

const CSS = `
.pg-run{width:100%;max-width:1120px;margin-inline:auto;--pg-orb-size:clamp(58px,9vw,94px);font-family:inherit;color:#274740}
.pg-run *{box-sizing:border-box}
.pg-run h2,.pg-run p{margin:0}
.pg-run-top{display:flex;align-items:center;gap:10px;padding:8px 4px 12px;justify-content:space-between;flex-wrap:wrap}
.pg-run-guide{display:flex;gap:8px;align-items:center;min-width:0}
.pg-run-guide img{display:block;width:48px;height:48px;object-fit:contain;filter:drop-shadow(0 3px 2px #29443722)}
.pg-run-guide h2{font-size:clamp(18px,4vw,25px);line-height:1.18;font-weight:800;white-space:nowrap;color:#174940}
.pg-run-switch{display:inline-flex;align-items:center;justify-content:center;gap:5px;border:1px solid #a4d7bd;border-radius:15px;padding:7px 10px;min-height:42px;background:#eafff0;color:#245e4c;font:inherit;font-weight:800;font-size:clamp(12px,3vw,15px);white-space:nowrap;cursor:pointer}.pg-run-switch[aria-pressed=true]{background:#fff4c0;border-color:#e3c76b}.pg-run-switch[hidden]{display:none}
.pg-run-guide small{display:block;font-weight:650;font-size:clamp(11px,2.7vw,15px);color:#526f62;margin-top:3px}
.pg-run-progress{display:flex;gap:4px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.pg-run-progress i{display:block;width:clamp(12px,3.5vw,23px);height:clamp(12px,3.5vw,23px);font-style:normal;font-size:clamp(11px,2.7vw,17px);line-height:1;display:grid;place-items:center;color:#d0dfd2;background:#f1f8e9;border-radius:50%;box-shadow:inset 0 0 0 1px #c0d4ba}
.pg-run-progress i.filled{background:#ffdf69;color:#8e6111;box-shadow:0 0 0 1px #ffc53a,0 0 6px #ffca68}
.pg-run-field{position:relative;isolation:isolate;overflow:hidden;border-radius:24px;width:100%;height:clamp(300px,60vh,560px);min-height:280px;background:linear-gradient(#9de6ef,#e8f8c7);box-shadow:0 8px 0 #a0d7bf;touch-action:manipulation;user-select:none}
.pg-run-bg{position:absolute;inset:0;background-image:linear-gradient(#e6fff322 15%,#dfffda50 80%,#a2d8a2cc 100%), url('${VALLEY}');background-size:cover;background-position:center;opacity:.88;z-index:0}
.pg-run-scene{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none}
.pg-run-orbs{position:absolute;inset:0;z-index:3;pointer-events:none}
.pg-run-orb{position:absolute;transform:translate(-50%,0);width:var(--pg-orb-size);aspect-ratio:1;padding:0;display:grid;place-items:center;border-radius:50%;border:2px solid #e8ffffe0;cursor:pointer;pointer-events:auto;font-family:inherit;font-weight:800;font-size:clamp(30px,6vw,49px);line-height:1;background:radial-gradient(circle at 30% 23%,#faffff 0%,#baf9ef 13%,#63c5dc 42%,#315b9c 78%,#192d62 100%);color:white;text-shadow:0 2px 5px #15345b;box-shadow:inset 0 0 13px #d5ffff,0 0 15px #75e9ff99,0 0 32px #75e9ff44;transition:filter .18s,opacity .15s}
.pg-run-orb:focus-visible{outline:4px solid #ffd65e;outline-offset:4px}
.pg-run-orb[disabled]{cursor:default;pointer-events:none}
.pg-run-orb.good{background:radial-gradient(circle at 31% 24%,#fffde4,#ffdb65 35%,#e59f43 90%);color:#63471c;border:2px solid #fffbd0;text-shadow:none;box-shadow:inset 0 0 16px #fff2a8,0 0 30px #ffca69}
.pg-run-orb.bad{background:radial-gradient(circle at 30% 24%,#fff1c4,#fdba89 40%,#d18975 90%);filter:saturate(.9);box-shadow:0 0 12px #fff3b588}
.pg-run-orb.arrive{animation:pg-run-materialize .4s cubic-bezier(.18,.8,.3,1) both}
@keyframes pg-run-materialize{0%{opacity:0;transform:translate(-50%,0) scale(.25);filter:brightness(2.8)}65%{opacity:1;transform:translate(-50%,0) scale(1.12)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}
.pg-run-avatar{position:absolute;z-index:4;width:clamp(52px,8vw,84px);height:auto;aspect-ratio:1;transform:translate(-50%,-100%);pointer-events:none;filter:drop-shadow(0 3px 2px #2a4c6440);overflow:visible}
.pg-run-avatar svg,.pg-run-avatar img{width:100%;height:100%;display:block;object-fit:contain}
.pg-run-player-fallback{object-position:bottom center}
.pg-run-listen{position:absolute;z-index:5;top:14px;left:50%;transform:translateX(-50%);width:min(85%,250px);display:grid;grid-template-columns:auto 1fr;align-items:center;justify-content:center;gap:9px;border:0;border-radius:999px;padding:9px 17px;background:#fff5bc;color:#584c21;box-shadow:0 5px 0 #d6bb55,0 7px 12px #244d3838;font:inherit;font-size:clamp(15px,3vw,19px);font-weight:800;cursor:pointer;touch-action:manipulation}
.pg-run-listen .sound{font-size:1.45em;line-height:1.4;white-space:nowrap}
.pg-run-listen:active{transform:translate(-50%,4px);box-shadow:0 1px 0 #d6bb55}
.pg-run-listen[aria-busy=true] .sound{animation:pg-run-hear .65s alternate infinite}
@keyframes pg-run-hear{to{transform:scale(1.16)}}
.pg-run-tip{position:absolute;z-index:5;bottom:14px;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;background:#ffffffed;border-radius:999px;color:#234d41;padding:9px 15px;text-align:center;box-shadow:0 2px 12px #1d423d33;font-weight:750;font-size:clamp(13px,3.2vw,18px);pointer-events:none}
.pg-run-tip.good{color:#32612b;background:#f8ffda}
.pg-run-tip.retry{color:#7b5129;background:#fff4d1}
.pg-run-gate{position:absolute;inset:0;z-index:7;background:#2b725b36;display:grid;place-content:center;text-align:center;padding:20px;backdrop-filter:blur(3px)}
.pg-run-gate[hidden]{display:none!important}
.pg-run-gate button{font:inherit;border:0;border-radius:32px;padding:17px 25px;background:#fff4c0;box-shadow:0 7px 0 #ddbc5c,0 10px 25px #2c51475a;color:#575021;font-weight:850;font-size:clamp(20px,5vw,30px);cursor:pointer}
.pg-run-gate button span{font-size:1.4em;vertical-align:middle}
.pg-run-finish{border-radius:22px;padding:24px;background:#fffbea;color:#366347;box-shadow:0 5px 0 #dfce7e;font-size:clamp(21px,5vw,34px);font-weight:850}
@media(max-width:600px) and (orientation:portrait){.pg-run-field{height:clamp(340px,57vh,460px);border-radius:18px}.pg-run-top{padding-top:0}.pg-run-guide img{width:42px;height:42px}}
@media(max-height:560px) and (orientation:landscape){.pg-run-field{height:clamp(255px,66vh,390px);min-height:255px}.pg-run-top{padding:0 4px 7px}.pg-run-guide img{width:38px;height:38px}.pg-run-listen{top:8px;padding:4px 15px}.pg-run-tip{bottom:8px;padding:5px 12px}.pg-run{--pg-orb-size:clamp(54px,8.5vw,74px)}}
@media(prefers-reduced-motion:reduce){.pg-run-orb.arrive,.pg-run-listen[aria-busy=true] .sound{animation:none}}
`;

const rand = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, t) => a + (b - a) * t;
const shuffle = values => {
  const out = [...values];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
};
const uniqueLetters = values => [...new Set((values || []).map(c=>String(c).toLowerCase()).filter(c=>/^[a-z]$/.test(c)))];

// Sprite Studio decoding/geometry mirrors the live Worlds Beyond spelling runner.
// A static copy of the game's original Bunny Fox sprite remains visible if the guest
// API is unavailable. The user's Me Designer avatar, when supplied, becomes the player.
function visibleBounds(frame) {
  const { width:w,height:h }=frame, data=frame.getContext('2d').getImageData(0,0,w,h).data;
  let l=w,r=0,t=h,b=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>100){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
  return r>=l&&b>=t?{l,r,t,b}:{l:0,r:w-1,t:0,b:h-1};
}
async function loadBunny(signal){
  const runtime=await import('/students/sprite-studio/runtime.js');
  const res=await fetch('/api/sprite-studio?character_id=bunny-fox&variant=side-view',{signal});
  if(!res.ok)throw new Error('Sprite Studio unavailable');
  const body=await res.json(), clips={};
  if(!Array.isArray(body.rows))throw new Error('No Bunny Fox sprites');
  const names=['idle','hop','jump','jump-takeoff','jump-rise','jump-fall','jump-land'];
  await Promise.allSettled(names.map(async name=>{
    const row=body.rows.filter(x=>x.animation===name&&x.status==='published').sort((a,b)=>Number(b.id)-Number(a.id))[0];
    if(!row||signal.aborted)return;
    const clip=await runtime.decode(Array.isArray(row.sequence)&&row.sheet?row:await runtime.revision(row.id));
    clips[name]={...clip,boxes:clip.frames.map(visibleBounds)};
  }));
  if(signal.aborted||!clips.idle)throw new Error('Bunny Fox idle not loaded');
  return {clips,frameAt:runtime.frameAt};
}

export function mountRunner(root,ctx){
  if(!root)throw new Error('Letter Runner requires a screen.');
  const letters=uniqueLetters(ctx.letters);
  if(!letters.length)throw new Error('No letters to practise.');
  const previousLetters=uniqueLetters(ctx.previousLetters||ctx.learnedLetters||[]).filter(c=>!letters.includes(c));
  const first=[...letters], second=shuffle(letters);
  if(second.length>1&&second[0]===first.at(-1))second.push(second.shift());
  const rounds=[...first,...second];
  const scope=document.createElement('section');scope.className='pg-run';
  scope.innerHTML=`<style>${CSS}</style>
    <div class="pg-run-top"><div class="pg-run-guide"><img alt="Bunny Fox" src="${BUNNY}"><div><h2>Letter Runner</h2><small>Listen &amp; jump!</small></div></div><button class="pg-run-switch" type="button" aria-pressed="false" aria-label="Switch player to Me" hidden>👤 Me</button><div class="pg-run-progress" role="progressbar" aria-label="Letters collected" aria-valuemin="0" aria-valuemax="${rounds.length}" aria-valuenow="0"></div></div>
    <div class="pg-run-field" aria-label="Letter Runner game">
      <div class="pg-run-bg"></div><canvas class="pg-run-scene" aria-hidden="true"></canvas>
      <div class="pg-run-orbs" aria-label="Letter choices"></div><div class="pg-run-avatar" aria-hidden="true"></div>
      <button type="button" class="pg-run-listen" aria-label="Hear the letter sound again"><span class="sound">🔊</span><span>Listen again</span></button>
      <p class="pg-run-tip" aria-live="polite">Listen, then tap an orb!</p>
      <div class="pg-run-gate"><button type="button" aria-label="Start and hear the first sound"><span>▶</span>&nbsp; Let's jump!</button></div>
    </div>`;
  root.replaceChildren(scope);
  const $=s=>scope.querySelector(s), field=$('.pg-run-field'), canvas=$('.pg-run-scene'), g=canvas.getContext('2d');
  const bg=$('.pg-run-bg'), avatar=$('.pg-run-avatar'), orbs=$('.pg-run-orbs'), listen=$('.pg-run-listen'), tip=$('.pg-run-tip'), gate=$('.pg-run-gate'), progress=$('.pg-run-progress'), skinSwitch=$('.pg-run-switch');
  const reduced=Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const abort=new AbortController();
  let disposed=false,started=false,done=false,busy=false,frame=0,prev=0,clock=0,index=0,cam=0,W=900,H=540;
  let px=135,py=340,origin={x:px,y:py,w:160},choices=[],history=[],jump=null,sparks=[],pose='idle',poseTime=0,sprites=null;
  let viewportWidth=900,orbCSS=70,heroCSS=68,resizeObserver=null,soundToken=0,audioPending=Promise.resolve(),promptTimer=0,delayTimer=0;
  // Saved Me Designer data is local to this profile; this game never writes it.
  let customAvatar=false,customContent=null;
  try{
    if(ctx.profile?.avatar&&typeof ctx.renderAvatar==='function'){
      const rendered=ctx.renderAvatar(ctx.profile.avatar);
      if(typeof rendered==='string'&&rendered.trim())customContent=rendered;
      else if(rendered?.nodeType)customContent=rendered;
    }
  }catch{}
  function renderPlayer(){
    if(customAvatar&&customContent){
      if(typeof customContent==='string')avatar.innerHTML=customContent;
      else avatar.replaceChildren(customContent.cloneNode(true));
    }else avatar.innerHTML=`<img class="pg-run-player-fallback" src="${BUNNY}" alt="">`;
    skinSwitch.setAttribute('aria-pressed',String(customAvatar));
    skinSwitch.setAttribute('aria-label',customAvatar?'Switch player to Bunny Fox':'Switch player to Me');
    skinSwitch.textContent=customAvatar?'🦊 Bunny Fox':'👤 Me';
    syncDOM();
  }
  if(customContent)skinSwitch.hidden=false;
  skinSwitch.addEventListener('click',()=>{if(!disposed&&customContent){customAvatar=!customAvatar;renderPlayer();}});
  renderPlayer();
  const setPose=p=>{if(pose!==p){pose=p;poseTime=0;}};
  const cssPx=x=>x/viewportWidth*W;
  function resize(){
    const rect=field.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const oldH=H;viewportWidth=rect.width;H=W*rect.height/rect.width;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
    const orbSample=orbs.querySelector('button');
    orbCSS=orbSample?.getBoundingClientRect().width||clamp(rect.width*.09,58,94);
    heroCSS=avatar.getBoundingClientRect().width||clamp(rect.width*.08,52,84);
    // Normalize existing y positions on rotation/resizing; active motion cannot
    // miss its destination or get stuck after an orientation change.
    if(oldH!==H&&oldH>0){
      const f=H/oldH;
      py*=f;origin.y*=f;
      history.forEach(p=>p.y*=f);
      choices.forEach(p=>p.y*=f);
      sparks.forEach(p=>{p.y*=f;p.vy*=f;});
      if(jump){jump.from.y*=f;jump.to.y*=f;jump.gravity*=f;jump.v*=f;}
    }
    if(!started){py=H*.70;origin.y=py;}
    syncDOM();
  }
  function info(message,kind=''){
    tip.textContent=message;tip.className='pg-run-tip'+(kind?' '+kind:'');
  }
  function updateProgress(){
    progress.replaceChildren(...rounds.map((_,i)=>{
      const star=document.createElement('i');star.textContent=i<index?'★':'☆';star.className=i<index?'filled':'';star.setAttribute('aria-hidden','true');return star;
    }));
    progress.setAttribute('aria-valuenow',String(index));
  }
  function syncDOM(){
    for(const p of choices){
      p.button.style.left=((p.x-cam)/W*100)+'%';p.button.style.top=(p.y/H*100)+'%';
    }
    avatar.style.left=((px-cam)/W*100)+'%';avatar.style.top=(py/H*100)+'%';
    avatar.style.visibility=(!customAvatar&&sprites?.clips?.idle)?'hidden':'visible';
    bg.style.backgroundPosition=`${50+Math.sin(cam*.001)*7}% center`;
  }

  function hear(target=rounds[index],withGuide=false) {
    if(disposed||done||!started||!target)return Promise.resolve();
    const token=++soundToken;listen.setAttribute('aria-busy','true');
    const p=(async()=>{
      try{
        if(withGuide&&typeof ctx.say==='function'){
          await Promise.resolve(ctx.say('Listen. Jump to the letter.'));
          if(disposed||done||token!==soundToken)return;
        }
        await Promise.resolve(ctx.play(target));
      }catch{
        if(!disposed&&token===soundToken)info('Tap the speaker to hear it again.');
      }finally{
        if(!disposed&&token===soundToken)listen.setAttribute('aria-busy','false');
      }
    })();
    // Never wait forever on a source whose network callback was interrupted.
    // The replay button stays available even if a browser rejects autoplay.
    audioPending=Promise.race([p,new Promise(resolve=>{
      setTimeout(resolve,3500);
    })]);
    return audioPending;
  }
  function newChoices(){
    if(disposed||done)return;
    const correct=rounds[index],count=Math.min(index<2?2:index<5?3:4,letters.length+previousLetters.length);
    // Prefer previously introduced letters and learned letters from earlier worlds.
    // Increase distractors as listening confidence grows; never use a surprise
    // letter from another, unlearned course world.
    const introduced=uniqueLetters([...rounds.slice(0,index+1),...previousLetters]).filter(c=>c!==correct);
    const rest=shuffle(letters.filter(c=>c!==correct&&!introduced.includes(c)));
    const pool=[...shuffle(introduced),...rest];
    const set=shuffle([correct,...pool.slice(0,Math.max(0,count-1))]);
    const positions=count<=1?[.58]:count===2?[.33,.67]:count===3?[.24,.47,.70]:[.13,.32,.51,.70];
    // All orbs fit in the viewport and are large enough to tap. On narrow phones
    // four choices occupy staggered rows, so targets never overlap.
    const top=[.38,.58,.43,.63];
    cam=Math.max(0,origin.x-W*.15);
    choices=set.map((c,i)=>{
      const b=document.createElement('button');b.type='button';b.className='pg-run-orb arrive';
      b.style.animationDelay=(reduced?0:i*60)+'ms';
      b.textContent=index>=letters.length?c.toUpperCase():c;
      b.setAttribute('aria-label','Jump to '+b.textContent);
      b.addEventListener('animationend',()=>{b.classList.remove('arrive');b.style.animationDelay='';},{once:true});
      b.addEventListener('click',()=>choose(i));
      const offset=0;
      return {c,correct:c===correct,x:origin.x+W*(positions[i]+offset),y:H*top[i],w:cssPx(orbCSS),button:b};
    });
    orbs.replaceChildren(...choices.map(c=>c.button));busy=false;syncDOM();updateProgress();
    info('Listen, then tap an orb!');
  }
  function setDisabled(value){choices.forEach(p=>{p.button.disabled=value;});}
  // Exact Worlds Beyond parabolic flight calculation with a child's forgiving,
  // shorter jump, adjusted for the available field size.
  function arc(from,to,onEnd){
    const dx=to.x-from.x,dy=to.y-from.y,gravity=H*2.9;
    const apex=Math.min(from.y,to.y)-clamp(H*.11,58,140);
    const v=-Math.sqrt(Math.max(0,2*gravity*(from.y-apex)));
    const flight=(-v+Math.sqrt(Math.max(0,v*v+2*gravity*dy)))/gravity;
    jump={from:{x:from.x,y:from.y},to:{x:to.x,y:to.y},dx,gravity,v,flight:Math.max(.12,flight),t:0,onEnd};
    setPose('jump-takeoff');
  }
  function burst(x,y){
    for(let i=0;i<26;i++){const a=Math.random()*Math.PI*2,v=40+Math.random()*190;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45+Math.random()*.5});}
  }
  function finish(){
    if(disposed||done)return;
    done=true;busy=true;index=rounds.length;updateProgress();setDisabled(true);
    listen.disabled=true;listen.setAttribute('aria-busy','false');
    info('You collected every sound!','good');
    gate.replaceChildren();const finishBox=document.createElement('div');finishBox.className='pg-run-finish';finishBox.textContent='🌟 You did it! 🌟';gate.append(finishBox);gate.hidden=false;
    // Parent owns local progression and the completion screen. Report once.
    delayTimer=setTimeout(()=>{if(!disposed)ctx.complete();},reduced?50:850);
  }
  function choose(i){
    if(disposed||done||busy||!started||!choices[i])return;
    const p=choices[i];busy=true;setDisabled(true);info('Jump!');
    const from={...origin};
    arc(from,p,()=>{
      if(disposed)return;
      if(p.correct){
        p.button.classList.remove('bad');p.button.classList.add('good');burst(p.x,p.y+cssPx(orbCSS)*.37);
        history.push({...origin});origin={x:p.x,y:p.y,w:p.w,orb:true,gold:true};px=origin.x;py=origin.y;
        index++;updateProgress();info('⭐ Fantastic!','good');
        if(index>=rounds.length){finish();return;}
        const finishedAudio=audioPending;
        delayTimer=setTimeout(async()=>{
          await finishedAudio;
          if(disposed||done)return;
          newChoices();
          // Each new prompt follows the previous recording, not over it.
          void hear();
        },reduced?60:520);
      }else{
        p.button.classList.add('bad');info('That’s okay! Try again.','retry');
        // No falling, lives, resetting or timers. The same prompt stays active.
        arc(p,from,()=>{
          if(disposed||done)return;
          p.button.classList.remove('bad');px=origin.x;py=origin.y;cam=Math.max(0,origin.x-W*.15);
          busy=false;setDisabled(false);info('Listen and try again!','retry');
          void audioPending.then(()=>{if(!disposed&&!busy&&!done)void hear();});
        });
      }
    });
  }

  function poly(points,fill){
    g.fillStyle=fill;g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y);}
    g.closePath();g.fill();
  }
  // Original spelling landscape's deterministic mountain layers, retinted to
  // match Bunny Fox's Garden, with the published green valley artwork behind.
  function layer(speed,base,span,colors){
    const off=cam*speed,first=Math.floor(off/span)-1;
    for(let i=first;i<first+Math.ceil(W/span)+3;i++){
      const x=i*span-off,h=50+rand(i+span)*110;
      poly([[x,base],[x+span*.15,base-h*.65],[x+span*.32,base-h],[x+span*.7,base-h*.8],[x+span,base],[x+span,H+40],[x,H+40]],colors[0]);
      poly([[x+span*.32,base-h],[x+span*.7,base-h*.8],[x+span*.58,base],[x+span*.15,base-h*.65]],colors[1]);
    }
  }
  function landscape(){
    g.clearRect(0,0,W,H);
    g.save();g.globalAlpha=.76;
    layer(.13,H*.82,240,['#74c39e','#a1deac']);
    layer(.27,H*.91,260,['#48ad83','#6bc49b']);
    layer(.45,H*.99,330,['#26906c','#51b78f']);
    g.restore();
    for(let i=0;i<13;i++){
      const y=H*(.10+rand(i+91)*.69)+Math.sin(clock*.7+i)*7,x=((rand(i+23)*W-cam*.18+clock*3)%W+W)%W;
      g.globalAlpha=.35;g.fillStyle='#fff6b5';g.beginPath();g.arc(x,y,2.5+rand(i+101)*2,0,Math.PI*2);g.fill();g.globalAlpha=1;
    }
  }
  function platform(p){
    const x=p.x-cam-p.w/2,y=p.y,w=p.w;
    if(x+w<0||x>W)return;
    // Floating garden platform geometry adapted from Worlds Beyond.
    poly([[x,y],[x+w,y],[x+w-8,y+18],[x+w*.72,y+32],[x+w*.38,y+41],[x+7,y+23]],'#477a6b');
    poly([[x+w*.38,y+7],[x+w,y],[x+w-8,y+18],[x+w*.72,y+32],[x+w*.38,y+41]],'#315b54');
    poly([[x-3,y-5],[x+w+4,y-5],[x+w,y+6],[x+5,y+8]],'#8bd464');
    g.fillStyle='#f0f9ac';g.fillRect(x+9,y-5,w-18,3);
    for(let j=0;j<6;j++){
      const xx=x+12+j*(w-24)/5;g.strokeStyle='#a6ec7b';g.lineWidth=3;g.beginPath();g.moveTo(xx,y-6);g.lineTo(xx-3,y-11-rand(p.x+j)*5);g.stroke();
    }
    g.fillStyle='#ffec9e';g.beginPath();g.arc(x+w*.23,y-11,5,0,Math.PI*2);g.fill();
  }
  function orbBase(p){
    const x=p.x-cam,r=cssPx(orbCSS)*.5,y=p.y+r;
    if(x+r<0||x-r>W)return;
    g.save();g.shadowColor='#ffcf55';g.shadowBlur=30;
    const glow=g.createRadialGradient(x-r*.3,y-r*.4,2,x,y,r);glow.addColorStop(0,'#fffbdc');glow.addColorStop(.4,'#ffda65ee');glow.addColorStop(1,'#e9a52a99');
    g.fillStyle=glow;g.strokeStyle='#fff1ad';g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.stroke();
    g.fillStyle='#fff7c9';g.font=`bold ${r*.95}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText('★',x,y+1);g.restore();
  }
  function sparkle(dt){
    for(const p of sparks){
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=65*dt;
      g.save();g.globalAlpha=Math.max(0,Math.min(1,p.life*2));g.translate(p.x-cam,p.y);g.fillStyle='#fff2a2';g.shadowColor='#ffda77';g.shadowBlur=12;
      g.beginPath();g.moveTo(0,-7);g.lineTo(2,-2);g.lineTo(7,0);g.lineTo(2,2);g.lineTo(0,7);g.lineTo(-2,2);g.lineTo(-7,0);g.lineTo(-2,-2);g.closePath();g.fill();g.restore();
    }
    sparks=sparks.filter(p=>p.life>0);
  }
  function drawBunny(){
    if(customAvatar||!sprites?.clips?.idle)return;
    const a=sprites.clips[pose]||(pose==='idle'?sprites.clips.idle:(sprites.clips.hop||sprites.clips.jump||sprites.clips.idle));
    const f=sprites.frameAt(a,poseTime),b=a.boxes[a.frames.indexOf(f)];if(!b)return;
    const s=cssPx(heroCSS)/Math.max(1,b.b-b.t+1);
    g.save();g.translate(px-cam,py-2);g.scale(s,s);g.imageSmoothingEnabled=true;g.drawImage(f,-(b.l+b.r+1)/2,-b.b-1);g.restore();
  }
  function tick(t){
    if(disposed)return;
    const dt=Math.min(.055,(t-(prev||t))/1000);prev=t;clock+=dt;poseTime+=dt;
    if(jump){
      const j=jump;j.t=Math.min(j.flight,j.t+dt);
      const f=j.t/j.flight;
      px=j.from.x+j.dx*f;py=j.from.y+j.v*j.t+.5*j.gravity*j.t*j.t;
      setPose(j.t<.12?'jump-takeoff':j.flight-j.t<.12?'jump-land':j.v+j.gravity*j.t<0?'jump-rise':'jump-fall');
      if(j.t>=j.flight){px=j.to.x;py=j.to.y;jump=null;setPose('idle');j.onEnd();}
    }
    cam=smooth(cam,Math.max(0,px-W*.15),1-Math.exp(-dt*7.5));
    if(g){
      g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      landscape();for(const p of history.slice(-10))p.orb?orbBase(p):platform(p);origin.orb?orbBase(origin):platform(origin);
      sparkle(dt);drawBunny();
    }
    syncDOM();frame=requestAnimationFrame(tick);
  }
  const onListen=()=>{if(!started||done)return;void hear();};
  listen.addEventListener('click',onListen);
  gate.querySelector('button').addEventListener('click',()=>{
    if(disposed||started)return;
    started=true;gate.hidden=true;newChoices();
    // The first interaction unlocks the existing audio playback hook.
    void hear(rounds[0],true);
  });
  const onKey=e=>{
    if(disposed||done||e.target?.matches?.('input,textarea,select,[contenteditable=true]')||!scope.isConnected)return;
    if(!started){if(e.target?.closest?.('button'))return;if(e.key==='Enter'||e.key===' '){gate.querySelector('button')?.click();e.preventDefault();}return;}
    if(e.key===' '){if(e.target?.closest?.('button'))return;e.preventDefault();onListen();return;}
    if(/^[1-4]$/.test(e.key)){e.preventDefault();choose(Number(e.key)-1);return;}
    if(/^[a-z]$/i.test(e.key)){const i=choices.findIndex(c=>c.c===e.key.toLowerCase());if(i>=0)choose(i);}
  };
  document.addEventListener('keydown',onKey);
  if(typeof ResizeObserver==='function'){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(field);}else window.addEventListener('resize',resize);
  resize();updateProgress();
  // Independent of avatar choice; load guest-facing shared published assets only.
  loadBunny(abort.signal).then(s=>{if(!disposed){sprites=s;syncDOM();}}).catch(()=>{});
  frame=requestAnimationFrame(tick);
  return function cleanup(){
    if(disposed)return;
    disposed=true;++soundToken;abort.abort();cancelAnimationFrame(frame);clearTimeout(delayTimer);clearTimeout(promptTimer);
    resizeObserver?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('keydown',onKey);listen.removeEventListener('click',onListen);
  };
}
