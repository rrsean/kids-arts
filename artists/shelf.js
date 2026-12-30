(() => {
  'use strict';
  const shelf=document.getElementById('shelf');
  const order=document.getElementById('order');
  const artists=window.artistCatalog;
  const books=artists.map((artist,i)=>{
    const card=document.createElement('article');
    card.style.setProperty('--cover',artist.color);
    card.dataset.id=artist.id;
    card.innerHTML=`
      <a class="entry" href="${artist.page}" aria-label="读${artist.name}的故事">
        <div class="jacket">
          <span class="folio">${String(i+1).padStart(2,"0")}</span>
          <img alt="${artist.art}（局部）" src="${artist.cover}">
        </div>
        <div class="blurb">
          <div class="byline"><span lang="en">${artist.en}</span><span>${artist.years}</span></div>
          <h2>${artist.name}<span aria-hidden="true">↗</span></h2>
          <p>${artist.hook}</p>
        </div>
      </a>
      <div class="shortcut">
        <a href="${artist.page}#works" aria-label="看${artist.name}的作品">看作品</a>
        <a href="${artist.page}#hunt" aria-label="在${artist.name}的作品里找一找">找一找</a>
        <a href="${artist.page}#style">${artist.lab}实验</a>
      </div>`;
    const img=card.querySelector('img');
    img.onerror=()=>{img.replaceWith(Object.assign(document.createElement('b'),{textContent:artist.en}))};
    return card;
  });
  const feature=document.createElement('div');
  feature.className='duet';
  feature.innerHTML=`
    <div class="duet-photo"><img src="https://content.ngv.vic.gov.au/col-images/api/EXHI056629/1280" alt="哈林和巴斯奎特合画的《无题》局部"></div>
    <div class="duet-info"><strong>双人展</strong><h2>哈林和巴斯奎特</h2><p>一张纸，两支笔。他们一起画画时，留下了哪些记号？</p><div class="duet-links"><a class="duet-start" href="friends.html">一起看画 →</a><a class="duet-dragon" href="friends.html#dragon">三幅画对比 →</a></div></div>`;
  const look=document.getElementById('look'), clear=document.getElementById('reset-shelf');
  const status=document.getElementById('matches');
  const lucky=document.getElementById('lucky');
  const refresh=()=>{
    const q=look.value.trim();
    const byYear=order.getAttribute('aria-pressed')==='true';
    const found=q ? window.findArtists(q,1) : artists.slice();
    const rows=[];
    if(byYear)found.sort((a,b)=>parseInt(a.years,10)-parseInt(b.years,10));
    else if(!q)found.unshift(found.pop());
    for(const a of found){
      const book=books[artists.findIndex(item=>item.id===a.id)];
      book.querySelector('.shortcut a').href=a.page+(a.hash||'#works');
      const entry=book.querySelector('.entry');
      entry.href=a.page+(a.match>=0?a.hash:'');
      entry.setAttribute('aria-label',a.match>=0?'看'+a.name+'的《'+a.works[a.match].split(' ')[0]+'》':'读'+a.name+'的故事');
      book.querySelector('.blurb p').textContent=a.match>=0?'看《'+a.works[a.match].split(' ')[0]+'》 →':a.hook;
      rows.push(book);
    }
    if(!q)rows.splice(byYear?rows.length:1,0,feature);
    const compare=/机械龙|骨架|漩涡|宝箱|铅笔|小画家|原画|三幅画|三种画法|对比|方嘴龙/.test(q);
    if(q&&(compare||/双人展|合画|一堆王冠|两位朋友|哈林和巴斯奎特/.test(q)))rows.push(feature);
    feature.dataset.match=compare?'dragon':'exhibit';
    clear.hidden=!look.value;status.hidden=!q;
    status.textContent=rows.length?'找到 '+rows.length+' 项':'没找到。试试「王冠」「南瓜」或「地铁」。';
    order.disabled=found.length<2;
    shelf.replaceChildren(...rows);
  };
  order.onclick=()=>{
    const byYear=order.getAttribute('aria-pressed')!=='true';
    order.setAttribute('aria-pressed',byYear);
    order.textContent=byYear?'回到推荐':'按出生年排';
    refresh();
  };
  look.oninput=refresh;
  clear.onclick=()=>{look.value='';refresh();look.focus()};
  look.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&look.value.trim())shelf.querySelector('.entry,.duet[data-match=dragon] .duet-dragon,.duet[data-match=exhibit] .duet-start')?.click();
  };
  lucky.onclick=()=>location.assign(artists[Math.floor(Math.random()*artists.length)].page);
  refresh();
})();
