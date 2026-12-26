// Original frozen score on the shared Bunny Fox synthesizer, following the
// river-score.js contract. Sparse icy minor harmony with glassy high notes
// opens into warm, flowing arpeggios as the thaw advances.
const movements=[
 {chords:[[41,53,56,60,65],[41,53,56,58,63],[46,53,58,62,65],[41,53,56,60,63]],motifs:[[65,68,72],[68,72,70],[63,65,68],[70,68,65]]},
 {chords:[[41,53,56,60,65],[44,51,56,60,63],[46,53,58,62,65],[48,55,60,63,67]],motifs:[[65,70,72],[72,70,68],[65,68,72],[70,72,75]]},
 {chords:[[41,53,57,60,65],[46,53,58,62,65],[48,55,60,64,67],[43,55,59,62,65]],motifs:[[69,72,74],[72,74,77],[74,72,69],[67,69,72]]},
 {chords:[[41,53,57,60,65],[46,53,58,62,69],[48,55,60,64,69],[50,57,62,65,69]],motifs:[[69,74,77],[77,74,72],[72,74,77],[74,77,81]]},
 {chords:[[41,53,57,60,65],[46,53,58,62,69],[48,55,60,64,69],[53,57,60,65,69]],motifs:[[69,77,81],[81,77,74],[74,77,81],[77,81,84]]}
];
export function frozenBar(stage,index){const m=movements[stage<3?0:stage<6?1:stage<9?2:stage<11?3:4],i=index%4;return {chord:m.chords[i],motif:m.motifs[i]}}
export function playFrozenBar(t,b,stage,{tone,mallet,music}){
 const {chord:c,motif:m}=frozenBar(stage,b),p=stage/13;
 tone(music,t,c[0],3.3,.09,'sine',null,.5,.7);
 tone(music,t,c[0]+12,3.15,.026,'triangle',null,.55,.7);
 for(let i=1;i<c.length;i++)tone(music,t+.08*i,c[i],3.2,.03+.007*p,'sine',null,.52,.75);
 const beats=[.4,1.56,2.75];
 for(let i=0;i<(stage<2?2:3);i++){
  mallet(t+beats[i],m[i]+(stage<4?12:0),.4+.3*p,.08+.025*p);
  if(stage<4)mallet(t+beats[i]+.24,m[i]+19,.24,.018);
 }
 if(stage>=3){const seq=[1,3,2,4,1,3,4,2],n=stage<6?3:stage<9?5:stage<12?6:8;
  for(let i=0;i<n;i++)mallet(t+.08+i*.43,c[seq[i]]+(i%3===2?12:0),.21+.11*p,.036+.016*p)}
 if(stage>=9){tone(music,t+.8,c[1]+12,2.4,.02,'sine',null,.55,.65);tone(music,t+2.42,m[2]+12,.36,.022,'sine',null,.045,.45)}
 return c
}

