import {BUNNY_FOX_ART,PIGFISH_ART} from '/students/free-talking-genius/character-art.js';
import {icon} from './icons.js?v=3';
export const mascot=scene=>scene==='reef'?PIGFISH_ART:BUNNY_FOX_ART;
const eyes='<g fill="#3f3042" stroke="none"><circle cx="38" cy="51" r="3.4"/><circle cx="62" cy="51" r="3.4"/></g>';
const pictures={
  sun:`<g stroke="#f69e20" stroke-width="7">${Array.from({length:10},(_,i)=>'<path transform="rotate('+i*36+' 50 50)" d="M50 6v7"/>').join('')}</g><circle fill="#ffda42" stroke="#e89015" cx="50" cy="50" r="29"/>${eyes}<path d="M44 59q6 7 12 0" fill="none"/>`,
  snake:'<path d="M9 73q14 1 29-8c40-11 51 12 33 18H26Z" fill="#8bcc40"/><path d="M33 77C30 47 64 68 50 37h21C86 69 60 60 59 77Z" fill="#6fbc52"/><path d="M46 74q-2-7 10-15" stroke="#ffe26d" stroke-width="8"/><rect x="32" y="15" rx="20" width="55" height="39" fill="#9cda51"/><circle cx="70" cy="31" r="4" fill="#482d3a"/><circle cx="48" cy="31" r="4" fill="#482d3a"/><path fill="none" d="M54 42q13 7 27 0"/><path stroke="#ff618c" d="M73 45q10 11 17 6m-5 1 3 6"/>',
  apple:'<path d="M49 36Q44 15 51 6" stroke="#654230" stroke-width="7"/><path d="M52 26Q54 4 80 9 75 29 52 26" fill="#7ac83e"/><path fill="#ff5752" d="M49 32C13 14 4 54 24 82Q33 95 49 88Q69 98 79 80C97 46 84 15 49 32Z"/><path d="M27 54q0-11 9-13" stroke="#ffcac2" stroke-width="7"/>',
  ant:'<g fill="none"><path d="M42 57 23 44m28 13 19 1M46 64 27 62l-9 9m35-5 20 2 8 8M45 76 31 81l-5 10m28-12 11 4 4 9M37 26 29 10m24 15L62 8"/></g><g fill="#9e5843"><ellipse cx="49" cy="77" rx="14" ry="13"/><circle cx="48" cy="56" r="11"/><circle cx="46" cy="36" r="20"/></g><path stroke="#fff8e3" stroke-width="6" d="M39 33v4m15-4v4"/>',
  tiger:`<g fill="#fc983c"><circle cx="22" cy="24" r="14"/><circle cx="78" cy="24" r="14"/><rect x="12" y="16" width="76" height="70" rx="31"/></g><path d="m16 43 10 3-12 3m72-6-11 3 10 3M49 18l2 14 3-14m-19 3 4 6m25-6-4 6" stroke-width="5"/>${eyes}<ellipse cx="50" cy="68" rx="21" ry="13" fill="#fff5d5" stroke="none"/><path d="M45 61h10l-5 5z" fill="#302331"/><path d="M41 69q6 6 9-3 3 9 9 3" fill="none"/>`,
  tent:'<path d="M29 14 8 83h86L66 14Z" fill="#ef8746"/><path d="M47 14 9 83h71Z" fill="#ffca45"/><path d="m46 40-17 43h35Z" fill="#574065"/><path d="m41 7 10 15m2-15-11 15M5 84h89"/>',
  pig:`<g fill="#ff9cb7"><path d="M18 41 12 12q25-3 30 19m16 0q6-20 30-19l-7 30"/><ellipse cx="50" cy="56" rx="39" ry="32"/></g>${eyes}<rect x="33" y="59" width="34" height="21" rx="10" fill="#ff789c"/><path d="M43 67v5m14-5v5"/>`,
  pan:'<path d="m54 56 32-40q8-5 10 6L65 64Z" fill="#e48051"/><ellipse cx="39" cy="60" rx="34" ry="25" fill="#58617b"/><ellipse cx="39" cy="54" rx="34" ry="21" fill="#8f9fb8"/><path fill="white" d="M19 53q0-12 15-10c18-10 36 8 20 18-20 11-40 1-35-8Z"/><circle cx="39" cy="52" r="8" stroke="#ef9c22" fill="#ffdb32"/>'
};
export const picture=word=>`<svg class="picture" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#492f36" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5">${pictures[word]||''}</svg>`;

