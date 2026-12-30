(() => {
  'use strict';
  const root = document.getElementById('dragon');
  const select = selector => root.querySelector(selector);
  const group = selector => [...root.querySelectorAll(selector)];
  const takes = group('.take');
  const titles = ['哈林风格', '铅笔原稿', '巴斯奎特风格'];
  const topics = group('.dragon-parts button');
  const versions = group('.art-pick');
  const choices = group('.spot-answers button');
  const feedback = select('.spot-result');
  const current = select('.current-take');
  const dialog = select('.dragon-dialog');
  const switchers = group('.large-switch button');
  const scroller = select('.large-body');
  const mobile = matchMedia('(max-width: 760px)');

  // Each window is measured on its own source, in pixels from the top left.
  // Arrays always run from the Haring study through the pencil sheet to the Basquiat study.
  const parts = [
    {
      ratio:1,
      windows:[[0,0,1254],[0,0,801],[0,0,1254]],
      notes:takes.map(t=>t.querySelector('figcaption').textContent),
      q:select('#spot-question').textContent, answer:2,
      yes:'右下角写了两次 BONE，意思是“骨头”。其中一个被红线划掉了。你先读到的是哪一个？',
      hint:'再往右下角看，找找红色划线和两个一模一样的英文单词。'
    },
    {
      ratio:2,
      windows:[[202,402,666],[151,207,415],[252,314,612]],
      notes:[
        '龙背涂成红色，身体涂成蓝色。嘴边几根短线一竖，像是它突然叫了一声。',
        '嘴像一个长盒子，腿像折起来的尺子。看看龙背上的小尖角，另两张画里还在吗？',
        '深蓝和黑色压在龙的背后。浅色的龙身上，一道道斜线像刻上去的划痕。'
      ],
      q:'哪条龙的背像一排红色的火苗？',answer:0,
      yes:'顺着红色的锯齿往右走，能走到一只菱形的眼睛。它和原稿里的圆眼睛有什么不同？',
      hint:'找找蓝色的身体。就在它的上面，有一排红色的尖角。'
    },
    {
      ratio:1,
      windows:[[32,52,370],[20,8,234],[19,0,371]],
      notes:[
        '白骨头外面包着粗黑边。下巴两边的弯角还在，脑袋旁多了一圈短线，像在摇头。',
        '小画家用一节节涂了斜线的小方块，把一排排肋骨串起来。你能沿着它们一直找到下巴吗？',
        '蓝底上留着浅色的骨头。头顶多了一顶金色王冠，尖角几乎碰到上面的长骨头。'
      ],
      q:'哪一颗脑袋上多了三尖王冠？',answer:2,
      yes:'王冠也是刚才在两位朋友的合画里出现过的记号。换成你，会给谁戴上它？',
      hint:'两只弯角和三个尖角不一样。看看脑袋最上面的黄色。'
    },
    {
      ratio:1,
      windows:[[732,237,310],[494,132,226],[766,184,340]],
      notes:[
        '红色漩涡外面有一圈蓝框，拐角还钉着小黄点。试着沿粗黑线一圈圈走进去。',
        '外面一圈像弯曲的骨头围成的框，里面的线越绕越小。它连着一根长长的条纹绳。',
        '几道歪歪的黑线绕着浅色中心，像反复描过。框的外面还能看到青绿色的刷痕。'
      ],
      q:'哪一幅用蓝色包住了一团红色的漩涡？',answer:0,
      yes:'红色和蓝色紧挨着，边界又有黑线。用手挡住蓝框，红色看起来有变化吗？',
      hint:'找拐角上的小黄点，它们围住的就是红色漩涡。'
    },
    {
      ratio:1.4,
      windows:[[0,954,420],[0,569,320],[0,873,508]],
      notes:[
        '宝石按列涂成红、黄、绿三种颜色。箱子原来的小格子也换上了红蓝相间的外衣。',
        '小画家把菱形宝石排成四行，右边还画了四个圆。仔细看，每颗宝石里又藏着几个小三角？',
        '宝箱的边线又黑又粗。宝石只涂了一部分颜色，露出来的底色和骨头的颜色很像。'
      ],
      q:'哪只箱子用一排排细斜线画出了侧面的深浅，宝石还没有上色？',answer:1,
      yes:'原稿里的斜线一根根挨在一起。试着在纸上画两排，一排挤一点，一排松一点，哪排更深？',
      hint:'先看看哪一幅只有铅笔的灰色，再看箱子的右侧。'
    }
  ];
  let part=0, version=1;
  function press(set,index) {
    set.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  }
  function windowFor(el,index) {
    const topic=parts[part], [x,y,width]=topic.windows[index];
    const src=takes[index].querySelector('img');
    const pic=el.querySelector('img');
    if (pic!==src) {
      if(pic.getAttribute('src')!==src.getAttribute('src'))pic.src=src.getAttribute('src');
      pic.alt=src.alt;
    }
    el.style.aspectRatio=String(topic.ratio);
    pic.style.width=(Number(src.getAttribute('width'))/width*100)+'%';
    pic.style.left=(-100*x/width)+'%';
    pic.style.top=(-100*y*topic.ratio/width)+'%';
  }
  function showMobile() {
    current.hidden=!mobile.matches;
    versions.forEach((button,i)=>{
      if(mobile.matches){
        button.setAttribute('aria-pressed',String(i===version));
        button.setAttribute('aria-label','选看'+titles[i]);
        button.removeAttribute('aria-haspopup');
      }else{
        button.removeAttribute('aria-pressed');
        button.setAttribute('aria-label','放大看'+titles[i]+' · '+topics[part].textContent);
        button.setAttribute('aria-haspopup','dialog');
      }
    });
    if(!mobile.matches)return;
    windowFor(current.querySelector('.crop'),version);
    current.querySelector('figcaption').textContent=parts[part].notes[version];
    current.querySelector('button').setAttribute('aria-label','放大看'+titles[version]+' · '+topics[part].textContent);
  }
  function focusPart(i) {
    part=i;
    press(topics,i);
    takes.forEach((take,index)=>{
      windowFor(take.querySelector('.crop'),index);
      take.querySelector('figcaption').textContent=parts[i].notes[index];
    });
    showMobile();
    select('#spot-question').textContent=parts[i].q;
    feedback.hidden=true;
    feedback.textContent='';
    press(choices,-1);
  }
  function scale(active){
    scroller.classList.toggle('closer',active);
    select('.large-scale').textContent=active?'缩回去':'看细节';
    scroller.scrollTop=(scroller.scrollHeight-scroller.clientHeight)/2;
    scroller.scrollLeft=(scroller.scrollWidth-scroller.clientWidth)/2;
  }
  function switchLarge(index) {
    version=index;
    showMobile();
    select('#large-title').textContent=titles[version]+' · '+topics[part].textContent;
    windowFor(scroller.querySelector('.crop'),version);
    press(switchers,version);
  }
  function showLarge(index) {
    switchLarge(index);
    dialog.style.setProperty('--ratio',String(parts[part].ratio));
    dialog.showModal();
    scale(false);
  }
  topics.forEach((button,i)=>button.onclick=()=>focusPart(i));
  versions.forEach((button,i)=>button.onclick=()=>{
    if(mobile.matches){version=i;showMobile()}else showLarge(i);
  });
  current.querySelector('button').onclick=()=>showLarge(version);
  choices.forEach((button,i)=>button.onclick=()=>{
    const topic=parts[part],right=i===topic.answer;
    press(choices,i);
    feedback.textContent=right?'找到了！'+topic.yes:topic.hint;
    feedback.hidden=false;
    if(mobile.matches){version=i;showMobile()}
  });
  switchers.forEach((btn,i)=>btn.onclick=()=>switchLarge(i));
  select('.large-scale').onclick=()=>scale(!scroller.classList.contains('closer'));
  select('.large-close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();
      switchLarge((version+(e.key==='ArrowRight'?1:2))%3);
    }
  };
  mobile.addEventListener('change',showMobile);
  focusPart(0);
})();
