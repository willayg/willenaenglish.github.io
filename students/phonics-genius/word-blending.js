// Only reviewed spellings in the active/reference course are sounded out.
// Unknown words, irregular vowel spellings and multisyllabic words play whole.
import {letters,sounds} from './phonics.js?v=bridge-hunt1';
const shorts=new Set(('at bat cat hat mat pat rat sat tap cap gap lap map nap can fan man pan ran tan van cab dab jab lab mad bad sad pad tag bag rag wag jam ham dam yam an am and ant act black clap flag glad plant scab crab grasp splash scrub flat trap plan scan snap slap grab brat '+
'bed red led wed fed pet net jet wet bet get set let met ten men den hen pen leg peg beg web egg elf belt help kept felt left press step stem swell smell dress chest shell shed then '+
'sit hit pit fit bit kit lit pin bin fin win tin pig big dig wig fig rig lip tip dip rip sip hip zip kid lid hid kick lick pick sick tick ring sing king wing ping pink sink milk film lift limp slim grin spin slip skip flip trip swim twin twig clip grip drip brick stick thick quick chick chin chip ship thin this fish dish wish which '+
'pot dot hot cot lot dog fog log jog hog bog hop mop pop top cop fox box rock sock lock shop chop stop fog frog from crop prop drop spot flop blog clog cloth broth moth '+
'cup pup cut hut nut but tub cub rub bug hug mug jug rug dug tug sun run fun bun gun gum hum mud bud cud duck luck tuck suck much such brush rush crush drum plum jump stump lump bump thumb shut slug plug slug snug spun stun grunt trunk truck stuck struck buck bunk chunk drunk sprung slum strum scrub gruff puff muff buff puff stuff trump stump '+
'neck check peck lick sick pick kick rock dock lock sock duck truck stuck chat bat chat char thin this than that then with when which ship shop shock sham shed chin chop chip chest chimp stamp hand sand land band tent bent went sent rent dent nest rest best test west pest desk crisp grasp wasp risk mask task milk silk help felt belt lift shift gift soft loft raft draft craft act fact pact tact scrab scab shrimp sprint print spring string swing sting bring cling sling swish splash bench belch bunch lunch punch crunch munch tenths fifths song cod squid bulb').split(/\s+/));
 // Correct ambiguous/irregular items by exclusion rather than guessing.
for(const w of ['from','then','that','than','with','when','which','char','thumb','wasp','soft','loft','craft','raft','draft','grasp','chant','fifth','fifths','scrab'])shorts.delete(w);
const magicLists={
 a:'cake cape cane cave gate lake mate tape snake bake game tame pane date late rate save wave shape name same flame plane place face space brave grave chase lace race',
 i:'bike bite hide kite pine ride time fine line mine dime shine site side wide tide life five ripe wipe slide smile type',
 o:'bone code cone home hope nose note rope rose robe cope coke cove tone stone lone zone vote woke poke joke mole hole pole',
 u:'cube cute fuse mule tube tune rule June dune'
};
 // Soft c in face/place/race/chase and y in type need explicit mapping.
