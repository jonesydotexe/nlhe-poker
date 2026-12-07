const assert=require('node:assert/strict'), e=require('../backend/examination'), engine=require('../backend/engine');
for(const texture of ['rainbow','two-tone','monotone']){const d=engine.deal_training(texture);for(let n=3;n<=5;n++){const q=e.questions(d.holes[0],d.board.slice(0,n));assert.equal(q.length,4);assert.throws(()=>e.grade(q,{}));assert(e.grade(q,Object.fromEntries(q.map(x=>[x.key,x.correct]))).every(x=>x.passed));}}
console.log('examination: 9 street cases passed');
