'use strict';
const assert=require('node:assert/strict');
const e=require('../backend/engine.js');
const sum=a=>a.reduce((x,y)=>x+y,0);
let r=new e.round([1000,150,1000]);
r.act(0,'raise',100);r.act(1,'raise',150);assert(!r.can_raise(0));r.act(2,'call');r.act(0,'call');assert.equal(r.pending.size,0);
assert.deepEqual(e.settle([0,0,0,0,0,0],[100,200,300,0,0,0],new Set(),[9,8,7,0,0,0],0),[300,200,100,0,0,0]);
assert.deepEqual(e.settle([0,0,0,0,0,0],[1,1,1,0,0,0],new Set([2]),[9,9,0,0,0,0],0),[1,2,0,0,0,0]);
let actions=0;
for(let seed=1;seed<=500;seed++){
 let state=seed;const rand=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 let g=new e.game(rand);g.start();let count=0;
 while(!g.done){assert(++count<300);let i=g.actor,l=g.legal();let before=JSON.stringify(g.view(i));
 for(let target of [NaN,Infinity,-1,0.5,l.max+1])assert.throws(()=>g.act('raise',target));
 assert.throws(()=>g.act('invalid'));assert.equal(JSON.stringify(g.view(i)),before);
 for(let seat=0;seat<6;seat++){let v=g.view(seat);assert.deepEqual(v.hole,g.cards.holes[seat]);assert.equal(v.legal!==null,seat===i);assert.equal(v.board.length,[0,3,4,5][g.street]);assert(!('cards' in v));}
 let choice=rand(5);if(l.raise&&choice<2)g.act('raise',choice===0?l.min:l.max);else g.act(choice===2?'fold':'call');actions++;
 }
 assert.equal(sum(g.stacks),60000);assert(g.stacks.every(x=>Number.isSafeInteger(x)&&x>=0));assert.throws(()=>g.act('call'));
}
console.log(`adversarial: 500 hands, ${actions} accepted actions; malformed actions, short all-in, side pots, odd chips and projections passed`);
