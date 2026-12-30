(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const wall = byId('wall');
  const artists = {
    original: ['原画', '#ffffff'],
    haring: ['凯斯·哈林', '#ffda29', 'keith-haring.html'],
    basquiat: ['巴斯奎特', '#80ddd7', 'visit.html?artist=basquiat'],
    kusama: ['草间弥生', '#d6c0fb', 'visit.html?artist=kusama'],
    escher: ['埃舍尔', '#9dc9ff', 'visit.html?artist=escher']
  };
  const num = i => String(i+1).padStart(2,'0');
  const short = pic => pic.artist === 'haring' ? '哈林' : artists[pic.artist][0];
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-7 7 7-7 7"/></svg>';
  const zoom = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg>';
  const lens = makeViewer({short, artists, arrow});
  let work, index, part, lastPicked;
  // Each small cover strip carries matching views. Never load all the large pictures on entry.
  paintings.forEach((p,i) => {
    const a = document.createElement('a');
    const labels = p.pics.filter(pic=>pic.artist!=='original').map(short).join('、');
    a.href='#'+p.id;
    a.className='poster '+p.id;
    a.style.setProperty('--swatch',p.color);
    a.setAttribute('aria-label',p.title+'，看原画与'+labels+'风格的对比');
    const pieces=p.pics.map((pic,n)=>{
      const x = n*100/(p.pics.length-1);
      return '<span class="layer '+pic.artist+'" style="background-image:url('+p.cover+');background-position:'+x+'% center"></span>';
    }).join('');
    a.innerHTML='<div class="preview count-'+p.pics.length+'" aria-hidden="true">'+pieces+
      '<b class="serial">'+num(i)+'</b></div><div class="tag"><div><h2>'+p.title+'</h2><span class="styles">'+labels+'风格</span><span class="solo-text">看原画与再创作</span></div>'+arrow+'</div>';
    wall.append(a);
  });
  const modes=document.querySelectorAll('[data-view]');
  modes.forEach(btn=>btn.onclick=()=>{
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    wall.classList.toggle('solo',btn.dataset.view==='solo');
  });

  function buildWork() {
    const p=work;
    const title=byId('piece-title');
    title.textContent=p.title;
    document.title=p.title+' · 小画家作品馆';
    byId('work').style.setProperty('--swatch',p.color);
    byId('prior').href='#'+paintings[(index+paintings.length-1)%paintings.length].id;
    byId('prior').innerHTML=arrow;
    const next=paintings[(index+1)%paintings.length];
    byId('after').href=byId('next').href='#'+next.id;
    byId('after').innerHTML=arrow;
    byId('next').innerHTML='下一幅 · '+next.title+' '+arrow;
    byId('number').textContent=num(index)+' / '+num(paintings.length-1);
    const parts=byId('parts'), display=byId('display'), answers=byId('answers'), learn=byId('learn');
    parts.replaceChildren();display.replaceChildren();answers.replaceChildren();
    learn.innerHTML='<strong>去看艺术家的作品</strong>';
    p.topics.forEach((topic,i)=>{
      const b=document.createElement('button');
      b.textContent=topic.label;
      b.onclick=()=>setPart(i);
      parts.append(b);
    });
    display.className='set-'+p.pics.length;
    const order= p.pics.length===3 && p.pics[0].artist==='original' ? [1,0,2] : p.pics.map((_,i)=>i);
    byId('compare').innerHTML=zoom+'并排放大';
    byId('compare').onclick=()=>lens.open(p,part,-1,order,setPart);
    order.forEach(i=>{
      const pic=p.pics[i], [name,ink,link]=artists[pic.artist];
      const orig=pic.artist==='original';
      const figure=document.createElement('figure');
      figure.dataset.pic=i;
      figure.style.setProperty('--label',ink);
      figure.innerHTML='<button class="artwork-button" aria-haspopup="dialog"><span class="caption"><b>'+
         (orig?'原画':short(pic)+'风格')+'</b><small>'+(orig?'小画家':'AI 再创作')+zoom+'</small></span>'+
         '<span class="frame"><img alt="" width="'+pic.w+'" height="'+pic.h+'" src="'+pic.src+'"></span>'+
         '</button><figcaption></figcaption>';
      figure.querySelector('button').onclick=()=>lens.open(p,part,i,order,setPart);
      display.append(figure);
      const b=document.createElement('button');
      b.textContent=orig?'原画':short(pic)+'风格';
      b.onclick=()=>choose(i,b);
      answers.append(b);
      if(link){
        const a=document.createElement('a');
        a.href='../artists/'+link;
        a.textContent=name+' ↗';
        learn.append(a);
      }
    });
    if(p.id==='dragon'){
      const a=document.createElement('a');
      a.href='../artists/friends.html#dragon';a.textContent='双人展 ↗';learn.append(a);
    }
  }

  function setPart(i) {
    part=i;
    const t=work.topics[i], display=byId('display');
    display.classList.toggle('strip',i===0&&work.id!=='dragon');
    display.classList.toggle('full',i===0);
    display.style.setProperty('--ratio',t.ratio||1);
    [...byId('parts').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    for (const f of display.children) {
      const j=Number(f.dataset.pic), pic=work.pics[j], name=short(pic);
      const frame=f.querySelector('.frame'), img=frame.querySelector('img');
      const [x,y,w]=t.windows?t.windows[j]:[0,0,pic.w];
      const ratio=t.windows?t.ratio||1:pic.w/pic.h;
      frame.style.aspectRatio=String(ratio);
      img.style.width=100*pic.w/w+'%';
      img.style.left=-100*x/w+'%';
      img.style.top=-100*y*ratio/w+'%';
      img.alt=t.notes[j];
      f.querySelector('.artwork-button').setAttribute('aria-label','放大看'+work.title+' · '+name+' · '+t.label);
      f.querySelector('figcaption').textContent=t.notes[j];
    }
    byId('question').textContent=t.question;
    byId('feedback').replaceChildren();
    for(const b of byId('answers').children)b.setAttribute('aria-pressed','false');
    const address='#'+work.id+(part?'/'+part:'');
    if(location.hash!==address)history.replaceState(null,'',address);
  }

  function choose(i,selected) {
    const t=work.topics[part], win=i===t.answer, feedback=byId('feedback');
    for(const b of byId('answers').children)b.setAttribute('aria-pressed',String(b===selected));
    feedback.replaceChildren();
    const msg=document.createElement('p');
    msg.textContent=win?'找到了！'+t.why:'再看一眼。'+t.notes[i];
    feedback.append(msg);
    const btn=document.createElement('button');
    if(win){
      btn.textContent=part===4?'回到全图 ↑':'下一个 · '+work.topics[part+1].label+' →';
      btn.onclick=()=>{
        setPart((part+1)%work.topics.length);
        byId('parts').children[part].focus({preventScroll:true});
        byId('parts').scrollIntoView({block:'start'});
      };
    } else {
      btn.textContent='并排放大看';
      btn.onclick=()=>lens.open(work,part,-1,[...byId('display').children].map(f=>+f.dataset.pic),setPart);
    }
    feedback.append(btn);
    if (feedback.getBoundingClientRect().bottom>innerHeight) feedback.scrollIntoView({block:'nearest'});
  }

  function navigate() {
    if(byId('viewer').open)byId('viewer').close();
    const [slug,spot]=location.hash.slice(1).split('/');
    index=paintings.findIndex(p=>p.id===slug);
    work=paintings[index];
    byId('work').hidden=!work;
    byId('collection').hidden=!!work;
    if(!work){
      document.title='小画家作品馆 · 艺术探索';
      if(lastPicked) {
        lastPicked.focus({preventScroll:true});
        lastPicked.scrollIntoView({block:'nearest'});
      }
      return;
    }
    lastPicked=wall.children[index];
    buildWork();
    setPart(/^[1-4]$/.test(spot)?Number(spot):0);
    window.scrollTo(0,0);
    byId('piece-title').focus({preventScroll:true});
  }
  window.addEventListener('hashchange',navigate);
  navigate();
})();
