(() => {
'use strict';
const $ = id => document.getElementById(id);
const urls = {
  "young": "https://haring.com/wp-content/uploads/page/artist/1971-keith-as-youth-1024x714.jpg",
  "subway": "https://haring.com/wp-content/uploads/page/artist/1982-subway-project-01-1024x699.jpg",
  "subway2": "https://haring.com/wp-content/uploads/page/artist/1982-subway-project-02-1024x698.jpg",
  "timessquare": "https://haring.com/wp-content/uploads/page/artist/1982-times-square-tv-screen-1024x700.jpg",
  "gallery": "https://haring.com/wp-content/uploads/page/artist/1982-shafrazi-opening-1024x698.jpg",
  "berlin": "https://haring.com/wp-content/uploads/page/artist/1986-berlin-wall-mural-1024x701.jpg",
  "crack": "https://haring.com/wp-content/uploads/page/artist/1986-crack-is-wack-mural-1024x694.jpg",
  "youth": "https://haring.com/wp-content/uploads/page/artist/1987-city-kids-mural-philadelphia-front-841x1024.jpg",
  "shop": "https://haring.com/wp-content/uploads/page/artist/1986-pop-shop-nyc-02-1024x692.jpg",
  "poster": "https://haring.com/wp-content/uploads/page/artist/1989-IgnoranceFear-SilenceDeath-02-1024x601.jpg",
  "tutto2": "https://artemagazine.it/wp-content/uploads/2024/06/tuttomondo-di-keith-haring.jpg"
};
const source = key => key==='tutto2' ? 'https://artemagazine.it/tuttomondo-di-keith-haring-analisi-diagnostiche-sul-murale-di-pisa/' : 'https://haring.com/artist/';
const captions = {
  young:'1971 · 13 岁的哈林', subway2:'1982 · 哈林在纽约地铁站画倒立的小人', shop:'1986 · 哈林站在他的波普商店里',
  gallery:'1982 · 纽约托尼·沙弗拉齐画廊展览现场', subway:'1982 · 纽约地铁站的一幅粉笔画', crack:'1986 · 哈林与他的反毒壁画',
  poster:'1989 ·《无知即恐惧，沉默即死亡》', youth:'1987 · 费城《我们，年轻人》合作壁画',
  tutto2:'1989 · 比萨《整个世界》', timessquare:'1982 · 纽约时报广场的电子广告牌', berlin:'1986 · 哈林在柏林墙前'
};
// A story and a work are separate stops, even if their dates overlap.
const stories=[
 {tab:'童年',key:'young',time:'1958 · 美国宾夕法尼亚州',title:'爸爸画了一个圆',
  body:['小时候，凯斯喜欢坐在爸爸膝盖上画画。爸爸画一个圆，添根线，它就成了气球。加上耳朵，又变成了一只小动物。','上了高中，他爱画一连串小形状。前一个图形拐个弯，旁边就多出一块空地，刚好能画下一个。'],
  note:'看看照片里这个戴眼镜的男孩。假如他递给你一个圆，你会添哪两笔？'},
 {tab:'1978',key:'timessquare',friend:true,time:'1978 · 纽约',title:'整座城市都在画画',
  body:['20 岁那年，哈林搬到纽约学艺术。那时还没有智能手机。想让陌生人看见你的画，可以把它画在哪里？','地铁车厢上有巨大的涂鸦，舞厅里有人跟着音乐画画。他认识了画家巴斯奎特，也和音乐人交朋友。后来，他的小人还登上了时报广场的大屏幕。'],
  note:'涂鸦可以用字母、线条和图形在墙上讲故事。想在公共场所试试，要先得到允许。'},
 {tab:'1980',key:'subway2',time:'1980 – 1985 · 纽约地铁',title:'车来以前，画完它！',
  body:['等地铁时，哈林发现空着的广告位上贴着黑纸。他跑到街上买来白粉笔，回到站台就画了起来。','有人赶着上车，只看一眼。也有人停下来和他聊一会儿。他把地铁叫作自己的「实验室」，有时一天能画 40 幅。'],
  note:'试着只看三秒。闭上眼睛，你还记得有几个小人在倒立吗？'},
 {tab:'1986',key:'shop',time:'1986 · 纽约苏荷区',title:'把画穿回家',
  body:['哈林小时候喜欢漫画，也喜欢安迪·沃霍尔的波普艺术。波普艺术家常把广告、商品和漫画里的形象搬进艺术作品。','这时他已经在世界各地办展览了。可买不起原画的孩子怎么办？他开了家波普商店，把图案印到徽章和 T 恤上。连地板也画满了！'],
  note:'同一年，他和近千名纽约青少年一起画自由女神像。有人说手臂歪了。他打趣说，自由有时也会摇摇晃晃。'},
 {tab:'1989',key:'poster',time:'1989 – 1990 · 纽约',title:'把难说的话画出来',
  body:['20 世纪 80 年代，许多人对艾滋病缺少了解，有些病人还受到排斥。哈林自己也生了病。他画下三个小人，提醒人们别捂住眼睛、耳朵和嘴巴。','1989 年，他成立基金会，帮助孩子和受艾滋病影响的人。1990 年，哈林去世了，年仅 31 岁。今天，基金会还在继续这份工作。'],
  note:'这张海报上的小人都没有五官。光看手的位置，你能做出和他们一样的动作吗？'}
];
const works=[
 {tab:'地铁粉笔画',key:'subway',time:'1982 · 纽约 · 白粉笔与黑纸',title:'站台上的星星',
  body:['最亮的一颗星，为什么会发光？看看它四周的短线。再看看长着翅膀的小人，旁边的线就像在抖动。','同样的白粉笔，既能画出光，也能画出动作。底下那排爬行的宝宝，像一串有节奏的鼓点。'],
  q:'最下面一排有几个宝宝？',answers:['5 个','7 个','9 个'],right:1,why:'从左数到右，七个宝宝都在向左爬。重复同一个图形，会让眼睛跟着它往前走。'},
 {tab:'托起红心',key:'gallery',time:'1982 · 纽约 · 画廊现场',title:'谁在托住谁？',
  body:['在展厅里，哪块颜色最先抓住你的眼睛？看中间的画，两个小人都抬起一条腿，一起举着一颗大红心。','对照一下手臂外的弧线和红心外的短线。哈林只用了几笔，就能让我们看到摇摆的身体和怦怦的心。'],
  q:'如果遮住所有短线，什么感觉会变弱？',answers:['心在跳','心是红的'],right:0,why:'红色没有变。那些一圈圈短线，给心加上了跳动的感觉。'},
 {tab:'橙色的墙',key:'crack',time:'1986 · 纽约 · 球场壁画',title:'一堵大声说话的墙',
  body:['哈林看到毒品伤害了许多家庭，就在手球场的墙上画了《Crack Is Wack》，提醒大家远离毒品。','他第一次没有得到允许，被罚了款。后来公园部门主动邀请他再画一次。看那片橙色和巨大的黑字，像不像有人在大声提醒你？'],
  q:'想让远处的人看见一句警告，你会怎么画？',answers:['小字挤在角落','大字配强烈对比'],right:1,why:'黑色和亮橙色放在一起，隔着一条马路也很显眼。再找找看，左上角的骷髅长了什么？'},
 {tab:'我们，年轻人',key:'youth',time:'1987 · 费城 · 合作壁画',title:'一面墙，许多双手',
  body:['《我们，年轻人》（We the Youth）是哈林和年轻人一起完成的。把眼睛从左边移到右边，看看这些手臂和腿，怎样绕过身旁的小伙伴。','有的小人身上铺满了小图案，有的只涂了一种颜色。大家各有各的想法，却能一起跳同一支舞。'],
  q:'什么让你觉得他们在一起跳舞？',answers:['一模一样的姿势','身体旁边的弧线'],right:1,why:'每个人都摆着不同的姿势。手脚旁的弧线像节拍，把整幅画连在一起。'},
 {tab:'整个世界',key:'tutto2',time:'1989 · 比萨 · 户外壁画',title:'整个世界',
  body:['在意大利比萨，哈林把教堂旁的一面墙变成了彩色的《整个世界》（Tuttomondo）。人、动物和奇妙的形状挨在一起，像一幅大拼图。','这幅画讲的是和平。哈林想了一个特别的办法来画「合作」——有人用身体拼出一件工具，还有人伸手托住了动物。'],
  q:'谁的身体能变成工具？',answers:['墙上的小人','蓝色的海豚'],right:0,why:'看看右上方，两个人的身体合起来竟然变成了一把剪刀。去「找一找」看看你能发现几个秘密。'}
];
function credit(key) {
  return key==='tutto2'?'ArteMagazine':key==='young'?'© Allen Haring':['poster','youth'].includes(key)?'© Keith Haring Foundation':'摄影 Tseng Kwong Chi';
}
// Coordinates in percent of the entire photograph, not a cropped mural.
const tasks=[
  ['找到蓝色的海豚','看看画面最上方，谁正被高高举起来？','两个人一起托着它。你觉得怎样画，才能让人看出他们很小心？',48,22,11,5],
  ['找一台红屏幕的电视机','在画面中间偏下，找一个长方形的脑袋。','它还长着蓝色的腿！你会给电视人换上什么样的脑袋？',54.5,61,6,5],
  ['找到一颗粉色的心','往右上角看，它装在一个小小的框里。','举着心的人站得真高。留意下面的人怎样把他托起来。',87,20,5,5],
  ['找到两个人拼成的剪刀','海豚右边有两个人举起双手，他们的腿交叉在一起。','在比萨市的看画指南里，两人合力剪断了蛇，画出了团结的力量。',65,29,8,11],
  ['找到一只大手','看看墙的下方，找找五根朝不同方向伸出去的手指。','五个人组成一只手。每个人伸出一点力，就能一起做事。',43,85,11,7]
];
const instructions={
  flat:'粗黑线把形状围起来。猫和球各涂一种颜色，没有明暗变化。这叫「平涂」。',
  bounce:'球下面的弧线顺着球的边缘弯，地上几笔像刚才撞了一下。你能想象它弹起的方向吗？',
  ring:'短线从球的周围向外散开。你觉得它在发光，还是在发出声音？同一组线可以有不同的读法。',
  mono:'拿走颜色，黑色轮廓和动作线还在。现在你还看得出猫和球在做什么吗？'
};
document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('[data-mode]').forEach(o=>o.setAttribute('aria-pressed',String(o===btn)));
  const key=btn.dataset.mode;
  $('demo').src='line-lab.svg#'+key;
  $('demo').alt='猫和球。'+instructions[key];
  $('lab-info').textContent=instructions[key];
});
window.startTour({stories,works,urls,source,captions,credit,tasks});
})();
