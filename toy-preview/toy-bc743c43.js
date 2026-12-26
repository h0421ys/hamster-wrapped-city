/* B站 Toy 的平台能力：安全区、二维码、分享和保存图片。
   不在 B站里打开（本地测试、预览）时这些能力没有，游戏照常能玩 */
const TOY=(()=>{
  // SDK 连不上平台时会一直等，最多等 ms 毫秒
  const soon=(run,ms)=>Promise.race([Promise.resolve().then(run),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
  const able=k=>soon(()=>window.toy.isSupport(k),4000).catch(()=>false).then(v=>v===true);
  /* 安全区写进 CSS 变量 --st --sr --sb --sl。竖屏非沉浸时 SDK 报 0，
     但 App 底部的评论条会盖住页面最下面约 64px，所以手机上至少留出这么多 */
  const BAR=64,inset={top:0,bottom:0};
  function fit({safeArea:s={},immersive,deviceType}={}){
    const px={st:s.top,sr:s.right,sb:Math.max(s.bottom||0,!immersive&&deviceType!=='desktop'?BAR:0),sl:s.left};
    inset.top=px.st||0;inset.bottom=px.sb;
    for(const k in px)document.documentElement.style.setProperty('--'+k,(px[k]||0)+'px')}
  const inApp=able('getContainerState').then(ok=>{if(!ok)return;
    soon(()=>window.toy.getContainerState(),4000).then(fit).catch(()=>{});
    try{window.toy.onContainerChange(fit)}catch(e){}});
  const can={share:false,save:false};
  const ready=Promise.all([inApp,...[['share','sharePicture'],['save','saveImageToAlbum']].map(([k,name])=>able(name).then(v=>can[k]=v))]);
  // 这个 Toy 自己的二维码，内容由平台生成；拿不到就返回 null，分享图上不画
  let code=null;
  async function qr(){
    if(code)return code;
    try{const{base64}=await soon(()=>window.toy.getQrCode({size:360}),5000),i=new Image();i.src=base64;await i.decode();return code=i}catch(e){return null}}
  return{ready,can,qr,inset,
    share:base64Data=>window.toy.sharePicture({base64Data}),
    save:base64Data=>window.toy.saveImageToAlbum({base64Data,hintMsg:'把分享图保存到相册'})}
})();
