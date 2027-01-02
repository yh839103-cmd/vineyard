// 電腦道友：不佔資料庫。每個人的成長、聊天都由「編號＋時間」算出來，所以大家看到的都一樣
// 真人的安排（方向、資助、宗門）存在真人自己的公開資料 bo 裡，算的時候一起讀進來
(function(g){
const C=g.C||(typeof require!=='undefined'?require('./core.js'):null);
const H=36e5,DAY=864e5;let T0=1798809300000,N=0,RATE=1;
// 加速期：a 到 e 這段時間，道友的時鐘快 k 倍（進來、換裝備、成長都一起變快），之後恢復正常，數值是連續的
let BA=9e15,BE=9e15,BK=1,BU=0;const W=t=>t<=BA?t:t<BE?BA+(t-BA)*BK:t+(BE-BA)*(BK-1),WI=w=>w<=BA?w:w<BA+(BE-BA)*BK?BA+(w-BA)/BK:w-(BE-BA)*(BK-1),J=b=>WI(T0+b.join);
const rng=s=>{let a=0;s=String(s);for(let i=0;i<s.length;i++)a=Math.imul(a^s.charCodeAt(i),2654435761)+i|0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const NAMES='雲中歌,阿凱不累,青衫客,小籠包,墨染,夜貓子,風小七,老王賣藤,月下獨酌,檸檬塔,九歌,無名小卒,糯米糰,劍來,喵仙人,半糖去冰,莫問歸期,阿寶,霜降,鹹魚翻身,蘇打綠茶,凌霄,珍奶少女,山海,阿德,白露,閒雲野鶴,吃貨一枚,長安,豆花,拂曉,大頭菜,南風,小確幸,滄海一粟,皮蛋,扶搖,熬夜冠軍,知秋,阿肥,聽雨,飯糰,北冥,搖搖晃晃,清歡,麻糬,歸塵,一劍封喉,芋圓,落雪,隔壁老李,星河,泡麵加蛋,問天,小滿足,竹影,佛系修仙,燈火,胖虎子,驚鴻,上班摸魚,如夢,地瓜球,太虛,阿明仔,素心,雞排妹夫,孤舟,軟糖,破曉,不想上班,流螢,黑糖,逍遙遊,小辣椒,晚風,發財樹,蒼梧,布丁狗弟,御風,早睡早起,浮生,阿水師,琉璃,燒仙草,七夜,包子鋪,洛川,哈密瓜,斬月,慢慢來,雲煙,蛋餅,忘川,肉圓,初見,鐵板麵,長歌行,餅乾屑,天涯'.split(',');
// 個性：名稱、勤奮度、健談度、成長偏好（等級、裝備、靈寵坐騎、靈根、法寶）
const TYPE=[['勤奮',1.35,.7,[3,2,1,1,1]],['佛系',.72,.6,[1,1,2,2,1]],['好戰',1.15,1,[2,3,1,1,2]],['精打細算',1,.7,[1,2,1,3,1]],['話很多',.9,1.9,[2,1,2,1,1]],['愛養寵',.95,1,[1,1,4,1,1]],['神秘',1.2,.35,[1,2,1,1,3]]];
const DIR={free:['隨他自己',null],lv:['衝等級',[5,1,1,1,1]],gear:['拚裝備',[1,5,1,1,1]],pet:['養靈寵坐騎',[1,1,5,1,1]],root:['點靈根',[1,1,1,5,1]],art:['練法寶',[1,1,1,1,5]]};
const base=[];for(let i=0;i<100;i++){const r=rng('vine-bot-'+i),ty=Math.floor(r()*TYPE.length),top=i%4===0;
  base.push({i,id:'bot'+i,name:NAMES[i],look:Math.floor(r()*4),ty,top,
    lv:top?208+r()*24:140+r()*62,join:Math.pow(r(),1.7)*60*H,tau:(top?2.9:3.5)+r()*1.8,on:r()*24,len:5+r()*9,sc:r(),seed:r(),arK:C.AK.filter(k=>k!=='tpag')[Math.floor(r()*4)]})}
// 真人的安排：同一位道友只聽最早找他的人
let ord={};
// 收道友為徒的人：最早收的算數；送的裝備比他自己的好就穿上
let pup={};function setPupils(list){const o={};list.forEach(p=>{for(const k in p.bp||{}){const e=p.bp[k];if(!base[k]||!e)continue;if(!o[k]||e.t<o[k].t||(e.t===o[k].t&&p.id<o[k].id))o[k]={id:p.id,name:p.name,t:+e.t||0,g:e.g||{}}}});const s=JSON.stringify(o);if(s!==setPupils.s){setPupils.s=s;pup=o;cache={};stamp++}}
function setOrders(list){const o={};list.forEach(p=>{for(const k in p.bo||{}){const b=p.bo[k];if(!base[k])continue;if(!o[k]||b.t<o[k].t||(b.t===o[k].t&&p.id<o[k].by))o[k]={...b,by:p.id,byName:p.name,g:b.g&&p.g&&p.g[0]!=='main'?p.g:null}}});const s=JSON.stringify(o);if(s!==setOrders.s){setOrders.s=s;ord=o;cache={};stamp++}}
// 自己找宗門：只挑真人掌門的宗門，每宗最多 10 位；被逐出或掌門關閉就不進去
let gls=[];
function setGuilds(list){const o={};list.forEach(p=>{if(!p.g||p.g[0]==='main')return;const q=o[p.g[0]]||(o[p.g[0]]={id:p.g[0],hu:0,gv:0,t:9e15,L:null});q.hu++;q.gv+=p.give||0;if(p.g[3]>0)q.t=Math.min(q.t,p.g[3]);if(p.gl&&p.gl.id===p.g[0]&&(!q.L||p.gl.t>q.L.t))q.L=p.gl});
  // 副掌門逐出的也算
  const vk={};list.forEach(p=>{const q=p.g&&o[p.g[0]],v=p.gv;if(q&&q.L&&v&&v.id===q.id&&q.L.r&&q.L.r[p.id]===2)for(const u in v.k||{})if(!q.L.r[u])(vk[q.id]=vk[q.id]||{})[u]=1});const a=Object.values(o).filter(q=>q.L&&!q.L.nb).map(q=>({id:q.id,c:C.gCap(q.gv),hu:q.hu,t:Math.min(q.t,q.L.t||9e15),n:q.L.n,e:q.L.e,k:Object.keys({...(q.L.k||{}),...(vk[q.id]||{})}).filter(x=>/^bot/.test(x)).sort()})).sort((x,y)=>x.id<y.id?-1:1),s=JSON.stringify(a);if(s!==setGuilds.s){setGuilds.s=s;gls=a;cache={};stamp++}}
// 後台安排的去處 {編號:[宗門 id, 加入時間]}：真人沒邀他才算，被逐出、掌門關閉或滿人就不去
let GO={};
let agm={};function autoG(t){const key=t+'|'+stamp;if(agm[key])return agm[key];if(Object.keys(agm).length>300)agm={};const out={},by={};for(const b of base){if(b.i>=N||!joined(b,t)||(ord[b.i]&&ord[b.i].g))continue;const go=GO[b.i],gq=go&&t>=go[1]&&gls.find(q=>q.id===go[0]&&!q.k.includes(b.id));if(gq){(by[gq.id]=by[gq.id]||[]).push({b,at:go[1],q:gq,go:1});continue}if(rng('gw'+b.i)()>(b.ty===1?.45:.78))continue;let best=null,bs=-1;for(const q of gls){if(q.k.includes(b.id))continue;const r=rng(b.id+q.id),sc=r();if(sc>bs){bs=sc;best={q,at:Math.max(q.t,J(b))+(.1+r()*4)*H}}}if(best&&best.at<=t)(by[best.q.id]=by[best.q.id]||[]).push({b,at:best.at,q:best.q})}
  for(const id in by){const q=by[id][0].q,inv=Object.values(ord).filter(o=>o.g&&o.g[0]===id).length,rm=Math.max(0,q.c-2-q.hu-inv),l=by[id].sort((x,y)=>x.at-y.at),u=l.filter(x=>!x.go).slice(0,Math.min(10,rm));u.concat(l.filter(x=>x.go).slice(0,rm-u.length)).forEach(x=>out[x.b.i]=[id,q.n,q.e,x.at])}return agm[key]=out}
const joined=(b,t)=>t>=J(b);
// 某個時間點的養成進度：前面快、後面慢，之後仍會穩定小幅成長
function grow(b,t){const q=TYPE[b.ty],o=ord[b.i],d=Math.max(0,W(t)-T0-b.join)/DAY*RATE*(.8+q[1]*.3);let dd=d,fed=0;if(o)dd+=Math.max(0,t-o.t)/DAY*.2*RATE;fed=Math.min(14,Math.sqrt(fedAt(b,o,t)/3000));dd+=fed*.35;
  const p=.05*(1-Math.exp(-dd*16))+.95*(1-Math.exp(-dd/b.tau))+dd*.004,w=q[3],s=w.reduce((a,x)=>a+x,0),dir=o&&DIR[o.d]&&DIR[o.d][1],mix=dir?Math.min(.75,Math.max(0,t-o.t)/DAY*.25+.12)*(1-.85*upZ(b,t)):0,ws=dir?dir.reduce((a,x)=>a+x,0):1;
  const v=w.map((x,i)=>.55+.45*((x/s)*5*(1-mix)+(dir?dir[i]/ws*5*mix:0)));return upG(b,t,{p,v,lv:Math.min(332,Math.max(1,Math.round(1+(aim(b,t)-1)*Math.min(1.25,p)*(.9+.1*v[0]))))})}
// 閉關突破：名單上的道友在 a 到 e 之間慢慢變強，之後保持；l 是 {編號:[目標等級,養成倍數]}
let UA=9e15,UE=9e15,UL={};const upZ=(b,t)=>{const u=UL[b.i];if(!u||t<=UA)return 0;const x=Math.min(1,(t-UA)/(UE-UA));return x*x*(3-2*x)};
function upG(b,t,g){const z=upZ(b,t);if(!z)return g;const u=UL[b.i];return{p:g.p,v:g.v.map(x=>x*(1+u[1]*z)),lv:Math.max(g.lv,Math.round(g.lv+(u[0]-g.lv)*z))}}
// 加速期間把目標等級慢慢往上拉；最高不超過 332 級，留給真人去飛升
function aim(b,t){if(!BU||t<=BA)return b.lv;const z=Math.min(1,(t-BA)/(BE-BA));return b.lv+(Math.min(300,b.lv*(1+BU))-b.lv)*z}
let cache={},stamp=0;
// ---- 收到的東西與身上的資源 ----
// 各種資源換算成「養成值」；寄給全部人或指定給他的都算，他上線後才會領
const VAL={dew:1,pearl:8,coin:.02,grape:4,oil:12,invite:40,cz:5,xt:20,ess:3};let gifts=[];
function setGifts(all){const a=[];for(const id in all||{}){const m=all[id];if(!m||!(m.at>0))continue;const it=m.bt?m.bit:m.it;if(!it||!Object.keys(it).length)continue;a.push({id,at:+m.at,to:Array.isArray(m.bt)?m.bt:null,nw:m.nw?1:0,exp:+m.exp||9e15,it})}a.sort((x,y)=>x.at-y.at);const s=JSON.stringify(a);if(s!==setGifts.s){setGifts.s=s;gifts=a;cache={};stamp++}}
// 打過的仙王：誰參加、打多少、第幾名都由場次算出；獎品照名次發
let evL=[],fm={};function setEvents(l){const a=(l||[]).filter(e=>e&&e.at>=T0&&e.id).map(e=>({id:e.id,at:+e.at,len:+e.len||300})).sort((x,y)=>x.at-y.at),s=JSON.stringify(a);if(s!==setEvents.s){setEvents.s=s;evL=a;cache={};stamp++}}
function fight(ev){const k=ev.id+'|'+stamp;if(fm[k])return fm[k];if(Object.keys(fm).length>60)fm={};const l=base.filter(b=>b.i<N&&joined(b,ev.at)).map(b=>past(b,ev.at)).filter(p=>p.lv>=8&&p.on&&rng(ev.id+p.id)()<.6).slice(0,24).map(p=>{const r=rng('d'+ev.id+p.id);return{p,k:2.2+r()*4.2,w:r()*6,b:C.raidB(p.pow)}});l.sort((x,y)=>hurt(y,ev.len)-hurt(x,ev.len));return fm[k]=l}
const hurt=(x,sec)=>Math.round(x.b*x.k*Math.max(0,sec-x.w)*(1+.05*Math.sin(sec/7+x.k)));
// 這位道友領到的東西：什麼時候領、還剩多少沒花（領了之後會在一兩天內花完）
function got(b,t){const J0=J(b),o=[];for(const g of gifts){if(g.to?!g.to.includes('bot'+b.i):(J0>g.at&&!g.nw))continue;const at=Math.max(J0,g.at)+rng(g.id+b.i)()*(b.i%3?2:5)*H;if(at>t||at>g.exp)continue;o.push({at,it:g.it,left:Math.exp(-(t-at)/H/(8+b.seed*20))})}for(const e of evL){const at=e.at+e.len*1e3+6e4;if(at>t)break;const i=fight(e).findIndex(x=>x.p.i===b.i);if(i<0)continue;const z=C.raidPrize(i+1,1);o.push({at,it:z.it,ev:e.id,rank:i+1,left:Math.exp(-(t-at)/H/(8+b.seed*20))})}return o}
const fedAt=(b,o,t)=>{let f=0;if(o){if(o.h&&o.h.length){for(const x of o.h)if(x[0]<=t)f=x[1]}else f=o.f||0}for(const g of got(b,t)){let v=0;for(const k in g.it)v+=(VAL[k]||0)*Math.max(0,+g.it[k]||0);f+=v*(1-g.left)}return f};
// 身上的資源：自己賺的存一陣子就花掉，加上收到還沒花的
function wallet(b,t){const q=TYPE[b.ty],lv=grow(b,t).lv,h=Math.max(0,t-J(b))/H,save=b.ty===3?2.2:1,o={},R={dew:[150*q[1]+lv,5],pearl:[6+lv*.25,20],coin:[200+lv*95,7],grape:[5+lv*.22,11],oil:[1+lv*.06,13],invite:[.12+lv*.003,30],cz:[8.3,40],xt:[lv>8?.5:0,60],ess:[lv>24?9+lv*.12:0,9]};
  let n=0;for(const k in R){const r=rng(k+b.i),per=R[k][1]*save*(.7+r()*.6),ph=r()*per,x=(h+ph)%per,last=Math.min(h,x);o[k]=Math.floor(R[k][0]*last*(.85+.3*r()));n++}for(const g of got(b,t))for(const k in g.it)if(k in o)o[k]+=Math.floor((+g.it[k]||0)*g.left);return o}
const chops=(b,t)=>{const lv=grow(b,t).lv;let x=0;for(let i=1;i<lv;i++)x+=C.need(i);return Math.round(x/10)};
// 捐大殿：加入真人宗門後，每 3～6 小時捐一次靈石，等級越高捐越多；散修（葡萄仙宗）不捐。從 2027-01-02 01:00 開始算
const GV0=1798822800000;function giveOf(b,lv,gd,o,t){if(gd[0]==='main')return 0;const r=rng('give'+b.i),per=(3+r()*3)*H,at=Math.max(GV0,gd[3]||0,J(b),o&&o.g?o.t||0:0),n=Math.floor(Math.max(0,t-at)/per);return Math.min(n,400)*Math.max(50,Math.round(lv*(.9+r()*.9)*TYPE[b.ty][1]/50)*50)}
function one(b,t){const slot=Math.floor((t+b.seed*6e5)/6e5),c=cache[b.i];if(c&&c.slot===slot)return c.v;const tt=slot*6e5-b.seed*6e5,{p,v,lv}=grow(b,tt),S=C.fresh(b.name,b.look),r0=rng('g'+b.i);
  S.lv=lv;S.trial=Math.floor((lv-1)/10);S.vine=Math.max(1,Math.min(40,Math.round(1+lv*.16*v[1])));
  // 裝備一件一件換，不會同時全部變強
  const gear={},wt=W(tt);for(let i=0;i<12;i++){const per=(2+r0()*5)*H,ph=r0()*per,e=Math.floor((wt+ph)/per),at=Math.max(T0+b.join,e*per-ph),L=grow(b,WI(at)),r=rng('i'+b.i+'_'+i+'_'+e),qm=L.lv*.058*(.75+.25*L.v[1]),q=Math.max(0,Math.min(C.QM-2,Math.floor(qm+r()*1.3-.5)));if(L.lv<2+i*.5&&e*per-ph<T0+b.join)continue;const it=C.gearOf(Math.max(1,L.lv-Math.floor(r()*4)),q,r);it.s=i;S.gear[i]=it;gear[i]=[q,it.l]}
  const ms=pup[b.i];let gn=0;if(ms&&ms.t<=tt+6e5)for(const i in ms.g){const a=ms.g[i];if(!Array.isArray(a)||!(a[6]<=tt+6e5)||!C.Q[a[0]])continue;const it=C.gmax({s:+i,q:a[0]|0,l:Math.min(430,a[1]|0),hp:+a[2]||0,atk:+a[3]||0,def:+a[4]||0,spd:+a[5]||0,x:{...(a[7]||{})}});if(!S.gear[i]||C.gv(it)>C.gv(S.gear[i])){S.gear[i]=it;gear[i]=[it.q,it.l];gn++}}
  S.pets={lamb:Math.max(1,Math.round(lv*.45*v[2]))};const pk=Object.keys(C.PETS).filter(k=>C.PETS[k][1]<lv*.5);S.pet=pk.length?pk[Math.floor(b.seed*pk.length)]:'lamb';S.pets[S.pet]=Math.max(1,Math.round(lv*.45*v[2]));S.ride=Math.round(lv*.5*v[2]);S.rg=[0,0,0,0].map(()=>Math.round(S.ride*.6));S.fruits=S.fruits.map(()=>Math.min(10,Math.floor(lv/16*v[3])));
  const hs=Object.keys(C.HEROES),hn=Math.min(hs.length,Math.floor(lv/14));S.heroes={};for(let k=0;k<hn;k++)S.heroes[hs[(k*3+b.i)%hs.length]]=1+Math.floor(lv/45);S.team=Object.keys(S.heroes).slice(0,3);
  let at=null;if(lv>24){const s=Math.min(5,Math.floor(lv/38*v[4]*.7)),l=Math.max(1,Math.min(20+s*16,Math.round(lv*.35*v[4])));S.ar={[b.arK]:{l,s}};S.am=b.arK;at=[b.arK,l,s]}
  const st=C.total(S),o=ord[b.i],off=new Date(tt+288e5),h=off.getUTCHours()+off.getUTCMinutes()/60;
  let gpm=null;const gp=()=>{if(gpm)return gpm;gpm={};for(const i in S.gear){const gg={...S.gear};delete gg[i];gpm[i]=Math.max(0,C.power(st)-C.power(C.total({...S,gear:gg})))}return gpm};const gd=o&&o.g?o.g:autoG(tt)[b.i]||['main','葡萄仙宗',0,0];const z={bot:1,gp,gn,items:S.gear,mst:ms?{id:ms.id,name:ms.name}:null,i:b.i,id:b.id,name:b.name,look:b.look,lv,pet:S.pet,pow:C.power(st),st,sk:C.skills(S),gear,at,stage:Math.max(1,Math.round(lv*.9)),tower:Math.max(1,Math.round(lv*.7)),rb:lv>30?Math.round(3+b.sc*9+lv*.03):0,score:Math.round(1000+(b.sc-.42)*lv*3.2),on:(h-b.on+24)%24<b.len,
    rid:'',tl:'',t:Math.min(t,tt),day:'',dmg:0,pray:0,give:giveOf(b,lv,gd,o,tt),vt:0,vk:0,gifts:{},help:{},msgs:[],mt:null,ds:{},dn:{},mo:{},mp:{},bo:{},g:gd,auto:!(o&&o.g),gl:null,ord:o||null,ty:TYPE[b.ty][0],join:J(b)};
  cache[b.i]={slot,v:z};return z}
// 近況：和 6 小時前相比做了什麼
function news(b,t){const back=Math.max(J(b)+1,t-6*H),sv=cache[b.i];delete cache[b.i];const a=one(b,back);delete cache[b.i];const z=one(b,t);if(sv)cache[b.i]=sv;const o=[];if(z.lv>a.lv)o.push(`從 ${a.lv} 級練到 ${z.lv} 級`);const gs=Object.keys(z.gear).filter(k=>!a.gear[k]||z.gear[k][0]>a.gear[k][0]).sort((x,y)=>z.gear[y][0]-z.gear[x][0]);gs.slice(0,2).forEach(k=>o.push(`換上【${C.Q[z.gear[k][0]][0]}】${C.SLOTS[k][1]}`));if(z.at&&(!a.at||z.at[1]>a.at[1]))o.push(`${C.ARTS[z.at[0]][0]}升到 ${z.at[1]} 級`);if(z.rb>a.rb)o.push(`秘境闖到第 ${z.rb} 層`);if(!o.length)o.push(z.on?'正在打坐修練':'去休息了');return o.slice(0,4)}
const past=(b,t)=>{const s=cache[b.i];delete cache[b.i];const v=one(b,t);if(s)cache[b.i]=s;else delete cache[b.i];return v};
// 比武大會用：不看資助、安排和獎品，只由編號和時間決定，晚看的人算出來也一樣
const pure=t=>{const s=[ord,gifts,evL,cache,pup];pup={};ord={};gifts=[];evL=[];cache={};try{return base.slice(0,N).filter(b=>joined(b,t)).map(b=>one(b,t))}finally{[ord,gifts,evL,cache,pup]=s}};
const list=t=>N?base.slice(0,N).filter(b=>joined(b,t)).map(b=>one(b,t)):[];
const get=(id,t)=>{const m=/^bot(\d+)$/.exec(id||''),b=m&&base[+m[1]];return b&&b.i<N&&joined(b,t)?one(b,t):undefined};
// 交情：資助越多越熟；0～5 顆心
const heart=b=>{const o=ord[b.i];return o?Math.min(5,1+Math.floor(Math.sqrt((o.f||0)/400))):0};
g.BOTS={setPupils,pure,setGuilds,setEvents,fight,hurt,past,wallet,chops,setGifts,got,news,rng,base,TYPE,DIR,grow,one,list,get,heart,setOrders,joined,get stamp(){return stamp},get n(){return N},get t0(){return T0},conf(c){if(!c)return;N=Math.max(0,Math.min(100,c.n|0));if(c.t0)T0=+c.t0;if(c.rate>0)RATE=Math.min(5,+c.rate);const z=c.boost;if(z&&z.e>z.a&&z.k>=1){BA=+z.a;BE=+z.e;BK=Math.min(200,+z.k);BU=Math.max(0,Math.min(2,+z.u||0))}else{BA=BE=9e15;BK=1;BU=0}const y=c.up;UL={};if(y&&y.e>y.a&&y.l){UA=+y.a;UE=+y.e;for(const i in y.l){const q=y.l[i];if(base[i]&&Array.isArray(q))UL[i]=[Math.max(1,Math.min(332,q[0]|0)),Math.max(0,Math.min(5,+q[1]||0))]}}else UA=UE=9e15;GO={};for(const i in c.go||{}){const q=c.go[i];if(base[i]&&Array.isArray(q)&&q[1]>0)GO[i]=[String(q[0]),+q[1]]}agm={};fm={};cache={};stamp++}};
if(typeof module!=='undefined')module.exports=g.BOTS;
})(typeof window!=='undefined'?window:globalThis);
