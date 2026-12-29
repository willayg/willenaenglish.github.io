import {ensurePhonicsAccount} from './phonics-account.js?v=progress1';
import {guardEntry,installStageGate,isTest} from './journey-progress.js?v=progress1';
// Normal page modules do not load or mutate progress until the existing
// Willena session has been verified. All routes share the same gate.
export async function openPhonicsGame(src){
 await ensurePhonicsAccount();
 if(!guardEntry())return new Promise(()=>{});
 if(isTest()){document.body.dataset.phonicsTest='1';const tag=document.createElement('div');tag.textContent='TEST · NO SCHOOL POINTS';tag.style.cssText='position:fixed;left:8px;bottom:4px;z-index:2147483640;pointer-events:none;background:#203d4eaa;color:#fffbdc;border-radius:10px;padding:3px 7px;font:700 9px system-ui;';document.body.append(tag)}
 const loaded=await import(src);installStageGate();return loaded
}
