/* 语言：所有界面文字都在这里。加新语言：在 LIST 里加一项，再照着 zh 写一份。
   网页里带 data-t 的元素换文字，带 data-l 的换朗读标签；会变的文字由游戏调用 LANG.t.xxx(...)。
   建筑等物件的中文名写在各自的模型里（KIND 的 n），其他语言写在 names 里 */
const LANG=(()=>{
  const LIST=[{id:'zh',tag:'zh-CN',n:'中文',logo:'logo.webp'},
    {id:'ja',tag:'ja',n:'日本語',logo:'logo-ja.webp',font:'https://fonts.googleapis.com/css2?family=Mochiy+Pop+One&display=swap'}];
  const TEXT={
    zh:{
      title:'鼠你最卷',canvas:'仓鼠滚轮游戏画面',speed:'速度',results:'结算',
      go:touch=>'点击开卷',allow:'请允许动作感应',normal:'普通模式',run:'运动模式',timed:'限时 3 分钟',pilot:'自动寻路',
      howRun:'拿着手机跑步，仓鼠跟你一起跑',howPilot:'只管跑，仓鼠自己找楼卷',howTilt:'倾斜手机，让仓鼠滚起来',howKeys:'按方向键，让仓鼠滚起来',
      settings:'设置',language:'语言',hamster:'仓鼠',wheel:'滚轮',
      skins:{ham:{classic:'金丝熊',snow:'雪球',panda:'熊猫',calico:'三花',tiger:'小老虎',bee:'小蜜蜂',dino:'小恐龙',santa:'圣诞'},
        wheel:{classic:'经典',rainbow:'彩虹',wood:'原木',melon:'西瓜',donut:'甜甜圈',candy:'糖果',neon:'霓虹',gold:'黄金'}},
      back:'返回',end:'结束',aim:'校准',home:'首页',again:'再卷一次',newbest:'新纪录！',
      album:'图鉴',book:'建筑图鉴',common:'普通建筑',legend:'传奇建筑',shelf:'建筑列表',
      tally:(a,b,n)=>`已收集 ${a} / ${b} 种，一共卷过 ${n} 次`,rolled:n=>`卷过 ${n} 次`,from:n=>`第 ${n} 圈起能卷`,
      ring:n=>`第 ${n} 圈`,best:n=>`最高纪录：第 ${n} 圈`,
      top:'最高速度',homes:'卷起楼房',homesN:n=>`${n} 栋`,most:'卷得最多',none:'还没有',crush:'碾扁对手',fly:'撞飞对手',times:n=>`${n} 次`,time:'用时',clock:(m,s)=>m?`${m} 分 ${s} 秒`:`${s} 秒`,
      steps:'步数',stepsN:n=>`${n} 步`,ago:n=>`离最高纪录还差 ${n} 圈`,tied:'追平最高纪录',nolegend:'这一局还没有卷到',legendN:n=>`传奇建筑 ${n} 种`,share:'分享',drawing:'正在画分享图…',save:'保存图片',hold:'长按图片也能保存',sharepic:'分享图',dare:'你能卷过我吗？',scan:'扫码就能玩',
      titles:{globe:()=>'环球收藏家',reaper:n=>`${n}收割鼠`,fast:()=>'贴地飞行鼠',wrecker:()=>'拆迁大队长',fan:n=>`${n}克星`,steps:()=>'铁腿跑步鼠',crusher:()=>'碾压狂魔',bumper:()=>'碰碰车冠军',sleepy:()=>'刚睡醒的仓鼠',rookie:()=>'见习小卷鼠',local:()=>'街区小卷王'},
      feast:'巨型瓜子出现了！',grow:'滚轮变大！',press:'压实！',got:n=>`卷走${n}！`,big:(n,k)=>`${n}还太大，要第 ${k} 圈`,
      record:n=>`滚到第 ${n} 圈，新纪录！`,crushed:n=>`被${n}碾扁了！`,crushing:n=>`碾扁了${n}！`,hit:n=>`被${n}撞飞了！`,hitting:n=>`撞飞${n}！`,draw:'势均力敌！',
      tapShake:'连点屏幕或用力摇晃手机，挣脱出去！',tap:'连点屏幕，挣脱出去！',space:'连按空格，挣脱出去！',free:'逃出来了，从小滚轮重来！',
      season:n=>`${n}来了！`,seasons:{spring:'春天',summer:'夏天',autumn:'秋天',winter:'冬天'},
      soundOn:'声音：开',soundOff:'声音：关',drag:'用手指拖动来滚',
      noGL:'这个浏览器没有开启 WebGL，画面显示不出来。换 Chrome 或 Edge 试试。',no3D:'这个浏览器显示不了 3D 画面，请换 Chrome 或 Safari 打开',broken:'游戏没有加载完整，请刷新页面再试',
      names:{sesame:'芝麻',toffee:'奶糖',pudding:'布丁'}},
    ja:{
      title:'ハム巻き',canvas:'ハムスターの車輪ゲームの画面',speed:'スピード',results:'結果',
      go:touch=>touch?'タップで巻く！':'クリックで巻く！',allow:'センサーを許可',normal:'ノーマル',run:'ランニング',timed:'3分チャレンジ',pilot:'おまかせ走行',
      howRun:'スマホを持って走れば、ハムも走る！',howPilot:'走るだけでOK！道はハムにおまかせ',howTilt:'スマホを傾けて転がそう！',howKeys:'矢印キーで転がそう！',
      settings:'設定',language:'言語',hamster:'ハムスター',wheel:'車輪',
      skins:{ham:{classic:'ゴールデン',snow:'ゆきだま',panda:'パンダ',calico:'みけ',tiger:'トラ',bee:'ミツバチ',dino:'恐竜',santa:'サンタ'},
        wheel:{classic:'定番',rainbow:'にじ',wood:'木製',melon:'スイカ',donut:'ドーナツ',candy:'キャンディ',neon:'ネオン',gold:'ゴールド'}},
      back:'もどる',end:'終了',aim:'向き補正',home:'ホーム',again:'もう一度巻く',newbest:'新記録！',
      album:'図鑑',book:'建物図鑑',common:'ふつうの建物',legend:'伝説の建物',shelf:'建物リスト',
      tally:(a,b,n)=>`${b}種類中 ${a}種類を収集、合計 ${n}回巻いた`,rolled:n=>`${n}回巻いた`,from:n=>`${n}巻き目から巻ける`,
      ring:n=>`${n}巻き目`,best:n=>`最高記録：${n}巻き目`,
      top:'最高速度',homes:'巻いた建物',homesN:n=>`${n}棟`,most:'いちばん巻いた',none:'まだなし',crush:'つぶした相手',fly:'飛ばした相手',times:n=>`${n}回`,time:'タイム',clock:(m,s)=>m?`${m}分${s}秒`:`${s}秒`,
      steps:'歩数',stepsN:n=>`${n}歩`,ago:n=>`最高記録まであと${n}巻き`,tied:'最高記録に並んだ！',nolegend:'今回はまだ巻いていない',legendN:n=>`伝説の建物 ${n}種類`,share:'シェア',drawing:'画像を作成中…',save:'画像を保存',hold:'画像を長押ししても保存できます',sharepic:'シェア画像',dare:'私を超えられる？',scan:'スキャンしてすぐ遊べる',
      titles:{globe:()=>'世界の名所コレクター',reaper:n=>`${n}ハンター`,fast:()=>'地をはう流れ星',wrecker:()=>'解体隊長',fan:n=>`${n}の天敵`,steps:()=>'鉄の足ランナー',crusher:()=>'ぺちゃんこ職人',bumper:()=>'体当たり王者',sleepy:()=>'寝起きハムスター',rookie:()=>'見習い巻きハム',local:()=>'ご近所の巻き王'},
      feast:'巨大ヒマワリの種が出現！',grow:'車輪が大きくなった！',press:'ぎゅっと圧縮！',got:n=>`${n}を巻き取った！`,big:(n,k)=>`${n}はまだ大きすぎる！${k}巻き目から`,
      record:n=>`${n}巻き目で新記録！`,crushed:n=>`${n}につぶされた！`,crushing:n=>`${n}をつぶした！`,hit:n=>`${n}に飛ばされた！`,hitting:n=>`${n}を飛ばした！`,draw:'互角！',
      tapShake:'画面を連打するか、スマホを振って脱出！',tap:'画面を連打して脱出！',space:'スペースキーを連打して脱出！',free:'脱出成功！巻き直しだ！',
      season:n=>`${n}が来た！`,seasons:{spring:'春',summer:'夏',autumn:'秋',winter:'冬'},
      soundOn:'サウンド：オン',soundOff:'サウンド：オフ',drag:'指でドラッグして転がそう',
      noGL:'このブラウザではWebGLが使えないため、画面を表示できません。ChromeかEdgeでお試しください。',no3D:'このブラウザでは3D画面を表示できません。ChromeかSafariで開いてください',broken:'ゲームを読み込めませんでした。ページを再読み込みしてください',
      names:{sesame:'ごま',toffee:'ミルク',pudding:'プリン',
        cone:'カラーコーン',seed:'ヒマワリの種',bench:'ベンチ',tree:'木',lamp:'街灯',car:'車',bigseed:'巨大ヒマワリの種',
        barber:'床屋',burger:'バーガー店',cafe:'カフェ',bank:'銀行',police:'警察署',hotel:'ホテル',market:'スーパー',court:'バスケコート',tower:'高層ビル',
        donut:'ドーナツ店',icecream:'アイス屋',ramen:'ラーメン屋',florist:'花屋',pet:'ペットショップ',gas:'ガソリンスタンド',fire:'消防署',hospital:'病院',school:'学校',cinema:'映画館',pool:'プール',apartment:'マンション',site:'工事現場',ferris:'観覧車',
        moai:'モアイ像',windmill:'オランダ風車',arc:'凱旋門',colosseum:'コロッセオ',basil:'聖ワシリイ大聖堂',bridge:'タワーブリッジ',empire:'エンパイアステートビル',fuji:'富士山',pisa:'ピサの斜塔',bigben:'ビッグ・ベン',tiantan:'天壇',pyramid:'ピラミッド',liberty:'自由の女神',taj:'タージ・マハル',tokyo:'東京タワー',eiffel:'エッフェル塔'}}};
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
    // 先看网址里的 ?lang=ja，再看上次的选择，都没有就跟着浏览器的语言
    start(){let s=new URLSearchParams(location.search).get('lang');if(!TEXT[s])try{s=localStorage.getItem('lang')}catch(e){}L.set(TEXT[s]?s:/^ja\b/i.test(navigator.language)?'ja':'zh')}};
  return L})();
