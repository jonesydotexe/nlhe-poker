from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content((Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text());p.evaluate('''()=>{for(const id of ['hole','qt_exam_hole']) document.getElementById(id).innerHTML=[0,13,26,39].map(card).join('')}''')
 for mode in ['light','dark']:
  for palette in ['two','four']:
   p.evaluate('''([mode,palette])=>{appearance.cards=mode;appearance.palette=palette;apply_appearance()}''',[mode,palette]);assert p.evaluate('''()=>{const styles=id=>Array.from(document.querySelectorAll('#'+id+' .card'),c=>{let s=getComputedStyle(c);return [s.color,s.backgroundColor,s.display,s.flexDirection]});return JSON.stringify(styles('hole'))===JSON.stringify(styles('qt_exam_hole'))&&styles('hole').length===4}''')
 assert not errors,errors
 print('16 suit/appearance comparisons passed');b.close()
