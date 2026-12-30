// Realm illustrations for the shared victory card. All vectors; the forest keeps
// its original glowing wreath. New realms can supply a theme without copying UI.
const art={
 river:{
  halo:'#8fe2d1',ring:'#ffe1a2',base:'#486d65',light:['#f5ce8d','#b6e8cb','#8bd8e0','#ffd097','#edab90'],
  scene:`<g clip-path="url(#finaleSceneClip)">
 <circle cx="100" cy="100" r="65" fill="#efb878"/>
 <circle cx="138" cy="53" r="15" fill="#fff0b5"/>
 <path d="M28 107L43 65 57 58 67 38 86 33 84 72 103 101 125 85 137 57 150 50 170 77 177 114Z" fill="#b46d5a"/>
 <path d="M30 109L49 78 62 73 74 52 79 80 114 111 132 96 144 69 152 67 172 103V164H27Z" fill="#dc9568"/>
 <path d="M34 141Q60 115 96 117T163 126L172 167H25Z" fill="#8c9d67"/>
 <path d="M33 149Q61 126 88 136T150 136L168 145 168 170H28Z" fill="#60c2c5"/>
 <path d="M47 146Q76 137 100 145T152 144M61 157Q81 151 104 156T140 153" fill="none" stroke="#d2f6e2" stroke-width="2" stroke-linecap="round" opacity=".8"/>
 <g fill="none" stroke="#527f5b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M47 139v-27m0 16q-11 0-11-12m11 7q11 0 11-14M153 139v-32m0 20q10-1 10-13m-10 9q-11 0-11-13"/></g>
 <g fill="#e8c07d"><circle cx="36" cy="113" r="2.5"/><circle cx="58" cy="107" r="2.5"/><circle cx="163" cy="111" r="2.5"/></g></g>`,
  framing:`<g fill="none" stroke="#91d9cc" stroke-linecap="round"><path d="M20 122Q12 153 60 173T158 160Q187 141 180 115" stroke-width="3.2"/><path d="M27 132Q28 157 65 167M135 168Q167 159 173 142" stroke-width="1.1" opacity=".8"/></g>
 <g fill="#b7d69d" stroke="#547e64" stroke-width=".8"><path d="M37 150Q19 148 18 136Q32 133 37 150ZM46 162Q25 167 20 154Q36 150 46 162ZM163 150Q181 148 182 136Q168 133 163 150ZM154 162Q175 167 180 154Q164 150 154 162Z"/></g>`,
  particle:'M0 -7Q5 -1 5 2A5 5 0 0 1 -5 2Q-5 -1 0 -7Z'
 },
 frozen:{
  halo:'#c3e9ef',ring:'#d4f4ed',base:'#6f8f9b',light:['#c4eff7','#f3d2e6','#b4dbb1','#f6cb8e','#e5c7ef'],
  scene:`<g clip-path="url(#finaleSceneClip)">
 <circle cx="100" cy="100" r="65" fill="#b0d8dc"/>
 <path d="M30 110L63 47 84 78 112 40 163 111Z" fill="#7597b7"/><path d="M48 76L63 47 77 69 64 66 58 76ZM90 69L112 40 130 72 114 64 105 75Z" fill="#ecf8f8"/>
 <path d="M35 127Q71 104 100 116T167 116V169H33Z" fill="#ecf8ef"/>
 <path d="M29 143Q69 130 97 141T169 136V170H29Z" fill="#8fbd9f"/>
 <path d="M35 151Q67 139 96 151 125 161 165 143" fill="none" stroke="#d5f1db" stroke-width="3"/>
 <g fill="#547e75"><path d="M48 65L34 94H42L29 116H44L35 133H61L53 116H67L54 94H62Z"/><path d="M152 65L138 94H146L133 116H148L139 133H165L157 116H171L158 94H166Z"/></g>
 <g fill="#e8f3ee"><path d="M48 65L34 94 44 89 48 94 55 88 62 94ZM152 65L138 94 148 89 152 94 159 88 166 94Z"/></g>
 <path d="M71 119V92a29 29 0 0 1 58 0v27" stroke="#a6dbe0" stroke-width="6" fill="none" opacity=".9"/></g>`,
  framing:`<g fill="none" stroke="#b8e1c6" stroke-width="1.8" stroke-linecap="round"><path d="M32 158Q39 149 42 131M48 170Q56 158 58 146M168 158Q161 149 158 131M152 170Q144 158 142 146"/></g>
 <g stroke="#f9ecdf" stroke-width=".6"><path d="M42 139Q30 135 36 126Q43 122 45 131Q50 122 56 130Q57 138 42 139Z" fill="#e294bd"/><path d="M58 151Q47 146 53 139Q61 137 60 144Q66 138 72 145Q72 152 58 151Z" fill="#f5c67f"/><path d="M158 139Q170 135 164 126Q157 122 155 131Q150 122 144 130Q143 138 158 139Z" fill="#dab8e6"/><path d="M142 151Q153 146 147 139Q139 137 140 144Q134 138 128 145Q128 152 142 151Z" fill="#f4b8ce"/></g>`,
  particle:'M0 -7L3 -3 7 0 3 3 0 7 -3 3 -7 0 -3 -3Z'
 }
};
art.bridge={...art.river,scene:`<g clip-path="url(#finaleSceneClip)"><circle cx="100" cy="100" r="65" fill="#f2c18a"/><circle cx="145" cy="55" r="17" fill="#f9e7b9"/><path d="M35 115L46 78 68 51 88 72 111 55 154 82 170 115V167H28Z" fill="#bb805e"/><path d="M28 126L55 103 81 117 100 110 125 125 166 112V169H28Z" fill="#5baeb0"/><path d="M33 115H167V122H33Z" fill="#f3d0a1"/><path fill-rule="evenodd" d="M33 122H167V157H33Z M43 157V139Q43 128 54 128Q65 128 65 139V157Z M89 157V139Q89 128 100 128Q111 128 111 139V157Z M135 157V139Q135 128 146 128Q157 128 157 139V157Z" fill="#b98c62"/><path d="M33 115H167" stroke="#fff0c0" stroke-width="2"/></g>`};
art.tombs={halo:'#f7d8a8',ring:'#ffd98e',base:'#594565',light:['#ffd98e','#a6f1df','#eec1ef','#ffb4be'],scene:'<g clip-path="url(#finaleSceneClip)"><circle cx="100" cy="100" r="65" fill="#3e3150"/><path d="M37 154V83L49 54 62 76V154H37ZM138 154V78L151 46 164 79V154Z" fill="#967c91"/><path d="M69 151V96Q100 41 131 96V151Z" fill="#c4a399"/><path d="M80 151V101Q100 65 120 101V151Z" fill="#ffe3a1"/><path d="M46 87l4-9 4 9-4 9ZM150 89l4-9 4 9-4 9Z" fill="#f7dd95"/><path d="M35 145H165V159H35Z" fill="#705b7c"/></g>',framing:'<g fill="#ffe3a1"><circle cx="43" cy="132" r="4"/><circle cx="148" cy="107" r="4"/><circle cx="155" cy="139" r="3"/></g>',particle:'M0 -7L3 -3 7 0 3 3 0 7 -3 3 -7 0 -3 -3Z'};
art.alien={halo:'#d4ffbc',ring:'#f6c99e',base:'#6c425c',light:['#e4ffac','#75f1d5','#ffcd84','#eab7ff'],scene:'<g clip-path="url(#finaleSceneClip)"><circle cx="100" cy="100" r="65" fill="#a76a68"/><circle cx="133" cy="60" r="23" fill="#ffcf9f"/><path d="M35 155Q64 110 53 77Q39 59 65 53Q91 66 76 78Q63 110 93 155Z" fill="#87506b"/><path d="M106 156Q130 115 123 100Q106 83 137 76Q164 86 151 103Q137 121 166 156Z" fill="#754663"/><path d="M35 149Q90 135 165 148V165H35Z" fill="#bb806d"/><path d="M77 143Q73 108 100 91Q127 108 123 143Z" fill="#d4ffbc"/><path d="M83 143Q82 114 100 104Q118 114 117 143Z" fill="#68475d"/><circle cx="64" cy="65" r="7" fill="#d4ffbc"/><circle cx="140" cy="93" r="8" fill="#eab7ff"/></g>',framing:'<g fill="#e4ffac"><circle cx="36" cy="123" r="3"/><circle cx="160" cy="132" r="4"/></g>',particle:'M0 -7Q5 -1 5 2A5 5 0 0 1 -5 2Q-5 -1 0 -7Z'};
art.sky={halo:'#f8e2ab',ring:'#dbebd9',base:'#515f8b',light:['#f9ebbb','#a8f3c8','#edc7fa','#b1e3ef'],scene:'<g clip-path="url(#finaleSceneClip)"><circle cx="100" cy="100" r="65" fill="#7185a8"/><circle cx="130" cy="54" r="16" fill="#f8e3bd"/><path d="M37 116Q67 105 93 116L80 143 65 159 50 139Z M105 83Q135 74 162 83L145 113 134 127 119 104Z M72 144Q100 134 135 144L119 170H91Z" fill="#526f86"/><path d="M37 116Q67 105 93 116M105 83Q135 74 162 83M72 144Q100 134 135 144" stroke="#c1d4b2" stroke-width="5" fill="none"/><path d="M123 80V54Q133 36 143 54V80" stroke="#e8d4a6" stroke-width="4" fill="none"/><g fill="#fff3c7"><circle cx="61" cy="92" r="2"/><circle cx="101" cy="73" r="3"/><circle cx="145" cy="111" r="2"/><circle cx="93" cy="123" r="2"/><circle cx="53" cy="136" r="2"/></g></g>',framing:'<g fill="#fff3c7"><circle cx="41" cy="138" r="3"/><circle cx="158" cy="112" r="4"/><circle cx="146" cy="154" r="3"/></g>',particle:'M0 -5L2 -2 5 0 2 2 0 5 -2 2 -5 0 -2 -2Z'};
export function realmFinaleEmblem(realm,forest){
 const a=art[realm];if(!a)return forest;
 const lights=Array.from({length:26},(_,i)=>{
  const t=i*2.399963,r=75+(i%4)*5,x=100+Math.cos(t)*r,y=100+Math.sin(t)*r,c=a.light[i%a.light.length];
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i*47})"><circle r="7" fill="${c}" opacity=".15"/><path d="${i%3===0?a.particle:'M-4 0Q-1 -8 7 -5Q8 3 0 6Z'}" fill="${c}" opacity=".94"/></g>`
 }).join('');
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="realmFinaleHalo"><stop stop-color="${a.halo}" stop-opacity=".55"/><stop offset="1" stop-color="${a.halo}" stop-opacity="0"/></radialGradient><clipPath id="finaleSceneClip"><circle cx="100" cy="100" r="65"/></clipPath></defs><circle cx="100" cy="100" r="98" fill="url(#realmFinaleHalo)"/><circle cx="100" cy="100" r="65" fill="${a.base}"/>${a.scene}<circle cx="100" cy="100" r="65" fill="none" stroke="${a.ring}" stroke-width="1.8"/><circle cx="100" cy="100" r="74" fill="none" stroke="${a.ring}" stroke-dasharray="1 6" stroke-width="2" opacity=".65"/>${lights}${a.framing}</svg>`;
}
