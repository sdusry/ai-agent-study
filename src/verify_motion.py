"""Offline functional checks and contact sheets for the original animations."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,sys
root=Path('tmp/pdfs')
root.mkdir(parents=True,exist_ok=True)
from edition import OUTPUT
web=OUTPUT.resolve()
if (root/'original.html').exists():
 def data(p):return p.read_bytes().split(b'<script type="application/json" id="data">')[1].split(b"<script>\n'use strict';")[0]
 assert data(web)==data(root/'original.html')
 print('All original contents, links, figures, PDF and PDF.js are unchanged')
with sync_playwright() as tool:
 browser=tool.chromium.launch(channel='chrome',headless=True)
 p=browser.new_page(viewport={'width':1376,'height':940},offline=True)
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('console',lambda e:errors.append(e.text[:130])if e.type=='error' else None)
 p.on('request',lambda req: errors.append(req.url) if req.url.startswith('http')else None)
 p.goto(web.as_uri())
 js=p.evaluate
 def go(h):
  p.evaluate("s=>go(s)",h)
  p.wait_for_timeout(90)
 def act(k):p.locator('[data-act="'+k+'"]').first.click()
 def shot(n):p.screenshot(path=root/(n+'.png'))
 def size(w,h=844):p.set_viewport_size({'width':w,'height':h})
 def seek(t):
  js("t=>{const el=$('[data-scrub]');el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}))}",t)
 p.locator('.intro .watch').click()
 p.wait_for_selector('.motion')
 keys=js("$$('[data-lesson]').map(x=>[x.href.split('#')[1],x.dataset.lesson])")
 assert len(keys)==20
 assert js("$$('.lesson-index a').length===20")
 now=js("$('[data-scrub]').value");p.wait_for_timeout(250)
 assert js("$('[data-scrub]').value")!=now
 act('play')
 pos=js("$('[data-scrub]').value");p.wait_for_timeout(250)
 assert js("$('[data-scrub]').value")==pos
 act('next');assert '2 / 4' in p.locator('.explain').inner_text()
 act('prev');assert '1 / 4' in p.locator('.explain').inner_text()
 seek(3700);p.locator('[data-option]').last.click()
 assert '超出预算' in p.locator('.board').text_content()
 act('zoom');assert js("document.querySelector('dialog.stage-focus').open")
 p.wait_for_timeout(200);shot('zoom-desk')
 p.keyboard.press('Escape')
 assert js("!document.querySelector('.stage-focus')")
 size(390)
 act('zoom');p.wait_for_timeout(210);shot('zoom-phone')
 assert js("$('.m-visual').scrollWidth>$('.m-visual').clientWidth")
 assert js("Math.abs($('.m-visual').getBoundingClientRect().left-$('.board').getBoundingClientRect().left)<1")
 js("$('.m-visual').scrollLeft=2000")
 assert js("Math.abs($('.m-visual').getBoundingClientRect().right-$('.board').getBoundingClientRect().right)<1")
 act('zoom');size(1376)
 p.select_option('[data-speed]','2');act('reset')
 p.wait_for_timeout(400)
 assert int(js("$('[data-scrub]').value"))>55
 go('#home')
 for w in [320,360,390,680,700,810,861,975,1150,1366]:
  size(w);p.wait_for_timeout(60)
  assert js("document.documentElement.scrollWidth<=innerWidth"),w
  assert js("$('.nav').scrollWidth<=$('.nav').clientWidth+6"),('nav',w)
 size(1250)
 sheets=[]
 for key,id in keys:
  go('#'+key)
  assert js("$('.motion')!=null")
  for step in [500,1680,2750,3970]:
   seek(step)
   assert str(step//1000+1)+' / 4' in js("$('.explain').textContent")
   assert not re.search('undefined|NaN|Infinity',js("$('.board').innerHTML"))
  shots=[js("$('.m-visual').outerHTML")]
  assert js("$('.lesson-heading a').hash")=='#read/'+id
  for t in p.locator('[data-option]').all():
   t.click()
  for t in p.locator('[data-param]').all():
   for k in ['min','max']:
    t.evaluate("(t,k)=>{t.value=t[k];t.dispatchEvent(new Event('input',{bubbles:true}))}",k)
  assert not re.search('undefined|NaN|Infinity',js("$('.board').innerHTML"))
  shots.append(js("$('.m-visual').outerHTML"))
  sheets.append(shots)
  for choice in p.locator('[data-choice]').all():
   choice.click()
   assert js("$('.verdict').innerText.length>5")
  size(360)
  assert js("document.documentElement.scrollWidth<=innerWidth"),key
  assert js("$('.motion').scrollWidth<=$('.motion').clientWidth+1"),('over',key)
  size(1250)
  go('#read/'+id)
  invite=p.locator('[data-do=inline-motion][data-v="'+id+'"]')
  invite.click()
  assert js("$$('.motion').length===1")
  if id=='164':
   act('zoom');act('zoom')
  invite.click()
  assert js("$$('.motion').length===0")
 print('All 20 simulations, step controls, comparisons, quiz feedback and inline views work')
 p.emulate_media(reduced_motion='reduce')
 go('#motion/pass')
 assert js("$('[data-scrub]').value==='0'&&$('.playkey').textContent==='播放'")
 act('next');act('next')
 p.locator('[data-param="0"]').evaluate("t=>{t.value=50;t.dispatchEvent(new Event('input',{bubbles:true}))}")
 p.locator('[data-param="1"]').evaluate("t=>{t.value=3;t.dispatchEvent(new Event('input',{bubbles:true}))}")
 assert '12.5%' in js("$('.board').textContent") and '87.5%' in js("$('.board').textContent")
 p.locator('[data-param="1"]').evaluate("t=>{t.value=10;t.dispatchEvent(new Event('input',{bubbles:true}))}")
 assert '<0.1%' in js("$('.board').textContent") and '>99.9%' in js("$('.board').textContent")
 assert js("Object.keys(st.watched).length")==20
 print('Reduced motion, saved progress and probability check pass')
 assert not errors,errors[:8]
 if 'sheets' in sys.argv:
  size(1100,1320)
  for i in range(4):
   js("""s=>{document.body.innerHTML='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px">'+s.flat().join('')+'</div>';scrollTo(0,0)}""",sheets[i*5:i*5+5])
   shot('sheet'+str(i))
 browser.close()
