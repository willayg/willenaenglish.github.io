const $=id=>document.getElementById(id);
export function mountRewardScreen(overlay){overlay.insertAdjacentHTML('beforeend',"<div id=\"rewardCelebration\" hidden><div id=\"rewardScore\" class=\"end-points\" hidden></div><div id=\"endStars\" class=\"end-stars\" role=\"img\" aria-label=\"Stars earned\"></div><div id=\"endJelly\" class=\"end-jelly\" hidden><div class=\"end-jelly-heading\"><span>Jelly Energy</span><strong id=\"endJellyGain\"></strong></div><div id=\"endJellyMeter\" class=\"end-jelly-meter\" hidden><div id=\"endJellyFill\"></div><span id=\"endJellyPercent\"></span></div></div><p id=\"rewardDetail\" role=\"status\" hidden></p></div><div class=\"end-actions\"><button id=\"retryScore\" hidden>Retry saving</button><button id=\"nextLevel\" hidden>Next level →</button><button id=\"overlayButton\" hidden>Play again</button></div>");}
function rewardStar(i,bonus=false){
 const star=document.createElementNS('http://www.w3.org/2000/svg','svg');star.setAttribute('viewBox','0 0 60 60');star.setAttribute('aria-hidden','true');star.setAttribute('class','end-star'+(bonus?' bonus':''));star.style.setProperty('--delay',(i*.18)+'s');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M30 3 38.4 20.8 58 23.2 43.5 36.7 47.1 56 30 46.5 12.9 56 16.5 36.7 2 23.2 21.6 20.8Z');path.setAttribute('fill',bonus?'#b3e9dd':'#ffdb84');path.setAttribute('stroke',bonus?'#e4fff4':'#fff1c7');path.setAttribute('stroke-width','1.5');path.setAttribute('stroke-linejoin','round');star.append(path);return star;
}
export function showRewardNumbers(result){
 const points=Math.max(0,Number(result.points)||0),score=$('rewardScore');const number=document.createElement('span'),unit=document.createElement('small');number.textContent=String(points);unit.textContent=points===1?'point':'points';score.replaceChildren(number,unit);score.hidden=false;
 const count=Math.max(0,Math.min(5,Math.floor(Number(result.stars)||0))),bonus=Number(result.replay_star)>0;const stars=$('endStars');stars.replaceChildren();stars.setAttribute('aria-label',count+' stars'+(bonus?', one bonus star':''));
 for(let i=0;i<count;i++)stars.append(rewardStar(i));if(bonus)stars.append(rewardStar(count,true));
 $('endJellyGain').textContent='+'+(Number(result.jelly)||0)+'%';$('endJelly').hidden=false;
}

export function animateRewardJelly(total,gain,isCurrent){
 if(!isCurrent())return;
 const end=Math.max(0,Math.floor(total)),start=Math.max(0,end-Math.max(0,Math.floor(gain))),meter=$('endJellyMeter'),fill=$('endJellyFill'),label=$('endJellyPercent');
 meter.hidden=false;const update=value=>{const pct=((Math.floor(value)%100)+100)%100;fill.style.width=pct+'%';label.textContent=pct+'%';meter.setAttribute('aria-label','Jelly Energy '+pct+' percent')};
 update(start);if(start===end||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches){update(end);return}
 const started=performance.now(),duration=1250;
 function frame(now){if(!isCurrent())return;const t=Math.max(0,Math.min(1,(now-started)/duration));update(t===1?end:start+(end-start)*(1-Math.pow(1-t,2)));if(t<1)requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
}
