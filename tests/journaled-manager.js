'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {create_journaled_manager}=require('../backend/multiplayer/journaled-manager');
const {create_table_manager}=require('../backend/multiplayer/table-manager');
const {create_wallet_ledger}=require('../backend/multiplayer/wallet-ledger');
const {open_journal}=require('../backend/multiplayer/journal');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nlhe-auto-'));
try{
 const fresh=()=>create_table_manager({ledger:create_wallet_ledger()});
 const j=open_journal(path.join(dir,'journal')),m=create_journaled_manager(fresh(),j);
 const id=m.create(),s=m.join(id,'private-identity');m.leave(id,s.token);
 assert.equal(j.records().length,6);assert.ok(m.audit().balanced);assert.ok(!JSON.stringify(j.records()).includes(s.token));assert.ok(!JSON.stringify(j.records()).includes('private-identity'));
 assert.throws(()=>create_journaled_manager(fresh(),j));
 assert.throws(()=>m.leave(id,s.token));assert.ok(m.blocked());assert.throws(()=>m.create());assert.equal(j.records().at(-1).payload.phase,'uncertain');
 for(const fail of [1,2]){let calls=0;const raw=fresh();const wrap=create_journaled_manager(raw,{records:()=>[],append(){if(++calls===fail)throw Error('disk failure');}});assert.throws(()=>wrap.create());assert.ok(wrap.blocked());assert.equal(raw.list().length,fail===1?0:1);assert.throws(()=>wrap.list());}
 console.log('journaled manager: 17 assertions passed');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
