/* 从正式版生成 B站 Toy 专用版：node bilibili/build.mjs → bilibili/dist/ 和 hamster-toy.zip
   和正式版的不同：只有中文、没有天坛、没有运动模式和动作感应、分享图用 Toy 自己的二维码、
   字体随包自带、音乐打乱后再打包、避开 B站 App 的安全区。
   每一处修改都要求原文恰好出现指定次数，正式版改动后对不上就会报错，不会悄悄漏改 */
import{readFileSync as read,writeFileSync as write,rmSync,mkdirSync,copyFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{execFileSync}from'node:child_process';
import{dirname,join}from'node:path';
import{fileURLToPath}from'node:url';

const HERE=dirname(fileURLToPath(import.meta.url)),ROOT=dirname(HERE),OUT=join(HERE,'dist');
const main=f=>read(join(ROOT,f),'utf8'),mine=f=>read(join(HERE,f),'utf8');
function swap(s,from,to='',times=1){const n=s.split(from).length-1;if(n!==times)throw new Error(`应该有 ${times} 处，找到 ${n} 处：${from.slice(0,90)}`);return s.split(from).join(to)}
// 从 a 开始删到 b 前面
function cut(s,a,b,to=''){const i=s.indexOf(a),j=s.indexOf(b,i+a.length);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw new Error(`找不到这一段，或不止一段：${a.slice(0,90)}`);return s.slice(0,i)+to+s.slice(j)}

/* ---------- 文字：只留中文 ---------- */
let lang=main('lang.js');
lang=cut(lang,",\n    {id:'ja'","];\n  const TEXT");
lang=cut(lang,',\n    ja:{','};\n  const L={');
lang=cut(lang,'    // 先看网址里的 ?lang=ja','};\n  return L',"    start(){L.set('zh')}");
lang=swap(lang,"run:'运动模式',");lang=swap(lang,"pilot:'自动寻路',");lang=swap(lang,"aim:'校准',");lang=swap(lang,"language:'语言',");
lang=cut(lang,"howRun:","howKeys:","howTilt:'手指往哪拖，仓鼠就往哪滚',");
lang=swap(lang,"tapShake:'连点屏幕或用力摇晃手机，挣脱出去！',");

/* ---------- 建筑：去掉天坛 ---------- */
const landmarks=cut(main('landmarks.js'),'  tiantan:{','  pyramid:{');

/* ---------- 分享图：Toy 的二维码 ---------- */
let results=main('results.js');
results=cut(results,'  // 二维码：正式链接','  function poster(d){');
results=cut(results,"    say(d.dare,553,1324","    return c}",
`    say(d.dare,d.qr?553:660,1324,92,{color:'#fff',align:'center',edge:18,max:500});
    if(d.qr){box(838,1230,198,198,20,INK+'26');box(838,1224,198,198,20,'#fff');g.drawImage(d.qr,847,1233,180,180)}
`);

/* ---------- 页面 ---------- */
let page=main('index.html');
page=swap(page,'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&display=swap">\n<style>',
`<script src="https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script>
<style>
@font-face{font-family:"ZCOOL KuaiLe";src:url(font.woff2) format("woff2");font-display:swap}
:root{--st:0px;--sr:0px;--sb:0px;--sl:0px} /* 安全区，toy.js 会按 B站 App 的情况改 */`);
// 日文专用的样式
page=page.replace(/[^{}\n]*:lang\(ja\)[^{}]*\{[^{}]*\}/g,'');
for(const[side,v]of[['bottom','sb'],['left','sl'],['right','sr']])page=page.split(`env(safe-area-inset-${side})`).join(`var(--${v})`);
page=swap(page,'padding-bottom:44px','padding-bottom:calc(44px + var(--sb))');
page=swap(page,'padding-bottom:34px','padding-bottom:calc(34px + var(--sb))');
page=swap(page,'100dvh - 24px','100dvh - 24px - var(--st) - var(--sb)');
page=swap(page,'100dvh - 12px','100dvh - 12px - var(--st) - var(--sb)');
page=swap(page,'100dvh - 74px','100dvh - 74px - var(--st) - var(--sb)');
page=swap(page,'100dvh - 130px','100dvh - 130px - var(--st) - var(--sb)');
page=swap(page,'<style>\n@font-face','<style>\n/* B站 Toy 专用版，由 bilibili/build.mjs 生成 */\n@font-face');
page=swap(page,'[hidden]{display:none!important}',
`/* 避开安全区 */
#hud,#speed,#end,#set,#album,#toast{margin-top:var(--st)}#hud,#set{margin-left:var(--sl)}#end,#album{margin-right:var(--sr)}#tip{margin-bottom:var(--sb)}
#start{padding-top:var(--st)}@media(min-height:681px){#start{padding-bottom:var(--sb)}}
#over{padding:var(--st) var(--sr) var(--sb) var(--sl)}#prefs,#share{padding:calc(12px + var(--st)) calc(12px + var(--sr)) calc(12px + var(--sb)) calc(12px + var(--sl))}#book{padding-top:calc(12px + var(--st))}
#share button{white-space:nowrap}@media(max-width:400px){#share div{gap:8px}#share button{padding:6px 14px;font-size:19px}#share #send{min-width:104px}}
[hidden]{display:none!important}`);
page=swap(page,'126,H-96)','126+TOY.inset.top,H-96-TOY.inset.bottom)'); // 对手名牌也避开
// 运动模式的按钮、自动寻路、校准、语言
page=cut(page,'#aim{display:none;position:fixed','#over{position:fixed');page=swap(page,'body.menu #aim,body.menu #pilot,','');
page=swap(page,'<button id="aim" data-t="aim">校准</button>\n');
page=cut(page,'<button id="pilot"','<section id="over"');
page=swap(page,'<button class="mode" type="button" role="switch" aria-checked="false" data-l="run" aria-label="运动模式"><span data-t="normal">普通模式</span><span data-t="run">运动模式</span></button>','',2);
page=cut(page,'<section class="fold"><h3><button type="button" aria-expanded="false" aria-controls="langs">','</div></section>\n<div id="tip"');
page=swap(page,'<p id="hold" data-t="hold">长按图片也能保存</p>');
page=cut(page,'<script src="lang.js','<script>\nLANG.start','<script src="lang.js"></script>\n<script src="toy.js"></script>\n<script src="sound.js"></script>\n');
page=cut(page,'<script src="cadence.js','<script src="season.js');
page=page.replace(/(src="[a-z.]+\.js)\?v=\d+"/g,'$1"');
page=cut(page,"$('pilot').onclick=",'function countdown()');
page=swap(page,'// 自动寻路：运动模式里右下角的开关，跑到一半也能开关，下一局沿用。打开后只管跑，方向由仓鼠自己找\n');
page=cut(page,'// 校准：把现在面朝','// 回到开始界面：');
page=swap(page,'[run?W.run:W.normal,...(timed?[W.timed]:[])]','(timed?[W.timed]:[])',2);
page=swap(page,";$('langs').now(LANG.LIST.find(o=>o.id===LANG.id).n)}",'}');
page=swap(page,"for(const b of $('langs').children)b.setAttribute('aria-pressed',b.dataset.id===LANG.id);");
page=cut(page,"$('langs').append(",'function shutPrefs()');
// 动作感应整段拿掉，只用手指、鼠标和键盘
page=cut(page,'/* 陀螺仪：手机屏幕朝上平放','const touch=');
page=cut(page,'function onTilt(e){','function want(){',
`// 这一版没有动作感应和运动模式，留下空壳给公用的代码
const gyro={on:false,off:true,x:0,y:0},legs={on:false,cad:{get:()=>0},face:{reset(){}}},pilot={reset(){}},guide={on:false},awake=()=>{};
`);
// 手指拖动也能攒冲刺，和正式版倾斜手机一样快：拖得越远冲得越猛，拖满 60 像素就是全力
page=swap(page,'if(Math.hypot(drag.dx,drag.dy)>10){px=drag.dx;py=drag.dy}','const l=Math.hypot(drag.dx,drag.dy);if(l>10){px=drag.dx;py=drag.dy;want.tilt=clamp((l-10)/50,.05,1)}');
page=swap(page,'touch?(gyro.on?LANG.t.tapShake:LANG.t.tap):LANG.t.space','touch?LANG.t.tap:LANG.t.space');
page=cut(page,"  if(touch&&!gyro.on&&!gyro.off){ // 趁这次点击","  $('go').textContent=LANG.t.go(touch);$('start').classList");
page=swap(page,"if(/[?&]mode=run\\b/.test(location.search))setMode('run');");
page=swap(page,'open,endGame,again,onShake,legs,','open,endGame,again,legs,');page=swap(page,'gyro,onTilt,cells','gyro,cells');
// 平台自己管更新
page=cut(page,'/* 自动更新：','// 弯曲用的模型趁空闲');
// 声音素材
page=cut(page,'/* 素材音效：文件没加载好','const CLIPS=','/* 素材音效：没加载好时，自动改用上面合成的版本 */\n');
page=cut(page,'const CLIPS={','function loadClips()',"const CLIPS=['grow','free','tap','press','suck'];audio.clips={};\n");
page=cut(page,'function loadClips()','for(const k in CLIPS){',"function loadClips(){for(const k of CLIPS)SOUND.get(k).then(b=>audio.ac.decodeAudioData(b)).then(b=>audio.clips[k]=b).catch(e=>console.warn('音效没有加载成功',k,e))}\n");
page=swap(page,'for(const k in CLIPS){','for(const k of CLIPS){');
page=cut(page,'// music.bin 是打乱过的','async function playMusic(){');
page=swap(page,'await loadMusic()',"await SOUND.get('music')");
page=swap(page,'背景音乐是 music.bin，','');
// 分享：App 里用平台的分享面板和相册，网页上直接下载
page=swap(page,"try{await Promise.race([document.fonts.load(","const code=TOY.qr();try{await Promise.race([document.fonts.load(");
page=swap(page,'none:W.nolegend,dare:W.dare,','none:W.nolegend,dare:W.dare,qr:await code,');
page=swap(page,"  const blob=await new Promise(r=>sheet.toBlob(r,'image/png'));","  await TOY.ready;const blob=await new Promise(r=>sheet.toBlob(r,'image/png'));");
page=swap(page,'shot={file,url:URL.createObjectURL(blob)}',"shot={file,url:URL.createObjectURL(blob),jpeg:sheet.toDataURL('image/jpeg',.9)}");
page=cut(page,'  // “分享”菜单里就能保存','function unshare()',
`  const can=TOY.can;$('wait').hidden=true;$('pic').hidden=false;$('save').hidden=false;$('send').hidden=!can.share;$(can.share?'send':'save').focus({preventScroll:true})}
`);
page=swap(page,"for(const k of['pic','hold','save','send'])","for(const k of['pic','save','send'])");
page=cut(page,"$('send').onclick=","addEventListener('keydown',e=>{if($('share').hidden)return;",
`const told=(b,s)=>{const was=b.textContent;b.textContent=s;setTimeout(()=>b.textContent=was,1600)};
$('send').onclick=()=>{if(shot)TOY.share(shot.jpeg).catch(()=>{})};
$('save').onclick=()=>{if(!shot)return;if(TOY.can.save)TOY.save(shot.jpeg).then(()=>told($('save'),LANG.t.saved),()=>told($('save'),LANG.t.unsaved));else tag('a',{href:shot.url,download:shot.file.name}).click()};
`);
lang=cut(lang,"hold:'长按图片保存',",'sharepic:',"saved:'已保存',unsaved:'没有存成',");

/* ---------- 声音 ---------- */
// music.bin 在正式版里已经用同一种方法打乱过，直接用
const mix=f=>{const b=Buffer.from(read(join(ROOT,f)));if(f.endsWith('.bin'))return b.toString('base64');let k=b.length;for(let i=0;i<b.length;i++){k=Math.imul(k,1664525)+1013904223|0;b[i]^=k>>>24}return b.toString('base64')};
const pack=o=>Object.entries(o).map(([k,f])=>`SOUND_DATA.${k}="${mix(f)}";\n`).join('');

const text={'lang.js':lang,'landmarks.js':landmarks,'results.js':results,'toy.js':mine('toy.js'),'sound.js':mine('sound.js'),
  'sfx.js':pack({grow:'grow_final.mp3',free:'se_free.mp3',tap:'se_tap.mp3',press:'se_press.mp3',suck:'se_roll.mp3'}),'bgm.js':pack({music:'music.bin'})};
for(const f of['season.js','night.js','buildings.js','skins.js','three.min.js'])text[f]=main(f);
const credits=main('credits.txt').split('\n').filter(l=>!/^(日文字体|ゲーム内)/.test(l)).join('\n').replace(' / ハム巻き','');

/* ---------- 检查 ---------- */
const all=page+Object.entries(text).filter(([k])=>!/^(three|sfx|bgm)/.test(k)).map(e=>e[1]).join('');
for(const bad of[/[\u3040-\u30fa]/,/天坛|tiantan/i,/github/i,/fonts\.g/,/deviceorientation|devicemotion|requestPermission/i,/env\(safe/]){
  const m=all.replace(/しゃろう/g,'').match(bad);if(m)throw new Error(`还留着不该有的内容：${m[0]}（${all.replace(/しゃろう/g,'').slice(Math.max(0,m.index-60),m.index+60)}）`)}
// 去掉注释以后，玩家看得到的文字
const seen=all.replace(/\/\*[^]*?\*\//g,'').replace(/(^|\s)\/\/.*$/gm,'');
if(/运动模式|自动寻路|语言/.test(seen))throw new Error('界面上还有运动模式或语言切换的文字');
// 字体只带用到的字；多了新字就要重新做一份：bash bilibili/font.sh
const used=[...new Set(seen.match(/[\u3000-\u30ff\u4e00-\u9fff\uff00-\uffef“”…×]/g))].sort().join('');
write(join(HERE,'font-chars.txt.new'),used);
if(!process.argv.includes('--chars')){
  const have=new Set(mine('font-chars.txt')),miss=[...used].filter(c=>!have.has(c));
  if(miss.length)throw new Error(`字体里缺这些字，请运行 bash bilibili/font.sh：${miss.join('')}`)}
rmSync(join(HERE,'font-chars.txt.new'));
if(process.argv.includes('--chars')){write(join(HERE,'font-chars.txt'),used);process.exit()}

/* ---------- 输出：文件名带内容指纹，更新时玩家只重新下载改过的文件 ---------- */
rmSync(OUT,{recursive:true,force:true});mkdirSync(OUT);
const names={},stamp=(f,data)=>{const h=createHash('sha256').update(data).digest('hex').slice(0,8),n=f.replace(/(\.[a-z0-9]+)$/,`-${h}$1`);names[f]=n;write(join(OUT,n),data)};
for(const f of['logo.webp','icon.png'])stamp(f,read(join(ROOT,f)));
stamp('font.woff2',read(join(HERE,'font.woff2')));
text['lang.js']=swap(text['lang.js'],"logo:'logo.webp'",`logo:'${names['logo.webp']}'`);
stamp('sfx.js',text['sfx.js']);stamp('bgm.js',text['bgm.js']);
text['sound.js']=swap(swap(text['sound.js'],"'sfx.js'",`'${names['sfx.js']}'`),"'bgm.js'",`'${names['bgm.js']}'`);
for(const f in text)if(!names[f])stamp(f,text[f]);
for(const f of['logo.webp','icon.png','font.woff2',...Object.keys(text)])if(f!=='sfx.js'&&f!=='bgm.js')page=page.split(`"${f}"`).join(`"${names[f]}"`).split(`url(${f})`).join(`url(${names[f]})`);
if(Buffer.byteLength(page)>1e6)throw new Error('index.html 超过 B站的 1MB 上限');
write(join(OUT,'index.html'),page);write(join(OUT,'credits.md'),credits);
rmSync(join(HERE,'hamster-toy.zip'),{force:true});
execFileSync('zip',['-qr','-X',join(HERE,'hamster-toy.zip'),'.'],{cwd:OUT});
console.log('完成：',OUT);
