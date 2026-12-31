import {initNavigation,isPlayRoute,markPlaying,markResume,bindAdventureHome} from './phonics-navigation.js?v=nav1';
import {registerPhonicsApp,bindRealmFullscreen} from './phonics-display.js?v=pwa1';
import {ensurePhonicsAccount} from './phonics-account.js?v=starsgate1';
import {guardEntry,installStageGate,isTest,entryRealm} from './journey-progress.js?v=starsgate1';
// Normal page modules do not load or mutate progress until the existing
// Willena session has been verified. All routes share the same gate.
export async function openPhonicsGame(src){
 registerPhonicsApp();
 await ensurePhonicsAccount();
 if(!guardEntry())return new Promise(()=>{});
 if(isTest()){document.body.dataset.phonicsTest='1';const tag=document.createElement('div');tag.textContent='TEST · NO SCHOOL POINTS';tag.style.cssText='position:fixed;left:8px;bottom:4px;z-index:2147483640;pointer-events:none;background:#203d4eaa;color:#fffbdc;border-radius:10px;padding:3px 7px;font:700 9px system-ui;';document.body.append(tag)}
 const url=new URL(location.href),q=url.searchParams,realm=entryRealm(url);
 const production=realm&&realm!=='prototype';
 if(!realm)initNavigation('hub');else if(production){initNavigation('game');bindAdventureHome();if(isPlayRoute()){markResume();globalThis.__phonicsNavigationResume=true}}
 const resumePlay=isPlayRoute();
 const releaseBoot=()=>{document.documentElement.classList.remove('phonics-booting');document.getElementById('phonics-stage-boot')?.remove()};
 const {installPhonicsFinale,showPhonicsFinale}=await import('./phonics-finale.js?v=starsgate1');
 if(production&&isTest()&&q.get('celebration')==='1'){releaseBoot();showPhonicsFinale(realm,{demo:true});return {preview:true}}
 if(production)document.documentElement.classList.add('phonics-preparing');
 const loaded=await import(src);if(production)bindRealmFullscreen();installStageGate();if(production)installPhonicsFinale(realm);
 const release=()=>{document.documentElement.classList.remove('phonics-preparing');releaseBoot()};
 if(!production||typeof loaded.lessonTargets!=='function'){release();return loaded}
 const play=document.querySelector('#go,#wind-start,#echo-play,#start');
 const flow=q.get('flow')==='1'&&q.get('door')!=='1';
 if(flow||!play){if(flow)markPlaying();release();return loaded}
 const explore=q.get('explore')==='1'||q.get('garden')==='1'||q.get('ending')==='1';
 const initialStage=realm.startsWith('short-')||realm.startsWith('long-')?Number(document.body.dataset.stage)||null:null;
 const launch=()=>{play.click();release()};
 // Gorges has one mini lesson and story per world, not per HUD stage.
 // guardEntry has already checked the realm and stage before reaching this.
 const gorgeResume=realm.startsWith('short-')&&((/^[2-5]$/.test(q.get('stage')||''))||(/^[1-5]$/.test(q.get('stage')||'')&&q.get('stage-nav')==='1')||(!q.has('stage')&&Number(document.body.dataset.stage)>1));
 // Resuming a stage from its HUD is not a new world entry.
 const stageResume=/^[1-5]$/.test(q.get('stage')||'')&&((['windcliff','whisper'].includes(realm)&&q.get('story')==='0'&&q.get('fresh')==='1'));
 const crystalResume=realm.startsWith('long-')&&Number(q.get('stage'))>1&&q.get('door')!=='1';
 if(explore||gorgeResume||stageResume||crystalResume||resumePlay){markPlaying({stage:initialStage});launch();return loaded}
 const {openMiniLesson,playMissingIntro}=await import('./mini-lesson.js?v=wordart2');
 const begin=()=>{markPlaying({push:true,stage:initialStage});playMissingIntro(realm,launch)};
 // Magic E needs a teaching interaction, not another skippable vocabulary list.
 // Actual in-world stage transitions and saved play routes retain their existing flow.
 if(realm.startsWith('long-')&&(!q.has('stage')||Number(q.get('stage'))===1||q.get('door')==='1')){
  const {openMagicELesson}=await import('./magic-e-lesson.js?v=wordart2');
  openMagicELesson(realm.slice(-1),begin,{openWords:close=>openMiniLesson(realm,loaded.lessonTargets(),close,{review:true})});
 }else openMiniLesson(realm,loaded.lessonTargets(),begin);
 releaseBoot();
 return loaded
}