export function meadow(){
 const tuft='<path d="M0 0q-2-13-10-17Q-1-16 2-9q2-12 9-17L6-8l9-5-6 13Z" fill="#75b84b"/>';
 const daisy='<path d="M0 10v28M0 25l8-6" stroke="#539847" stroke-width="4"/><path d="M-5-5c-11-17 20-17 10 0C23-13 23 12 6 5 17 21-11 24-5 5-24 12-23-13-5-5" fill="#fff6cb"/><circle r="6" fill="#ffac35"/>';
 return `<svg class="meadow" viewBox="0 0 700 136" preserveAspectRatio="none" aria-hidden="true">
 <path fill="#2b6a58" d="M0 72Q21 12 58 50q2-38 39-14Q120 2 160 50L500 73q36-57 83-31 33-31 58-6 49-59 69 25v75H0Z"/>
 <path fill="#469861" d="M0 55q23-27 47 3 17-62 58-11 35-38 90 20L520 55q35-47 74-11 18-17 45-9Q695 15 711 50v81H0Z"/>
 <path d="M-5 92Q324 -12 705 86v60H-5Z" fill="#72b946" />
 <path d="M-5 78Q330-26 705 72v32Q350 16-5 115Z" fill="#aed953"/>
 <path d="M0 80Q330-25 700 74" fill="none" stroke="#e1ed83" stroke-width="6"/>
 ${Array.from({length:26},(_,i)=>'<g transform="translate('+((i*127)%700)+' '+(67+Math.abs((i*127)%700-350)*.14+Math.cos(i*53)*17)+') scale('+(.5+i%6*.13)+')">'+(i%4?tuft:daisy)+'</g>').join('')}
 <path fill="#29795a" d="M0 136V65q36 6 56 59-6-56 32-69l-4 63q22-32 60-22l-28 40Zm700 0V50q-50 19-49 78-18-34-54-39l12 47Z"/></svg>`;
}
export function glitter(n=12) {
 return Array.from({length:n},(_,i)=>`<i class="glint" style="left:${(13+i*37)%97}%;top:${(i*63)%93}%;animation-delay:-${i*.47}s;width:${10+i%4*5}px">${icon('sparkle')}</i>`).join('');
}
export const chest=`<svg viewBox="0 0 160 130" class="chest" fill="#bf5a32" stroke="#59303b" stroke-width="5" stroke-linejoin="round" aria-hidden="true">
 <g class="lid"><path d="M17 68V46q0-23 20-23h86q20 0 20 23v22Z"/>
 <path fill="#ffd153" d="M18 64V45q0-21 19-21h8q-10 8-10 22v18zm124 0V45q0-21-19-21h-8q10 8 10 22v18z"/></g>
 <g class="treasure"><path d="M21 77 39 37l29 13 18-32 26 31 15-13 13 41Z" fill="#56f0e6" stroke="#fff6b1"/>
 <circle cx="63" cy="53" r="17" fill="#ffe071"/><circle cx="104" cy="56" r="14" fill="#ff9fc1"/></g>
 <path d="M18 60h124v46l-9 8H27l-9-8Z"/><path fill="#ffcd52" d="M15 55h130v15H15zm6 16h14v32h90V71h14v43H21z"/>
 <rect x="63" y="53" width="34" height="32" rx="9" fill="#ffe675"/><path d="M80 65v8" stroke-width="9"/></svg>`;

// A bud beside the trail opens as a lesson is finished.
export const flower=`<svg class="flower" viewBox="0 0 100 126" aria-hidden="true">
 <g stroke="#266049" stroke-width="4" stroke-linejoin="round">
 <path d="M52 119Q38 104 50 54" stroke-width="8" fill="none"/>
 <path d="M46 108Q8 106 9 75Q36 73 46 108M50 109Q57 82 84 84Q84 110 50 109" fill="#88d951"/>
 </g>
 <g class="petals">${Array.from({length:6},(_,i)=>'<ellipse rx="14" ry="23" cx="50" cy="27" fill="#fff9e6" stroke="#d88e3b" stroke-width="2.5" transform="rotate('+i*60+' 50 46)"/>').join('')}
 <circle cx="50" cy="46" r="23" fill="#ffd453" stroke="#dc872a" stroke-width="3"/>
 <path d="M42 45v1m16-1v1m-11 7q3 3 6 0" stroke="#49343a" stroke-linecap="round" stroke-width="4" fill="none"/></g></svg>`;
