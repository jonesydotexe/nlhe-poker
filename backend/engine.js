'use strict';
const engine = (() => {


const assert=Object.assign((v)=>{if(!v)throw Error("Invariant failed")},{equal:(a,b)=>{if(a!==b)throw Error("Invariant failed: "+a+" != "+b)}});

class round {
 constructor(stacks,bets=stacks.map(()=>0),current=0,increment=100){this.s=[...stacks];this.b=[...bets];this.current=current;this.inc=increment;this.minimum_bet=increment;this.full_bet_established=current>=increment;this.acted=new Map();this.fold=new Set();this.pending=new Set(stacks.map((_,i)=>i).filter(i=>stacks[i]>0));this.total=this.sum();}
 min_target(){return !this.full_bet_established?this.minimum_bet:this.current+this.inc}
 sum(){return [...this.s,...this.b].reduce((a,b)=>a+b,0)}
 live(){return this.s.map((_,i)=>i).filter(i=>!this.fold.has(i))}
 can_raise(i){return this.pending.has(i)&&this.s[i]+this.b[i]>this.current&&this.live().some(j=>j!==i&&this.s[j]>0)&&(!this.acted.has(i)||this.current-this.acted.get(i)>=this.inc)}
 pay(i,n){assert(Number.isSafeInteger(n)&&n>=0&&n<=this.s[i]);this.s[i]-=n;this.b[i]+=n}
 act(i,type,target){assert(this.pending.has(i)&&!this.fold.has(i)&&this.s[i]>0);let need=Math.max(0,this.current-this.b[i]);if(type==='raise'){let cap=this.s[i]+this.b[i];assert(this.can_raise(i)&&Number.isSafeInteger(target)&&target>this.current&&target<=cap);let delta=target-this.current;assert(target>=this.min_target()||target===cap);this.pay(i,target-this.b[i]);this.current=target;if(!this.full_bet_established&&target>=this.minimum_bet){this.full_bet_established=true;this.inc=Math.max(this.minimum_bet,target);}else if(delta>=this.inc)this.inc=delta;for(const j of this.live())if(j!==i&&this.s[j]>0&&this.b[j]<target)this.pending.add(j)}else if(type==='call'){this.pay(i,Math.min(need,this.s[i]))}else if(type==='fold'){this.fold.add(i)}else throw Error('unknown action');this.acted.set(i,this.current);this.pending.delete(i);if(this.live().length===1)this.pending.clear();assert.equal(this.sum(),this.total)}
 refund(){assert.equal(this.pending.size,0);let ids=this.b.map((_,i)=>i).sort((i,j)=>this.b[j]-this.b[i]);let [i,j]=ids,n=this.b[i]-this.b[j];this.b[i]-=n;this.s[i]+=n;assert.equal(this.sum(),this.total);return n}
}

function five(cs){assert(Array.isArray(cs)&&cs.length===5&&new Set(cs).size===5&&cs.every(c=>Number.isInteger(c)&&c>=0&&c<52));const v=cs.map(c=>c%13+2).sort((a,b)=>b-a),u=[...new Set(v)],f=cs.every(c=>Math.floor(c/13)===Math.floor(cs[0]/13)),s=u.length===5?(u[0]-u[4]===4?u[0]:u.join(',')==='14,5,4,3,2'?5:0):0,g=u.map(x=>[v.filter(y=>x===y).length,x]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);let a=f&&s?[8,s]:g[0][0]===4?[7,...g.map(x=>x[1])]:g[0][0]===3&&g[1][0]===2?[6,...g.map(x=>x[1])]:f?[5,...v]:s?[4,s]:g[0][0]===3?[3,...g.map(x=>x[1])]:g[0][0]===2&&g[1][0]===2?[2,...g.map(x=>x[1])]:g[0][0]===2?[1,...g.map(x=>x[1])]:[0,...v];return Array.from({length:6},(_,i)=>a[i]||0).reduce((n,x)=>n*15+x,0)}
function seven(cs){assert(cs.length===7&&new Set(cs).size===7&&cs.every(c=>Number.isInteger(c)&&c>=0&&c<52));let m=0;for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)m=Math.max(m,five(cs.filter((_,k)=>k!==i&&k!==j)));return m}
function secure_random(n){
 assert(Number.isSafeInteger(n)&&n>0&&n<=0x100000000);
 if(typeof module!=='undefined'&&module.exports)return require('node:crypto').randomInt(n);
 const limit=0x100000000-(0x100000000%n), value=new Uint32Array(1);
 do{globalThis.crypto.getRandomValues(value)}while(value[0]>=limit);
 return value[0]%n;
}
function deal(rand=secure_random){let d=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){let j=rand(i+1);assert(Number.isInteger(j)&&j>=0&&j<=i);[d[i],d[j]]=[d[j],d[i]]}let holes=Array.from({length:6},()=>[]);for(let k=0;k<2;k++)for(let h of holes)h.push(d.pop());let board=[];d.pop();board.push(d.pop(),d.pop(),d.pop());d.pop();board.push(d.pop());d.pop();board.push(d.pop());assert.equal(new Set([...holes.flat(),...board]).size,17);return {holes,board}}
function deal_training(texture,rand=secure_random,holding=null){
 const flops={rainbow:[36,21,5], 'two-tone':[36,34,5],monotone:[36,34,31]};
 assert(Object.prototype.hasOwnProperty.call(flops,texture));
 const flop=flops[texture], deck=Array.from({length:52},(_,i)=>i).filter(c=>!flop.includes(c));
 for(let i=deck.length-1;i>0;i--){let j=rand(i+1);assert(Number.isInteger(j)&&j>=0&&j<=i);[deck[i],deck[j]]=[deck[j],deck[i]];}
 const holes=Array.from({length:6},()=>[]); if(holding){assert(/^(QT|AQ|KJ|J9|98|77|AK|AA)$/.test(holding));for(const rank of holding){const index=deck.findIndex(c=>c%13==='23456789TJQKA'.indexOf(rank));assert(index>=0);holes[0].push(deck.splice(index,1)[0]);}} for(let k=0;k<2;k++)for(let h of holes)if(h.length<=k)h.push(deck.pop());
 deck.pop();deck.pop();const turn=deck.pop();deck.pop();const river=deck.pop();
 return {holes,board:[...flop,turn,river]};
}
// RDI academy: uniform rank family and suit assignment within selected texture.
function deal_rdi(texture,rand=secure_random){
 assert(['rainbow','two-tone'].includes(texture));
 const x=5+rand(8), ranks=[x,x-2,x-5], suits=[];
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)if(new Set([a,b,c]).size===(texture==='rainbow'?3:2))suits.push([a,b,c]);
 const assignment=suits[rand(suits.length)], flop=ranks.map((r,i)=>r+13*assignment[i]);
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);assert(Number.isInteger(j)&&j>=0&&j<=i);[a[i],a[j]]=[a[j],a[i]]}return a};
 shuffle(flop);const deck=shuffle(Array.from({length:52},(_,i)=>i).filter(c=>!flop.includes(c)));
 const holes=Array.from({length:6},()=>[]);for(let k=0;k<2;k++)for(const h of holes)h.push(deck.pop());
 deck.pop();deck.pop();const turn=deck.pop();deck.pop();const river=deck.pop();
 return {holes,board:[...flop,turn,river]};
}
// Repeat a training runout without changing any dealt hole cards or flop order.
function repeat_runout(previous,rand=secure_random){
 const holes=previous.holes.map(h=>h.slice()),flop=previous.board.slice(0,3),used=[...holes.flat(),...flop];
 assert(holes.length===6&&holes.every(h=>h.length===2)&&flop.length===3&&new Set(used).size===15&&used.every(c=>Number.isInteger(c)&&c>=0&&c<52));
 const deck=Array.from({length:52},(_,i)=>i).filter(c=>!used.includes(c));
 for(let i=deck.length-1;i>0;i--){const j=rand(i+1);assert(Number.isInteger(j)&&j>=0&&j<=i);[deck[i],deck[j]]=[deck[j],deck[i]];}
 deck.pop();deck.pop();const turn=deck.pop();deck.pop();const river=deck.pop();
 return {holes,board:[...flop,turn,river]};
}
function settle(stacks, contributions, folded, scores, dealer){
 let prev=0;const awards=Array(6).fill(0);
 for(const level of [...new Set(contributions)].filter(x=>x>0).sort((a,b)=>a-b)){
 const ids=contributions.map((_,i)=>i).filter(i=>contributions[i]>=level), pool=(level-prev)*ids.length;prev=level;
 if(ids.length===1){awards[ids[0]]+=pool;continue;}
 const eligible=ids.filter(i=>!folded.has(i));assert(eligible.length);
 const max=Math.max(...eligible.map(i=>scores[i]));const w=eligible.filter(i=>scores[i]===max).sort((a,b)=>(a-dealer+5)%6-(b-dealer+5)%6);
 w.forEach((i,j)=>awards[i]+=Math.floor(pool/w.length)+(j<pool%w.length?1:0));
 }
 return stacks.map((s,i)=>s+awards[i]);
}

