'use strict';
const analytics=(()=>{
function summarize(hands){
 const groups={};
 for(const h of hands){if(!Number.isFinite(h.net)||!Array.isArray(h.frames))continue;
 const key=h.mode||'unknown';const s=groups[key]??={hands:0,net:0,vpip:0,pfr:0,eligible:0};s.hands++;s.net+=h.net;
 const frames=h.frames.filter(f=>f.action&&f.street===0&&f.action.seat===0);
 if(!h.frames.some(f=>f.label==='blinds'))continue;
 s.eligible++;if(frames.some(f=>['call','raise'].includes(f.action.type)&&f.action.paid>0))s.vpip++;
 if(frames.some(f=>f.action.type==='raise'))s.pfr++;
 }
 return Object.entries(groups).map(([mode,s])=>({...s,mode,bb100:s.net/s.hands,vpip_pct:s.eligible?100*s.vpip/s.eligible:null,pfr_pct:s.eligible?100*s.pfr/s.eligible:null}));
}
return {summarize};})();
if(typeof module!=='undefined')module.exports=analytics;
