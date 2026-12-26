// Original river score on the shared Bunny Fox synthesizer. Sparse sun-baked
// minor harmony opens into flowing, consonant arpeggios as water returns.
const movements=[
 {chords:[[38,50,53,57,63],[38,50,53,55,60],[43,55,58,62,64],[38,50,53,57,62]],motifs:[[62,65,63],[62,67,65],[58,62,64],[65,63,62]]},
 {chords:[[38,50,53,57,64],[46,53,57,60,65],[43,55,58,62,67],[45,52,55,60,64]],motifs:[[62,65,69],[65,69,67],[67,65,62],[64,67,69]]},
 {chords:[[38,50,53,57,64],[41,53,57,60,67],[48,55,59,62,65],[43,55,58,62,65]],motifs:[[65,69,72],[69,72,74],[67,65,64],[62,65,67]]},
 {chords:[[41,53,57,60,67],[46,53,57,62,65],[38,50,53,57,64],[48,55,60,62,67]],motifs:[[69,72,77],[74,72,69],[65,69,72],[67,72,76]]},
 {chords:[[41,53,57,60,67],[46,53,57,62,69],[43,55,58,62,65],[48,55,60,64,69]],motifs:[[69,72,77],[74,77,72],[70,74,77],[76,72,69]]}
];
export function riverBar(stage,index){const m=movements[stage<3?0:stage<6?1:stage<9?2:stage<11?3:4],i=index%4;return {chord:m.chords[i],motif:m.motifs[i]}}
export function playRiverBar(t,b,stage,{tone,mallet,music}){
 const {chord:c,motif:m}=riverBar(stage,b),p=stage/13;
 tone(music,t,c[0],3.3,.095,'sine',null,.5,.7);
 tone(music,t,c[0]+12,3.15,.027,'triangle',null,.55,.7);
 for(let i=1;i<c.length;i++)tone(music,t+.08*i,c[i],3.2,.031+.007*p,'sine',null,.52,.75);
 const beats=[.4,1.56,2.75];
 for(let i=0;i<(stage<2?2:3);i++){mallet(t+beats[i],m[i],.36+.3*p,.084+.025*p);if(stage<3)tone(music,t+beats[i]+.22,m[i],.27,.015,'triangle',null,.03,.25)}
 if(stage>=3){const seq=[1,3,2,4,1,3,4,2],n=stage<6?3:stage<9?5:stage<12?6:8;for(let i=0;i<n;i++)mallet(t+.08+i*.43,c[seq[i]]+(i%3===2?12:0),.21+.11*p,.037+.016*p)}
 if(stage>=9){tone(music,t+.8,c[1]+12,2.4,.021,'sine',null,.55,.65);tone(music,t+2.42,m[2]+12,.36,.023,'sine',null,.045,.45)}
 return c
}