const magic=new Map();for(const [v,words] of Object.entries(magicLists))for(const w of words.toLowerCase().split(' '))magic.set(w,v);
const teamRules=[
 ['ai','long_a','rain sail train pain plain gain main chain brain drain grain snail wait bait tail fail mail nail rail'],
 ['ay','long_a','day stay play say pay way lay may ray tray clay'],
 ['ee','long_e','tree green sheep feet meet seed feed need weed deep keep peep beep sleep sweet street three free queen seen teen'],
 ['ea','long_e','sea eat leaf beach read team dream cream stream clean mean lean bean heat meat seat beat neat'],
 ['oa','long_o','boat coat road goat toad load soap float coast toast'],
 ['ow','long_o','snow grow show slow glow blow flow'],
 ['igh','long_i','night light right bright high fight sight tight might'],
 ['ie','long_i','pie tie lie die'],
 ['ue','vowel_extra_oo_long','blue glue clue true'],
 ['ew','vowel_extra_oo_long','new chew flew stew grew blew drew'],
 ['oo','vowel_extra_oo_short','book look cook foot good wood'],
 ['oo','vowel_extra_oo_long','moon soon food room pool spoon cool tool school'],
 ['aw','vowel_extra_aw','saw paw law claw'],
 ['o','long_o','cold hold told'],
 ['oi','vowel_extra_oi','coin join oil boil'],
 ['ou','vowel_extra_ou','out shout loud cloud'],
 ['ar','r_controlled_ar','car far jar star'],
 ['or','r_controlled_or','fork corn horn'],
 ['ir','r_controlled_er','bird girl'],
 ['ur','r_controlled_er','turn burn'],
 ['air','r_controlled_air','chair hair'],
 ['ear','r_controlled_ear','near hear']
];
const teams=new Map();for(const [graph,id,ws] of teamRules)for(const w of ws.split(' '))teams.set(w,{graph,id});
 // "read" can be past tense, "type" has y not i, "school" has irregular sch.
for(const w of ['read','school','new'])teams.delete(w);magic.set('type','y');
 // Existing examples with exact grapheme/sound exceptions.
