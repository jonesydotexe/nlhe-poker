const assert=require('node:assert/strict');const a=require('../backend/analytics');
const hand=(mode,net,actions)=>({mode,net,frames:[{label:'blinds'},...actions.map(([type,paid,street=0,seat=0])=>({street,action:{type,paid,seat}}))]});
assert.deepEqual(a.summarize([]),[]);
const [r,d]=a.summarize([hand('RDI',100,[['call',50],['raise',200]]),hand('RDI',-50,[['check',0],['raise',100,1]]),hand('RDI',0,[['raise',100,0,1]]),hand('random deck',-100,[['fold',0]])]);
assert.equal(r.hands,3);assert.equal(r.net,50);assert.equal(r.bb100,50/3);assert.equal(r.vpip_pct,100/3);assert.equal(r.pfr_pct,100/3);assert.equal(d.bb100,-100);assert.equal(d.vpip_pct,0);assert.equal(a.summarize([{mode:'RDI',net:0,frames:[]}])[0].vpip_pct,null);console.log('analytics assertions passed');
