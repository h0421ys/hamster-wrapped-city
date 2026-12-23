/* 昼夜变换和霓虹夜景。
   一天 DAY 秒：白天 → 黄昏 → 夜晚 → 清晨。夜里的灯不是真的光源：
   模型上会亮的面自己发光（在顶点着色器里算，几乎不费性能），地上的光斑和招牌的光晕是叠加的贴片，全部合成一次绘制 */
const NIGHT=(()=>{
  const T3=window.THREE,DAY=180;
  // 会自动亮起来的颜色：负数是窗户（天黑后一扇一扇亮，有的不亮），正数是一直亮的灯，数值是亮度
  const GLOW={'#39425e':-1,'#4a86b8':-1,'#ffeaa8':.62,'#ffe58a':.62,'#bfe9ff':.4};
  // 霓虹管的颜色：粉、青、橙、紫、绿、红
  const NEON=['#ff4fa8','#2fdcff','#ffa62e','#9a6bff','#3df5a4','#ff5548'];
  const lin=NEON.map(c=>new T3.Color(c).convertSRGBToLinear());
  const tint=NEON.map(c=>new T3.Color(c)); // 光斑直接叠在屏幕颜色上，不用换算
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches; // 系统设了“减少动态效果”就不闪
  const U={night:{value:0},beat:{value:0},neon:{value:lin}};

  // 每个面的发光数据藏在占位法线里：x 是亮度（负数=窗户，大于 4=星星点点地闪），y 是颜色（1=模型自己的颜色，2 起是 NEON），z 是随机数
  function light(m){m.onBeforeCompile=wire;return m}
  function wire(s){
    SEASON.wire(s);
    s.uniforms.uNight=U.night;s.uniforms.uBeat=U.beat;s.uniforms.uNeon=U.neon;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uNight,uBeat;uniform vec3 uNeon[6];varying vec3 vLit;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
      vLit=vec3(0.);
      if(uNight>0.&&normal.x!=0.){
        float id=normal.z,g=normal.x;
        #ifdef USE_INSTANCING
          if(g<0.)id=fract(id+instanceMatrix[3].x*.137+instanceMatrix[3].z*.071); // 同一种楼，每栋亮的窗户不一样
        #endif
        if(g<0.){
          vec3 c=id<.42?vec3(1.,.6,.2):id<.58?vec3(1.,.36,.16):id<.68?vec3(.26,.72,1.):vec3(1.,.74,.38);
          vLit=c*step(id,.78)*.72*smoothstep(id*.7,id*.7+.2,uNight);
        }else{
          float tw=step(4.,g);g-=tw*4.;
          float a=uBeat*(1.1+id*.9)+id*40.;
          float k=mix(.78+.22*sin(a),.6+.4*sin(a*2.2),tw);
          float dip=fract(uBeat*.07+id*9.); // 偶尔有一根灯管轻轻暗一下
          k*=1.-.45*step(.72,id)*smoothstep(0.,.02,dip)*smoothstep(.06,.04,dip);
          vec3 c=vColor;int h=int(normal.y+.5)-2;
          for(int i=0;i<6;i++)if(i==h)c=uNeon[i];
          vLit=c*g*k*smoothstep(id*.45,id*.45+.3,uNight);
        }
      }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLit;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vLit;')}

  /* 一天里的光：[时刻, 天光, 地面反光, 天光强度, 阳光/月光, 强度, 太阳方向 x,y,z] */
  const KEYS=[
    [0,  '#ffffff','#b9b4d8',.62,'#fff4dc',.72,-26,48,20],
    [.33,'#ffffff','#b9b4d8',.62,'#fff4dc',.72,-26,48,20],
    [.42,'#ffe3cf','#b49bd2',.6, '#ffa45c',.78,-33,43,17],
    [.49,'#e3b6e6','#8a72c8',.58,'#ff94a0',.46,-34,42,18],
    [.56,'#9ea2ff','#6c58b8',.53,'#a9b8ff',.32,-28,46,22],
    [.84,'#9ea2ff','#6c58b8',.53,'#a9b8ff',.32,-20,48,25],
    [.92,'#ffd6dc','#a99ad8',.6, '#ffc39a',.52,-22,47,23],
    [1,  '#ffffff','#b9b4d8',.62,'#fff4dc',.72,-26,48,20]
  ].map(k=>k.map(v=>typeof v==='string'?new T3.Color(v):v));
  const soft=u=>u*u*(3-2*u),ramp=(a,b,t)=>soft(Math.min(1,Math.max(0,(t-a)/(b-a))));
  // t 是一天里的时刻（0 到 1）；把结果写进灯光和 SUN
  function sky(t,hemi,sun,dir){
    let i=0;while(t>KEYS[i+1][0])i++;const A=KEYS[i],B=KEYS[i+1],k=soft((t-A[0])/(B[0]-A[0])),mix=n=>A[n]+(B[n]-A[n])*k;
    hemi.color.copy(A[1]).lerp(B[1],k);hemi.groundColor.copy(A[2]).lerp(B[2],k);hemi.intensity=mix(3);
    sun.color.copy(A[4]).lerp(B[4],k);sun.intensity=mix(5);for(let n=0;n<3;n++)dir[n]=mix(6+n);
    U.night.value=ramp(.38,.55,t)*(1-ramp(.85,.95,t));return U.night.value}

  /* 光斑和光晕：圆形渐变的贴片，颜色叠加在画面上 */
  function glows(scene,cap){
    const g=new T3.PlaneGeometry(1,1),m=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,
      vertexShader:'varying vec2 vP;varying vec3 vC;void main(){vP=uv*2.-1.;vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 vP;varying vec3 vC;void main(){float k=max(0.,1.-dot(vP,vP));gl_FragColor=vec4(vC*k*k,1.);}'});
    const o=new T3.InstancedMesh(g,m,cap),flat=new T3.Matrix4().makeRotationX(-Math.PI/2),M=new T3.Matrix4(),S=new T3.Matrix4();let n=0,face=null;
    o.instanceColor=new T3.InstancedBufferAttribute(new Float32Array(cap*3),3);for(const a of[o.instanceMatrix,o.instanceColor])a.setUsage(T3.DynamicDrawUsage);
    o.frustumCulled=false;o.renderOrder=2;o.visible=false;scene.add(o);
    const push=(c,k)=>{o.setMatrixAt(n,M);const a=o.instanceColor.array,q=n*3;a[q]=c.r*k;a[q+1]=c.g*k;a[q+2]=c.b*k;n++};
    return{
      // 平铺在地上：中心、宽、深、颜色、亮度
      pool(x,z,w,d,c,k){if(n>=cap)return;M.copy(flat).scale(S3.set(w,d,1)).setPosition(x,.13,z);push(c,k)},
      // 正对镜头的光晕；往镜头方向挪一点，免得插进墙里（正交镜头，挪了位置也不变）
      halo(x,y,z,w,h,c,k,cam,dir){if(n>=cap)return;const s=h*.5;M.makeRotationFromQuaternion(cam.quaternion).scale(S3.set(w,h,1)).setPosition(x+dir.x*s,y+dir.y*s,z+dir.z*s);push(c,k)},
      flush(){o.visible=n>0;o.count=n;if(n){for(const[a,s]of[[o.instanceMatrix,16],[o.instanceColor,3]]){a.updateRange.count=n*s;a.needsUpdate=true}}n=0}}}
  const S3=new T3.Vector3();
  return{DAY,GLOW,NEON,tint,U,calm,light,sky,glows}
})();
