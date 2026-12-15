from playwright.sync_api import sync_playwright
import pathlib,json,sys,hashlib
from edition import BOOK, OUTPUT
web=OUTPUT.resolve().as_uri()
pathlib.Path('tmp/pdfs').mkdir(parents=True,exist_ok=True)
with sync_playwright() as tool:
 browser=tool.chromium.launch(channel='chrome',headless=True)
 ctx=browser.new_context(viewport={'width':1350,'height':880},offline=True,accept_downloads=True)
 page=ctx.new_page()
 page.set_default_timeout(15000)
 errors=[]
 page.on('pageerror',lambda err:errors.append(str(err)))
 page.on('console',lambda e:print('CONSOLE',e.text[:120])if e.type in ('error','warning') else None)
 page.on('request',lambda req: errors.append(req.url) if req.url.startswith('http')else None)
 page.goto(web)
 def click(sel):
  page.locator(sel).first.click()
 def act(key):
  click('[data-do="'+key+'"]')
 def js(s):return page.evaluate(s)
 def shot(name):
  page.wait_for_timeout(170)
  page.screenshot(path='tmp/pdfs/'+name+'.png')
 def go(path):
  page.evaluate('hash=>go(hash)',path);page.wait_for_timeout(90)
 print('loaded',js('[content.length,chapters.length,pages.size,outline.length,tasks.length,figures.length,pathItems.map(o=>o.t.slice(0,12))]'))
 if 'pdf' in sys.argv:
  act('pdf')
  page.wait_for_selector('#pdfwrap canvas',timeout=15000)
  act('pagenext');page.wait_for_selector('.pdfsheet button')
  click('.pdfsheet button');page.wait_for_selector('.pdfsheet canvas')
  assert js('pdfPage')==9
  act('pdfback');page.wait_for_selector('.pdfsheet canvas')
  assert js('pdfPage')==2
  print('TOC and back pass',flush=True)
  for start in range(1,327,25):
   status=js("""async()=>{const doc=await pdfDoc;let bad=[]; for(let i=%d;i<%d;i++){const page=await doc.getPage(i);const cv=document.createElement('canvas');const vp=page.getViewport({scale:.26});cv.width=vp.width; cv.height=vp.height;const c=cv.getContext('2d');await page.render({canvasContext:c,viewport:vp}).promise;
   if(!c.getImageData(0,0,cv.width,cv.height).data.some(l=>l<180))bad.push(i);page.cleanup()}return bad}"""%(start,min(start+25,327)))
   print('PDF',start,status,flush=True);assert not status
  with page.expect_download() as info:click('#panel [data-do=download]')
  assert hashlib.sha256(pathlib.Path(info.value.path()).read_bytes()).digest()==hashlib.sha256(BOOK.read_bytes()).digest()
  print('source hash matches, errors',errors);assert not errors;sys.exit()
 for width in [1350,320]:
  page.set_viewport_size({'width':width,'height':880})
  act('credits')
  assert 'Copyright 2025 Bojie Li' in js("document.querySelector('#panel').textContent")
  click('#panel summary')
  assert js("document.querySelector('#panel pre').textContent.includes('END OF TERMS AND CONDITIONS')")
  assert js("panel.scrollWidth<=panel.clientWidth+1")
  act('close')
 page.set_viewport_size({'width':1350,'height':880})
 page.evaluate('window.scrollTo(0,0)')
 for j in range(3):
  page.locator('.topic').nth(j).click()
  page.wait_for_timeout(300)
  assert '1.1.' in js('content[current].t')
  print('topic',js('content[current].t'))
  go('#home')
 js('st.read={};st.last=null;save();render()')
 act('expand');assert js("$$('.sections:not([hidden])').length===12")
 act('expand')
 act('route');assert '第一、二' in page.locator('.routecopy').inner_text()
 act('close')
 act('theme');shot('dark');act('theme')
 act('search');page.fill('#query','ReAct');shot('search')
 assert js("$$('.hit').length")>3
 click('#hits .hit');page.wait_for_timeout(270)
 print('search target',js("[location.hash,current,content[current].t.slice(0,24),$('#location').textContent]"))
 act('bookmark')
 act('note');page.fill('#noteText','离线笔记测试 <tag>');act('saveNote')
 pg=js('current')
 go('#notes')
 assert '离线笔记测试 <tag>' in page.locator('#notelist').inner_text()
 click('.tabs a[href="#notes/marks"]');page.wait_for_timeout(160)
 assert js("$$('.entry').length===1")
 act('export')
 with page.expect_download() as info:act('json')
 data=pathlib.Path(info.value.path()).read_text()
 assert '离线笔记测试' in data
 act('close')
 js('st.notes={};st.marks={};st.last=null;save()')
 page.once('dialog',lambda dialog:dialog.accept())
 page.set_input_files('#backup',{'name':'progress.json','mimeType':'application/json','buffer':data.encode()})
 page.wait_for_timeout(400)
 assert js('Object.keys(st.notes).length===1')
 go('#home');page.reload()
 assert js('st.last')==pg
 click('.intro .primary');page.wait_for_timeout(180)
 print('restored',js('current'),pg)
 go('#practice')
 page.select_option('#chooseChapter','8')
 assert js("$$('.task').length") == 19
 page.select_option('#level','3');assert js("$$('.task').length")>1
 click('.tabs a:nth-child(2)');page.wait_for_timeout(230)
 assert js("$$('.task').length")==13
 act('done');act('later');act('answer');page.fill('#noteText','测验记录');act('saveNote')
 click('.tabs a:nth-child(3)');page.wait_for_timeout(180);assert js("$$('.task').length")==1
 click('.question');page.wait_for_timeout(250);shot('quiz')
 go('#home');act('gallery');page.select_option('#figtype','math');assert js("$$('#figlist a').length")==16
 click('#figlist a:nth-child(2)');page.wait_for_timeout(180);shot('formula')
 js("$('#b'+current+' .enlarge').click()");act('zoom');act('close')
 go('#read/155');page.wait_for_timeout(300);shot('lab')
 go('#read/421');page.wait_for_timeout(220);shot('code')
 print('code copy test',js('codeText(422).slice(0,96)'))
 go('#read/70')
 js("""()=>{let r=new Range();r.selectNodeContents(document.querySelector('#b71'));getSelection().removeAllRanges();getSelection().addRange(r);selectionTools()}""")
 act('selection');assert len(page.locator('blockquote').inner_text())>20
 page.fill('#noteText','选段');act('saveNote')
 act('font');act('fontup');act('close')
 page.set_viewport_size({'width':390,'height':844});shot('mobileRead')
 act('toc');click('.tocdialog details[open] a');page.wait_for_timeout(200)
 go('#practice/q');shot('mobilePractice')
 go('#notes/answers');assert '测验记录' in page.locator('#notelist').inner_text()
 page.reload();assert '测验记录' in page.locator('#notelist').inner_text()
 print('No. of images verified',js("""async()=>{let valid=0;for(const b of figures){let img=new Image();img.src=imageSrc(b);await img.decode();if(img.naturalWidth&&img.naturalHeight)valid++}return valid}"""))
 print('book integrity',js("""()=>{let missing=[];let result={};for(const c of chapters){const h=document.createElement('div');h.innerHTML=bookHTML(c);for(let p of new Set(c.list.map(b=>b.p)))if(!h.querySelector('[data-p="'+p+'"]'))missing.push(p);result[c.c]=[h.querySelectorAll('[data-id]').length,c.list.length,h.querySelectorAll('[data-task]').length,c.labs+c.qs]}return [missing,result]}"""))
 print('checking rendered contents at both widths')
 for width in (360,1180):
  page.set_viewport_size({'width':width,'height':830})
  for i in js("chapters.map(c=>c.i)"):
   go('#read/'+str(i))
   assert js("document.documentElement.scrollWidth<=innerWidth"),(width,i)
   assert js("$$('[data-id]').length===chapters[activeChapter].list.length")
 print('errors',errors,flush=True);assert not errors
 browser.close()
