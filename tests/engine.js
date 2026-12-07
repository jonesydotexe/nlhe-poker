'use strict';
const assert = require('node:assert/strict');
const engine = require('../backend/engine.js');
assert(Object.isFrozen(engine));
assert.throws(()=>engine.five([0,0,1,2,3]));
assert(engine.five([8,9,10,11,12]) > engine.five([0,13,26,39,1]));
for(let seed=1;seed<=50;seed++){
 let state=seed; const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const cards=engine.deal(rand); assert.equal(new Set([...cards.holes.flat(),...cards.board]).size,17);
 const game=new engine.game(rand); assert(game.start());
 let actions=0; while(!game.done && actions++<100)game.act('call');
 assert(game.done); assert.equal(game.stacks.reduce((a,b)=>a+b,0),60000);
}
const round=new engine.round([1000,1000]);
assert.throws(()=>round.act(0,'raise',50));
round.act(0,'raise',100); round.act(1,'call'); assert.equal(round.sum(),2000);
console.log('production engine: 50 deterministic hands, card uniqueness, ranking, illegal raise and chip conservation passed');
