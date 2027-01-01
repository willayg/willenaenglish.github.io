// Local-only account adapter. Never calls Willena, even if a test URL is supplied.
import {recordPractice,recordStars} from './achievement-ledger.js?v=account1';
const KEY='willena-phonics-genius:v1';
function read(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
function save(x){localStorage.setItem(KEY,JSON.stringify(x))}
export function phonicsAccount(){return globalThis.__phonicsAccount||null}
export function loginUrl(){return '/students/phonics-genius/?temple=1'}
export async function ensurePhonicsAccount(){
 if(phonicsAccount())return phonicsAccount();
 const state=read(),profiles=Array.isArray(state.profiles)?state.profiles:[];
 let profile=profiles.find(p=>p.id===state.active);
 if(!profile){profile={id:'local-'+crypto.randomUUID(),name:'Bunny Fox',learned:[],mastery:{}};profiles.push(profile);save({...state,profiles,active:profile.id})}
 return globalThis.__phonicsAccount=Object.freeze({id:profile.id,name:profile.name,role:'local',standalone:true,preview:false,reward_eligible:false});
}
export function mergeServerRealm(realm,progress,id){recordPractice({realm,done:!!progress.done,words:progress.words||[],stages:progress.stages||progress.completed_stages||[],stars:progress.best_stars??progress.stars},id)}
export async function syncJourney(){return null}
export async function phonicsRpc(){throw Error('School rewards are not available in the standalone app')}
export async function phonicsStageRpc(){throw Error('School rewards are not available in the standalone app')}
export function chooseLocalProfile(){
 const state=read(),profiles=state.profiles||[];
 const dlg=document.createElement('dialog');dlg.style.cssText='border:1px solid #f5e5c8;border-radius:22px;padding:22px;background:#263e4a;color:#fff6df;width:min(85vw,380px);font:600 17px system-ui;box-shadow:0 12px 40px #0008';
 const title=document.createElement('h2');title.textContent='모험가 선택';dlg.append(title);
 const choose=p=>{const fresh=read();save({...fresh,active:p.id});location.replace(loginUrl())};
 for(const p of profiles){const b=document.createElement('button');b.textContent=p.name;b.style.cssText='display:block;width:100%;min-height:48px;margin:8px 0;border-radius:14px;background:#e8d8b6;color:#243a42;border:0;font:inherit';b.onclick=()=>choose(p);dlg.append(b)}
 const form=document.createElement('form');form.innerHTML='<input required maxlength="20" placeholder="새 모험가 이름" aria-label="Nickname" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;font:inherit"><button style="margin-top:10px;padding:12px;font:inherit;border-radius:12px">새 모험가 만들기</button>';
 form.onsubmit=e=>{e.preventDefault();const name=form.querySelector('input').value.trim();if(!name)return;const fresh=read(),p={id:'local-'+crypto.randomUUID(),name,learned:[],mastery:{}};save({...fresh,profiles:[...(fresh.profiles||[]),p],active:p.id});location.replace(loginUrl())};dlg.append(form);
 const close=document.createElement('button');close.textContent='닫기';close.style.cssText='margin-top:12px;padding:10px;border-radius:12px';close.onclick=()=>dlg.close();dlg.append(close);dlg.addEventListener('close',()=>dlg.remove());document.body.append(dlg);dlg.showModal();
 return true;
}
