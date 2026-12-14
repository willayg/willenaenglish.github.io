// Subway cue adapter. All playback, synthesis, mixing and voice lifecycle
// are owned by the shared ExamTrapAudio and ExamTrapVoice modules.
window.createSubwaySFX=function(){
 const state={audio:null,master:null,noiseBuffer:null,soundOn:true};
 state.soundOn=window.ExamTrapAudio.soundEnabled();
 const effects=window.ExamTrapAudio.create(state);
 let desiredAmbience=null;
 const ambientKeys=['concourse','platform','carriage'];
 const dialogue=window.ExamTrapVoice.create({level:'subway',getContext:()=>state.audio,getOutput:()=>state.master,enabled:()=>state.soundOn,getAmbience:()=>desiredAmbience?'subway-'+desiredAmbience:null});
 window.ExamTrapDialogue=dialogue;
 function unlockAndLoad(){effects.unlockAudio();effects.preloadMusic();dialogue.preload();dialogue.preloadAmbience(ambientKeys.map(k=>'subway-'+k))}
 function sfx(k){effects.sfx(k)}
 function stopTrain(){effects.stopMotor()}
 function trainLevel(v){effects.motorLevel(v)}
 function stopAmbience(){desiredAmbience=null;dialogue.stopAmbience()}
 function setAmbience(k){desiredAmbience=state.soundOn&&ambientKeys.includes(k)?k:null;dialogue.tick()}
 function stopVoice(reset=false){dialogue.stopVoice(reset)}
 function say(k){const ok=dialogue.observe(k,undefined,k==='cleaner_warning'?2:0);dialogue.tick();return ok}
 function toggle(){state.soundOn=!state.soundOn;if(!state.soundOn){effects.stopScore();stopTrain();stopVoice();stopAmbience();if(state.master)state.master.gain.value=0}else{unlockAndLoad();if(state.master)state.master.gain.value=.30;effects.feedback('select')}window.ExamTrapAudio.setSoundEnabled(state.soundOn);return state.soundOn}
 function cues(kind,character){
 const stair=['stairs','down2','down3','up1','up2'].includes(kind);
 if(stair)return character==='boy'?[[.07,'foot'],[.18,'foot'],[.28,'jump'],[kind==='down2'||kind==='up1'?.58:.64,'land'],[.78,'foot'],[.91,'foot']]:[[.12,'jump'],[.26,'rail'],[.50,'rail'],[.78,'jump'],[.98,'land']];
 switch(kind){
 case 'tapIn':case 'tapOut':return [[.13,'foot'],[.28,'foot'],[.55,'tap'],[.66,'door'],[.87,'foot']];
 case 'cu':return [[.15,'foot'],[.46,'scan'],[.57,'tap'],[.88,'foot']];
 case 'drink':return [[.22,character==='boy'?'bite':'sip'],[.76,'foot'],[.9,'foot']];
 case 'arrival':case 'returnArrival':return [[.2,'chime'],[.65,'brake'],[.88,'door']];
 case 'board':return [[.14,'foot'],[.3,'foot'],[.43,'foot'],[.88,'foot']];
 case 'travel':return [[.04,'door'],[.12,'depart'],[.87,'brake'],[.95,'chime']];
 case 'alight':return [[.10,'chime'],[.17,'door'],[.43,'foot'],[.82,'foot'],[.94,'foot']];
 case 'miss':return [[.11,'chime'],[.15,'door'],[.20,'depart'],[.32,'foot'],[.45,'foot'],[.57,'trip']];
 case 'help':return [[.15,'grab'],[.32,'foot'],[.54,'foot'],[.78,'foot']];
 case 'transfer':return [[.12,'foot'],[.28,'foot'],[.69,'foot'],[.84,'foot']];
 default:return [[.12,'foot'],[.30,'foot'],[.48,'foot'],[.66,'foot'],[.84,'foot']]
 }
}

 function update(m,phase,kind,character){
 if(!m||m.wrong){stopTrain();return}
 const previous=m.audioPhase??-1;m.audioPhase=phase;
 for(const [at,k] of cues(kind,character))if(at>previous&&at<=phase&&phase-at<.25)sfx(k);
 let level=0;if(kind==='travel')level=Math.sin(Math.PI*phase)*.85+.12;
 else if(kind==='arrival'||kind==='returnArrival')level=phase>.18&&phase<.86?Math.max(.05,1-(phase-.18)/.68)*.65:0;
 else if(kind==='miss')level=phase>.14&&phase<.83?Math.sin(Math.PI*(phase-.14)/.69)*.6:0;
 trainLevel(phase>=1?0:level)
}

 return {music:(active,now)=>effects.score(active?'chapter1-quiet-piano':null,now/1000,dialogue.active()?.175:.70),stopMusic:effects.stopScore,unlock:unlockAndLoad,play:sfx,feedback:effects.feedback,update,stop:stopTrain,toggle,enabled:()=>state.soundOn,say,stopVoice,resetVoice:()=>stopVoice(true),setAmbience,stopAmbience}
};
