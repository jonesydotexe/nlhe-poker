const a=require('node:assert/strict'),e=require('../backend/engine');
for(const texture of ['rainbow','two-tone']){
 const original=e.deal_rdi(texture),snapshot=JSON.stringify(original),seen=new Set();
 for(let i=0;i<200;i++){
  const d=e.repeat_runout(original);
  a.deepEqual(d.holes,original.holes);a.deepEqual(d.board.slice(0,3),original.board.slice(0,3));
  a.equal(new Set([...d.holes.flat(),...d.board]).size,17);a.equal(JSON.stringify(original),snapshot);
  seen.add(d.board.slice(3).join(','));
 }
 a(seen.size>1);
}
a.throws(()=>e.repeat_runout({holes:Array(6).fill([0,1]),board:[2,3,4]}));
console.log('400 repeated runouts passed');
