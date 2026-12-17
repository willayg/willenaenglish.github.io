import {studentIdentity,signedInProfile} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
// Approval and role are read from the authenticated profile; the server enforces assigned books.
export function isBunnyFoxPilot(profile){return profile?.approved===true&&['student','teacher','admin'].includes(profile.role)}
export async function bunnyFoxPilotAccess(){
 const identity=await studentIdentity();if(!identity.id)return {allowed:false};
 const profile=await signedInProfile(identity.id);
 return {allowed:isBunnyFoxPilot(profile),id:identity.id,className:profile.className,staff:['teacher','admin'].includes(profile.role)};
}
