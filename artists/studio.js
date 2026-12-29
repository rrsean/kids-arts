(() => {
  'use strict';
  const lab = document.getElementById('paint-lab');
  if (!lab || lab.querySelector('canvas')) return;
  const svg = path => '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const modes = [
    ['笔', 'M4 20l1-5L17 3l4 4L9 19z M14 6l4 4 M5 15l4 4', '画一个大大的形状，让线头和线尾碰个面。'],
    ['涂色', 'M4 12l8-8 8 8-8 8z M4 12h16 M12 8L6 2 M20 16q-3 5 0 5t0-5', '在围住的地方点一下。颜色跑出去了？撤销后把缺口补上。'],
    ['动感线', 'M3 9L8 12 3 15 M10 6l6 6-6 6 M16 3l6 9-6 9', '点一下，添三条动感线。按住再拖一拖，可以改变方向。'],
    ['橡皮', 'M3 14L14 3l7 7-10 10H9z M8 9l7 7 M10 20h11', '哪里要改，就擦哪里。']
  ];
  const colors = [['黑','#151512'], ['红','#ef402b'], ['黄','#ffda29'], ['蓝','#204cc9'], ['绿','#27b67d'], ['白','#ffffff']];
  lab.innerHTML = `
    <div class="pl-top">
      <div class="pl-tools" role="group" aria-label="画具">${modes.map(([label,path],i)=>`<button type="button" data-tool="${i}" aria-pressed="${!i}">${svg(path)}${label}</button>`).join('')}</div>
      <div class="pl-colors" role="group" aria-label="颜色">${colors.map(([name,hex],i)=>`<button type="button" data-color="${i}" aria-label="${name}色" title="${name}色" aria-pressed="${!i}" style="--swatch:${hex}"><span>${svg('M5 12l5 5 9-10')}</span></button>`).join('')}</div>
    </div>
    <div class="pl-instruction" role="status"></div>
    <div class="pl-paper">
      <canvas aria-label="自由画板，用手指或鼠标画画"></canvas>
      <div class="pl-start" aria-hidden="true">${svg('M4 20l1-5L17 3l4 4L9 19z M14 6l4 4 M5 15l4 4')}在这里画下第一笔</div>
    </div>
    <div class="pl-actions">
      <button type="button" class="pl-undo" disabled>${svg('M9 4l-6 6 6 6 M3 10h11a6 6 0 0 1 6 6v3')}撤销</button>
      <button type="button" class="pl-clear" disabled>清空</button>
      <button type="button" class="pl-save" disabled>${svg('M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5')}保存 PNG</button>
      <button type="button" class="pl-timer" aria-pressed="false">${svg('M9 2h6M12 2v3M18 7l2-2M12 9v4l3 2M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0')}<span>双人接力 · 每人 30 秒</span></button>
    </div>
    <dialog class="pl-dialog" aria-labelledby="pl-modal-title">
      <h3 id="pl-modal-title"></h3>
      <p></p>
      <div><button type="button" class="pl-cancel"></button><button type="button" class="pl-ok"></button></div>
    </dialog>`;
  const get = q => lab.querySelector(q);
  const paper = get('canvas');
  const W = paper.width = 1440;
  const H = paper.height = window.matchMedia('(max-width: 650px)').matches ? 1120 : 800;
  const ctx = paper.getContext('2d', { willReadFrequently: true });
  const hint = get('.pl-instruction');
  const undo = get('.pl-undo'), clear = get('.pl-clear'), save = get('.pl-save');
  const timer = get('.pl-timer'), clock = get('.pl-timer span');
  const dialog = get('dialog'), yes = get('.pl-ok'), no = get('.pl-cancel');
  const commands = [];
  let tool = 0, color = 0, drawing = null, pointer = null;
  let interval = null, end = 0, player = 1, frozen = 0;
  let onAccept, onDecline;
  function announce(msg) { hint.textContent = msg; }
  function update() {
    const empty = !commands.length;
    undo.disabled = clear.disabled = save.disabled = empty;
    get('.pl-start').hidden = !empty || !!drawing;
  }
  function select(which, i) {
    if (which === 'tool') tool = i;
    else {
      color = i;
      if (tool === 3) select('tool', 0);
    }
    lab.querySelectorAll('[data-'+which+']').forEach((el,j)=> el.setAttribute('aria-pressed', String(i === j)));
    announce(modes[tool][2]);
  }
  lab.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>select('tool',Number(b.dataset.tool)));
  lab.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>select('color',Number(b.dataset.color)));
  function blank() {
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,W,H);
  }
  // Iterative flood fill, using the replacement itself to mark visited pixels.
  function fill([x,y], hex) {
    const image = ctx.getImageData(0,0,W,H), data = new Uint32Array(image.data.buffer);
    const start = Math.min(W-1,Math.max(0,Math.floor(x))) + W*Math.min(H-1,Math.max(0,Math.floor(y)));
    const original = data[start];
    const replacement = new Uint32Array(Uint8Array.of(
      parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16),255
    ).buffer)[0];
    if (original === replacement) return false;
    const queue = new Uint32Array(data.length);
    let front = 0, back = 1;
    queue[0] = start;
    data[start] = replacement;
    function add(i) {
      if (data[i] === original) {
        data[i] = replacement;
        queue[back++] = i;
      }
    }
    while (front < back) {
      const i = queue[front++];
      if (i % W > 0) add(i-1);
      if (i % W < W-1) add(i+1);
      if (i >= W) add(i-W);
      if (i < data.length-W) add(i+W);
    }
    ctx.putImageData(image,0,0);
    return true;
  }
  function render(c, from = 0) {
    const {mode, ink, points:p, width} = c;
    if (mode === 1) return fill(p[0],ink);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.strokeStyle = ctx.fillStyle = mode === 3 ? '#ffffff' : ink;
    ctx.lineWidth = width;
    if (mode === 2) {
      const [x,y] = p[0], [u,v] = p[p.length-1];
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(Math.hypot(u-x,v-y)<12 ? 0 : Math.atan2(v-y,u-x));
      ctx.scale(width/22,width/22);
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let k=-1;k<=1;k++){
        const d = 34*k;
        ctx.moveTo(d-10,-38);
        ctx.quadraticCurveTo(d+16,0,d-10,38);
      }
      ctx.stroke();
      ctx.restore();
    } else if (p.length===1) {
      ctx.beginPath();
      ctx.arc(p[0][0],p[0][1],width/2,0,2*Math.PI);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(...p[from]);
      for(let i=from+1;i<p.length;i++) ctx.lineTo(...p[i]);
      ctx.stroke();
    }
    return true;
  }
  function redraw() { blank(); commands.forEach(c=>render(c)); update(); }
  function position(e) {
    const box = paper.getBoundingClientRect();
    return [(e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height];
  }
  function finish(e) {
    if (!drawing || (e && e.pointerId !== pointer)) return;
    const command = drawing;
    drawing = null;
    pointer = null;
    if (command.mode===2) render(command);
    commands.push(command);
    update();
  }
  paper.addEventListener('pointerdown',e=>{
    if(drawing || !e.isPrimary || e.button!==0) return;
    e.preventDefault();
    const weight = Math.max(18,Math.min(32, W*10/paper.getBoundingClientRect().width));
    const item = {mode:tool,ink:colors[color][1],width:tool===3?weight*2.4:weight,points:[position(e)]};
    if (tool===1) {
      if(render(item)) commands.push(item);
      update();
      return;
    }
    pointer = e.pointerId;
    drawing = item;
    paper.setPointerCapture(pointer);
    if (tool!==2) render(item);
    update();
  });
  paper.addEventListener('pointermove',e=>{
    if(!drawing || e.pointerId!==pointer) return;
    const p = drawing.points;
    if(drawing.mode===2) { p[1] = position(e); return; }
    const batch = e.getCoalescedEvents?.();
    const from = p.length-1;
    for (const ev of batch?.length ? batch : [e]) p.push(position(ev));
    render(drawing,from);
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(name=>paper.addEventListener(name,finish));
  function promptChild(title,text,confirm,cancel,accept,decline=()=>{}) {
    get('dialog h3').textContent = title;
    get('dialog p').textContent = text;
    yes.textContent = confirm;
    no.textContent = cancel;
    onAccept = accept;
    onDecline = decline;
    dialog.showModal();
    no.focus();
  }
  yes.onclick = ()=>{dialog.close();onAccept()};
  no.onclick = ()=>{dialog.close();onDecline()};
  dialog.addEventListener('cancel',e=>{e.preventDefault();no.click()});
  undo.onclick = ()=>{finish();commands.pop();redraw()};
  clear.onclick = ()=>{
    finish();
    promptChild('换张白纸吗？','这张画会被清空。想留着它的话，先保存吧。','清空画纸','留着画',()=>{
      commands.length=0;
      redraw();
      announce(modes[tool][2]);
    });
  };
  save.onclick = ()=>{
    finish();
    const a = document.createElement('a');
    a.download='我的接力画-'+Date.now()+'.png';
    a.href=paper.toDataURL('image/png');
    lab.append(a);
    a.click();
    a.remove();
    announce('画已导出为 PNG。要是浏览器打开了大图，长按图片就可以保存。');
  };
  function stop() {
    clearInterval(interval);
    interval = null;
    frozen = 0;
    timer.setAttribute('aria-pressed','false');
    clock.textContent='双人接力 · 每人 30 秒';
    announce('接力结束了，还可以接着画。');
  }
  function tick() {
    if(document.hidden || dialog.open || !lab.getClientRects().length) {
      if(!frozen) frozen=Date.now();
      return;
    }
    if (frozen) {end+=Date.now()-frozen;frozen=0}
    const seconds = Math.ceil((end-Date.now())/1000);
    if(seconds>0) {clock.textContent = '第'+player+'位 · '+seconds+' 秒　结束';return}
    clearInterval(interval);
    interval=null;
    finish();
    player=3-player;
    clock.textContent='换人啦！';
    promptChild('轮到第'+player+'位啦！','请把画纸交给小伙伴。在上一位的画里添一点新花样吧。','开始 30 秒','结束接力',start,stop);
  }
  function start() {
    end = Date.now()+30000;
    timer.setAttribute('aria-pressed','true');
    announce('第'+player+'位开画！时间到了就换人。');
    interval=setInterval(tick,200);
    tick();
  }
  timer.onclick=()=>{if(interval!==null) stop(); else {player=1;start()}};
  document.addEventListener('visibilitychange',()=>{if(interval!==null)tick()});
  blank();
  select('tool',0);
  update();
})();
