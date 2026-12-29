// Original adaptive scores for the word-hunt worlds. Synthesized in the
// existing Bunny Fox WebAudio mixer; no streamed music files or generation.
// The five-note voicings stay deliberately wide enough for a phone speaker.
export const HUNT_BAR_SECONDS={tombs:4.5,alien:4.2,isles:4.8};
const mod=(v,n)=>((v%n)+n)%n, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Fairy Light Tombs: D as tonal centre, suspended/quartal/fifths first,
// gradually exposing F# and C# until D Ionian is unmistakable.
const FAIRY=[
 {name:'Open stone',chords:[
  [38,50,57,64,69],[43,50,57,62,67],[45,52,57,62,69],[38,50,57,64,71],
  [40,52,57,62,69],[43,55,62,69,74],[45,57,62,64,71],[38,50,57,64,74]],
  melody:[[74,76,81],[79,81,76],[76,74,69],[74,76,83],[76,81,79],[74,81,86],[83,81,76],[76,74,81]]},
 {name:'First fairy lanterns',chords:[
  [38,57,64,71,74],[43,55,62,69,71],[47,54,62,69,74],[45,57,62,64,71],
  [40,52,59,62,67],[43,55,62,66,74],[45,57,62,64,69],[38,50,57,64,74]],
  melody:[[74,76,81,83],[79,81,83,76],[78,74,81,78],[76,74,69,76],[76,79,83,81],[74,78,81,86],[83,81,76,74],[76,74,81,74]]},
 {name:'The chambers blossom',chords:[
  [38,57,66,69,76],[43,55,62,66,71],[47,54,62,69,74],[45,57,62,64,71],
  [40,52,59,62,67],[43,55,62,66,71],[45,57,61,64,67],[38,57,66,69,74]],
  melody:[[74,76,78,81,86],[79,81,83,78,76],[78,74,81,83,78],[76,74,69,71,76],[76,79,83,81,76],[74,78,81,83,86],[83,81,76,73,76],[78,76,74,81,74]]},
 {name:'D Ionian / dawn',chords:[
  [38,57,66,69,76],[43,55,62,66,71],[47,54,62,66,69],[45,57,61,64,67],
  [38,57,66,69,74],[40,52,59,62,67],[45,57,61,64,67],[38,57,66,69,74]],
  melody:[[74,76,78,81,86],[83,81,78,76,79],[78,81,83,86,81],[81,79,76,73,76],[78,76,74,81,86],[83,79,76,74,76],[81,79,76,73,76],[78,76,74,69,74]]}
];
// Alien Sporelands: A Lydian (#4 D#, C# and G#), modal borrowing into
// parallel A Dorian (C natural, D natural, F#), then A Aeolian.
// A small E7 cadence introduces G# only as a leading tone into A minor.
const ALIEN=[
 {name:'A Lydian / strange spores',chords:[
  [45,57,64,73,75],[45,59,66,71,78],[45,52,68,73,75],[47,59,66,68,75],
  [45,57,64,71,75],[52,59,68,71,75],[47,59,66,73,78],[45,57,64,73,75]],
  melody:[[69,71,75,76],[75,78,76,71],[76,80,75,73],[71,75,78,76],[69,71,75,81],[80,78,76,75],[71,73,78,75],[76,75,71,69]]},
 {name:'Lydian and parallel minor mixture',chords:[
  [45,57,64,73,75],[47,59,66,71,75],[45,57,60,64,66],[50,57,62,66,72],
  [45,57,60,64,71],[43,55,59,62,69],[47,59,62,66,69],[45,57,60,64,66]],
  melody:[[69,71,75,76],[75,78,76,71],[69,72,76,78],[74,76,78,72],[69,71,72,76],[74,79,76,71],[71,74,78,76],[78,76,72,69]]},
 {name:'A Dorian / living tendrils',chords:[
  [45,57,60,64,66],[50,57,62,66,72],[43,55,59,62,69],[47,59,62,66,69],
  [45,57,60,64,71],[50,57,62,66,72],[43,55,59,62,69],[45,57,60,64,66]],
  melody:[[69,71,72,76,78],[74,76,78,81,72],[71,74,79,76,74],[71,74,78,76,71],[69,72,76,79,76],[74,76,78,81,78],[79,76,74,71,72],[78,76,72,71,69]]},
 {name:'A minor / home',chords:[
  [45,57,60,64,71],[41,53,60,64,69],[50,57,62,65,72],[40,52,56,62,71],
  [45,57,60,64,69],[41,53,60,65,69],[40,52,56,62,71],[45,57,60,64,69]],
  melody:[[69,71,72,76,81],[77,76,72,69,72],[74,77,76,72,74],[71,76,74,68,71],[72,76,81,79,76],[77,76,72,69,72],[76,74,71,68,71],[72,76,69,71,69]]}
];

