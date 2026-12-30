'use strict';
// All panes share a zoom and a focus point (fractions of the detail or full picture).
// The source rectangle itself is registered separately for each illustration.
function makeViewer({short, artists, arrow}) {

  const byId=id=>document.getElementById(id);
  const dialog=byId('viewer'), viewport=byId('viewport'), tabs=byId('variants');
  const fingers=new Map();
  let work, part, current, order, update, panes, motion, previousTap;
  let z=1, u=.5, v=.5;
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  const fit=()=>{z=1;u=v=.5;paint()};
  function bounds(size,visible){
    const l=Math.min(.5,visible/(2*size));
    return [l,1-l];
  }
  function paint(){
    if (!dialog.open || !panes.length) return;
    for(const p of panes) {
      const {clientWidth:w,clientHeight:h}=p.el;
      if(!w||!h)return;
      const a=Math.min(w,h*p.ratio)*z, b=a/p.ratio;
      p.width=a;p.height=b;
      p.cx=clamp(u,...bounds(a,w));p.cy=clamp(v,...bounds(b,h));
      Object.assign(p.window.style,{width:a+'px',height:b+'px',
        transform:'translate3d('+(w/2-p.cx*a)+'px,'+(h/2-p.cy*b)+'px,0)'});
    }
    viewport.classList.toggle('movable',z>1);
    byId('zoom-value').textContent=Math.round(z*100)+'%';
    byId('minus').disabled=z<=1;
    byId('plus').disabled=z>=6;
  }
  function render(){
    fingers.clear();motion=null;previousTap=null;
    const topic=work.topics[part];
    viewport.classList.toggle('wide-details',current===-1 && (part!==0 || work.id==='dragon'));
    byId('lens-title').textContent=work.title;
    byId('lens-part').textContent=topic.label;
    [...tabs.children].forEach(t=>t.setAttribute('aria-pressed',String(current===Number(t.dataset.value))));
    viewport.replaceChildren();
    panes=(current===-1?order:[current]).map(i=>{
      const pic=work.pics[i], single=pic.artist==='original';
      const [x,y,w]=topic.windows?topic.windows[i]:[0,0,pic.w];
      const ratio=topic.windows?topic.ratio||1:pic.w/pic.h;
      const col=document.createElement('div');
      col.className='panel';
      const cap=document.createElement('b');
      cap.textContent=single?'小画家原画':short(pic)+'风格 · AI';
      cap.style.color=artists[pic.artist][1];
      const el=document.createElement('div');
      el.className='pane';
      const win=document.createElement('div');
      win.className='aperture';
      const img=new Image();
      img.draggable=false;img.src=pic.src;img.alt=topic.notes[i];
      Object.assign(img.style,{left:(-100*x/w)+'%',top:(-100*y*ratio/w)+'%',width:100*pic.w/w+'%'});
      win.append(img);el.append(win);col.append(cap,el);viewport.append(col);
      return {el,window:win,ratio};
    });
    paint();
  }
  function focus(next){
    current=next;
    render();
  }
  function changePart(delta){
    part=(part+delta+work.topics.length)%work.topics.length;
    z=1;u=v=.5;render();update(part);
  }
  function zoom(value, p=panes[0], x=0, y=0) {
    const target=clamp(value,1,6);
    if (target===1) return fit();
    u=p.cx+x*(1-z/target)/p.width;
    v=p.cy+y*(1-z/target)/p.height;
    z=target;paint();
  }
  const which=target=>panes.find(p=>p.el.contains(target));
  function mid(p){
    const pts=Array.from(fingers.values()), a=pts[0],b=pts[1]||a;
    const r=p.el.getBoundingClientRect();
    return {x:(a.x+b.x-r.width)/2-r.left, y:(a.y+b.y-r.height)/2-r.top,
      d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function begin(p){
    const m=mid(p);
    motion={p,m,z,x:p.cx+m.x/p.width,y:p.cy+m.y/p.height,w:p.width,h:p.height,dragged:fingers.size>1};
  }
  viewport.onpointerdown=e=>{
    const p=which(e.target);
    if(!p || e.button!==0 || fingers.size>=2)return;
    viewport.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    begin(motion?.p||p);
  };
  viewport.onpointermove=e=>{
    if(!motion||!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const {p,m,x,y,w,h,z:start}=motion, now=mid(p);
    if(!motion.dragged && Math.hypot(m.x-now.x,m.y-now.y)<5)return;
    motion.dragged=true;
    z=clamp(start*now.d/m.d,1,6);
    u=x-now.x*start/(w*z);
    v=y-now.y*start/(h*z);
    paint();
  };
  function end(e){
    if(!motion||!fingers.has(e.pointerId))return;
    const {p,m,dragged}=motion;
    fingers.delete(e.pointerId);
    if(fingers.size){begin(p);motion.dragged=true;return}
    motion=null;
    if(dragged||e.type!=='pointerup'){previousTap=null;return}
    const now=performance.now();
    if(previousTap&&previousTap.p===p&&now-previousTap.time<340&&Math.hypot(m.x-previousTap.x,m.y-previousTap.y)<32){
      zoom(z>1?1:2.5,p,m.x,m.y);previousTap=null;
    }else previousTap={p,time:now,x:m.x,y:m.y};
  }
  viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=end;
  viewport.addEventListener('wheel',e=>{
    const p=which(e.target);if(!p)return;
    e.preventDefault();
    const r=p.el.getBoundingClientRect();
    zoom(z*Math.exp(-e.deltaY*.002),p,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
  },{passive:false});
  byId('part-prev').innerHTML=byId('part-next').innerHTML=arrow;
  byId('part-prev').onclick=()=>changePart(-1);
  byId('part-next').onclick=()=>changePart(1);
  byId('zoom-value').onclick=fit;
  byId('plus').onclick=()=>zoom(z*1.5);
  byId('minus').onclick=()=>zoom(z/1.5);
  byId('close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const sequence=[-1,...order];
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')focus(sequence[(sequence.indexOf(current)+(e.key==='ArrowRight'?1:-1)+sequence.length)%sequence.length]);
    else if(e.key==='ArrowDown')changePart(1);
    else if(e.key==='ArrowUp')changePart(-1);
    else if(e.key==='+'||e.key==='=')zoom(z*1.5);
    else if(e.key==='-')zoom(z/1.5);
    else if(e.key==='0')fit();
    else return;
    e.preventDefault();
  });
  new ResizeObserver(paint).observe(viewport);
  return {
    open(item,spot,whichPic,sequence,callback){
      work=item;part=spot;current=whichPic;order=sequence;update=callback;
      tabs.replaceChildren();
      for(const i of [-1,...order]){
        const b=document.createElement('button');
        b.textContent=i<0?'并排':short(work.pics[i]);
        b.dataset.value=i;
        b.onclick=()=>focus(i);tabs.append(b);
      }
      z=1;u=v=.5;
      render();dialog.showModal();paint();
    }
  };
}
