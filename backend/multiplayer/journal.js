'use strict';
const fs=require('node:fs');
const {createHash}=require('node:crypto');
// Single writer, pre-existing directory. Incomplete final records fail closed.
function open_journal(file){
 const digest=s=>createHash('sha256').update(s).digest('hex');
 const records=[]; const ids=new Map(); let poisoned=false;
 if(fs.existsSync(file)){
  const raw=fs.readFileSync(file,'utf8');
  if(raw&&!raw.endsWith('\n'))throw Error('incomplete journal');
  for(const line of raw.split('\n').filter(Boolean)){
   const r=JSON.parse(line), {hash,...body}=r;
   if(body.version!==1||body.seq!==records.length+1||body.prev!==(records.at(-1)?.hash??null)||typeof body.id!=='string'||!body.id||ids.has(body.id)||hash!==digest(JSON.stringify(body)))throw Error('invalid journal');
   records.push(r);ids.set(body.id,r);
  }
 }
 function append(id,payload){
  if(poisoned)throw Error('journal requires recovery');
  if(typeof id!=='string'||!id||id.length>128||payload===undefined)throw Error('invalid record');
  const clean=JSON.parse(JSON.stringify(payload));
  if(ids.has(id)){const old=ids.get(id);if(JSON.stringify(old.payload)!==JSON.stringify(clean))throw Error('conflicting transaction');return structuredClone(old);}
  const body={version:1,seq:records.length+1,prev:records.at(-1)?.hash??null,id,payload:clean};
  const r={...body,hash:digest(JSON.stringify(body))};
  let fd;try{fd=fs.openSync(file,'a',0o600);fs.writeFileSync(fd,JSON.stringify(r)+'\n');fs.fsyncSync(fd);fs.closeSync(fd);fd=undefined;}catch(e){poisoned=true;throw e;}finally{if(fd!==undefined)fs.closeSync(fd);}
  records.push(r);ids.set(id,r);return structuredClone(r);
 }
 return {append,records:()=>structuredClone(records)};
}
module.exports={open_journal};