// Lost Isles: slow ocean swell, open F Mixolydian colours, then warm F
// major sixths as the last island rises. Five-note voicings leave room for speech.
const ISLES=[
 [[41,48,55,60,65],[39,46,53,60,62],[43,50,55,62,65],[41,48,55,60,65],[46,53,60,65,67],[43,50,55,60,62],[39,46,58,60,67],[41,48,55,60,65]],
 [[41,48,57,60,67],[46,53,60,62,65],[43,50,58,62,65],[48,55,60,65,69],[41,48,57,60,67],[38,45,53,60,65],[46,53,60,62,65],[48,55,58,64,67]],
 [[41,48,57,60,67],[46,53,62,65,69],[38,45,53,57,60],[48,55,60,64,67],[41,48,57,60,65],[43,50,58,62,67],[48,55,58,64,67],[41,48,57,60,65]],
 [[41,48,57,60,67],[46,53,62,65,69],[38,45,53,57,65],[48,55,60,64,67],[41,48,57,60,69],[46,53,62,65,67],[48,55,58,64,67],[41,48,57,60,65]]
];
const islesMelody=[[72,77,79,81],[74,77,72,70],[67,72,74,77],[76,72,69,65],[77,81,84,79],[74,77,81,76],[70,74,76,79],[81,77,72,77]];
function isles(t,index,stage,api){
 const {tone,music,air}=api,{chord:c,p,phase,k,duration:D}=huntBar('isles',stage,index);
 tone(music,t,c[0],D-.14,.060,'sine',null,.35,.75);
 for(let i=1;i<c.length;i++)tone(music,t+.12*i,c[i],D-.3-i*.09,.019+p*.006,'triangle',null,.50,.63);
 air?.(t,D-.2,.019,430,'bandpass',950,.50);
 let notes=islesMelody[k];for(let i=0;i<(phase===0?3:4);i++){let at=t+[.32,1.48,2.55,3.65][i],n=notes[i];if(phase===0&&n===81)n=79;glass(at,n,.38,.045+.019*p,api,phase>0);tone(music,at+.31,n,.18,.009,'sine',null,.02,.25)}
 let arp=phase<2?[.79,2.33,3.92]:[.45,1.05,1.65,2.25,2.85,3.45,4.05];
 arp.forEach((at,i)=>tone(music,t+at,c[[1,2,3,4,2,3,1][i]]+12,.22,.022+.012*p,'triangle',null,.014,.32));return c
}

