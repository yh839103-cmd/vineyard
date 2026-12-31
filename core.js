// 純規則與數值（不碰畫面），node 也能載入測試
(function(g){
const SLOTS=[['helmet','救恩頭盔'],['breast','公義護心鏡'],['belt','真理腰帶'],['shoes','平安福音鞋'],['shield','信德盾牌'],['sword','聖靈寶劍'],['staff','牧人杖'],['cloak','彩衣披風'],['lamp','橄欖油燈'],['harp','十弦琴'],['cross','十架項鍊'],['scroll','羊皮經卷']];
// 品質：名稱、顏色、數值倍率
const Q=[['樸素','#8b8379',1],['精良','#4c9a58',1.22],['喜樂','#3a82c6',1.5],['恩典','#8c58cc',1.85],['榮光','#dd8527',2.3],['聖潔','#cc3b4d',2.9],['天國','#d9b52e',3.7],['永恆','#35b7b4',4.8]];
const SEC=[['crit','暴擊','攻擊有機率造成高額傷害'],['combo','連擊','攻擊後有機率再攻擊一次'],['dodge','閃避','有機率完全避開攻擊'],['counter','反擊','被攻擊時有機率還手'],['heal','恢復','把造成的傷害一部分轉為血量'],['stun','震懾','攻擊有機率讓對方停一回合']];
const SK=SEC.map(s=>s[0]),KEYS=['hp','atk','def','spd'],KN={hp:'血量',atk:'攻擊',def:'防禦',spd:'敏捷'};
SEC.forEach(s=>{KN[s[0]]=s[1];KN['r_'+s[0]]='抗'+s[1]});
const FRUIT=[['仁愛','hp',2],['喜樂','crit',1],['和平','def',2],['忍耐','counter',1],['恩慈','heal',.6],['良善','atk',2],['信實','combo',1],['溫柔','dodge',.8],['節制','spd',2]];
// 動物同伴：名稱、解鎖關卡、主加成、副屬性、技能名
const PETS={lamb:['小羊','1','hp','heal','羊毛護身'],dove:['鴿子',10,'spd','dodge','橄欖枝'],donkey:['驢駒',20,'def','counter','後腿一踢'],fish:['大魚',35,'hp','stun','吞浪'],camel:['駱駝',50,'def','combo','沙塵衝撞'],lion:['獅子',80,'atk','crit','猶大怒吼']};
// 信心偉人：名稱、稀有度、技能、每幾回合、種類、數值、收藏加成
const HEROES={david:['大衛',2,'甩石機弦',4,'dmg',1.6,'atk'],esther:['以斯帖',2,'挺身而出',5,'shield',.14,'def'],moses:['摩西',3,'分開紅海',6,'dmg',2.6,'atk'],daniel:['但以理',1,'封住獅口',6,'stun',1,'spd'],deborah:['底波拉',1,'棕樹下號召',4,'dmg',1.3,'atk'],joseph:['約瑟',2,'七年儲糧',5,'heal',.12,'hp'],ruth:['路得',0,'拾穗',5,'heal',.08,'hp'],samson:['參孫',3,'推倒柱子',7,'dmg',3.2,'atk'],peter:['彼得',0,'撒網',5,'dmg',1.4,'hp'],mary:['馬利亞',1,'尊主為大',6,'heal',.13,'def'],noah:['挪亞',1,'方舟庇護',6,'shield',.16,'hp'],paul:['保羅',0,'書信勸勉',6,'stun',1,'spd']};
const RIDES=['小木車','驢車','漁船','戰車','方舟','火焰車'];
const TIERS=['種子','發芽','幼苗','抽枝','長葉','開花','結果','豐收','滿園'],NUM='一二三四五六七八九十';
const FOES=[['fox','偷葡萄的狐狸'],['crow','啄果烏鴉'],['worm','蛀藤蟲'],['locust','蝗蟲兵'],['thorn','荊棘怪']];
const LANDS=['葡萄園外圍','橄欖山坡','約旦河畔','曠野邊緣','鹽海荒灘','香柏樹林','黑門雪嶺','古城牆下'];
const TRIALS=['疑慮石像','懶惰石像','貪心石像','嫉妒石像','憤怒石像','驕傲巨人','恐懼巨人','絕望巨人'];
const RES={dew:'露水',coin:'銀幣',pearl:'珍珠',grape:'葡萄',oil:'橄欖油',invite:'邀請函'};
// 葡萄樹升級後，砍樹會額外掉的道具：等級、道具、機率、數量
const DROPS=[[2,'grape',.22,3],[3,'oil',.12,1],[5,'pearl',.06,2],[7,'invite',.03,1]];
const rnd=(a,b,r=Math.random)=>a+(b-a)*r();
const base=L=>({hp:200+L*45,atk:30+L*6,def:5+L*1.6,spd:6+L});
const itemP=(L,m)=>(8+L*2.2)*(1+L*.015)*m;
const fromP=p=>({hp:p*4,atk:p*.6,def:p*.18,spd:p*.12});
function odds(v){const c=(v-1)*.3,w=Q.map((_,q)=>q>1+v*.45?0:Math.exp(-((q-c)**2)/1.25)),s=w.reduce((a,b)=>a+b);return w.map(x=>x/s)}
function roll(L,v,r=Math.random){
  let x=r(),q=0;const o=odds(v);while(q<7&&(x-=o[q])>0)q++;while(q>0&&!o[q])q--;
  const s=Math.floor(r()*12),l=Math.max(1,L+Math.floor(rnd(-2,3,r))),p=itemP(l,Q[q][2])*rnd(.86,1.14,r),st=fromP(p),it={s,q,l,x:{}};
  KEYS.forEach(k=>it[k]=Math.max(1,Math.round(st[k]*rnd(.85,1.15,r))));
  if(q>=2)it.x[SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.55).toFixed(1);
  if(q>=4)it.x['r_'+SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.5).toFixed(1);
  return it}
function drops(v,r=Math.random){const o={};DROPS.forEach(d=>{if(v>=d[0]&&r()<d[2])o[d[1]]=d[3]});return o}
const rideTier=n=>Math.min(RIDES.length-1,Math.floor(n/20));
function total(S,swap,church=0){
  const t=base(S.lv),x={crit:5,combo:3,dodge:3,counter:3,heal:0,stun:0},pc={hp:0,atk:0,def:0,spd:0};SK.forEach(k=>x['r_'+k]=0);
  const add=(k,v)=>{k in pc?pc[k]+=v:x[k]+=v};
  for(let i=0;i<12;i++){const it=swap&&swap.s===i?swap:S.gear[i];if(!it)continue;KEYS.forEach(k=>t[k]+=it[k]);for(const k in it.x)if(k in x)x[k]+=it.x[k]}
  const rd=fromP(itemP(1+S.ride*.8,1.2));KEYS.forEach(k=>t[k]+=S.ride?rd[k]:0);SK.forEach(k=>x['r_'+k]+=S.ride*.25);
  FRUIT.forEach((f,i)=>add(f[1],f[2]*S.fruits[i]));
  const pl=S.pets[S.pet]||0;if(pl){add(PETS[S.pet][2],3+pl*.9);add('atk',2+pl*.5);add(PETS[S.pet][3],1+pl*.3)}
  let sum=0;for(const k in S.pets)sum+=S.pets[k];KEYS.forEach(k=>pc[k]+=sum*.1);
  for(const k in S.heroes)add(HEROES[k][6],S.heroes[k]*(.6+HEROES[k][1]*.3));
  KEYS.forEach(k=>pc[k]+=church);
  const v=S.day&&S.day.verse;if(v!=null&&v>=0)pc[KEYS[v%4]]+=6;
  KEYS.forEach(k=>t[k]=Math.round(t[k]*(1+pc[k]/100)));
  for(const k in x)t[k]=+Math.min(70,x[k]).toFixed(1);
  return t}
function skills(S){const o=[],pl=S.pets[S.pet];if(pl)o.push({n:PETS[S.pet][4],e:5,t:'dmg',v:+(1.4+pl*.06).toFixed(2)});
  S.team.forEach(id=>{const h=HEROES[id],l=S.heroes[id];if(h&&l)o.push({n:h[0]+'・'+h[2],e:h[3],t:h[4],v:+(h[5]*(1+(l-1)*.12)).toFixed(3)})});return o}
const power=t=>{let m=0;SK.forEach(k=>m+=(t[k]||0)*(k==='heal'?2:1)+(t['r_'+k]||0)*.6);return Math.round((t.hp*.25+t.atk*2+t.def*4+t.spd*3)*(1+m*.005))};
function mk(L,m,k,x){const b=base(L),f=fromP(itemP(L,m)*12),t={};KEYS.forEach(q=>t[q]=Math.round((b[q]+f[q])*k));SK.forEach(q=>{t[q]=q==='heal'?0:Math.min(35,3+x*(q==='stun'||q==='dodge'?.5:1));t['r_'+q]=Math.min(30,x*.7)});return t}
function stage(n){const boss=n%10===0,L=1+n*.8,m=1+n*.026,f=FOES[Math.floor((n-1)/2)%5];
  return{n,ch:Math.ceil(n/10),no:(n-1)%10+1,boss,land:LANDS[Math.floor((n-1)/10)%8],art:f[0],name:boss?'頭目・巨大'+f[1].replace('偷葡萄的',''):f[1],st:mk(L,m,(n<6?.5+n*.06:.92)*(boss?1.14:1),Math.min(24,n*.2)+(boss?3:0)),sk:boss?[{n:'猛撲',e:4,t:'dmg',v:1.5}]:[]}}
function trial(i){return{name:TRIALS[i%8],art:'giant',st:mk(10*(i+1),1.16+i*.33,1.26,4+i*2.4),sk:[{n:'重擊',e:4,t:'dmg',v:1.6}]}}
function tower(f){return{name:'鐘樓守衛・第'+f+'層',art:f%10===0?'giant':FOES[f%5][0],st:mk(3+f*1.1,1.05+f*.036,.95,Math.min(26,f*.3)),sk:[]}}
const need=L=>Math.round((5+L)*(5+L*1.1));
const xpOf=it=>5+it.l;
const coinOf=it=>Math.round((8+it.l*1.1)*(1+it.q*.3));
const vineCost=v=>Math.round(180*1.75**(v-1));
const vineMin=v=>[0,1,4,12,30,60,120,200,300,420,540][v]||Math.min(1440,540+(v-10)*120);
const petCost=l=>Math.round(8*1.12**l+l*3);
const rideCost=n=>1+Math.floor(n/8);
const churchLv=sum=>{let k=0,s=0;while(k<30&&s+2000*1.5**k<=sum)s+=2000*1.5**k++;return{k,cur:Math.round(sum-s),need:Math.round(2000*1.5**k)}};
const capped=S=>S.lv%10===0&&S.trial<S.lv/10;
function gain(S,xp){S.xp+=xp;let up=0;while(!capped(S)&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;S.pts++;up++}return up}
function tierName(lv){const i=Math.floor((lv-1)/10);return TIERS[Math.min(i,8)]+'期・'+NUM[(lv-1)%10]+'階'}
// 回合戰鬥，回傳每一步供畫面播放。A、B 可帶 sk 技能
function fight(A,B,o={}){
  const r=o.rng||Math.random,max=o.rounds||20,f=[A,B].map(a=>({...a,h:a.hp,sh:0,sk:a.sk||[]})),log=[];let dealt=0,done=0;const stun=[0,0];
  const net=(a,d,k)=>Math.max(0,a[k]-(d['r_'+k]||0));
  const hurt=(i,n)=>{const d=f[1-i];const ab=Math.min(d.sh,n);d.sh-=ab;d.h=Math.max(0,d.h-(n-ab));if(!i)dealt+=n;if(d.h<=0)done=1};
  const snap=()=>[f[0].h,f[1].h];
  const dmg=(a,d,m)=>Math.max(1,Math.round(a.atk*a.atk/(a.atk+d.def*2)*rnd(.9,1.1,r)*m));
  const hit=(i,kind)=>{const a=f[i],d=f[1-i];if(done)return;
    if(r()*100<net(d,a,'dodge'))log.push({i,k:'miss',h:snap()});
    else{const c=r()*100<net(a,d,'crit'),n=dmg(a,d,(c?1.6:1)*(kind?.7:1));hurt(i,n);
      const hl=net(a,d,'heal');if(hl)a.h=Math.min(a.hp,a.h+Math.round(n*hl/100));
      let s=0;if(!done&&!stun[1-i]&&r()*100<net(a,d,'stun')*.6)s=stun[1-i]=1;
      log.push({i,k:kind||'hit',c,n,s,h:snap()});if(done)return}
    if(!kind&&r()*100<net(d,a,'counter'))hit(1-i,'counter');
    if(!done&&(!kind||kind==='combo')&&r()*100<net(a,d,'combo')*(kind?.4:1))hit(i,'combo')};
  const cast=(i,s)=>{const a=f[i],d=f[1-i];let n=0;
    if(s.t==='dmg'){n=dmg(a,d,s.v);hurt(i,n)}else if(s.t==='heal'){n=Math.round(a.hp*s.v);a.h=Math.min(a.hp,a.h+n)}else if(s.t==='shield'){n=Math.round(a.hp*s.v);a.sh=n}else if(s.t==='stun')stun[1-i]=1;
    log.push({i,k:'skill',t:s.t,name:s.n,n,h:snap()})};
  const first=A.spd>=B.spd?0:1;let n=0;
  for(;n<max&&!done;n++)for(const i of[first,1-first]){if(done)break;
    for(const s of f[i].sk)if(!done&&(n+1)%s.e===0)cast(i,s);if(done)break;
    if(stun[i]){stun[i]=0;log.push({i,k:'stun',h:snap()});continue}hit(i)}
  return{win:f[1].h<=0,log,dealt,rounds:n}}
const bossNeed=k=>Math.round(5000*1.8**(k-1));
function bossTier(sum){let k=0,s=0;while(k<12&&s+bossNeed(k+1)<=sum)s+=bossNeed(++k);return{k,cur:Math.round(sum-s),need:bossNeed(k+1)}}
function plot(lv,r=Math.random){const t=['dew','coin','grape','oil','pearl','invite'],w=[30,26,22,12,8,2];let x=r()*100,i=0;while(i<5&&(x-=w[i])>0)i++;
  const l=1+Math.floor(r()*r()*4),a={dew:22,coin:60+lv*8,grape:14,oil:3,pearl:8,invite:1}[t[i]];return{r:t[i],l,n:Math.round(a*(t[i]==='invite'?1:l)),min:8*l+(t[i]==='invite'?40:0),end:0}}
function fresh(name,look){return{v:2,t:Date.now(),name,look,lv:1,xp:0,dew:200,dewT:Date.now(),coin:100,pearl:60,grape:20,oil:5,invite:1,vine:1,vineEnd:0,helped:[],ride:0,fruits:Array(9).fill(0),pts:0,trial:0,gear:{},pend:null,pets:{lamb:1},pet:'lamb',heroes:{},shard:{},team:[],stage:1,tower:1,score:1000,give:0,plots:[],day:{},sign:{n:0,last:''},quest:0,qbase:0,chops:0,auto:{q:3,up:true,attr:''},gifts:{},help:{},msgs:[]}}
const api={SLOTS,Q,SEC,SK,KN,FRUIT,PETS,HEROES,RIDES,RES,DROPS,TIERS,KEYS,odds,roll,drops,rideTier,total,skills,power,stage,trial,tower,need,xpOf,coinOf,vineCost,vineMin,petCost,rideCost,churchLv,capped,gain,tierName,fight,bossTier,plot,fresh,mk};
if(typeof module!=='undefined')module.exports=api;else g.C=api;
})(this);
