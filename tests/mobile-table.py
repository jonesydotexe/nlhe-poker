from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':320,'height':568});p.set_content((Path(__file__).resolve().parent.parent/'nlhe-v1.0.0-rc.3.html').read_text());p.locator('nav [data-page="play"]').click();p.locator('#action_speed').select_option('instant',force=True) if p.locator('#action_speed').is_visible() else None;p.locator('#qt7_start').click();p.locator('#action_speed').select_option('instant');rows=[]
 for width,height in [(320,568),(360,640),(375,812),(390,844),(430,932),(568,320),(844,390),(768,1024),(1024,768),(1440,900)]:
  p.set_viewport_size({'width':width,'height':height})
  for mode in ['portrait','landscape']:
   p.evaluate('(mode)=>{appearance.screen=mode;apply_appearance()}',mode);rows.append([width,height,mode,p.evaluate('document.documentElement.scrollWidth-innerWidth')])
 assert all(row[-1]==0 for row in rows);print(json.dumps(rows));b.close()
