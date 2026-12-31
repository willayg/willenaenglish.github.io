// Owner-approved replacements for illustrated words; puzzle hieroglyphs remain separate.
const WORDS=new Set(["hope","apple","ax","use","ankle","elbow","tiger","dive","lid","tube"]);
export function approvedWordPicture(word){const w=String(word).toLowerCase();return WORDS.has(w)?new URL('./word-art-v2/'+w+'.webp',import.meta.url).href:null}
