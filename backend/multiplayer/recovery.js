'use strict';
// Inspect verified journal records; never infer live state from accounting totals.
const operations=new Set(['create','join','leave','start','action','disconnect','reconnect','sweep','touch']);
function inspect_recovery(journal){
 const transactions=[];let pending=null,halted=false;
 for(const r of journal.records()){
  const p=r.payload;
  if(!p||!operations.has(p.op)||!['intent','commit','uncertain'].includes(p.phase)||typeof r.id!=='string'||!r.id.endsWith(':'+p.phase))throw Error('invalid recovery record');
  const id=r.id.slice(0,-p.phase.length-1);
  if(!id||halted)throw Error('invalid recovery sequence');
  if(p.phase==='intent'){
   if(pending)throw Error('overlapping intent');
   pending={id,op:p.op,status:'interrupted',intent_seq:r.seq};transactions.push(pending);
  }else{
   if(!pending||pending.id!==id||pending.op!==p.op)throw Error('unmatched outcome');
   if(p.phase==='commit'){
    const a=p.audit;
    if(!a||a.balanced!==true||!['issued','removed','wallets','table_chips'].every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)||!Number.isSafeInteger(a.wallets+a.table_chips)||a.wallets+a.table_chips!==a.issued-a.removed)throw Error('invalid committed audit');
    pending.audit=structuredClone(a);
   }else halted=true;
   pending.status=p.phase==='commit'?'committed':'uncertain';pending.outcome_seq=r.seq;pending=null;
  }
 }
 const unresolved=transactions.filter(t=>t.status!=='committed');
 return {transactions,unresolved,last_committed:transactions.filter(t=>t.status==='committed').at(-1)??null,requires_recovery:transactions.length>0,can_start_fresh:transactions.length===0};
}
module.exports={inspect_recovery};
