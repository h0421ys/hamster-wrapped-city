/* 皮肤：仓鼠和滚轮的样子都在这里，名字写在 lang.js 的 skins 里。
   加新皮肤：在 HAM 或 WHEEL 里加一项，再到 lang.js 补上每种语言的名字，设置页会自动多出一格 */
const SKINS=(()=>{
  const T3=window.THREE,TAU=Math.PI*2;
  const cone=(m,x,y,z,r,h,c,n=5,lean=0)=>m.add(new T3.ConeGeometry(r,h,n),c,v=>{v.x+=x+lean*(v.y/h+.5);v.y+=y+h/2;v.z+=z});

  /* 仓鼠。脸朝 +x，背在 +y，身长约从 -.7 到 .9，背高约 .95。
     fur 毛色，dark 背上的深色，belly 肚皮和嘴边，ear 耳朵，inner 耳朵里面，leg 四条腿，paw 脚掌，dot 左上角圈数图中间的圆点
     cut 每一段身体再切几份（花纹要细才需要）；coat(x, s, z, 原来的颜色) 给每一小块皮毛上色：x 前后，s 从 -1 肚皮到 1 背脊，z 左右；more 加配件 */
  const HAM=[
    {id:'classic'},
    {id:'snow',fur:'#f7f9ff',dark:'#8d9ab8',belly:'#ffffff',ear:'#c3cce0',leg:'#ffffff',dot:'#aab6d2'},
    {id:'panda',fur:'#ffffff',dark:'#ffffff',belly:'#ffffff',ear:'#2b2d3a',inner:'#4a4d5e',leg:'#2b2d3a',paw:'#2b2d3a',dot:'#2b2d3a',cut:2,
      coat:(x,s,z,c)=>x>.02&&x<.27?'#2b2d3a':c,
      more:m=>{for(const z of[-1,1])m.blob(.69,.6,z*.24,.1,.13,.07,'#2b2d3a').blob(.775,.645,z*.29,.025,.03,.025,'#fff',0)}},
    {id:'calico',fur:'#fffaf0',dark:'#fffaf0',belly:'#fffaf0',ear:'#f0933c',leg:'#fffaf0',dot:'#f0933c',cut:2,
      coat:(x,s,z,c)=>s<-.2?c:x>.38&&x<.72&&s>.3?(z>0?'#f0933c':'#3b3540'):x>-.3&&x<.12&&z>-.25?'#f0933c':x<-.36||x>-.02&&x<.24&&z<0?'#3b3540':c},
    {id:'tiger',fur:'#ff9d2e',dark:'#ff9d2e',belly:'#fff6e4',ear:'#ff9d2e',inner:'#fff6e4',leg:'#ff9d2e',dot:'#ff9d2e',cut:3,
      coat:(x,s,z,c,i)=>x<.55&&i%3===1&&s>-.25?'#2f2a35':c,
      more:m=>{for(const[x,y,w]of[[.62,.765,.3],[.7,.712,.2]])m.box(x,y,0,.05,.05,w,'#2f2a35')}},
    {id:'bee',fur:'#ffd02e',dark:'#ffd02e',belly:'#ffe58f',ear:'#ffd02e',inner:'#3a3140',leg:'#3a3140',paw:'#3a3140',dot:'#ffc21a',cut:2,
      coat:(x,s,z,c,i)=>x<.36&&i%4>1?'#3a3140':c,
      more:m=>{for(const z of[-1,1]){m.add(new T3.IcosahedronGeometry(1,1),'#e4f6ff',v=>{const a=v.x*.24,b=v.y*.33+.3,t=v.z*.03;v.set(-.1+a-b*.75,.92+b*.42+t,z*(.06+b*.8))});
        m.strut([.62,.84,z*.1],[.76,1.1,z*.2],.04,.04,'#3a3140').blob(.77,1.13,z*.2,.075,.075,.075,'#3a3140')}cone(m,-.8,.3,0,.08,.2,'#3a3140')}},
    {id:'dino',fur:'#5ecb6b',dark:'#3fae58',belly:'#fff1c4',ear:'#5ecb6b',inner:'#3fae58',leg:'#5ecb6b',paw:'#3fae58',dot:'#5ecb6b',
      more:m=>{for(const[x,y,h]of[[.42,.86,.24],[.16,.88,.32],[-.12,.91,.36],[-.38,.84,.3],[-.58,.66,.22]])cone(m,x,y,0,h*.55,h,'#ff8a3d',4,-.08);
        m.strut([-.6,.36,0],[-1.02,.5,0],.26,.06,'#5ecb6b')}},
    {id:'santa',dot:'#e23b3b',
      more:m=>{m.lathe(.44,.9,0,[[.3,0],[.33,.05],[.3,.12]],'#ffffff',10).lathe(.44,1,0,[[.28,0],[.2,.2],[.13,.36]],'#e23b3b',8);
        m.strut([.44,1.32,0],[.16,1.46,0],.24,.14,'#e23b3b').blob(.1,1.44,0,.11,.11,.11,'#ffffff');
        m.add(new T3.TorusGeometry(.43,.075,5,12),'#e23b3b',v=>{const z=v.x,y=v.y,x=v.z;v.set(x+.3,y+.49,z)});
        for(const z of[-1,1])m.box(.2,.2,z*.45,.16,.36,.06,z>0?'#2f9e55':'#e23b3b')}}
  ];
  for(const h of HAM)for(const[k,v]of Object.entries({fur:'#e79a4c',dark:'#b86d35',belly:'#fff1da',inner:'#f7a7a5',paw:'#f7a7a5'}))h[k]||=v;
  for(const h of HAM){h.ear||=h.fur;h.leg||=h.fur;h.dot||=h.fur}

  /* 滚轮。H 是轮圈半径，轮轴沿 z，两侧的圈在 z=±.75；楼从 H 往外贴，所以装饰别比 H 高出太多，踏板之间也要留缝，才看得见仓鼠。
     fire：跑快时脚下火星的四种颜色，从刚冒出来到快熄灭 */
  // 沿着轮圈摆 n 个方块：r 离中心多远，t 厚（径向），l 长（沿圆周），w 宽（沿轮轴），c(i) 第 i 块的颜色
  const ring=(m,n,r,t,l,z,w,c,off=0)=>{for(let i=0;i<n;i++){const q=(i+off)/n*TAU,C=Math.cos(q),S=Math.sin(q);m.add(new T3.BoxGeometry(t,l,w),typeof c==='function'?c(i):c,v=>{const x=v.x+r,y=v.y;v.set(x*C-y*S,x*S+y*C,v.z+z)})}return m};
  const dots=(m,n,r,z,s,c,off=0,det=0)=>{for(let i=0;i<n;i++){const q=(i+off)/n*TAU;m.blob(Math.cos(q)*r,Math.sin(q)*r,z,s,s,s*.8,c(i),det)}return m};
  const hoop=(m,r,t,z,c,n=24,k=5)=>m.add(new T3.TorusGeometry(r,t,k,n),c,v=>{v.z+=z});
  const both=f=>{for(const s of[-1,1])f(s*.75,s)},of=a=>i=>a[i%a.length];
  const RB=['#ff5a5a','#ff9f35','#ffdc3d','#4fcf6b','#3fa9ff','#9a6bff'],SW=['#fff27a','#ff5f7e','#5ad1ff','#ffffff','#8be07a'];
  const WHEEL=[
    {id:'classic'},
    {id:'rainbow',fire:['#ffdc3d','#4fcf6b','#3fa9ff','#ff5f9e'],make(m,H){ring(m,18,H-.05,.1,.24,0,1.5,of(RB));both(z=>ring(m,24,H-.05,.26,.37,z,.16,i=>RB[Math.floor(i/4)]))}},
    {id:'wood',make(m,H){ring(m,16,H-.05,.12,.3,0,1.46,of(['#d9a266','#c98f4e','#e3b27a']));
      both((z,s)=>{ring(m,12,H-.04,.28,.71,z,.16,of(['#9a6236','#87532c']));dots(m,12,H-.04,z+s*.09,.055,()=>'#f2d9a8',.5)})}},
    {id:'melon',fire:['#ffe3e3','#ff8f8f','#ff4f5e','#4fae4a'],make(m,H){ring(m,18,H-.06,.1,.24,0,1.4,'#ff5964');
      for(const z of[-.42,0,.42])dots(m,18,H-.12,z,.05,()=>'#3a2530',0);
      both(z=>{ring(m,24,H-.16,.1,.33,z,.13,'#ff5964');ring(m,24,H-.07,.09,.36,z,.14,'#f4ffd9');ring(m,24,H+.05,.17,.38,z,.16,of(['#2f8f46','#7fd05f']))})}},
    {id:'donut',fire:['#ffffff','#ffd1e6','#ff9ccb','#e0669f'],make(m,H){ring(m,18,H-.04,.1,.2,0,1.5,of(['#e8b36c','#f3cd92']));
      both((z,s)=>{hoop(m,H-.02,.17,z-s*.05,'#d99a52');hoop(m,H-.02,.16,z+s*.03,'#ff8fc4');
        for(let i=0;i<20;i++){const q=(i+.3)/20*TAU,r=H-.02+[.05,-.06,.01][i%3],a=i*2.1;m.add(new T3.BoxGeometry(.15,.05,.05),SW[i%5],v=>{const x=v.x*Math.cos(a)-v.y*Math.sin(a),y=v.x*Math.sin(a)+v.y*Math.cos(a);v.set(Math.cos(q)*r+x,Math.sin(q)*r+y,z+s*.185+v.z)})}})}},
    {id:'candy',fire:['#ffffff','#c9fff0','#6fe3c8','#ff9ccb'],make(m,H){ring(m,18,H-.05,.1,.2,0,1.5,of(['#ffffff','#8fe8d2']));
      both((z,s)=>{ring(m,24,H-.05,.22,.37,z,.16,of(['#57d3b5','#ffffff']));dots(m,12,H-.05,z+s*.1,.12,of(['#ff7fb0','#ffd84a','#8a7bff']),.5,1)})}},
    {id:'neon',fire:['#ffffff','#7df3ff','#2fdcff','#ff4fa8'],make(m,H){ring(m,18,H-.04,.1,.2,0,1.46,'#343852');both(z=>ring(m,24,H-.03,.24,.36,z,.15,'#23263c'));
      m.lit(1,1);ring(m,6,H-.1,.06,.09,0,1.5,'#45e2ff');both((z,s)=>hoop(m,H+.04,.05,z+s*.08,'#45e2ff',24,4));m.lit(1,0);ring(m,6,H-.1,.06,.09,0,1.5,'#ff62b2',.5);both((z,s)=>hoop(m,H-.13,.05,z+s*.08,'#ff62b2',24,4));m.lit()}},
    {id:'gold',fire:['#fffbe0','#ffe98a','#ffcf3d','#e09a1c'],make(m,H){ring(m,18,H-.05,.1,.22,0,1.5,of(['#ffd44d','#ffe58c']));
      both((z,s)=>{ring(m,24,H-.06,.22,.37,z,.16,of(['#f2b62c','#ffcf45']));ring(m,12,H+.1,.16,.2,z,.16,'#f2b62c');dots(m,12,H-.06,z+s*.09,.09,of(['#ff4f5e','#3fa9ff','#3fcf8a']),.5)})}}
  ];
  const find=(L,id)=>L.find(o=>o.id===id)||L[0];
  return{HAM,WHEEL,ham:id=>find(HAM,id),wheel:id=>find(WHEEL,id)}
})();
