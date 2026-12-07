'use strict';
const {randomUUID:random_uuid,randomBytes:random_bytes}=require('node:crypto');
const {create_table}=require('./table.js');
function create_table_manager({max_tables=32, clock=Date.now, disconnect_timeout=30000, ledger=null}={}){
 if(!Number.isSafeInteger(max_tables)||max_tables<1)throw Error('invalid capacity');
 const tables=new Map();
 function create(){if(tables.size>=max_tables)throw Error('capacity');const id=random_uuid();const entry={table:create_table(),seats:Array(6).fill(null),active:false,revision:0};if(ledger)ledger.record(60000);tables.set(id,entry);return id;}
 function get(id){const entry=tables.get(id);if(!entry)throw Error('unknown table');return entry;}
 function join(id,identity){const e=get(id);if(e.active)throw Error('hand active');const seat=e.seats.indexOf(null);if(seat<0)throw Error('table full');const token=random_bytes(32).toString('hex');let reservation=null;if(ledger){if(typeof identity!=="string"||!identity)throw Error("trusted identity required");reservation=random_uuid();ledger.transaction(()=>{ledger.reserve(identity,reservation);const old=e.table.replace_stack(seat,10000);try{ledger.record(-old);}catch(err){e.table.replace_stack(seat,old);throw err;}});}e.seats[seat]={token,connected:true,last_seen:clock(),reservation};return {seat,token};}
 function authorize(e,token){const seat=e.seats.findIndex(s=>s&&s.token===token);if(seat<0)throw Error('unauthorized');return seat;}
 function disconnect(id,token){const e=get(id);e.seats[authorize(e,token)].connected=false;if(e.active)advance(e,e.table.view(e.table.tokens[0]));}
 function reconnect(id,token){const e=get(id),seat=authorize(e,token);const next=random_bytes(32).toString('hex');e.seats[seat]={...e.seats[seat],token:next,connected:true,last_seen:clock()};return {seat,token:next};}
 function leave(id,token){const e=get(id),seat=authorize(e,token);if(e.active)throw Error('hand active');if(ledger){const amount=e.table.replace_stack(seat,10000);try{ledger.transaction(()=>{ledger.settle(e.seats[seat].reservation,amount);ledger.record(10000);});}catch(err){e.table.replace_stack(seat,amount);throw err;}}e.seats[seat]=null;}
 function project(e,seat,v){return {...v,roster:e.seats.map((s,i)=>({seat:i,kind:s?'human':'bot',connected:!!s?.connected}))};}
 function advance(e,v){let steps=0;while(!v.done&&!e.seats[v.actor]?.connected){if(++steps>100)throw Error('bot action limit');const actor=v.actor;const own=e.table.view(e.table.tokens[actor]);v=e.table.action(e.table.tokens[actor],{revision:own.revision,type:own.legal.call?'fold':'call'});}e.active=!v.done;e.revision=v.revision;}
 function view(id,token){const e=get(id),seat=authorize(e,token);if(!e.seats[seat].connected)throw Error('disconnected');if(!e.revision)return {revision:0,done:true,seat,roster:e.seats.map((s,i)=>({seat:i,kind:s?'human':'bot',connected:!!s?.connected}))};return project(e,seat,e.table.view(e.table.tokens[seat]));}
 function audit(){if(!ledger)throw Error("ledger required");const a=ledger.audit();const table_chips=[...tables.values()].reduce((n,e)=>n+e.table.total_chips(),0);return {...a,table_chips,balanced:a.wallets+table_chips===a.issued-a.removed};}
 function start(id,token,revision){const e=get(id),seat=authorize(e,token);if(!e.seats[seat].connected||e.active||revision!==e.revision)throw Error('invalid start');const v=e.table.start(e.table.tokens[0],revision);e.active=true;advance(e,v);return view(id,token);}
 function action(id,token,request){const e=get(id),seat=authorize(e,token);if(!e.seats[seat].connected||!e.active)throw Error('invalid action');const v=e.table.action(e.table.tokens[seat],request);advance(e,v);return view(id,token);}
 function list(){return [...tables].map(([id,e])=>({id,active:e.active,humans:e.seats.filter(Boolean).length}));}
 function touch(id,token){const e=get(id),seat=authorize(e,token);if(!e.seats[seat].connected)throw Error('disconnected');e.seats[seat].last_seen=clock();}
 function sweep(){for(const [id,e] of tables){for(const s of e.seats)if(s?.connected&&clock()-s.last_seen>=disconnect_timeout)s.connected=false;if(e.active)advance(e,e.table.view(e.table.tokens[0]));}}
 return {audit,create,join,leave,disconnect,reconnect,view,start,action,list,touch,sweep};
}
module.exports={create_table_manager};
