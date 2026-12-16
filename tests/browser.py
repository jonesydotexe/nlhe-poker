from pathlib import Path
from itertools import product
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':812}); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((root/'nlhe-v1.0.0-rc.3.html').read_text())
    page.locator('nav [data-page="play"]').click(); page.locator('#start').click(); page.locator('#action_speed').select_option('instant')
    assert page.locator('#street').inner_text()=='preflop'
    for hand in range(20):
        for _ in range(40):
            page.wait_for_function("g.done || (g.actor===0 && !document.getElementById('call').disabled)",timeout=10000)
            if page.evaluate('g.done'): break
            page.locator('#call').click(timeout=5000)
        assert page.evaluate('g.done && g.stacks.reduce((a,b)=>a+b,0)===60000')
        assert page.locator('#result').is_visible()
        assert page.evaluate('g.awards.every((a,i)=>!a || document.querySelector(i===0?"#hero.winner":`#seats .seat:nth-child(${i}).winner`))')
        page.locator('#next').click()
    print('20 complete browser hands; winner indicators and conservation passed')
    failures=[]; count=0
    for width in [320,375,430,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':812})
        for values in product(['upright','inverted'],['left','center','right'],['top','bottom'],['portrait','landscape'],['dark','light'],['two','four'],['on','off']):
            page.evaluate('(v)=>{Object.assign(appearance,Object.fromEntries(Object.keys(appearance_options).map((k,i)=>[k,v[i]])));apply_appearance()}',values)
            overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
            if overflow>1: failures.append((width,values,overflow))
            count+=1
    print(f'{count} layout configurations; {len(failures)} horizontal overflow failures'); print(failures[:4]); print('page errors:',errors)
    assert not errors
    assert not failures
    browser.close()
