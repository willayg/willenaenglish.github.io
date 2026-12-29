import {ensurePhonicsAccount} from './phonics-account.js?v=account1';
// Normal page modules do not load or mutate progress until the existing
// Willena session has been verified. All routes share the same gate.
export async function openPhonicsGame(src){
 await ensurePhonicsAccount();
 return import(src)
}
