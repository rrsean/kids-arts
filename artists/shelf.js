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
          <span class="folio">0${i+1}</span>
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
  shelf.append(...books);
  order.onclick=()=>{
    const byYear=order.getAttribute('aria-pressed')!=='true';
    order.setAttribute('aria-pressed',byYear);
    order.textContent=byYear?'按书号排':'按出生年排';
    const sorted=artists.map((a,i)=>i);
    if(byYear)sorted.sort((a,b)=>parseInt(artists[a].years,10)-parseInt(artists[b].years,10));
    shelf.replaceChildren(...sorted.map(i=>books[i]));
  };
  document.getElementById('lucky').onclick=()=>{
    location.assign(artists[Math.floor(Math.random()*artists.length)].page);
  };
})();
