/* Shared mission lives. Each mission creates its own controller. */
(function(g){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
function create({maxLives=3}={}){
 if(!Number.isInteger(maxLives)||maxLives<1)throw new RangeError('Invalid maxLives');
 let lives=maxLives,mistakes=0,restarts=0,pending=false;
 return Object.freeze({
  get lives(){return lives},get mistakes(){return mistakes},get restarts(){return restarts},
  hud(){return {lives,maxLives}},
  stats(){return {mistakes,restarts}},
  fail(threat=null,now=performance.now()){
   if(pending||lives===0)throw new Error('Failure already pending');
   pending=true;mistakes++;lives--;
   return {at:now,duration:threat?1700:1050,wrong:true,threat,attackCue:false,hitCue:false};
  },
  feedback(){return lives?'−1 LIFE · +5 seconds':'K.O. · Back to the start'},
  frame(motion,now){return motion?.wrong?{progress:clamp((now-motion.at)/motion.duration),threat:motion.threat}:null},
  fade(failure){return failure&&lives===0?clamp((failure.progress-.73)/.23):0},
  resolve(){
   if(!pending)throw new Error('No pending failure');
   pending=false;
   if(lives===0){lives=maxLives;restarts++;return 'restart'}
   return 'retry';
  }
 });
}
g.ExamTrapLives=Object.freeze({create});
})(window);
