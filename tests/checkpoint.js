'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {create_checkpoint}=require('../backend/multiplayer/checkpoint');
const {create_wallet_ledger}=require('../backend/multiplayer/wallet-ledger');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nlhe-'));
try{const file=path.join(dir,'state.json'),checkpoint=create_checkpoint(file),a=create_wallet_ledger({checkpoint});a.reserve('alice','r');assert.throws(()=>a.save_checkpoint());a.settle('r',10000);a.save_checkpoint();const b=create_wallet_ledger({checkpoint});b.restore_checkpoint();assert.deepEqual(b.audit(),a.audit());assert.deepEqual(b.view('alice'),a.view('alice'));assert.throws(()=>b.settle('r',10000));assert.throws(()=>b.restore_checkpoint());fs.writeFileSync(file,'broken');const c=create_wallet_ledger({checkpoint});assert.throws(()=>c.restore_checkpoint());assert.equal(c.audit().wallets,0);console.log('checkpoint tests passed');}finally{fs.rmSync(dir,{recursive:true,force:true});}
