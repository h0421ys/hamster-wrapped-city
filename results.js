/* 结算页用到的资料：称号怎么评、四季的天空和飘落物、脚印图案。
   称号的文字在 lang.js 的 titles 里；模型照片在 index.html 的“结算页”一段里拍 */
const RESULTS=(()=>{
  /* 每个称号给这一局打一个分，1 分左右算很厉害，分最高的当选；都不到 LOW 就按圈数给入门称号。
     S 是这一局的记录；legends 是卷到的传奇建筑，从最难的排起；common 是普通建筑，从最多的排起 */
  const LOW=.4;
  function title(S,run,legends,common){
    const L=legends[0],all=legends.length;
    const list=[
      ['seeds',(S.kinds.bigseed||0)/2],
      ['globe',all/10],
      ['reaper',L&&L!=='bigseed'?.45+(LANDMARKS[L].from-6)/36:0,L],
      ['fast',S.vmax/420],
      ['wrecker',Math.min(.95,S.homes/160)],
      ['fan',common.length?Math.min(.9,S.kinds[common[0]]/26):0,common[0]],
      ...(run?[['steps',S.steps/4000]]:[['crusher',S.crush/12],['bumper',S.fly/10]])];
    const b=list.reduce((a,c)=>c[1]>a[1]?c:a);
    return b[1]>=LOW?[b[0],b[2]]:[S.top<3?'sleepy':S.top<6?'rookie':'local']}

  // 天空从上到下两种颜色；fall 是飘落物的样子（index.html 里 #fall 的 class）和颜色
  const SKY={spring:{sky:['#a9dcff','#ffe3ee'],fall:['#ff9fc4','#ffc4da','#ffe6ee']},summer:{sky:['#45b9fb','#c9f0ff'],fall:null},
    autumn:{sky:['#ffc98a','#fff0d2'],fall:['#e2492f','#f5902a','#f7c02e']},winter:{sky:['#9dbbe2','#e8f0fb'],fall:['#ffffff']}};

  // 一串仓鼠脚印：四个小脚趾加一个脚掌，左右交错往前走
  const foot=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cy="3" rx="5" ry="4.4"/>${[[-6,-3,-30],[-2.3,-6.6,-10],[2.3,-6.6,10],[6,-3,30]].map(([a,b,q])=>`<ellipse cx="${a}" cy="${b}" rx="1.7" ry="3" transform="rotate(${q} ${a} ${b})"/>`).join('')}</g>`;
  const PAWS=`<svg class="paws" viewBox="0 0 108 44" aria-hidden="true">${foot(12,31,78)}${foot(38,13,78)}${foot(64,31,78)}${foot(92,13,78)}</svg>`;
  return{title,SKY,PAWS}
})();
