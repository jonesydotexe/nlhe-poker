from playwright.sync_api import sync_playwright
from pathlib import Path
import json
html=(Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content(html); rows=[]
 for width,height in [(320,568),(360,640),(375,812),(390,844),(430,932),(768,1024),(1024,768),(1440,900),(568,320),(844,390)]:
  p.set_viewport_size({'width':width,'height':height})
  for tab in ['home','play','learn','review','community','manual','methodology','roadmap','changelog']:
   p.locator(f'nav [data-page="{tab}"]').click(timeout=3000); rows.append([width,height,tab,p.evaluate('document.documentElement.scrollWidth-innerWidth')]);
 print(json.dumps({'rows':rows,'errors':errors}),flush=True)
 assert all(row[-1]==0 for row in rows), [row for row in rows if row[-1]!=0]
 for width,height in [(375,812),(1440,900),(1080,1920)]:
  p.set_viewport_size({'width':width,'height':height})
  p.locator('nav [data-page="manual"]').click()
  for fragment in ['manual-flop','manual-term-equity']:
   link=p.locator(f'#manual a[href="#{fragment}"]').first
   link.click()
   p.wait_for_function("(id)=>{const t=document.getElementById(id);const e=t.matches('article')?(t.querySelector('h2,h3,h4')||t):t;const r=e.getBoundingClientRect();const max=document.documentElement.scrollHeight-innerHeight;const expected=Math.max(0,Math.min(max,scrollY+r.top+r.height/2-innerHeight/2));return Math.abs(scrollY-expected)<=2}",arg=fragment,timeout=5000)
   assert p.evaluate('location.hash')=='#'+fragment
   p.evaluate('window.scrollTo(0,0)')
   link.click()
   p.wait_for_function("(id)=>{const t=document.getElementById(id);const e=t.matches('article')?(t.querySelector('h2,h3,h4')||t):t;const r=e.getBoundingClientRect();return Math.abs(scrollY-Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,scrollY+r.top+r.height/2-innerHeight/2)))<=2}",arg=fragment,timeout=5000)
 assert not errors,errors
 b.close()
