/* 步频检测：把手机加速度变成“现在每分钟几步”。
   只看加速度的大小，所以手机怎么拿都行。每 0.1 秒看一次最近的震动，找它隔多久重复一次。
   先看 2.4 秒（准），看不出来再看最近 1.1 秒（快），震动很大（在跑）时 0.8 秒就够，
   所以刚起步也能很快反应。已经在走以后，偶尔看错或看不清都不会让仓鼠突然加速或停下。
   思路参考了 node-pedometer（MIT）和常见的自相关计步法，代码是重新写的。 */
function makeCadence(){
  const HZ=50,N=120,QUICK=55,LO=7,HI=40; // 每秒 50 个点；重复间隔看 0.14–0.8 秒
  const MIN_POWER=.35,MIN_MATCH=.4,MIN_SPM=60,MAX_SPM=230,RUN_POWER=3; // 震动太弱、不规律，或快得不像走路跑步，都不算
  const JUMP=.25,SURE=3,HOLD=12; // 走稳以后，步频一下变了 25% 以上，要连着 3 次（0.3 秒）都这样才信；看不清时最多沿用 1.2 秒
  let buf=[],next=0,pt=null,pv=0,due=0,spm=0,seen=0,miss=0,odd=0,oddV=0,since=0;
  const rms=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)};
  function measure(){
    const p=rms(buf.slice(-120)),w=spm?Math.round(Math.min(46,Math.max(30,66*HZ/spm))):30; // 走得慢时两步之间本来就有空档，要多看一会儿
    if(rms(buf.slice(-w))<Math.max(MIN_POWER*.7,p*.4))return 0; // 脚一停就归零
    const late=buf.slice(-QUICK),k=rms(late)/p,eased=k<.7?look(late,.5):null; // 震动刚变小（跑变成走）：只看最近一秒，不被之前的跑步拖住
    return eased||look(buf,MIN_MATCH)||look(late,.5)||(rms(buf.slice(-40))>RUN_POWER*.7?look(buf.slice(-40),.5):null)}
  function look(buf,match){
    if(buf.length<40)return null;
    const all=rms(buf);if(all<MIN_POWER)return null;
    const n=buf.length,hi=Math.min(HI,n-16),m=buf.reduce((s,v)=>s+v,0)/n,x=buf.map((v,i)=>((buf[i-1]??v)+v+(buf[i+1]??v))/3-m),r=[];
    for(let l=LO-1;l<=hi+1;l++){let s=0,a=0,b=0;for(let i=l;i<n;i++){s+=x[i]*x[i-l];a+=x[i]*x[i];b+=x[i-l]*x[i-l]}r[l]=s/Math.sqrt(a*b||1)}
    const tops=[];for(let l=LO;l<=hi;l++)if(r[l]>=r[l-1]&&r[l]>r[l+1])tops.push(l);
    if(!tops.length)return null;
    const best=Math.max(...tops.map(l=>r[l]));if(best<match)return null;
    const l=tops.find(l=>r[l]>=best*.8),d=r[l-1]-2*r[l]+r[l+1],q=60*HZ/(l+(d?(r[l-1]-r[l+1])/(2*d):0)); // 取最短的重复间隔，免得把两步当成一步
    // 跑步时左右脚轻重不同，可能把两步看成一步。中间那一步也要对得上才加倍，不然只是走得用力
    const half=Math.round(l/2),mid=Math.max(r[half-1]??-1,r[half]??-1,r[half+1]??-1),s=q<115&&all>RUN_POWER&&mid>best*.3?q*2:q;
    return s<MIN_SPM||s>MAX_SPM?null:s}
  // 把新看到的步频并进去：小变化慢慢跟，大变化要连着几次都一样才信
  function take(m){
    if(m===0){spm=0;miss=odd=0;return}
    if(m===null){if(++miss>(since>20?HOLD:5))spm=0;return}
    miss=0;if(!spm){spm=m;since=odd=0;return}since++;
    if(Math.abs(m/spm-1)<JUMP||since<8){if(since<8)spm=m;spm+=(m-spm)*.35;odd=0;return}
    odd=odd&&Math.abs(m/oddV-1)<.15?odd+1:1;oddV=m;if(odd>=SURE){spm=m;odd=0}}
  return{
    add(t,x,y,z){const v=Math.hypot(x,y,z);if(!Number.isFinite(v))return;seen=t;
      if(pt===null||t-pt>400||t<pt){buf=[];next=t;spm=miss=odd=0;due=t} // 中断过（切到后台等）就重新开始
      else for(;next<=t;next+=1000/HZ)if(next>pt){buf.push(pv+(v-pv)*(next-pt)/(t-pt));if(buf.length>N)buf.shift()}
      pt=t;pv=v;if(t>=due){due=t+100;take(measure())}},
    get(t){return t-seen>600?0:spm}}}
if(typeof module!=='undefined')module.exports=makeCadence;
