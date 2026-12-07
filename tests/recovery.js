'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {open_journal}=require('../backend/multiplayer/journal');
const {inspect_recovery}=require('../backend/multiplayer/recovery');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nlhe-recovery-'));
try{
 const file=path.join(dir,'journal'),j=open_journal(file);
 const audit={issued:100,removed:0,wallets:50,table_chips:50,balanced:true};
 assert.equal(inspect_recovery(j).can_start_fresh,true);
 j.append('a:intent',{op:'create',phase:'intent'});
 assert.equal(inspect_recovery(open_journal(file)).unresolved[0].status,'interrupted');
 j.append('a:commit',{op:'create',phase:'commit',audit});
 let r=inspect_recovery(open_journal(file));assert.equal(r.last_committed.id,'a');assert.equal(r.unresolved.length,0);assert.equal(r.can_start_fresh,false);
 j.append('b:intent',{op:'join',phase:'intent'});j.append('b:uncertain',{op:'join',phase:'uncertain'});
 assert.equal(inspect_recovery(open_journal(file)).unresolved[0].status,'uncertain');
 const intent={id:'x:intent',seq:1,payload:{op:'create',phase:'intent'}};
 const commit={id:'x:commit',seq:2,payload:{op:'create',phase:'commit',audit}};
 const check=records=>inspect_recovery({records:()=>records});
 assert.throws(()=>check([commit]));assert.throws(()=>check([intent,{...intent,id:'y:intent'}]));
 assert.throws(()=>check([intent,{...commit,id:'y:commit'}]));
 assert.throws(()=>check([intent,{...commit,payload:{...commit.payload,audit:{...audit,wallets:51}}}]));
 assert.throws(()=>check([...j.records(),intent]));
 console.log('recovery: 11 assertions passed');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
