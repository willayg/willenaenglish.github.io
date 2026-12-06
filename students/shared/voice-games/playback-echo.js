// Conservative playback echo suppression for opt-in browser barge-in.
export function normalizeSpeech(s){return String(s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
export function isPlaybackEcho(candidate,narration){const a=normalizeSpeech(candidate),b=normalizeSpeech(narration);if(!a||!b)return false;if((' '+b+' ').includes(' '+a+' '))return true;const words=a.split(' '),story=new Set(b.split(' '));if(words.length>=3&&words.filter(w=>story.has(w)).length/words.length>=.85)return true;return false;}
