// Whispering Woods: original alien fungal biome, all vector, depth layers and bounded culling.
import {COURSE,BASES,END,STARTS,inBrood,berth,origin,optionSpots,countParts} from './whispering-woods-data.js?v=1';
const PI=Math.PI,TAU=2*PI,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rnd=n=>{let a=Math.sin(n*119.31+1.77)*43758.5453;return a-Math.floor(a)};
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function halo(g,x,y,r,c){let q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
const PAL=[
 {sky:['#252939','#655464','#c59b83'],far:'#605467',mid:'#443e56',stem:'#54445c',shade:'#302e46',cap:'#b46c72',rim:'#e5a293',edge:'#a8b9b6',glow:'#88e3d1',moss:'#79a6a0'},
 {sky:['#202638','#4e475e','#8d7b94'],far:'#655476',mid:'#372d4e',stem:'#584769',shade:'#322f4a',cap:'#807baf',rim:'#bcb2db',edge:'#c6c6de',glow:'#a2efff',moss:'#7892b7'},
 {sky:['#262639','#50415b','#987780'],far:'#76536e',mid:'#49344e',stem:'#71526d',shade:'#40304c',cap:'#aa719c',rim:'#e3add3',edge:'#bfc2d0',glow:'#e8c2ff',moss:'#9eabb1'},
 {sky:['#1d3941','#528f92','#c6b9a4'],far:'#5a8b90',mid:'#335e69',stem:'#486f76',shade:'#32505b',cap:'#bda47c',rim:'#f3d1a3',edge:'#c3dbbf',glow:'#b9faec',moss:'#a0c6b0'},
 {sky:['#33263e','#8a5b72','#e5b89b'],far:'#9e7381',mid:'#5b425d',stem:'#7b5266',shade:'#4d3b56',cap:'#bd8195',rim:'#f6c3ba',edge:'#e5cebe',glow:'#ffdda7',moss:'#adc49f'}
];
export function choicePose(r,part,i,t,row,roundTime=0){const p=optionSpots(row,part)[i];if(r.mode==='hear'){const dt=(t-roundTime)/1000;return {x:origin(row)+655+Math.sin(dt*.55+i*2.1)*160,y:325+i*125+6*Math.sin(t/680+i)}}return p}
function fungus(g,x,y,w,h,p,seed,lite=false,m=1){
 // Every cap has a distinct curved stem and rooted footing rather than a separate platform.
 const tilt=(rnd(seed+3)-.5)*w*.72,dx=w*(.105+rnd(seed+6)*.075),base=x+tilt;
 const crown=y-h,root=base+(rnd(seed+4)-.5)*w*.5;
 path(g,`M${root-dx*1.5} ${y+4}Q${base-dx*.6} ${y-h*.42} ${x-dx} ${crown+12}Q${x} ${crown-8} ${x+dx} ${crown+13}Q${base+dx*.2} ${y-h*.38} ${root+dx*1.5} ${y+4}Z`,p.stem);
 path(g,`M${x+dx*.3} ${crown+14}Q${base+dx*.32} ${y-h*.4} ${root+dx*1.5} ${y+4}H${root+dx*.4}Q${base-dx*.15} ${y-h*.4} ${x+dx*.3} ${crown+14}Z`,p.shade);
 const rise=w*(.28+.2*rnd(seed+1)),a=x-w*.55,b=x+w*.55;
 path(g,`M${a} ${crown+6}Q${x-w*.4} ${crown-rise*.80} ${x-w*.12} ${crown-rise}Q${x+w*.16} ${crown-rise*1.06} ${b} ${crown+4}Q${x+w*.26} ${crown+28} ${x} ${crown+24}Q${x-w*.3} ${crown+28} ${a} ${crown+6}Z`,p.cap);
 path(g,`M${a} ${crown+6}Q${x} ${crown+30} ${b} ${crown+4}Q${x+w*.24} ${crown+35} ${x} ${crown+34}Q${x-w*.32} ${crown+31} ${a} ${crown+6}Z`,p.shade);
 line(g,`M${a+8} ${crown+2}Q${x-w*.20} ${crown-9} ${x} ${crown-5}T${b-8} ${crown+1}`,p.rim,2.3*m);
 if(!lite){
  for(let i=1;i<6;i++){const q=(i-3)*w*.15;line(g,`M${x+q} ${crown+15}Q${x+q*.55} ${crown+26} ${x} ${crown+28}`,p.edge+'65',1.3)}
  for(let i=0;i<4;i++){const xx=x+(rnd(seed+i*4)-.5)*w*.65, yy=crown-rise*(.25+.53*rnd(seed+i*7));oval(g,xx,yy,3+rnd(seed+i)*6,2.5+rnd(seed+i)*3,p.rim+'a8')}
  line(g,`M${root-dx*.3} ${y-15}Q${base-dx*.35} ${y-h*.33} ${x-dx*.55} ${crown+35}`,p.edge+'36',2);
 }
}
// The alien ecology has three families: trumpet towers, lantern sacs and ribbed shells.
function trumpet(g,x,y,w,h,p,seed){
 const lean=(rnd(seed+1)-.5)*w*.65,tip=x+lean+w*.2,top=y-h;
 path(g,`M${x-w*.21} ${y}Q${x+w*.11} ${y-h*.44} ${tip-w*.22} ${top+50}Q${tip-w*.45} ${top-20} ${tip-w*.52} ${top-52}Q${tip} ${top-25} ${tip+w*.52} ${top-66}Q${tip+w*.46} ${top-16} ${tip+w*.09} ${top+42}Q${x+w*.23} ${y-h*.38} ${x+w*.29} ${y}Z`,p.stem);
 path(g,`M${tip-w*.52} ${top-52}Q${tip-w*.1} ${top-95} ${tip+w*.52} ${top-66}Q${tip+w*.19} ${top-18} ${tip-w*.52} ${top-52}Z`,p.shade);
 line(g,`M${tip-w*.49} ${top-53}Q${tip-w*.1} ${top-90} ${tip+w*.49} ${top-65}`,p.rim,3);
 for(let k=0;k<5;k++){const u=k/5,x1=x+(tip-x)*u,y1=y-30-u*h*.73;line(g,`M${x1-w*.12} ${y1}q${w*.18} 20 ${w*.31} -9`,p.edge+'40',2.3)}
 oval(g,tip,top-55,w*.23,8,p.glow+'80');
}
function lanternVine(g,x,y,w,h,p,seed,t){
 const sway=8*Math.sin(t/1600+seed),a=x+w*.1;
 path(g,`M${x-w*.26} ${y}Q${x-w*.15} ${y-h*.47} ${a} ${y-h}Q${a+w*.19} ${y-h*1.05} ${a+w*.4} ${y-h*.84}Q${a+w*.06} ${y-h*.88} ${a-w*.04} ${y-h*.7}Q${x+w*.18} ${y-h*.36} ${x+w*.22} ${y}Z`,p.shade);
 for(let k=0;k<4;k++){const u=.26+k*.17,xx=x+(k%2?1:-1)*w*.37,yy=y-h*u;line(g,`M${a} ${yy-32}Q${xx} ${yy-44} ${xx+sway} ${yy+12}`,p.stem,5);const q=xx+sway;path(g,`M${q} ${yy}q-24 16 -16 40q14 23 30 2q13 -22 -14 -42Z`,p.cap);line(g,`M${q} ${yy+5}q10 19 0 38`,p.rim,2);oval(g,q,yy+27,6,12,p.glow+'aa')}
}
function shell(g,x,y,w,h,p,seed){
 const tx=x+w*.15,top=y-h;
 path(g,`M${x-w*.36} ${y}Q${x-w*.45} ${top+h*.24} ${tx} ${top}Q${tx+w*.39} ${top+h*.07} ${x+w*.45} ${y}Z`,p.stem);
 for(let k=0;k<7;k++){const u=k/7;line(g,`M${tx-7} ${top+h*.06}Q${x+w*(u-.5)*.75} ${top+h*.44} ${x+w*(u-.5)*.82} ${y}`,p.edge+'54',2.3)}
 path(g,`M${tx-15} ${top+h*.1}Q${tx-39} ${top-32} ${tx+13} ${top-42}Q${tx+42} ${top-8} ${tx+12} ${top+h*.1}Z`,p.cap);oval(g,tx+1,top-11,8,16,p.glow+'c0');
}
function farSpire(g,x,y,w,h,p,seed){
 const lean=(rnd(seed)-.5)*w*.45,top=x+w*.55+lean;
 path(g,`M${x-w*.2} ${y}Q${x+w*.10} ${y-h*.26} ${x+w*.23} ${y-h*.55}L${top-w*.13} ${y-h*.85}Q${top} ${y-h*1.10} ${top+w*.11} ${y-h*.77}L${x+w*.77} ${y-h*.48} ${x+w*1.13} ${y}Z`,p);
}
function rootShelf(g,x,y,w,p,seed,shape='fungus'){
 const a=x-w*.52,b=x+w*.52,th=25+rnd(seed+4)*18,root=x+(rnd(seed+2)-.5)*w*.44;
 // Sculpted cap/limb: deep continuous stalk and roots anchored below the fog.
 path(g,`M${a+12} ${y-6}Q${x-w*.14} ${y+th} ${root-w*.19} ${y+th+29}Q${root-w*.13} ${y+110} ${root-w*.26} 790L${root+w*.30} 790Q${root+w*.10} ${y+120} ${root+w*.19} ${y+th+32}Q${x+w*.36} ${y+th} ${b-8} ${y-3}Z`,p.shade);
 path(g,`M${a+12} ${y-6}Q${x-w*.14} ${y+th} ${root-w*.19} ${y+th+29}Q${root-w*.13} ${y+110} ${root-w*.26} 790L${root-w*.02} 790Q${root+w*.04} ${y+120} ${root+w*.05} ${y+th+24}Q${x-w*.13} ${y+th} ${a+12} ${y-6}Z`,p.stem);
 const top=`M${a} ${y+1}Q${a+w*.06} ${y-15} ${a+w*.34} ${y-13}Q${x+w*.05} ${y-17} ${b-w*.10} ${y-11}Q${b+w*.02} ${y-7} ${b} ${y+3}Q${x+w*.29} ${y+th} ${x} ${y+th+2}Q${x-w*.24} ${y+th} ${a} ${y+1}Z`;
 path(g,top,p.cap);path(g,`M${a} ${y+1}Q${x-w*.2} ${y+9} ${x} ${y+8}T${b} ${y+3}Q${x+w*.29} ${y+th} ${x} ${y+th+2}Q${x-w*.24} ${y+th} ${a} ${y+1}Z`,p.stem);
 line(g,`M${a+6} ${y-1}Q${a+w*.32} ${y-14} ${x} ${y-10}T${b-8} ${y-3}`,p.rim,2.4);
 for(let i=0;i<4;i++){const xx=(i-1.5)*w*.18;line(g,`M${x+xx} ${y+11}Q${root+xx*.45} ${y+th+16} ${root+xx*.33} ${y+th+27}`,p.edge+'58',2)}
 if(w>180){for(let i=0;i<3;i++){const xx=a+22+i*11,yy=y-4;path(g,`M${xx} ${yy}q-12 -20 5 -33q14 18 -5 33q14 -16 23 -11q-3 12 -23 11Z`,p.moss)}}
}
// Plant shapes are seeded by their physical location, not the answer text.
const POD_OUTLINES=[
 ['M-47 1Q-68 -22 -47 -55Q-25 -91 8 -81Q47 -83 64 -43Q67 -22 48 2Z','M-44 -30Q-26 -73 7 -74T51 -41'],
 ['M-41 5Q-67 -12 -57 -45Q-55 -63 -26 -80Q0 -98 22 -73Q52 -65 63 -32Q63 -5 38 7Z','M-48 -41Q-39 -70 -9 -80Q11 -88 26 -66'],
 ['M-53 3Q-70 -14 -53 -48Q-37 -68 -18 -64Q-16 -93 7 -90Q28 -85 28 -66Q64 -62 68 -31Q67 -6 50 4Z','M-50 -37Q-34 -60 -21 -56M-13 -74Q1 -88 16 -76'],
 ['M-43 6Q-65 -17 -49 -49Q-29 -66 -7 -91Q16 -81 43 -66Q70 -44 58 -18Q51 0 35 7Z','M-45 -31Q-32 -58 -11 -74Q-3 -84 2 -81']
];
function seedPod(g,x,y,value,m,p,state,t,age,birth,kind,retire=0){
 const v=clamp(birth/610,0,1),out=clamp(retire,0,1),withdraw=1-out*out*(3-2*out);
 const grow=(1-Math.pow(1-v,3))*withdraw;if(grow<.015)return;
 const n=Math.floor(x*2+y*7),variant=Math.floor(rnd(n+81)*4),[outline,highlight]=POD_OUTLINES[variant],width=.85+.18*rnd(n+17),height=.88+.22*rnd(n+29),tilt=(rnd(n+2)-.5)*.20;
 const breath=1+.014*Math.sin(t/740+n),bodyGrow=clamp((v-.12)/.88,0,1);
 g.save();g.translate(x,y+out*8);g.scale(m.x,m.y);g.scale(grow,grow);g.globalAlpha=Math.min(1,v*4)*(1-out*.72);
 const c=state==='wrong'?'#ffa4a5':state==='correct'?'#fff0b7':p.glow;
 const open=state==='correct'?clamp(age/550,0,1)*(1-out):0;
 halo(g,0,-42,87,c+'52');
 // Uneven sepals unfurl before the egg-like lantern expands.
 const petals=4+ variant%3;
 for(let i=0;i<petals;i++){const k=i-(petals-1)/2;g.save();g.translate(k*13*open,-5);g.rotate(k*(.22+.035*rnd(n+i))*(.42+open)+tilt*.5);
  const tip=-46-(21+rnd(n+i*15)*12)*v+open*46,sw=11+7*rnd(n+i*11);
  path(g,`M-${sw} 2Q-${sw+16} -21 -${sw+5} ${tip+8}Q-2 ${tip-11} ${sw+5} ${tip+8}Q${sw+18} -20 ${sw} 2Z`,i%2?p.cap:p.rim);
  line(g,`M0 2Q-7 -16 0 ${tip+5}`,p.rim+'ad',1.4);g.restore()
 }
 g.save();g.rotate(tilt*Math.min(1,grow));g.scale(width*breath,height*(.72+.28*bodyGrow));
 const face=g.createLinearGradient(-48,-75,43,0);face.addColorStop(0,'#f3ffde');face.addColorStop(.39,c);face.addColorStop(.8,p.stem);face.addColorStop(1,p.shade);
 path(g,outline,face);line(g,highlight,'#f4fff0aa',2.2);
 // The seam and tiny flecks suggest a living shell without competing with the letter.
 const alpha=variant%2?'5e':'30';line(g,'M-47 -11Q-32 -5 -20 -9M35 -14Q44 -26 46 -33',p.glow+alpha,1.4);
 for(let i=0;i<3;i++){const xx=-36+i*11+rnd(n+i)*5, yy=-15+rnd(n+i*4)*7;oval(g,xx,yy,1.4,1.7,p.glow+'70')}
 g.restore();
 g.font='700 '+(value.length>4?27:value.length>2?30:value.length>1?36:46)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#263e50';g.fillText(value,0,-33*(.82+.18*height));
 if(state==='wrong')line(g,'M-46 -49l12 2 -8 13 14 4M37 -65l-10 15 13 3 -8 12','#ff8aab',2.9);
 if(open>0){for(let i=0;i<8;i++){const q=age/230+i*TAU/8;oval(g,Math.cos(q)*(49+open*21),-35+Math.sin(q)*42,2.3,2.3,'#fff4d2')}}
 g.restore()
}
function skyJelly(g,x,y,m,p,t,i,charged=false){
 const sway=Math.sin(t/420+i*2)*8;g.save();g.translate(x,y);g.scale(m.x,m.y);
 halo(g,0,4,100,(charged?'#fff2b8':p.glow)+'50');
 for(let k=-3;k<=3;k++){const xx=k*21;line(g,`M${xx} 15Q${xx+sway} 38 ${xx-sway*.7} 55T${xx+sway*.5} 79`,[p.glow,p.rim,p.edge][(k+3)%3]+'a0',2.9)}
 const q=g.createLinearGradient(-75,-22,70,40);q.addColorStop(0,'#f4e6ba');q.addColorStop(.5,p.cap);q.addColorStop(1,p.stem);
 path(g,`M-83 5Q-79 -24 -35 -24Q0 -34 44 -22Q75 -20 87 4Q57 26 0 25Q-51 26 -83 5Z`,q);
 path(g,'M-83 5Q0 21 87 4Q57 26 0 25Q-51 26 -83 5Z',p.shade);
 line(g,'M-74 1Q-47 -21 0 -22Q50 -21 75 0',p.rim,2.5);
 for(let k=0;k<5;k++){const xx=(k-2)*26;oval(g,xx,3,5,3,charged?'#fff0a5':p.glow);halo(g,xx,3,12,p.glow+'55')}
 g.restore()
}
function wordOrb(g,x,y,value,m,p,state,t,age,birth){
 const u=clamp(birth/450,0,1);if(!u)return;const c=state==='wrong'?'#ff99b4':state==='correct'?'#fff4bd':p.glow;
 const fade=state==='correct'?1-clamp((age-570)/380,0,1):1;if(!fade)return;
 g.save();g.translate(x,y);g.scale(m.x,m.y);g.translate(0,-57+3*Math.sin(t/450));g.scale(u,u);g.globalAlpha=fade;
 halo(g,0,0,82,c+'70');const q=g.createRadialGradient(-20,-21,3,0,0,55);q.addColorStop(0,'#f0ffff');q.addColorStop(.47,c+'d0');q.addColorStop(1,p.stem+'88');oval(g,0,0,53,53,q);
 g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.arc(0,0,53,0,TAU);g.stroke();line(g,'M-34 -26Q-15 -48 16 -37','#ecfff7bb',3);
 g.font='700 '+(value.length>4?27:32)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#233a48';g.fillText(value,0,0);g.restore()
}
function fungusNest(g,x,y,m,p,charge,t,carried){
 g.save();g.translate(x,y);g.scale(m.x,m.y);
 halo(g,0,-54,110,(carried?'#ffedd2':p.glow)+(charge?'75':'35'));
 path(g,'M-76 0Q-87 -49 -62 -91Q-51 -106 -35 -119Q-43 -69 -19 -46Q0 -117 30 -139Q34 -80 53 -47Q79 -96 86 -73Q96 -29 64 0Z',p.stem);
 line(g,'M-72 -5Q-48 -15 -42 -53Q-20 -34 0 -62Q21 -26 42 -46Q65 -8 71 -5',p.rim,3.5);
 for(let i=0;i<6;i++){const a=PI+i*PI/5,xx=Math.cos(a)*57,yy=-50+Math.sin(a)*31,lit=i<charge;const c=lit?'#ffe4a8':p.shade;oval(g,xx,yy,9,12,c);if(lit){halo(g,xx,yy,23,c+'8e');oval(g,xx-2,yy-3,2.5,4,'#fff9e8')}}
 if(carried){for(let i=0;i<4;i++){let a=t/350+i*1.8;oval(g,Math.cos(a)*47,-53+Math.sin(a)*27,2.3,2.3,'#f5ffd8')}}
 g.restore()
}
function voiceTree(g,x,y,m,p,charge,t){
 g.save();g.translate(x,y);g.scale(m.x,m.y);
 const gl=charge>0?p.glow+'86':p.glow+'35';halo(g,0,-122,170,gl);
 path(g,'M-118 2Q-89 -84 -75 -131Q-115 -193 -70 -221Q-24 -245 0 -191Q32 -262 83 -228Q126 -193 77 -133Q99 -80 118 2L56 1Q32 -64 0 -76Q-40 -62 -63 1Z',p.stem);
 path(g,'M-118 2Q-86 -75 -75 -131Q-116 -199 -70 -221Q-47 -230 -34 -209Q-62 -175 -31 -130Q-61 -80 -61 1Z',p.cap);
 for(let i=0;i<4;i++){const a=(i-1.5)*.59,xx=Math.sin(a)*80,yy=-163-Math.cos(a)*32,lit=i<charge;if(lit)halo(g,xx,yy,39,p.glow+'80');oval(g,xx,yy,12,19,lit?'#fff0be':p.shade)}
 path(g,'M-62 -15Q-47 -107 0 -130Q47 -107 62 -15Z',charge>=4?'#dff6ce':p.shade);
 if(charge>=4){for(let i=0;i<14;i++){const a=t/390+i*2.4;oval(g,Math.cos(a)*66,-66+Math.sin(a)*49,2.5,2.5,'#fff4bd')}}
 g.restore()
}
function sporeCreature(g,x,y,t,i,p,s=1){g.save();g.translate(x,y);g.scale(s,s);const flap=Math.sin(t/180+i)*10;path(g,`M0 -3Q-12 -34 -37 ${-19-flap}Q-28 5 -4 8Q-3 20 0 23Q4 20 5 8Q28 5 37 ${-19-flap}Q12 -34 0 -3Z`,p.rim+'aa');oval(g,0,2,8,13,p.shade);oval(g,2,-4,3,4,p.glow);g.restore()}
function marsh(g,t,camera,p){
 const q=g.createLinearGradient(0,585,0,700);q.addColorStop(0,p.glow+'38');q.addColorStop(1,'#244955ac');g.fillStyle=q;g.fillRect(0,600,1000,100);
 for(let i=0;i<15;i++){const x=((i*151-camera*.4+t*.018)%1200+1200)%1200-100,y=609+(i%5)*18;g.globalAlpha=.21;line(g,`M${x-28} ${y}q26 -7 52 0t21 -1`,p.glow,2+i%2)}g.globalAlpha=1
}
export function paintWoods(g,{camera,time,chapter,metric,activeRow,part,choices,actor,trail=[],travel=null,carried=null,charge=0,bloom=0,explore=false,bursts=[],roundTime=0,retiring=[]}){
 const p=PAL[Math.min(chapter,4)],t=time,sky=g.createLinearGradient(0,0,0,700);p.sky.forEach((c,i)=>sky.addColorStop(i/2,c));g.fillStyle=sky;g.fillRect(0,0,1000,700);
 g.save();g.translate(805-camera*.003%120,113);g.scale(metric.x,metric.y);halo(g,0,0,147,p.rim+'52');oval(g,0,0,38,38,p.rim+'b3');oval(g,-16,9,19,11,p.cap+'44');g.restore();
 for(let l=0;l<3;l++){
  const ratio=[.09,.21,.39][l],shift=camera*ratio,step=[225,275,320][l],first=Math.floor(shift/step)-2,last=first+8;g.globalAlpha=[.26,.46,.71][l];
  for(let i=first;i<last;i++){let x=i*step-shift,seed=i*13+l*31,hh=[240,350,500][l]*(.56+rnd(seed)*.55);const type=((i+l*2)%7+7)%7;if(type===0)farSpire(g,x,730,step+30,hh,l===2?p.mid:p.far,seed);else if(type===1||type===4)trumpet(g,x+step*.35,742,step*.75,hh,p,seed);else if(type===2)lanternVine(g,x+step*.35,742,step*.72,hh,p,seed,t);else if(type===5)shell(g,x+step*.35,742,step*.64,hh,p,seed);else fungus(g,x+step*.35,742,step*(.7+rnd(seed+3)*.54),hh,p,seed,true);
  }g.globalAlpha=1
 }
 // Coloured fog banks with visible spores, no fixed raster backgrounds.
 for(let i=0;i<5;i++){const x=i*260-((camera*.25+t*.008)%220);oval(g,x,650+rnd(i+6)*18,245,42,p.sky[2]+'3a')}
 if(chapter===3)marsh(g,t,camera,p);
 for(let i=0;i<26;i++){const x=((i*127+t*.011-camera*.07)%1160+1160)%1160-80,y=150+rnd(i+122)*500+Math.sin(t/1300+i)*12;g.globalAlpha=.22+.19*Math.sin(t/900+i)**2;oval(g,x,y,1.5+rnd(i),1.5+rnd(i),p.glow);g.globalAlpha=1}
 for(let i=0;i<4;i++){const x=((i*300+t*.028-camera*.19)%1350+1350)%1350-100;sporeCreature(g,x,185+rnd(i+5)*175+Math.sin(t/700+i)*22,t,i,p,.45+rnd(i)*.25)}
 g.save();g.translate(-camera,0);
 for(let i=0;i<COURSE.length;i++){if(inBrood(i)&&i!==STARTS[2])continue;const base=BASES[i];if(base<camera-2450||base>camera+1300)continue;const r=COURSE[i],q=PAL[r.chapter],b=berth(i);
 rootShelf(g,b.x,b.y,Math.max(205,215*metric.x),q,i*11);
 for(let k=0;k<countParts(r);k++){const spots=optionSpots(i,k);for(let l=0;l<spots.length;l++){const s=choicePose(r,k,l,t,i,i===activeRow?roundTime:0);if(s.x<camera-220||s.x>camera+1220)continue;
  if(r.mode==='hear'){if(i!==activeRow||!travel)skyJelly(g,s.x,s.y,metric,q,t,l)}
  else rootShelf(g,s.x,s.y,Math.max(104,142*metric.x),q,i*19+k*9+l)
 }}
 // Permanent structures are part of the map, not spawned at the active question.
 if(inBrood(i))fungusNest(g,b.x,b.y,metric,q,charge,t,inBrood(activeRow)?carried:null);
 if(r.mode==='read')voiceTree(g,b.x,b.y,metric,q,bloom,t);
 }
 if(trail.length>1){for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i];line(g,`M${a.x} ${a.y+8}Q${(a.x+b.x)/2} ${Math.max(a.y,b.y)+65} ${b.x} ${b.y+8}`,'#597e78',12);line(g,`M${a.x} ${a.y+5}Q${(a.x+b.x)/2} ${Math.max(a.y,b.y)+60} ${b.x} ${b.y+5}`,p.glow+'a0',3.1)}}
 // Retiring bulbs remain at their original world-space platforms during camera motion.
 for(const c of retiring){const age=t-c.retired,u=clamp(age/c.duration,0,1);if(u<1&&c.x>camera-180&&c.x<camera+1180)seedPod(g,c.x,c.y,c.value,metric,PAL[c.chapter],c.state,t,t-c.start,t-c.born,c.kind,u)}
 for(const c of choices){const r=COURSE[activeRow],s=choicePose(r,part,c.i,t,activeRow,roundTime);if(r.mode==='hear')wordOrb(g,s.x,s.y,c.value,metric,p,c.state,t,t-c.start,t-c.born);else seedPod(g,s.x,s.y,c.value,metric,p,c.state,t,t-c.start,t-c.born,r.mode==='seed'?'seed':'flower')}
 
 if(END>camera-350&&END<camera+1300){const b=berth(COURSE.length);rootShelf(g,b.x+160,b.y,460,PAL[4],900);voiceTree(g,b.x+210,b.y,metric,PAL[4],4,t);if(explore){for(let i=0;i<3;i++)fungus(g,b.x+40+i*160,b.y+32,105,160+i*30,PAL[4],32+i*7)}}
 if(travel){const u=clamp((t-travel.start)/travel.duration,0,1);if(travel.kind==='jelly')skyJelly(g,actor.x,actor.y,metric,p,t,travel.variant,true);
   else{halo(g,actor.x,actor.y-35,120,p.glow+'53');for(let i=0;i<10;i++){const a=t/250+i*2.4;oval(g,actor.x-20+Math.cos(a)*(20+i*7),actor.y-10+Math.sin(a)*35,2.6,2.6,p.glow)}}}
 for(const b of bursts){const age=t-b.t,u=clamp(age/800,0,1);if(u<1){g.globalAlpha=1-u;for(let i=0;i<13;i++){const q=i*TAU/13;oval(g,b.x+Math.cos(q)*u*110,b.y+Math.sin(q)*u*80,3.5,3.5,p.glow)}g.globalAlpha=1}}
 g.restore();
}
export const CLUES={
 ship:'<svg viewBox="0 0 120 120"><path d="M59 15v73" stroke="#674e68" stroke-width="5"/><path d="M55 18 15 68 55 68Z" fill="#f8e3a9"/><path d="M63 25 99 71 63 71Z" fill="#9fe5d2"/><path d="M8 79h104l-17 26H26Z" fill="#b87f75" stroke="#594a62" stroke-width="3"/><path d="M4 110q14 -8 28 0t28 0t28 0t28 0" stroke="#98e5dc" stroke-width="4" fill="none"/></svg>',
 fish:'<svg viewBox="0 0 120 120"><path d="M88 59 114 35V83Z" fill="#f1b59c" stroke="#6c5570" stroke-width="3"/><ellipse cx="51" cy="59" rx="43" ry="27" fill="#d9d29a" stroke="#6c5570" stroke-width="3"/><path d="M35 37q13 -23 33 -5L55 43M46 79l16 14 6 -16" fill="#e7b2a2" stroke="#6c5570" stroke-width="3"/><circle cx="27" cy="54" r="6" fill="#3b4559"/><path d="M48 39q11 20 0 40" stroke="#b98580" stroke-width="3" fill="none"/></svg>',
 ring:'<svg viewBox="0 0 120 120"><circle cx="59" cy="70" r="34" stroke="#dca15e" stroke-width="13" fill="none"/><circle cx="59" cy="70" r="34" stroke="#ffdf92" stroke-width="4" fill="none"/><path d="M41 27 50 10H70L80 27 60 47Z" fill="#a3e9e8" stroke="#6d9fbc" stroke-width="3"/><path d="M50 10 60 47 70 10M41 27h39" fill="none" stroke="#f3ffff" stroke-width="2"/></svg>',
 duck:'<svg viewBox="0 0 120 120"><path d="M23 64Q4 49 6 39Q23 53 41 52" fill="#f1cb79"/><ellipse cx="58" cy="76" rx="43" ry="25" fill="#f8d889" stroke="#a56f6b" stroke-width="3"/><circle cx="83" cy="40" r="24" fill="#f8e4a1" stroke="#a56f6b" stroke-width="3"/><path d="M102 38 119 45 102 53Z" fill="#ec986e"/><circle cx="91" cy="34" r="4" fill="#59475c"/><path d="M38 71Q60 61 69 78Q50 88 38 71Z" fill="#e8b874"/></svg>'
};

// Shared static ecology for the side-view doors, without gameplay props.
export function drawChamberFungus(g,x,y,w,h,seed,live,alien=false){const p=PAL[alien?3:0]||PAL[0];if(alien){if(seed%2)trumpet(g,x,y,w,h,p,seed);else shell(g,x,y,w,h,p,seed)}else fungus(g,x,y,w,h,p,seed,false,1);if(live)halo(g,x,y-h,w*.55,p.glow+'45')}
