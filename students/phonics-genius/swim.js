// Royal Delivery reef, kelp, jewels and animated Pigfish art. Touch now selects
// one destination. Crossing another jewel on the way never grades it.
import { PIGFISH_ART } from '/students/free-talking-genius/character-art.js';

const OCEAN = "<svg class=\"pg-swim-scenery\" viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><defs><linearGradient id=\"pgSwimSea\" x2=\"0\" y2=\"1\"><stop stop-color=\"#4aa8b6\"/><stop offset=\"1\" stop-color=\"#17415a\"/></linearGradient><linearGradient id=\"pgSwimFloor\" x2=\"0\" y2=\"1\"><stop stop-color=\"#84aea1\"/><stop offset=\"1\" stop-color=\"#477c7c\"/></linearGradient></defs><rect width=\"800\" height=\"450\" fill=\"url(#pgSwimSea)\"/><g fill=\"#cbf5e5\" opacity=\".09\"><path d=\"M20 0h45l170 450H130zM255 0h40l160 450h-75zM560 0h35l150 450h-65z\"/></g><g fill=\"#29677b\" opacity=\".45\"><path d=\"M0 340V200Q55 120 110 200V340H85V210Q55 164 25 210V340zM170 340V150h28v190zM680 340V175h34v165zM720 340V215h31v125z\"/></g><path d=\"M0 358Q100 331 200 361T400 355T600 360T800 346V450H0Z\" fill=\"url(#pgSwimFloor)\" stroke=\"#366d78\" stroke-width=\"3\"/><g stroke=\"#326e69\" stroke-width=\"3\" fill=\"#589b82\"><path d=\"M45 389Q12 340 23 282Q48 319 51 371Q58 309 82 297Q93 348 65 389Z\"/><path d=\"M700 388Q671 330 688 283Q711 317 713 370Q724 315 744 302Q754 348 727 391Z\"/></g><g stroke=\"#e79aab\" stroke-width=\"10\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M125 388V323M125 354Q100 349 98 325M125 364Q150 353 152 330\"/><path d=\"M774 394V346M774 371Q751 366 753 348\"/></g><g fill=\"#91b7ab\" stroke=\"#537f82\" stroke-width=\"3\"><path d=\"M202 400q18-38 46 0zM380 409q27-43 58 0zM640 416q17-28 38 0z\"/></g><g class=\"bubble\" fill=\"none\" stroke=\"#d7f8f4\" opacity=\".5\" stroke-width=\"2\"><circle cx=\"63\" cy=\"182\" r=\"7\"/><circle cx=\"91\" cy=\"150\" r=\"4\"/><circle cx=\"454\" cy=\"110\" r=\"6\"/><circle cx=\"730\" cy=\"230\" r=\"8\"/></g></svg>";
export const JEWEL = "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M12 5H36L46 18L24 44L2 18Z\" fill=\"#63e9f3\" stroke=\"#e6ffff\" stroke-width=\"1.5\"/><path d=\"M12 5L17 18L24 44L2 18Z\" fill=\"#2596c4\"/><path d=\"M36 5L31 18L24 44L46 18Z\" fill=\"#167da9\"/><path d=\"M12 5H36L31 18H17Z\" fill=\"#c6ffff\"/><path d=\"M17 18H31L24 44Z\" fill=\"#72d9ed\"/><path d=\"M2 18H46M12 5L17 18M36 5L31 18\" fill=\"none\" stroke=\"#e6ffff\" stroke-opacity=\".7\"/></svg>";
const KELP = "<g><path fill=\"#286d70\" d=\"M48 100C22 80 74 58 40 32C19 15 48 8 44 0C83 22 44 42 70 63C90 81 56 90 58 100Z\"/><path fill=\"#42958a\" d=\"M48 100C6 80 37 57 12 36C43 40 53 61 35 80Z\"/><path fill=\"#62ad94\" d=\"M55 100C88 77 52 58 92 30C68 65 99 80 55 100Z\"/><path fill=\"none\" stroke=\"#9ac7a3\" stroke-width=\"1.2\" d=\"M53 98C28 78 78 60 48 32Q36 15 48 5\"/></g>";
export function reef(){
 const kelp=[[-4,45],[8,27],[75,24],[88,42]].map(([left,height])=>
  `<svg class="kelp" viewBox="0 0 100 100" preserveAspectRatio="none" style="left:${left}%;height:${height}%">${KELP}</svg>`).join('');
 const bubbles=Array.from({length:15},(_,i)=>`<i class="bubble" style="left:${i*7}%;animation-delay:-${i*1.7}s"></i>`).join('');
 return OCEAN+'<div class="rays"></div>'+kelp+bubbles;
}
export function mountSwim(actor){
 actor.innerHTML='<div class="swimmer">'+PIGFISH_ART+'</div>';
 const fish=actor.firstChild;
 return {
  frame(pose,time,t=1,dx=0,dy=0){
   const angle=Math.atan2(dy,Math.abs(dx))*180/Math.PI;
   const tilt=Math.max(-27,Math.min(angle,27))*Math.sin(t*Math.PI);
   fish.style.transform='rotate('+(dx<0?-tilt:tilt)+'deg) scaleX('+(dx<0?1:-1)+')';
  },
  close(){}
 };
}
// Damped approach to a specific jewel, with a gentle dive on the return.
export function swim(from,to,t){
 const f=(1-(1+6*t)*Math.exp(-6*t))/(1-7*Math.exp(-6));
 return {x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f+.08*Math.sin(f*Math.PI)};
}
