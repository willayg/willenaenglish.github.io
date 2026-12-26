// Lightweight, hand-shaped SVG illustrations for the forest's mission cards.
// All stems and leaves grow from documented nodes outside the letter's orb.
const leaf=(x,y,angle,size,color)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})"><path d="M0 0C-7 -5 -8 -15 1 -22C10 -16 9 -6 0 0Z" fill="${color}"/><path d="M0 -1Q2 -11 1 -18" fill="none" stroke="#d6dfb580" stroke-width=".8"/></g>`;
const flower=(x,y,size,color)=>`<g transform="translate(${x} ${y}) scale(${size})">${Array.from({length:5},(_,i)=>`<path transform="rotate(${i*72})" d="M0 1C-5 -1 -7 -8 -2 -11Q1 -14 5 -10Q9 -6 0 1Z" fill="${color}"/>`).join('')}<circle r="2.4" fill="#f8dd9b"/></g>`;
const fern=(x,y,dir)=>`<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M0 0Q-15 -26 -3 -56" fill="none" stroke="#92be86" stroke-width="2.5" stroke-linecap="round"/>${[7,15,23,31,40].map((v,i)=>leaf(-6-Math.sin(v/17)*7,-v,-62+i*3,.56-i*.045,i%2?'#8ab77f':'#b4c78a')+leaf(-8-Math.sin(v/17)*4,-v,54-i*4,.48-i*.035,'#789f77')).join('')}</g>`;
const sprig=(x,y,dir,leaves,col)=>`<g transform="translate(${x} ${y}) scale(${dir} 1)"><path d="M0 0C-19 -24 -23 -55 -7 -88" fill="none" stroke="#809c72" stroke-width="3" stroke-linecap="round"/>${leaves.map(([xx,yy,a,z])=>leaf(xx,yy,a,z,col)).join('')}</g>`;
const nodes=[[-9,-19,-62,.8],[-14,-36,63,.78],[-17,-51,-65,.74],[-13,-67,56,.65],[-7,-85,12,.65]];
const stageArt=[
 '',
 [[119,231,.72,-8],[145,234,.95,6],[173,232,.65,-13],[201,231,1.04,7],[234,233,.78,-5]].map(([x,y,z,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})"><path d="M0 0Q-9 -9 -12 -18Q-3 -14 0 -4Q-1 -19 5 -26Q6 -13 2 -1Q9 -15 16 -16Q8 -6 5 0Z" fill="${i%2?'#a6bf85':'#83ad79'}"/><path d="M1 -2Q2 -11 5 -19" stroke="#c9d79c" stroke-width=".7" fill="none"/></g>`).join(''),
 [112,130,149,211,230,250].map((x,i)=>`<path d="M${x} 229q-11 -16 -15 -24q14 9 15 20q0 -20 7 -32q1 14 -1 28q7 -13 17 -16q-10 11 -17 25Z" fill="${i%2?'#9fbd84':'#759f77'}"/>`).join(''),
 fern(120,220,1)+fern(241,219,-1),
 '<path d="M117 223Q89 192 100 167Q105 139 92 122M243 223Q271 192 260 167Q255 139 268 122" fill="none" stroke="#7a9d77" stroke-width="2.2"/>'+leaf(100,168,-35,.72,'#9abb84')+leaf(92,124,12,.55,'#b4c994')+leaf(260,168,35,.72,'#9abb84')+leaf(268,124,-12,.55,'#b4c994'),
 sprig(112,217,1,nodes,'#94bd83')+sprig(248,217,-1,nodes,'#a7c58d'),
 '<path d="M101 169Q76 135 95 102Q110 76 124 78M259 169Q284 135 265 102Q250 76 236 78" fill="none" stroke="#a0ba80" stroke-width="3" stroke-linecap="round"/>'+leaf(94,110,-74,.9,'#91b77f')+leaf(106,91,64,.84,'#a8c78d')+leaf(124,78,16,.7,'#b9cd94')+leaf(266,110,74,.9,'#91b77f')+leaf(254,91,-64,.84,'#a8c78d')+leaf(236,78,-16,.7,'#b9cd94'),
 '<path d="M75 120Q82 85 112 81M285 120Q278 85 248 81" fill="none" stroke="#729d77" stroke-width="2"/>'+leaf(80,104,-140,.68,'#86b57e')+leaf(91,93,-112,.8,'#91bb86')+leaf(270,104,140,.68,'#86b57e')+leaf(259,93,112,.8,'#91bb86')+'<path d="M116 91q8 -8 17 1q6 -9 13 -3q-6 9 -15 10Z M215 86q8 -8 17 1q6 -9 13 -3q-6 9 -15 10Z" fill="#c0d8b4"/>',
 '<path d="M97 145q-16 -15 -18 -25M264 148q16 -15 18 -25M111 205q-13 -8 -18 -19M249 205q13 -8 18 -19" fill="none" stroke="#a5b884" stroke-width="2.3"/>'+[[79,119],[282,122],[93,185],[267,185]].map(([x,y])=>`<path d="M${x} ${y+3}q-8 -9 -3 -15q8 -6 11 2q3 8 -8 13Z" fill="#d9a7b4" stroke="#e8bec5" stroke-width=".7"/>`).join(''),
 flower(79,119,1.0,'#e4b6c7')+flower(282,122,1.03,'#e9c1b6')+flower(93,185,.83,'#edc7d4')+flower(267,185,.85,'#efd0ad'),
 leaf(78,145,-80,1.05,'#b9cb91')+leaf(281,149,80,1.05,'#b8c988')+leaf(112,79,-46,.9,'#9abd83')+leaf(248,79,46,.9,'#accc92')+flower(115,217,.8,'#f3d6b9')+flower(245,217,.8,'#f6d4d6'),
 leaf(86,171,-68,1.04,'#d9798c')+leaf(274,171,65,1.04,'#eeb4bd')+leaf(91,103,64,.93,'#d9899e')+leaf(269,103,-64,.95,'#d9899e')+flower(113,79,.88,'#f6c4dc')+flower(248,79,.88,'#eeb4bd'),
 leaf(78,135,-78,1.1,'#ed9b65')+leaf(282,135,78,1.1,'#e7b06d')+leaf(126,78,-32,1.0,'#eec19a')+leaf(234,78,32,1.0,'#e5aa73')+flower(82,206,.9,'#eec19a')+flower(278,206,.9,'#ed9b65'),
 flower(122,90,1.1,'#f6c4dc')+flower(238,90,1.1,'#f6c4dc')
];
export function missionGrowth(stage){return '<g class="mission-growth" aria-hidden="true">'+stageArt.slice(1,Math.min(13,stage)+1).map((art,i)=>`<g class="${i+1===stage?'forest-growth-fresh':''}">${art}</g>`).join('')+'</g>'}
