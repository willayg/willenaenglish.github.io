import assert from 'node:assert/strict';
import {letters,words,sounds,makeWord} from './phonics.js?v=3';
import {modules,challenges} from './modules.js?v=3';
import {worlds,resolveCourse,nextUnit,courses,award,migrateMastery,familyIds} from './course.js';
assert.equal(worlds.flatMap(w=>w.letters).sort().join(''),'abcdefghijklmnopqrstuvwxyz');
assert.equal(Object.keys(letters).length,26);
assert.equal(Object.keys(sounds).length,96);
assert.equal(makeWord('ship',[['sh','digraph_sh'],'i','p']).units.length,3);
assert.throws(()=>makeWord('stop',[['st','initial_blend_st'],'o','p']));
assert.throws(()=>makeWord('at',['a','s']));
assert.throws(()=>resolveCourse(['letter:missing']));
const paths=[resolveCourse(),resolveCourse(courses.vowels)];
assert.deepEqual(paths[0].slice(0,4).map(m=>m.text),[...'satp']);
const old={learned:['s','a','a','?'],runner:true,swim:true};
const m=migrateMastery(old);
assert.equal(Object.keys(m).length,4);
assert.equal(nextUnit(paths[0],m).id,'letter:t');
assert.equal(nextUnit(paths[1],m).id,'letter:t');
const p={learned:[],mastery:{}};
award(p,modules['letter:s']);
assert.equal(nextUnit(paths[0],p.mastery).id,'letter:a');
assert.equal(nextUnit(paths[1],p.mastery).id,'letter:a');
award(p,words.at);
assert.equal(p.mastery['word:at'],1);
assert.equal(m['word:at'],undefined);
assert.deepEqual(migrateMastery(p),p.mastery);
const families=['short_vowel','long_vowel','digraph','initial_blend','final_blend'];
for(const route of [...paths,...families.map(f=>resolveCourse(familyIds(f)))]) {
  const player={mastery:{},learned:[]};
  for(const unit of route) {
    assert.equal(nextUnit(route,player.mastery),unit);
    const rounds=challenges(unit,route,player.mastery);
    if(unit.text==='Word Hunt')assert.ok(rounds.every(q=>q.mode==='listenWord' && q.choices.every(c=>c.kind==='word')));
    assert.ok(rounds.length>=3);
    if(unit.kind==='word') {
      assert.equal(rounds.slice(0,-1).map(q=>q.answer.text).join(''),unit.text);
      assert.equal(rounds.at(-1).mode,'blend');
    }
    for(const {answer,choices} of rounds) {
      assert.ok(answer.audio.endsWith('.mp3'));
      assert.ok(choices.includes(answer));
      assert.ok(choices.length>=2&&choices.length<=3);
      assert.equal(new Set(choices.map(c=>c.text)).size,choices.length);
    }
    award(player,unit);
  }
  assert.equal(nextUnit(route,player.mastery),undefined);
}
console.log('Library, segmentation, route order, mastery migration and challenge generation passed.');
