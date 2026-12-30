// Original, transparent vocabulary illustrations for lessons and Sound Book.
// The puzzle-only hieroglyphs deliberately remain independent of this catalogue.
const ink='#48545a',cream='#f2e1bd',ochre='#e5be7e',coral='#d58f81',sage='#8db7a2',teal='#83b8b4',blue='#a4c8d0',lilac='#c1a9c9',wood='#b69778',skin='#edc8a9',dark='#687779';
const p=(d,f='none',s=ink,w=2.6)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const c=(x,y,r,f,s=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'"/>';
const e=(x,y,rx,ry,f,s=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'"/>';
const r=(x,y,w,h,f,rx=3,s=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'"/>';
const g=(t,a)=>'<g transform="'+t+'">'+a+'</g>';
const scale=(x,y,s,a)=>g('translate('+x+' '+y+') scale('+s+')',a);
const face=(x,y,rr=16,hair=true,expression='happy')=>c(x,y,rr,skin)+
 (hair?p('M'+(x-rr)+' '+(y-1)+'q-1 -'+rr+' '+rr+' -'+(rr+2)+'q'+rr+' 0 '+rr+' '+(rr+2)+'v1q-'+rr+' -2 -'+(rr+5)+' -'+(rr*.65)+'l-'+(rr-5)+' '+(rr*.65)+'Z',wood):'')+
 c(x-rr*.34,y+1,1.7,ink,'none')+c(x+rr*.34,y+1,1.7,ink,'none')+
 p(expression==='mad'?'M'+(x-5)+' '+(y+9)+'q5 -7 10 0':expression==='sleep'?'M'+(x-5)+' '+(y+8)+'h10':'M'+(x-5)+' '+(y+7)+'q5 5 10 0');
const head=(x,y,size=1,expression='happy')=>scale(x-16*size,y-16*size,size,face(16,16,15,true,expression));
const person=(x=50,y=31,pose='stand',shirt=teal)=>{
 const limbs={stand:'M-11 20l-11 18m33-18 11 18M-6 48l-3 25h-6m21-25 3 25h6',wave:'M-11 20l-11 18M11 20l10-10 4-15M-6 48l-3 25h-6m21-25 3 25h6',sit:'M-11 20l-12 19M11 20l10 20M-7 46l1 12h22v16h7m-17-28 3 6h22v22h8',run:'M-10 18l-15 13M11 20l15-9M-6 47l-12 18-20 2M6 47l18 15-7 19',hop:'M-10 20l-18-13M11 20l18-13M-6 48l-14 10 12 20M6 48l15 7-3 20',reach:'M-11 20-30 4M11 20l17 3 6-19M-6 48l-3 25h-6m21-25 3 25h6',hug:'M-11 20l-18 11M11 20l18 11M-6 48l-3 25h-6m21-25 3 25h6',kneel:'M-11 20l-11 22M11 20l7 28M-7 47l-19 14v11h-7M5 47l18 21h11',point:'M-11 20l-15 20M11 20l28-7M-6 48l-3 25h-6m21-25 3 25h6',fit:'M-11 20l-8-17 8-13M11 20l8-17-8-13M-6 48l-3 25h-6m21-25 3 25h6'};
 const lim=limbs[pose]||limbs.stand;
 return g('translate('+x+' '+y+')',p(lim,'none',ink,8)+p(lim,'none',skin,4.5)+p('M-10 14Q0 10 10 14L13 39H-13Z',shirt)+p('M-13 39H13L10 49H2L0 46-2 49H-10Z',blue)+face(0,0,13));
};
const heart=(x=50,y=50,s=1)=>scale(x-50*s,y-50*s,s,p('M50 83C-2 51 12 13 50 35 88 13 102 51 50 83Z',coral));
const note=(x=50,y=50,s=1)=>scale(x-50*s,y-50*s,s,p('M34 31V70a11 9 0 1 1-4-7V28l42-12v42a11 9 0 1 1-4-7V28Z',lilac));
const drop=(x=50,y=50,s=1)=>scale(x-50*s,y-50*s,s,p('M50 11q-25 34-25 48a25 25 0 1 0 50 0q0-14-25-48Z',blue)+p('M34 59q-1 10 7 15','none','#e9f6e8',3));
const wave=(x=8,y=76,w=84)=>p('M'+x+' '+y+'q'+(w/8)+' -7 '+(w/4)+' 0t'+(w/4)+' 0t'+(w/4)+' 0t'+(w/4)+' 0','none',teal,3.5);
const stripe=(x=23,y=29,w=54,h=46,f=coral)=>r(x,y,w,h,f,6)+p('M'+x+' '+(y+h/3)+'h'+w+'m-'+w+' '+(h/3)+'h'+w,'none',cream,3);
const book=()=>p('M13 24Q30 17 50 28Q70 17 87 24V79Q68 72 50 85Q32 72 13 79Z',cream)+p('M50 28V85M21 35q13-5 21 3M21 47q13-5 21 3M58 38q13-8 21-3M58 50q13-8 21-3','none',wood,3);
const leaf=(x=50,y=45,s=1)=>scale(x-50*s,y-50*s,s,p('M18 77Q1 25 87 12Q98 85 32 83Z',sage)+p('M14 88 77 23M37 65l-5-29m19 16 25-1','none','#608b78',3));
const woodgrain=(x,y,w,h)=>p('M'+x+' '+y+'q'+w/3+' -5 '+w/2+' 0t'+w/2+' 0M'+x+' '+(y+h)+'q'+w/3+' 4 '+w/2+' 0t'+w/2+' 0','none','#8a705c',2);
const stool=()=>r(56,52,31,8,wood,2)+p('M60 60v26M83 60v26','none',wood,6);
const tree=()=>p('M46 57v35h11V57',wood)+c(32,41,22,sage)+c(68,42,21,sage)+c(50,25,24,'#a8c69a');
const star=(x=50,y=50,s=1)=>scale(x-50*s,y-50*s,s,p('M50 12l10 25 27 2-21 16 7 27-23-15-23 15 7-27-21-16 27-2Z',ochre));
const rock=(x=50,y=58,s=1)=>scale(x-50*s,y-58*s,s,p('M14 76 21 40 49 23 74 34 87 70 73 86H24Z','#b5b8aa')+p('M21 40 48 52 49 23M48 52l25 34M48 52 87 70','none','#858e87',2));
const scissors=()=>p('M43 61 76 15 83 12 80 20 53 68M44 62 23 16 16 12 17 20 38 69',blue)+c(34,76,13,coral)+c(65,76,13,coral)+c(34,76,6,cream)+c(65,76,6,cream)+c(46,53,3,ink);
const food=(x,y,s=1)=>scale(x-50*s,y-50*s,s,e(50,50,40,27,cream)+e(50,50,29,20,coral)+p('M27 50q23-18 46 0m-41 11 36-22','none',ochre,3));
const can=(f=teal)=>r(29,18,42,66,f,7)+e(50,19,21,6,cream)+e(50,83,21,6,f)+p('M39 19h21','none',ink,3);
const bike=p('M26 69 43 39 62 69H26l15-30 33 1M62 69l10-37 12-10M35 35h16M72 32h12','none',sage,4)+c(23,69,17,'none')+c(77,69,17,'none')+c(61,69,3,ink);
const bed=p('M14 73V27M88 73V52','none',wood,8)+r(17,53,70,19,teal,3)+r(20,42,22,11,cream,5)+p('M42 43h35q11 0 11 10v16H42Z',lilac)+p('M10 76h82','none',ink,3);
const cup=p('M24 29h48l-6 54H31Z',cream)+p('M73 40q22-6 20 10-2 15-20 12','none',ink,5)+e(48,29,24,6,'#d1b591');
const cap=p('M17 62Q15 26 52 23q35 2 34 39Z',sage)+p('M17 62q34-8 69 0 16 3 11 13-7 7-46-8Z',ochre)+p('M52 24v35','none','#62917d')+c(52,23,3,ochre);
const pot=p('M20 46H80L72 83Q50 91 28 83Z',teal)+p('M20 53H10q-3 13 15 15m55-15h10q3 13-15 15','none',ink,4)+e(50,46,30,7,cream)+p('M30 41q20-13 40 0','none',wood,4);
const rat=p('M18 72q-23-20-10-31','none',coral,3)+e(45,64,28,18,'#b6a7ac')+c(65,53,12,'#b6a7ac')+c(68,43,6,coral)+p('M73 50l17 10-17 5Z','#b6a7ac')+c(79,56,1.8,ink,'none')+c(90,60,2.2,coral)+p('M27 77v8m26-8v8');
const bear=c(27,27,10,wood)+c(73,27,10,wood)+c(50,47,31,wood)+e(50,62,17,11,cream)+c(38,43,2.5,ink,'none')+c(62,43,2.5,ink,'none')+p('M45 56h10l-5 6Z',ink)+p('M50 62q-6 5-10 0m10 0q6 5 10 0');
const fish=p('M75 50 93 32V68Z',ochre)+p('M10 50q28-31 65 0-37 31-65 0Z',teal)+c(25,46,3,ink,'none')+p('M42 28q-5 23 0 44M39 31l10-13 10 14','none','#568b89',3);
const house=p('M22 43 50 17 78 43V87H22Z',cream)+p('M13 44 50 10 88 44Z',coral)+r(41,58,18,29,wood,1)+r(26,49,12,14,blue,1)+r(63,49,12,14,blue,1);
const net=p('M20 84 52 53','none',wood,7)+e(64,39,27,22,'none')+p('M39 29 74 56M49 19l34 28M38 43l36-22M52 58l37-31','none',sage,2.1);
const bookArt={
 at: person(31,22)+p('M61 48q0-16 15-16t15 16q0 12-15 30-15-18-15-30Z',coral)+c(76,47,5,cream)+p('M17 96h74','none',sage,3),
 bat:p('M49 33 42 18 37 38Q13 15 5 37q13 1 12 21 12-4 19 10l14 9 14-9q7-14 19-10-1-20 12-21-8-22-32 1l-5-20-8 15Z','#a49aac')+c(44,47,2,ink,'none')+c(56,47,2,ink,'none')+p('M47 56q3 4 6 0'),
 bed,
 beg:person(41,20,'kneel')+p('M56 53q11-15 24-10','none',skin,5)+c(80,43,5,skin)+heart(80,23,.36),
 big:e(29,66,10,10,blue)+c(69,53,30,ochre)+p('M12 88h84','none',wood,2),
 bike, bin:p('M23 30h54l-5 58H28Z',sage)+r(17,24,66,9,teal,3)+r(39,15,22,9,cream,3)+p('M37 42l2 34m11-34v34m13-34-2 34','none','#608f82',3),
 bit:p('M18 47Q16 27 35 22Q49 21 60 31Q48 40 59 48Q48 57 63 64L41 83 18 66Z',cream)+p('M22 52 38 44l9 10','none',wood,2)+c(85,32,7,cream)+c(79,54,5,cream)+c(90,68,3,wood),
 bite:p('M50 28Q74 8 88 29Q72 28 72 42Q58 48 71 60Q63 70 78 74Q66 91 50 84Q21 97 14 57Q8 22 29 23 40 23 50 28Z',coral)+p('M50 28q-8-13 6-20','none',wood,4)+leaf(69,17,.35),
 bone:p('M30 29Q14 16 9 29 5 40 19 44L65 81q2 14 15 12 13-3 9-14 13-8 4-17-7-8-20-2L34 32Q46 18 34 11 21 7 18 22Z',cream),
 bug:e(50,55,21,28,coral)+c(50,27,11,ink)+p('M50 32v49M30 46 16 38M28 59 12 59M31 72 17 81m53-35 14-8M72 59h16M69 72l14 9','none',ink,3)+c(39,49,4,ink,'none')+c(62,62,4,ink,'none'),
 cab:r(11,45,78,26,ochre,6)+p('M25 45l10-20h33l14 20Z',ochre)+p('M36 29h27l9 15H29Z',blue)+r(43,18,16,7,cream,1)+c(29,72,10,dark)+c(73,72,10,dark)+c(29,72,4,cream)+c(73,72,4,cream),
 cake:r(15,45,70,38,cream,7)+p('M15 49q9 15 18 0 8 15 17 0 9 15 17 0 9 15 18 0V43H15Z',coral)+p('M16 67h68','none',wood,3)+r(47,24,6,19,lilac,1)+p('M50 7q-12 15 0 16 12-1 0-16Z',ochre),
 can:can(sage), cane:p('M50 89V25q0-19 17-19t17 17','none',wood,9)+p('M50 84v-6','none',ink,7),
 cap, cape:p('M35 14q15 12 30 0L89 90q-40-13-78 0Z',coral)+p('M35 14q15 25 30 0','none',cream,4)+p('M39 41 28 79M61 41l11 38','none','#b27169',3),
 cave:rock(50,57,1.05)+p('M28 87V66q0-27 22-27t22 27v21Z',dark)+p('M31 86V67q0-19 19-19t19 19v19','none',wood,3),
 cod:fish+p('M23 53h-7m25 2q-4 6-1 9','none',ink,2),
 code:r(9,18,82,58,dark,5)+p('M10 25h80M42 76v11H26m32-11v11h16','none',ink,3)+p('M35 39 25 47l10 8m30-16 10 8-10 8M54 34l-8 26','none',sage,4),
 coke:can(coral)+p('M29 34h42v35H29Z',cream)+p('M35 49q8-9 15 0t15 0','none',coral,3),
 con:head(31,38,1.1,'mad')+p('M9 83q8-28 23-28t24 28Z',dark)+p('M66 52 84 45 91 69 70 74Z',cream)+p('M64 43 83 81','none',coral,5),
 cone:p('M27 45 50 93 73 45Z',ochre)+p('M29 45h42m-37 12 28 20m-17-30 20 15M65 55 40 75','none',wood,2)+c(50,34,25,coral),
 cop:head(50,44,1.1)+p('M32 80q0-22 18-20t18 20Z',blue)+p('M28 36 30 20 70 20l2 16Z',dark)+p('M25 36q25 4 50 0l-5 7H30Z',blue)+star(50,26,.26),
 cope:person(47,19,'fit',sage)+heart(76,50,.44),
 cot:scale(5,8,.9,bed)+p('M25 64v-33m12 33v-33m12 33v-33m12 33v-33m12 33v-33','none',wood,3)+p('M15 31h72','none',wood,4),
 cove:p('M5 18q24-7 40 9l-8 15Q29 65 50 73q25-7 20-27L58 28 95 18V89H5Z',sage)+p('M33 26q-15 26-5 43 20 29 52-2 10-14-4-41l19-7v70H5V18Z',blue)+wave(11,73,80),
 cub:scale(10,5,.8,bear)+p('M30 78q20-19 40 0v13H30Z',wood)+c(27,76,9,wood)+c(73,76,9,wood),
 cube:p('M17 32 48 15 84 32 84 72 51 91 17 73Z',blue)+p('M17 32 51 50 84 32M51 50v40','none',ink,3),
 cup,cut:scissors(),cute:scale(0,9,.9,bear)+heart(81,19,.45),
 dam:p('M6 22H94V65H6Z',wood)+p('M6 37h88M6 51h88M25 22v43m48-43v43','none',cream,3)+p('M37 28h26v40q0 7-13 15-13-8-13-15Z',teal)+wave(5,83,90),
 dig:p('M20 21 56 57','none',wood,6)+p('M57 54l10-5 18 21-2 11-12 4-20-21Z',dark)+p('M13 84q15-11 26 0t25 0h22','none',wood,4)+p('M16 15q-9 9 4 11l9-9q-4-12-13-2Z',cream),
 dot:c(50,50,14,coral),
 fan:r(45,58,10,28,dark,2)+p('M30 86h40l9 6H21Z',sage)+c(50,41,34,'#d9e4d8')+c(50,41,27,'none')+p('M50 41Q19 36 26 20Q45 13 50 41Q61 8 76 19Q88 35 50 41Q79 52 64 68Q44 76 50 41Z',teal)+c(50,41,6,dark),
 fig:p('M50 11q4 14 19 28Q90 53 80 75T50 88 20 75Q10 53 31 39 46 25 50 11Z',lilac)+p('M50 25q-6 10-5 19','none','#9678a0',3)+p('M30 57Q50 37 70 57q-2 24-20 26-18-2-20-26Z',coral)+c(45,58,2,cream)+c(56,67,2,cream)+c(42,72,2,cream),
 fin:fish+p('M41 32 51 10 60 33Z',ochre)+p('M42 43 50 15 60 42','none',ink,2),
 fit:person(50,22,'fit',coral)+p('M4 10h12m-6-6v12m74-6h12m-6-6v12','none',ochre,3),
 fog:p('M9 40q10-15 24-5 9-24 28-8 27-7 30 15-5 10-20 10H19Z','#d7d6da')+p('M9 63h82M17 75h66M30 87h40','none','#9eacb0',5),
 fun:person(30,24,'hop',lilac)+person(71,22,'hop',sage)+star(50,13,.35),
 fuse:r(22,40,56,20,cream,5)+r(22,40,12,20,dark,2)+r(66,40,12,20,dark,2)+p('M34 50q8-18 16 0t16 0','none',coral,3)+star(80,23,.4),
 game:p('M15 45q3-18 20-18h30q17 0 20 18l10 23q1 20-13 20-10 0-20-20H38Q20 89 12 85q-10-5-5-17Z',lilac)+p('M24 47h20M34 37v20','none',ink,4)+c(74,42,4,coral)+c(82,52,4,ochre)+c(66,52,4,sage),
 gap:p('M4 41h38v42H4ZM65 41h31v42H65Z',wood)+p('M42 37h23m-19-4-4 4 4 4m15-8 4 4-4 4','none',teal,3),
 gate:p('M17 18v78M83 18v78','none',wood,6)+p('M20 33h60v47H20Z',sage)+p('M32 33v47M44 33v47M56 33v47M68 33v47M20 46l60 27','none',wood,3),
 get:person(32,23,'reach',sage)+r(63,10,26,21,ochre,2)+p('M76 5v14','none',cream,1.7),
 hen:e(42,65,29,22,cream)+p('M18 62 8 36 27 46 35 58Z',ochre)+c(67,38,20,cream)+p('M58 19q-9-11 0-11l5 8q1-13 8-8l3 10Z',coral)+p('M86 37l9 6-9 7Z',ochre)+c(74,35,3,ink,'none')+p('M36 87v6m20-6v6M31 93h10m10 0h10'),
 hide:person(54,22,'stand',lilac)+p('M41 39h55v55H41Z',wood)+woodgrain(48,57,40,23)+p('M41 39v55','none',ink,4),
 hit:p('M15 78 60 31l8 8-45 47Z',wood)+p('M47 16 60 8 84 33 71 46Z',dark)+star(76,62,.38)+p('M7 88h83','none',ink,2),
 home:house,hop:person(48,16,'hop',sage)+p('M22 91q28-9 56 0M13 79l-5-6m79 6 5-6','none',teal,3),
 hope:person(37,28,'reach',lilac)+star(77,13,.55),
 hot:c(50,20,11,ochre)+p('M43 15V6m14 9 8-7M30 20h-9m57 0h-9M34 31l-8 8','none',ochre,3)+p('M43 38h14v31a14 14 0 1 1-14 0Z',cream)+p('M50 49v31','none',coral,6)+c(50,82,7,coral,'none'),
 hug:scale(1,8,.85,person(39,25,'hug',teal))+scale(42,8,.85,person(39,25,'hug',coral))+heart(50,15,.32),
 hut:p('M19 46Q50 3 81 46V85H19Z',cream)+p('M8 48Q50-13 92 48Z',wood)+p('M20 47 50 17M34 47 50 17 66 47M80 47 50 17','none','#8a705c',3)+p('M39 85V57q11-10 22 0v28Z',dark),
 jet:p('M9 49 44 44 62 12 74 12 67 43 91 48 95 57 66 62 74 85 62 85 44 64 11 59Z',blue)+p('M10 62l-7 9m11-5-6 10','none',ochre,3)+p('M44 44h20l-4 6H44Z',cream),
 jog:person(50,16,'run',sage)+p('M6 35h14M8 48h11M13 61h9','none',teal,3),
 jug:p('M32 17h30l-3 13q20 19 20 42 0 18-31 18T17 72q0-23 20-42Z',lilac)+p('M62 37q34 0 30 24-3 15-17 10','none',ink,5)+p('M27 58q22 9 46 0','none',cream,4),
 kid:person(50,21,'wave',ochre),
 kit:r(15,32,70,50,sage,6)+p('M36 31V18h28v13M15 52h70','none',ink,4)+r(45,45,10,14,cream,2)+p('M26 65h13m-6-6v12M62 61l-9 10','none',cream,3),
 lack:r(13,40,75,34,cream,7)+c(29,57,10,sage)+c(50,57,10,sage)+c(71,57,10,'none','#acb4aa')+p('M65 51l12 12m0-12-12 12','none',coral,2),
 lad:person(50,20,'stand',blue),
 lake:p('M4 55 25 21l15 26 24-35 32 44Z',sage)+e(50,70,44,19,blue)+wave(15,67,70)+wave(24,77,52),
 leg:p('M32 10h27l-7 37 13 25 19 9q5 8-8 8H48L30 52Z',skin)+p('M30 52l6-31','none',wood,3),
 like:heart(50,49,.93),
 lip:p('M12 48q19-12 38-5Q69 36 88 48 50 84 12 48Z',coral)+p('M12 48q19 8 38 4 19 4 38-4','none',ink,2.5),
 lock:p('M31 42V29a19 19 0 0 1 38 0v13','none',dark,8)+r(24,41,52,46,ochre,7)+c(50,59,6,ink)+p('M50 63v12','none',ink,5),
 log:p('M27 30 77 42v39L27 69Z',wood)+e(27,49,18,19,cream)+e(27,49,11,12,'none','#aa8466')+c(27,49,4,wood)+woodgrain(43,43,39,26)+e(77,62,15,19,wood),
 lot:[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>c(17+i%4*22,24+Math.floor(i/4)*25,8,[ochre,teal,lilac][i%3])).join(''),
 mad:scale(5,5,.9,face(50,50,43,false,'mad'))+p('M26 35l16 8m16 0 16-8','none',ink,4),
 man:head(50,29,1.5)+p('M25 89V61Q25 46 50 46T75 61V89Z',teal)+p('M40 50 50 66 60 50','none',cream,3)+p('M40 37q10 12 20 0l-4 9-6 5-6-5Z',wood)+p('M18 89h64','none',wood,2),
 map:p('M10 23 34 15 65 27 90 18V79L65 88 34 76 10 85Z',cream)+p('M34 15v61M65 27v61','none',wood,2)+p('M20 63q9-22 26-8t27-16','none',coral,3)+p('M73 29l12 12m0-12-12 12','none',ink,3)+leaf(25,40,.25),
 mat:r(8,33,84,43,lilac,4)+r(15,39,70,31,'none',4)+p('M8 29h84m-77 47v6m7-6v6m7-6v6m7-6v6m7-6v6m7-6v6m7-6v6m7-6v6m7-6v6m7-6v6','none',wood,2),
 mate:scale(9,6,.82,person(30,25,'wave',teal))+scale(41,6,.82,person(30,25,'wave',ochre)),
 men:scale(4,6,.75,head(30,29,1.1))+scale(43,6,.75,head(30,29,1.1))+p('M8 80V55q0-17 18-17t18 17v25ZM56 80V55q0-17 18-17t18 17v25Z',sage)+p('M16 58h20m28 0h20','none',cream,3),
 met:scale(2,8,.78,person(30,25,'reach',sage))+g('translate(98 8) scale(-.78 .78)',person(30,25,'reach',lilac))+star(50,13,.32),
 mop:p('M67 12 45 72','none',wood,7)+p('M27 68q18-6 31 2l-1 22H18Z',cream)+p('M30 73l-5 17m15-17-3 18m11-18-1 18','none','#b1a890',2),
 mug:cup+p('M32 49h34v17H32Z',sage),
 mule:c(36,32,12,wood)+p('M25 36Q8 9 21 8q12 4 21 25m20 0Q81 5 89 11q2 16-16 28',wood)+e(50,55,30,31,wood)+e(50,73,22,14,cream)+c(38,53,3,ink,'none')+c(62,53,3,ink,'none')+p('M50 73q-7 6-15 0m15 0q7 6 15 0'),
 nap:bed+head(31,48,.62,'sleep')+p('M57 13h14l-14 12h14m5-19h11L76 17h11','none',teal,2.4),
 net,
 nose:p('M40 17Q51 5 58 19L62 46q15 9 16 23-1 10-17 8-7 13-16 0-16 2-17-8 1-14 12-23Z',skin)+p('M37 69q5-9 9 0m11 0q5-9 10 0','none',wood,2.5),
 not:c(50,50,39,cream)+p('M24 75 76 25','none',coral,9),
 note:note(),
 nut:p('M50 13q17 5 19 15l-2 9q16 20 1 45-18 15-36 0-15-25 1-45l-2-9q2-10 19-15Z',wood)+p('M32 37h36M34 26h32M41 42l-3 28m20-28 3 29','none',cream,3),
 pan:e(37,57,30,18,dark)+p('M7 57v7q30 24 60 0v-7','none',ink,3)+e(37,54,30,15,'#b9b9a9')+p('M63 53 89 33q9-4 8 3L68 61Z',wood),
 pat:scale(0,8,.73,person(33,27,'point',sage))+scale(53,9,.47,bear)+p('M64 25l9 6m-19-9 2 10','none',ochre,3),
 peg:r(35,13,13,75,wood,2)+r(52,13,13,75,wood,2)+p('M35 45h30v10H35Z',dark)+p('M39 61 44 78m18-17-5 17','none',cream,2),
 pen:p('M20 72 69 13q9-6 18 8L36 86 11 94Z',blue)+p('M16 82 29 91 11 94Z',ink)+p('M68 14 82 27 77 34 64 20Z',dark)+p('M71 33 90 29','none',ink,3),
 pet:scale(0,11,.75,bear)+heart(77,30,.53),
 pin:p('M22 89 74 25','none',dark,3)+c(76,23,12,coral)+p('M70 17q6-6 11 0','none',cream,2),
 pine:p('M42 69v23h16V69',wood)+p('M50 7 78 48H63L88 79H12L37 48H22Z',sage)+p('M50 14v63M29 73l21-19m21 19-21-19','none','#648d75',2.5),
 pit:e(50,62,43,27,wood)+e(50,62,32,18,dark)+p('M11 46q39-13 78 0','none',cream,3),
 pop:p('M50 9 60 32 84 19 77 41 96 50 76 60 86 84 61 74 50 95 39 74 14 84 24 60 4 50 23 41 16 19 40 32Z',ochre)+p('M34 40 66 60m0-20-32 20','none',coral,4),
 pot,
 rat,
 red:r(16,16,68,68,'#c98379',13),
 ride:bike+scale(18,0,.55,person(50,21,'sit',coral)),
 rock:rock(),
 rope:p('M38 15Q80 7 83 40Q87 76 50 81Q8 77 12 46q2-22 31-25 29-3 29 25-2 21-24 22Q27 67 26 46q1-15 19-15t15 16q-1 11-15 9','none',wood,8)+p('M50 81q20 11 40 6','none',wood,8)+p('M20 39l7 5m47-10 6 2m-29 38v7','none',cream,2),
 rose:p('M50 48v42','none',sage,5)+leaf(36,64,.38)+leaf(66,71,.38)+c(38,34,15,coral)+c(61,34,15,coral)+c(50,21,15,coral)+c(50,40,20,coral)+p('M40 35q17-14 23 4-4 11-15 6','none','#a65e69',3),
 rub:r(53,57,30,26,cream,3)+p('M15 45 38 29q6-4 9 4l4 10 19 8q6 4 0 10L45 78 27 74Z',skin)+p('M35 42l17 15m-24-4 16 11M64 24h24m-4-4 4 4-4 4M88 38H64m4-4-4 4 4 4','none',teal,2.5),
 rug:r(13,23,74,54,coral,3)+r(21,30,58,40,cream,2)+p('M50 30 68 50 50 70 32 50Z',sage)+p('M13 25H6m7 9H6m7 9H6m7 9H6m7 9H6m7 9H6M87 25h7m-7 9h7m-7 9h7m-7 9h7m-7 9h7m-7 9h7','none',wood,2),
 run:person(50,16,'run',coral)+p('M7 38h13M6 50h15M9 62h12','none',ochre,3),
 sat:stool()+person(49,11,'sit',ochre),
 sit:stool()+person(49,11,'sit',teal),
 sock:p('M36 16H65L61 55q25 8 23 26-2 13-22 9L26 77q-11-7-8-22Z',lilac)+p('M36 16h29l-2 12H32Z',cream)+p('M21 63q18 1 25 22','none',coral,3),
 tag:p('M17 46 48 13h37v38L52 84Z',ochre)+c(73,25,5,cream)+p('M73 25Q52 20 66 4','none',wood,3)+p('M35 49 56 69m-10-31 21 20','none',ink,2),
 tap:p('M19 22h40v13H43v16h25q18 0 18 18v9H69v-9H45v17H27V58q0-7 8-7V35H19Z',teal)+p('M25 18h28m-14-5v9','none',wood,4)+drop(78,89,.25),
 tape:e(45,48,34,34,ochre)+e(45,48,16,16,cream)+p('M75 35 94 62 78 80 64 69 77 55Z',cream)+p('M88 60l-12 15','none',wood,2),
 ten:[0,1,2,3,4,5,6,7,8,9].map(i=>c(12+i%5*19,34+Math.floor(i/5)*29,7,i<5?teal:ochre)).join(''),
 time:c(50,50,39,cream)+p('M50 50V26m0 24 17 12','none',ink,4)+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>c(50+Math.sin(i*Math.PI/6)*32,50-Math.cos(i*Math.PI/6)*32,i%3===0?2.4:1.2,dark,'none')).join(''),
 tin:can('#cbd2cc'),
 tip:p('M24 66 59 16 76 28 42 78 17 91Z',ochre)+p('M17 91 24 66 42 78Z',cream)+p('M17 91 20 80 27 85Z',ink)+p('M72 74 35 84m30-15 7 5-5 8','none',coral,3),
 tub:p('M13 53H87L78 82H23Z',blue)+e(50,53,37,8,cream)+p('M25 83v8m49-8v8M17 48V21q0-10 10-10t10 10','none',ink,4)+c(36,48,10,cream)+c(51,42,13,cream)+c(66,47,9,cream),
 tube:p('M32 18h36l10 54H22Z',sage)+r(35,73,30,14,cream,2)+p('M33 15h34M30 39h40v22H30Z',cream),
 tune:note(50,48,1.05)+note(82,20,.43),
 type:r(8,24,84,54,blue,5)+[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].map(i=>r(15+i%6*12,31+Math.floor(i/6)*12,8,8,cream,1)).join('')+r(29,68,42,5,cream,1),
 wet:drop(37,33,.6)+drop(66,29,.45)+p('M24 62 36 48h28l12 14-9 23H33Z',teal)+wave(17,87,66),
 wig:p('M17 77V42q0-28 33-28t33 28v35L69 83V48Q51 46 36 33l-5 44Z',wood)+p('M25 35q12-15 25-15M72 29q8 12 6 38m-54-8v16','none','#846951',3),
 win:person(32,21,'hop',sage)+p('M62 18h28v23q0 21-14 21T62 41Z',ochre)+p('M62 25H54q-4 18 8 20m28-20h8q4 18-8 20','none',wood,3)+p('M76 62v16m-15 0h30','none',wood,5)+star(76,38,.35)
};
export const vocabularyPicture=w=>Object.prototype.hasOwnProperty.call(bookArt,w)?'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="'+ink+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+bookArt[w]+'</g></svg>'):null;
export const vocabularyPictureWords=Object.freeze(Object.keys(bookArt));
