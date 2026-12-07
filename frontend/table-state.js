'use strict';

const $=id=>document.getElementById(id), fmt=n=>(n/100).toFixed(2).replace(/\.?0+$/,'');let g=new engine.game(), amount=250;const card=c=>`<span class="card" data-suit="${Math.floor(c/13)}"><span>${'23456789TJQKA'[c%13]}</span><span class="suit">${'♠♥♦♣'[Math.floor(c/13)]}</span></span>`;
