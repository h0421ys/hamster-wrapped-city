/* 面朝方向：从手机姿态算出身体转了多少。
   取“屏幕上方”和“手机背面”两个方向之和，再投到地面上，所以手机平拿、斜拿、竖拿都指向身体前方。
   跑步时身体每一步都会左右扭，左脚右脚正好相反，所以取“刚好两步”的平均，扭动就互相抵消，剩下的才是真的转身。
   只算相对角度，不需要指南针；左转为正，单位是弧度。 */
function makeFacing(){
  let log=[],zero=null;const D=Math.PI/180,KEEP=2600,TURN=.14; // TURN：平均值变化超过约 8 度才算在转身
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // 从 to 往前 span 毫秒的平均方向
  function mean(to,span){let x=0,y=0,w=0;
    for(let i=log.length-1;i>0;i--){const b=log[i],a=log[i-1],hi=Math.min(b.t,to),lo=Math.max(a.t,to-span);if(b.t<to-span)break;if(hi<=lo)continue;x+=b.x*(hi-lo);y+=b.y*(hi-lo);w+=hi-lo}
    if(!w){const q=log[log.length-1];x=q.x;y=q.y}return Math.atan2(y,x)}
  // spm：现在的步频，0 表示站着
  function now(spm){
    const t=log[log.length-1].t,span=spm?Math.min(1500,120000/spm):250,a=mean(t,span);if(!spm||t-log[0].t<span*1.5)return a;
    const d=wrap(a-mean(t-span/2,span)),k=Math.sign(d)*Math.max(0,Math.abs(d)-TURN);return a+k*.5} // 转身时按趋势往前补一点，抵消平均带来的延迟
  return{
    add(t,alpha,beta,gamma,screenAngle=0){
      if(![alpha,beta,gamma].every(Number.isFinite))return;
      const a=alpha*D,b=beta*D,g=gamma*D,s=screenAngle*D,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
      const X=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg],Y=[-sa*cb,ca*cb],Z=[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg]; // 手机三个轴在地面上的投影
      const ux=X[0]*Math.sin(s)+Y[0]*Math.cos(s)-Z[0],uy=X[1]*Math.sin(s)+Y[1]*Math.cos(s)-Z[1],l=Math.hypot(ux,uy);if(l<.2)return;
      if(log.length&&(t<log[log.length-1].t||t-log[log.length-1].t>1000))log=[]; // 切到后台再回来，重新开始
      log.push({t,x:ux/l,y:uy/l});while(log.length>2&&log[1].t<t-KEEP)log.shift()},
    reset(){zero=null},                       // 下一次读取时的朝向当作正前方
    get ready(){return zero!==null},          // 已经定好哪边是正前方
    get(spm=0){if(!log.length)return 0;const h=now(spm);if(zero===null)zero=h;return wrap(h-zero)}}}
if(typeof module!=='undefined')module.exports=makeFacing;
