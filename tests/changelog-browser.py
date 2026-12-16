from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':375,'height':812});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_content((Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text());p.locator('nav [data-page="changelog"]').click();assert p.locator('#changelog article').count()==len(__import__('json').loads((Path(__file__).resolve().parent.parent/'changelog.json').read_text()));assert p.locator('#changelog').is_visible();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');p.locator('nav [data-page="play"]').click();p.locator('#qt7_start').click();p.locator('#action_speed').select_option('instant');assert p.locator('#game').is_visible();
 for _ in range(40):
  p.wait_for_function("g.done || (g.actor===0 && !document.getElementById('call').disabled)",timeout=10000)
  if p.evaluate('g.done'):break
  p.locator('#call').click(timeout=5000)
 assert p.evaluate('g.done');assert not errors,errors
 print('changelog navigation, mobile width and RDI hand smoke test passed');b.close()
