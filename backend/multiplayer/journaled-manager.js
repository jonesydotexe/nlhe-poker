'use strict';
const {inspect_recovery}=require('./recovery');
const {randomUUID:random_uuid}=require('node:crypto');
// Audit integration only: no replay of live state. A fresh manager cannot resume an old journal.
function create_journaled_manager(manager,journal){
 if(inspect_recovery(journal).requires_recovery)throw Error('existing journal requires recovery');
 let blocked=false;
 const result={};
 for(const op of ['create','join','leave','start','action','disconnect','reconnect','sweep','touch']){
  result[op]=(...args)=>{
   if(blocked)throw Error('manager requires recovery');
   const id=random_uuid();
   try{journal.append(id+':intent',{op,phase:'intent'});}catch(err){blocked=true;throw err;}
   let value;
   try{value=manager[op](...args);}catch(err){
    // A thrown manager operation is not necessarily atomic. Never assume rollback.
    blocked=true;
    journal.append(id+':uncertain',{op,phase:'uncertain'});
    throw err;
   }
   try{const audit=manager.audit();if(!audit.balanced)throw Error('economy imbalance');journal.append(id+':commit',{op,phase:'commit',audit});}
   catch(err){blocked=true;throw err;}
   return value;
  };
 }
 for(const op of ['view','list'])result[op]=(...args)=>{if(blocked)throw Error('manager requires recovery');return manager[op](...args);};
 result.audit=()=>manager.audit();result.blocked=()=>blocked;
 return result;
}
module.exports={create_journaled_manager};
