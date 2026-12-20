import test from 'node:test';
import assert from 'node:assert/strict';
import { replay, advance, validateStory, ConversationError } from '../server/engine.js';
const one = ['explore','ichthyosaur','reptile','notebook'];
const all = [...one,'plesiosaur','guess','notebook','pterosaur','pterosaur','notebook'];
test('JSON references are valid', () => assert.equal(validateStory(),true));
test('initial state offers two routes', () => {const v = replay(); assert.equal(v.nodeId,'welcome'); assert.equal(v.choices.length,2); assert.equal(v.discoveries.length,0);});
test('life route reaches the notebook', () => assert.equal(replay(['life','continue']).nodeId,'hub'));
test('cannot finish before collecting evidence', () => assert.throws(() => replay(['explore','finish']),ConversationError));
test('correct answer changes feedback and score', () => {const v = replay(one.slice(0,3)); assert.equal(v.nodeId,'ichthyosaur-good'); assert.equal(v.correct,1); assert.equal(v.answered,1); assert.equal(v.discoveries.length,1);});
test('incorrect answer gives feedback and still records evidence', () => {const v = replay(['explore','ichthyosaur','fish']); assert.equal(v.nodeId,'ichthyosaur-help'); assert.equal(v.correct,0); assert.equal(v.answered,1); assert.equal(v.discoveries.length,1);});
test('completed discovery cannot be repeated', () => {assert.ok(!replay(one).choices.some(c=>c.id==='ichthyosaur')); assert.throws(()=>advance(one,'ichthyosaur'),ConversationError);});
test('all discoveries may be collected in any order', () => {const v = replay(all); assert.equal(v.discoveries.length,3); assert.equal(v.correct,2); assert.deepEqual(v.choices.map(c=>c.id),['finish']); assert.equal(replay(['explore','pterosaur','bird','notebook','plesiosaur','evidence','notebook','ichthyosaur','reptile','notebook']).discoveries.length,3);});
test('two final decisions create different endings', () => {const a = replay([...all,'finish','credit']); const b = replay([...one,'finish','object']); assert.equal(a.nodeId,'credited'); assert.equal(b.nodeId,'uncredited'); assert.equal(a.ending.title,'Complete field notebook'); assert.equal(b.ending.title,'An expedition begun'); assert.notEqual(a.ending.reflection,b.ending.reflection); assert.equal(a.choices.length,0);});
test('invalid histories and choice IDs are rejected', () => {for (const p of [null,{},['<script>'],['__proto__'],['wrong'],Array(33).fill('life'),[123]]) assert.throws(()=>replay(p),ConversationError); assert.throws(()=>advance([],null),ConversationError);});
test('undo reconstructs state without old scores or discoveries', () => {const v = replay(one.slice(0,2)); assert.equal(v.discoveries.length,0); assert.equal(v.correct,0); assert.equal(v.answered,0);});
test('same history gives same state and separate users do not interfere', () => {const first = replay(all); replay(['life']); assert.deepEqual(replay(all),first); assert.equal(replay().discoveries.length,0);});
test('every reachable path ends cleanly and preserves invariants', () => {
  let endings = 0, states = 0; const visited = new Set();
  function walk(path) {const v = replay(path); states++; visited.add(v.nodeId); assert.ok(v.correct<=v.answered); assert.equal(v.discoveries.length,new Set(v.discoveries.map(x=>x.id)).size); assert.ok(path.length<32); if(v.ending){endings++; assert.ok(v.discoveries.length>=1); assert.equal(v.choices.length,0); return;} assert.ok(v.choices.length>0); for(const c of v.choices) walk([...path,c.id]);}
  walk([]); assert.equal(visited.size,15); assert.equal(endings,312); console.log(`Explored ${states} valid states, ${endings} ending paths, ${visited.size} nodes.`);
});
