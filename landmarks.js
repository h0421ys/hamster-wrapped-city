/* 世界知名建筑：和普通楼房一样，全部用带顶点色的方块和多面体搭成。
   w,h,d 主体尺寸（进游戏时会按街区大小再放大，见 index.html；rise 是额外拔高的倍数）；from 第几圈才能卷；len 占轮圈的弧长；正面朝 +z，右侧面朝 +x（镜头只看得到这两面） */
const LANDMARKS=(()=>{
  const T3=window.THREE,mix=(a,b,t)=>a+(b-a)*t,segs=(m,h)=>m.lite?1:Math.max(1,Math.ceil(h/.5/(m.cut||1))); // 要弯的那份才切细
  // 从 a 点到 b 点的斜柱子，两头可以不一样粗
  const strut=(m,a,b,w0,w1,c)=>m.add(new T3.BoxGeometry(1,1,1,1,segs(m,Math.abs(b[1]-a[1])),1),c,v=>{const t=v.y+.5,w=mix(w0,w1,t);v.set(mix(a[0],b[0],t)+v.x*w,mix(a[1],b[1],t),mix(a[2],b[2],t)+v.z*w)});
  // 上下大小不同的方台
  const taper=(m,x,y,z,w0,d0,w1,d1,h,c)=>m.add(new T3.BoxGeometry(1,1,1,1,segs(m,h),1),c,v=>{const t=v.y+.5;v.set(x+v.x*mix(w0,w1,t),y+t*h,z+v.z*mix(d0,d1,t))});
  // 旋转体：prof 是从下到上的 [半径, 高度]
  const lathe=(m,x,y,z,prof,c,n=10)=>m.add(new T3.LatheGeometry(prof.map(p=>new T3.Vector2(...p)),n),c,v=>{v.x+=x;v.y+=y;v.z+=z});
  // 贴在墙上的圆盘，side 为真时朝右
  const disc=(m,x,y,z,r,t,c,side)=>m.add(new T3.CylinderGeometry(r,r,t,12),c,v=>{const u=v.x,h=v.y,w=v.z;side?v.set(x+h,y+w,z+u):v.set(x+u,y+w,z+h)});
  // 尖拱门，side 为真时朝右
  const arch=(m,x,y,z,w,h,c,side,t=.12)=>m.add(new T3.BoxGeometry(1,1,1,2,segs(m,h),1),c,v=>{const u=v.x*w,q=v.y+.5,k=q*h*(q===1&&Math.abs(v.x)>.4?.72:1);side?v.set(x+v.z*t,y+k,z+u):v.set(x+u,y+k,z+v.z*t)});
  // 铁架塔：lv 是每层的 [高度, 半宽, 柱子粗细]，颜色按层轮换；四面都有交叉斜撑
  const lattice=(m,lv,cs,brace=.55)=>{for(let i=0;i<lv.length-1;i++){const[y0,r0,w0]=lv[i],[y1,r1,w1]=lv[i+1],c=cs[i%cs.length];
    for(const x of[-1,1])for(const z of[-1,1])strut(m,[x*r0,y0,z*r0],[x*r1,y1,z*r1],w0,w1,c);
    if(i)for(const s of[-1,1])for(const q of[-1,1]){const w=Math.min(w0,w1)*brace;strut(m,[-q*r0,y0,s*r0],[q*r1,y1,s*r1],w,w,c);strut(m,[s*r0,y0,-q*r0],[s*r1,y1,q*r1],w,w,c)}}};
  // 底层四面的大拱
  const arches=(m,r0,r1,y,h,t,c)=>{const N=8;for(const s of[-1,1])for(const side of[0,1])for(let i=0;i<N;i++){
    const p=q=>{const a=Math.PI*q/N,k=y+h*Math.sin(a),r=mix(r0,r1,k/(y+h));return[-Math.cos(a)*r*.86,k,s*r]},f=([u,k,o])=>side?[o,k,u]:[u,k,o],A=p(i),B=p(i+1);
    m.add(new T3.BoxGeometry(1,1,1),c,v=>{const q=v.x+.5,g=f([mix(A[0],B[0],q),mix(A[1],B[1],q)+v.y*t,mix(A[2],B[2],q)]);side?v.set(g[0]+v.z*t,g[1],g[2]):v.set(g[0],g[1],g[2]+v.z*t)})}};

  // 绕着中心摆一块方块：a 是朝向，(x,z) 是方块中心
  const turn=(m,x,y,z,a,w,h,d,c)=>m.add(new T3.BoxGeometry(w,h,d,1,segs(m,h/2),1),c,v=>{const u=v.x,q=v.z;v.set(x+u*Math.cos(a)+q*Math.sin(a),v.y+y+h/2,z-u*Math.sin(a)+q*Math.cos(a))});
  // 条纹洋葱顶：一瓣一个颜色，tw 是往上拧的角度
  const swirl=(m,x,y,z,r,cs,tw=0,n=12)=>{const prof=[[.7,0],[1.02,.3],[1.08,.68],[.86,1.12],[.45,1.52],[.1,1.9],[0,2]].map(p=>new T3.Vector2(p[0]*r,p[1]*r));
    for(let i=0;i<n;i++)m.add(new T3.LatheGeometry(prof,1,i/n*Math.PI*2,Math.PI*2/n),cs[i%cs.length],v=>{const a=v.y/r*tw,u=v.x,q=v.z;v.set(x+u*Math.cos(a)-q*Math.sin(a),v.y+y,z+u*Math.sin(a)+q*Math.cos(a))});
    m.box(x,y+r*1.9,z,.12,.55,.12,'#ffcf3a').box(x,y+r*1.9+.28,z,.36,.1,.1,'#ffcf3a')};

  // 风车的四片风叶，圆心在原点；游戏里单独转
  const sails=m=>{for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,C=Math.cos(a),S=Math.sin(a),b=(x,y,w,h,d,c,z=0)=>m.add(new T3.BoxGeometry(w,h,d,1,segs(m,h),1),c,v=>{const u=v.x+x,q=v.y+y;v.set(u*C-q*S,u*S+q*C,v.z+z)});
    b(0,2.1,.2,4.2,.16,'#6b4632');b(.5,2.65,.86,2.9,.07,'#fff6e2');for(const y of[1.25,2.2,3.15,4.05])b(.45,y,1,.1,.14,'#a8744f');b(.93,2.65,.1,2.9,.14,'#a8744f')}
    disc(m,0,0,.08,.36,.3,'#ef3f3f');return m};

  return{
  moai:{n:'复活节岛石像',w:10,h:8.4,d:4,from:6,len:9,c:'#8f96a8',make:m=>{
    const A='#a3a9ba',B='#7d8498',C='#c3c9d8',D='#33384a';
    m.box(0,0,0,10,.45,4,'#8fc42e').box(0,.45,-.1,9.3,.5,2.8,'#b5a48c');for(const x of[-3.2,0,3.2])m.box(x,.5,1.32,1.5,.4,.1,'#9c8a72');
    [[-3.2,1.3,0],[.05,1.5,1],[3.25,1.22,0]].forEach(([x,k,hat])=>{const b=(dx,y,z,w,h,d,c)=>m.box(x+dx*k,.95+y*k,z*k-.1,w*k,h*k,d*k,c),t=(y,z,w0,d0,w1,d1,h,c)=>taper(m,x,.95+y*k,z*k-.1,w0*k,d0*k,w1*k,d1*k,h*k,c);
      t(0,0,1.75,1.5,1.5,1.15,1.35,B);t(1.3,.15,1.25,1.25,1.5,1.4,.55,A);t(1.8,.12,1.5,1.35,1.3,1.1,2.35,A); // 身体、下巴、脸
      b(0,3.2,.78,1.5,.36,.42,C);b(0,2.1,.95,.42,1.2,.5,C);b(0,2,1,.58,.3,.5,C);b(0,1.55,.84,.8,.14,.3,B);b(0,1.72,.84,.72,.13,.34,C); // 眉骨、长鼻子、噘嘴
      for(const q of[-1,1]){b(q*.42,2.85,.7,.36,.32,.14,D);b(q*.82,1.9,.05,.2,1.5,.42,B)}
      if(hat){m.cyl(x,.95+4.1*k,0,.7*k,.78*k,.62*k,'#c4573f',9).cyl(x,.95+4.7*k,0,.4*k,.36*k,.25*k,'#a84632',8)}})}},
  windmill:{n:'荷兰风车',w:8.6,h:12.2,d:5.4,from:7,len:12,c:'#ef7f5a',hub:[0,7.9,2.55],sails,make:m=>{
    const B='#c46a4a',W='#fff6e8',T='#3f8f7a',D='#6b4632';
    m.box(0,0,0,8.6,.3,5.4,'#8ed23c');['#ff5a6e','#ffd23f','#ff8ac0','#fff'].forEach((c,i)=>{for(const x of[-3.7,-3,-2.3,2.3,3,3.7])m.box(x,.3,2.3-i*.62,.34,.42,.3,c)}); // 郁金香
    m.cyl(0,.3,0,2.05,1.85,2.3,B,8).cyl(0,2.6,0,2.55,2.55,.2,W,8);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;m.box(Math.cos(a)*2.4,2.8,Math.sin(a)*2.4,.12,.5,.12,W)}m.cyl(0,3.25,0,2.5,2.5,.1,W,8);
    m.cyl(0,2.8,0,1.75,1.2,4.3,T,8).cyl(0,7.1,0,1.42,1.42,.22,W,8);lathe(m,0,7.3,0,[[1.38,0],[1.3,.7],[.85,1.35],[0,1.7]],'#ef7f5a',8);
    m.box(0,.3,1.75,.9,1.5,.2,D).box(0,.3,1.82,.62,1.25,.14,W).box(0,7.65,1.6,.42,.5,1.7,D);for(const y of[3.7,5.4])m.box(0,y,1.4-(y-3.7)*.12,.62,.75,.3,W).box(0,y+.1,1.48-(y-3.7)*.12,.42,.55,.24,'#39425e').box(1.4-(y-3.7)*.12,y,0,.3,.75,.62,W).box(1.48-(y-3.7)*.12,y+.1,0,.24,.55,.42,'#39425e');
    if(!m.lite){const i=m.p.length;sails(m);for(let k=i;k<m.p.length;k+=3){m.p[k+1]+=7.9;m.p[k+2]+=2.55}m.spin=[i/3,m.p.length/3]}}},
  arc:{n:'凯旋门',w:9.6,h:9.8,d:5.4,from:9,len:10,c:'#efdcb8',make:m=>{
    const A='#f3e3c3',B='#dcc597',C='#fff4dc',D='#8f7a5e',N=8,r=1.55,y=3.9;
    m.box(0,0,0,9.6,.25,5.4,'#cfc6b4');
    for(const s of[-1,1]){m.box(s*3,.25,0,2.9,6.3,4.6,A).box(s*3,.25,0,3.1,.7,4.8,B).box(s*3,3.7,0,3.02,.25,4.72,B);
      m.box(s*3,1.5,2.36,1.5,1.8,.2,B).box(s*3-.3,1.6,2.46,.4,1.3,.2,C).box(s*3+.3,1.6,2.46,.4,1.55,.2,C).box(s*3,4.4,2.34,1.7,1.1,.12,C).box(s*3,4.55,2.38,1.4,.8,.12,B)} // 浮雕
    for(let i=0;i<N;i++){const x=-r+(i+.5)*2*r/N,k=y+Math.sqrt(r*r-x*x);m.box(x,k,0,2*r/N,6.55-k,4.6,A).box(x,k-.02,2.32,2*r/N,.28,.14,C)}
    for(const x of[-1.62,1.62])m.box(x,3.65,0,.3,.28,4.76,C);
    arch(m,4.46,.95,0,1.7,3.9,C,1,.1);arch(m,4.5,.95,0,1.3,3.5,D,1,.12);
    m.box(0,6.55,0,9.4,.4,5.1,C).box(0,6.95,0,8.9,.55,4.7,B).box(0,7.5,0,9.4,.3,5.1,C).box(0,7.8,0,8.8,1.5,4.6,A).box(0,9.3,0,9.1,.3,4.9,C).box(0,9.4,0,8,.25,3.8,B);
    for(let i=0;i<9;i++)m.box(-3.9+i*.975,7.05,2.38,.5,.35,.1,C);for(let i=0;i<7;i++)m.box(-3.6+i*1.2,8.05,2.34,.7,.95,.1,B);for(let i=0;i<4;i++)m.box(4.44,8.05,-1.65+i*1.1,.1,.95,.65,B)}},
  colosseum:{n:'罗马斗兽场',w:12.6,h:7.8,d:10.4,from:13,rise:1.15,len:12,c:'#e9c48e',make:m=>{
    const A='#efcf9c',B='#d9ad70',C='#fbe6c0',D='#80573d',N=24,X=5.7,Z=4.6;
    m.cyl(0,0,0,1,1,.25,'#d6c6a6',26);{const p=m.p;for(let i=0;i<p.length;i+=3){p[i]*=6.25;p[i+2]*=5.15}}
    for(let i=0;i<N;i++){const t=(i+.5)/N*Math.PI*2,x=Math.cos(t),z=Math.sin(t),a=Math.atan2(x/X,z/Z),w=Math.hypot(X*z,Z*x)*Math.PI*2/N+.12;
      const q=i,h=q<1||q>10?4:q<2||q>9?3:2; // 朝镜头的一边塌了一截，看得到里面
      for(let f=0;f<h;f++){const y=.25+f*1.75,o=.62;turn(m,x*(X-.45),y,z*(Z-.45),a,w,1.75,.9,A);turn(m,x*X,y+1.5,z*Z,a,w+.06,.25,.24,C);
        if(f<3){turn(m,x*(X+.02),y+.1,z*(Z+.02),a,w*o,1.15,.06,D);if(f&&z<.3)turn(m,x*(X-.93),y+.3,z*(Z-.93),a,w*.45,1,.06,D)}else turn(m,x*(X+.02),y+.5,z*(Z+.02),a,.4,.5,.06,D)}
      if(h<4&&i%2)turn(m,x*(X-.45),.25+h*1.75,z*(Z-.45),a,w*.8,.45,.9,B); // 断墙
      [[4.4,3.3,2.2],[3.6,2.5,1.4],[2.9,1.8,.8]].forEach(([u,v,k],g)=>turn(m,x*u,.25,z*v,a,Math.hypot(u*z,v*x)*Math.PI*2/N+.14,k,.85,g%2?B:C))}
    m.box(0,.25,0,4,.12,2.1,'#f7dc9c');for(const x of[-1.2,-.4,.4,1.2])m.box(x,.3,0,.2,.35,1.8,B)}},
  basil:{n:'圣瓦西里大教堂',w:9.6,h:14.4,d:8.6,from:15,len:13,c:'#e8504f',make:m=>{
    const R='#d4543f',W='#fff6ea',G='#35a86b',D='#5a2f33';
    m.box(0,0,0,9.6,.4,8.6,'#cfc6d2').box(0,.4,0,8.6,1.7,7.6,W).box(0,2.1,0,8.8,.25,7.8,G);
    for(const x of[-3.5,-1.75,1.75,3.5])arch(m,x,.55,3.8,1,1.3,R,0,.14);for(const z of[-2.6,-.9,.9,2.6])arch(m,4.3,.55,z,1,1.3,R,1,.14);m.box(0,.4,3.95,1.5,1.9,.5,R);arch(m,0,.4,4.22,.9,1.5,D,0,.1);taper(m,0,2.3,3.95,1.9,.9,.1,.1,.9,G);
    const tower=(x,z,r,h,cs,tw)=>{const y=2.35;m.cyl(x,y,z,r,r,h,R,8).cyl(x,y+h*.42,z,r+.1,r+.1,.2,W,8).cyl(x,y+h-.2,z,r+.16,r+.16,.24,W,8);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;turn(m,x+Math.cos(a)*r*.94,y+h*.52,z+Math.sin(a)*r*.94,Math.PI/2-a,r*.3,h*.3,.08,D)}m.cyl(x,y+h,z,r*.8,r*.7,.4,W,8);swirl(m,x,y+h+.35,z,r*1.12,cs,tw)};
    tower(-3,2.2,.95,2.4,['#3d8bff','#fff'],.5);tower(3,2.2,.95,2.7,['#35b87a','#ffd23f'],-.5);tower(-3,-2.2,.95,3.5,['#ffd23f','#ef3f3f'],.6);tower(3,-2.2,.95,3.6,['#ef3f3f','#fff'],0);
    tower(0,2.75,.72,1.6,['#ff8a3c','#35a86b'],.7);tower(3.55,0,.68,1.9,['#8b6bf0','#ffd23f'],.7);
    m.cyl(0,2.35,0,1.6,1.5,4.2,R,8).cyl(0,4.3,0,1.72,1.72,.24,W,8).cyl(0,6.45,0,1.75,1.75,.28,W,8);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;turn(m,Math.cos(a)*1.42,4.85,Math.sin(a)*1.42,Math.PI/2-a,.5,1.2,.1,D)}
    lathe(m,0,6.7,0,[[1.6,0],[1.15,1.5],[.75,2.9],[.42,4]],'#e8664a',8);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,c=Math.cos(a),s=Math.sin(a);strut(m,[c*1.6,6.7,s*1.6],[c*.44,10.7,s*.44],.16,.1,W)}
    m.cyl(0,10.65,0,.5,.5,.5,W,8);swirl(m,0,11.1,0,.72,['#ffd23f','#ffb62e'],0,10)}},
  bridge:{n:'伦敦塔桥',w:16.4,h:12,d:5.6,from:17,rise:1.3,len:16,sit:1,c:'#5fa8dc',make:m=>{
    const S='#ead7b0',T='#d2b889',B='#58a9e0',W='#f7fbff',R='#4b5f8a',D='#39425e',G='#ffd23f';
    m.box(0,0,0,16.4,.3,5.6,'#4fb4e8');for(const[x,z]of[[-6,2],[-1,2.2],[1.2,-2],[6,1.9],[0,1.2]])m.box(x,.3,z,1.1,.05,.14,'#bfe9ff');
    for(const s of[-1,1]){const x=s*3.7;m.box(x,.2,0,3.4,1.3,4.9,T).box(x,1.5,0,3,.3,4.3,S);
      m.box(x,1.8,-1.25,2.5,6.6,.8,S).box(x,1.8,1.25,2.5,6.6,.8,S).box(x,4.4,0,2.5,4,1.8,S);for(const y of[4.3,6.2,8.2])m.box(x,y,0,2.7,.22,3.5,T); // 桥面从塔中间穿过去
      for(const y of[4.75,6.7])for(const q of[-.55,.55])m.box(x+q,y,1.68,.6,1.1,.1,D).box(x+1.27,y,q,.1,1.1,.6,D);m.box(x,2.2,1.68,.9,1.5,.1,D);
      for(const u of[-1,1])for(const z of[-1,1]){const X=x+u*1.25,Z=z*1.65;m.box(X,1.8,Z,.55,7.2,.55,T).box(X,9,Z,.66,.2,.66,W);taper(m,X,9.2,Z,.56,.56,.05,.05,1.3,R)}
      taper(m,x,8.4,0,2.3,3,.3,.5,2.7,R);m.box(x,11,0,.14,.9,.14,G);
      m.box(s*7.55,.2,0,1.5,4,3.4,S).box(s*7.55,4.2,0,1.7,.25,3.6,T);taper(m,s*7.55,4.45,0,1.5,3.2,.3,1.6,.9,R);
      for(const z of[-1.5,1.5]){let p=null;for(let i=0;i<=6;i++){const t=i/6,X=s*(4.9+t*2.1),Y=7.2-5.6*t+2.6*t*t;if(p)strut(m,p,[X,Y,z],.26,.26,B);p=[X,Y,z];if(i&&i<6)m.box(X,2.7,z,.1,Y-2.7,.1,W)}}}
    m.box(0,2.3,0,14.6,.4,3,'#5b6078').box(0,2.5,1.45,14.6,.5,.16,B).box(0,2.5,-1.45,14.6,.5,.16,B);for(let i=0;i<6;i++)m.box(-1.9+i*.76,2.71,0,.4,.03,.14,W);
    for(const z of[-.95,.95]){m.box(0,6.7,z,5,.2,.6,B).box(0,7.4,z,5,.2,.6,B);for(let i=0;i<7;i++)m.box(-2.1+i*.7,6.9,z,.12,.5,.5,W)}
    m.box(-1.1,2.72,.7,1.2,.95,.55,'#ef3f3f').box(-1.1,3.1,.7,1.22,.2,.57,D)}}, // 红色双层巴士
  empire:{n:'帝国大厦',w:6.8,h:24,d:5.8,from:22,len:16,c:'#cfc4d6',make:m=>{
    const A='#e2d8e2',B='#c4b7ca',W='#fbf7fb',D='#46507a',L='#ffe58a',G='#ffd23f';
    const block=(y,w,h,d)=>{m.box(0,y,0,w,h,d,A).box(0,y+h-.18,0,w+.16,.22,d+.16,W);const n=Math.round(w/.85),k=Math.round(d/.85),f=Math.max(1,Math.floor((h-.4)/1.25));
      for(let i=0;i<n;i++)for(let j=0;j<f;j++)m.box((i-(n-1)/2)*.85,y+.3+j*1.25,d/2,.42,.95,.1,(i*5+j*3)%8<1?L:D);for(let i=0;i<k;i++)for(let j=0;j<f;j++)m.box(w/2,y+.3+j*1.25,(i-(k-1)/2)*.85,.1,.95,.42,(i*3+j*5)%8<1?L:D);
      for(const x of[-1,1])m.box(x*(w/2-.1),y,d/2-.1,.36,h,.36,B)};
    m.box(0,0,0,6.8,.25,5.8,'#b9bfce');block(.25,6.4,2.9,5.4);m.box(0,.25,2.75,1.4,1.7,.14,G).box(0,.25,2.8,1,1.4,.14,D);
    block(3.15,5.2,2.8,4.4);block(5.95,4.3,8.2,3.6);block(14.15,3.5,1.7,2.9);block(15.85,2.7,1.5,2.2);
    m.box(0,17.35,0,1.9,.4,1.6,B).box(0,17.75,0,1.3,1.7,1.2,A);for(const x of[-.35,.35])m.box(x,17.9,.6,.26,1.3,.1,L);m.box(.65,17.9,0,.1,1.3,.5,L);
    for(const s of[-1,1])taper(m,s*.8,17.75,0,.4,.9,.1,.5,1.4,W);
    m.cyl(0,19.45,0,.62,.5,.5,W,8);lathe(m,0,19.95,0,[[.5,0],[.36,.5],[.14,.8]],B,8);m.box(0,20.7,0,.2,1.8,.2,'#8d93a6').box(0,22.5,0,.11,1.5,.11,'#ef3f3f')}},
  fuji:{n:'富士山',w:17,h:10.6,d:12.6,from:24,rise:1.35,len:16,rare:1,c:'#6b8fd8',make:m=>{
    const A='#5f86d2',B='#4f74bf',S='#ffffff',N=18,E=.74;
    m.cyl(0,0,0,8.4,8.2,.35,'#8ed23c',N).cyl(0,.35,0,7.7,7.2,.45,'#6fb83a',N);for(let i=2;i<m.p.length;i+=3)m.p[i]*=E;
    const prof=[[7,.8],[5.7,1.8],[4.6,3],[3.65,4.4],[2.85,5.9],[2.2,7.4],[1.65,8.9],[1.4,9.6],[1,9.25],[0,9.15]],P=(a,b)=>prof.slice(a,b).map(p=>new T3.Vector2(...p));
    // 雪线是锯齿形；山脊一凸一凹
    const put=(v,snow)=>{const i=Math.round(Math.atan2(v.x,v.z)/(Math.PI*2)*N),odd=((i%2)+2)%2,k=1+(odd?.045:-.045)*(v.y<9?1:0);if(Math.abs(v.y-5.9)<.01){const u=odd?-1.15:.75,g=1-u*.1;v.y+=u;v.x*=g;v.z*=g}v.set(v.x*k,v.y,v.z*k*E)};
    for(let i=0;i<N;i++){m.add(new T3.LatheGeometry(P(0,5),1,i/N*Math.PI*2,Math.PI*2/N),i%4<2?A:B,v=>put(v));m.add(new T3.LatheGeometry(P(4,10),1,i/N*Math.PI*2,Math.PI*2/N),i%4<2?S:'#e6eefc',v=>put(v))}
    for(const[x,y,z,r]of[[-5.4,4.3,2.6,1],[-4.4,4.1,3,.75],[-6.2,4.1,2.4,.7],[4.6,5.8,1.8,.85],[5.5,5.6,1.5,.65]])m.blob(x,y,z,r*1.25,r*.62,r*.75,'#fff'); // 云
    const tree=(x,z,c)=>{m.box(x,.5,z,.22,.7,.22,'#7a4b3a').blob(x,1.6,z,.72,.62,.62,c)};tree(-4.6,4.3,'#ffa9cc');tree(-3.3,4.9,'#ff8fbd');tree(3.7,4.7,'#ffa9cc');tree(5.2,4,'#ff8fbd');tree(6.9,2,'#ffa9cc');
    const R='#ef4a33';for(const x of[-.95,.95])m.box(x,.4,5.3,.28,2.1,.28,R);m.box(0,1.75,5.3,2.3,.2,.2,R).box(0,2.4,5.3,3,.26,.34,R).box(0,2.64,5.3,3.2,.14,.42,'#33384a')}}, // 鸟居
  pisa:{n:'比萨斜塔',w:4.6,h:11.4,d:4.6,from:8,len:15,c:'#f6ecd6',make:m=>{
    const W='#fffaf0',S='#e9dcc0',D='#8d86a0',from=m.p.length;
    m.cyl(0,0,0,2.2,2.2,.3,S,14).cyl(0,.3,0,1.75,1.75,1.9,S,14).cyl(0,2.2,0,2,2,.22,W,14);
    for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI*2;m.box(Math.cos(a)*1.78,.3,Math.sin(a)*1.78,.26,1.9,.26,W)}
    m.box(0,.3,1.75,.8,1.3,.2,D);
    for(let f=0;f<6;f++){const y=2.42+f*1.22;m.cyl(0,y,0,1.42,1.42,1,f%2?'#c9bfae':'#d2c8b6',14).cyl(0,y+1,0,1.98,1.98,.22,W,14);
      for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI*2;m.box(Math.cos(a)*1.76,y,Math.sin(a)*1.76,.22,1,.22,W)}}
    m.cyl(0,9.74,0,1.3,1.3,1.25,S,12).cyl(0,10.99,0,1.5,1.5,.24,W,12);
    for(let i=0;i<6;i++){const a=(i+.5)/6*Math.PI*2;m.box(Math.cos(a)*1.24,9.95,Math.sin(a)*1.24,.5,.8,.5,D)}
    m.box(0,11.2,0,.08,1,.08,'#8b6450').box(.36,11.75,0,.7,.42,.06,'#ef3f3f');
    for(let i=from;i<m.p.length;i+=3)m.p[i]+=(m.p[i+1]-5)*.13}}, // 整座往右歪
  bigben:{n:'大本钟',w:4.2,h:17,d:4.2,from:10,len:18,c:'#e8c27a',make:m=>{
    const A='#edc983',B='#d2a65c',G='#ffd23f',R='#4b5f8a',D='#5b4a55';
    m.box(0,0,0,4.2,.5,4.2,'#c99a55').box(0,.5,0,3.5,.5,3.5,B).box(0,1,0,3,8.4,3,A).box(0,.5,1.72,1.1,1.5,.2,D);
    for(const x of[-1.45,-.5,.5,1.45])m.box(x,1,1.52,.24,8.4,.18,B).box(1.52,1,x,.18,8.4,.24,B);
    for(const y of[2.4,4.2,6,7.8]){m.box(0,y-.38,0,3.24,.2,3.24,B);for(const x of[-.97,0,.97])m.box(x,y,1.5,.36,1.1,.1,D).box(1.5,y,x,.1,1.1,.36,D)}
    m.box(0,9.4,0,3.7,.35,3.7,B).box(0,9.75,0,3.4,2.9,3.4,A).box(0,12.65,0,3.8,.35,3.8,G);
    for(const s of[0,1]){const at=(o,r,t,c)=>disc(m,s?o:0,11.2,s?0:o,r,t,c,s);at(1.72,1.38,.12,G);at(1.78,1.18,.14,'#fffdf4');
      const hand=(dx,dy,w,h)=>s?m.box(1.9,11.2+dy,-dx,.08,h,w,'#33384a'):m.box(dx,11.2+dy,1.9,w,h,.08,'#33384a');hand(0,-.1,.14,1.1);hand(.32,-.09,.75,.16);
      for(const[dx,dy]of[[0,.96],[0,-1.08],[.98,-.06],[-.98,-.06]])hand(dx,dy,.12,.14)}
    for(const x of[-1,1])for(const z of[-1,1])m.box(x*1.7,13,z*1.7,.26,.7,.26,G);
    taper(m,0,13,0,3.5,3.5,2,2,1.3,R);m.box(0,14.3,0,1.8,.7,1.8,G);for(const x of[-.45,.45])m.box(x,14.38,.9,.44,.5,.06,D).box(.9,14.38,x,.06,.5,.44,D);
    taper(m,0,15,0,2.1,2.1,.16,.16,2,R);m.box(0,16.9,0,.16,.7,.16,G)}},
  tiantan:{n:'天坛',w:10.4,h:10,d:10.4,from:11,rise:1.2,len:14,c:'#3f6fd1',make:m=>{
    const W='#fffdf6',S='#dfe3ee',B='#3463c8',L='#4f86ea',G='#ffcf3a',R='#d8402f',N=16;
    [[5.2,0],[4.4,.6],[3.6,1.2]].forEach(([r,y])=>{m.cyl(0,y,0,r,r,.6,S,N).cyl(0,y+.52,0,r+.06,r+.06,.12,W,N);for(let i=0;i<N;i++){const a=i/N*Math.PI*2;if(Math.abs(Math.cos(a))>.2||Math.sin(a)<0)m.box(Math.cos(a)*r*.97,y+.6,Math.sin(a)*r*.97,.22,.42,.22,W)}});
    for(let i=0;i<6;i++)m.box(0,0,5.5-i*.32,1.7,.3+i*.3,.34,i%2?W:S);
    const drum=(y,r,h)=>{m.cyl(0,y,0,r,r,h,R,12);for(let i=0;i<12;i++){const a=(i+.5)/12*Math.PI*2;m.box(Math.cos(a)*r,y,Math.sin(a)*r,.2,h,.2,'#f0604c')}m.cyl(0,y+h-.32,0,r+.1,r+.1,.3,'#2f9e78',12).cyl(0,y+h-.16,0,r+.14,r+.14,.08,G,12)};
    const roof=(y,r,q,h)=>{lathe(m,0,y,0,[[r,0],[r+.06,.16]],G,N);lathe(m,0,y,0,[[r+.04,.16],[mix(r,q,.55),h*.42],[q,h]],B,N);
      for(let i=0;i<N;i+=1){const a=(i+.5)/N*Math.PI*2,c=Math.cos(a),s=Math.sin(a);strut(m,[c*(r-.02),y+.2,s*(r-.02)],[c*mix(r,q,.55),y+h*.46,s*mix(r,q,.55)],.14,.12,L)}};
    drum(1.8,2.6,1.7);m.box(0,1.8,2.62,1,1.25,.16,G).box(0,1.8,2.68,.76,1.1,.14,'#7c2430');roof(3.4,3.6,2.1,1.1);drum(4.4,2,.95);roof(5.25,2.95,1.6,1);drum(6.15,1.5,.85);roof(6.9,2.35,.25,1.9);
    m.cyl(0,8.7,0,.34,.24,.4,G).blob(0,9.4,0,.42,.45,.42,G)}},
  pyramid:{n:'金字塔',w:11.4,h:8.4,d:11,from:12,rise:1.25,len:12,c:'#f0c866',make:m=>{
    const A='#f3cd72',B='#e4b655',D='#a9783c',N=10,z=-1.1;
    for(let i=0;i<N;i++)m.box(0,i*.76,z,8.8*(1-i/N)+.3,.76,8.8*(1-i/N)+.3,i%2?B:A);
    taper(m,0,7.6,z,1,1,.05,.05,.8,'#ffe48a');
    m.box(0,0,3.38,1.5,1.5,.4,B).box(0,0,3.55,.8,1.05,.16,D);
    for(const[x,i,s]of[[-2.6,1,1],[1.9,2,1],[-1.2,4,1],[.7,6,1]])m.box(x,i*.76+.18,z+(8.8*(1-i/N)+.3)/2,.9*s,.4,.06,D);
    for(const[q,i]of[[-2,1],[1.4,3],[-.6,5]])m.box((8.8*(1-i/N)+.3)/2,i*.76+.18,z+q,.06,.4,.9,D);
    // 狮身人面像
    const X=3.5,Z=4.35,S='#ffe09a';m.box(X-.6,0,Z+.1,3.4,.3,1.7,D).box(X-1.1,.3,Z,2.2,.95,1.2,S).box(X+.45,.3,Z+.42,1.5,.4,.36,S).box(X+.45,.3,Z-.42,1.5,.4,.36,S);
    taper(m,X-.05,1.15,Z,1,1.5,.8,1,1.35,'#4f86ea');m.box(X+.2,1.3,Z,.8,1.05,.8,'#f6d58c').box(X+.62,1.85,Z+.2,.06,.14,.16,'#33384a').box(X+.62,1.85,Z-.2,.06,.14,.16,'#33384a').box(X+.62,1.45,Z,.06,.1,.36,D);
    for(const x of[-.3,.1])m.box(X+x,1.85,Z+.42,.14,.16,.06,'#33384a');for(const y of[1.3,1.65,2])m.box(X-.05,y,Z,1,.12,1.42-(y-1.3)*.35,'#ffd23f')}},
  liberty:{n:'自由女神像',w:5.4,h:16,d:5.4,from:14,len:16,c:'#6fc9ae',make:m=>{
    const A='#6fc9ae',B='#57b096',C='#8fdcc4',S='#ead9b4',T='#d3bd90',G='#ffd23f',D='#2f6e62';
    m.box(0,0,0,5.4,.6,5.4,T).box(0,.6,0,4.4,.6,4.4,S);taper(m,0,1.2,0,3.3,3.3,2.7,2.7,3.2,S);m.box(0,4.4,0,3.2,.4,3.2,T).box(0,1.2,1.62,.9,1.4,.2,'#7a6a5a');
    for(const x of[-.75,0,.75])m.box(x,3.1,1.45,.4,.8,.16,'#7a6a5a').box(1.45,3.1,x,.16,.8,.4,'#7a6a5a');
    lathe(m,0,4.8,0,[[1.35,0],[1.2,1.2],[1.05,2.6],[.95,3.8],[1.02,4.6],[.9,5.2],[.35,5.6]],A,10); // 长袍
    for(const[x,z,k]of[[-.7,1,.3],[-.2,1.18,.34],[.35,1.13,.3],[.95,.75,.3],[1.2,.15,.3]])strut(m,[x,4.8,z],[x*.7,9,z*.74],k,k*.7,B);
    strut(m,[.75,9.3,.35],[-.62,7.2,.72],.45,.7,C); // 斜披的布
    m.cyl(0,10.2,0,.34,.32,.5,A).blob(0,11.15,0,.62,.72,.62,A).blob(0,11.3,-.16,.7,.66,.62,B);
    m.box(-.22,11.2,.56,.13,.13,.1,D).box(.22,11.2,.56,.13,.13,.1,D).box(0,10.88,.56,.26,.08,.08,D).box(0,11.02,.6,.12,.2,.14,C);
    m.cyl(0,11.55,0,.74,.8,.26,C,10);for(let i=0;i<7;i++){const a=(i/6)*Math.PI;strut(m,[Math.cos(a)*.66,11.75,.1],[Math.cos(a)*1.5,11.9+Math.sin(a)*1.05,.1],.24,.05,C)}
    strut(m,[-.75,9.6,0],[-1.45,11.6,.1],.72,.5,A);strut(m,[-1.45,11.5,.1],[-1.6,13.2,.1],.48,.36,C); // 举火炬的手
    m.cyl(-1.62,13.1,.1,.2,.32,.6,B).cyl(-1.62,13.7,.1,.56,.56,.18,G);lathe(m,-1.62,13.88,.1,[[.3,0],[.46,.45],[.3,1],[0,1.7]],G,7);lathe(m,-1.62,13.88,.1,[[.4,0],[.52,.3],[.2,.75]],'#ff9a2e',7);
    strut(m,[.8,9.5,.1],[1.25,8.1,.5],.62,.5,A);strut(m,[1.25,8.1,.45],[.75,8.3,1.1],.46,.4,C);
    m.box(1.05,7.7,1.12,.95,1.5,.26,C).box(1.05,8.6,1.27,.6,.1,.06,D).box(1.05,8.3,1.27,.6,.1,.06,D)}},
  taj:{n:'泰姬陵',w:12.4,h:10.6,d:10,from:16,rise:1.1,len:14,c:'#fff3e6',make:m=>{
    const W='#fffaf2',S='#e6e4f0',D='#8f97c4',E='#c3c7e2',G='#ffcf3a',P='#ffd9d2';
    const onion=(x,y,z,r,c=W)=>{lathe(m,x,y,z,[[r*.86,0],[r*1.04,r*.35],[r*1.06,r*.7],[r*.88,r*1.15],[r*.5,r*1.6],[r*.12,r*1.98],[0,r*2.1]],c,12);m.cyl(x,y-.04,z,r*.95,r*.95,.14,P,12).box(x,y+r*2.02,z,.1+r*.06,r*.45,.1+r*.06,G).blob(x,y+r*2.2,z,.1+r*.07,.1+r*.07,.1+r*.07,G,0)};
    m.box(0,0,0,12.4,.35,10,'#e8a07c').box(0,.35,-.3,11.8,.55,9.2,W).box(0,.35,4.32,1.8,.4,.5,S);
    m.box(0,.9,-.3,7,3.9,5.4,W).box(0,.9,-.3,5.6,3.9,6.8,W).box(0,4.7,-.3,7.1,.2,5.5,P).box(0,4.7,-.3,5.7,.2,6.9,P); // 切角的主体
    for(const s of[0,1]){const o=s?3.55:3.15,q=(u,y,w,h,c,k=0)=>arch(m,s?o+k:u,y,s?u-.3:o+k,w,h,c,s);
      s?m.box(o,.9,-.3,.2,4.5,2.6,W):m.box(0,.9,o,2.6,4.5,.2,W);q(0,.9,2,3.7,E,.1);q(0,.9,1.45,3,D,.16);
      for(const u of[-2,2])for(const y of[1.1,3])q(u,y,.95,1.45,D,-.02)}
    for(const x of[-2.35,2.35])for(const z of[-2.35,1.75]){m.cyl(x,4.9,z,.62,.62,.7,S,8);onion(x,5.6,z,.7)}
    m.cyl(0,4.9,-.3,1.75,1.75,1,W,12).cyl(0,5.5,-.3,1.82,1.82,.16,P,12);onion(0,5.9,-.3,1.95);
    for(const x of[-5.3,5.3])for(const z of[-4.2,3.6]){m.cyl(x,.9,z,.46,.34,5.2,W,8);for(const y of[2.5,4.2])m.cyl(x,y,z,.58,.58,.16,P,8);m.cyl(x,6.1,z,.6,.6,.18,P,8).cyl(x,6.28,z,.3,.3,.5,S,8);onion(x,6.78,z,.4)}}},
  tokyo:{n:'东京塔',w:7.4,h:20,d:7.4,from:18,len:20,c:'#ff5a36',make:m=>{
    const R='#ff5a36',W='#fff8f0';
    for(const x of[-1,1])for(const z of[-1,1])m.box(x*3.2,0,z*3.2,1,.4,1,'#b9bfce');m.box(0,0,0,3.2,1.5,3.2,'#e9ecf4').box(0,.5,1.6,2.4,.6,.08,'#39425e').box(1.6,.5,0,.08,.6,2.4,'#39425e');
    lattice(m,[[.3,3.2,.7],[4,2.1,.55],[6.4,1.62,.5],[8.6,1.28,.46]],[R]);arches(m,3.2,2.1,1.2,2.5,.24,R);m.box(0,4,0,4.7,.3,4.7,R);
    m.box(0,8.6,0,3.7,.3,3.7,W).box(0,8.9,0,3.4,.7,3.4,'#39425e').box(0,9.6,0,3.7,.3,3.7,W).box(0,9.9,0,3,.4,3,W); // 大瞭望台
    for(const x of[-1.1,0,1.1])m.box(x,8.9,1.7,.14,.7,.1,W).box(1.7,8.9,x,.1,.7,.14,W);
    lattice(m,[[10.2,1.05,.4],[10.21,1.05,.4],[12,.82,.36],[13.8,.6,.32]],[W,W,R]);
    m.box(0,13.8,0,1.7,.2,1.7,W).box(0,14,0,1.5,.45,1.5,'#39425e').box(0,14.45,0,1.7,.2,1.7,W);
    [[14.65,.55,1.3,R],[15.95,.42,1.2,W],[17.15,.3,1.2,R],[18.35,.2,1.1,W],[19.45,.12,.9,R]].forEach(([y,w,h,c])=>m.box(0,y,0,w,h,w,c))}},
  eiffel:{n:'埃菲尔铁塔',w:8.8,h:21,d:8.8,from:20,len:21,c:'#c08a55',make:m=>{
    const A='#c58f5a',B='#dcaa72',D='#9c6b42';
    for(const x of[-1,1])for(const z of[-1,1])m.box(x*3.7,0,z*3.7,1.5,.5,1.5,'#d9d3c6');
    lattice(m,[[.4,3.7,1.15],[2.4,2.95,1],[4.4,2.4,.9]],[A]);arches(m,3.7,2.4,1.3,2.5,.34,B);
    m.box(0,4.4,0,6.1,.35,6.1,B).box(0,4.75,0,5.6,.4,5.6,D).box(0,5.15,0,5.9,.15,5.9,B); // 第一层平台
    lattice(m,[[5.3,2.05,.8],[5.31,2.05,.8],[7.2,1.55,.68],[8.9,1.2,.6]],[A]);
    m.box(0,8.9,0,3.4,.3,3.4,B).box(0,9.2,0,3,.35,3,D).box(0,9.55,0,3.2,.12,3.2,B); // 第二层平台
    lattice(m,[[9.67,.92,.52],[9.68,.92,.52],[11.6,.7,.46],[13.6,.5,.4],[15.6,.33,.34],[17.4,.22,.3]],[A]);
    m.box(0,17.4,0,1.25,.22,1.25,B).box(0,17.62,0,.95,.5,.95,D).box(0,18.12,0,1.15,.14,1.15,B);lathe(m,0,18.26,0,[[.48,0],[.4,.35],[.12,.6]],A,8);m.box(0,18.8,0,.16,2,.16,D).box(.36,20.2,0,.7,.45,.06,'#4f6be0').box(.36,20.2,.01,.24,.45,.07,'#fff').box(.6,20.2,.01,.24,.45,.07,'#ef3f3f')}},
  };
})();
