const assert=require('node:assert/strict');
const {create_wallet_ledger}=require('../backend/multiplayer/wallet-ledger.js');
const {create_table_manager}=require('../backend/multiplayer/table-manager.js');
const ledger=create_wallet_ledger(),m=create_table_manager({ledger}),a=m.create(),b=m.create();
assert.throws(()=>m.join(a));const p=m.join(a,'alice');assert.equal(ledger.view('alice').balance,0);assert.throws(()=>m.join(b,'alice'));let v=m.start(a,p.token,0);assert.throws(()=>m.leave(a,p.token));while(!v.done)v=m.action(a,p.token,{revision:v.revision,type:'call'});assert.equal(v.stacks.reduce((a,b)=>a+b),60000);const expected=v.stacks[p.seat];const r=m.reconnect(a,p.token);m.leave(a,r.token);assert.equal(ledger.view('alice').balance,expected);assert.throws(()=>m.leave(a,r.token));assert.equal(ledger.view('alice').active,null);console.log('wallet-table checks passed');
