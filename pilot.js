/* 运动模式的找路：只算方向，不碰画面。
   around：玩家自己控制方向时用。前面有还卷不动的楼，就贴着边绕过去，绕开以后回到面朝的方向。
   seek：打开“自动寻路”时用。试着往各个方向各滚一小段，挑卷到最多、又不会撞楼的那一个；
         近处没有东西时，看一张“离最近能卷的东西还有多远”的地图，绕过楼去找。
   w 是滚轮：{x,z,h 朝向,v 速度,R 半径,W 宽,turn 每秒最多转多少,cruise 平时的速度,g 放大倍数,can(件),worth(件)}
   朝向和游戏里一样：前方是 (cos h, -sin h) */
function makePilot(){
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const SIDE=[0,.1,.2,.4,.6,.8,1,1.2,1.4,1.6,1.8,2.1,2.4],FAN=[0,.12,.3,.55,.9,1.35,1.9,2.6,3.14];
  let side=0,aim=null,wait=0,map=null,mapT=0;
  // 滚轮在 (x,z) 朝 h 时碰不碰得到这件东西，算法和游戏里的碰撞一样；room 是多留的空隙
  function touch(w,x,z,h,it,room){
    const fx=Math.cos(h),fz=-Math.sin(h),cx=clamp(x,it.x-it.hw,it.x+it.hw)-x,cz=clamp(z,it.z-it.hd,it.z+it.hd)-z;
    return Math.abs(cx*fx+cz*fz)<=w.R*.72+room&&Math.abs(-cx*fz+cz*fx)<=w.W/2+room}
  const near=(w,items,d)=>items.filter(i=>Math.abs(i.x-w.x)<d+i.hw&&Math.abs(i.z-w.z)<d+i.hd);
  // 沿着 dir 滚 time 秒：几秒后撞上哪栋楼（不撞是 Infinity）、卷到多少、停在哪。还在转弯时蹭到墙不算撞，只是原地等转过去
  function roll(w,dir,time,walls,food){
    const v=Math.max(w.v,w.cruise),n=Math.ceil(clamp(v*time/(w.R*.6),5,22)),dt=time/n;let{x,z,h}=w,gain=0,rub=0;const got=new Set();
    for(let s=1;s<=n;s++){
      const d=wrap(dir-h),m=w.turn*dt;h+=clamp(d,-m,m);const u=v*(Math.abs(d)>1.6?.45:1)*dt,x0=x,z0=z;x+=Math.cos(h)*u;z-=Math.sin(h)*u;
      const b=walls.find(b=>touch(w,x,z,h,b,-.2)&&(b.x-x)*Math.cos(h)-(b.z-z)*Math.sin(h)>0);
      if(b){if(Math.abs(d)<=m)return{hit:s*dt,b,gain,rub,x:x0,z:z0};x=x0;z=z0;rub+=dt;continue}
      if(food)for(const f of food)if(!got.has(f)&&touch(w,x,z,h,f,0)){got.add(f);gain+=w.worth(f)*Math.exp(-s*dt/1.3)}}
    return{hit:Infinity,gain,rub,x,z}}
  /* 离能卷的东西有多远：把周围分成格子，从每件东西往外一格一格量，楼挡住的格子要绕 */
  const N=45;
  function survey(w,walls,food){
    const c=1.5*w.g,x0=w.x-c*N/2,z0=w.z-c*N/2,far=new Float32Array(N*N).fill(1e6),shut=new Uint8Array(N*N),r=w.W/2-.1;
    const box=(it,pad,f)=>{const a=Math.max(0,Math.ceil((it.x-it.hw-pad-x0)/c-.5)),b=Math.min(N-1,Math.floor((it.x+it.hw+pad-x0)/c-.5)),p=Math.max(0,Math.ceil((it.z-it.hd-pad-z0)/c-.5)),q=Math.min(N-1,Math.floor((it.z+it.hd+pad-z0)/c-.5));for(let j=p;j<=q;j++)for(let i=a;i<=b;i++)f(j*N+i)};
    for(const b of walls)box(b,r,k=>shut[k]=1);
    const top=Math.max(0,...food.map(w.worth));for(const f of food){const s=(top-w.worth(f))*4*w.g;box(f,Math.max(c*.5,r),k=>{if(!shut[k])far[k]=Math.min(far[k],s)})}
    const D=c*1.414;for(let pass=0;pass<3;pass++){
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(shut[k])continue;let v=far[k];if(i)v=Math.min(v,far[k-1]+c);if(j){v=Math.min(v,far[k-N]+c);if(i)v=Math.min(v,far[k-N-1]+D);if(i<N-1)v=Math.min(v,far[k-N+1]+D)}far[k]=v}
      for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){const k=j*N+i;if(shut[k])continue;let v=far[k];if(i<N-1)v=Math.min(v,far[k+1]+c);if(j<N-1){v=Math.min(v,far[k+N]+c);if(i)v=Math.min(v,far[k+N-1]+D);if(i<N-1)v=Math.min(v,far[k+N+1]+D)}far[k]=v}}
    const at=(x,z)=>{const i=Math.floor((x-x0)/c),j=Math.floor((z-z0)/c);if(i<0||j<0||i>=N||j>=N)return 60*w.g;let v=1e6;for(let b=Math.max(0,j-1);b<=Math.min(N-1,j+1);b++)for(let a=Math.max(0,i-1);a<=Math.min(N-1,i+1);a++)v=Math.min(v,far[b*N+a]+c*Math.hypot(a-i,b-j));return Math.min(v,60*w.g)};
    return at}
  return{
    reset(){side=0;aim=map=null;wait=mapT=0},
    around(w,want,items){
      const time=.5,walls=near(w,items,Math.max(w.v,w.cruise)*time+w.R+2).filter(i=>!w.can(i));if(!walls.length){side=0;return want}
      let best=want,cost=1e9,first=side;
      for(const o of SIDE)for(const s of o?[first,-first]:[0]){
        const q=roll(w,want+o*s,time,walls),c=o+(s&&side&&s!==side?.7:0)+(q.hit===Infinity?0:4+8*(time-q.hit));if(c<cost-1e-6){cost=c;best=want+o*s}
        if(!o){if(q.hit===Infinity){side=0;return want}if(!first)first=(q.b.x-w.x)*Math.sin(want)+(q.b.z-w.z)*Math.cos(want)<0?-1:1}} // 从离楼角近的那一边绕
      side=Math.sign(wrap(best-want));return best},
    seek(w,items,dt){
      wait-=dt;mapT-=dt;if(aim!==null&&wait>0)return aim;wait=.12;
      const time=Math.max(1.5,9*w.g/Math.max(w.v,w.cruise)),span=Math.max(w.v,w.cruise)*time+w.R+4,all=near(w,items,Math.max(span,34*w.g)),walls=all.filter(i=>!w.can(i)),food=all.filter(i=>w.can(i)&&w.worth(i)>0);
      if(!map||mapT<=0){map=survey(w,walls,food);mapT=.5}
      const W=near(w,walls,span),F=near(w,food,span);let best=w.h,top=-1e9;
      for(const o of FAN)for(const s of o&&o<3?[1,-1]:[1]){
        const dir=w.h+o*s,q=roll(w,dir,time,W,F),keep=aim===null?0:Math.abs(wrap(dir-aim));
        const v=q.gain*(1-.22*o)-map(q.x,q.z)*.12/w.g-q.rub*2-(q.hit===Infinity?0:9*Math.exp(-q.hit/.6))-2.2*o-1*Math.min(1,keep);
        if(v>top){top=v;best=dir}}
      return aim=best}}}
if(typeof module!=='undefined')module.exports=makePilot;
