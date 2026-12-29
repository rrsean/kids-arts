(() => {
  'use strict';
  const query = new URLSearchParams(location.search).get('artist');
  const artist = window.artistCatalog.find(a=>a.id===query);
  if(!artist || !window.guides[artist.id]){
    location.replace(artist?artist.page+location.hash:'./');
    return;
  }
  const data=window.guides[artist.id];
  const el=s=>document.querySelector(s);
  const title=text=>text.startsWith('《')?text:'《'+text+'》';
  document.title=artist.name+' · 艺术家图书馆';
  document.documentElement.style.setProperty('--yellow',artist.color);
  el('.route h1').innerHTML=artist.name+' <small lang="en">'+artist.en+'</small>';
  el('.route a').textContent=artist.id==='kusama'?'她的故事':'他的故事';
  el('meta[name="theme-color"]').content=artist.color;
  el('#studio .lead').textContent=data.studio;
  const frames=data.frames;
  const [key,time,name,lead]=data.hunt;
  if(artist.id==='basquiat')el('.puzzle').classList.add('vertical-art');
  el('.puz-text .stamp').textContent=time;
  el('#hunt-title').textContent=title(name);
  el('.puz-text p').textContent=lead;
  el('#puzzle img').alt=frames[key][1];
  el('.cap span').textContent=frames[key][1];
  el('.cap button').dataset.zoom=key;
  function addCredit(container,label,url,info='') {
    const li=document.createElement('li'),a=document.createElement('a');
    a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer';
    li.append(a,info);el(container).append(li);
  }
  data.sources.forEach(([label,url])=>addCredit('#reading',label,url));
  Object.values(frames).forEach(([,label,url,info])=>addCredit('#credits',label,url,' · '+info));
  const column=i=>Object.fromEntries(Object.entries(frames).map(([key,arr])=>[key,arr[i]]));
  const stories=data.stories.map(([tab,key,time,title,p1,p2,note])=>({tab,key,time,title,body:[p1,p2],note,friend:artist.id==='basquiat' && ['both','p70'].includes(key)}));
  const works=data.works.map(([tab,key,time,name,p1,p2,q,answers,right,why])=>({tab,key,time,title:title(name),body:[p1,p2],q,answers,right,why}));
  window.showExperiment(artist.id);
  window.startTour({stories,works,urls:column(0),captions:column(1),source:k=>frames[k][2],credit:k=>frames[k][3],tasks:data.tasks});
})();
