'use strict';
const learning=(()=>{
const questions=[['pairs','Minimum UTG pair?',['77','44','33'],0],['aces','UTG offsuit ace sum threshold?',['12','14','8'],1],['neighbours','Minimum suited number-neighbour sum?',['11','12','13'],2],['odds','Facing a half-pot bet, required equity?',['25%','33%','50%'],0],['draws','Approximate turn-to-river flush completion?',['1/3','1/5','1/10'],1],['spr','Effective stack 30 BB, pot 10 BB: spr?',['2','3','6'],1],['bends','What does N in bends represent?',['Next card','Nuts and range','Number of players'],1]];
questions.push(['pairs','Minimum CO pair?',['33','44','66'],1],['aces','BTN offsuit ace sum threshold?',['8','10','14'],0],['neighbours','Does 76 suited qualify under pbs?',['Yes','No'],0],['suited-face','UTG suited king sum threshold?',['15','18','20'],1],['offsuit-face','CO offsuit non-ace face sum threshold?',['21','22','24'],1],['other','Does 75 suited qualify as a pbs neighbour?',['Yes','No'],1],['odds','Facing a full-pot bet, required equity?',['25%','33⅓%','50%'],1],['draws','Approximate turn-to-river gutshot completion?',['1/10','1/5','1/3'],0],['spr','Effective stack 60 BB, pot 10 BB: spr?',['3','6','10'],1],['bends','What does D in bends represent?',['Dynamics','Draws','Dealer'],0]);
questions.push(["math-fractions","What is one quarter as a percentage?",["20%","25%","40%"],1],["math-price","Pot 10 BB, bet 5 BB: final pot after calling?",["15 BB","20 BB","25 BB"],1],["math-bluff","Pure bluff 5 BB into 10 BB: break-even folds?",["25%","33⅓%","50%"],1],["math-outs","Nine outs, one card to come: rule of two estimate?",["9%","18%","36%"],1]);
function opening_skill(h){let [a,b]=h.map(c=>c%13+2).sort((a,b)=>b-a), suited=Math.floor(h[0]/13)===Math.floor(h[1]/13);return a===b?'pairs':a===14?'aces':a>=11?(suited?'suited-face':'offsuit-face'):suited&&a-b===1?'neighbours':'other'}
function flag_deviation(state,skill,now){let s=state[skill]||{level:0,streak:0,due:0};return {...state,[skill]:{...s,due:Math.min(s.due,now),priority:true}};}
const intervals=[1,3,7,14,30,60,120], day=86400000;
function update_skill(old,correct,now){let s=old||{level:0,streak:0,due:0};if(!correct)return {level:Math.max(0,s.level-1),streak:0,due:now+day};if(s.due>now)return s;let streak=s.streak+1;return {level:Math.min(5,s.level+1),streak,due:now+day*intervals[Math.min(streak-1,6)]}}
function choose_skill(state,now,rng=Math.random){let due=[...new Set(questions.map(q=>q[0]))].filter(k=>!state[k]||state[k].due<=now).sort((a,b)=>Number(!!state[b]?.priority)-Number(!!state[a]?.priority)||(state[a]?.due||0)-(state[b]?.due||0));let pool=questions.filter(q=>q[0]===due[0]);return pool[Math.floor(rng()*pool.length)]||null}


function answer_skill(old,correct,now){return old?.priority&&correct?{level:old.level,streak:old.streak,due:now+day}:update_skill(old,correct,now)}

return {questions,opening_skill,flag_deviation,update_skill,choose_skill,answer_skill,day};})();
if(typeof module!=="undefined")module.exports=learning;

