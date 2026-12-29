// Original manipulable diagrams for the five techniques. All shapes share a 600×430 canvas.
window.showExperiment = function(id) {
  'use strict';
  const ink='#171725',red='#ef402b',blue='#264ab9',yellow='#ffcf37',paper='#fff4dc';
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path=(d,fill='none',stroke=ink,width=5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const move=(x,y,s,shape)=>`<g transform="translate(${x} ${y}) scale(${s})">${shape}</g>`;
  const bg=c=>rect(0,0,600,430,c);

  // The translated left and right edges have identical profiles.
  function escher(step) {
    const piece=(c,eye)=>path('M0 0H120L158 50 120 100H0L38 50Z',c,ink,3)+
      (eye?dot(121,44,8,paper)+dot(123,44,4,ink)+path('M64 36L83 50 64 64', 'none',ink,4):'');
    if(step===0)return bg('#dbe9fb')+move(180,115,2,path('M0 0H120V100H0Z',yellow,ink,3)+path('M0 0L38 50 0 100Z',red,ink,3));
    if(step===1)return bg('#dbe9fb')+move(142,115,2,piece(yellow,false)+path('M120 0L158 50 120 100Z',red,ink,3)+
      '<path d="M0 0V100" fill="none" stroke="#607991" stroke-width="2" stroke-dasharray="4 5"/>')+
      path('M155 96Q265 6 392 88M368 92L392 88 381 65');
    const palette=['#84c8e6',yellow,'#f17552','#84c99a',paper];
    return bg(paper)+repeat(6,r=>repeat(7,c=>move((c-1)*120-18,(r-1)*100+15,1,piece(palette[(c+2*r)%5],step===3))));
  }
  function klee(step){
    const palette=[['#aaa9a7','#dfdcd8','#63677b','#fdf5e5'],['#a5353b','#f1af50','#d55930','#ffd984'],['#275a78','#99d1be','#6466a0','#c2deeb'],['#314768','#d34c3e','#edab4c','#85b7bb']][step];
    const heights=[3,4,2,3,5,3,4,2,4,3];
    return bg(palette[0])+dot(435,74,45,palette[3])+repeat(10,c=>{
      const h=heights[c],y=430-56*h;
      return path('M'+(60*c)+' '+y+'l30 -44 30 44Z',palette[(c+1)%4],ink,2)+
        repeat(h,r=>rect(c*60+1,y+1+56*r,58,54,palette[(step===3?r+Math.floor(c/2):r+c)%4]))+
        repeat(h,r=>r%2===1?rect(c*60+20,y+18+56*r,16,21,palette[0]):'');
    });
  }
  function miro(step) {
    const points=[[74,294,13,ink],[161,143,32,blue],[295,202,22,red],[387,332,33,ink],[496,123,40,yellow]];
    const line=['','M74 294L161 143 295 202 387 332 496 123','M74 294Q-6 89 161 143C256 260 135 362 295 202S507 405 387 332Q297 259 496 123','M74 294Q286 411 387 332Q543 279 496 123Q348 33 161 143Q88 181 74 294Z'][step];
    return bg('#f1e7d2')+(line?path(line):'')+points.map(p=>dot(...p)).join('')+
      (step===3?path('M68 290L9 208 18 336Z',red)+path('M161 143L238 43 295 202',yellow)+
      path('M295 202Q352 126 443 175Q376 263 295 202Z',paper)+dot(371,192,23,blue)+dot(373,192,11,ink)+
      path('M389 330Q368 377 302 394L269 335',red)+path('M435 244Q457 252 478 239'):'');
  }
  function picasso(step) {
    const eye=path('M-54 0Q-6 -60 54 0Q4 53 -54 0Z',paper)+dot(0,-2,20,blue)+dot(2,-2,11,ink)+dot(6,-8,4,'white');
    const front=path('M300 44C83 44 116 385 300 385C484 385 517 44 300 44Z','#ffb975')+
      move(232,177,.88,eye)+move(368,177,.88,eye)+path('M303 184L275 254H319')+
      path('M244 299Q298 287 358 299Q303 357 244 299Z',red)+path('M177 129Q212 101 264 119M339 116Q398 94 420 128');
    const side=path('M227 52Q372 9 373 153L447 229 386 249Q370 378 288 377Q111 330 156 154Q168 78 227 52Z','#83cdbb')+
      move(316,161,.75,eye)+path('M267 116Q322 76 354 116M367 280L315 298 363 311',red)+dot(223,211,27,paper)+dot(223,211,13,ink);
    const left=path('M300 44C83 44 116 385 300 385V300L274 260 300 196Z','#ffb975')+
      move(226,177,.9,eye)+path('M174 131Q230 94 263 120');
    const right=path('M300 44Q368 45 373 153L447 229 386 249Q370 378 300 385V300L274 260 300 196Z','#83cdbb')+
      move(340,156,.7,eye)+path('M312 107L358 96M352 239L385 248');
    const cut=step===2?move(-45,0,1,left)+move(45,0,1,right):left+right+path('M238 294Q266 311 363 272Q334 342 238 294Z',red);
    return bg('#f1c9d4')+(step===0?front:step===1?side:cut);
  }
  function kusama(step){
    if(step===3){
      const patch=repeat(4,r=>repeat(5,c=>dot(21+c*39,19+r*35,[7,10,14][(r+c)%3],r===2&&c===3?red:ink)));
      return bg(yellow)+repeat(3,r=>repeat(3,c=>`<g transform="translate(${200*(c+c%2)} ${143*(r+r%2)}) scale(${c%2?-1:1} ${r%2?-1:1})">${patch}</g>`))+
        path('M200 0V430M400 0V430M0 143H600M0 286H600','none',paper,3);
    }
    const cols=step===0?5:11,rows=step===0?3:8;
    return bg(yellow)+repeat(rows,r=>repeat(cols,c=>dot((c+.5)*600/cols,(r+.5)*430/rows,step===2?24-3.8*Math.abs(c-5):13,ink)));
  }
  function basquiat(step){
    // One original drawing. Vary only the lettering, the overpainting and the symbol.
    const shoe=path('M93 173L165 154Q179 199 223 180L247 132L294 144Q310 201 403 241L484 252Q533 260 530 311L84 316Z','#148584',ink,7)+
      path('M87 253Q171 218 174 308L83 312Z','#0e525a',ink,5)+
      path('M89 214L166 203L201 231L317 193L340 213L194 274L158 237L89 242',paper,ink,4)+
      path('M388 303Q411 242 450 249L494 258Q531 267 530 305Z',paper,ink,6)+
      path('M79 304L534 294L530 330Q453 354 335 344Q232 335 84 351Z',paper,ink,7)+
      path('M98 321L507 310M92 192L149 179M257 148L280 156M428 280L448 268M458 277L476 265','none',ink,4)+
      repeat(8,i=>path('M'+(124+i*46)+' 335l8 -11','none',ink,3))+
      repeat(4,i=>move(i*25,i*19,1,path('M250 185l41 -20','none',ink,11)+path('M250 185l41 -20','none',paper,5)))+
      path('M265 171Q192 64 205 136Q212 162 265 171Q365 93 293 129L265 171L251 222','none',red,7);
    const word=(x,y,size,angle,color)=>`<text x="${x}" y="${y}" transform="rotate(${angle} ${x} ${y})" font-family="sans-serif" font-size="${size}" fill="${color}" font-weight="900">快</text>`;
    const writing=word(39,120,75,-12,ink)+word(384,149,68,8,blue)+word(478,153,107,-4,ink);
    const marks=path('M365 115L472 125 376 133 468 111','none',red,9)+path('M368 123L467 131','none',ink,4);
    const crown=path('M195 96L170 36L224 58 261 8 283 56 340 22 320 90Z',yellow,ink,8)+
      path('M189 96L329 84M134 110L86 138M365 53L395 28M362 71L415 60','none',red,6);
    return bg('#ffeac9')+path('M65 373L548 353 223 387 487 380','none',blue,11)+shoe+
      (step?writing:'')+(step>1?marks:'')+(step===3?crown:'');
  }
  const all={
    basquiat:[basquiat,'划掉的字，反而更显眼？','每次只改变一点点。切换时，留意你的眼睛先跑向哪里。',[
      ['画鞋子','先看鞋尖朝哪边。只用图形，你觉得鞋子在休息，还是马上要跑了？'],
      ['写三次','三个“快”字，有的大，有的小。试试小字轻声读，大字大声读。哪个字跑得最快？'],
      ['划掉一个','先看一眼，再闭上眼。你还记得被划掉的是哪个字吗？巴斯奎特发现，遮住一点，反而会让人想看清楚。'],
      ['加王冠','给鞋子戴上王冠，就像给它颁了奖。它跑赢了一场比赛，还是陪你走过了最长的路？由你来讲。']]],

    escher:[escher,'怎么把方砖变成小鱼？','从左边剪下一块，平平地搬到右边。先猜一猜，相邻两块还能拼紧吗？',[
      ['剪一下','红色的三角形是要剪下来的部分。它的底边刚好和砖的左边一样长。'],
      ['挪过去','剪下的三角形没有转弯，直接粘在右边。一个缺口和一个尖角正好一样大。'],
      ['拼满','一块的尖角刚好补上下一块的缺口。没有空隙，也没有重叠，这就叫密铺。'],
      ['添眼睛','砖的外形没变。加上眼睛和鱼鳍，整面墙游起了鱼群。你还能从中看出小鸟吗？']]],
    klee:[klee,'同一座城，换一支曲子','房顶的高低始终一样。沿着屋顶从左往右，用手指在桌上敲一敲，高的敲重一点。',[
      ['明和暗','闭上一只眼睛，看看哪块最亮。再找一块像它的浅色，留意你的目光跳了多远。'],
      ['暖颜色','橙、黄、红挨得很近。你会给这座城配一首轻快的曲子，还是一首慢慢的摇篮曲？'],
      ['冷颜色','换成蓝色、绿色和紫色。房子没有搬家，天色在你眼里变了吗？'],
      ['排节拍','看最下面一排，每两块就换一次颜色。给每种颜色配一个声音，读出整排房子的节拍。']]],
    miro:[miro,'五颗点，会变成什么？','先别看答案。用手指在空中连一遍，你打算从哪个点开始？',[
      ['只有点','蓝点、红点、黄点之间留了一大片空白。你能在里面想象出一件东西吗？'],
      ['画折线','线一会儿往上，一会儿往下。像山峰，还是走得摇摇晃晃的脚印？'],
      ['绕个弯','起点和终点都没换，直线变成了曲线。用手指跟着它绕一圈，在哪里转弯最急？'],
      ['变条鱼','只换连法，再添上几笔，点就成了鱼尾、鱼鳍和鱼头上的花纹。你也可以把它们连成另一种动物。']]],
    picasso:[picasso,'鼻子朝右，眼睛看哪儿？','让朋友先面对你，再转向旁边。留意你能看见几只眼睛，鼻尖有没有跑到脸的外面。',[
      ['正面','两只眼睛分在鼻子的两边。把手竖在鼻梁前，遮住一边看看。'],
      ['侧面','现在只看见一只眼睛，鼻尖变成了脸的边线。用手指在空中描一遍。'],
      ['剪一剪','留住正面的左半边，再剪出侧面的鼻尖和眼睛。这是我们的拼脸练习。'],
      ['合起来','侧面的鼻子和正面的眼睛同住一张脸。立体主义画家也会把几个角度的观察放进一张画。']]],
    kusama:[kusama,'圆点会把纸撑鼓吗？','盯住中间那一列。试试只换大小，平平的纸看起来会怎样？',[
      ['排开','十五颗一样大的圆点。沿着一排数一数，再沿着一列数一数。'],
      ['排密','每个点还是一样大。圆点多起来，黄色会显得更亮，还是黑色更抢眼？'],
      ['变大小','中间的点大，两边的点小。有人觉得画面鼓了起来。再去南瓜的腿上找找这种变化。'],
      ['照镜子','白线像镜子的边。中间只有一个红点，旁边的格子都把它反着照了出来。数数现在有几个？']]]
  };
  const [draw,title,question,modes]=all[id];
  const section=document.getElementById('style'), steps=section.querySelector('.steps');
  section.querySelector('h2').textContent=title;
  section.querySelector('.question').textContent=question;
  function paint(index){
    document.getElementById('experiment').innerHTML=draw(index);
    document.getElementById('lab-info').textContent=modes[index][1];
    [...steps.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)));
  }
  modes.forEach(([label],i)=>{
    const btn=document.createElement('button');
    btn.textContent=label;btn.onclick=()=>paint(i);steps.append(btn);
  });
  paint(0);
};
