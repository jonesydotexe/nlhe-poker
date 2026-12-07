'use strict';
const examination=(()=>{
 const a=typeof module!=='undefined'&&module.exports?require('./assessment'):assessment;
 const fields={made:['high card','one pair','two pair','three of a kind','straight','flush','full house','four of a kind','straight flush'],straight:['none','backdoor','direct','made'],flush:['none','backdoor','direct','made'],nuts:['nuts','not nuts']};
 function questions(h,b){const x=a.classify(h,b);return Object.keys(fields).map(key=>({key,options:fields[key].slice(),correct:key==='nuts'?(x.nut_rank===1?'nuts':'not nuts'):x[key]}));}
 function grade(q,answers){if(q.some(x=>!x.options.includes(answers[x.key])))throw Error('incomplete answers');return q.map(x=>({key:x.key,answer:answers[x.key],correct:x.correct,passed:answers[x.key]===x.correct}));}
 const intervals=[1,3,7,14,30,60,120],day=86400000;
 function retain(state,results,street,now){const next={...state};for(const r of results){const key=street+':'+r.key;const old=next[key]||{level:0,streak:0,due:0};if(!r.passed){next[key]={level:Math.max(0,old.level-1),streak:0,due:now+day};}else if(old.due<=now){const streak=old.streak+1;next[key]={level:Math.min(5,old.level+1),streak,due:now+day*intervals[Math.min(streak-1,6)]};}}return next;}
 function restore(raw){const out={};for(const [k,v] of Object.entries(raw||{})){if(/^[345]:(made|straight|flush|nuts)$/.test(k)&&v&&Number.isInteger(v.level)&&v.level>=0&&v.level<=5&&Number.isSafeInteger(v.streak)&&v.streak>=0&&Number.isFinite(v.due))out[k]=v;}return out;}
 return {questions,grade,retain,restore};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=examination;
