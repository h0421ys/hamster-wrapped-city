/* 四季：春夏秋冬轮流，每季 LONG 秒；换季时花 TURN 秒慢慢过渡。
   树叶、草地、落在地上的花瓣落叶和积雪都在着色器里换颜色（由 night.js 的 light 一起装上），不用重建模型；
   飘落的东西是贴在屏幕上的一层小片，位置全由显卡算 */
const SEASON=(()=>{
  const T3=window.THREE,LONG=300,TURN=25;
  const lin=c=>new T3.Color(c).convertSRGBToLinear();
  const LIST=[
    {id:'spring',n:'春天',leaf:['#ff9fc4','#ffc4da','#ffe6ee'],grass:'#bfe884',litter:['#ffb3cf','#ffd9e6'],sun:[1,.95,.95],k:.96,sky:1.02,snow:0,fall:0,amt:.32},
    {id:'summer',n:'夏天',leaf:['#4fa832','#63b93a','#3f9640'],grass:'#8fd04a',litter:null,sun:[1,.97,.84],k:1.2,sky:.94,snow:0,fall:3,amt:.4},
    {id:'autumn',n:'秋天',leaf:['#e2492f','#f5902a','#f7c02e'],grass:'#d9c25a',litter:['#e8602c','#f2ab34'],sun:[1,.9,.72],k:1.06,sky:.97,snow:0,fall:1,amt:.3},
    {id:'winter',n:'冬天',leaf:['#4d8060','#5b8f6a','#47755f'],grass:'#b9c08a',litter:null,sun:[.9,.95,1],k:.84,sky:.96,snow:1,fall:2,amt:.75}];
  for(const s of LIST){s.leafLin=s.leaf.map(lin);s.grassLin=lin(s.grass)}
  const v3=n=>Array.from({length:n},()=>new T3.Color());
  const U={leafA:{value:v3(3)},leafB:{value:v3(3)},turn:{value:1},grass:{value:new T3.Color()},litterC:{value:v3(2)},litter:{value:0},snow:{value:0},up:{value:new T3.Vector3(0,1,0)}};
  // 模型上的标记，存在占位法线的 y 里
  const TAG={leaf:10,leaf2:11,grass:12,road:13,litter:14};
  function wire(s){
    Object.assign(s.uniforms,{uLeafA:U.leafA,uLeafB:U.leafB,uTurn:U.turn,uGrass:U.grass,uLitterC:U.litterC,uLitter:U.litter,uSnow:U.snow,uUp:U.up});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uLeafA[3],uLeafB[3],uGrass,uLitterC[2];uniform float uTurn,uLitter,uSnow;varying float vSnow;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vSnow=0.;
      #ifdef USE_INSTANCING
        vSnow=uSnow; // 只有地图上的东西积雪；卷上滚轮的雪已经抖掉了
      #endif
      if(normal.y>9.){
        float tag=normal.y,id=normal.z;
        if(tag<11.5){
          float h=id*.3; // 树一棵一棵变色
          #ifdef USE_INSTANCING
            h=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.73);
          #endif
          float k=smoothstep(h*.7,h*.7+.3,uTurn);
          vec3 a=id<.5?uLeafA[0]:id<1.5?uLeafA[1]:uLeafA[2],b=id<.5?uLeafB[0]:id<1.5?uLeafB[1]:uLeafB[2];
          vColor=mix(a,b,k)*(tag>10.5?1.18:.94);
        }else if(tag<12.5)vColor=uGrass;
        else if(tag<13.5)vSnow*=.16;
        else{vColor=fract(id*7.)<.5?uLitterC[0]:uLitterC[1];if(id>=uLitter)transformed.y-=.6;}
      }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uUp;varying float vSnow;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vSnow>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.77,.88),vSnow*.92*smoothstep(.5,.8,dot(normal,uUp)));')}

  const clamp=v=>Math.min(1,Math.max(0,v)),soft=u=>u*u*(3-2*u);
  // year：从春天算起过了几季（带小数）；first：这一局从哪一季开始，那一季直接就是完整的样子
  function set(year,first){
    const i=Math.floor(year),B=LIST[i%4],A=i===first?B:LIST[(i+3)%4],k=i===first?1:clamp((year-i)*LONG/TURN),e=soft(k),mix=n=>A[n]+(B[n]-A[n])*e;
    for(let n=0;n<3;n++){U.leafA.value[n].copy(A.leafLin[n]);U.leafB.value[n].copy(B.leafLin[n])}
    U.turn.value=k;U.grass.value.copy(A.grassLin).lerp(B.grassLin,e);U.snow.value=mix('snow');
    const half=k<.5,F=half?A:B,q=half?1-2*k:2*k-1; // 前一半收掉上一季的落花落叶，后一半铺上新的
    U.litter.value=F.litter?q:0;if(F.litter)F.litter.forEach((c,n)=>U.litterC.value[n].copy(lin(c)));
    return{now:B,leaf:e<.5?A.leaf:B.leaf,fall:F.fall,amt:F.amt*q,k:mix('k'),sky:mix('sky'),sun:A.sun.map((v,n)=>v+(B.sun[n]-v)*e)}}

  /* 飘落物：0 花瓣，1 落叶，2 雪，3 萤火虫 */
  function falling(scene,calm){
    const N=170,g=new T3.InstancedBufferGeometry(),q=new T3.PlaneGeometry(2,2),seed=new Float32Array(N*4);for(let i=0;i<seed.length;i++)seed[i]=Math.random();
    for(let i=0;i<N;i++)seed[i*4+3]=(i+.5)/N;
    g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('seed',new T3.InstancedBufferAttribute(seed,4));g.instanceCount=N;
    const u={uT:{value:0},uKind:{value:0},uAmt:{value:0},uDark:{value:0},uOff:{value:new T3.Vector2()},uUnit:{value:new T3.Vector2(1,1)}};
    const m=new T3.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
      vertexShader:`attribute vec4 seed;uniform float uT,uKind,uAmt;uniform vec2 uOff,uUnit;varying vec2 vP;varying vec4 vS;
      void main(){
        vP=position.xy;vS=seed;float fly=step(2.5,uKind),snow=step(1.5,uKind)*(1.-fly),leaf=step(.5,uKind)*(1.-snow)*(1.-fly),far=mix(.65+.7*seed.z,1.,fly);
        vec2 v=fly>.5?vec2(0.):snow>.5?vec2(.012,-.075):leaf>.5?vec2(.035,-.07):vec2(.03,-.05);
        vec2 w=vec2(sin(uT*(.7+seed.w)+seed.x*40.),fly*cos(uT*(.5+seed.z)+seed.y*40.))*(fly>.5?.02:snow>.5?.008:.02);
        vec2 p=fract(seed.xy+(uT*v+uOff)*far+w)*2.3-1.15;
        float s=(snow>.5?.0095:leaf>.5?.021:fly>.5?.02:.0135)*(.7+.6*far);
        float a=snow>.5?0.:uT*(.6+1.4*seed.z)*(seed.x>.5?1.:-1.)+seed.y*6.3;
        vec2 c=position.xy*s;if(snow+fly<.5)c.y*=.45+.55*abs(cos(uT*(1.+seed.x)+seed.z*6.)); // 翻飞
        c=vec2(c.x*cos(a)-c.y*sin(a),c.x*sin(a)+c.y*cos(a));
        gl_Position=vec4(p+c*uUnit,0.,1.);if(seed.w>uAmt)gl_Position.x=9.;
      }`,
      fragmentShader:`uniform float uT,uKind,uDark;varying vec2 vP;varying vec4 vS;
      void main(){
        float r=length(vP),a;vec3 c;
        if(uKind>2.5){float b=.5+.5*sin(uT*(1.1+vS.z)+vS.x*30.);a=(smoothstep(.3,.1,r)+.45*pow(max(0.,1.-r),2.))*b*uDark;c=vec3(.86,1.,.42);}
        else if(uKind>1.5){a=smoothstep(1.,.55,r)*.95;c=vec3(1.);}
        else if(uKind>.5){float t=atan(vP.x,vP.y);a=1.-step(.6+.24*cos(t*5.)+.08*cos(t*10.),r);a=max(a,step(abs(vP.x),.07)*step(-.95,vP.y)*step(vP.y,0.));c=vS.x<.35?vec3(.89,.29,.18):vS.x<.7?vec3(.96,.56,.17):vec3(.97,.76,.2);}
        else{vec2 q=vec2(vP.x*(1.55-.35*vP.y),vP.y);a=1.-step(.95,length(q));a*=1.-step(abs(vP.x)*1.6+.72,vP.y);c=vS.x<.5?vec3(1.,.7,.82):vec3(1.,.87,.92);}
        if(uKind<2.5)c*=mix(vec3(1.),vec3(.8,.8,.95),uDark);
        if(a<.01)discard;gl_FragColor=vec4(c,a);
      }`});
    const o=new T3.Mesh(g,m);o.frustumCulled=false;o.renderOrder=9;scene.add(o);
    // dx、dy：镜头这一帧在画面里移动了多少（半屏为 1）
    return(S,t,dark,dx,dy,as)=>{u.uT.value=t;u.uKind.value=S.fall;u.uAmt.value=S.amt*(calm?.35:1);u.uDark.value=dark;const k=S.fall===3?.4348:.26;u.uOff.value.x-=dx*k;u.uOff.value.y-=dy*k;
      u.uUnit.value.set(Math.min(1,1/as),Math.min(1,as)).multiplyScalar(as<1?1.7:1);o.visible=u.uAmt.value>0&&(S.fall!==3||dark>.02)}}
  return{LONG,LIST,TAG,U,wire,set,falling}
})();
