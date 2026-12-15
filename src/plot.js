function landscape(){
  const canvas=document.querySelector('#landscape');
  if(!canvas)return;
  const dpr=Math.max(2,Math.min(3,devicePixelRatio||1));
  const w=625,h=333;
  canvas.width=w*dpr;canvas.height=h*dpr;
  const c=canvas.getContext('2d');
  c.scale(dpr,dpr);
  const dark=document.documentElement.dataset.theme==='dark';
  const rgb=dark?'132,169,255':'25,77,235';
  const ink=alpha=>'rgba('+rgb+','+alpha+')';
  const bg=dark?'#11151f':'#fff';
  const {sin,cos,exp,PI}=Math;
  function line(points,col,weight,dashes=[]){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=weight;c.setLineDash(dashes);c.stroke();
  }
  function dot([x,y],r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
  const hill=(u,v,x,y,sx,sy)=>exp(-((u-x)**2/sx**2+(v-y)**2/sy**2));
  const xy=(u,v,bare=false)=>{
    const wave= 157*hill(u,v,.48,.32,.168,.267) + 99*hill(u,v,.797,.545,.163,.248)
       + 93*hill(u,v,.229,.652,.139,.245) + 38*hill(u,v,.506,.77,.25,.172)
       + 9*sin(11*u+3*v)*sin(v*7-4*u)+6*sin(18*u+4*v);
    return [164+441*u-150*v,130+53*u+119*v-(bare?0:wave)];
  }
  const corners=[xy(-.03,0,true),xy(1.02,0,true),xy(1.02,1,true),xy(-.03,1,true)];
  line([...corners,corners[0]],ink(.35),.8,[3,4]);
  for(let i=0;i<=34;i++)for(let j=0;j<=13;j++){
    const [x,y]=xy(i/34,j/13,true);dot([x,y+6],.84,ink(.19));
  }
  function cross([x,y]){
    line([[x-4,y],[x+4,y]],ink(.6),1);
    line([[x,y-4],[x,y+4]],ink(.6),1);
  }
  corners.forEach(cross);
  const n=155,m=78;
  let last;
  for(let j=0;j<=m;j++){
    const v=j/m;
    const pts=Array.from({length:n+1},(_,i)=>xy(i/n,v));
    if(last){
      c.beginPath();[...pts,...last.slice().reverse()].forEach(([x,y])=>c.lineTo(x,y));c.closePath();
      c.fillStyle=bg;c.fill();
      for(let i=0;i<=n;i+=2){
        line([last[i],pts[i]],ink(.14),.51);
      }
    }
    line(pts,ink(.35),.55);
    for(let i=0;i<=n;i++){
      const u=i/n;
      const edge=Math.min(1,Math.min(1-u+.02,u+.04,v+.09,1-v+.07)*5);
      const z=(xy(u,v,true)[1]-pts[i][1])/165;
      dot(pts[i],.51+edge*.37+z*.26,ink((.38+.54*edge)+z*.06));
    }
    last=pts;
  }
  document.querySelectorAll('.topic').forEach(el=>el.remove());
  function label(u,v,s,dx,dy,prefix){
    const [x,y]=xy(u,v);
    const x1=x+dx,y1=y+dy;
    line([[x,y],[x,y1],[x1,y1]],ink(.83),1,[3.2,3]);
    dot([x,y],6,ink(.2));dot([x,y],4.5,bg);dot([x,y],3.4,ink(1));
    const href=read(outline.find(b=>b.t.startsWith(prefix+' ')).i);
    const el=document.createElement('a');
    el.className='topic'+(dx<0?' reverse':'');el.href=href;
    el.style.left=x1/w*100+'%';el.style.top=y1/h*100+'%';
    el.innerHTML=s+ic('next',13);el.title='阅读 '+s+' 小节';
    canvas.parentElement.append(el)
  }
  label(.23,.61,'上下文',-26,-60,'1.1.4');
  label(.484,.29,'LLM',28,-26,'1.1.3');
  label(.799,.52,'工具',28,-51,'1.1.2');
}
