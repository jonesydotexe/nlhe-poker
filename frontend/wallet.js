'use strict';
let wallet=fresh();try{let w=JSON.parse(localStorage.getItem('pbsWallet025'));if(valid(w))wallet=w}catch(e){}
function wallet_render(){let saved=true;try{localStorage.setItem('pbsWallet025',JSON.stringify(wallet))}catch(e){saved=false}$('wallet_status').textContent=fmt(wallet.balance)+' BB · '+(wallet.last===null||Date.now()-wallet.last>=wait?'Replenishment available':'20-minute cooldown active')+(saved?'':' · Session only');}
$('faucet').onclick=()=>{wallet=replenish(wallet,Date.now());wallet_render()};$('wallet_demo').onclick=()=>{wallet=debit(wallet,Math.min(2500,wallet.balance));wallet_render()};let launched=false;wallet_render();start();
