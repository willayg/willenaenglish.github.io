// Strict collective pickup syntax. Resolve every named item through current mission rules.
export function parsePickupGroup(raw){
 const t=String(raw).toLowerCase().trim().replace(/[’']/g,'').replace(/[.,!?]+$/,'').replace(/[,]/g,' and ').replace(/\s+/g,' ').trim();
 const m=t.match(/^(?:please |pigfish |i want (?:you )?to |(?:can|could|would) you (?:please )?)?(?:take|collect|grab|get|pick up|fetch) (.+?)(?: please| now)?$/);if(!m)return null;
 const noun=m[1].replace(/\b(?:the|a|an|some|golden|gold|rubber|smelly|shiny)\b/g,'').replace(/\s+/g,' ').trim();
 if(/^(?:all(?: of)?(?: (?:items|things|objects|stuff|treasures))?|everything|items|things|objects|both items)$/.test(noun))return {all:true};
 const pieces=noun.split(/\s+and\s+/).map(x=>x.replace(/^(?:take|collect|grab|get|pick up|fetch)\s+/,'').trim()).filter(Boolean);
 if(pieces.length<2||pieces.some(x=>!['letter','duck','key','sock','map','crown'].includes(x)))return null;
 return {items:[...new Set(pieces)]};
}
export function pickupPlan(parsed,candidates){if(!parsed)return null;const available=new Map(candidates.map(c=>[c.id,c.decision]));const ids=parsed.all?[...available.keys()]:parsed.items;if(!parsed.all&&ids.some(id=>!available.has(id)))return {missing:ids.filter(id=>!available.has(id))};return {steps:ids.map(id=>available.get(id)).filter(Boolean)};}
