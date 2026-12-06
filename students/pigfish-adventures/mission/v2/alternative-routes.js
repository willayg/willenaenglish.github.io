// Physical recovery and alternate routes. Ground items are persisted with the adventure, not the scene artwork.
const sizes={letter:10,map:11,key:8,sock:10,duck:10,crown:12};
export function groundItems(s){return (Array.isArray(s.groundItems)?s.groundItems:[]).filter(o=>Object.hasOwn(sizes,o.id)&&Number.isInteger(o.stage)&&Number.isFinite(o.x)&&Number.isFinite(o.y)&&s.eaten!==o.id&&!s.inventory.includes(o.id)&&!s.delivered.includes(o.id));}
export function groundItem(s,id){return groundItems(s).find(o=>o.id===id);}
export function sceneGround(s){return groundItems(s).filter(o=>o.stage===s.stage).map(o=>({...o,size:sizes[o.id],ground:true}));}
export function sceneObjects(stage,s,isVisible){const drops=groundItems(s),ids=new Set(drops.map(o=>o.id));return [...stage.objects.filter(o=>!ids.has(o.id)&&isVisible(o)),...sceneGround(s)];}
export function removeGround(s,id){s.groundItems=groundItems(s).filter(o=>o.id!==id);}
export function expelItem(s,x,y,dir){const id=s.eaten;if(!Object.hasOwn(sizes,id))return null;s.eaten=null;s.inventory=s.inventory.filter(i=>i!==id);const item={id,stage:s.stage,x:Math.max(9,Math.min(91,x-dir*13)),y:Math.max(55,Math.min(86,y+17))};s.groundItems=[...groundItems(s).filter(o=>o.id!==id),item];return item;}
export function groundRule(s,id){const o=groundItem(s,id);if(!o||o.stage!==s.stage)return null;return {id:'recover-'+id,target:id,give:[id],line:id==='duck'?'Squeak!':'Back in the bag!',anim:'take',groundPickup:true};}
export function groundAllows(s,r){return !(r.give||[]).some(id=>{const o=groundItem(s,id);return o&&!(r.groundPickup&&o.stage===s.stage);});}
export function strandedItem(s,r){if(!Number.isInteger(r?.next)||r.next<=s.stage)return null;return sceneGround(s).find(o=>o.id==='key'&&r.next<=3||o.id==='sock'&&s.stage===2&&!s.flags[2].friend||o.id==='map'&&r.next===3||o.id==='crown'&&r.next===4);}
export function sharkNotices(s,o,actor){return s.stage===2&&o?.id==='sock'&&actor&&!s.flags[2].friend&&!s.delivered.includes('sock')&&Math.hypot(actor.x-o.x,(actor.y-o.y)*.65)<=37;}
export function claimSock(s,o){if(s.stage!==2||o?.id!=='sock'||!groundItem(s,'sock')||s.flags[2].friend)return false;removeGround(s,'sock');s.delivered=[...new Set([...s.delivered,'sock'])];Object.assign(s.flags[2],{friend:true,pirateAngry:false,pirateSocksOff:false,sockDistraction:true,pirateDistractionX:Math.max(16,Math.min(84,o.x-5)),pirateDistractionY:Math.max(29,Math.min(73,o.y-14))});return true;}
export function alternativeIntent(raw,s){const t=String(raw).toLowerCase().trim().replace(/[’']/g,'').replace(/[.!?,]+/g,' ').replace(/\s+/g,' ').trim();if(/\b(?:dont|do not|never|not|if|unless|said|pretend|imagine)\b/.test(t)||/["“”]/.test(raw))return null;
 if(s.stage===2&&s.eaten&&/^(?:(?:please|pigfish) )?(?:poop|poo)(?: (?:out )?(?:the )?(?:sock|it|item|key|duck|letter|map|crown))? (?:in front of|near|next to|beside) (?:the )?(?:shark|pirate)(?: please)?$/.test(t))return {cmd:'poop',nearPirate:true};
 if(s.stage===2&&s.flags[2].sockDistraction&&/^(?:(?:please|lets|let us|pigfish) )?(?:sneak|swim|run|go|slip|rush|move) (?:really |very )?(?:quickly |quick |fast )?(?:past|by|around) (?:the )?(?:shark|pirate|him)(?: quickly| fast| now| please)?$/.test(t))return {cmd:'sneakPastPirate'};
 const m=t.match(/^(?:(?:please|pigfish|me|i|can you|could you) )?(?:take|get|collect|grab|pick up) (?:(?:the|my|a) )?(?:(?:dropped|golden|rubber|smelly|stinky) )?(letter|map|key|sock|duck|crown|it)(?: (?:from the (?:floor|ground)|back|please|now))?$/);
 if(m){const id=m[1]==='it'?(sceneGround(s).length===1?sceneGround(s)[0].id:null):m[1];if(id&&groundItem(s,id))return groundRule(s,id)?{rule:groundRule(s,id)}:{cmd:'commandHelp',help:'That item is in another scene. Go back to find it.'};}
 return null;
}
