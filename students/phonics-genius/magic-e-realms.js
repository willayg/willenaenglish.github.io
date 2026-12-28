// The authored cave expedition reuses one game engine and one set of maps.
// Each region owns its words, gemstone door, atmosphere and end set-piece.
export const REALMS={
 a:{title:'Crystal Lake',door:'Amethyst',next:'i',entry:'surface',ending:'falls',filter:'none',crystals:1,animals:0,water:['#182d40','#152e40','#102438','#101b30','#080f20'],gem:['#f0d9ff','#b88bed','#694292','#9b72cb','#e1c6fc','#46316b'],light:'#b888ff',examples:['cap','cape']},
 i:{title:'Amethyst Depths',door:'Emerald',next:'o',entry:'cave',ending:'rapids',filter:'hue-rotate(32deg) saturate(1.18)',crystals:1.1,animals:2,water:['#293450','#24394f','#1b2b47','#151d36','#0e152a'],gem:['#e2ffe2','#76dca4','#287653','#4daa85','#b8f9d2','#1f5547'],light:'#69efa9',examples:['kit','kite']},
 o:{title:'Ember Hollows',door:'Ruby',next:'u',entry:'cave',ending:'geyser',filter:'sepia(.45) saturate(1.25) hue-rotate(325deg) brightness(.69)',crystals:.45,animals:4,water:['#544044','#40333d','#2c2832','#201b2b','#100e1c'],gem:['#ffe0d8','#f37487','#962c44','#c94563','#ffb4b7','#571a33'],light:'#ff6b67',examples:['hop','hope']},
 u:{title:'Sapphire Sanctuary',door:'Sapphire',next:null,entry:'cave',ending:'falls',filter:'hue-rotate(345deg) saturate(1.35)',crystals:1.65,animals:3,water:['#163c60','#12405d','#102b50','#101d40','#080f29'],gem:['#d7f4ff','#65b9ff','#235caa','#467dd1','#b0d9ff','#193d79'],light:'#67c6ff',examples:['cub','cube']}
};
export const VOWEL=(()=>{try{const v=new URLSearchParams(globalThis.location?.search||'').get('vowel');return Object.hasOwn(REALMS,v)?v:'a'}catch{return 'a'}})();
export const REALM=REALMS[VOWEL];
export const VOWELS=['a','i','o','u'];
export const longSymbol=VOWEL+'_e';
export const formatVowel=v=>/^[aiou]_e$/.test(v)?v[0]+'·e':v;
export function blendSound(r){return r.sound||(r.vowel.endsWith('_e')?'long_':'short_')+VOWEL}
export const COURSE={
 i:{
 blends:[['kit','k','t',0],['kite','k','t',1],['pin','p','n',0],['pine','p','n',1],['bit','b','t',0],['bite','b','t',1]],
 crossings:[['kite','kit',['kat','kot','kut','kin']],['pine','pin',['pan','pen','pon','pit']],['bike','bik',['bak','bok','buk','bit']],['ride','rid',['rad','rod','rud','rip']],['hide','hid',['had','hod','hud','hit']],['time','tim',['tam','tom','tum','tin']]],
 rapids:[['kite','kit','kate'],['pin','pine','pan'],['bike','bake','bik'],['ride','rid','rode'],['hide','hid','had'],['time','tim','tame'],['bite','bit','bat'],['pine','pin','pane']],
 gate:[['kite','kit','bite'],['pine','pin','fine'],['bike','bake','bik'],['ride','rid','rode'],['hide','hid','side'],['time','tim','tame']]
 },
 o:{
 blends:[['hop','h','p',0],['hope','h','p',1],['not','n','t',0],['note','n','t',1],['cod','c','d',0],['code','c','d',1]],
 crossings:[['cone','con',['can','cun','cin','cot']],['home','hom',['ham','him','hum','hop']],['rope','rop',['rap','rip','rup','rod']],['bone','bon',['ban','bin','bun','bot']],['nose','nos',['nas','nis','nus','not']],['rose','ros',['ras','ris','rus','rot']]],
 rapids:[['cone','con','cane'],['hop','hope','hip'],['home','hom','ham'],['rope','rip','ripe'],['bone','bon','ban'],['nose','nos','nice'],['rose','ros','rise'],['hope','hop','hype']],
 gate:[['cone','con','cane'],['home','hom','hope'],['rope','rop','ripe'],['bone','bon','bane'],['nose','nos','note'],['rose','ros','rise']]
 },
 u:{
 blends:[['cub','c','b',0],['cube','c','b',1],['cut','c','t',0],['cute','c','t',1],['tub','t','b',0],['tube','t','b',1,'vowel_extra_oo_long']],
 crossings:[['cube','cub',['cab','cob','cib','cut']],['cute','cut',['cat','cot','cit','cub']],['mule','mul',['mal','mel','mil','mug']],['tube','tub',['tab','tib','tob','tug']],['tune','tun',['tan','tin','ton','tub']],['fuse','fus',['fas','fis','fos','fun']]],
 rapids:[['cube','cub','cabe'],['cut','cute','cat'],['mule','mul','mile'],['tube','tub','tab'],['tune','tun','tone'],['fuse','fus','face'],['tub','tube','tab'],['cute','cut','coat']],
 gate:[['cube','cub','cabe'],['cute','cut','cote'],['mule','mul','mile'],['tube','tub','tabe'],['tune','tun','tone'],['fuse','fus','face']]
 }
};
