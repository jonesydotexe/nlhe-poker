const assert=require('node:assert/strict'),a=require('../backend/assessment');
const c=(r,s)=>'23456789TJQKA'.indexOf(r)+13*'shdc'.indexOf(s);
const b=[c('Q','d'),c('T','d'),c('7','s')];
let x=a.classify([c('7','c'),c('7','h')],b);assert.equal(x.made,'three of a kind');assert.equal(x.nut_rank,3);assert.equal(x.straight_outs,0);
x=a.classify([c('J','s'),c('9','h')],b);assert.equal(x.straight_outs,8);
x=a.classify([c('A','d'),c('K','d')],b);assert.equal(x.flush_outs,9);assert.equal(x.straight_outs,4);
x=a.classify([c('A','d'),c('K','d')],[...b,c('J','d'),c('2','s')]);assert.equal(x.made,'straight flush');assert.equal(x.nut_rank,1);assert.equal(x.flush_outs,0);
assert.throws(()=>a.classify([b[0],c('K','d')],b));console.log('assessment: 10 assertions passed');
