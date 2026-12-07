const a=require('node:assert/strict'),o=require('../backend/opponents');
for(let i=1;i<=5;i++){const strong=o.opponent_weights(i,[12,25],[],100,300,'UTG'),weak=o.opponent_weights(i,[0,15],[],100,300,'UTG');a(strong.fold<weak.fold);a(strong.raise>weak.raise);a(o.opponent_weights(i,[0,15],[],200,300,'UTG').fold>=weak.fold);}
console.log('15 conditional opponent assertions passed');
