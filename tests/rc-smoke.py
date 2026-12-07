from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':375,'height':812}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content((Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text());
 for tab in ['home','play','learn','review','community','manual','methodology','roadmap','changelog']:
  p.locator(f'nav [data-page="{tab}"]').click(); print(tab,p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
 p.locator('nav [data-page="play"]').click();p.locator('#qt7_start').click();p.locator('#action_speed').select_option('instant');
 for i in range(40):
  if p.evaluate('g.done'):break
  p.locator('#call').click(timeout=5000)
 print('done',p.evaluate('g.done'),'errors',errors);assert p.evaluate('g.done');assert not errors
 b.close()
