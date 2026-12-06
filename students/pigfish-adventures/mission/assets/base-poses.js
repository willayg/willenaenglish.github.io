import {createGuardPose} from './royal-guard.js?v=1';
import {createCrabPose} from './crab-pose.js?v=cast10';
import {createSharkPose} from './shark-pose-v9.js?v=sock3';
import {createOctopusPose} from './octopus-king-review.js?v=cast14';
import {createKingPose} from './turtle-king.js?v=cast16';
const images=new Map([['pirate',createSharkPose()],['messenger',createCrabPose()],['octopus',createOctopusPose()],['king',createKingPose()],['guard',createGuardPose()]]);
export function getBasePose(id){return images.get(id);}
export function drawBasePose(g,id,size=1024){const im=images.get(id);if(!im)return false;g.drawImage(im,0,0,size,size);return true;}