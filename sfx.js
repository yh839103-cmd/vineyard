// 音效：全部即時合成，不用下載檔案。第一次碰螢幕後才啟動
(function(){
let ac=null,out=null,noise=null,on=true,idle=0;try{on=localStorage.getItem('vineSnd')!=='0'}catch(e){}
function boot(){if(!on)return null;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;try{ac=new A()}catch(e){return null}
    const cp=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.5;out.connect(cp);cp.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  if(ac.state==='suspended')ac.resume().catch(()=>{});clearTimeout(idle);idle=setTimeout(()=>ac&&ac.state==='running'&&ac.suspend().catch(()=>{}),6000);return ac}
['pointerdown','keydown'].forEach(k=>addEventListener(k,()=>boot(),{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ac)ac.suspend().catch(()=>{})});
function tone(f0,f1,t,len,v,type){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.02)}
function hiss(t,len,v,f,q,type){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.playbackRate.value=.85+Math.random()*.3;b.type=type||'bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);g.connect(out);s.start(t);s.stop(t+len)}
const P=[0,2,4,7,9,12,14,16,19,21,24,26],hz=n=>392*Math.pow(2,n/12),ready=()=>on&&!document.hidden&&ac&&ac.state==='running';
window.SFX={get on(){return on},set(v){on=!!v;try{localStorage.setItem('vineSnd',on?'1':'0')}catch(e){}if(on)boot();else if(ac)ac.suspend().catch(()=>{})},
 // 砍中：木頭悶響＋劈裂聲，連砍越多音越高
 chop(n,end,soft){if(!ready())return;boot();const t=ac.currentTime,v=soft?.45:1;tone(170+Math.random()*25,52,t,.16,.9*v);hiss(t,.05,.75*v,2300,.8);hiss(t+.012,.11,.4*v,620,1.2);
  tone(hz(P[Math.min(11,n-1)]),hz(P[Math.min(11,n-1)]),t+.01,.22,.13*v,'triangle');
  if(end){const k=Math.min(11,n-1),c=k<3?[0,4]:k<5?[0,4,7]:[0,4,7,12,16];c.forEach((x,i)=>tone(hz(P[k]+x),hz(P[k]+x),t+.07+i*.055,.35,.16*v,'triangle'));if(k>=4)tone(70,38,t,.45,.7*v)}},
 swing(soft){if(!ready())return;hiss(ac.currentTime,.13,soft?.05:.13,1100,.7)},
 up(){if(!ready())return;boot();const t=ac.currentTime;[0,7,12].forEach((x,i)=>tone(hz(x),hz(x),t+i*.06,.28,.17,'triangle'))},
 coin(){if(!ready())return;boot();const t=ac.currentTime;[12,19,24].forEach((x,i)=>tone(hz(x),hz(x),t+i*.05,.2,.12,'sine'))},
 // 戰鬥：刀擊、施法、護盾與回血、爆裂、終結
 slash(big,soft){if(!ready())return;boot();const t=ac.currentTime,v=soft?.6:1;hiss(t,.05,.5*v,big?3400:2600,1.1);hiss(t+.008,big?.17:.1,(big?.5:.3)*v,900,.9);tone(big?210:170,big?42:60,t,big?.24:.13,(big?.95:.5)*v);if(big){tone(1250,620,t+.005,.13,.16*v,'square');tone(95,34,t+.02,.34,.6*v)}else tone(880+Math.random()*160,520,t,.05,.07*v,'triangle')},
 cast(){if(!ready())return;boot();const t=ac.currentTime;tone(260,1040,t,.26,.16,'triangle');tone(390,1560,t+.03,.24,.09,'sine');hiss(t,.28,.14,2200,.6)},
 guard(heal){if(!ready())return;boot();const t=ac.currentTime;(heal?[12,16,19,24]:[7,12,19]).forEach((x,i)=>tone(hz(x),hz(x),t+i*.045,.34,.1,heal?'sine':'triangle'))},
 boom(){if(!ready())return;boot();const t=ac.currentTime;tone(150,30,t,.42,1);hiss(t,.26,.6,700,.6);hiss(t,.07,.5,3200,.8)},
 ko(){if(!ready())return;boot();const t=ac.currentTime;tone(120,26,t,.75,1);hiss(t,.35,.7,500,.5);hiss(t,.06,.6,3600,.9);[0,7,12,19].forEach((x,i)=>tone(hz(x)/2,hz(x)/2,t+.16+i*.07,.6,.12,'triangle'))},
 hit(big){if(!ready())return;boot();const t=ac.currentTime;tone(big?190:150,45,t,big?.22:.14,big?.9:.55);hiss(t,big?.1:.06,big?.5:.3,1500,.8)}};
})();
// 背景音樂：原創曲，平常一首、打仙王和宗門戰一首。用到才下載；切到背景或鎖定就停
(function(){
let on=true,ok=false,cur='',hide=false;const T={};try{on=localStorage.getItem('vineBgm')!=='0'}catch(e){}
const get=k=>{if(!T[k]){const a=T[k]=new Audio(k+'.mp3?v=1');a.loop=true;a.preload='auto'}return T[k]};
function sync(){for(const k in T)if(k!==cur||!on||hide)T[k].pause();if(!on||!ok||hide||!cur)return;const a=get(cur);if(a.paused){const p=a.play();p&&p.catch(()=>{})}}
// 瀏覽器規定要先碰過螢幕才能出聲
['pointerup','keydown','touchend'].forEach(k=>addEventListener(k,()=>{if(!ok||(on&&cur&&T[cur]&&T[cur].paused)){ok=true;sync()}},{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{hide=document.hidden;sync()});addEventListener('pagehide',()=>{hide=true;sync()});addEventListener('pageshow',()=>{hide=document.hidden;sync()});
window.BGM={get on(){return on},set(v){on=!!v;try{localStorage.setItem('vineBgm',on?'1':'0')}catch(e){}sync()},
 pre(k){try{get(k).load()}catch(e){}},want(k){if(k===cur)return;if(T[k]&&k!=='bgm')T[k].currentTime=0;cur=k;sync()},get state(){return{cur,on,ok,play:Object.keys(T).filter(k=>!T[k].paused)}}};
})();
