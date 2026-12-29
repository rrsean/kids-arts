'use strict';
// One album, quiz, magnifier, and picture hunt for every guide.
window.startTour=function({stories,works,urls,source,captions,credit,tasks}) {
const $ = id => document.getElementById(id);
function photo(key) {
  const file=/^\.\.\/assets\/img\/([a-z0-9_]+)\.jpg$/.exec(urls[key]);
  const link=file?'<a class="back-to-work" href="../#work='+file[1]+'">在名画馆看这幅画 →</a>':'';
  return `<figure class="photo"><button class="picture" data-zoom="${key}" aria-label="放大看，${captions[key]}"><img src="${urls[key]}" alt="${captions[key]}"><span>放大看</span></button><figcaption>${captions[key]} · <a rel="noopener noreferrer" target="_blank" href="${source(key)}">${credit(key)}</a>${link}</figcaption></figure>`;
}
let say=null;
function stopVoice(){
  if(!say)return;
  const old=say; say=null; old.btn.textContent='听讲解'; window.speechSynthesis.cancel();
}
function read(btn,content){
  if (say){stopVoice();return}
  const u=new SpeechSynthesisUtterance(content);
  u.lang='zh-CN'; u.rate=.88;
  const voice=window.speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang)&&v.localService);
  if(voice)u.voice=voice;
  say={btn,u};btn.textContent='停止朗读';
  u.onend=u.onerror=e=>{
    if(say?.u!==u)return;
    say=null;btn.textContent='听讲解';
    if(e.type==='error'){btn.textContent='暂无语音';btn.disabled=true;}
  };
  window.speechSynthesis.speak(u);
}
function renderAlbum(isStory,idx) {
  const data=isStory?stories:works;
  const prefix=isStory?'story':'works';
  const list=$(isStory?'years':'works-list'), area=$(isStory?'album':'show');
  const loc=i=>'#'+prefix+(i?'-'+(i+1):'');
  const item=data[idx], last=idx===data.length-1;
  if(!list.childElementCount)list.innerHTML=data.map((d,i)=>`<a href="${loc(i)}">${d.tab}</a>`).join('');
  [...list.children].forEach((el,i)=>{if(i===idx)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
  area.innerHTML=photo(item.key)+`<div class="copy">
    <div class="above"><div class="stamp">${item.time}</div><button class="voice" hidden>听讲解</button></div>
    <h2 tabindex="-1">${item.title}</h2>
    ${item.body.map(s=>'<p>'+s+'</p>').join('')}
    ${isStory?'<p class="note">'+item.note+'</p>':'<div class="quiz"><h3>'+item.q+'</h3><div class="steps"></div><p role="status" class="result"></p></div>'}
    <div class="turn">${idx?'<a class="line-link" href="'+loc(idx-1)+'">'+(isStory?'上一页':'上一幅')+'</a>':''}
    <span>${idx+1} / ${data.length}</span>
    <a class="primary" href="${last?isStory?'#works':'#hunt':loc(idx+1)}">${last?isStory?'走进作品展厅':'去找一找':isStory?'下一页':'下一幅'}</a></div>
    </div>`;
  if(isStory && (item.friend)){
    const link=document.createElement('a');
    link.className='line-link';link.href='friends.html';link.textContent='双人展 · 去看哈林和巴斯奎特的合画 →';
    area.querySelector('.turn').before(link);
  }
  const voice=area.querySelector('.voice');
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
    voice.hidden=false;voice.onclick=()=>read(voice,[item.title,...item.body,item.note||item.q].join('。'));
  }
  if (!isStory) {
    const options=area.querySelector('.steps'), result=area.querySelector('.result');
    item.answers.forEach((text,i)=>{
      const btn=document.createElement('button');
      btn.textContent=text;btn.onclick=()=>{
        for(const o of options.children)o.removeAttribute('aria-pressed');
        btn.setAttribute('aria-pressed','true');
        result.textContent=i===item.right?'发现了！'+item.why:'再看一眼画面，换个答案试试。';
      }; options.append(btn);
    });
  }
}
let turn=0,done=false,clue=false;
const puzzle=$('puzzle');
function drawTask(){
  const t=tasks[turn];
  $('dots').innerHTML=tasks.map((_,i)=>'<i class="'+(i<turn||done&&i===turn?'found':'')+'"></i>').join('');
  $('count').textContent='看过 '+(turn+Number(done))+' / '+tasks.length+' 处';
  $('quest').textContent=done&&turn===tasks.length-1?'全部找到了！':t[0];
  $('feedback').textContent=done?t[2]:clue?t[1]:'直接点画里的图形。';
  $('hint').hidden=$('reveal').hidden=done;
  $('more').hidden=!done;
  $('more').textContent=turn===tasks.length-1?'再玩一次':'下一题';
  $('hunt-next').hidden=!(done&&turn===tasks.length-1);
  puzzle.querySelectorAll('button').forEach((el,i)=>{
    el.hidden=i>turn;el.tabIndex=i===turn&&!done?0:-1;
    el.classList.toggle('hit',i<turn||i===turn&&done);
    el.classList.toggle('clue',i===turn&&clue&&!done);
  });
}
function solved(){
  done=true;drawTask();
}
tasks.forEach(([label,,,x,y,rx,ry],i)=>{
  const btn=document.createElement('button');
  btn.setAttribute('aria-label',label);
  Object.assign(btn.style,{left:x+'%',top:y+'%',width:rx*2+'%',height:ry*2+'%'});
  btn.onclick=e=>{e.stopPropagation();if(i===turn&&!done)solved();};
  puzzle.append(btn);
});
puzzle.onclick=()=>{if(!done)$('feedback').textContent=clue?tasks[turn][1]:'还差一点！仔细看看颜色和形状，也可以点提示。'};
$('hint').onclick=()=>{clue=true;drawTask()};
$('reveal').onclick=solved;
$('more').onclick=()=>{turn=(turn+1)%tasks.length;done=clue=false;drawTask();$('quest').scrollIntoView({block:'nearest'})};
drawTask();
const modal=$('zoom');
function magnify(active){
  $('magnifier').classList.toggle('larger',active);
  $('enlarge').textContent=active?'看全图':'看细节';
  $('magnifier').scrollTop=$('magnifier').scrollLeft=0;
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-zoom]');if(!btn)return;
  const id=btn.dataset.zoom;
  $('bigpic').src=urls[id];$('photo-caption').textContent=$('bigpic').alt=captions[id];
  magnify(false);modal.showModal();
});
$('enlarge').onclick=$('bigpic').onclick=()=>magnify(!$('magnifier').classList.contains('larger'));
$('close-zoom').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
function route(){
  stopVoice();if(modal.open)modal.close();
  const matched=/^#(story|works|style|hunt|studio|sources)(?:-([1-5]))?$/.exec(location.hash);
  const key=matched?.[1]||'story',idx=Number(matched?.[2]||1)-1;
  document.querySelectorAll('.book>section').forEach(section=>section.hidden=section.id!==key);
  document.querySelectorAll('.route nav a').forEach(a=>{
    if(a.hash==='#'+key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  if(key==='hunt' && !$('puzzle').querySelector('img').hasAttribute('src')) $('puzzle').querySelector('img').src=urls[document.querySelector('#hunt [data-zoom]').dataset.zoom];
  if(key==='story'||key==='works')renderAlbum(key==='story',idx);
  const title=$(key).querySelector('h2');
  title.tabIndex=-1;
  if(location.hash)title.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',stopVoice);
document.addEventListener('error',e=>{
  const img=e.target;
  if(!(img instanceof HTMLImageElement))return;
  const outer=img.closest('.photo,.puz-board,#magnifier');if(!outer||outer.querySelector('.broken'))return;
  const p=document.createElement('div');p.className='broken';
  const key=Object.keys(urls).find(k=>new URL(urls[k],document.baseURI).href===img.src);
  if(!key)return;
  p.innerHTML='图像暂时没加载好。<a rel="noopener noreferrer" target="_blank" href="'+source(key)+'">到图源看原图</a> <button type="button">重试</button>';
  p.querySelector('button').onclick=()=>{p.remove();img.src=urls[key]};
  outer.prepend(p);
},true);
route();
};
