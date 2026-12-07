'use strict';
const {game}=require('../engine.js');
const {randomBytes}=require('node:crypto');
function create_table(){
 const match=new game(); const tokens=Array.from({length:6},()=>randomBytes(32).toString('hex')); let revision=0;
 function seat_for(token){const seat=tokens.indexOf(token);if(seat<0)throw Error('unauthorized');return seat;}
 function view(token){const seat=seat_for(token);return {revision,seat,...match.view(seat)};}
 function start(token,expected){if(seat_for(token)!==0||expected!==revision||!match.done)throw Error('invalid start');if(!match.start())throw Error('insufficient stacks');revision++;return view(token);}
 function action(token,request){const seat=seat_for(token);if(!request||request.revision!==revision||match.done||match.actor!==seat)throw Error('invalid action');const {type,target}=request;if(!['call','fold','raise'].includes(type))throw Error('invalid type');if(type==='raise'){const legal=match.legal();if(!legal.raise||!Number.isSafeInteger(target)||target<legal.min||target>legal.max)throw Error('invalid target');}else if(target!==undefined)throw Error('unexpected target');match.act(type,target);revision++;return view(token);}
 function replace_stack(seat,amount){if(!match.done||!Number.isInteger(seat)||seat<0||seat>5||!Number.isSafeInteger(amount)||amount<0)throw Error("invalid replacement");const old=match.stacks[seat];match.stacks[seat]=amount;match.table_total=match.stacks.reduce((a,b)=>a+b,0);return old;}
 return {total_chips:()=>match.table_total,tokens:[...tokens],view,start,action,replace_stack};
}
module.exports={create_table};
