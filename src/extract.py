"""Turn the supplied 3.0 Chinese edition into paragraph records and exact-layout excerpts."""
import fitz,re,itertools,json,html,collections,sys
from edition import BOOK, check_edition
from pathlib import Path
from PIL import Image
out=Path('tmp/pdfs');out.mkdir(parents=True,exist_ok=True)
check_edition()
doc=fitz.open(BOOK)
assert len(doc)==326
toc=doc.get_toc()
data=[];images=[];nrows=0;copied=0;linktargets={};stats=collections.Counter()
formulas={40:[(323,343)],90:[(310,343)],93:[(305,336),(430,467)],94:[(171,202)],95:[(462,500)],189:[(101,133)],202:[(610,633)],218:[(101,133),(192,214)],222:[(590,625)],235:[(555,576)],238:[(751,779)],239:[(499,526)],256:[(548,583)],266:[(636,660)]}
ends={34:416,52:451,92:514,94:490,176:382,123:706,204:744,210:766,213:760,216:772,233:758}
def store_image(p,rect):
    w,h=rect.width,rect.height
    name='p%d-%d.webp'%(p.number+1,len(images))
    size=3.9 if w>320 else 4.4
    path=out/name
    if not path.exists() or 'refresh' in sys.argv:
        pix=p.get_pixmap(matrix=fitz.Matrix(size,size),clip=rect,alpha=False,annots=False)
        im=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
        im.save(path,'WEBP',quality=90,method=4)
    images.append(name)
    return dict(img=len(images)-1,w=round(w),h=round(h))
def spacing(s):
    return re.sub(r'(?<=[一-鿿])(?=[a-zA-Z0-9])|(?<=[a-zA-Z0-9])(?=[一-鿿])',' ',s)
def letter(ch):return re.match('[a-zA-Z0-9]',ch)
def gap(a,b):
    if not a or not b:return ''
    if (letter(a[-1]) and (letter(b[0]) or '\u4e00'<=b[0]<='\u9fff')) or ('\u4e00'<=a[-1]<='\u9fff' and letter(b[0])):return ' '
    return ''
def style(s,links,foot):
    t=s['text'];x,y,r,b=s['bbox'];ft=s['font'];sz=s['size']
    if len(t)>1 and 'chars' in s and links:
        def dest(ch):
            x,y,w,h=ch['bbox']
            return next((j for j,z in enumerate(links) if z['from'].contains(fitz.Point((x+w)*.5,(y+h)*.5))),None)
        groups=[]
        for j,chars in itertools.groupby(s['chars'],key=dest):
            chars=list(chars)
            part={**s,'text':''.join(ch['c'] for ch in chars),'bbox':(chars[0]['bbox'][0],y,chars[-1]['bbox'][2],b)}
            part.pop('chars')
            groups.append(style(part,[] if j is None else [links[j]],foot))
        return ''.join(groups)
    a=html.escape(t,quote=False)
    if not t.strip():return ' '
    if 'Bold' in ft or 'Demi' in ft:a='<strong>'+a+'</strong>'
    if 'Italic' in ft:a='<em>'+a+'</em>'
    if 'Menlo' in ft:a='<code>'+a+'</code>'
    if sz<6.5 or (sz<7.1 and not foot and 'Math' not in ft and 'Roman' in ft):a='<sup>'+a+'</sup>'
    if 'Math' in ft and sz<8:a=('<sup>'+a+'</sup>' if s['origin'][1]<linebase-1 else '<sub>'+a+'</sub>')
    for z in links:
        f=z['from']
        if f.x0-.7 <=(x+r)/2<=f.x1+.7 and f.y0<= (y+b)/2<=f.y1:
            if z.get('uri','').startswith(('https://','http://')):
                a='<a href="'+html.escape(z['uri'])+'" target="_blank" rel="noopener noreferrer">'+a+'</a>'
            elif z.get('page',-1)>=8:
                target=(z['page']+1, round(841.89-z.get('to',fitz.Point(0,769)).y))
                if target not in linktargets:linktargets[target]=len(linktargets)
                a='<a href="#read/~link'+str(linktargets[target])+'~">'+a+'</a>'
            break
    return a
def rich(l,links):
    global linebase
    linebase=l['base']
    a='';last='';t='';right=0
    for s in l['spans']:
        val=s['text']; sep=''
        if last and val and not last.endswith(' ') and not val.startswith(' '):
            if s['size']>=7.5 and s['bbox'][0]-right>1.7:sep=' '
            elif s['size']>=7.5 and (not (letter(last[-1]) and letter(val[0]))):sep=gap(last,val)
        t+=sep+val;a+=sep+style(s,links,l['sz']<9)
        last=val;right=s['bbox'][2]
    return t.strip(),a.strip()
def add(k,t,y,**opts):
    global copied
    entry=dict(k=k,t=t,p=pn,y=round(y),**opts)
    data.append(entry)
    return entry
