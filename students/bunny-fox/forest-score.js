// Original adaptive score for the Sleeping Forest.
// Shared Bunny Fox synth voices, mallets and reverb; no external recordings.
// All movements share the same tempo and a small evolving three-note motif.
const movements=[
 // Sleeping: E pedal, semitone rub and a distant tritone.
 {chords:[[40,52,55,58,65],[40,52,53,59,62],[40,52,55,61,65],[40,52,55,58,64]],
  motifs:[[64,65,67],[62,65,64],[67,65,64],[58,59,64]],color:0},
 // Sprouting: E minor, with a little residual Phrygian colour.
 {chords:[[40,52,55,59,66],[48,55,59,64,67],[45,52,55,60,64],[47,54,57,62,66]],
  motifs:[[64,67,66],[67,71,69],[69,67,64],[66,62,64]],color:1},
 // Leaves and vines: E minor begins to open into relative major.
 {chords:[[40,52,55,59,66],[48,55,59,64,67],[43,55,59,62,69],[50,57,60,64,69]],
  motifs:[[64,67,71],[69,67,64],[67,71,74],[72,69,67]],color:2},
 // Blossoms: G major, extended soft chords.
 {chords:[[43,55,59,62,69],[42,54,57,62,69],[40,52,55,59,66],[48,55,59,64,67]],
  motifs:[[67,71,74],[69,74,72],[71,67,66],[67,64,62]],color:3},
 // Awake: spacious G6/9, Cmaj9, Em7 and a tender D suspended resolution.
 {chords:[[43,55,59,64,69],[48,55,59,64,74],[40,52,55,59,62],[50,54,57,62,67]],
  motifs:[[67,71,74],[76,74,71],[67,69,71],[74,69,67]],color:4}
];
export const FOREST_BAR_SECONDS=3.65;
export function forestMovement(stage){
 return movements[stage<3?0:stage<6?1:stage<9?2:stage<11?3:4];
}
export function forestBar(stage,index){
 stage=Math.max(0,Math.min(13,Number(stage)||0));const m=forestMovement(stage),k=index%4;
 return {stage,k,m,chord:m.chords[k],motif:m.motifs[k]};
}
export function playForestBar(t,bar,stage,{tone,mallet,music}){
 const {chord:c,motif:lead}=forestBar(stage,bar);
// These original synth voices are designed for small phone speakers, so
// preserve dynamics but lift the overall arrangement before the limiter.
const baseTone=tone,baseMallet=mallet;
tone=(bus,at,n,d,v,...rest)=>baseTone(bus,at,n,d,v*1.35,...rest);
mallet=(at,n,d,v)=>baseMallet(at,n,d,v*1.35);
 const p=Math.max(0,Math.min(1,stage/13)),cold=1-p;
 // Long, gentle attacks and releases overlap successive bars. The opening
 // notes have a faint beating texture, not a loud cluster of treble tones.
 tone(music,t,c[0],3.4,.082,'sine',null,.55,.7);
 tone(music,t,c[0]+12,3.3,.022+.012*cold,'triangle',null,.65,.7);
 for(let i=1;i<c.length;i++){
  const n=c[i],v=.029+.008*p;
  tone(music,t,n,3.35,v,'sine',null,.55,.82);
  if(stage<6&&i>=3)tone(music,t+.09,n+.10,2.95,.011*cold,'triangle',null,.95,.75);
 }
 // This three-note figure slowly changes from uneasy seconds to open thirds
 // and fifths; the same bell-like voice is used in Worlds Beyond jumping.
 const at=[.45,1.48,2.52];
 const count=stage<2?2:3;
 for(let i=0;i<count;i++){
  const n=lead[i],d=stage<3?.35:.64;
  mallet(t+at[i],n,d,.071+.023*p);
  if(stage<3){
   tone(music,t+at[i]+.43,n+(i===0?1:0),.28,.018*cold,'sine',null,.055,.42);
  }else{
   tone(music,t+at[i]+.16,n+12,.32,.011+.006*p,'sine',null,.045,.34);
  }
 }
 // Each new cluster of growth adds a little harp movement, but never a
 // busy drum pattern that competes with a spoken letter.
 if(stage>=3){
  const pick=[1,3,2,4,1,2];
  const steps=stage<6?2:stage<9?3:stage<11?4:5+(stage===13?1:0);
  for(let i=0;i<steps;i++){
   const n=c[pick[i]]+(i%3===2?12:0);
   mallet(t+.12+i*.57,n,.18+.11*p,.033+.01*p);
  }
 }
 if(stage>=9)tone(music,t+2.16,c[0]+12,1.15,.028,'sine',null,.22,.5);
 if(stage===13){
  // A last soft high answer at the end of each phrase, never a fanfare.
  tone(music,t+3.06,lead[2]+12,.36,.021,'sine',null,.05,.55);
 }
 return c;
}