const voicedS=new Set(['rose','nose','fuse']);
const softC=new Set(['face','place','race','space','lace']);
const voicedTH=new Set(['this','then','that','than','them']);
const knownGraphs={sh:'digraph_sh',ch:'digraph_ch',th:'digraph_th_voiceless',ng:'digraph_ng',ck:'consonant_k',qu:'letter_combo_qu',ph:'consonant_f',gg:'consonant_g',ss:'consonant_s',ll:'consonant_l',ff:'consonant_f',tt:'consonant_t',pp:'consonant_p',mm:'consonant_m',nn:'consonant_n'};
export function blendPlan(word){
 const w=String(word||'').toLowerCase();
 if(!/^[a-z]+$/.test(w)||!shorts.has(w)&&!magic.has(w)&&!teams.has(w))return null;
 const group=teams.get(w),mv=magic.get(w),longAt=mv?w.lastIndexOf(mv,w.length-2):-1,teamAt=group?w.indexOf(group.graph):-1;
 const result=[];
 for(let i=0;i<w.length;){
  let text=w[i],id=null,linked=false;
  if(mv&&i===w.length-1&&text==='e'){result.push({text,src:null,silent:true});i++;continue}
  if(group&&i===teamAt){text=group.graph;id=group.id}
  else if(mv&&i===longAt){id=mv==='u'&&['tube','tune','rule','dune','june'].includes(w)?'vowel_extra_oo_long':'long_'+(mv==='y'?'i':mv);linked=true}
  else if(knownGraphs[w.slice(i,i+2)]){text=w.slice(i,i+2);id=knownGraphs[text];if(text==='th'&&voicedTH.has(w))id='digraph_th_voiced'}
  else if(text==='n'&&w[i+1]==='k'){// /ŋ/ before /k/, not the ordinary /n/
   id='digraph_ng'
  }else if(text==='s'&&voicedS.has(w)){id='consonant_z'}
  else if(text==='c'&&softC.has(w)&&i===w.length-2){id='consonant_s'}
  else id=letters[text]?.id;
  const snd=sounds[id];if(!snd?.audio||snd.kind!=='isolated')return null;
  result.push({text,src:snd.audio,linked});
  i+=text.length;
 }
 if(mv&&longAt<0)return null;
 if(result.map(p=>p.text).join('')!==w||result.filter(x=>x.src).length<2)return null;
 return result
}
export function renderBlendWord(word){
 const span=document.createElement('span');span.className='phonics-blend-word';span.setAttribute('aria-hidden','true');
 const plan=blendPlan(word);
 if(plan){for(const unit of plan){const part=document.createElement('span');part.className='phonics-blend-unit'+(unit.silent?' silent-e':'');part.textContent=unit.text;span.append(part)}}
 else span.textContent=word;
 return span
}
function clearWord(el){if(!el)return;el.classList.remove('phonics-blending','phonics-blended');for(const n of el.children)n.classList.remove('phonics-lit')}
function paintWord(el,plan,i){if(!el)return;clearWord(el);if(i<0){el.classList.add('phonics-blended');return}el.classList.add('phonics-blending');el.children[i]?.classList.add('phonics-lit');if(plan[i]?.linked)el.children[plan.length-1]?.classList.add('phonics-lit')}
export function blendSteps(word,src,el,focus){
 const plan=blendPlan(word),parts=plan?.map((p,i)=>p.src?{src:p.src,el:focus,start:()=>paintWord(el,plan,i)}:null).filter(Boolean)||[];
 return [...parts,{src,el:focus,start:()=>paintWord(el,plan||[],-1)}]
}
export {clearWord as clearBlendWord};
// A separate reusable player for lesson overlays. Each tap cancels old clips,
// and refreshing/turning a page/skipping calls stop before changing the UI.
export function createLessonSpeaker(){
 const player=new Audio();player.preload='auto';player.playsInline=true;player.hidden=true;player.id='phonics-lesson-speech';player.dataset.status='idle';document.body.append(player);
 let token=0,finish=null,button=null,wordEl=null,clearTimer=0;
 function stop(){token++;finish?.(false);player.pause();clearTimeout(clearTimer);if(button){button.classList.remove('listening');button.setAttribute('aria-pressed','false')}clearWord(wordEl);button=wordEl=null;player.dataset.status='idle'}
 function clip(src){
  return new Promise(resolve=>{
   let timer;
   const done=ok=>{if(finish!==done)return;clearTimeout(timer);finish=null;player.onended=player.onerror=player.onplaying=null;if(!ok)player.pause();resolve(ok)};
   finish=done;player.dataset.clip=src.startsWith('data:')?'inline-audio':src;player.dataset.status='loading';
   timer=setTimeout(()=>done(false),12000);player.onplaying=()=>{player.dataset.status='playing';clearTimeout(timer);timer=setTimeout(()=>done(false),Math.max(4200,(player.duration||0)*1000+1000))};
   player.onended=()=>done(true);player.onerror=()=>done(false);player.src=src;
   try{player.play().catch(()=>done(false))}catch{done(false)}
  })
 }
 async function play(steps,el,wordSpan){
  stop();const run=token;button=el;wordEl=wordSpan;button?.classList.add('listening');button?.setAttribute('aria-pressed','true');
  for(let index=0;index<steps.length;index++){
   const step=steps[index];step.start?.();await clip(step.src);if(run!==token)return;
   if(index<steps.length-1)await new Promise(r=>setTimeout(r,115));if(run!==token)return
  }
  clearTimer=setTimeout(()=>{if(run===token)stop()},280)
 }
 function destroy(){stop();player.remove()}
 return {play,stop,destroy,player}
}
export const blendCss=`
.phonics-blend-word{display:inline-flex;align-items:baseline;justify-content:center;gap:0;white-space:nowrap;max-width:100%;line-height:1.12;transform-origin:center;transition:gap .18s,transform .16s}
.phonics-blend-word.phonics-blending{gap:.075em}
.phonics-blend-unit{display:inline-block;transition:color .1s,text-shadow .12s,transform .12s;white-space:nowrap}
.phonics-blending .phonics-blend-unit{opacity:.55}
.phonics-blending .phonics-blend-unit.phonics-lit{opacity:1;color:var(--lesson-accent,var(--skill-accent,#9df7cb));text-shadow:0 0 8px #d7fffcb3,0 0 14px var(--lesson-accent,var(--skill-accent,#9df7cb));transform:translateY(-.08em) scale(1.1)}
.phonics-blending .phonics-blend-unit.silent-e:not(.phonics-lit){opacity:.37}
.phonics-blended{color:var(--lesson-accent,var(--skill-accent,#9df7cb));text-shadow:0 0 11px #d7fffcb3;transform:scale(1.07)}
@media(prefers-reduced-motion:reduce){.phonics-blend-unit,.phonics-blended{transform:none!important;transition:none!important}}
`;
