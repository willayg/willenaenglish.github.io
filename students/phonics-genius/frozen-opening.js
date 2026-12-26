// Frozen Forest narration reuses the existing Turtle King recordings from the
// Sleeping Forest (same lines, same voice); only the camera path is authored
// for the frozen valley, so no new narration generation is needed.
import {FOREST_OPENING,FOREST_ENDING} from './forest-opening.js?v=2';
const shot=(clip,from,to)=>({...clip,from,to});
export const FROZEN_OPENING=[
 shot(FOREST_OPENING[0],[260,760],[520,820]),
 shot(FOREST_OPENING[1],[980,430],[1330,640]),
 shot(FOREST_OPENING[2],[1900,300],[1680,470]),
 shot(FOREST_OPENING[3],[620,760],[335,800])
];
export const FROZEN_ENDING=[
 shot(FOREST_ENDING[0],[1720,430],[1440,650]),
 shot(FOREST_ENDING[1],[860,680],[420,850])
];
