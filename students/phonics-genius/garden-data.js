import {PORTALS,WORLD_IDS} from './observatory-data.js?v=sky1';
const groups=[
 {name:'Alphabet',ko:'알파벳',ids:['forest','river'],sky:'#d9eee2',hill:'#86af9a',ground:'#7ba88c',accent:'#f2ca83',kind:'grove'},
 {name:'Short vowels',ko:'단모음',ids:['short-a','short-e','short-i','short-o','short-u','frozen'],sky:'#f9e3c1',hill:'#c2bc8b',ground:'#91b593',accent:'#e0a1a2',kind:'meadow'},
 {name:'Magic E',ko:'매직 E',ids:['long-a','long-i','long-o','long-u'],sky:'#dcdced',hill:'#9faac1',ground:'#84a59f',accent:'#b59edc',kind:'crystal'},
 {name:'Vowel teams',ko:'장모음',ids:['bridge','tombs','echo-long'],sky:'#f6dcd4',hill:'#b5bb9c',ground:'#82a798',accent:'#eec1be',kind:'blossom'},
 {name:'Consonants',ko:'자음 소리',ids:['whisper','windcliff','alien'],sky:'#cde9ee',hill:'#8cb6bb',ground:'#6f9ea3',accent:'#a7e5de',kind:'wind'},
 {name:'Word adventure & more',ko:'더 많은 소리',ids:['echo-review','roaring','dunes','sky'],sky:'#e8b99b',hill:'#b68d83',ground:'#bb9168',accent:'#f3cea0',kind:'temple'}
];
const lookup=Object.fromEntries(PORTALS.map(x=>[x.id,x]));
const styles={forest:'wood',river:'sand', 'short-a':'orchard','short-e':'mushroom','short-i':'ice','short-o':'ember','short-u':'moon',frozen:'ice','long-a':'amethyst','long-i':'jade','long-o':'ruby','long-u':'sapphire',bridge:'sand',tombs:'fairy','echo-long':'temple',whisper:'wood',windcliff:'wind',alien:'alien','echo-review':'temple',roaring:'ember',dunes:'sand',sky:'fairy'};
export const GARDEN_GROUPS=groups;
export const STOPS=groups.flatMap((group,region)=>group.ids.map(id=>({...lookup[id],region,kind:styles[id]}))).map((p,i)=>({...p,index:i}));
export const WALL={id:'wall',title:'Achievements Garden',glyph:'',color:'#e8b267',index:STOPS.length,region:groups.length-1,kind:'wall'};
export const ALL_STOPS=[...STOPS,WALL];
if(STOPS.length!==WORLD_IDS.length||new Set(STOPS.map(p=>p.id)).size!==WORLD_IDS.length||STOPS.some(p=>!WORLD_IDS.includes(p.id)))throw Error('Garden and world catalogue differ');
export const chapterFor=i=>groups[ALL_STOPS[Math.max(0,Math.min(i,ALL_STOPS.length-1))].region];
export const firstUncleared=stats=>Math.max(0,STOPS.findIndex(p=>!stats.worldIds.includes(p.id)));
