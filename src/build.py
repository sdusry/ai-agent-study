"""Package local HTML. --reuse keeps the previously verified PDF, text, links, figures and PDF.js byte-for-byte."""
from pathlib import Path
import json,base64,sys
from edition import BOOK, OUTPUT, check_edition
src=Path('src')
tmp=Path('tmp/pdfs')
lib=src/'node_modules/pdfjs-dist'
out=OUTPUT
def b64(path):return base64.b64encode(path.read_bytes()).decode('ascii')
page=(src/'shell.html').read_text()
if '--reuse' in sys.argv:
    anchor='<script type="application/json" id="data">'
    end='<script>\n\'use strict\';'
    prev=out.read_text()
    payload=prev[prev.index(anchor):prev.index(end)]
    page=page[:page.index(anchor)]+payload+page[page.index(end):]
else:
    check_edition()
    page=page.replace('@@DATA@@',(tmp/'data.json').read_text().replace('<',r'\u003c'))
    page=page.replace('@@AREAS@@',(tmp/'areas.json').read_text().replace('<',r'\u003c'))
    page=page.replace('@@IMAGES@@','\n'.join(f'<script type="application/octet-stream" id="pic{i}">{b64(tmp/name)}</script>' for i,name in enumerate(json.loads((tmp/'images.json').read_text()))))
    page=page.replace('@@PDF@@',b64(BOOK))
    for key,name in [('LIB','build/pdf.min.mjs'),('WORKER','build/pdf.worker.min.mjs')]:
        page=page.replace('@@'+key+'@@',b64(lib/name))
    page=page.replace('@@LICENSE@@',(lib/'LICENSE').read_text())
files={'STYLE':'style.css','MOTIONCSS':'motion.css','APP':'app.js','PLOT':'plot.js','MOTION':'motion.js','LESSONS':'lessons.js'}
for key,name in files.items():page=page.replace('@@'+key+'@@',(src/name).read_text())
for key in ('NOTICE','LICENSE'):
    text=Path(key).read_text(encoding='utf-8')
    if '</script' in text.lower():
        raise ValueError(f'Invalid HTML in {key}')
    page=page.replace('@@PROJECT'+key+'@@',text)
assert '@@' not in page
stage=out.with_suffix('.tmp')
stage.write_text(page)
stage.replace(out)
print(out,round(out.stat().st_size/1000000,2),'MB')
