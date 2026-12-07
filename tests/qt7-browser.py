from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); p=b.new_page(); errors=[]; p.on('pageerror',lambda e:errors.append(str(e))); p.set_content((Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text()); p.locator('nav [data-page="play"]').click(); p.locator('#qt7_start').click();p.locator('#action_speed').select_option('instant'); assert p.evaluate('g.training_flop')=='two-tone'; assert p.evaluate('g.board().length')==0
 for i in range(40):
  if p.evaluate('g.done'):break
  p.locator('#call').click()
 assert p.evaluate('g.done && g.stacks.reduce((a,b)=>a+b,0)===60000'); assert p.locator('#result').is_visible(); p.locator('#random_mode').click(); assert p.evaluate('g.training_flop===null'); assert not errors,errors; b.close(); print('QT7 browser start, preflop, completion, winner, random mode passed')
