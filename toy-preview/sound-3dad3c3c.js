/* 声音素材：打包时打乱过，不能直接当音乐文件下载。SOUND.get(名字) 还原成可以解码的数据 */
const SOUND=(()=>{
  const PACK={sfx:'sfx-6d4fdcf4.js',bgm:'bgm-2eebdd5a.js'},wait={};window.SOUND_DATA={};
  const load=p=>wait[p]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=PACK[p];s.onload=ok;s.onerror=()=>{delete wait[p];s.remove();no(new Error(PACK[p]))};document.head.append(s)});
  return{async get(name){
    await load(name==='music'?'bgm':'sfx');
    const b=Uint8Array.from(atob(SOUND_DATA[name]),c=>c.charCodeAt(0));delete SOUND_DATA[name];
    let k=b.length;for(let i=0;i<b.length;i++){k=Math.imul(k,1664525)+1013904223|0;b[i]^=k>>>24}
    return b.buffer}}
})();
