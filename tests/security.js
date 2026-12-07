'use strict';
const assert=require('node:assert/strict');
const engine=require('../backend/engine.js');
const opponents=require('../backend/opponents.js');
for(let n of [1,2,3,52,4294967296])for(let i=0;i<100;i++){let x=engine.secure_random(n);assert(Number.isInteger(x)&&x>=0&&x<n)}
for(let n of [0,-1,1.5,4294967297])assert.throws(()=>engine.secure_random(n));
for(let x of [-1,52,0.5,NaN])assert.throws(()=>engine.deal(()=>x));
for(let i=0;i<50;i++){let g=new engine.game();assert(g.start());while(!g.done){for(let seat=0;seat<6;seat++){let v=g.view(seat);assert.deepEqual(v.hole,g.cards.holes[seat]);assert.deepEqual(v.board,g.board());assert(!('cards' in v));assert(!('holes' in v));assert.equal(v.legal!==null,seat===g.actor);v.hole[0]=-1;assert.notEqual(g.cards.holes[seat][0],-1)}g.act('call')}assert.equal(g.stacks.reduce((a,b)=>a+b),60000)}
assert.equal(opponents.pbs_qualifies([12,25],'UTG'),true);
assert.equal(opponents.board_features([12,11],[0,1,2]).category,5);
console.log('security: rng bounds, invalid inputs, 50 hands with six seat projections per action, production opponent smoke tests passed');
