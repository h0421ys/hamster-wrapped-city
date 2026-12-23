/* 面朝方向：从手机姿态算出身体转了多少。
   取“屏幕上方”和“手机背面”两个方向之和，再投到地面上，所以手机平拿、斜拿、竖拿都指向身体前方。
   只算相对角度，不需要指南针；左转为正，单位是弧度。 */
function makeFacing(){
  let cx=0,cy=0,t0=null,zero=null;const D=Math.PI/180;
  return{
    add(t,alpha,beta,gamma,screenAngle=0){
      if(![alpha,beta,gamma].every(Number.isFinite))return;
      const a=alpha*D,b=beta*D,g=gamma*D,s=screenAngle*D,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
      const X=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg],Y=[-sa*cb,ca*cb],Z=[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg]; // 手机三个轴在地面上的投影
      const ux=X[0]*Math.sin(s)+Y[0]*Math.cos(s)-Z[0],uy=X[1]*Math.sin(s)+Y[1]*Math.cos(s)-Z[1],l=Math.hypot(ux,uy);if(l<.2)return;
      const k=t0===null?1:1-Math.exp(-Math.max(0,t-t0)/350);t0=t; // 约 0.35 秒的平滑，去掉跑步时手的摆动
      cx+=(ux/l-cx)*k;cy+=(uy/l-cy)*k},
    reset(){zero=null},                       // 下一次读取时的朝向当作正前方
    get(){if(t0===null)return 0;const h=Math.atan2(cy,cx);if(zero===null)zero=h;const d=h-zero;return Math.atan2(Math.sin(d),Math.cos(d))}}}
if(typeof module!=='undefined')module.exports=makeFacing;
