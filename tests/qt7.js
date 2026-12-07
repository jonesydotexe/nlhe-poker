const assert=require('node:assert/strict'), e=require('../backend/engine');
for(const [texture,suits] of [['rainbow',3],['two-tone',2],['monotone',1]]){
 for(let i=0;i<100;i++){
 const g=new e.game(e.secure_random,texture);assert(g.start());assert.equal(g.board().length,0);assert.equal(new Set([...g.cards.holes.flat(),...g.cards.board]).size,17);assert.deepEqual(g.cards.board.slice(0,3).map(c=>c%13),[10,8,5]);assert.equal(new Set(g.cards.board.slice(0,3).map(c=>Math.floor(c/13))).size,suits);
 let count=0;while(!g.done&&count++<100)g.act('call');assert(g.done);assert.equal(g.stacks.reduce((a,b)=>a+b,0),60000);
 }
}
console.log('300 QT7 hands: texture, uniqueness, preflop concealment, completion, conservation passed');
