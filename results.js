/* 结算页用到的资料：称号怎么评、四季的天空和飘落物、脚印图案。
   称号的文字在 lang.js 的 titles 里；模型照片在 index.html 的“结算页”一段里拍 */
const RESULTS=(()=>{
  /* 每个称号给这一局打一个分，1 分左右算很厉害。到 GOOD 的都算够格，从里面随机挑一个，这样后期不会每局都是同一个称号；
     没有够格的就取分最高的，都不到 LOW 就按圈数给入门称号。巨型瓜子后期太多，不参加评称号。
     S 是这一局的记录；legends 是卷到的传奇建筑，从最难的排起；common 是普通建筑，从最多的排起 */
  const LOW=.4,GOOD=.8;
  function title(S,run,legends,common){
    const all=legends.filter(k=>k!=='bigseed'),L=all[0];
    const list=[
      ['globe',all.length/10],
      ['reaper',L?.45+(LANDMARKS[L].from-6)/36:0,L],
      ['fast',S.vmax/420],
      ['wrecker',S.homes/170],
      ['fan',common.length?S.kinds[common[0]]/29:0,common[0]],
      ...(run?[['steps',S.steps/4000]]:[['crusher',S.crush/12],['bumper',S.fly/10]])];
    const good=list.filter(t=>t[1]>=GOOD),b=good.length?good[Math.floor(Math.random()*good.length)]:list.reduce((a,c)=>c[1]>a[1]?c:a);
    return b[1]>=LOW?[b[0],b[2]]:[S.top<3?'sleepy':S.top<6?'rookie':'local']}

  // 天空从上到下两种颜色；fall 是飘落物的样子（index.html 里 #fall 的 class）和颜色
  const SKY={spring:{sky:['#a9dcff','#ffe3ee'],fall:['#ff9fc4','#ffc4da','#ffe6ee']},summer:{sky:['#45b9fb','#c9f0ff'],fall:null},
    autumn:{sky:['#ffc98a','#fff0d2'],fall:['#e2492f','#f5902a','#f7c02e']},winter:{sky:['#9dbbe2','#e8f0fb'],fall:['#ffffff']}};

  // 一串仓鼠脚印：四个小脚趾加一个脚掌，左右交错往前走。网页里用 SVG，分享图上用同一份数据画
  const STEPS=[[12,31],[38,13],[64,31],[92,13]],TOES=[[-6,-3,-30],[-2.3,-6.6,-10],[2.3,-6.6,10],[6,-3,30]];
  const PAWS=`<svg class="paws" viewBox="0 0 108 44" aria-hidden="true">${STEPS.map(([x,y])=>`<g transform="translate(${x} ${y}) rotate(78)"><ellipse cy="3" rx="5" ry="4.4"/>${TOES.map(([a,b,q])=>`<ellipse cx="${a}" cy="${b}" rx="1.7" ry="3" transform="rotate(${q} ${a} ${b})"/>`).join('')}</g>`).join('')}</svg>`;

  /* 分享图：竖版 3:4。d 是 index.html 整理好的这一局的资料，pics 里的图都是画好的画布；HALF 是风景从中间到边上有多远，越大仓鼠越小 */
  const W=1080,H=1440,HALF=13.1,INK='#33384a',CARD='#fffdf6',HOT='#ff6a4d';
  // 二维码：正式链接，33×33 格，每行一个十六进制数。换网址要重新生成
  const QR='1fd98c87f,1057d6441,1753e3d5d,17477585d,175e3845d,1043b6641,1fd55557f,b4500,13fa5d297,930aeb1c,1cc1b1b5d,1b1794125,42a8743,19394f2a8,d4deb47c,b319539d,12c4612f0,101c2fd57,9d43f36d,1390c245d,1ac016d08,12b888e3c,17580f603,148fab617,1b59d01f0,16bcb16,1fdfab354,1057edd1d,1755daff3,17559472d,174be233b,10454347f,1fd57e1b0'.split(',').map(r=>[...parseInt(r,16).toString(2).padStart(33,'0')]);
  function poster(d){
    const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),P=d.pics,SANS='system-ui,"PingFang SC","Hiragino Sans","Microsoft YaHei",sans-serif';
    const box=(x,y,w,h,r,color)=>{g.fillStyle=color;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill()};
    const oval=(x,y,a,b,color,turn=0)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,turn,0,Math.PI*2);g.fill()};
    // 小模型的图四周有空白，找出真正有东西的那一块，画出来才够大
    const ink=p=>{const{width:w,height:h}=p,a=p.getContext('2d').getImageData(0,0,w,h).data;let l=w,t=h,r=0,b=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>40){l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}return r>l?[l,t,r-l,b-t]:[0,0,w,h]};
    // 写字：太长就缩小到 max 以内；返回实际宽度
    const say=(s,x,y,px,{color=INK,align='left',font=d.font,bold=400,edge=0,max=1e4}={})=>{
      g.font=`${bold} ${px}px ${font}`;const w=g.measureText(s).width;if(w>max){px*=max/w;g.font=`${bold} ${px}px ${font}`}
      g.textAlign=align;g.textBaseline='middle';if(edge){g.lineJoin='round';g.lineWidth=edge;g.strokeStyle=INK;g.strokeText(s,x,y)}g.fillStyle=color;g.fillText(s,x,y);return Math.min(w,max)};
    // 风景和仓鼠：和结算页同一个画面，拉远一点，把地方让给成绩
    const Z=11/HALF,vh=844*Z,top=-6,base=top+vh*.914,D=756*Z,left=(W-D)/2,sky=g.createLinearGradient(0,0,0,680*Z);
    sky.addColorStop(0,d.sky[0]);sky.addColorStop(1,d.sky[1]);g.fillStyle=d.land;g.fillRect(0,0,W,H);g.fillStyle=sky;g.fillRect(0,0,W,600*Z);
    if(d.sun)for(const[r,a]of[[104,'2e'],[82,'55'],[62,'ff']])oval(170,122,r*Z,r*Z,'#ffe45c'+a);
    g.drawImage(P.scene,0,top,W,vh);oval(W/2,top+vh*.91,280*Z,21*Z,'#1d213066');g.drawImage(P.wheel,left,base-D,D,D);
    if(d.fall)for(let i=0;i<26;i++){const x=(i*397+60)%W,y=((i*263+90)%860)*Z,s=8+i%4*2.6;if(d.snow)oval(x,y,s*.8,s*.8,'#fff');
      else{g.save();g.translate(x,y);g.rotate(i*1.9);g.fillStyle=d.fall[i%d.fall.length];g.beginPath();g.moveTo(-s*1.3,0);g.quadraticCurveTo(0,-s*1.3,s*1.3,0);g.quadraticCurveTo(0,s*1.1,-s*1.3,0);g.fill();g.restore()}}
    {const{w,h,x,y}=d.ham;g.drawImage(P.ham,left+x*D,base-(y+h)*D,w*D,h*D)} // 仓鼠最后画，花瓣和雪不会贴到脸上
    say(d.title,W/2,704,92,{color:'#fff',align:'center',edge:18,max:890});
    // 成绩牌：第一行是模式、圈数、纪录，下面一行一项，左边名字和数字，右边图
    const L=76,R=1004;box(40,770,1000,440,38,INK+'26');box(40,762,1000,440,38,CARD);
    d.chips.forEach((s,i)=>{const two=d.chips.length>1,h=two?42:60,px=two?25:33,y=two?774+i*47:784;g.font=`400 ${px}px ${d.font}`;const w=g.measureText(s).width+px*1.3;box(66,y,w,h,15,i?'#33384a1f':INK);say(s,66+w/2,y+h/2+1,px,{color:i?INK:'#fff',align:'center'})});
    const ringW=say(d.ring,W/2,818,90,{align:'center',max:350});
    if(d.fresh){g.font=`400 38px ${d.font}`;const w=g.measureText(d.fresh).width+44;box(1014-w,784,w,60,15,HOT);say(d.fresh,1014-w/2,815,38,{color:'#fff',align:'center'})}
    else if(d.best)say(d.best,R,815,32,{align:'right',max:R-W/2-ringW/2-24});
    // 每一行：名字、数字、图，图紧跟在字后面，不要离远
    g.font=`400 36px ${SANS}`;const X=L+Math.max(...[d.heading,...d.rows.map(r=>r.a)].map(a=>g.measureText(a).width))+24,GAP=30;
    const mid=937,th=142;say(d.heading,L,mid,36,{font:SANS});const from=d.count?X+say(d.count,X,mid,48,{font:SANS,bold:800})+GAP:X,tw=Math.min(212,(R-from-24)/3);
    if(!d.loot.length)say(d.none,X,mid,36,{font:SANS,max:R-X});
    d.loot.forEach(({pic,n},i)=>{const x=from+i*(tw+12),y=mid-th/2,k=162;g.save();box(x,y,tw,th,20,d.tint);g.clip();g.drawImage(pic,x+(tw-k)/2,y+(th-k)/2,k,k);g.restore();
      g.font=`400 32px ${d.font}`;const s='×'+n,q=g.measureText(s).width+22;box(x+tw-q-6,y+th-48,q,42,12,INK);say(s,x+tw-6-q/2,y+th-26,32,{color:'#fff',align:'center'})});
    d.rows.forEach(({a,b,pics=[],paws},i)=>{const y=1050+i*61;g.fillStyle='#33384a1f';g.fillRect(L,y-31,R-L,2);
      say(a,L,y+1,36,{font:SANS});let x=X+say(b,X,y+1,48,{font:SANS,bold:800,max:440})+GAP;
      for(const p of pics){const[u,v,pw,ph]=ink(p),k=Math.min(57/ph,150/pw);g.drawImage(p,u,v,pw,ph,x,y-ph*k/2,pw*k,ph*k);x+=pw*k+14}
      if(paws){g.save();g.translate(x,y-26);g.scale(1.2,1.2);for(const[a,b]of STEPS){g.save();g.translate(a,b);g.rotate(78*Math.PI/180);oval(0,3,5,4.4,'#b86d35');for(const[u,v,q]of TOES)oval(u,v,1.7,3,'#b86d35',q*Math.PI/180);g.restore()}g.restore()}});
    // 最下面：logo、一句话、二维码
    g.drawImage(d.logo,46,1226,226,226*d.logo.naturalHeight/d.logo.naturalWidth);
    say(d.dare,553,1324,92,{color:'#fff',align:'center',edge:18,max:500});
    box(838,1230,198,198,20,INK+'26');box(838,1224,198,198,20,'#fff');g.fillStyle='#1c1a26';QR.forEach((r,y)=>r.forEach((v,x)=>{if(v==='1')g.fillRect(838+16.5+x*5|0,1224+16.5+y*5|0,5,5)}));
    return c}
  return{title,SKY,PAWS,HALF,poster}
})();
