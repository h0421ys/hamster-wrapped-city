/* 语言：所有界面文字都在这里。加新语言：在 LIST 里加一项，再照着 zh 写一份。
   网页里带 data-t 的元素换文字，带 data-l 的换朗读标签；会变的文字由游戏调用 LANG.t.xxx(...)。
   建筑等物件的中文名写在各自的模型里（KIND 的 n），其他语言写在 names 里 */
const LANG=(()=>{
  const LIST=[{id:'zh',tag:'zh-CN',n:'中文',logo:'logo-36bb289c.webp'}];
  const TEXT={
    zh:{
      title:'鼠你最卷',canvas:'仓鼠滚轮游戏画面',speed:'速度',results:'结算',
      go:touch=>'点击开卷',allow:'请允许动作感应',normal:'普通模式',timed:'限时 3 分钟',
      howTilt:'手指往哪拖，仓鼠就往哪滚',howKeys:'按方向键，让仓鼠滚起来',
      settings:'设置',hamster:'仓鼠',wheel:'滚轮',
      skins:{ham:{classic:'金丝熊',snow:'雪球',panda:'熊猫',calico:'三花',tiger:'小老虎',bee:'小蜜蜂',dino:'小恐龙',santa:'圣诞'},
        wheel:{classic:'经典',rainbow:'彩虹',wood:'原木',melon:'西瓜',donut:'甜甜圈',candy:'糖果',neon:'霓虹',gold:'黄金'}},
      back:'返回',end:'结束',home:'首页',again:'再卷一次',newbest:'新纪录！',
      album:'图鉴',book:'建筑图鉴',common:'普通建筑',legend:'传奇建筑',shelf:'建筑列表',
      tally:(a,b,n)=>`已收集 ${a} / ${b} 种，一共卷过 ${n} 次`,rolled:n=>`卷过 ${n} 次`,from:n=>`第 ${n} 圈起能卷`,
      ring:n=>`第 ${n} 圈`,best:n=>`最高纪录：第 ${n} 圈`,
      top:'最高速度',homes:'卷起楼房',homesN:n=>`${n} 栋`,most:'卷得最多',none:'还没有',crush:'碾扁对手',fly:'撞飞对手',times:n=>`${n} 次`,time:'用时',clock:(m,s)=>m?`${m} 分 ${s} 秒`:`${s} 秒`,
      steps:'步数',stepsN:n=>`${n} 步`,ago:n=>`离最高纪录还差 ${n} 圈`,tied:'追平最高纪录',nolegend:'这一局还没有卷到',kindN:n=>`${n} 种`,share:'分享',drawing:'正在画分享图…',save:'保存图片',saved:'已保存',unsaved:'没有存成',sharepic:'分享图',dare:'开一局？',
      titles:{globe:()=>'环球收藏家',reaper:n=>`${n}收割鼠`,fast:()=>'贴地飞行鼠',wrecker:()=>'拆迁大队长',fan:n=>`${n}克星`,steps:()=>'铁腿跑步鼠',crusher:()=>'碾压狂魔',bumper:()=>'碰碰车冠军',sleepy:()=>'刚睡醒的仓鼠',rookie:()=>'见习小卷鼠',local:()=>'街区小卷王'},
      feast:'巨型瓜子出现了！',grow:'滚轮变大！',press:'压实！',got:n=>`卷走${n}！`,big:(n,k)=>`${n}还太大，要第 ${k} 圈`,
      record:n=>`滚到第 ${n} 圈，新纪录！`,crushed:n=>`被${n}碾扁了！`,crushing:n=>`碾扁了${n}！`,hit:n=>`被${n}撞飞了！`,hitting:n=>`撞飞${n}！`,draw:'势均力敌！',
      tap:'连点屏幕，挣脱出去！',space:'连按空格，挣脱出去！',free:'逃出来了，从小滚轮重来！',
      season:n=>`${n}来了！`,seasons:{spring:'春天',summer:'夏天',autumn:'秋天',winter:'冬天'},
      soundOn:'声音：开',soundOff:'声音：关',drag:'用手指拖动来滚',
      noGL:'这个浏览器没有开启 WebGL，画面显示不出来。换 Chrome 或 Edge 试试。',no3D:'这个浏览器显示不了 3D 画面，请换 Chrome 或 Safari 打开',broken:'游戏没有加载完整，请刷新页面再试',
      names:{sesame:'芝麻',toffee:'奶糖',pudding:'布丁'}}};
  const L={LIST,id:'zh',t:TEXT.zh,
    name:(k,n)=>L.t.names[k]||n, // n：这种语言没有写名字时用的中文名
    set(id){
      const o=LIST.find(o=>o.id===id)||LIST[0];L.id=o.id;L.t=TEXT[o.id];
      if(o.font&&!o.link)o.link=document.head.appendChild(Object.assign(document.createElement('link'),{rel:'stylesheet',href:o.font}));
      document.documentElement.lang=o.tag;document.title=L.t.title;
      for(const e of document.querySelectorAll('[data-t]'))e.textContent=L.t[e.dataset.t];
      for(const e of document.querySelectorAll('[data-l]'))e.setAttribute('aria-label',L.t[e.dataset.l]);
      const g=document.querySelector('#sign img');g.alt=L.t.title;if(g.getAttribute('src')!==o.logo)g.src=o.logo},
    save(id){try{localStorage.setItem('lang',id)}catch(e){}L.set(id)},
    start(){L.set('zh')}};
  return L})();
