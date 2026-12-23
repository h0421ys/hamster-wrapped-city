/* 步频检测：把手机加速度变成“现在每分钟几步”。
   只看加速度的大小，所以手机怎么拿都行。每 0.1 秒看一次最近的震动，找它隔多久重复一次。
   先看 2.4 秒（准），看不出来再看最近 1.1 秒（快），震动很大（在跑）时 0.8 秒就够，
   所以刚起步也能很快反应。
   思路参考了 node-pedometer（MIT）和常见的自相关计步法，代码是重新写的。 */
function makeCadence(){
  const HZ=50,N=120,QUICK=55,LO=7,HI=40; // 每秒 50 个点；重复间隔看 0.14–0.8 秒
  const MIN_POWER=.35,MIN_MATCH=.4,MIN_SPM=60,MAX_SPM=230,RUN_POWER=3; // 震动太弱、不规律，或快得不像走路跑步，都不算
  let buf=[],next=0,pt=null,pv=0,due=0,spm=0,seen=0,miss=0;
  const rms=a=>{const m=a.reduce((s,v)=>s+v,0)/a.length;return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)};
  function measure(){
    const p=rms(buf.slice(-120));if(rms(buf.slice(-30))<Math.max(MIN_POWER*.7,p*.4))return 0; // 脚一停就归零
    return look(buf,MIN_MATCH)||look(buf.slice(-QUICK),.5)||(rms(buf.slice(-40))>RUN_POWER*.7?look(buf.slice(-40),.5):null)}
  function look(buf,match){
    if(buf.length<40)return null;
    const all=rms(buf);if(all<MIN_POWER)return null;
    const n=buf.length,hi=Math.min(HI,n-16),m=buf.reduce((s,v)=>s+v,0)/n,x=buf.map((v,i)=>((buf[i-1]??v)+v+(buf[i+1]??v))/3-m),r=[];
    for(let l=LO-1;l<=hi+1;l++){let s=0,a=0,b=0;for(let i=l;i<n;i++){s+=x[i]*x[i-l];a+=x[i]*x[i];b+=x[i-l]*x[i-l]}r[l]=s/Math.sqrt(a*b||1)}
    const tops=[];for(let l=LO;l<=hi;l++)if(r[l]>=r[l-1]&&r[l]>r[l+1])tops.push(l);
    if(!tops.length)return null;
    const best=Math.max(...tops.map(l=>r[l]));if(best<match)return null;
    const l=tops.find(l=>r[l]>=best*.8),d=r[l-1]-2*r[l]+r[l+1],q=60*HZ/(l+(d?(r[l-1]-r[l+1])/(2*d):0)); // 取最短的重复间隔，免得把两步当成一步
    const s=q<125&&all>RUN_POWER?q*2:q; // 震动像跑步、步频却只有一半：左右脚轻重不同，把两步看成了一步
    return s<MIN_SPM||s>MAX_SPM?null:s}
  return{
    add(t,x,y,z){const v=Math.hypot(x,y,z);if(!Number.isFinite(v))return;seen=t;
      if(pt===null||t-pt>400||t<pt){buf=[];next=t;spm=0;due=t} // 中断过（切到后台等）就重新开始
      else for(;next<=t;next+=1000/HZ)if(next>pt){buf.push(pv+(v-pv)*(next-pt)/(t-pt));if(buf.length>N)buf.shift()}
      pt=t;pv=v;if(t>=due){due=t+100; // 偶尔一两次没看清，先沿用刚才的
        const m=measure();if(m!==null){spm=m;miss=0}else if(++miss>5)spm=0}},
    get(t){return t-seen>600?0:spm}}}
if(typeof module!=='undefined')module.exports=makeCadence;
