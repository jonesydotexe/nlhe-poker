'use strict';
// in-memory reference ledger; amounts are integer hundredths of a bb.
const cap=10000, wait=1200000;
function create_wallet_ledger({clock=Date.now,checkpoint=null}={}){
 const wallets=new Map(), reservations=new Map();
 let issued=0, removed=0;
 function save_checkpoint(){if(!checkpoint)throw Error('checkpoint required');if([...wallets.values()].some(w=>w.active!==null)||audit().wallets!==issued-removed)throw Error('economy not quiescent');checkpoint.save({wallets:[...wallets],reservations:[...reservations],issued,removed});}
 function restore_checkpoint(){if(!checkpoint||wallets.size||reservations.size||issued||removed)throw Error('restore requires empty ledger');const s=checkpoint.load();if(!Number.isSafeInteger(s.issued)||!Number.isSafeInteger(s.removed)||s.issued<0||s.removed<0||!Array.isArray(s.wallets)||!Array.isArray(s.reservations))throw Error('invalid state');const ws=new Map(s.wallets),rs=new Map(s.reservations);if(ws.size!==s.wallets.length||rs.size!==s.reservations.length||[...ws].some(([k,w])=>typeof k!=='string'||!k||k.length>128||!w||!Number.isSafeInteger(w.balance)||w.balance<0||w.active!==null||!(w.last===null||Number.isSafeInteger(w.last)&&w.last>=0))||[...rs].some(([k,r])=>typeof k!=='string'||!r||r.closed!==true||!ws.has(r.id)||!Number.isSafeInteger(r.amount)||r.amount<=0)||[...ws.values()].reduce((a,w)=>a+w.balance,0)!==s.issued-s.removed)throw Error('invalid state');for(const [k,v] of ws)wallets.set(k,v);for(const [k,v] of rs)reservations.set(k,v);issued=s.issued;removed=s.removed;}

 function transaction(fn){
  const ws=new Map([...wallets].map(([k,v])=>[k,{...v}])), rs=new Map([...reservations].map(([k,v])=>[k,{...v}])), i=issued, r=removed;
  try{return fn();}catch(err){wallets.clear();reservations.clear();for(const [k,v] of ws)wallets.set(k,v);for(const [k,v] of rs)reservations.set(k,v);issued=i;removed=r;throw err;}
 }
 function record(delta){if(!Number.isSafeInteger(delta)||!Number.isSafeInteger(issued+Math.max(0,delta))||!Number.isSafeInteger(removed+Math.max(0,-delta)))throw Error("invalid issuance");issued+=Math.max(0,delta);removed+=Math.max(0,-delta);}
 function audit(){return {issued,removed,wallets:[...wallets.values()].reduce((a,w)=>a+w.balance,0)};}
 function get(id){if(typeof id!=='string'||!id||id.length>128)throw Error('invalid identity');if(!wallets.has(id)){record(cap);wallets.set(id,{balance:cap,last:null,active:null});}return wallets.get(id);}
 function view(id){return {...get(id)};}
 function replenish(id){const w=get(id),now=clock();if(!Number.isSafeInteger(now)||now<0)throw Error('invalid clock');if(w.active===null&&w.balance<cap&&(w.last===null||now-w.last>=wait)){record(cap-w.balance);w.balance=cap;w.last=now;}return view(id);}
 function reserve(id,ref,amount=cap){const w=get(id);if(typeof ref!=='string'||!ref||ref.length>128||reservations.has(ref)||w.active!==null||!Number.isSafeInteger(amount)||amount<=0||amount>w.balance)throw Error('invalid reservation');w.balance-=amount;w.active=ref;reservations.set(ref,{id,amount,closed:false});return view(id);}
 // settlement is trusted server-only; caller must validate table-wide conservation.
 function settle(ref,amount){const r=reservations.get(ref);if(!r||r.closed||!Number.isSafeInteger(amount)||amount<0)throw Error('invalid settlement');const w=get(r.id);if(w.active!==ref||!Number.isSafeInteger(w.balance+amount))throw Error('invalid settlement');w.balance+=amount;w.active=null;r.closed=true;return view(r.id);}
 return {view,replenish,reserve,settle,record,audit,transaction,save_checkpoint,restore_checkpoint};
}
module.exports={create_wallet_ledger};
