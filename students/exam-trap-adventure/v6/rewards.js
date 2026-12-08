import {studentIdentity,staffAccessToken} from '/students/sentence-genius/content.js';
const URL='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/exam_trap_game_v1',KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
let identity=null;
function sub(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
async function token(refresh=false){
 if(!identity||refresh)identity=await studentIdentity();
 let t=await staffAccessToken(refresh);
 if(sub(t)!==identity.id){identity=await studentIdentity();t=await staffAccessToken(true);}
 if(!identity.id||sub(t)!==identity.id)throw Error('Sign in again');
 return t;
}
export async function rpc(args){
 let t=await token();
 for(let i=0;i<3;i++){
  let r;try{r=await fetch(URL,{method:'POST',cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(args)})}catch(e){if(i===2)throw Error('Connection lost. Tap again.');continue}
  if(r.ok)return r.json();
  if(r.status===401&&i===0){t=await token(true);continue}
  if(r.status>=500&&i<2)continue;
  throw Error(r.status===401||r.status===403?'Sign in or check access.':'Could not save. Try again.');
 }
 throw Error('Could not save. Try again.');
}
export function status(){return rpc({p_action:'status'})}
export function id(){return crypto.randomUUID()}
