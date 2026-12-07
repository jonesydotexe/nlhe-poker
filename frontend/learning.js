'use strict';
const {questions,opening_skill,update_skill,choose_skill,answer_skill,day}=learning;
let mastery={},active=null,answered=false;const mastery_key='pbs-mastery-v020';
try{let saved=JSON.parse(localStorage.getItem(mastery_key)||'{}');for(let q of questions){let x=saved[q[0]];if(x&&Number.isInteger(x.level)&&x.level>=0&&x.level<=5&&Number.isInteger(x.streak)&&x.streak>=0&&Number.isFinite(x.due))mastery[q[0]]=x}}catch(e){storage_ok=false;render_review()}
function save_mastery(){try{localStorage.setItem(mastery_key,JSON.stringify(mastery))}catch(e){storage_ok=false;render_review();$('drill_feedback').textContent+=' Storage unavailable; session only.'}}
function show_mastery(){ $('mastery').textContent=[...new Set(questions.map(q=>q[0]))].map(k=>k+': '+(mastery[k]?.level||0)+'/5'+(mastery[k]?.priority?' (review priority)':'')).join(' · '); }
function next_drill(){active=choose_skill(mastery,Date.now());answered=false;show_mastery();$('drill_options').replaceChildren();$('drill_feedback').textContent='';$('drill_question').textContent=active?active[1]:'No reviews due. Return when the next review is due.';if(!active)return;active[2].forEach((label,i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(answered)return;answered=true;let correct=i===active[3];let old=mastery[active[0]];mastery[active[0]]=answer_skill(old,correct,Date.now());$('drill_feedback').textContent=(correct?'Correct. ':'Incorrect. ' )+'Reference: '+active[2][active[3]];save_mastery();show_mastery();for(let el of $('drill_options').children)el.disabled=true};$('drill_options').append(b)})}
$('drill_next').onclick=next_drill;$('drill_reset').onclick=()=>{if(confirm('Reset all recall mastery?')){mastery={};save_mastery();next_drill()}};next_drill();

