const assert=require('node:assert/strict');
const {create_wallet_ledger}=require('../backend/multiplayer/wallet-ledger.js');
const {create_table_manager}=require('../backend/multiplayer/table-manager.js');
const ledger=create_wallet_ledger(),m=create_table_manager({ledger});
const a=m.create(),b=m.create();
function check(){assert.equal(m.audit().balanced,true);}
check();let p=m.join(a,'alice');check();assert.throws(()=>m.join(b,'alice'));check();let v=m.start(a,p.token,0);check();while(!v.done){v=m.action(a,p.token,{revision:v.revision,type:'call'});check();}m.leave(a,p.token);check();ledger.replenish('alice');check();p=m.join(b,'alice');check();m.leave(b,p.token);check();console.log('economy lifecycle conservation passed');
