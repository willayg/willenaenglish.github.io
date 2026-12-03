(function pagesModule(){
'use strict';
const numList=String.raw`\d{1,4}(?:\s*[-–—~]\s*\d{1,4})?(?:\s*(?:,\s*(?:and\s+)?|(?:and|&|/|\+)\s*)\s*(?:p(?:p)?\.?\s*)?\d{1,4}(?:\s*[-–—~]\s*\d{1,4})?)*`;
const label=String.raw`(?:student\s*book|work\s*book|sb|wb)`;
const typeOf=s=>/^s/i.test(s)?'sb':'wb';
function intervals(s){const out=[];for(const m of String(s).matchAll(/(\d{1,4})(?:\s*[-–—~]\s*(\d{1,4}))?/g)){const a=Number(m[1]),b=Number(m[2]||m[1]);if(a>=1&&b>=a&&b<=9999)out.push([a,b])}return merge(out)}
function merge(xs){const result=[];for(const [a,b] of xs.map(x=>[...x]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])){const last=result.at(-1);if(last&&a<=last[1]+1)last[1]=Math.max(last[1],b);else result.push([a,b])}return result}
function parse(value,defaultKind=''){
 const s=String(value||'');const hits=[];
 const rx=new RegExp(String.raw`(^|[,+;\n])(\s*(?:(?:finish|correct|do|complete|review)\s+)?)(`+label+String.raw`)\s*(?:pp?\.?\s*|pages?\s*)?(`+numList+String.raw`)(?!\d)`,'gi');
 for(const m of s.matchAll(rx)){const start=m.index+m[1].length+m[2].length;const pages=intervals(m[4]);if(pages.length)hits.push({kind:typeOf(m[3]),pages,start,end:m.index+m[0].length})}
 if(!hits.length&&defaultKind){const bare=new RegExp(String.raw`^\s*(?:pp?\.?\s*|pages?\s*)?(`+numList+String.raw`)\s*$`,'i').exec(s);if(bare){const pages=intervals(bare[1]);if(pages.length)hits.push({kind:defaultKind,pages,start:0,end:s.length})}}
 return {hits,sb:merge(hits.filter(h=>h.kind==='sb').flatMap(h=>h.pages)),wb:merge(hits.filter(h=>h.kind==='wb').flatMap(h=>h.pages))};
}
const pretty=xs=>xs.map(([a,b])=>a===b?String(a):a+'–'+b).join(', ');
const contains=(xs,[a,b])=>xs.some(([x,y])=>x<=a&&y>=b);
const overlap=(a,b)=>a.some(([x,y])=>b.some(([u,v])=>x<=v&&u<=y));
function withLegacy(r,kind){const field=kind==='sb'?'classwork':'homework';const raw=String(r[field]||'');const a=r[kind+'_start'],b=r[kind+'_end'];const valid=Number.isInteger(a)&&Number.isInteger(b)&&a>0&&b>=a;const recognized=parse(raw,kind)[kind];if(!valid||contains(recognized,[a,b])||(r.status==='imported'&&recognized.length))return raw;return kind.toUpperCase()+' '+pretty([[a,b]])+(raw?' + '+raw:'')}
function replaceKind(s,kind,xs,defaultKind=kind){s=String(s||'');const hits=parse(s,defaultKind).hits.filter(h=>h.kind===kind);const replacement=xs.length?kind.toUpperCase()+' '+pretty(xs):'';if(!hits.length)return [replacement,s.trim()].filter(Boolean).join(' + ');for(let i=hits.length-1;i>=0;i--){const h=hits[i];s=s.slice(0,h.start)+(i===0?replacement:'')+s.slice(h.end)}return s.replace(/(?:[+,;]\s*){2,}/g,' + ').replace(/^[\s+,;]+|[\s+,;]+$/g,'').trim()}
function mapEverybodyUp(xs){
 // Everybody Up 3rd edition Teacher's Guides 5 and 6: SB Welcome 4–5 / WB 2–3,
 // eight units of four double-page lessons and single-page Check Up and Skills Bonus.
 // Exam Trainer spreads have no regular workbook assignment listed.
 const map=new Map([[4,2],[5,3]]);const starts=[6,16,28,38,50,60,72,82];
 starts.forEach((s,i)=>{const w=4+10*i;for(let j=0;j<10;j++)map.set(s+j,w+j)});
 const exams=new Set([26,27,48,49,70,71,92,93]);
 const result=[];let omitted=false;for(const [a,b] of xs){if(b-a>100)return null;for(let p=a;p<=b;p++){if(map.has(p))result.push([map.get(p),map.get(p)]);else if(exams.has(p))omitted=true;else return null}}
 return {pages:merge(result),omitted}
}
function unitText(s){const m=String(s||'').match(/\b(?:unit|chapter)\s+(\d{1,2})(?:\s*[-–~]\s*(\d{1,2}))?/i);return m?m[0]:''}
window.WillenaLessonPages=Object.freeze({parse,merge,pretty,contains,overlap,withLegacy,replaceKind,mapEverybodyUp,unitText});
})();
