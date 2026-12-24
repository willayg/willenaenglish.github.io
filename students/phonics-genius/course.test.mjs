import assert from 'node:assert/strict';
import {worlds,worldOne,letterOrder,getUnlocked,distractorsFor,isWorldOneComplete} from './course.js';
assert.equal(worlds.flatMap(w=>w.letters).sort().join(''),'abcdefghijklmnopqrstuvwxyz');
assert.deepEqual(getUnlocked({learned:[]}),['s']);
assert.deepEqual(getUnlocked({learned:['s','a']}),['s','a','t']);
assert.deepEqual(getUnlocked({learned:['s','a','t','p']}),letterOrder);
for(const l of letterOrder){let d=distractorsFor(l,['s','a','t','p']);assert.equal(d.length,3);assert.equal(new Set(d).size,d.length);assert.ok(d.includes(l));assert.ok(worldOne[l].sound.endsWith('.mp3'))}
assert.equal(isWorldOneComplete({learned:letterOrder,runner:true,swim:false}),false);
assert.equal(isWorldOneComplete({learned:letterOrder,runner:true,swim:true}),true);
console.log('Course sequence, unlock gates, distractors and completion pass.');
