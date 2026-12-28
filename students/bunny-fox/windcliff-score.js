// Windcliff Peaks: original adaptive six-eight wind theme, shared Bunny Fox synth.
// No external music assets. The same phrase gets warmer and more rhythmic as the wind returns.
export const WIND_BAR_SECONDS=3.65;
const E=WIND_BAR_SECONDS/12,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dawn=[
 [38,50,57,62,64],[36,48,55,59,62],[43,55,59,62,69],[41,53,57,60,64],
 [38,50,53,57,64],[43,55,59,62,67],[36,48,52,55,62],[45,57,62,64,69]
];
const awakened=[
 [38,50,54,57,64],[35,47,54,59,62],[43,55,59,62,69],[45,57,62,64,69],
 [35,47,54,59,66],[43,55,59,62,67],[40,52,55,59,62],[45,57,61,64,69]
];
// A newly composed eight-phrase melody in lilting compound meter.
const phrases=[
 [[0,74,2.2],[3,76,1.8],[6,81,2.8],[10,79,1.3]],
 [[1,76,2.1],[4,74,1.8],[7,71,3.2]],
 [[0,74,1.8],[2,78,2.4],[6,79,1.4],[8,83,2.6]],
 [[0,81,3],[4,79,2],[7,76,2],[10,74,1.4]],
 [[0,74,1.7],[2,76,1.7],[4,78,1.2],[6,81,2.8],[10,83,1.4]],
 [[0,79,3.1],[4,83,1.9],[7,81,2],[10,78,1.4]],
 [[0,76,2.2],[3,79,2.2],[6,74,3.2],[10,71,1.4]],
 [[0,73,2.3],[3,76,1.5],[6,81,2.3],[9,74,2.5]]
];
export function windBar(stage,index){
 const s=clamp(Number(stage)||0,0,13),k=((index%8)+8)%8,p=s/13;
 const chord=(s<5?dawn:awakened)[k],phrase=phrases[k].map(([i,n,d])=>[i,s<5?(n===78?77:n===73?72:n):n,d]);
 return {chord,phrase,p,s,k};
}
export function playWindBar(t,index,stage,{tone,mallet,music,air}){
 const {chord:c,phrase,p,s,k}=windBar(stage,index);
 // Broad, airy pad and a rounded bass. Two gentle six-eight pulses anchor the melody.
 tone(music,t,c[0],3.35,.071,'sine',null,.44,.63);
 tone(music,t+.13,c[1],3.12,.026,'triangle',null,.53,.66);
 for(let i=2;i<c.length;i++){
   tone(music,t+.09*i,c[i],3.17-i*.08,.022+.008*p,'sine',null,.48,.62);
   if(s>=7)tone(music,t+.18,c[i]+12,2.8,.007+.005*p,'sine',null,.60,.60);
 }
 air?.(t,3.56,.012+.004*p,420,'bandpass',760,.58);
 const notes=s<2?phrase.filter((_,i)=>i<3):phrase;
 for(const [beat,n,d] of notes){
   const at=t+beat*E,len=d*E,vel=.068+.016*p;
   // Flute-like breathy lead, with the second and third harmonic kept very soft.
   tone(music,at,n,len,vel,'sine',null,.08,.19,8+7*p);
   tone(music,at+.016,n+12,len*.78,vel*.13,'triangle',null,.10,.15,5);
   tone(music,at+.05,n+19,len*.38,vel*.033,'sine',null,.075,.13);
   if(s>=3)tone(music,at+.22,n,len*.58,vel*.12,'sine',null,.07,.28);
 }
 const pattern=[1,2,3,4,2,3,1,4,2,3,4,2];
 const steps=s<3?[0,6]:s<6?[0,3,6,9]:s<10?[0,2,4,6,8,10]:[0,1,3,5,6,7,9,11];
 for(const beat of steps){
   const n=c[pattern[beat]]+(beat%3===2?12:0);
   mallet(t+beat*E,n,.19+(p*.06),.023+.018*p);
 }
 if(s>=6){
   tone(music,t+6*E,c[0]+12,.55,.038,'triangle',null,.04,.13);
   // A tiny soft hand-drum pulse, in 6/8 rather than a busy electronic beat.
   for(const b of [0,6]){tone(music,t+b*E,44,.075,.036+.014*p,'sine',32,.004,.06)}
 }
 if(s>=10){
   const ans=c[3]+12+(k%2?0:7);
   tone(music,t+2.10,ans,.4,.02,'sine',null,.12,.30,8);
   mallet(t+3.15,c[4]+12,.18,.026);
 }
 return c
}
// All effects are scheduled against the same harmony and mixer as the score.
export function playWindEffect(name,t,detail,{tone,noise,fx,chord}){
 const c=chord?.length>=5?chord:[38,50,57,62,64],n=c[3]+12,d=clamp(Number(detail)||0,0,8);
 const s=(o,p,l,v,type='sine',end=null,attack=.008,release=.12)=>tone(fx,t+o,p,l,v,type,end,attack,release);
 const bell=(o,p,v=.075)=>{s(o,p,.20,v,'sine',null,.007,.25);s(o+.008,p+12,.10,v*.23,'sine',null,.004,.17);s(o+.02,p+19,.05,v*.07,'sine',null,.003,.10)};
 switch(name){
  case 'wind-crystal':bell(0,n+12,.035);bell(.09,n+7,.025);noise(t,.19,.014,1750,'bandpass',3000);break;
  case 'wind-fusion':bell(0,c[2]+12,.058);bell(.075,n,.047);bell(.15,c[4]+12,.041);break;
  case 'wind-select':bell(0,n,.085);bell(.1,n+7,.048);break;
  case 'wind-wrong':s(0,66,.26,.059,'sine',61,.025,.09);s(0,67,.26,.044,'triangle',62,.025,.09);noise(t,.27,.028,2100,'bandpass',500);break;
  case 'wind-jump':s(0,62,.17,.055,'sine',76,.025,.06);noise(t,.16,.032,850,'bandpass',2100);break;
  case 'wind-land':noise(t,.07,.033,440,'lowpass',240);s(0,47,.08,.048,'triangle',40);break;
  case 'wind-kite-swoop':noise(t,.85,.045,650,'bandpass',1750);s(.06,74,.55,.031,'sine',83,.12,.13);break;
  case 'wind-kite-catch':bell(0,n+2,.072);s(.05,64,.24,.045,'sine',79,.04,.10);noise(t,.18,.025,1500,'bandpass',700);break;
  case 'wind-flight':noise(t,2.15,.051,530,'bandpass',1250);s(0,66,1.0,.025,'sine',81,.18,.4);bell(.48,n+12,.025);break;
  case 'wind-rune-charge':{const scale=[0,2,4,7,9,12,14,16,19],p=c[2]+12+scale[Math.min(8,Math.round(d))];bell(0,p,.10);bell(.13,p+7,.06);s(.065,c[1]+12,.38,.027,'sine',null,.04,.24);break}
  case 'wind-ravine-gust':noise(t,2.05,.080,360,'bandpass',1750);[c[1]+12,c[2]+12,n,c[4]+12,n+12].forEach((p,i)=>bell(i*.13,p,.065-i*.005));s(.35,54,.7,.035,'sine',70,.12,.27);break;
  case 'wind-carpet-land':noise(t,.20,.035,950,'bandpass',480);bell(.01,n,.05);s(.07,55,.16,.035,'sine',60,.02,.12);break;
  case 'wind-carpet-flight':noise(t,1.75,.041,700,'bandpass',1150);[n,n+5,n+9].forEach((p,i)=>bell(i*.23,p,.045-i*.008));break;
  case 'wind-dial':noise(t,.085,.028,780,'bandpass',360);s(0,52,.06,.04,'triangle',47,.002,.04);break;
  case 'wind-vent':noise(t,1.35,.076,270,'bandpass',1850);[c[2]+12,n,c[4]+12,n+12].forEach((p,i)=>bell(.13+i*.14,p,.072-i*.006));s(.22,54,.88,.038,'sine',74,.18,.24);break;
  case 'wind-finale':[74,76,81,83,86,90].forEach((p,i)=>bell(i*.13,p,.092-i*.009));s(.1,50,1.35,.065,'sine',null,.20,.40);noise(t,1.12,.04,600,'bandpass',1400);break;
  default:return false;
 }
 return true
}
