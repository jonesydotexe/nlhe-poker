const assert=require('node:assert/strict');const {typography_text:t}=require('../frontend/typography');
assert.equal(t('These Educational Heuristics are not GTO.'),'these educational heuristics are not GTO.');
assert.equal(t('pbs & bends / PREFLOP / 100 BB'),'PBS & BENDS / preflop / 100 BB');
assert.equal(t('HERO BTN: AK A5s QT7 SPR VPIP PFR'),'HERO BTN: AK A5s QT7 SPR VPIP PFR');
assert.equal(t('Next Hand / Adaptive Recall'),'next hand / adaptive recall');
assert.equal(t('built with vanilla JavaScript'),'built with vanilla JavaScript');
assert.equal(t('All / Call / Fold'),'all / call / fold');
console.log('6 typography assertions passed');
