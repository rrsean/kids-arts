// Cover images are relative to the artists directory. Titles also power the museum search.
window.artistCatalog = [
  {id:'haring', name:'凯斯·哈林', en:'Keith Haring', years:'1958–1990', color:'#ffda29',
    cover:'https://haring.com/wp-content/uploads/page/artist/1986-pop-shop-nyc-02-1024x692.jpg',
    art:'哈林在波普商店里', hook:'小人没有脸，怎么看出他在跳舞？', lab:'动作线',
    works:['地铁粉笔画 站台上的星星', '托起红心', '橙色的墙 反毒壁画 CrackIsWack', '我们年轻人', '整个世界 Tuttomondo'],
    keywords:'基斯哈林 凯斯哈林 街头艺术 红心'},
  {id:'escher',name:'埃舍尔',en:'M. C. Escher',years:'1898–1972',color:'#9dc9ff',
    cover:'https://storagezoomaprd.blob.core.windows.net/escher-production-silverstripe-assets-public/Uploads/Masterpiece/268-hand-met-spiegelende-bol-zelfportret-in-bolspiegel.webp',
    art:'手与反光球',hook:'水往低处流，怎么又回到高处？',lab:'密铺',
    works:['手与反光球', '昼与夜', '爬行动物', '画手', '瀑布'],
    keywords:'埃舍尔 艾舍尔 埃雪 埃歇尔 毛里茨科内利斯埃舍尔 版画 数学 楼梯 密铺'},
  {id:'klee',name:'保罗·克利',en:'Paul Klee',years:'1879–1940',color:'#ffad83',
    cover:'../assets/img/klee_senecio.jpg', art:'塞内西奥',hook:'把颜色排成一队，能听到节拍吗？',lab:'色彩节奏',
    works:['塞内西奥', '红气球', '鸣啭机', '鱼的魔法', '猫与鸟'],
    keywords:'保罗克利 克莱 保罗克里 包豪斯 色彩 音乐 节奏'},
  {id:'miro',name:'胡安·米罗',en:'Joan Miró',years:'1893–1983',color:'#97dfbd',
    cover:'../assets/img/miro_harlequin_carnival.jpg',art:'丑角的狂欢节',hook:'房间里开派对，谁请来了梯子？', lab:'连点',
    works:['农场', '丑角的狂欢节', '世界的诞生', '荷兰室内', '蓝II'],
    keywords:'胡安米罗 霍安米罗 超现实主义 丑角的狂欢节 星座'},
  {id:'picasso',name:'巴勃罗·毕加索',en:'Pablo Picasso',years:'1881–1973',color:'#ffa9c3',
    cover:'../assets/img/picasso_don_quixote.jpg',art:'堂吉诃德', hook:'一张脸，能同时看到正面和侧面吗？',lab:'拼脸',
    works:['小美食家', '吉他', '三个音乐家', '母山羊', '堂吉诃德'],
    keywords:'巴勃罗毕加索 巴勃洛毕加索 立体主义 立体派 堂吉诃德 保罗 皮埃罗 阿维尼翁的少女'},
  {id:'kusama',name:'草间弥生',en:'Yayoi Kusama',years:'1929–2026',color:'#d1bbff',
    cover:'https://content.ngv.vic.gov.au/col-images/api/EXHI071113/1280',art:'跳舞的南瓜',hook:'一间小屋，怎么装得下无数个你？',lab:'圆点',
    works:['跳舞的南瓜', '纳西索斯花园 银球花园', '沉迷圆点', '消融之屋', '无限镜屋 我的心满是闪烁的光'],
    keywords:'草間彌生 草间弥生 波点 南瓜 镜子 装置艺术 圆点 无限镜屋'},
  {id:'basquiat',name:'巴斯奎特',en:'Jean-Michel Basquiat',years:'1960–1988',color:'#80ddd7',
    cover:'https://www.thebroad.org/sites/default/files/styles/webp_convert_only/public/art/basquiat_with_strings.jpg.webp?itok=Jha_ISpV',art:'弦乐伴奏之二',hook:'为什么他把字划掉，你却更想读了？',lab:'图文',
    works:['弦乐伴奏之二 王冠 With Strings Two','牛肋骨与长角牛 Beef Ribs Longhorn','眼睛与鸡蛋 煎鸡蛋 Eyes and Eggs','号手 Horn Players','金色说书人 Gold Griot'],
    keywords:'让米歇尔巴斯奎特 让米歇尔巴斯基亚 巴斯奇亚 巴斯奎亚特 巴斯凯特 巴斯基亚 达斯奎特 Basquiat 皇冠 SAMO 涂鸦 街头艺术 爵士乐 新表现主义 骨头'}
].map(a=>({...a, page:a.id==='haring'?'keith-haring.html':'visit.html?artist='+a.id}));

window.findArtists = function(query, minLength=2) {
  const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f·•.‐‑–—\-\s，、《》]/g,'');
  const q=fold(query);
  if(q.length<minLength)return [];
  return window.artistCatalog.flatMap(a=>{
    const hit=a.works.findIndex(title=>fold(title).includes(q));
    const byName=[a.name,a.en,a.art,'艺术家图书馆',...a.keywords.split(' ')].some(s=>fold(s).includes(q));
    if(hit<0 && !byName)return [];
    const hash=hit>0?'#works-'+(hit+1):'#works';
    return [{...a,hash,match:hit}];
  });
};
