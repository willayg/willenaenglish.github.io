import {studentIdentity,signedInProfile} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
// Use authenticated profile membership, not a URL flag or a client-provided class.
export function isBunnyFoxPilot(profile){return profile?.role==='student'&&profile.approved===true&&String(profile.className||'').trim().toLowerCase()==='test'}
export async function bunnyFoxPilotAccess(){
 const identity=await studentIdentity();if(!identity.id)return {allowed:false};
 const profile=await signedInProfile(identity.id);
 return {allowed:isBunnyFoxPilot(profile),id:identity.id,className:profile.className};
}
