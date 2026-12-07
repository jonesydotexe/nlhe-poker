'use strict';
const {randomBytes}=require('node:crypto');
function create_sessions(table,{ttl=3600000,clock=Date.now}={}){
 if(!Number.isSafeInteger(ttl)||ttl<=0)throw Error('invalid ttl');
 const records=new Map(),issued=new Set();
 function mint(seat){const token=randomBytes(32).toString('hex');records.set(token,{seat,expires:clock()+ttl});return token;}
 function issue(seat){if(!Number.isInteger(seat)||seat<0||seat>=table.tokens.length||issued.has(seat))throw Error('invalid seat');issued.add(seat);return mint(seat);}
 function lookup(token){const record=records.get(token);if(!record)return null;if(clock()>=record.expires){records.delete(token);return null;}return record;}
 function resolve(token){const record=lookup(token);return record?table.tokens[record.seat]:null;}
 function rotate(token){const record=lookup(token);if(!record)throw Error('invalid session');records.delete(token);return mint(record.seat);}
 function revoke(token){return records.delete(token);}
 return {issue,resolve,rotate,revoke};
}
module.exports={create_sessions};
