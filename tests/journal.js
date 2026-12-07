'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {open_journal}=require('../backend/multiplayer/journal');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nlhe-journal-')),file=path.join(dir,'ledger');
try{
 let j=open_journal(file);const a=j.append('a',{amount:100});assert.equal(a.seq,1);assert.equal(j.append('a',{amount:100}).seq,1);assert.throws(()=>j.append('a',{amount:99}));
 j.append('b',{amount:-50});j=open_journal(file);assert.equal(j.records().length,2);assert.equal(j.append('b',{amount:-50}).seq,2);assert.equal(j.append('c',{amount:20}).seq,3);
 const copy=j.records();copy[0].payload.amount=0;assert.equal(j.records()[0].payload.amount,100);
 const raw=fs.readFileSync(file,'utf8');fs.writeFileSync(file,raw.replace('100','101'));assert.throws(()=>open_journal(file));fs.writeFileSync(file,raw+'{');assert.throws(()=>open_journal(file));
 console.log('journal: 9 assertions passed');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
