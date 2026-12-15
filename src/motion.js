// Only the current lesson owns a frame clock. Diagram coordinates use a 540 × 240 viewBox.
function motionPlayer(){
  const ink='var(--txt)',blue='var(--blue)',soft='var(--tint)',paper='var(--paper)',muted='var(--muted2)',line='var(--edge)',green='var(--good)',red='var(--bad)';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>.5-Math.cos(Math.PI*clamp(t))*.5;
  const lerp=(a,b,t)=>a+(b-a)*t;
  const text=(x,y,t,size=16,col=ink,weight=510,align='middle')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="${align}" fill="${col}" font-weight="${weight}" dy=".34em">${esc(t)}</text>`;
  const rect=(x,y,w,h,fill=paper,stroke=line,r=9,sw=1.15)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circle=(x,y,r,fill=blue,stroke='none',sw=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const path=(d,col=line,w=1.8,dash='',fill='none')=>`<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}" stroke-dasharray="${dash||'none'}"/>`;
  const seg=(x,y,X,Y,col=line,w=1.5,dash='')=>path(`M${x} ${y}L${X} ${Y}`,col,w,dash);
  const group=(s,a=1,x=0,y=0)=>`<g opacity="${clamp(a)}" transform="translate(${x},${y})">${s}</g>`;
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const pulse=(x,y,col=blue)=>circle(x,y,10,col+'','none').replace('<circle','<circle opacity=".16"')+circle(x,y,5.5,col,paper,1.7);
  function wire(x,y,X,Y,t,color=blue){
    const a=Math.atan2(Y-y,X-x),dx=Math.cos(a),dy=Math.sin(a),q=clamp(t);
    return seg(x,y,X,Y,line,1.5,'4 4')+seg(x,y,lerp(x,X,q),lerp(y,Y,q),color,2.4)+
      path(`M${X-7*dx+4*dy} ${Y-7*dy-4*dx}L${X} ${Y}L${X-7*dx-4*dy} ${Y-7*dy+4*dx}`,q>=.97?color:line,2)+
      (q>0&&q<.99?pulse(lerp(x,X,q),lerp(y,Y,q),color):'')
  }
  function box(x,y,w,h,title,sub='',color=ink,focus=false){
    return rect(x-w/2,y-h/2,w,h,focus?soft:paper,focus?color:line,9,focus?1.8:1.15)+
     text(x,y-(sub?11:0),title,16,color,620)+(sub?text(x,y+12,sub,14,muted):'');
  }
  function band(str,color=blue,y=213){
    return rect(22,y-17,496,34,paper,line,8)+text(270,y,str,15.5,color,590);
  }
  const pct=n=>n>0&&n<.001?'<0.1%':n>.999&&n<1?'>99.9%':(n*100).toFixed(1).replace(/\.0$/,'')+'%';
  function graphTools(){return {ink,blue,soft,paper,muted,line,green,red,clamp,ease,lerp,text,rect,circle,path,seg,group,seq,pulse,wire,box,band,pct}}
  const list=motionCatalog(graphTools());
  const byId=new Map();
  for(const [n,item] of list.entries()){
    item.n=n;item.src=content[item.id];item.c=item.src.c;byId.set(item.id,item)
  }
  const watched=()=>list.filter(l=>st.watched?.[l.id]).length;
  function restore(obj){
    for(const l of list)if(obj.watched?.[l.id]===true)(st.watched??={})[l.id]=true;
    if(list.some(l=>l.key===obj.lesson))st.lesson=obj.lesson
  }
  function invite(id){
    const l=byId.get(id);
    return l?`<div class="lesson-slot"><button type="button" class="lesson-invite" aria-expanded="false" data-do="inline-motion" data-v="${id}">${ic('playcircle',23)}<span>动画讲解</span><b>${esc(l.name)}</b>${ic('down',16)}</button><div class="inside" hidden></div></div>`:''
  }
  let player=null;
  function dispose(){
    if(!player)return;
    const p=player;player=null;
    if(p.zoom)closeZoom(p);
    p.observer?.disconnect();cancelAnimationFrame(p.raf);
    p.node.onclick=p.node.oninput=p.node.onkeydown=null;
    if(p.inline){
      p.node.previousElementSibling?.setAttribute('aria-expanded','false');
      p.node.replaceChildren();p.node.hidden=true;
    }
  }
  function pause(){
    if(player){player.playing=false;cancelAnimationFrame(player.raf);paintControls(player)}
  }
  function inline(btn,id){
    const slot=btn.nextElementSibling,l=byId.get(id),active=player?.node===slot;
    dispose();if(active||!l)return;
    btn.setAttribute('aria-expanded','true');slot.hidden=false;
    mount(slot,l,true);
    const top=btn.getBoundingClientRect().top-$('.readbar').getBoundingClientRect().bottom-8;
    if(Math.abs(top)>8)window.scrollBy(0,top)
  }
  function room(key){
    const l=list.find(x=>x.key===(key||st.lesson))||list[0];
    main.innerHTML=`<div class="wrap studio">
      <aside class="syllabus"><div class="between"><h1>动画讲解</h1><span class="seen-total">${watched()} / ${list.length} 已看</span></div>
        <div class="lesson-index">${chapters.slice(1,-1).map(ch=>`<div class="index-chapter">${esc(ch.t)}</div>${list.filter(t=>t.c===ch.c).map(t=>`<a href="#motion/${t.key}" data-lesson="${t.id}" ${t===l?'aria-current="true"':''}>${ic(st.watched?.[t.id]?'check':'playcircle',16)}<span>${esc(t.name)}</span></a>`).join('')}`).join('')}</div>
      </aside>
      <section class="screen">
        <div class="phonepick"><select aria-label="选择动画讲解" data-motion-select>${list.map((t,n)=>`<option value="${t.key}" ${t===l?'selected':''}>${n+1}. ${esc(t.name)}</option>`).join('')}</select><span class="seen-total">${watched()} / 20 已看</span></div>
        <div class="lesson-heading"><h2>${esc(l.name)}</h2><a class="blue" href="${read(l.id)}">原文 ${esc(l.src.t.split(' ')[0])} ${ic('arrow',16)}</a></div>
        <div class="stage-player"></div>
        <div class="lesson-end">${l.n?`<a href="#motion/${list[l.n-1].key}">${ic('prev',15)} 上一讲</a>`:'<a href="#home">学习首页</a>'}
          ${l.n<list.length-1?`<a class="blue" href="#motion/${list[l.n+1].key}">下一讲 · ${esc(list[l.n+1].name)} ${ic('next',15)}</a>`:'<a class="blue" href="#practice">开始练习 '+ic('arrow',16)+'</a>'}</div>
      </section></div>`;
    const active=$('.lesson-index [aria-current]'),index=$('.lesson-index');
    if(active)index.scrollTop=Math.max(0,active.offsetTop-index.clientHeight*.45);
    $('[data-motion-select]').onchange=e=>go('#motion/'+e.target.value);
    mount($('.stage-player'),l,false)
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const stepMs=6800;
  function mount(node,l,inline){
    const p=player={node,l,inline,x:l.params.map(a=>a[1]),pos:0,speed:1,playing:false,raf:0,seenStep:-1,oldFrame:0,oldTime:0};
    st.lesson=l.key;saveSoon();
    node.innerHTML=`<div class="motion" tabindex="0" role="region" aria-label="${esc(l.name)}动画演示">
      <div class="parameters">${l.params.map(([title,value,options,max,step=1,unit=''],i)=>Array.isArray(options)?
        `<div class="switchset"><span>${title}</span><div role="group" aria-label="${title}">${options.map((t,j)=>`<button data-option="${i}" data-index="${j}" aria-pressed="${j===value}">${esc(t)}</button>`).join('')}</div></div>`:
        `<label class="variable"><span>${title}</span><input aria-label="${title}" data-param="${i}" type="range" min="${options}" max="${max}" step="${step}" value="${value}"><output>${value}${unit}</output></label>`).join('')}</div>
      <div class="m-visual"><svg class="board" viewBox="0 0 540 240" role="img" aria-label="${esc(l.name)}"></svg></div>
      <div class="explain" aria-live="polite" aria-atomic="true"></div>
      <div class="scrub"><input aria-label="动画播放进度" type="range" min="0" max="4000" step="1" value="0" data-scrub></div>
      <div class="transport">
        <button type="button" class="playkey" data-act="play"></button>
        <button type="button" data-act="prev" aria-label="上一步">${ic('prev',17)}上一步</button>
        <button type="button" data-act="next" aria-label="下一步">下一步${ic('next',17)}</button>
        <select data-speed aria-label="播放速度"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>
        <button class="zoomboard" data-act="zoom" aria-label="放大演示" title="放大演示">${ic('zoom',17)}</button>
        <button class="rewind" data-act="reset" aria-label="从头重播" title="从头重播">${ic('rotate',17)}</button>
      </div>
      </div>
      <div class="origin">辅助讲解 · 示意数据与流程${inline?`<a href="#motion/${l.key}">打开动画目录 ${ic('arrow',14)}</a>`:`<span>${chapterLabel(l.c)} · 书内第 ${l.src.p-8} 页</span>`}</div>
      <div class="probe"><div class="probe-q">${ic('bulb',19)}<span>${esc(l.quiz[0])}</span></div><div class="answers">${l.quiz[1].map((o,i)=>`<button data-choice="${i}">${esc(o)}</button>`).join('')}</div><div class="verdict" role="status"></div></div>`;
    const get=s=>node.querySelector(s);
    p.board=get('.board');p.text=get('.explain');p.slider=get('[data-scrub]');p.play=get('[data-act=play]');
    node.onclick=e=>{
      const t=e.target.closest('button');if(!t||player!==p)return;
      const {act,choice,option,index}=t.dataset;
      if(choice!=null){
        pause();
        const pass=+choice===l.quiz[2];
        node.querySelectorAll('[data-choice]').forEach(b=>b.classList.remove('wrong','right'));
        t.classList.add(pass?'right':'wrong');get('.verdict').textContent=(pass?'答对了。':'再想一想。')+l.quiz[3];
      }else if(option!=null){
        p.x[+option]=+index;
        node.querySelectorAll('[data-option="'+option+'"]').forEach(b=>b.setAttribute('aria-pressed',b===t));
        showChange(p);
      }else action(p,act)
    };
    node.oninput=e=>{
      const t=e.target;
      if(player!==p)return;
      if(t.hasAttribute('data-scrub')){pause();p.pos=+t.value/1000;draw(p,true)}
      if(t.hasAttribute('data-param')){
        const i=+t.dataset.param;p.x[i]=+t.value;
        t.nextElementSibling.textContent=t.value+(l.params[i][5]||'');
        showChange(p)
      }
      if(t.hasAttribute('data-speed'))p.speed=+t.value;
    };
    node.onkeydown=e=>{
      if(e.target.matches('input,select,button,a'))return;
      const act=({' ':'play','ArrowLeft':'prev','ArrowRight':'next'})[e.key];
      if(act){e.preventDefault();action(p,act)}
    };
    p.observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&player===p&&p.playing)pause()});
    p.observer.observe(get('.motion'));
    draw(p,true);if(!reduce.matches)play(p)
  }
  function showChange(p){
    // Changing inputs compares the two outcomes at the same point in time.
    // Preserve the current playback step, including when using reduced motion.
    draw(p,true)
  }
  function closeZoom(p){
    if(!p.zoom)return;
    const {dialog,anchor}=p.zoom;p.zoom=null;
    dialog.close();anchor.replaceWith(p.node);dialog.remove();
    const btn=p.node.querySelector('.zoomboard');
    btn.setAttribute('aria-label','放大演示');btn.title='放大演示';btn.innerHTML=ic('zoom',17);
    btn.focus({preventScroll:true})
  }
  function zoom(p){
    if(p.zoom){closeZoom(p);return}
    const dialog=document.createElement('dialog'),anchor=document.createElement('div');
    dialog.className='stage-focus';
    dialog.innerHTML='<div class="focus-header"><strong>'+esc(p.l.name)+'</strong><button class="icon" aria-label="关闭放大演示">'+ic('close',20)+'</button></div><small>左右滑动查看完整画面</small>';
    dialog.setAttribute('aria-label',p.l.name);
    anchor.style.height=p.node.offsetHeight+'px';
    p.node.replaceWith(anchor);dialog.appendChild(p.node);document.body.append(dialog);
    p.zoom={dialog,anchor};
    const btn=p.node.querySelector('.zoomboard');
    btn.setAttribute('aria-label','恢复原尺寸');btn.title='恢复原尺寸';btn.innerHTML=ic('minus',17);
    dialog.querySelector('button').onclick=()=>closeZoom(p);
    dialog.oncancel=e=>{e.preventDefault();closeZoom(p)};
    dialog.showModal();
    p.node.querySelector('.m-visual').scrollLeft=0;
  }
  function action(p,act){
    if(act==='zoom'){zoom(p);return}
    if(act==='play'){p.playing?pause():play(p);return}
    if(act==='reset'){p.pos=0;draw(p,true);play(p);return}
    pause();
    if(act==='prev')p.pos=Math.max(0,Math.min(3,Math.floor(p.pos))-1)+.94;
    if(act==='next')p.pos=Math.min(4,Math.floor(p.pos)+1.94);
    draw(p,true)
  }
  function paintControls(p){
    const title=p.playing?'暂停':p.pos===4?'重播':'播放';
    p.play.innerHTML=ic(p.playing?'pause':p.pos===4?'rotate':'play',15,p.pos!==4)+title;
    p.play.setAttribute('aria-label',title);
    p.node.querySelector('[data-act=prev]').disabled=p.pos<1;
    p.node.querySelector('[data-act=next]').disabled=p.pos>=3;
  }
  function draw(p,force=false){
    const s=Math.min(3,Math.floor(p.pos)),r=p.pos-s;
    const mark=force||p.seenStep!==s;
    if(mark){
      const [title,desc]=p.l.steps(p.x)[s];
      p.text.innerHTML=`<div><b>${s+1} / 4</b><strong>${esc(title)}</strong></div><p>${esc(desc)}</p>`;
      p.board.setAttribute('aria-label',title+'。'+desc);
      p.seenStep=s;
      paintControls(p)
    }
    if(mark||(!reduce.matches&&r<.84)){
      const progress=reduce.matches?1:clamp(r/.8);
      p.board.innerHTML=p.l.paint(p.x,s,progress)
    }
    if(mark)p.slider.setAttribute('aria-valuetext','第 '+(s+1)+' 步，共 4 步');
    p.slider.value=Math.round(p.pos*1000);
    p.slider.style.setProperty('--fraction',p.pos*25+'%');
    if(p.pos>=3.9&&!st.watched?.[p.l.id]){
      (st.watched??={})[p.l.id]=true;saveSoon();
      $$('.seen-total').forEach(x=>x.textContent=watched()+' / '+list.length+' 已看');
      const icon=$('[data-lesson="'+p.l.id+'"] svg');if(icon)icon.outerHTML=ic('check',16)
    }
  }
  function play(p){
    if(p.pos>=4)p.pos=0;
    cancelAnimationFrame(p.raf);p.playing=true;p.oldTime=performance.now();draw(p,true);
    function frame(now){
      if(player!==p||!p.playing)return;
      if(now-p.oldTime>=32){
        p.pos=Math.min(4,p.pos+Math.min(now-p.oldTime,150)*p.speed/stepMs);
        p.oldTime=now;draw(p);
        if(p.pos>=4){pause();return}
      }
      p.raf=requestAnimationFrame(frame)
    }
    p.raf=requestAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  reduce.addEventListener?.('change',()=>{if(player){pause();draw(player,true)}});
  return {room,invite,dispose,inline,pause,restore}
}
