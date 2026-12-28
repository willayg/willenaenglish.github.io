// Miniature landscapes for the journey chart. Same clean vector/diorama language
// as Worlds Beyond, but each location depicts the actual Phonics Genius realm.
const palettes={
 forest:['#234b58','#79b6a0','#b6d9aa','#f7b5ba'],river:['#a46467','#d6ac7a','#ffe0ad','#74d4cb'],
 'short-a':['#477b6a','#93c797','#e3efad','#ffb0a0'],'short-e':['#6b527b','#b18bc1','#f4d6ed','#f6b77c'],
 'short-i':['#315d7e','#86bccc','#e8f8f8','#9bdbf7'],'short-o':['#773e4e','#cb826d','#f9c99b','#fbc17b'],
 'short-u':['#4b4b81','#9193c6','#e2dafb','#e1c3fb'],frozen:['#426f90','#8ec2dc','#effaff','#b6d9f8'],
 'long-a':['#51447d','#9a86ca','#e5bcfb','#bb82f3'],'long-i':['#315c61','#64bc9d','#c1fbe0','#79edc1'],
 'long-o':['#653d4c','#ac665f','#ffbf99','#ff8f77'],'long-u':['#344b88','#639ac9','#a6d7ff','#83caff'],
 bridge:['#aa7659','#dcb77e','#f8e2b1','#a3db9b'],tombs:['#594781','#a47bc1','#ffd4e5','#ffaebf'],
 'echo-long':['#806661','#bf997d','#ffe2ad','#cabae8'],whisper:['#3b5e6d','#7da899','#bfe3c8','#e7baf1'],
 windcliff:['#416b85','#79b8cc','#dcf8ea','#b4ece7'],alien:['#74496d','#b87998','#ffd6b0','#e7b3ed'],
 'echo-review':['#645875','#aa99bf','#f7dab2','#f5c77b'],wall:['#6a6a72','#bea27f','#ffe4b3','#f8ca75']
};
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const line=(d,c,w=2,extra='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra);
const ell=(x,y,rx,ry,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+a+'"/>';
const cir=(x,y,r,c,a=1)=>ell(x,y,r,r,c,a);
function tree(x,y,s,c,d,pine=false){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-3 1Q-2-14-5-25L-1-31 3-20 9-27 11-23 4-12 3 2Z',d)+(pine?path('M0-47-16-22-9-23-22-5 0-9 19-5 9-24 15-23Z',c)+path('M0-47V-9l19 4-10-19 6 1Z',d,'opacity=".25"'):path('M-3-13C-30-7-33-28-15-33-16-49 6-50 12-36 35-35 32-12 14-11Z',c)+path('M-13-27Q0-39 12-30', 'none','stroke="#ffffff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"'))+'</g>'}
function gem(x,y,s,c,d){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-9 0-13-21 0-43 12-25 9 0Z',c)+path('M0-43 3-16 9 0 12-25Z',d)+path('M-13-21 0-43 3-16-9 0Z','#ffffff','opacity=".23"')+line('M0-43 3-16 9 0','#ffffff',.8,'opacity=".5"')+'</g>'}
function mushroom(x,y,s,c,d){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-4 1-5-20H5L5 1Z','#efc8b3')+path('M-23-19Q-21-38 0-40T23-19Q0-10-23-19Z',c)+path('M-23-19Q0-12 23-19Q11-9-6-12Z',d)+cir(-8,-28,2.5,'#ffe9d2',.8)+cir(8,-24,3,'#ffe9d2',.7)+'</g>'}
function arch(x,y,s,c,d){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-27 1V-23Q-27-49 0-49T27-23V1H15V-23Q15-36 0-36T-15-23V1Z',c)+path('M15 1V-24Q15-36 0-36l8-5Q24-37 24-22V1Z',d)+line('M-25-23h11M15-23h10M-18-41l8 8M18-41l-8 8',d,2)+'</g>'}
function falls(x,y,c){return path('M'+(x-8)+' '+y+'q8 9 6 20l-2 18h19l-3-22q0-10-5-16Z',c)+line('M'+x+' '+(y+2)+'q8 10 2 30','#f2ffff',2.4,'opacity=".7"')+ell(x+5,y+39,22,6,c,.65)}
function mountain(x,y,s,c,d,snow=false){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-43 0-25-30-12-24 4-68 21-31 37-18 48 0Z',c)+path('M4-68 21-31 37-18 48 0 7 0 13-24Z',d)+(snow?path('M-12-24 4-68 21-31 8-36 2-28-4-36Z','#f3faf7'):'')+'</g>'}
function scenery(id,d,m,l,a){
 let s='';
 switch(id){
 case 'forest':case 'whisper':case 'short-a':
 s+=mountain(100,94,1.4,d,m)+tree(48,88,.94,m,d)+tree(85,105,1.43,id==='short-a'?'#e7a2a1':l,d)+tree(151,98,1.25,id==='whisper'?'#c4afe4':m,d)+tree(122,82,.76,m,d)+tree(37,110,.72,a,d);s+=line('M42 121Q81 101 109 115T167 111',l,5,'opacity=".6"');break;
 case 'river':case 'bridge':
 s+=mountain(59,99,1.35,m,d)+mountain(157,90,1.2,l,m)+path('M33 89Q84 79 103 103T170 134H114Q83 111 31 114Z',a)+line('M51 103Q94 93 119 118T158 130','#d8ffff',2,'opacity=".7"');
 s+=tree(155,101,.85,'#86ae83',d)+tree(45,102,.57,'#a9c486',d);
 if(id==='bridge'){s+=line('M63 110Q101 137 142 110','#56775e',8)+line('M63 107Q102 128 142 107','#e3c6a0',8,'stroke-dasharray="10 3"');}else s+=falls(129,76,a);break;
 case 'short-e':case 'alien':
 s+=mountain(100,101,1.3,d,m)+mushroom(57,99,1.06,a,d)+mushroom(118,103,1.55,id==='alien'?'#efc49f':l,d)+mushroom(151,116,.67,a,d)+mushroom(83,120,.65,m,d);if(id==='alien')s+=line('M37 120q-8-23 8-37M159 92q19-19 12-36',l,3)+cir(172,55,7,a);break;
 case 'short-i':case 'frozen':case 'short-u':
 s+=mountain(100,106,1.6,m,d,true)+mountain(50,103,.82,l,m,true)+ell(100,116,69,17,a,.75)+line('M48 115q36 10 96-3','#fff',2,'opacity=".7"');
 if(id==='frozen'){s+=arch(104,117,.96,l,d)+tree(49,106,.82,m,d,true)+tree(159,111,.85,m,d,true)}else {s+=gem(54,110,.65,l,d)+gem(151,104,1.05,a,d);if(id==='short-u')s+=path('M127 26a17 17 0 1 0 21 22Q125 48 127 26Z','#fff3c9')}break;
 case 'short-o':case 'long-o':
 s+=mountain(98,103,1.6,m,d)+path('M95 54 105 78 86 96 107 112 95 125H130L120 108 101 95 116 78 106 55Z',a)+line('M99 57 110 78 96 96 116 109 109 125','#fff0ae',3);s+=mountain(40,111,.68,d,m)+mountain(159,118,.82,m,d);if(id==='long-o')s+=line('M58 92q-12-10 0-24t0-22M145 114q-12-10 0-24','#ffd8c5',3,'opacity=".35"');break;
 case 'long-a':case 'long-i':case 'long-u':
 s+=path('M17 77Q45 26 91 34T183 73V103L158 72 144 89 126 62 101 82 73 57 59 88 38 77 17 108Z',d)+path('M26 113Q90 83 176 111L167 128H43Z',m)+ell(105,119,53,12,a,.82);
 s+=gem(45,101,1.22,l,m)+gem(62,109,.74,a,d)+gem(150,106,1.4,a,d)+gem(167,113,.58,l,d)+arch(103,110,.85,l,d)+line('M66 121q38-8 80 1','#e8ffff',1.8,'opacity=".76"');break;
 case 'tombs':
 s+=mountain(100,102,1.4,d,m)+arch(107,107,1.27,l,d)+tree(45,113,.82,a,d)+tree(158,113,.87,m,d);for(let i=0;i<9;i++)s+=cir(35+(i*47)%130,38+(i*29)%71,1.5+(i%3)*.5,'#fff9d5',.85);break;
 case 'windcliff':
 s+=mountain(78,109,1.5,l,m)+mountain(146,109,1.03,m,d)+path('M32 79 85 58 143 68 92 89Z',a)+line('M92 89 103 52',l,2)+path('M103 33 123 51 103 76 83 51Z','#f8c2a0')+line('M20 59q27-15 53-12M126 32q25-7 47 3','#efffff',2,'opacity=".65"');break;
 case 'echo-long':case 'echo-review':case 'wall':
 s+=mountain(100,102,1.35,d,m)+path('M49 116V73L100 41 151 73V116Z',m)+path('M100 41 151 73 151 116H100Z',d)+arch(100,117,1.1,l,d)+path('M38 72 100 35 163 72 151 80 100 49 49 80Z',l);
 if(id==='wall')s+=path('M99 47l5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 12-2Z','#fff2af');else s+=gem(47,118,.65,a,d)+gem(155,117,.7,a,d);break;
 }
 return s;
}
export function miniatureRealm(p){
 const [d,m,l,a]=palettes[p.id]||palettes.forest,k='startrail-'+p.id,shape='M100 12C144 10 182 38 185 78S152 137 100 139 15 116 15 78 55 12 100 12Z';
 return '<svg viewBox="0 0 200 151" aria-hidden="true"><defs><radialGradient id="'+k+'-halo"><stop stop-color="'+a+'" stop-opacity=".36"/><stop offset="1" stop-color="'+a+'" stop-opacity="0"/></radialGradient><linearGradient id="'+k+'-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+d+'"/><stop offset=".8" stop-color="'+m+'"/><stop offset="1" stop-color="'+l+'"/></linearGradient><clipPath id="'+k+'-mask"><path d="'+shape+'"/></clipPath></defs>'+ell(100,77,99,75,'url(#'+k+'-halo)')+path(shape,'url(#'+k+'-sky)')+'<g clip-path="url(#'+k+'-mask)">'+cir(137,40,18,l,.38)+path('M4 95Q43 55 78 79T152 62L196 87V151H4Z',d,'opacity=".6"')+scenery(p.id,d,m,l,a)+path('M12 125Q58 132 87 123T185 119L185 151H12Z',d,'opacity=".45"')+'</g>'+path(shape,'none','stroke="'+l+'" stroke-opacity=".78" stroke-width="1.6"')+line('M27 49Q48 19 85 15',l,2,'opacity=".67"')+'</svg>';
}
