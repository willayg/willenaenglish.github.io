import {createCrabPose} from './crab-pose.js?v=cast10';
import {createSharkPose} from './shark-pose-v9.js';
import {createOctopusPose,createKingPose} from './octopus-king-review.js?v=cast13';
const images=new Map([['pirate',createSharkPose()],['messenger',createCrabPose()],['octopus',createOctopusPose()],['king',createKingPose()]]);
export function getBasePose(id){return images.get(id);}
export function drawBasePose(g,id,size=1024){const im=images.get(id);if(!im)return false;g.drawImage(im,0,0,size,size);return true;}