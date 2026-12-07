'use strict';
const position_colour=p=>({UTG:'#ff7885',HJ:'#d9b875',CO:'#72d8a0',BTN:'#72d8c5',SB:'#82b7ff',BB:'#b8a2e8'})[p];
const action_delays={instant:0,fast:350,slow:1200};
let bot_timer=null, bot_generation=0;
function bots(){
  clearTimeout(bot_timer);bot_timer=null;
  const generation=++bot_generation, hand=g;
  function tick(){
    if(g!==hand||generation!==bot_generation)return;
    bot_timer=null;
    if(!g.done&&g.actor!==0){let l=g.legal(),i=g.actor;let profile=active_profile(i,g.hand), random=engine.secure_random(1000000)/1000000; let view=g.view(i); let action=profile===6?pbs_bends_action(l,view.hole,view.board,view.pot,g.position(i),g.street===0&&g.history.slice(1).every(x=>x.endsWith(" fold")),random):opponent_action(profile,l,random,view.hole,view.board,view.pot,g.position(i));g.act(action,opponent_size(profile===6?3:profile,l,g.pot(),g.r.current,g.street));}
    advance();
  }
  function advance(){
    render();
    if(g.done||g.actor===0){if(g.done)archive_hand();flush_feedback();sync_exam();return;}
    bot_timer=setTimeout(tick,action_delays[$('action_speed').value]??350);
  }
  advance();
}
$('action_speed').onchange=()=>{if(bot_timer!==null)bots();};
const street_label=(street,board_count)=>board_count===5?'river':['preflop','flop','turn','river'][street];
function update_street_progress(el,street){for(const node of el.children){if(node.textContent===street)node.setAttribute('aria-current','step');else node.removeAttribute('aria-current');}}
function render(){let r=g.r,l=g.done?null:g.legal(), awards=g.done?(g.awards||[]):[], won=i=>awards[i]>0, result=i=>won(i)?'<br><span class="winner-label">winner · '+fmt(awards[i])+' BB</span>':'';$('seats').innerHTML=Array.from({length:5},(_,j)=>{let i=j+1;return `<div class="seat ${!g.done&&g.actor===i?'acting':''} ${won(i)?'winner':''}" style="opacity:${r.fold.has(i)?.45:1}">VILLAIN ${i}<br><span style="color:${position_colour(g.position(i))}">${g.position(i)}</span> ${i===g.dealer?'<span class="d">D</span>':''}<br>${fmt(g.done?g.stacks[i]:r.s[i])} BB<br><span class="spr">${!g.done&&g.street&&!r.fold.has(i)?'spr '+g.spr[i].toFixed(1):''}</span><br>${r.fold.has(i)?'Folded':g.done&&g.show?g.cards.holes[i].map(c=>'23456789TJQKA'[c%13]+'♠♥♦♣'[Math.floor(c/13)]).join(' '):'Active'}${result(i)}</div>`}).join('');$('street').textContent=street_label(g.street,g.board().length);update_street_progress($('live_streets'),$('street').textContent);$('pot').textContent='Pot '+fmt(g.done?0:g.pot())+' BB';$('board').innerHTML=g.board().map(card).join('');$('hole').innerHTML=g.cards.holes[0].map(card).join('');$('hero').innerHTML='HERO · <span style="color:'+position_colour(g.position(0))+'">'+g.position(0)+'</span>'+(g.dealer===0?' <span class="d">D</span>':'')+'<br>'+fmt(g.done?g.stacks[0]:r.s[0])+' BB';$('hero').innerHTML+=result(0);$('hero').classList.toggle('winner',won(0));$('result').textContent=awards.map((a,i)=>a>0?(i===0?'HERO':'VILLAIN '+i)+' wins · '+fmt(a)+' BB':'').filter(Boolean).join(' · ');$('result').hidden=!g.done;$('hero').classList.toggle('acting',!g.done&&g.actor===0);$('history').replaceChildren(...g.history.flatMap((line,i)=>{const node=document.createElement('span');node.textContent=line;if(/^(preflop|flop|turn|river)$/i.test(line)){node.className='history-street';node.textContent=line.toLowerCase();}return i===0?[node]:[document.createTextNode('\n'),node];}));$('controls').hidden=g.done;$('next').hidden=!g.done;if(l){amount=Math.max(l.min,Math.min(l.max,amount));$('slider').min=l.min;$('slider').max=l.max;$('slider').value=amount;$('amount').value=amount/100;$('slider').disabled=$('amount').disabled=$('raise').disabled=!l.raise;$('fold').disabled=!l.call;$('call').textContent=l.call?'call '+fmt(l.call)+' BB':'check';$('raise').textContent=(r.current?'raise to ':'bet ')+fmt(amount)+' BB';$('call').disabled=g.actor!==0; if(g.actor!==0){for(const id of ['fold','raise','slider','amount'])$(id).disabled=true;} for(const button of $('presets').children)button.disabled=g.actor!==0||!l.raise;$('price').textContent=g.actor!==0?'VILLAIN '+g.actor+' acting…':l.call?'Call equity threshold: '+(100*l.call/(g.pot()+l.call)).toFixed(1)+'%':'No call required';}}

