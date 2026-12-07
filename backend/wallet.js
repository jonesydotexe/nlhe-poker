'use strict';
'use strict';
const cap=10000, wait=1200000;
function fresh(){return {balance:cap,last:null};}
function valid(w){return w&&Number.isSafeInteger(w.balance)&&w.balance>=0&&w.balance<=cap&&(w.last===null||Number.isSafeInteger(w.last)&&w.last>=0);}
function replenish(w,now){if(!valid(w)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid wallet');if(w.balance===cap||w.last!==null&&now-w.last<wait)return w;return {balance:cap,last:now};}
function debit(w,n){if(!valid(w)||!Number.isSafeInteger(n)||n<0||n>w.balance)throw Error('Invalid debit');return {...w,balance:w.balance-n};}
function rebalance(stacks){if(stacks.length!==6||stacks.some(n=>!Number.isSafeInteger(n)||n<0)||stacks.reduce((a,b)=>a+b,0)!==60000)throw Error('Invalid solo stacks');return stacks.some(n=>n<100)?Array(6).fill(cap):stacks.slice();}
if(typeof module!=='undefined')module.exports={fresh,valid,replenish,debit,rebalance,cap,wait};
