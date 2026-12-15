const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const content=JSON.parse($('#data').textContent);
const chapters=[],outline=[],tasks=[],figures=[],pages=new Map;
let hd=0;
content.forEach((b,i)=>{
  b.i=i;
  if(b.k==='h1')chapters.push({...b,name:b.t.replace(/^第 \d+ 章 /,'').split('：回到')[0],sections:[],list:[],labs:0,qs:0});
  let ch=chapters[b.c];
  if(/^h\d$/.test(b.k)){
    outline.push(b);hd=i;
    if(b.k==='h2')ch.sections.push(b);
  }
  b.hd=hd;ch.list.push(b);
  if(!pages.has(b.p))pages.set(b.p,i);
  if(b.k==='lab'||b.k==='q'){
    b.stars=(b.t.match(/★/g)||[]).length;
    b.num=b.k==='q'?(++ch.qs):(++ch.labs);
    b.label=b.k==='q'?`思考题 ${b.c}-${b.num}`:`实验 ${b.c}-${b.num}`;
    b.title=b.t.replace(/^.*?★+[\s：:]*/,'');
    tasks.push(b);
  }
  if(['fig','table','math'].includes(b.k))figures.push(b);
});
const icons={
 play:'M7 4 20 12 7 20Z',pause:'M6 5h4v14H6zm8 0h4v14h-4z',
 playcircle:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8l6 4-6 4z',
 book:'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 2ZM12 6v14',
 home:'m3 10 9-7 9 7v10H3zM9 20v-7h6v7',
 file:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 12h8m-8 4h6',
 lab:'M9 3h6m-5 0v7l-6 9a1.4 1.4 0 0 0 1 2h14a1.4 1.4 0 0 0 1-2l-6-9V3M7 15h10',
 pen:'M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M17 3a2.83 2.83 0 1 1 4 4L12 16l-5 1 1-5z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',
 moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 arrow:'M3 12h17m-7-7 7 7-7 7', next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 close:'M5 5l14 14M5 19 19 5', plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 chip:'M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 4h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 db:'M3.5 6c0-4.7 17-4.7 17 0s-17 4.7-17 0Zm0 0v12c0 4.7 17 4.7 17 0V6M3.5 12c0 4.7 17 4.7 17 0',
 tool:'M21 6a6 6 0 0 1-7.5 7.5l-7 7a2.14 2.14 0 0 1-3-3l7-7A6 6 0 0 1 18 3l-4 4 3 3z',
 code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 chat:'M20 13a2 2 0 0 1-2 2H9l-5 4V5h16zM8 9h8',
 chart:'M3 3v18h18M7 16V9m5 7V5m5 11v-5',
 sliders:'M3 6h4m4 0h10M3 17h10m4 0h4M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm6 11a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 rotate:'M21 12a9 9 0 1 1-3-6.7L21 8M21 2v6h-6',
 network:'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4m-6 4v-4h12v4',
 flag:'M5 22V3c5-3 9 4 15 0v11c-6 4-10-3-15 0',
 toc:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
 mark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 check:'m4 12 5 5L20 6',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 upload:'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
 zoom:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5M7 10.5h7m-3.5-3.5v7',
 cross:'M8 3H3v5m18 0V3h-5M3 16v5h5m8 0h5v-5',
 pic:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h.1',
 target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8m-4 4V4l4-2v4h3l-3 2z',
 paths:'M7 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0zm15 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0zM7 6h9a3 3 0 0 1 0 6H8a3 3 0 0 0 0 6h9',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 star:'m12 2 3 6.6 7 1-5 5 1.2 7L12 18l-6.2 3.6L7 14.5l-5-5 7-1z',
 bulb:'M9 18c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9zM10 21h4',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-8 16-8 16 0',
 external:'M14 3h7v7m0-7L10 14m9 0v6H4V5h6',
};
const ic=(name,size=18,fill=false)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const chIcons=['book','chip','layers','db','tool','code','chat','chart','sliders','rotate','network','flag'];
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const btn=(action,name,title,arg='',cl='icon',size=19)=>`<button class="${cl}" data-do="${action}" data-v="${arg}" aria-label="${title}" title="${title}">${ic(name,size)}</button>`;
const read=i=>'#read/'+i;
const readLink=(b,text,cl='')=>`<a class="${cl}" href="${read(b.i)}">${text}</a>`;
const chapterLabel=c=>c>0&&c<11?`第 ${c} 章`:chapters[c].name;
const pageLabel=p=>`第 ${p-8} 页`;
const storageKey='agent-book-zh-v3-20261207';
const blank={notes:{},done:{},read:{},marks:{},later:{},last:null,font:18,theme:'light'};
let st=structuredClone(blank),canSave=true;
try{Object.assign(st,JSON.parse(localStorage.getItem(storageKey)||'{}'));localStorage.setItem(storageKey,JSON.stringify(st))}catch{canSave=false}
let current=0,view='',toastTimer,storeTimer,scroller,activeChapter=-1,osTop=0,dialogType='',pending='',seek='',quote='',lastHighlight=null;
const main=$('#main'),panel=$('#panel');
const lessons=motionPlayer();
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2400)}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(st));canSave=true}
  catch{if(canSave)toast('浏览器未能保存，请到我的笔记导出备份');canSave=false}
}
function saveSoon(){clearTimeout(storeTimer);storeTimer=setTimeout(save,180)}
function apply(){document.documentElement.dataset.theme=st.theme;document.documentElement.style.setProperty('--reading',st.font+'px')}
function head(){
  $('#bar').innerHTML=`<div class="wrap nav">
    <a class="brand" href="#home" aria-label="Agent 研习室首页"><svg viewBox="0 0 38 38" width="36" height="36" fill="none" aria-hidden="true"><path d="M2 8 17.5 15v19L2 26zm34 0-15.5 7v19L36 26z" fill="currentColor"/><path d="m6 5 13-4 13 4-13 6z" fill="currentColor" opacity=".78"/><path d="m7 16 6 2.8m18-2.8-6 2.8" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>Agent 研习室</a>
    <nav>${[['home','学习首页'],['read','章节阅读'],['motion','动画讲解'],['practice','实验与思考'],['notes','我的笔记']].map(([k,title])=>`<a href="#${k}" ${view===k?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
    <div class="right"><button class="searchbutton" data-do="search" aria-label="搜索全书">${ic('search',17)}<span>搜索全书</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?'⌘':'Ctrl'} K</kbd></button>
      ${btn('theme',st.theme==='dark'?'sun':'moon',st.theme==='dark'?'切换浅色':'切换深色','','icon',20)}
    </div></div>${canSave?'':'<div class="warn">浏览器未开启本地存储。离开网页前，请在「我的笔记」中导出备份。</div>'}`;
}
const byKind=k=>tasks.filter(o=>o.k===k);
function count(k){return byKind(k).filter(o=>st.done[o.i]).length}
function progress(){
  const n=Object.keys(st.read).length;
  return `<div class="status" title="阅读进度按已浏览的书内页统计，不含封面和目录 8 页"><div class="between"><h2>学习进度</h2><b>${n===318?100:Math.floor(n*100/318)}%</b></div><div class="meter"><div style="width:${n/318*100}%"></div></div>
      <div class="metrics">${[['阅读页数',n,318,'read'],['实验',count('lab'),111,'practice/lab'],['思考题',count('q'),96,'practice/q']].map(([l,x,total,key])=>`<a href="#${key}"><strong>${x}<small> / ${total}</small></strong>${l}</a>`).join('')}</div>
      ${st.last!=null?`<a class="resume" href="#read">${ic('mark',16)}<span>${chapterLabel(content[st.last].c)} · ${pageLabel(content[st.last].p)}</span>继续阅读 ${ic('next',14)}</a>`:''}
    </div>`;
}
const pathItems=content.filter(b=>b.p===12&&b.k==='li').slice(-3);
const routes=[['建立整体认识',[1,2,4,7],'layers'],['深入模型训练',[1,2,7,8],'sliders'],['维护已上线的 Agent',[7,9,8],'tool']];
function home(){
  main.innerHTML=`<div class="wrap"><section class="hero"><div class="intro"><h1>深入理解 <span>AI Agent</span></h1>
      <div class="subtitle">设计原理与工程实践</div>
      <div class="meta"><span>李博杰 著</span><i></i><span>v3.0</span><i></i><span>10 章</span><i></i><span>326 页</span><i></i><a href="#motion">20 个动画</a></div>
      <div class="actions"><a class="primary" href="#read">${st.last==null?'开始学习':'继续学习'}${ic('arrow',18)}</a><a class="secondary watch" href="#motion">${ic("playcircle",18)}动画讲解</a><button class="quiet sourcebtn" data-do="pdf" data-v="1">${ic('file',17)}查看原书</button></div></div>
      <div class="landform" role="group" aria-label="现代 Agent 的三类功能要素，点击名称阅读对应小节"><canvas id="landscape" width="625" height="333" aria-hidden="true"></canvas></div></section>
    <div class="grid"><section class="directory"><div class="between blockhead"><h2>全书目录</h2><button class="quiet" data-do="expand">展开全部 ${ic('down',15)}</button></div>
      ${chapters.map(c=>{
        const passed=new Set(c.list.map(b=>b.p));
        const complete=[...passed].every(p=>st.read[p]);
        return `<div class="chapter"><div class="chrow"><a href="${read(c.i)}"><span class="chico">${ic(chIcons[c.c],21)}</span>
        <span class="chtitle">${c.c>0&&c.c<11?`<small>${chapterLabel(c.c)}</small>`:''}${esc(c.c===11?c.t:c.name)}${complete?ic('check',17):''}</span>
        <span class="pageidx">第 ${c.p-8} 页</span></a>${btn('openchapter','down','展开或收起'+chapterLabel(c.c),c.c,'icon toggle',17)}</div>
        <div class="sections" hidden>${c.sections.map(b=>readLink(b,`<span>${esc(b.t)}</span><small>${b.p-8} 页</small>`)).join('')}</div></div>`;
      }).join('')}
    </section>
    <aside class="sidehome">${progress()}<div class="paths"><div class="between"><h2>推荐阅读路线</h2>${readLink(pathItems[0],'作者建议 '+ic('next',14),'quiet')}</div>
      ${routes.map(([title,arr,icon],i)=>`<button data-do="route" data-v="${i}">${ic(icon,19)}<span>${title}</span>${ic('next',15)}</button>`).join('')}
    </div><button class="allpics" data-do="gallery">${ic('pic',19)}全书图表与公式 ${ic('next',16)}</button>
    </aside></div>
    <footer>《深入理解 AI Agent：设计原理与工程实践》 · 李博杰 著 · v3.0 · 2026 年 12 月 7 日
    <div class="credit-actions"><button data-do="credits">来源与许可</button><button data-do="download">${ic('download',15)} 保存原版 PDF</button></div></footer></div>`;
  landscape();
}
function showCredits(){
  const notice=esc($('#attribution').textContent.trim()).replace(/https:\/\/github\.com\/[\w./-]+/g,
    url=>`<a href="${url}" class="blue" target="_blank" rel="noopener noreferrer">${url} ${ic('external',13)}</a>`);
  openPanel('来源与许可',`<p class="credit-text">${notice}</p>
    <details><summary>${ic('next',15)}Apache License 2.0 完整条款</summary>
    <pre>${esc($('#license').textContent)}</pre></details>`,'normal','credit-panel');
}
function routeDialog(j){
  const [name,steps]=routes[j],item=pathItems[j];
  openPanel(name,`<p class="routecopy">${esc(item.t.split('：').slice(1).join('：'))}</p>${steps.map(n=>readLink(chapters[n],`<span>${esc(chapters[n].t)}</span>${ic('arrow')}`,'steplink')).join('')}<p class="muted">摘自 ${readLink(item,'前言 · 如何阅读本书','blue')}</p>`);
}
function imageSrc(b){return 'data:image/webp;base64,'+$('#pic'+b.img).textContent}
function outlineHTML(c){
  return chapters.map(ch=>`<details ${ch.c===c?'open':''}><summary>${ic('next',14)}<span>${esc(ch.c===11?'后记':ch.t)}</span></summary>
  <a href="${read(ch.i)}" data-heading="${ch.i}">开篇</a>${ch.list.filter(o=>/^h[234]$/.test(o.k)).map(o=>`<a class="toc-${o.k}" data-heading="${o.i}" href="${read(o.i)}">${esc(o.t)}</a>`).join('')}</details>`).join('')
}
function stars(n){return `<span class="stars" aria-label="${n} 星难度">${ic('star',13,true).repeat(n)}</span>`}
function taskButtons(b){
 return `<div class="taskBtns" data-task="${b.i}"><button data-do="answer" data-v="${b.i}">${ic('pen',15)}${st.notes[b.i]?.text?'查看记录':b.k==='lab'?'实验记录':'写下思考'}</button>
    <button data-do="later" data-v="${b.i}" class="${st.later[b.i]?'active':''}">${ic('rotate',15)}${st.later[b.i]?'待复习':'加入复习'}</button>
    <button data-do="done" data-v="${b.i}" class="${st.done[b.i]?'active':''}">${ic('check',16)}${st.done[b.i]?'已完成':'标为完成'}</button></div>`
}
function adjacentCode(i,step){
 const a=content[i];let j=i+step;
 while(content[j]?.k==='foot')j+=step;
 const b=content[j];
 return a?.k==='code'&&b?.k==='code'&&a.p+step===b.p&&(step===1?b.y:a.y)<80?j:null
}
function inCode(i,step=1){return adjacentCode(i,step)!=null}
function codeText(i){
  while(inCode(i,-1))i=adjacentCode(i,-1);
  let code=content[i].t;
  while(inCode(i)){i=adjacentCode(i,1);code+='\n'+content[i].t}
  return code;
}
function figure(b){
 const title=b.k==='fig'?b.t:b.k==='table'?'表格':'公式';
 return `<figure><button class="enlarge" data-do="image" data-v="${b.i}" aria-label="放大${esc(title)}"><img loading="lazy" src="${imageSrc(b)}" alt="${esc(b.t)}" width="${b.w}" height="${b.h}" style="max-width:${Math.round(b.w*(b.k==='math'?1.95:2.2))}px"><span>${ic('zoom',17)}</span></button>${b.k==='fig'?`<figcaption>${esc(b.t)}</figcaption>`:''}</figure>`
}
function block(b){
  const t=b.a||esc(b.t),v=b.i;
  if(b.k==='h1')return `<h1>${t}</h1>`;
  if(/^h[234]$/.test(b.k))return `<${b.k}>${t}</${b.k}>`;
  if(b.k==='code')return `<div class="codebox"><button data-do="copy" data-v="${v}">${ic('copy',14)}${inCode(v)||inCode(v,-1)?'复制完整代码':'复制'}</button><pre><code>${esc(b.t)}</code></pre></div>`;
  if(b.img!=null)return figure(b);
  if(b.k==='lab')return `<div class="labtitle">${ic('lab',18)}${esc(b.label)} ${stars(b.stars)}</div><h4>${esc(b.title)}</h4>`;
  if(b.k==='q')return `<div class="labtitle">思考题 ${b.num} ${stars(b.stars)}</div><p>${esc(b.title)}</p>${taskButtons(b)}`;
  if(b.k==='qcont')return '<small>（上页思考题续文已并入题干）</small>';
  if(b.k==='hint')return '';
  return `<p>${t}</p>`;
}
function bookHTML(ch){
  let out='',last=null,lab=null;
  for(const b of ch.list){
    if(last?.box&&last.box!==b.box)out+='</section>';
    if(!last||last.p!==b.p){
      out+=`<button class="pageno" data-do="pdf" data-v="${b.p}" data-p="${b.p}" title="查看 PDF 第 ${b.p} 页">${ic('file',13)}${pageLabel(b.p)}</button>`
    }
    if(b.k==='lab')lab=b;
    if(b.box&&last?.box!==b.box){
      const continued=last?.box&&last.p!==b.p&&b.y<93&&b.k!=='lab'&&b.k!=='boxhead';
      if(!continued&&b.k!=='lab')lab=null;
      out+=`<section class="inset ${lab?'labbox':''}">`;
    }
    out+=`<div class="block ${b.k} ${st.notes[b.i]?'noted':''}" id="b${b.i}" data-id="${b.i}">${block(b)}</div>`;
    if(/^h[23]$/.test(b.k))out+=lessons.invite(b.i);
    if(b.box&&lab){
      const nx=content[b.i+1];
      if(nx?.box!==b.box&&!(nx?.box&&nx.p!==b.p&&nx.y<93&&!['boxhead','lab'].includes(nx.k))){
        out+=taskButtons(lab);lab=null
      }
    }
    last=b;
  }
  if(last?.box)out+='</section>';
  return out;
}
function reader(id){
  const b=content[id]||content[0],ch=chapters[b.c],prev=chapters[ch.c-1],next=chapters[ch.c+1];
  activeChapter=b.c;current=b.i;
  main.innerHTML=`<div class="readwrap wrap"><aside class="contents"><h3>全书目录</h3>${outlineHTML(b.c)}</aside>
    <section class="paper"><div class="readbar">
    <button data-do="toc" class="compact">${ic('toc')}<span>目录</span></button><span id="location"></span>
    <div class="readact">${btn('bookmark','mark','添加书签') }${btn('note','pen','记笔记')}${btn('pdf','file','对照原书')}<button class="icon typebtn" data-do="font" title="阅读字号" aria-label="阅读字号">Aa</button></div>
    <div id="scrollmeter"></div></div>
    <article>${bookHTML(ch)}
      <div class="endline"><button data-do="finish" class="secondary">${ic('check')}标记本章已读</button>
      ${ch.labs?`<a class="blue" href="#practice/lab/${ch.c}">本章练习 ${ic('next',16)}</a>`:''}</div>
      <div class="turn">${prev?readLink(prev,ic('prev',15)+' 上一章'):'<a href="#home">学习首页</a>'}${next?readLink(next,'下一章 · '+esc(next.name)+ic('next',15)):'<a href="#notes">回顾学习笔记</a>'}</div>
    </article></section></div>
    <button data-do="top" class="backtop" title="回到章首" aria-label="回到章首">${ic('up')}</button>`;
  scroller=$$('article .block');
  bookmarkPaint();
  window.scrollTo(0,0);
  if(id!==ch.i)jump(id);else seek='';
  readPosition(true)
}
function jump(i){
  const el=$('#b'+i);if(!el)return;
  const y=el.getBoundingClientRect().top+scrollY-$('.readbar').getBoundingClientRect().bottom-22;
  window.scrollTo(0,Math.max(0,y));current=i;
  if(seek&&window.CSS?.highlights){
    try{
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[],ranges=[];
      let node,str='';
      while(node=walker.nextNode()){nodes.push({node,offset:str.length});str+=node.data}
      const low=str.toLowerCase(),term=seek.toLowerCase();
      for(let p=low.indexOf(term);p>=0;p=low.indexOf(term,p+term.length)){
        const a=nodes.findLast(n=>n.offset<=p),b=nodes.findLast(n=>n.offset<p+term.length);
        const r=new Range();r.setStart(a.node,p-a.offset);r.setEnd(b.node,p+term.length-b.offset);ranges.push(r)
      }
      CSS.highlights.set('found',new Highlight(...ranges))
    }catch{}
  }else if(window.CSS?.highlights)CSS.highlights.delete('found');
  seek='';
  lastHighlight?.classList.remove('focusblock');el.classList.add('focusblock');lastHighlight=el;
  setTimeout(()=>el.classList.remove('focusblock'),1900)
}
function positionCheck(){
  if(view!=='read'||!scroller?.length)return;
  const edge=$('.readbar').getBoundingClientRect().bottom+50;
  let a=0,b=scroller.length-1;
  while(a<b){let m=Math.ceil((a+b)/2);if(scroller[m].getBoundingClientRect().top<=edge)a=m;else b=m-1}
  const bottom=innerHeight+scrollY>=document.documentElement.scrollHeight-3;
  const i=Number(scroller[bottom?scroller.length-1:a].dataset.id);
  if(i!==current){current=i;readPosition(false)}
  $('#scrollmeter').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
}
function bookmarkPaint(){
 const el=$('[data-do="bookmark"]');if(!el)return;
 const marked=st.marks[current];
 el.innerHTML=ic('mark',19,!!marked);el.classList.toggle('active',!!marked);
 el.title=marked?'取消书签':'添加书签';el.setAttribute('aria-label',el.title);
 const note=$('[data-do="note"]');
 note.classList.toggle('active',!!st.notes[current])
}
function readPosition(force){
  const b=content[current];
  if(!b||view!=='read')return;
  $('#location').textContent=chapterLabel(b.c)+' · '+pageLabel(b.p);
  bookmarkPaint();
  if(st.last!==current||force){
    st.last=current;st.read[b.p]=1;saveSoon();
    const hash=read(current);
    clearTimeout(hashTimer);
    if(location.hash!==hash)hashTimer=setTimeout(()=>{
      if(view==='read'&&location.hash.startsWith('#read')&&hash===read(current))history.replaceState(null,'',hash);
    },220);
  }
  const target=$('.contents [data-heading="'+b.hd+'"]');
  if(target&&!target.classList.contains('selected')){
    $('.contents .selected')?.classList.remove('selected');
    target.classList.add('selected');
    const toc=$('.contents'),y=target.offsetTop;
    if(y<toc.scrollTop+40||y>toc.scrollTop+toc.clientHeight-55)toc.scrollTop=y-toc.clientHeight*.35;
  }
}
function updateTask(i){
  $$('[data-task="'+i+'"]').forEach(el=>el.outerHTML=taskButtons(content[i]));
  $('#b'+i)?.classList.toggle('noted',!!st.notes[i]);
  if(view==='read')bookmarkPaint();
  if(view==='practice')filterTasks();
  if(view==='notes')renderNotes();
}
const allTasks=(kind)=>kind==='later'?tasks.filter(o=>st.later[o.i]):byKind(kind);
function options(c){
 return `<option value="0">全部章节</option>`+chapters.slice(1,-1).map(ch=>`<option value="${ch.c}" ${c===ch.c?'selected':''}>${esc(ch.t)}</option>`).join('');
}
let filters={term:'',level:0,state:'',c:0,k:'lab'};
function practice(kind='lab',c=0){
 if(!['lab','q','later'].includes(kind))kind='lab';
 filters={term:'',level:0,state:'',k:kind,c};
 main.innerHTML=`<section class="wrap library"><div class="between libtitle"><h1>实验与思考</h1><a class="quiet" href="https://github.com/bojieli/ai-agent-book" target="_blank" rel="noopener">配套代码仓库 ${ic('external',15)}</a></div>
 <div class="tabs">${[['lab','实验'],['q','思考题'],['later','待复习']].map(([k,t])=>`<a class="${k===kind?'selected':''}" href="#practice/${k}/${c}">${t} <span id="num-${k}">${allTasks(k).length}</span></a>`).join('')}</div>
 <div class="filters"><select id="chooseChapter" aria-label="按章节筛选">${options(c)}</select>
 <select id="level" aria-label="按难度筛选"><option value="0">全部难度</option><option value="1">一星 · 入门</option><option value="2">二星 · 进阶</option><option value="3">三星 · 挑战</option></select>
 <select id="state" aria-label="按完成状态筛选"><option value="">全部状态</option><option value="new">未完成</option><option value="done">已完成</option></select>
 <label class="inputbox">${ic('search',17)}<input id="tasksearch" placeholder="搜索练习" aria-label="搜索练习"></label></div>
 <div id="tasklist"></div></section>`;
 filterTasks();
}
function filterTasks(){
 const {term,level,state,c,k}=filters;
 const list=allTasks(k).filter(b=>(!c||c===b.c)&&(!level||b.stars===level)&&(!state||(state==='done')===!!st.done[b.i])&&norm(b.t+b.label).includes(norm(term)));
 $('#num-later').textContent=allTasks('later').length;
 $('#tasklist').innerHTML=`<div class="between resulttotal"><span>共 ${list.length} 项 · 已完成 ${list.filter(o=>st.done[o.i]).length} 项</span><button class="quiet" data-do="shuffle" ${list.length?'':'disabled'}>${ic('rotate',15)}随机练习</button></div>`+
 (list.map(b=>`<section class="task" data-question="${b.i}"><div class="tasklabel">${esc(b.label)} ${stars(b.stars)}<span>${pageLabel(b.p)}</span></div>
 ${readLink(b,esc(b.title),'question')}<div class="between">${taskButtons(b)}${readLink(b,(b.k==='lab'?'查看实验':'回到原文')+ic('arrow',16),'blue')}</div></section>`).join('')||empty(k==='later'&&!allTasks('later').length?'还没有待复习的练习':'没有符合条件的练习',k==='later'?'在实验或思考题旁点击「加入复习」，就能在这里集中回顾。':'试试其他章节、难度或关键词。'));
}
function empty(title,hint){return `<div class="empty">${ic('book',32)}<h3>${title}</h3><p>${hint}</p><a class="primary" href="#read">去阅读 ${ic('arrow',16)}</a></div>`}
function norm(s){return s.toLowerCase().replace(/\s+/g,'')}
function notes(kind='thought'){
  const arr=[['thought','我的笔记'],['marks','书签'],['answers','练习记录']];
  main.innerHTML=`<section class="wrap library"><div class="between libtitle"><h1>我的笔记</h1><div class="actions">
  <button class="quiet" data-do="import">${ic('upload',16)}导入</button><button class="secondary small" data-do="export">${ic('download',16)}备份与导出</button></div></div>
  <div class="tabs">${arr.map(([k,t])=>`<a href="#notes/${k}" class="${k===kind?'selected':''}">${t}</a>`).join('')}</div>
  <div class="localtip">学习进度和笔记保存在当前浏览器中。更换浏览器或移动网页文件前，请先导出备份。</div>
  <div id="notelist" data-kind="${kind}"></div></section>`;
  renderNotes()
}
function renderNotes(){
 const k=$('#notelist').dataset.kind,marks=k==='marks';
 let ordered=Object.keys(marks?st.marks:st.notes).map(Number).filter(i=>content[i]&&(marks||(k==='answers')===!!content[i].label));
 ordered.sort((a,b)=>marks?st.marks[b]-st.marks[a]:st.notes[b].date-st.notes[a].date);
 $('#notelist').innerHTML=ordered.map(i=>{
   const b=content[i],n=st.notes[i];
   return `<section class="entry"><div class="between"><a class="blue" href="${read(i)}">${chapterLabel(b.c)} · ${pageLabel(b.p)} ${b.label||''} ${ic('arrow',15)}</a>
   <div class="actions">${marks?btn('bookmark','mark','移除书签',i,'icon active'):btn('answer','pen','编辑笔记',i)+btn('delete','trash','删除笔记',i)}</div></div>
   ${readLink(b,esc(!marks&&n.quote?n.quote:b.t.slice(0,190)+(b.t.length>190?'…':'')),'excerpt')}
   ${!marks?`<div class="memo">${esc(n.text)}</div><small>${new Date(n.date).toLocaleString('zh-CN')}</small>`:''}</section>`
 }).join('')||empty(marks?'还没有书签':k==='answers'?'还没有练习记录':'还没有笔记',marks?'在阅读时点击书签图标，保存当前段落。':k==='answers'?'在「实验与思考」里写下解题思路和实验结果。':'选中正文后点击「记笔记」，把你的想法和原文保存在一起。');
}
function closePanel(){
 if(panel.open)panel.close();
 panel.innerHTML='';dialogType='';pdfSeq++;$('#tools').hidden=true;
}
function openPanel(title,html,kind='normal',cls=''){
  lessons.pause();
  dialogType=kind;
  panel.className=cls;
  panel.innerHTML=`<div class="phead between"><h2>${title}</h2>${btn('close','close','关闭')}</div><div class="pbody">${html}</div>`;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function noteDialog(i,selection=''){
  const b=content[i],n=st.notes[i],q=n?.quote||selection||'';
  quote=q;
  openPanel(b.label?`${b.label} · ${b.k==='lab'?'实验记录':'我的思考'}`:'记笔记',`<p class="muted">${chapterLabel(b.c)} · ${pageLabel(b.p)}</p><blockquote>${esc(q||b.t)}</blockquote>
  <textarea aria-label="笔记正文" id="noteText" data-v="${i}" rows="7" placeholder="${b.label?'写下思路、步骤或实验结果…':'写下你的理解和疑问…'}">${esc(n?.text||'')}</textarea>
  <div class="between notefoot"><span id="saveText" class="muted">${canSave?'输入后自动保存':'请导出备份以保存'}</span><button class="primary small" data-do="saveNote">完成</button></div>`,'note');
  $('#noteText').focus()
}
function updateNote(){
 const t=$('#noteText');if(!t)return;
 const i=+t.dataset.v;
 if(!t.value.trim())delete st.notes[i];
 else st.notes[i]={quote,text:t.value,date:Date.now()};
 save();$('#saveText').textContent=canSave?(st.notes[i]?'已保存到本机':'空白记录不保存'):'请导出备份以保存';
 updateTask(i);
}
function search(){
 openPanel('搜索全书',`<label class="inputbox wide">${ic('search',20)}<input id="query" type="search" autocomplete="off" aria-label="全文检索" placeholder="输入概念、章节、实验编号或关键词"></label>
 <div class="scoperow"><select id="scope" aria-label="搜索范围">${options(0).replace('全部章节','全书')}</select><span id="hitcount" class="muted"></span></div><div id="hits"></div>`,'search','searchpanel');
 $('#query').focus();runSearch()
}
function snippet(s,q){
  let low=s.toLowerCase(),i=low.indexOf(q.toLowerCase()),n=q.length;
  if(i<0){
    let idx=norm(s).indexOf(norm(q)),m=0;i=0;
    while(m<idx&&i<s.length){if(!/\s/.test(s[i]))m++;i++}
    n=0;m=0;while(m<norm(q).length&&i+n<s.length){if(!/\s/.test(s[i+n]))m++;n++}
  }
  return (i>38?'…':'')+esc(s.slice(Math.max(0,i-38),i))+'<mark>'+esc(s.slice(i,i+n))+'</mark>'+esc(s.slice(i+n,i+n+72))+(s.length>i+n+72?'…':'')
}
function runSearch(){
 const term=$('#query').value.trim(),c=+$('#scope').value;
 const arr=content.filter(b=>(!c||b.c===c)&&!['hint','qcont'].includes(b.k)&&(!term?b.k==='h2':norm(b.t).includes(norm(term))));
 $('#hitcount').textContent=term?`${arr.length} 处匹配`:'按小节浏览';
 if(term)arr.sort((a,b)=>(/^h|lab/.test(b.k)?1:0)-(/^h|lab/.test(a.k)?1:0));
 const cover=!c&&term&&norm('深入理解 AI Agent 设计原理与工程实践 李博杰 著 版本 v3.0 2026 年 12 月 7 日').includes(norm(term));
 if(cover)$('#hitcount').textContent=(arr.length+1)+' 处匹配';
 $('#hits').innerHTML=(cover?'<button class="hit" data-do="pdf" data-v="1"><small>封面 · 李博杰 著</small>深入理解 AI Agent：设计原理与工程实践</button>':'')+(!term?`<div class="popular">${['ReAct','Harness','KV Cache','RAG','MCP','多 Agent'].map(t=>`<button data-do="keyword" data-v="${t}">${t}</button>`).join('')}</div>`:'')+
 (arr.map(b=>`<a href="${read(b.i)}" class="hit"><small>${chapterLabel(b.c)} · ${pageLabel(b.p)}${term&&b.hd!==b.i?'　'+esc(content[b.hd].t):''}</small><div>${term?snippet(b.t,term):esc(b.t)}</div></a>`).join('')||(cover?'':'<p class="muted">没有找到匹配内容，请尝试其他关键词或搜索范围。</p>'))
}
function gallery(){
 openPanel('全书图表与公式',`<div class="filters"><select id="figch" aria-label="筛选章节">${options(0)}</select>
 <select id="figtype" aria-label="类型"><option value="fig">插图 · 115</option><option value="table">表格（含续表）· 55</option><option value="math">公式 · 16</option></select></div><div id="figlist"></div>`,'gallery','searchpanel');
 filterGallery()
}
function figureName(b){
  const prev=content[b.i-1];return b.k==='fig'?b.t:prev.k==='cap'?prev.t:(b.k==='table'?'表格 · ':'公式 · ')+content[b.hd].t
}
function filterGallery(){
 const c=+$('#figch').value,k=$('#figtype').value;
 $('#figlist').innerHTML=figures.filter(b=>(!c||c===b.c)&&b.k===k).map(b=>readLink(b,`<span>${esc(figureName(b))}</span><small>${pageLabel(b.p)}</small>`,'steplink')).join('')||'<p class="muted">本章没有此类内容。</p>'
}
function showFigure(i){
 const b=content[i];
 openPanel(esc(figureName(b)),`<div class="zoomarea"><button data-do="zoom" title="切换放大" aria-label="切换放大"><img src="${imageSrc(b)}" alt="${esc(b.t)}"></button></div><div class="between picfoot"><button class="quiet" data-do="pdf" data-v="${b.p}">${ic('file',16)}对照原书 · ${pageLabel(b.p)}</button><button class="quiet" data-do="zoom">${ic('zoom',17)} 切换缩放</button></div>`,'image','bigpanel');
}
function bytes(sel){
 const str=atob($(sel).textContent);let arr=new Uint8Array(str.length);
 for(let i=0;i<arr.length;i++)arr[i]=str.charCodeAt(i);
 return arr;
}
function saveFile(name,source,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([source],{type}));
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
const pdfLinks=JSON.parse($('#areas').textContent);
let pdfDoc=null,pdfPage=1,pdfZoom=1,pdfSeq=0,pdfHistory=[];
function pageWithLinks(canvas,target){
 const sheet=document.createElement('div');
 sheet.className='pdfsheet';sheet.style.width=target+'px';sheet.append(canvas);
 for(const [x,y,w,h,to,at] of pdfLinks[pdfPage]){
    const ext=typeof to==='string';
    const link=document.createElement(ext?'a':'button');
    Object.assign(link.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
    if(ext){link.href=to;link.rel='noopener noreferrer';link.target='_blank';link.title='访问外部链接 '+to}
    else{
      link.title='前往 PDF 第 '+to+' 页';
      link.onclick=()=>{pdfHistory.push([pdfPage,$('#pdfwrap').scrollTop]);renderPdf(to,at)}
    }
    link.setAttribute('aria-label',link.title);sheet.append(link)
 }
 return sheet
}
async function initPdf(){
 const moduleUrl=s=>URL.createObjectURL(new Blob([bytes(s)],{type:'text/javascript'}));
 if(!Promise.withResolvers)Promise.withResolvers=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j});return {promise,resolve,reject}};
 const lib=await import(moduleUrl('#pdflib'));
 lib.GlobalWorkerOptions.workerSrc=moduleUrl('#pdfworker');
 return await lib.getDocument({data:bytes('#pdfdata'),isEvalSupported:false,useSystemFonts:true}).promise;
}
function openPdf(p){
 pdfZoom=1;pdfHistory=[];
 openPanel('原书对照',`<div class="pdfbar">${btn('pageprev','prev','上一页')}<input id="pdfpage" type="number" aria-label="PDF 页码" min="1" max="326" value="${p}"><span>/ 326</span>${btn('pagenext','next','下一页')}
 <span class="pdfspace"></span>${btn('smaller','minus','缩小')}${btn('bigger','plus','放大')}${btn('download','download','保存原版 PDF')}</div>
 <div id="pdfwrap"></div><div class="between picfoot"><div class="actions"><button class="blue" data-do="pdfback" hidden>返回</button><span id="pginfo" class="muted"></span></div><button class="blue" data-do="pdfread">阅读此页正文 ${ic('arrow',16)}</button></div>`,'pdf','bigpanel pdfview');
 renderPdf(p);
}
async function renderPdf(p,at=0,previous=null){
 $('[data-do="pdfback"]').hidden=!pdfHistory.length;
 pdfPage=Math.max(1,Math.min(326,Math.floor(p)||1));const token=++pdfSeq;
 $('#pdfpage').value=pdfPage;
 $('#pginfo').textContent=pdfPage>8?'书内'+pageLabel(pdfPage):pdfPage===1?'封面':'目录';
 $('[data-do="pdfread"]').disabled=pdfPage<9;
 $('[data-do="pageprev"]').disabled=pdfPage===1;$('[data-do="pagenext"]').disabled=pdfPage===326;
 let root=$('#pdfwrap');root.innerHTML='<p>正在加载原书…</p>';
 try{
  pdfDoc??=initPdf();
  const page=await (await pdfDoc).getPage(pdfPage);
  if(token!==pdfSeq)return;
  const canvas=document.createElement('canvas'),size=page.getViewport({scale:1});
  const target=Math.min(root.clientWidth-20,850)*pdfZoom;
  const viewport=page.getViewport({scale:Math.min(4,target*2.1/size.width)});
  canvas.width=viewport.width;canvas.height=viewport.height;canvas.style.width=target+'px';
  canvas.setAttribute('aria-label','原书 PDF 第 '+pdfPage+' 页');
  await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
  if(token===pdfSeq){
   root.replaceChildren(pageWithLinks(canvas,target));
   root.scrollTo(0,previous??Math.max(0,at*canvas.clientHeight-28))
  }
 }catch(err){
   if(token!==pdfSeq)return;
   const url=URL.createObjectURL(new Blob([bytes('#pdfdata')],{type:'application/pdf'}));
   root.innerHTML=`<p>可在浏览器中打开或保存原书。</p><a class="blue" href="${url}#page=${pdfPage}" target="_blank" rel="noopener">打开 PDF ${ic('external')}</a>`;
 }
}
function exportDialog(){
 openPanel('备份与导出',`<p class="muted">备份包含阅读位置、笔记、书签、练习记录和阅读偏好。可在同一版本的学习网页中导入。</p><button class="steplink" data-do="json">导出全部记录（JSON）${ic('download')}</button><button class="steplink" data-do="markdown">导出笔记和练习（Markdown）${ic('download')}</button>`)
}
function exportText(){
 const entries=content.filter(b=>st.notes[b.i]||st.marks[b.i]||st.done[b.i]||st.later[b.i]).map(b=>{
 const n=st.notes[b.i];
 return `## ${b.label||content[b.hd].t} · ${pageLabel(b.p)}\n\n${st.marks[b.i]?'书签 ':''}${st.done[b.i]?'已完成 ':''}${st.later[b.i]?'待复习':''}\n\n> ${(n?.quote||b.t).replaceAll('\n','\n> ')}\n\n${n?.text||''}`
 });
 saveFile('Agent 学习笔记.md','# 深入理解 AI Agent · 学习笔记\n\n'+entries.join('\n\n'),'text/markdown')
}
$('#backup').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
 const raw=JSON.parse(await file.text());
 if(raw.book!==storageKey)throw Error();
 const obj=raw.data;
 for(const key of ['notes','marks','done','read','later']){
  if(!obj[key]||typeof obj[key]!=='object')throw Error();
  for(const [i,v] of Object.entries(obj[key])){
    if(!/^(\d+)$/.test(i)||!content[i]||(key==='read'&&!pages.has(+i)))throw Error();
    if(key==='notes'&&(typeof v.text!=='string'||typeof v.quote!=='string'||typeof v.date!=='number'))throw Error();
    if(key!=='notes'&&typeof v!=='number')throw Error();
  }
 }
 if(obj.last!=null&&(!Number.isInteger(obj.last)||!content[obj.last]))throw Error();
 if(!confirm('将备份和当前记录合并。同一段的笔记保留较新的版本，并恢复备份中的阅读位置。继续吗？'))return;
 for(const key of ['marks','done','read','later'])Object.assign(st[key],obj[key]);
 for(const [i,n] of Object.entries(obj.notes))if(!st.notes[i]||n.date>st.notes[i].date)st.notes[i]=n;
 if(obj.last!=null)st.last=obj.last;
 lessons.restore(obj);
 if(['light','dark'].includes(obj.theme))st.theme=obj.theme;
 if([15,16,17,18,19,20,21,22,23,24].includes(obj.font))st.font=obj.font;
 save();apply();render();toast('已合并学习记录')
 }catch{toast('无法读取，请选择本学习版导出的 JSON 备份')}
};
async function copy(i){
 const text=codeText(i);
 try{await navigator.clipboard.writeText(text);toast('代码已复制')}
 catch{
 const ta=document.createElement('textarea');ta.value=text;document.body.append(ta);ta.select();
 if(document.execCommand('copy'))toast('代码已复制');else openPanel('复制代码',`<textarea readonly rows="10">${esc(text)}</textarea>`);ta.remove()
 }
}
function fontPanel(){
 openPanel('阅读字号',`<div class="fontline">${btn('fontdown','minus','缩小字号')}<span id="fontnum">${st.font} px</span>${btn('fontup','plus','增大字号')}</div><p class="sample">Agent = LLM + 上下文 + 工具</p>`)
}
function chosen(){
 const sel=getSelection();const node=sel?.anchorNode;
 const anchor=node?.nodeType===3?node.parentElement:node;
 return [anchor?.closest('.block'),sel?.toString().trim()||'']
}
function selectionTools(){
 const el=$('#tools');el.hidden=true;if(panel.open||view!=='read')return;
 let [b,s]=chosen();
 if(!b||!s)return;
 const r=getSelection().getRangeAt(0).getBoundingClientRect();
 el.innerHTML=`<button data-do="selection" data-v="${b.dataset.id}">${ic('pen',15)}记笔记</button><button data-do="lookup">${ic('search',15)}搜索</button>`;
 el.dataset.text=s;
 el.style.left=Math.max(8,Math.min(innerWidth-180,r.left+r.width/2-86))+'px';
 el.style.top=Math.max(8,Math.min(innerHeight-60,r.top>148?r.top-48:r.bottom+10))+'px';el.hidden=false;
}
document.addEventListener('mouseup',e=>{if(!e.target.closest('#tools'))setTimeout(selectionTools,15)});
document.addEventListener('touchend',e=>{if(!e.target.closest('#tools'))setTimeout(selectionTools,180)});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search();return}
 if(e.key==='Escape'&&!panel.open)$('#tools').hidden=true;
 if(e.key==='Enter'&&e.target.id==='query')$('#hits .hit')?.click();
 if(e.key==='Enter'&&e.target.id==='pdfpage')e.target.blur();
 if(e.target.matches('input,textarea,select'))return;
 if(dialogType==='pdf'&&['ArrowLeft','ArrowRight'].includes(e.key))renderPdf(pdfPage+(e.key==='ArrowLeft'?-1:1));
 if(!panel.open&&e.key==='/'){e.preventDefault();search()}
});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='noteText')updateNote();
 if(t.id==='query')runSearch();
 if(t.id==='tasksearch'){filters.term=t.value;filterTasks()}
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='scope')runSearch();
 if(t.id==='pdfpage')renderPdf(+t.value);
 if(t.id==='level'||t.id==='state'||t.id==='chooseChapter'){
    filters.c=+$('#chooseChapter').value;filters.level=+$('#level').value;filters.state=$('#state').value;
    $$('.tabs a').forEach(a=>a.hash=a.hash.split('/').slice(0,2).join('/')+'/'+filters.c);
    history.replaceState(null,'','#practice/'+filters.k+'/'+filters.c);filterTasks()
 }
 if(t.id==='figch'||t.id==='figtype')filterGallery();
});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
panel.oncancel=e=>{e.preventDefault();closePanel()};
function toggleSet(key,i){
 const obj=st[key];if(obj[i])delete obj[i];else obj[i]=Date.now();save();
}
function chapterOpen(index,show){
 const row=$$('.chapter')[index],body=row.querySelector('.sections');
 body.hidden=!show;row.querySelector('.toggle').setAttribute('aria-expanded',show);
 const all=$$('.sections[hidden]').length===0;
 $('[data-do="expand"]').innerHTML=(all?'收起全部 ':'展开全部 ')+ic(all?'up':'down',15)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.metaKey&&!e.ctrlKey){
   if(dialogType==='search')seek=$('#query').value.trim();
   e.preventDefault();go(a.getAttribute('href'));return
 }
 const el=e.target.closest('[data-do]');if(!el){
   const b=e.target.closest('.noted');
   if(b&&!getSelection().toString()&&!e.target.closest('a,button'))noteDialog(+b.dataset.id);
   return
 }
 let v=el.dataset.v,i=v===''||v==null?current:Number(v);
 switch(el.dataset.do){
  case 'inline-motion':lessons.inline(el,i);break;
  case 'close':closePanel();break;
  case 'credits':showCredits();break;
  case 'theme':st.theme=st.theme==='light'?'dark':'light';save();apply();head();landscape();break;
  case 'search':search();break;
  case 'keyword':$('#query').value=v;runSearch();$('#query').focus();break;
  case 'openchapter':chapterOpen(i,el.getAttribute('aria-expanded')!=='true');break;
  case 'expand':{const show=!!$('.sections[hidden]');chapters.forEach(c=>chapterOpen(c.c,show));break}
  case 'route':routeDialog(i);break;
  case 'gallery':gallery();break;
  case 'image':showFigure(i);break;
  case 'zoom':$('.zoomarea').classList.toggle('full');break;
  case 'pdf':openPdf(v?i:content[current].p);break;
  case 'pdfback':{const [page,scroll]=pdfHistory.pop();renderPdf(page,0,scroll);break}
  case 'pdfread':go(read(pages.get(pdfPage)));break;
  case 'pageprev':renderPdf(pdfPage-1);break;
  case 'pagenext':renderPdf(pdfPage+1);break;
  case 'bigger':pdfZoom=Math.min(3,pdfZoom+.25);renderPdf(pdfPage);break;
  case 'smaller':pdfZoom=Math.max(.5,pdfZoom-.25);renderPdf(pdfPage);break;
  case 'download':saveFile('AI-Agents-in-Depth-zh-CN.pdf',bytes('#pdfdata'),'application/pdf');break;
  case 'bookmark':toggleSet('marks',i);if(view==='read')bookmarkPaint();if(view==='notes')renderNotes();toast(st.marks[i]?'书签已添加':'书签已移除');break;
  case 'answer':case 'note':noteDialog(i);break;
  case 'selection':noteDialog(i,$('#tools').dataset.text);getSelection().removeAllRanges();break;
  case 'lookup':search();$('#query').value=$('#tools').dataset.text;runSearch();break;
  case 'saveNote':updateNote();closePanel();toast(canSave?'已保存':'请导出备份');break;
  case 'delete':if(confirm('删除这条记录？')){delete st.notes[i];save();renderNotes()}break;
  case 'later':case 'done':toggleSet(el.dataset.do,i);updateTask(i);break;
  case 'shuffle':{const arr=$$('[data-question]');if(arr.length)go(read(+arr[Math.floor(Math.random()*arr.length)].dataset.question));break}
  case 'font':fontPanel();break;
  case 'fontup':case 'fontdown':st.font=Math.min(24,Math.max(15,st.font+(el.dataset.do==='fontup'?1:-1)));apply();save();$('#fontnum').textContent=st.font+' px';jump(current);break;
  case 'toc':openPanel('全书目录',outlineHTML(activeChapter),'toc','tocdialog');break;
  case 'top':window.scrollTo({top:0,behavior:'smooth'});break;
  case 'copy':copy(i);break;
  case 'finish':chapters[activeChapter].list.forEach(b=>st.read[b.p]=1);save();el.innerHTML=ic('check')+'本章已读';toast('本章已标记为已读');break;
  case 'export':exportDialog();break;
  case 'json':saveFile('Agent 学习备份.json',JSON.stringify({book:storageKey,data:st}),'application/json');break;
  case 'markdown':exportText();break;
  case 'import':$('#backup').click();break;
 }
});
let resized,hashTimer,raf=false;
window.addEventListener('resize',()=>{
 clearTimeout(resized);
 resized=setTimeout(()=>{
   if(view==='read'&&!panel.open&&current!==chapters[activeChapter].i&&innerWidth!==lastWidth)jump(current);
   if(view==='home')landscape();
   lastWidth=innerWidth;
 },150)
});
let lastWidth=innerWidth;
window.addEventListener('scroll',()=>{
 $('#tools').hidden=true;
 if(!raf&&view==='read'){raf=true;requestAnimationFrame(()=>{raf=false;positionCheck()})}
},{passive:true});
function go(hash){
 clearTimeout(hashTimer);
 if(panel.open)closePanel();
 if(location.hash===hash)render();
 else location.hash=hash;
}
function render(){
 lessons.dispose();
 clearTimeout(hashTimer);
 if(window.CSS?.highlights)CSS.highlights.delete('found');
 const [key,arg,c]=location.hash.slice(1).split('/');
 if(panel.open)closePanel();$('#tools').hidden=true;
 view=['read','motion','practice','notes'].includes(key)?key:'home';
 head();window.scrollTo(0,0);
 if(view==='read'){
  const id=arg!==undefined&&content[Number(arg)]?Number(arg):(st.last??0);
  reader(id);
 }else if(view==='practice')practice(arg,Number(c)||0);
 else if(view==='notes')notes(arg);else if(view==='motion')lessons.room(arg);else home();
 if(view!=='read'){scroller=[];activeChapter=-1}
 document.title=(view==='read'?chapters[activeChapter].t+' · ':'')+'深入理解 AI Agent · 学习版'
}
history.scrollRestoration='manual';window.addEventListener('hashchange',render);
window.addEventListener('pagehide',save);apply();render();
