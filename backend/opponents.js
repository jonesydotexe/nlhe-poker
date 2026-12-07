'use strict';
const opponent_engine = typeof module !== 'undefined' && module.exports ? require('./engine.js') : engine;
const profiles=[null,{name:'Nit',fold:.70,raise:.05},{name:'Calling station',fold:.15,raise:.03},{name:'TAG',fold:.48,raise:.16},{name:'LAG',fold:.30,raise:.25},{name:'Maniac',fold:.15,raise:.42},{name:'pbs & bends',fold:.48,raise:.16}];
function board_features(h,b){
 const ranks=b.map(c=>c%13+2), suits=b.map(c=>Math.floor(c/13));
 const all=[...h,...b], counts=Array.from({length:4},(_,i)=>all.filter(c=>Math.floor(c/13)===i).length);
 const unique=new Set(ranks);if(unique.has(14))unique.add(1);
 const connected=b.length>=3&&Array.from({length:10},(_,i)=>i+1).some(n=>[0,1,2,3,4].filter(k=>unique.has(n+k)).length>=3);
 let category=null, outs=[];
 function best(cs){let m=0;for(let a=0;a<cs.length-4;a++)for(let d=a+1;d<cs.length-3;d++)for(let e=d+1;e<cs.length-2;e++)for(let f=e+1;f<cs.length-1;f++)for(let j=f+1;j<cs.length;j++)m=Math.max(m,opponent_engine.five([cs[a],cs[d],cs[e],cs[f],cs[j]]));return Math.floor(m/15**5)}
 if(b.length>=3)category=best(all);
 const straight=cs=>{let r=new Set(cs.map(c=>c%13+2));if(r.has(14))r.add(1);return Array.from({length:10},(_,i)=>i+1).some(n=>[0,1,2,3,4].every(k=>r.has(n+k)))};
 if(b.length===3||b.length===4){if(!straight(all))outs=Array.from({length:52},(_,i)=>i).filter(c=>!all.includes(c)&&straight([...all,c]));}
 return {paired:new Set(ranks).size<ranks.length,monotone:b.length>=3&&new Set(suits).size===1,two_tone:b.length>=3&&new Set(suits).size===2,connected,category,flush_draw:b.length>=3&&b.length<5&&Math.max(...counts)===4,straight_outs:outs.length};
}
function board_feedback(h,b){if(b.length<3)return 'Preflop: use pbs for unopened pots; ppr for blind defence.';let f=board_features(h,b), names=['high card','one pair','two pair','three of a kind','straight','flush','full house','four of a kind','straight flush'];return 'Board: '+[f.paired?'paired':'unpaired',f.monotone?'monotone':f.two_tone?'two-tone':'three or more suits',f.connected?'three ranks within a five-rank window':'less connected'].join(', ')+'. Equity: current best hand is '+names[f.category]+'. '+(f.flush_draw?'Four cards of one suit; nominal nine flush-completion cards. ':'')+(f.straight_outs?f.straight_outs+' next-card straight completions. ':'')+'Completion cards may overlap or lose; they are not winning equity. Nuts/range: not estimated. Dynamics: consider position and prior actions. Sizing: compare price and street-start spr.';}
function position_adjustment(position){return ({UTG:-.08,HJ:-.04,CO:.04,BTN:.08,SB:-.04,BB:0})[position]||0;}
function best_score(cs){let m=0;for(let a=0;a<cs.length-4;a++)for(let d=a+1;d<cs.length-3;d++)for(let e=d+1;e<cs.length-2;e++)for(let f=e+1;f<cs.length-1;f++)for(let j=f+1;j<cs.length;j++)m=Math.max(m,opponent_engine.five([cs[a],cs[d],cs[e],cs[f],cs[j]]));return m;}
function opponent_weights(i,h,b,call,pot,position){
 const p=profiles[i], adj=position_adjustment(position); if(b.length<3){
 const [a,z]=h.map(c=>c%13+2).sort((a,b)=>b-a), suited=Math.floor(h[0]/13)===Math.floor(h[1]/13);
 const qualifies=pbs_qualifies(h,position), strength=a===z?(a>=11?.48:.25):a===14&&z>=10?.32:qualifies===true?.18:qualifies===false?-.16:((a+z-16)/40+(suited?.06:0));
 const price=call>0?call/(pot+call):0, clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const fold=clamp(p.fold-strength-adj+price*.5,.01,.95);
 return {fold,raise:clamp(p.raise+strength*.3+adj*.4,.01,1-fold)};
 }
 const f=board_features(h,b), ranks=b.map(c=>c%13+2);
 const private_pair=h.some(c=>ranks.includes(c%13+2))||h[0]%13===h[1]%13;
 let strength=[-.22,.04,.20,.38,.52,.62,.72,.82,.9][f.category];
 if(f.category===1&&!private_pair)strength=-.18;
 if(b.length===5&&best_score([...h,...b])===best_score(b))strength=Math.min(strength,-.12);
 const draw=(f.flush_draw||f.straight_outs>=8)?.15:f.straight_outs>=4?.07:0;
 const danger=(f.monotone||f.connected||f.paired)&&f.category<3?.08:0;
 const price=call>0?call/(pot+call):0;
 const clamp=(v,a,z)=>Math.max(a,Math.min(z,v));
 const fold=clamp(p.fold-strength-draw+danger+price*.65-adj,.01,.95);
 const raise=clamp(p.raise+strength*.35+draw*.25-danger+adj*.4,.01,1-fold);
 return {fold,raise};
}
function opponent_action(i,l,x,h,b,pot,position){const p=opponent_weights(i,h,b,l.call,pot,position);if(l.call&&x<p.fold)return 'fold';if(l.raise&&x>1-p.raise)return 'raise';return 'call';}
function opponent_size(i,l,pot,current,street){const fraction=[0,.65,.45,.65,.85,1.1][i];const target=street===0?current+Math.round(current*([0,1.5,1,1.5,2,2.5][i])):current+Math.round((pot+l.call)*fraction);return Math.max(l.min,Math.min(l.max,target));}
function pbs_bends_action(legal, hole, board, pot, position, unopened, random) {
 const qualifies=pbs_qualifies(hole,position);
 if(board.length===0 && unopened && qualifies!==null) return qualifies?(legal.raise?'raise':'call'):(legal.call?'fold':'call');
 if(board.length===0) return opponent_action(3,legal,random,hole,board,pot,position);
 const features=board_features(hole,board);
 const shared=board.length===5 && best_score([...hole,...board])===best_score(board);
 const private_pair=hole.some(c=>board.some(b=>b%13===c%13))||hole[0]%13===hole[1]%13;
 const strong=!shared && (features.category>=2 || (features.category===1 && private_pair));
 const outs=Math.max(features.flush_draw?9:0,features.straight_outs);
 const draw_reference=board.length===3?(outs>=8?1/3:outs>=4?1/5:0):board.length===4?(outs>=8?1/5:outs>=4?1/10:0):0;
 const price=legal.call?legal.call/(pot+legal.call):0;
 if(strong) return legal.raise && features.category>=2 && random<.55?'raise':'call';
 if(!legal.call) return 'call';
 return draw_reference>=price?'call':'fold';
}
function active_profile(seat,hand){return 1+((seat-1+Math.floor((hand-1)/6))%6);}

function pbs_qualifies(h,p){let k=['UTG','HJ','CO','BTN'].indexOf(p);if(k<0)return null;let [a,b]=h.map(c=>c%13+2).sort((a,b)=>b-a),suited=Math.floor(h[0]/13)===Math.floor(h[1]/13);return a===b?a>=[7,6,4,3][k]:a===14?suited||1+b>=[14,12,10,8][k]:a>=11?suited?a+b>=({13:[18,17,16,15],12:[19,18,17,16],11:[20,19,18,17]}[a][k]):a+b>=[24,23,22,21][k]:suited&&a-b===1&&a+b>=13}

if(typeof module!=='undefined'&&module.exports)module.exports={board_features,board_feedback,position_adjustment,best_score,opponent_weights,opponent_action,opponent_size,pbs_bends_action,active_profile,pbs_qualifies};