export function huntBar(theme,stage,index){
 const alien=theme==='alien',s=clamp(Number(stage)||0,0,13),phase=s<4?0:s<7?1:s<11?2:3;
 // Final celebration begins on its tonic regardless of which earlier bar
 // was playing. Completion can reset the score's bar position via audio.js.
 const bank=(alien?ALIEN:FAIRY)[phase],k=mod(index,8);if(theme==='isles')return {chord:ISLES[phase][k],notes:islesMelody[k],phase,name:'Tidal light',s,p:s/13,k,duration:4.8};
 return {chord:bank.chords[k],notes:bank.melody[k],phase,name:bank.name,s,p:s/13,k,duration:HUNT_BAR_SECONDS[theme]||4.5}
}
function glass(t,n,d,v,{tone,music},warm=false){
 tone(music,t,n,d,v,'sine',null,.025,.35);
 tone(music,t+.011,n+12,d*.48,v*.17,'triangle',null,.013,.27);
 tone(music,t+.018,n+19,d*.23,v*.048,'sine',null,.009,.19);
 if(warm)tone(music,t+.29,n,d*.51,v*.17,'sine',null,.06,.47);
}
function fairy(t,index,stage,api){
 const {tone,music,air}=api,{chord:c,notes,p,s,phase,k,duration:D}=huntBar('tombs',stage,index);
 // Slow hovering bowed-glass pad: onset spacing leaves the fifths audible
 // as separate layers. Brightness and counterpoint grow with the lanterns.
 tone(music,t,c[0],D-.2,.059,'sine',null,.54,.81);
 tone(music,t+.17,c[1],D-.35,.026,'triangle',null,.48,.88);
 for(let i=2;i<5;i++){tone(music,t+.15*i,c[i],D-.26-i*.09,.019+.007*p,'sine',null,.65,.85);
  if(s>=8)tone(music,t+.21*i,c[i]+12,D-.65-i*.09,.005+.004*p,'sine',null,.78,.60)}
 air?.(t,D-.15,.009+.004*p,530,'bandpass',990,.8);
 const slots=phase===0?[.28,1.49,3.08]:phase===1?[.15,1.05,2.30,3.35]:[.14,.86,1.73,2.63,3.51];
 notes.slice(0,slots.length).forEach((n,i)=>glass(t+slots[i],n,i===notes.length-1?.76:.40,.045+.014*p,api,s>=5));
 // Soft harp-like notes, initially isolated, then a flowing arpeggio.
 const arp=s<4?[.62,2.35]:s<8?[.55,1.66,2.82,3.81]:[.47,1.02,1.59,2.18,2.75,3.30,3.86];
 arp.forEach((at,i)=>{const n=c[[1,2,3,4,2,3,1][i]]+(i%3===2?12:0);tone(music,t+at,n,.21,.024+.009*p,'triangle',null,.008,.30);tone(music,t+at+.012,n+12,.08,.007,'sine',null,.004,.17)});
 if(s>=10){const n=c[k%2?2:3]+12;tone(music,t+2.12,n,.92,.017,'sine',null,.19,.48,5)}
 return c;
}
function alien(t,index,stage,api){
 const {tone,music,air}=api,{chord:c,notes,s,p,phase,k,duration:D}=huntBar('alien',stage,index);
 // Low gliss-free atmospheric oscillators with mild opposite detunings
 // suggest living machinery without an abrasive lead.
 tone(music,t,c[0],D-.12,.071,'sine',null,.38,.78);
 tone(music,t+.12,c[0]+12,D-.28,.020,'triangle',null,.43,.64);
 for(let i=1;i<5;i++){
  const n=c[i];tone(music,t+.12*i,n,D-.25-i*.10,.019+.006*p,'sine',null,.49,.72);
  tone(music,t+.14*i,n+(i%2?.08:-.08)*(1-p*.5),D-.45-i*.08,.007,'triangle',null,.54,.69)
 }
 air?.(t,D-.15,.015+.003*(1-p),380,'bandpass',680+s*19,.65);
 const slots=phase<2?[.27,1.26,2.33,3.27]:[.12,.92,1.66,2.53,3.39];
 notes.slice(0,slots.length).forEach((n,i)=>{
  const at=t+slots[i],vel=.044+.014*p,d=i===notes.length-1?.53:.32;
  tone(music,at,n,d,vel,'sine',null,.04,.26,phase<2?12:6);
  tone(music,at+.026,n+12,d*.47,vel*.12,'triangle',null,.04,.20);
  tone(music,at+.35,n,d*.60,vel*.20,'sine',null,.045,.28);
 });
 // Slightly off-centre pulses and hollow plucks give the early Lydian
 // world a unique rhythmic signature. They settle into a softer heartbeat.
 const beats=phase===0?[.0,1.66,3.12]:phase===1?[.0,1.12,2.30,3.24]:[0,1.05,2.10,3.15];
 beats.forEach((at,i)=>{
  const n=c[[0,2,0,1][i]]+12;tone(music,t+at,n,.24,.032+.013*p,'triangle',null,.024,.21);
  if(s>=4&&i%2===0)tone(music,t+at,c[0]-5,.12,.024+.02*p,'sine',c[0]-12,.004,.10);
 });
 const arps=s<4?[.79,2.81]:s<9?[.56,1.79,2.69,3.84]:[.51,1.56,2.58,3.65];
 arps.forEach((at,i)=>glass(t+at,c[[2,4,3,1][i]]+12,.16,.020+.005*p,api,false));
 return c
}
export function playHuntBar(theme,t,index,stage,api){return theme==='isles'?isles(t,index,stage,api):theme==='alien'?alien(t,index,stage,api):fairy(t,index,stage,api)}
// End sounds are part of the score, not the forest's unrelated G-major
// fanfare. The alien celebration explicitly keeps the minor third (C).
export function playHuntEffect(theme,name,t,stage,chord,{tone,noise,fx,celesta}){
 if(theme==='isles'){const c=chord?.length>=5?chord:huntBar(theme,stage,0).chord;if(name==='forest-complete'||name==='forest-burst'){[65,72,77,81,84,89,84].forEach((n,i)=>celesta(t+i*.13,n,.105-i*.008));for(const n of [41,53,57,60])tone(fx,t+.08,n,1.2,.025,'sine',null,.12,.5);return true}if(name==='forest-orb'){[c[2]+12,c[3]+12,c[4]+12].forEach((n,i)=>celesta(t+i*.11,n,.09-i*.018));return true}if(name==='forest-wither'){tone(fx,t,70,.25,.06,'triangle',66,.02,.2);tone(fx,t,74,.24,.04,'sine',67,.02,.18);noise(t,.22,.027,1000,'bandpass',380);return true}return false}
 if(theme!=='tombs'&&theme!=='alien')return false;
 const a=theme==='alien',c=chord?.length>=5?chord:huntBar(theme,stage,0).chord;
 if(name==='forest-complete'||name==='forest-burst'){
  const ns=a?[69,72,76,79,81,76,69]:[74,78,81,83,86,81,74];
  ns.forEach((n,i)=>celesta(t+i*(name==='forest-burst'?.105:.155),n,.11-i*.007));
  // No major third sneaks into the minor finale.
  for(const n of a?[45,57,60,64]:[38,50,54,57])tone(fx,t+.05,n,1.12,.024,'sine',null,.12,.55);
  if(name==='forest-burst')noise(t,.49,.026,1600,'bandpass',690);
  return true
 }
 if(name==='forest-orb'){
  const ns=a?[c[2]+12,c[3]+12,c[4]+12]:[c[2]+12,c[3]+12,c[1]+24];
  ns.forEach((n,i)=>celesta(t+i*.12,n,.095-i*.019));return true
 }
 if(name==='forest-wither'){
  const n=c[2]+12;
  tone(fx,t,n,.31,.055,'sine',n-3,.03,.16);tone(fx,t,n+1,.31,.047,'triangle',n-2,.03,.16);noise(t,.22,.018,1650,'bandpass',410);return true
 }
 return false
}
