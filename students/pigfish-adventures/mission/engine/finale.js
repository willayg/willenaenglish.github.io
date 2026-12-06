// Reusable scene celebration. Mission supplies cast, reward, dialogue, and presentation.
export async function celebrate({config,stage,cast,objectArt,characters,wait,say,animatePig,position,tone,valid,showCompletion}) {
 const layer=document.createElement('div');layer.className='finale-effects';layer.setAttribute('aria-hidden','true');stage.append(layer);stage.classList.add('celebrating');
 const recipient=cast.querySelector('[data-id="'+config.recipient+'"]');
 const add=(cls,art='',x,y)=>{const el=document.createElement('div');el.className=cls;el.innerHTML=art;if(x!==undefined)el.style.left=x+'%';if(y!==undefined)el.style.top=y+'%';layer.append(el);return el;};
 try{
  const gift=add('finale-gift',objectArt(config.reward),48,57);gift.style.setProperty('--gift-x',config.rewardX+'%');gift.style.setProperty('--gift-y',config.rewardY+'%');
  await wait(1250);if(!valid())return;
  gift.remove();if(recipient)recipient.classList.add('royal-cheer');
  const badge=document.createElement('div');badge.className='received-gift';badge.innerHTML=objectArt(config.reward);badge.style.left=config.rewardX+'%';badge.style.top=config.rewardY+'%';cast.append(badge);
  await say(config.thanks,config.recipient);if(!valid())return;
  for(const [i,id] of config.guests.entries()){const guest=add('finale-guest guest-'+i,characters[id],18+i*20,79);guest.dataset.castId=id;guest.style.setProperty('--delay',i*.18+'s');}
  for(let i=0;i<42;i++){const p=add('finale-confetti','',Math.random()*100,Math.random()*15);p.style.setProperty('--delay',(i%12)*.14+'s');p.style.setProperty('--duration',(2.4+(i%5)*.3)+'s');p.style.setProperty('--drift',((i%7)-3)*20+'px');p.style.background=['#f4ce79','#f0a8bf','#91d7bf','#9cd9f2','#f7ecd4'][i%5];}
  for(let i=0;i<12;i++){const star=add('finale-star','✦',10+i*7.3,24+(i%3)*13);star.style.setProperty('--delay',i*.12+'s');}
  position(42,48);for(const [i,f] of [392,494,587,784].entries())setTimeout(()=>{if(valid())tone(f,f,.24,'triangle');},i*150);
  const dance=animatePig('dance',2900);await say(config.celebration,'narrator');await dance;if(!valid())return;
  await say(config.closing,'narrator');if(!valid())return;
  showCompletion();
 }finally{layer.remove();if(valid()){stage.classList.remove('celebrating');recipient?.classList.remove('royal-cheer');}}
}
