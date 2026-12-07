'use strict';
const typography_acronyms = new Set('PBS BENDS RDI AGF CAA NOC PPR RCF PVB VBC PFS VDB VBS PI SPR VPIP PFR GTO NLHE EV BB SB UTG HJ CO BTN HERO VILLAIN MDF RFI IP OOP PDF JSON HTML CSS API UI UX TLS HTTP HTTPS RNG UUID SHA256 NIT STATION TAG LAG MANIAC'.split(' '));
function typography_text(value) {
  return value.replace(/\b[A-Za-z][A-Za-z0-9]*(?:[/-][A-Za-z0-9]+)*/g, word => {
    if (word === 'JavaScript' || word === 'Node.js') return word;
    return word.split(/([/-])/).map(part => {
      const upper=part.toUpperCase();
      if (typography_acronyms.has(upper)) return upper;
      if (/^[AKQJT2-9]{2,3}[so]?$/.test(part) || /^[AKQJT]$/.test(part)) return part;
      if (/^[AKQJT2-9]{2,3}$/.test(upper) && part===upper) return part;
      return part.toLowerCase();
    }).join('');
  });
}
if (typeof module !== 'undefined') module.exports={typography_text};
if (typeof document !== 'undefined') {
  const normalise = node => {
    if (node.nodeType===3) {
      if (!node.parentElement || node.parentElement.closest('script,style,textarea,code,[contenteditable=true]')) return;
      const next=typography_text(node.data); if(next!==node.data) node.data=next;
    } else if (node.nodeType===1 && !node.matches('script,style,textarea,code,[contenteditable=true]')) {
      for(const child of node.childNodes) normalise(child);
    }
  };
  normalise(document.body || document.documentElement);
  new MutationObserver(records=>{for(const record of records){if(record.type==='characterData')normalise(record.target);else for(const node of record.addedNodes)normalise(node);}}).observe(document.body || document.documentElement,{subtree:true,childList:true,characterData:true});
}