const sum=a=>a.reduce((a,b)=>a+b,0), pos=['BTN','SB','BB','UTG','HJ','CO'];
class game {
 constructor(rand=secure_random,training_flop=null,options={}){this.rand=rand;this.training_flop=training_flop;this.training_options={...options}; const stack=options.stack??10000; assert([2000,5000,10000,20000].includes(stack)); assert(options.position==null||pos.includes(options.position)); this.table_total=6*stack;this.stacks=Array(6).fill(stack);this.dealer=options.position?((5-pos.indexOf(options.position)+6)%6):-1;this.hand=0;this.done=true;}
 start(){assert(this.done);if(this.stacks.some(s=>s<100))return false;this.hand++;this.dealer=this.training_options.position?(6-pos.indexOf(this.training_options.position))%6:(this.dealer+1)%6;this.cards=this.training_options.rdi?deal_rdi(this.training_flop,this.rand):this.training_flop?deal_training(this.training_flop,this.rand,this.training_options.holding):deal(this.rand);this.street=0;this.total=Array(6).fill(0);this.fold=new Set();this.done=false;this.show=false;this.history=[];this.replay=[];this.initial_stacks=[...this.stacks];this.awards=Array(6).fill(0);let b=Array(6).fill(0);b[(this.dealer+1)%6]=50;b[(this.dealer+2)%6]=100;this.stacks=this.stacks.map((s,i)=>s-b[i]);this.open(b);this.run();this.replay.push(this.replay_frame("blinds"));return true;}
 position(i){return pos[(i-this.dealer+6)%6]}
 open(b){this.r=new round(this.stacks,b,this.street===0?100:0);this.r.fold=new Set(this.fold);this.r.pending=new Set(this.r.live().filter(i=>this.r.s[i]>0));this.actor=(this.dealer+(this.street===0?3:1))%6;this.spr=this.r.s.map(s=>Math.min(s,this.r.s[0])/Math.max(1,this.pot()));this.history.push(['Preflop','Flop','Turn','River'][this.street]);}
 pot(){return sum(this.total)+sum(this.r.b)}
 legal(){let r=this.r,i=this.actor,cap=r.s[i]+r.b[i];return {call:Math.min(r.s[i],Math.max(0,r.current-r.b[i])),raise:r.can_raise(i),min:Math.min(cap,r.min_target()),max:cap};}
 act(type,target){assert(!this.done);let i=this.actor, before=this.replay_frame("before action"), paid=this.r.s[i];this.r.act(i,type,target);before.action={seat:i,type,target:type==='raise'?target:null,paid:paid-this.r.s[i]};this.replay.push(before);this.history.push(this.position(i)+' '+type+(type==='raise'?' '+target/100+' BB':''));this.actor=(i+1)%6;this.run();this.replay.push(this.replay_frame("after action"));}
 replay_frame(label){return {label, ...this.view(0), positions:Array.from({length:6},(_,i)=>this.position(i))};}
 run(){for(let guard=0;guard<100;guard++){let r=this.r;let live=r.live().filter(i=>r.s[i]>0);if(live.length===1&&r.b[live[0]]>=r.current)r.pending.clear();if(r.pending.size){while(!r.pending.has(this.actor))this.actor=(this.actor+1)%6;assert.equal(sum(r.s)+this.pot(),this.table_total);return;}r.refund();this.stacks=r.s;this.fold=r.fold;this.total=this.total.map((v,i)=>v+r.b[i]);if(r.live().length===1||this.street===3||live.length<2){this.show=r.live().length>1;let scores=this.cards.holes.map(h=>seven([...h,...this.cards.board]));let before=this.stacks;this.stacks=settle(before,this.total,this.fold,scores,this.dealer);this.awards=this.stacks.map((s,i)=>s-before[i]);this.history.push('awards: '+this.awards.map((a,i)=>a>0?(i===0?'HERO':'VILLAIN '+i)+' '+a/100+' BB':'').filter(Boolean).join(', '));this.done=true;assert.equal(sum(this.stacks),this.table_total);return;}this.street++;this.open(Array(6).fill(0));}throw Error('transition guard');}
 view(seat){
 assert(Number.isInteger(seat)&&seat>=0&&seat<6&&this.cards);
 return {hand:this.hand,dealer:this.dealer,street:this.street,done:this.done,actor:this.done?null:this.actor,board:this.board(),hole:[...this.cards.holes[seat]],stacks:[...(this.done?this.stacks:this.r.s)],bets:this.done?Array(6).fill(0):[...this.r.b],folded:[...this.fold,...this.r.fold].filter((v,i,a)=>a.indexOf(v)===i),pot:this.done?0:this.pot(),legal:!this.done&&this.actor===seat?this.legal():null};
 }
 board(){return this.cards.board.slice(0,this.show&&this.done?5:[0,3,4,5][this.street]);}
}

return Object.freeze({round, five, seven, deal, deal_training, deal_rdi, repeat_runout, settle, game, secure_random});
})();
if (typeof module !== 'undefined' && module.exports) module.exports = engine;
