// Continuous terrain behind the map. The landscape travels with the route;
// no independent floating tiles, repeated screen backgrounds or starfield.
export function trailLandscape(geo,w,h,stops){
 const vertical=geo.portrait,main=vertical?h:w,cross=vertical?w:h;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const point=(a,b)=>vertical?[b,a]:[a,b];
 const n=v=>Math.round(v*10)/10;
 const xy=(a,b)=>point(a,b).map(n).join(' ');
 const path=(d,c,extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>';
 const line=(d,c,width,opacity)=>path(d,'none','stroke="'+c+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+opacity+'"');
 const rnd=i=>{const q=Math.sin(i*127.1+23.6)*43758.5453;return q-Math.floor(q)};
 const regionColors=['#628b70','#91976a','#6f8590','#819371','#74927f','#9a937a'];
 const grad=stops.map((p,i)=>'<stop offset="'+n(((vertical?geo.pts[i].y:geo.pts[i].x)/main)*100)+'%" stop-color="'+(regionColors[p.region]||regionColors[5])+'"/>').join('');
 let s='<defs><linearGradient id="trail-ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+(vertical?0:w)+'" y2="'+(vertical?h:0)+'">'+grad+'</linearGradient><linearGradient id="trail-edge" x1="0" y1="0" x2="'+(vertical?1:0)+'" y2="'+(vertical?0:1)+'"><stop stop-color="#315f59" stop-opacity=".27"/><stop offset=".48" stop-color="#c3c496" stop-opacity=".07"/><stop offset="1" stop-color="#385d58" stop-opacity=".35"/></linearGradient></defs><rect width="'+w+'" height="'+h+'" fill="url(#trail-ground)"/><rect width="'+w+'" height="'+h+'" fill="url(#trail-edge)"/>';
 // Long organic contours and irregular fields, clipped naturally by the viewport.
 const step=Math.max(98,geo.step*.55),segments=Math.ceil(main/step)+1;
 function wave(level,seed,amp){let d='M'+xy(-step,level);for(let i=0;i<segments;i++){const a=i*step,b=level+(rnd(seed+i*3)-.5)*amp,c=level+(rnd(seed+i*3+1)-.5)*amp;d+=' Q'+xy(a-step*.52,b)+' '+xy(a,c)}return d}
 for(const [q,amp,c,opacity] of [[.08,.24,'#315f59',.22],[.14,.21,'#b3c6a2',.24],[.18,.15,'#5d8571',.35],[.87,.2,'#355c59',.22],[.94,.27,'#56876a',.27]]){
  const d=wave(cross*q,(q*1000)|0,cross*amp);s+=path(d+' L'+xy(main+step,q<.5?-12:cross+12)+' L'+xy(-step,q<.5?-12:cross+12)+'Z',c,'opacity="'+opacity+'"');
 }
 // Streams meander near the margins. Soft banks and little white water glints.
 for(const side of [.03,.96]){const d=wave(cross*side,side*567,cross*.13);s+=line(d,'#c0cfa4',Math.max(10,cross*.042),.53)+line(d,'#6ca7a2',Math.max(5,cross*.025),.83)+line(d,'#d2ece1',1.4,.47);}
 for(let i=0;i<Math.ceil(main/100);i++){
  const a=i*100+27;const side=i%2?1:-1;const b=cross*(side===1?.78:.21)+(rnd(i+80)-.5)*cross*.08;
  const near=geo.pts.some(pt=>{const aa=vertical?pt.y:pt.x,bb=vertical?pt.x:pt.y;return Math.hypot(a-aa,b-bb)<geo.orb*.69});
  if(near)continue;
  const [cx,cy]=point(a,b);const scale=clamp(cross/440,.64,1.15)*(0.8+rnd(i+8)*.45);
  // Flattened grass tufts and little pointed trees outside the playable path.
  let cluster='';for(let j=0;j<3;j++){const x=(j-1)*12+rnd(i*8+j)*6,y=(rnd(i*5+j+1)-.5)*10,hh=10+rnd(i*9+j)*9;cluster+='<path d="M'+n(x-1)+' '+n(y)+'l1 -'+n(hh*.6)+' 2 '+n(hh*.6)+'Z" fill="#526b55"/><path d="M'+n(x-7)+' '+n(y-5)+'l7 -'+n(hh)+' 7 '+n(hh)+' -7 3Z" fill="'+(j%2?'#567867':'#73967b')+'"/>'}
  s+='<g transform="translate('+n(cx)+' '+n(cy)+') scale('+n(scale)+')" opacity=".65">'+cluster+'</g>';
 }
 // Deliberately restrained contour marks, like an illustrated terrain map.
 for(const side of [.11,.22,.78,.89])s+=line(wave(cross*side,side*941,cross*.10),'#d6d6af',1.05,.14);
 return s
}
