// Hieroglyph word pictures: recolourable SVGs for level themes.
// Usage: const svg = await hieroWord('cat', THEMES.frozen); element.innerHTML = svg;
export const THEMES = {
  classic: null, // original gold/turquoise/terracotta/lapis
  frozen:  { gold:'#bfe3ff', turquoise:'#4aa8e0', terracotta:'#7fb2d9', lapis:'#274b8f', cream:'#f4fbff' },
  ember:   { gold:'#ffb347', turquoise:'#ff7847', terracotta:'#c73e1d', lapis:'#5b2333', cream:'#ffe8d6' },
  forest:  { gold:'#d9c25a', turquoise:'#3fa46a', terracotta:'#8a5a33', lapis:'#1f4d3a', cream:'#f2ecd8' },
  moonlit: { gold:'#c9b8ff', turquoise:'#7a6ff0', terracotta:'#9d6bc9', lapis:'#2a2356', cream:'#efeaff' },
  candy:   { gold:'#ffd166', turquoise:'#4ecdc4', terracotta:'#ff6b9d', lapis:'#6a4c93', cream:'#fff6ec' },
};
const cache = new Map();
function classify(hex){
  const r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  if(l>0.92) return 'cream';
  if(mx-mn<0.08) return l<0.35?'lapis':'cream';
  let h; const d=mx-mn;
  if(mx===r) h=((g-b)/d)%6; else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4;
  h*=60; if(h<0)h+=360;
  if(h<25) return 'terracotta';
  if(h<65) return 'gold';
  if(h<170) return 'turquoise';
  if(h<260) return 'lapis';
  return 'terracotta';
}
export async function hieroWord(word, theme){
  const key=String(word||'').toLowerCase();
  if(!cache.has(key)){
    const r=await fetch(new URL(`./hiero/${key}.svg`, import.meta.url));
    if(!r.ok) return null;
    cache.set(key, await r.text());
  }
  let svg=cache.get(key);
  if(theme){
    svg=svg.replace(/fill="(#[0-9A-Fa-f]{6})"/g,(m,hex)=>{
      const role=classify(hex);
      return theme[role] ? `fill="${theme[role]}"` : m;
    });
  }
  return svg;
}