for pn in range(9,327):
    p=doc[pn-1];links=p.get_links();dr=p.get_drawings();ims=p.get_image_info()
    lines=[]
    for block in p.get_text('rawdict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
        for l in block['lines']:
            x,y,r,b=l['bbox'];sp=l['spans'];s=max(sp,key=lambda s:s['size'])
            for piece in sp:piece['text']=''.join(ch['c'] for ch in piece['chars'])
            raw=''.join(s['text']for s in sp)
            if y<63 or y>787 or not raw.strip():continue
            lines.append(dict(x=x,y=y,r=r,b=b,mid=(y+b)/2,sz=round(s['size'],1),base=s['origin'][1],raw=raw,spans=sp))
    nrows+=len(lines)
    zones=[];boxes=[];hs=[]
    for d in dr:
        q=d['rect'];x,y,r,b=q
        if y<65:continue
        if d['type']=='s' and q.width<.3 and 57<x<59 and q.height>10:boxes.append((y,b))
        if d['type']=='s' and q.width>450 and q.height<.1:hs.append(y)
        if d['type']=='f' and q.width>410 and abs(d['fill'][0]-.691)<.01:
            zones.append((y,b,'code',q,''))
    while hs:
        start=hs.pop(0);sep=hs.pop(0)
        end=hs.pop(0) if hs else ends[pn]
        zones.append((start,end,'table',fitz.Rect(50,start-1.5,546,end+1.5),''))
    for y,b in formulas.get(pn,[]):
        ll=[z for z in lines if y<z['mid']<b]
        zones.append((y,b,'math',fitz.Rect(min(z['x'] for z in ll)-5,y,max(z['r'] for z in ll)+5,b),''))
    for l in lines:
        if l['sz']==9 and l['raw'].startswith('图'):
            rects=[z['rect'] for z in dr if z['rect'].height>25 and z['rect'].width>135 and abs(z['rect'].y1-l['y'])<15]+[fitz.Rect(z['bbox']) for z in ims if abs(z['bbox'][3]-l['y'])<15]
            q=max(rects,key=lambda x:x.get_area())
            zones.append((q.y0-1,l['b']+1,'fig',q,spacing(l['raw'])))
    items=[]
    for y,b,k,q,title in sorted(zones):
        got=[l for l in lines if y<=l['mid']<=b]
        lines=[l for l in lines if not y<=l['mid']<=b]
        copied+=len(got)
        if k=='code':
            rows=[];base=q.x0+12
            for l in got:
                x=l['x'];s=l['raw'];yy=l['base']
                if s=='↪':
                    if rows:rows[-1][2]=True
                    continue
                if rows and abs(yy-rows[-1][0])<4:
                    rows[-1][1]+=' '*max(1,round((x-rows[-1][3])/5.1))+s
                    rows[-1][3]=l['r']
                else:
                    rows.append([yy,' '*max(0,round((x-base)/5.1))+s,False,l['r']])
            text=''
            for i,(yy,s,wrap,_) in enumerate(rows):
                if i and not wrap:text+='\n'*max(1,round((yy-rows[i-1][0])/15.25))
                text+=((' ' if text and re.search(r'[a-zA-Z,]$',text) and re.match('[a-zA-Z]',s.lstrip()) else '')+s.lstrip()) if wrap else s.rstrip()
            text=re.sub(r'(["\']) +(?=[一-鿿])',r'\1',text).replace('e.g.America','e.g. America')
            obj=dict(k=k,t=text)
        else:
            text=title or ' '.join(z['raw'] for z in got)
            obj=dict(k=k,t=text,**store_image(p,q))
            if k=='fig' and len(got)>1:print('inside figure',pn,[a['raw'][:12] for a in got])
        items.append((y,None,obj))
    # TeX sometimes encodes different fonts on the same baseline as separate lines.
    combined=[]
    for l in lines:
        if pn in (90,144) and l['raw']=='√':l['base']+=8;l['y']+=8
        last=combined[-1] if combined else None
        if last and abs(last['base']-l['base'])<3.4 and l['x']>=last['r']-1:
            last['spans'].extend(l['spans']);last['raw']+=l['raw'];last['r']=l['r'];last['sz']=max(last['sz'],l['sz']);copied+=1
        else: combined.append(l)
    items.extend((l['y'],l,None) for l in combined)
    items.sort(key=lambda z:z[0]);prev=None;current=None
    for y,l,obj in items:
        box=next((j for j,(a,b) in enumerate(boxes) if a-1<y+3<b),None)
        info={'box':str(pn)+'-'+str(box)} if box!=None else {}
        if obj:
            add(y=y,**obj,**info);prev=None;continue
        copied+=1
        x=l['x'];sz=l['sz'];t,a=rich(l,links)
        isbullet=any(im['width']<12 and abs(im['bbox'][3]-l['base'])<2 and abs(im['bbox'][2]-x)<8 for im in ims)
        k='p'
        if sz>=11.9:
            k='h1' if sz>17 else 'h2' if sz>14 else 'h4' if re.match(r'^\d+\.\d+\.\d+\.\d+',t) else 'h3'
        elif sz==9:k='cap'
        elif re.match(r'^实验\s*\d+-\d+\s*★',t):k='lab'
        elif re.match(r'^\d+\.\s*★',t):k='q'
        elif t=='深度思考':k='hint'
        elif isbullet:k='li'
        elif sz<8.3:k='foot'
        elif box!=None and (abs(y-boxes[box][0])<10 and '<strong>' in a and l['r']<506):k='boxhead'
        if k.startswith('h') and k!='hint':
            title=next((name for level,name,pg in toc if pg==pn and name.replace(' ','')==t.replace(' ','')),None)
            if title:t=title
        join=False
        if prev and k in ['p','foot']:
            delta=l['base']-prev['base']
            samebox=info.get('box')==current.get('box')
            if k=='foot':
                join=current['k']=='foot' and x>=55 and delta<14 and not a.startswith('<sup>')
            elif current['k'] in ('q','p','li','boxhead'):
                join=samebox and delta<19.5 and x<115 and abs(x-76.62)>1.2 and not (prev['r']<493 and delta>8)
                if current['k']=='q' and x>90:join=True
                if current['k']=='boxhead':join=False
                if prev['r']<450 and delta>10:join=False
            if delta<6 and x>=prev['r']-3 and current['k'] in ['p','foot','li','q']:join=True
        if join:
            sep=gap(current['t'],t)
            if current['t'].endswith('-') and re.match(r'^[a-z]',t) and re.search(r'[a-z]{2}-$',current['t']) and current['a'].endswith('-'):
                current['a']=current['a'][:-1];current['t']=current['t'][:-1]
            current['t']+=sep+t;current['a']+=sep+a
        else:
            current=add(k,t,y,a=a,**info)
        prev=l
assert copied==nrows,(copied,nrows)
def nearest(page,y):
    items=[(i,e) for i,e in enumerate(data)if e['p']==page]
    return min(items,key=lambda z:abs(z[1]['y']-y))[0]
targets={v:nearest(*k)for k,v in linktargets.items()}
for (level,title,page),e in zip(toc,[v for v in data if v['k'] in ['h1','h2','h3']],strict=True):
    assert title.replace(' ','')==e['t'].replace(' ','').replace('・','·'),(title,e['t'])
    e['t']=title
ch=-1
for i,o in enumerate(data):
    if o['k']=='h1':ch+=1
    o['c']=ch
    if o['k']=='q' and i+1<len(data) and data[i+1]['p']>o['p'] and data[i+1]['k']=='p' and data[i+1]['p'] in (197,232,273,322):
        nx=data[i+1];o['t']+=gap(o['t'],nx['t'])+nx['t'];nx['k']='qcont'
    if 'a' in o:
        a=re.sub(r'~link(\d+)~',lambda m:str(targets[int(m.group(1))]),o['a'])
        for tag in ['strong','code','em']:a=re.sub('</'+tag+'>( *)<'+tag+'>',r'\1',a)
        if a==html.escape(o['t'],quote=False) or o['k'].startswith('h'):o.pop('a')
        else:o['a']=a
    stats[o['k']]+=1
print('rows',nrows,copied,'types',stats,'ch',ch)
print('lab / q',collections.Counter((o['c'],o['k']) for o in data if o['k']in ['lab','q']))
heads=[(o['p'],o['t'].replace(' ',''))for o in data if o['k'].startswith('h')]
print('verified outline',len(toc),'headings, each matched in sequence to its actual page')
print('excerpts',sum((out/x).stat().st_size for x in images))
(out/'data.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
(out/'images.json').write_text(json.dumps(images))
(out/'book.txt').write_text('\n'.join(f"{i} {e['p']} {e['k']} {e['t']}"for i,e in enumerate(data)))

# PDF.js draws the page content. Re-create its original navigation hit areas separately.
areas={}
for n,p in enumerate(doc,1):
    areas[n]=[]
    for z in p.get_links():
        f=z['from']
        rect=[round(t*100,4) for t in (f.x0/p.rect.width,f.y0/p.rect.height,f.width/p.rect.width,f.height/p.rect.height)]
        if 'uri' in z and z['uri'].startswith(('https://','http://')):
            areas[n].append(rect+[z['uri']])
        elif z.get('page',-1)>=0:
            areas[n].append(rect+[z['page']+1,round(1-z['to'].y/p.rect.height,5)])
(out/'areas.json').write_text(json.dumps(areas,separators=(',',':')))
print('source links',sum(map(len,areas.values())))
