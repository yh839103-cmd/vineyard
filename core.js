// 純規則與數值（不碰畫面），node 也能載入測試
(function(g){
const SLOTS=[['helmet','束髮玉冠'],['breast','護心寶甲'],['belt','靈玉腰帶'],['shoes','踏雲靴'],['shield','玄龜盾'],['sword','青鋒飛劍'],['staff','銀絲拂塵'],['cloak','流雲道袍'],['lamp','琉璃魂燈'],['harp','七弦古琴'],['cross','雙魚玉佩'],['scroll','五行符籙']];
// 品質：名稱、顏色、數值倍率
const Q=[['凡器','#8b8f98',1],['良器','#4f9f63',1.22],['靈器','#3a86d0',1.5],['寶器','#9159d6',1.85],['玄器','#e08a2a',2.3],['地器','#d23f4c',2.9],['天器','#dcb52a',3.7],['神器','#25bdb6',4.8],
  ['仙器','#5f6df0',6.2],['聖器','#e0559b',8],['帝器','#6fae1a',10.4],['道器','#7f93b8',13.5],['鴻蒙器','#ff5fd0',17.5],['混元器','#f5f0ff',22.5],
  ['太初器','#e8590c',29],['無極器','#0891d1',38],['造化器','#a31fe0',50],['永恆器','#d6004f',66],['歸一器','#a87800',87]];
// 鴻蒙器以上只有飛升的人砍得到；QM 是凡間品質數，asc 是目前玩家的重天（0 為未飛升）。
// NQ：太初器以上的基本機率與需要的重天，仙藤 20 級後每級再多 6%（鴻蒙器、混元器也一樣）、每多一重天多 15%；setNew 是開放開關
const QM=12;let ascN=0;const setAsc=h=>{ascN=Math.max(0,Math.min(9,h|0))},NQ=[[.001,1],[.00022,1],[.00004,1],[.000012,2],[.000004,3]];let newQ=false;const setNew=v=>{newQ=!!v},qTop=()=>ascN?QM+2+(newQ?NQ.filter(x=>ascN>=x[1]).length:0):QM;
const SEC=[['crit','暴擊','攻擊有機率造成高額傷害'],['combo','連擊','攻擊後有機率再攻擊一次'],['dodge','閃避','有機率完全避開攻擊'],['counter','反擊','被攻擊時有機率還手'],['heal','吸血','把造成的傷害一部分轉為血量'],['stun','擊暈','攻擊有機率讓對方停一回合']];
const SK=SEC.map(s=>s[0]),KEYS=['hp','atk','def','spd'],KN={hp:'血量',atk:'攻擊',def:'防禦',spd:'敏捷'};
SEC.forEach(s=>{KN[s[0]]=s[1];KN['r_'+s[0]]='抗'+s[1]});
// 最終增傷、最終減傷：所有傷害算完之後才乘上去
const FIN=['fd','fr'],FCAP={fd:1e4,fr:1e4},ncap={dodge:80,stun:95,crit:100,combo:100,counter:100},
// 減傷沒有上限：60% 以內照算，超過後越高越硬，但不會變成零傷害
taken=fr=>{fr=Math.max(0,fr||0);return fr<=60?1-fr/100:.4*60/fr};KN.fd='最終增傷';KN.fr='最終減傷';
const finX=(it,r)=>{if(it.q>=5)it.x[FIN[Math.floor(r()*2)]]=+(rnd(.8,1.6,r)*(it.q-4)*.5).toFixed(1);return it};
const FRUIT=[['木','hp',2],['火','crit',1],['土','def',2],['雷','counter',1],['水','heal',.6],['金','atk',2],['光','combo',1],['冰','dodge',.8],['風','spd',2]];
// 動物同伴：名稱、解鎖關卡、主加成、副屬性、技能名
const PETS={lamb:['月兔','1','hp','heal','月華一躍'],dove:['仙鶴',10,'spd','dodge','鶴羽紛飛'],donkey:['靈鹿',20,'def','counter','靈角衝撞'],fish:['錦鯉',35,'hp','stun','躍浪'],camel:['玄龜',50,'def','combo','山岳壓頂'],lion:['麒麟',80,'atk','crit','麒麟真火'],drake:['雲霄龍寶',Infinity,'atk','combo','龍吟九霄']};
// 多倍砍樹：倍數、需要的仙藤等級
const MULT=[[1,1],[2,4],[3,7],[5,10],[10,15]];
// 仙友：名稱、稀有度、技能、每幾回合、種類、數值、收藏加成（代碼沿用舊版，存檔才接得上）
const HEROES={david:['陸青鋒',2,'御劍訣',4,'dmg',1.6,'atk'],esther:['蘇晚棠',2,'玉屏護體',5,'shield',.14,'def'],moses:['玄滄真人',3,'斷海訣',6,'dmg',2.6,'atk'],daniel:['聞人靜',1,'鎮魂鈴',6,'stun',1,'spd'],deborah:['葉紅綃',1,'飛花令',4,'dmg',1.3,'atk'],joseph:['藥無塵',2,'回春丹',5,'heal',.12,'hp'],ruth:['阿禾',0,'甘霖術',5,'heal',.08,'hp'],samson:['岳撼山',3,'崩山拳',7,'dmg',3.2,'atk'],peter:['漁九',0,'天羅網',5,'dmg',1.4,'hp'],mary:['白芷',1,'素心咒',6,'heal',.13,'def'],noah:['龜蒙老人',1,'玄甲陣',6,'shield',.16,'hp'],paul:['墨書生',0,'定身符',6,'stun',1,'spd']};
const RIDES=['紙鶴','酒葫蘆','飛劍','玉如意','仙舟','赤焰輪'];
const NUM='一二三四五六七八九十';
const TIERS=['練氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫',
  '聖人','聖王','大聖','準帝','大帝',
  '人仙','地仙','天仙','真仙','金仙','太乙金仙','大羅金仙','仙王','仙尊','仙帝','天帝',
  '道祖','至尊','主宰','本源','混沌','創世','永恆','超脫','無上'];
// 前九個叫「期」，之後叫「境」
const realm=i=>{i=Math.max(0,Math.min(i,TIERS.length-1));return TIERS[i]+(i<9?'期':'境')};
const FOES=[['fox','偷果妖狐'],['crow','赤目烏鴉'],['worm','蛀藤妖蟲'],['locust','蝗蟲妖兵'],['thorn','荊棘精']];
const LANDS=['山門外圍','青竹坡','落星河畔','赤沙荒原','鏡海灘','古木林','寒霜嶺','隕仙古城'];
const TRIALS=['鎮山石靈','寒潭石靈','赤炎石靈','天雷石靈','心魔石靈','虛空石靈','萬劫石靈','天道石靈'];
const RES={dew:'靈露',coin:'靈石',pearl:'仙玉',grape:'仙果',oil:'玄鐵',invite:'招賢令',ess:'法寶精華'};
// 葡萄樹升級後，砍樹會額外掉的道具：等級、道具、機率、數量
const DROPS=[[2,'grape',.22,3],[3,'oil',.12,1],[5,'pearl',.06,2],[7,'invite',.03,1]];
const rnd=(a,b,r=Math.random)=>a+(b-a)*r();
const base=L=>({hp:200+L*45,atk:30+L*6,def:5+L*1.6,spd:6+L});
const itemP=(L,m)=>(8+L*2.2)*(1+L*.015)*m;
const fromP=p=>({hp:p*4,atk:p*.6,def:p*.18,spd:p*.12});
// 師徒贈寶：裝備強度、依品質等級估計的強度、把等級降到徒弟用得上
const gv=it=>(it.hp/4+it.atk/.6+it.def/.18+it.spd/.12)/4,gq=(q,l)=>itemP(l,Q[q][2]),gmax=it=>{const m=fromP(itemP(it.l,Q[it.q][2])*1.4);KEYS.forEach(k=>it[k]=Math.min(it[k],Math.ceil(m[k])+1));return it},fitLv=(it,L)=>{const o={...it,x:{...it.x}};if(it.l>L){const f=itemP(L,1)/itemP(it.l,1);o.l=L;KEYS.forEach(k=>o[k]=Math.max(1,Math.round(it[k]*f)))}return o},MENTOR={fee:100,bot:3,botFee:3,max:3,out:3,up:3,days:3};
function odds(v){const vf=1+Math.max(0,Math.min(v,60)-20)*.06,c=(v-1)*.3,w=Q.map((_,q)=>q>=QM||q>1+v*.45?0:Math.exp(-((q-c)**2)/1.25)),s=w.reduce((a,b)=>a+b)||1,hi=ascN&&v>=20?[(.03+ascN*.01)*vf,(.003+ascN*.0022)*vf,...NQ.map(n=>newQ&&ascN>=n[1]?n[0]*vf*(1+(ascN-1)*.15):0)]:[0,0],k=1-hi.reduce((a,b)=>a+b,0);return w.map((x,q)=>q>=QM?hi[q-QM]||0:x/s*k)}
function roll(L,v,r=Math.random){
  let x=r(),q=0;const o=odds(v);while(q<Q.length-1&&(x-=o[q])>0)q++;while(q>0&&!o[q])q--;
  const s=Math.floor(r()*12),l=Math.max(1,L+Math.floor(rnd(-2,3,r))),p=itemP(l,Q[q][2])*rnd(.86,1.14,r),st=fromP(p),it={s,q,l,x:{}};
  KEYS.forEach(k=>it[k]=Math.max(1,Math.round(st[k]*rnd(.85,1.15,r))));
  if(q>=2)it.x[SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.55).toFixed(1);
  if(q>=4)it.x['r_'+SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.5).toFixed(1);
  return finX(it,r)}
function drops(v,r=Math.random){const o={};DROPS.forEach(d=>{if(v>=d[0]&&r()<d[2])o[d[1]]=d[3]});return o}
// ---- 右邊五格的進階養成 ----
// 靈紋：出戰靈寵的三個隨機加成；[屬性, 基本值, 每品質]
const RUNE=[['hp',2,1.6],['atk',2,1.6],['def',2,1.6],['spd',2,1.6],['crit',.8,.75],['combo',.8,.75],['dodge',.6,.6],['counter',.8,.75],['heal',.6,.6],['stun',.5,.5],['fd',.5,.45],['fr',.4,.4]],RUNE_LV=[10,25,45];
function rune(r=Math.random){let z=r()*100,q=1;for(const w of[34,28,19,11,5,2.2,.8]){if((z-=w)<0)break;q++}q=Math.min(7,q);const a=RUNE[Math.floor(r()*RUNE.length)];return{k:a[0],q,v:+((a[1]+a[2]*q)*rnd(.85,1.15,r)).toFixed(1)}}
// 羈絆：收集到指定仙友就生效，成員等級越高加成越多
const BONDS=[['青鋒紅綃',['david','deborah'],{atk:6}],['藥廬師徒',['joseph','ruth','mary'],{hp:10}],['鎮山雙璧',['samson','noah'],{def:10}],['靜玉同心',['esther','daniel'],{spd:8}],['江湖散人',['peter','paul'],{crit:4}],['滄海問劍',['moses','david'],{fd:4}],['仙友齊聚',Object.keys(HEROES),{fd:5,fr:5}]];
const bondMul=(S,b)=>{const m=Math.min(...b[1].map(k=>S.heroes[k]||0));return m?1+(m-1)*.1:0};
// 靈根共鳴：總等級達標就生效
const FMARK=[[10,{fr:1}],[25,{fd:2}],[45,{fr:3}],[65,{fd:5}],[90,{fd:6,fr:4}]];
// 籤運：每支籤當天加成
const VQ=[10,8,6,7,6,8,7,6,10,6];
// 坐騎裝具
const TACK=[['鞍','hp'],['韁','atk'],['甲','def'],['蹬','spd']],tackCost=l=>({oil:1+Math.floor(l/8),coin:120+l*70}),tackSet=S=>Math.floor(Math.min(...(S.rg||[0,0,0,0]))/10);
// 限定稱號與外觀：名稱、顏色或種類、加成
const TITLES={t5:['天下第一','#d43a3a',{atk:10,hp:10,fd:5,fr:5}],t6:['絕世無雙','#8fa6c8',{atk:8,hp:8,fd:3,fr:3}],t7:['一代宗師','#c8742a',{atk:6,hp:6,fd:2,fr:2}],t8:['名震天下','#8a3fd0',{atk:5,hp:5,fd:1}],t9:['江湖豪俠','#2f6fd0',{atk:4,hp:4}],t10:['後起之秀','#1f8f78',{atk:3,hp:3}],t11:['初露鋒芒','#5a8a3a',{atk:2,hp:2}],t12:['敢戰之士','#6f7680',{hp:2}],t4:['人間至尊','#c99a1e',{atk:10,hp:10}],t1:['弒仙者','#ff6a3a',{atk:8,fd:5}],t2:['逆仙者','#b98aff',{hp:6,fd:3}],t3:['誅王先鋒','#3fc2ae',{def:5,fr:1}]};
const OUTFIT={w1:['弒仙神斧','w',0,'圍剿仙王第一名'],w2:['霜天戰斧','w',60],a1:['焚天光環','a',45],a2:['霜月光環','a',45],a3:['幻紫光環','a',45],m1:['九霄雲輦','m',90],a4:['萬劍朝宗','a',0,'比武大會冠軍'],a5:['霜刃凌空','a',0,'比武大會亞軍'],a6:['青鋒護體','a',0,'比武大會 4 強']};
// 抽獎外觀：名稱、類別（c 角色、w 武器、m 坐騎、f 聊天框）、等級（3 傳說、2 史詩、1 稀有）；擁有就加四項屬性
const SKIN={},SKL=[0,[.5,.6,.7,.8,1,1.1,1.25,1.45,1.7,2],[1,1.2,1.4,1.6,2,2.2,2.5,2.9,3.4,4],[3,3.5,4,4.5,5.5,6,6.5,7.5,8.5,10],[6,7,8,9,11,12,13.5,15.5,17.5,20]],SKM=10,skNeed=l=>l<5?2:3,skLv=(S,k)=>Math.max(0,Math.min(SKM,(S.sn&&S.sn[k])|0)),SKC=[0,60,240,1000,3000],SKD=[0,10,40,200,600];[['c','星河仙衣,焚天戰甲,玄冰凰羽,青木靈裳,紫電雷袍,流金錦袍,墨竹青衫,桃夭粉裳,霜月道袍'],['w','九霄雷殛斧,赤日焚天斧,玄冰裂魄斧,清輝月輪斧,滄浪翻潮斧,青竹斧,玄鐵重斧,桃花斧,琥珀斧'],['m','滄海蒼龍,涅槃火鳳,玄冰麒麟,碧羽青鸞,紫電雷獸,七寶蓮台,醉仙葫蘆,流星飛劍,雲錦飛毯'],['f','星河流轉,烈焰鎏金,玄冰凝晶,紫電游龍,青蓮出水,墨竹清風,桃花流水,祥雲瑞氣,古卷書香']].forEach(a=>a[1].split(',').forEach((n,i)=>SKIN['s'+a[0]+(i+1)]=[n,a[0],i<2?3:i<5?2:1,i+1]));
// 神話：10 號起，三套各有角色、武器、坐騎。1 滅世魔龍、2 九天雷帝、3 不滅鳳凰
const MYS=['','滅世魔龍','九天雷帝','不滅鳳凰'],MYN=['','龍滅','雷罰','涅槃'],MYU=['','魔龍滅世','萬雷天牢','鳳臨九霄'];[['c','滅世魔鎧,九霄雷帝袍,不滅鳳羽衣'],['w','屠神魔龍斧,天罰雷神斧,涅槃鳳翎斧'],['m','滅世魔龍,紫霄雷麒麟,不滅金鳳']].forEach(a=>a[1].split(',').forEach((n,i)=>SKIN['s'+a[0]+(10+i)]=[n,a[0],4,10+i]));
// 穿在身上的神話外觀：[角色,武器,坐騎] 各是第幾套；沒有就回傳 null
const myOn=S=>{if(!S.sk||!S.sn)return null;const r=['c','w','m'].map(t=>{const k=S.sk[t],s=k&&SKIN[k];return s&&s[2]===4&&skLv(S,k)?s[3]-9:0});return r.some(x=>x)?r:null};
// 數值：角色（破防、敏捷、復活）、武器（回合、倍率）、坐騎、三件大招（第 3 回合）
const MY={pen:.2,spd:1.15,rev:.3,w:[0,[4,5.5],[3,3],[4,2.2]],stun:35,wheal:.12,rage:.3,open:1.8,regen:.03,u:[0,7.5,4,2.5],ush:.2};
const skinSum=S=>{let pc=0,fd=0;const l={};for(const k in S.sn||{}){const s=SKIN[k],n=skLv(S,k);if(!s||!n)continue;pc+=SKL[s[2]][n-1];if(s[2]===4)fd+=n;if(s[2]===3)l[s[1]]=1}return{fd,pc:+pc.toFixed(2),set:Object.keys(l).length}};
const raidB=p=>Math.round(120*Math.pow(Math.max(100,p),.55)),RGOAL=[500,1000,1600];
const raidPrize=(rank,goals)=>{const o={xt:10+goals*5,pearl:100+goals*60,cz:100,dew:300+goals*150},x={};if(rank===1){o.xt+=40;o.pearl+=800;o.invite=10;x.tl='t1';x.so='w1';x.gear=1}else if(rank<=3){o.xt+=20;o.pearl+=400;o.invite=5;x.tl='t2';x.gear=0}else if(rank<=10){o.xt+=10;o.pearl+=200;o.invite=2}return{it:o,...x}};
const rideTier=n=>Math.min(RIDES.length-1,Math.floor(n/20));
// ---- 本命法寶 ----
// 名稱、主屬性、副屬性、技能、幾回合一次、種類、倍率、顏色、類型
const ARTS={tjian:['誅邪飛劍','atk','crit','萬劍歸宗',4,'dmg',1.5,'#6fe0ff','攻擊型'],tbell:['鎮魂古鐘','hp','def','金鐘護體',5,'shield',.18,'#ffcf5a','防禦型'],tgourd:['紫金葫蘆','hp','heal','靈泉甘露',5,'heal',.11,'#c07aff','續戰型'],tmirr:['乾坤寶鏡','atk','stun','定身神光',5,'stun',0,'#8dffd0','控制型'],tpag:['九霄玲瓏塔','atk','hp','寶塔鎮妖',4,'dmg',2,'#ff8a5a','限定']};
const AK=Object.keys(ARTS),ASTAR=[15,25,40,60,90],AOPEN=10,artCap=a=>20+a.s*16,artCost=l=>8+l*3;
// 出戰的法寶加成；3 星覺醒：技能提早一回合
function artStat(k,a){const A=ARTS[k],o={},m=(3+a.l*.25)*(1+a.s*.15),p=x=>['hp','atk','def','spd'].includes(x);o[A[1]]=m;o[A[2]]=p(A[2])?m*.5:1+a.l*.06+a.s*.5;if(a.s)o.fd=a.s;for(const q in o)o[q]=+o[q].toFixed(1);return o}
const artSkill=(k,a)=>({n:ARTS[k][3],e:ARTS[k][4]-(a.s>=3?1:0),t:ARTS[k][5],v:+(ARTS[k][6]*(1+a.l*.008+a.s*.08)).toFixed(3),art:1});
const artAll=S=>AK.reduce((n,k)=>n+(S.ar&&S.ar[k]?S.ar[k].s*.5+.5:0),0);
function total(S,swap,church=0){let ascM=1;
  const t=base(S.lv),x={crit:5,combo:3,dodge:3,counter:3,heal:0,stun:0},pc={hp:0,atk:0,def:0,spd:0};SK.forEach(k=>x['r_'+k]=0);x.fd=x.fr=S.trial||0;x.fr+=rideTier(S.ride);if(S.ast){x.fd+=5;x.fr+=5}if(S.pets.drake)x.fd+=3;
  const add=(k,v)=>{k in pc?pc[k]+=v:x[k]+=v};
  for(let i=0;i<12;i++){const it=swap&&swap.s===i?swap:S.gear[i];if(!it)continue;KEYS.forEach(k=>t[k]+=it[k]);for(const k in it.x)if(k in x)x[k]+=it.x[k]}
  const rd=fromP(itemP(1+S.ride*.8,1.2));KEYS.forEach(k=>t[k]+=S.ride?rd[k]:0);SK.forEach(k=>x['r_'+k]+=S.ride*.25);
  FRUIT.forEach((f,i)=>add(f[1],f[2]*S.fruits[i]));
  const pl=S.pets[S.pet]||0;if(pl){add(PETS[S.pet][2],3+pl*.9);add('atk',2+pl*.5);add(PETS[S.pet][3],1+pl*.3)}
  let sum=0;for(const k in S.pets)sum+=S.pets[k];KEYS.forEach(k=>pc[k]+=sum*.1);
  for(const k in S.heroes)add(HEROES[k][6],S.heroes[k]*(.6+HEROES[k][1]*.3));
  KEYS.forEach(k=>pc[k]+=church);
  const v=S.day&&S.day.verse;if(v!=null&&v>=0)pc[KEYS[v%4]]+=VQ[v]||6;
  if(pl&&S.pr&&S.pr[S.pet])S.pr[S.pet].forEach((n,i)=>{if(n&&pl>=RUNE_LV[i])add(n.k,n.v)});
  BONDS.forEach(b=>{const m=bondMul(S,b);if(m)for(const k in b[2])add(k,b[2][k]*m)});
  const fs=S.fruits.reduce((a,b)=>a+b,0);x.fd+=fs*FFIN;x.fr+=fs*FFIN;FMARK.forEach(m=>{if(fs>=m[0])for(const k in m[1])add(k,m[1][k])});
  if(S.rg){TACK.forEach((a,i)=>pc[a[1]]+=S.rg[i]*.3);x.fr+=tackSet(S)}
  if(S.tu&&S.tl&&S.tl[S.tu]&&TITLES[S.tu])for(const k in TITLES[S.tu][2])add(k,TITLES[S.tu][2][k]);
  if(S.so){const n=Object.keys(S.so).filter(k=>OUTFIT[k]).length;KEYS.forEach(k=>pc[k]+=n*1.5)}
  if(S.sn){const z=skinSum(S);KEYS.forEach(k=>pc[k]+=z.pc);x.fd+=z.fd;if(z.set===4){x.fd+=5;x.fr+=5}}
  if(S.asc){const h=Math.max(0,(S.trial||0)-TOP/10);ascM=1+(ASC.pc+h*ASC.per+(S.wy?wLv(S.wx).n*.5:0))/100;x.fd+=ASC.fd;x.fr+=ASC.fr}
  if(S.ar){const q=artAll(S);KEYS.forEach(k=>pc[k]+=q);if(S.ar[S.am]&&!S.noArt){const o=artStat(S.am,S.ar[S.am]);for(const k in o)add(k,o[k])}}
  if(S.vs)KEYS.forEach(k=>pc[k]+=S.vs.length*.4);
  KEYS.forEach(k=>t[k]=Math.round(t[k]*(1+pc[k]/100)*ascM));
  for(const k in x)t[k]=+Math.min(FCAP[k]||1e4,x[k]).toFixed(1);
  {const y=myOn(S);if(y)t.my=y}
  if(S.asc&&S.wy){t.wy=S.wy;t.wl=wLv(S.wx).n}
  return t}
function skills(S){const o=[],pl=S.pets[S.pet];if(pl)o.push({n:PETS[S.pet][4],e:5,t:'dmg',v:+(1.4+pl*.06).toFixed(2)});
  S.team.forEach(id=>{const h=HEROES[id],l=S.heroes[id];if(h&&l)o.push({n:h[0]+'・'+h[2],e:h[3],t:h[4],v:+(h[5]*(1+(l-1)*.12)).toFixed(3)})});if(S.ar&&S.ar[S.am])o.push(artSkill(S.am,S.ar[S.am]));return o}
const power=t=>{let m=0;SK.forEach(k=>m+=(t[k]||0)*(k==='heal'?2:1)+(t['r_'+k]||0)*.6);return Math.round((t.hp*.25+t.atk*2+t.def*4+t.spd*3)*(1+m*.005)*(1+(t.fd||0)*.005)*(1+(t.fr||0)*.008)*(t.my?1+t.my.filter(x=>x).length*.04+(t.my[0]&&t.my[0]===t.my[1]&&t.my[1]===t.my[2]?.05:0):1))};
function mk(L,m,k,x){const b=base(L),f=fromP(itemP(L,m)*12),t={};KEYS.forEach(q=>t[q]=Math.round((b[q]+f[q])*k));SK.forEach(q=>{t[q]=q==='heal'?0:Math.min(35,3+x*(q==='stun'||q==='dodge'?.5:1));t['r_'+q]=Math.min(30,x*.7)});return t}
function stage(n){const boss=n%10===0,L=1+n*.8,m=1+n*.026,f=FOES[Math.floor((n-1)/2)%5];
  return{n,ch:Math.ceil(n/10),no:(n-1)%10+1,boss,land:LANDS[Math.floor((n-1)/10)%8],art:f[0],name:boss?'頭目・'+f[1]+'王':f[1],st:mk(L,m,(n<6?.5+n*.06:.92)*(boss?1.14:1),Math.min(24,n*.2)+(boss?3:0)),sk:boss?[{n:'猛撲',e:4,t:'dmg',v:1.5}]:[]}}
function trial(i){if(i>=TOP/10){const t=i-TOP/10,T=trialB(TOP/10-1),k=Math.sqrt(HT*1.25**t/power(T.st)),st={...T.st};KEYS.forEach(q=>st[q]=Math.round(st[q]*k*k));return{name:['巡天神將','雷部天君','火德星君','太陰仙子','鎮天石靈','九曜真君','混元道人','天道化身','天道本源'][Math.min(8,t)],art:t>=7?'king':'giant',st,sk:[{n:'天罰',e:4,t:'dmg',v:1.7}]}}return trialB(i)}
const HT=9.5e7;
function trialB(i){const h=Math.max(0,i-8);return{name:(i>=25?'混沌':i>=14?'仙劫':i>=9?'聖劫':'')+TRIALS[i%8],art:'giant',st:{...mk(10*(i+1),1.16+i*.37+h*TR[0],1.34,4+i*2.4),fd:h*TR[1],fr:Math.min(50,h*TR[2])},sk:[{n:'重擊',e:4,t:'dmg',v:1.6}]}}
function tower(f){return{name:'塔靈・第'+f+'層',art:f%10===0?'giant':FOES[f%5][0],st:mk(3+f*1.1,1.05+f*.036,.95,Math.min(26,f*.3)),sk:[]}}
const TR=[.12,1.5,1.2]; // 人仙境以後的劫難：品質倍率、最終增傷、最終減傷（每境）
// 每砍一下 10 經驗。凡境每級 100；聖人境 500 起，之後每個境界再多約兩成半
// ---- 飛升 ----
// 340 級（無上境圓滿）後選擇：飛升進入九重天，每重十層；或留在人間。九重天每天能吸收的修為有上限
const FFIN=.2; // 靈根每 1 級：最終增傷、最終減傷各 +0.2%
const TOP=340,HVN='一二三四五六七八九',HMAX=TOP+90,heaven=lv=>Math.max(0,Math.min(8,Math.floor((lv-TOP-1)/10))),hNeed=lv=>Math.round(20*1.35**heaven(lv))*1000,xeCap=S=>Math.round(40*1.18**heaven(Math.max(TOP+1,S.lv)))*1000,ascReady=S=>S.lv>=TOP&&S.trial>=TOP/10&&!S.asc,ASC={pc:30,per:5,fd:10,fr:5,gift:{pearl:1000,dew:2000,grape:300,oil:80},stay:{pearl:300,dew:1500,ess:150}};
const need=lv=>{if(lv>TOP)return hNeed(lv);const t=Math.min(TIERS.length-1,Math.floor(((lv||1)-1)/10));return t<9?100:Math.round(5*1.24**(t-9))*100},HIT_XP=10;
const coinOf=it=>Math.round((8+it.l*1.1)*(1+it.q*.3));
const vineCost=v=>Math.round(180*1.75**Math.min(v-1,13)*1.35**Math.max(0,v-14));
const vineMin=v=>[0,1,4,12,30,60,120,200,300,420,540][v]||Math.min(1440,540+(v-10)*120);
const petCost=l=>Math.round(8*1.12**l+l*3);
const rideCost=n=>1+Math.floor(n/8);
const churchLv=sum=>{let k=0,s=0;while(k<30&&s+2000*1.5**k<=sum)s+=2000*1.5**k++;return{k,cur:Math.round(sum-s),need:Math.round(2000*1.5**k)}};
const gCap=sum=>Math.min(50,20+churchLv(Math.max(0,sum||0)).k*3);
const capped=S=>(S.lv%10===0&&S.trial<S.lv/10)||ascReady(S)||S.lv>=HMAX;
function gain(S,xp){if(S.asc&&S.lv>=TOP&&xp>0){const d=S.day||(S.day={});xp=Math.max(0,Math.min(xp,xeCap(S)-(d.xe||0)));d.xe=(d.xe||0)+xp}S.xp+=xp;let up=0;while(!capped(S)&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;S.pts++;up++}if(capped(S))S.xp=Math.min(S.xp,need(S.lv));return up}
function tierName(lv){if(lv>TOP)return HVN[heaven(lv)]+'重天・'+NUM[(lv-1)%10]+'層';return realm(Math.floor((lv-1)/10))+'・'+NUM[(lv-1)%10]+'階'}
// 回合戰鬥，回傳每一步供畫面播放。A、B 可帶 sk 技能
// 道途：1 仙、2 魔、3 妖。特性強度隨道行小幅提升，三條路以模擬調到勝率相當
const WP={sh:.047,heal:.018,rage:.2,leech:.04,hot:.045,grow:.03,turn:.05},wNeed=n=>60+n*20,wLv=x=>{let n=1,s=Math.max(0,x||0);while(n<30&&s>=wNeed(n))s-=wNeed(n++);return{n,cur:Math.round(s),need:wNeed(n)}},wK=a=>.9+Math.min(30,a.wl||1)*.01;
function fight(A,B,o={}){
  const r=o.rng||Math.random,max=o.rounds||20,f=[A,B].map(a=>({...a,h:a.h0||a.hp,sh:a.sh0||0,sk:a.sk||[]})),log=[],late=[];let dealt=0,done=0;const stun=[0,0];
  const net=(a,d,k)=>Math.min(ncap[k]||200,Math.max(0,a[k]-(d['r_'+k]||0)));
  const hurt=(i,n)=>{const d=f[1-i];const ab=Math.min(d.sh,n);d.sh-=ab;d.h=Math.max(0,d.h-(n-ab));if(!i)dealt+=n;if(d.h<=0&&d.my&&d.my[0]===3&&!d.rv){d.rv=1;d.h=Math.round(d.hp*MY.rev);late.push({i:1-i,k:'skill',t:'heal',name:'浴火重生',n:d.h})}if(d.h<=0){done=1;return}const a=f[i];if(a.wy===2)a.h=Math.min(a.hp,a.h+Math.round(Math.min(n,a.hp*.5)*WP.leech*wK(a)));wake(1-i)};
  const wake=i=>{const a=f[i];if(a.wk||a.h>a.hp*.5||!(a.wy>1))return;a.wk=1;const z=Math.round(a.hp*(a.wy===2?WP.hot:WP.turn)*wK(a));a.h=Math.min(a.hp,a.h+z);log.push({i,k:'skill',t:'heal',name:a.wy===2?'魔血沸騰':'化形',n:z,h:snap()})};
  const snap=()=>[f[0].h,f[1].h];
  const dmg=(a,d,m)=>Math.max(1,Math.round(a.atk*a.atk/(a.atk+d.def*2)*rnd(.9,1.1,r)*m*(1+(a.fd||0)/100)*taken(a.my&&a.my[0]===1?(d.fr||0)*(1-MY.pen):d.fr)*(a.my&&a.my[2]===1&&a.h<a.hp*.5?1+MY.rage:1)*(a.wy===2?1+WP.rage*wK(a)*(1-a.h/a.hp):a.wy===3?1+WP.grow*wK(a)*Math.min(6,a.tn||0):1)));
  const hit=(i,kind)=>{const a=f[i],d=f[1-i];if(done)return;
    if(r()*100<net(d,a,'dodge'))log.push({i,k:'miss',h:snap()});
    else{const c=r()*100<net(a,d,'crit'),n=dmg(a,d,(c?1.6:1)*(kind?.7:1));hurt(i,n);
      const hl=net(a,d,'heal');if(hl)a.h=Math.min(a.hp,a.h+Math.round(n*hl/100));
      let s=0;if(!done&&!stun[1-i]&&r()*100<net(a,d,'stun')*.6){if(d.wy===1&&!d.wk)d.wk=1;else s=stun[1-i]=1}
      log.push({i,k:kind||'hit',c,n,s,h:snap()});while(late.length)log.push({...late.shift(),h:snap()});if(done)return}
    if(!kind&&r()*100<net(d,a,'counter'))hit(1-i,'counter');
    if(!done&&(!kind||kind==='combo')&&r()*100<net(a,d,'combo')*(kind?.4:1))hit(i,'combo')};
  const cast=(i,s)=>{const a=f[i],d=f[1-i];let n=0;
    if(s.t==='dmg'){n=dmg(a,d,s.v);hurt(i,n)}else if(s.t==='heal'){n=Math.round(a.hp*s.v);a.h=Math.min(a.hp,a.h+n)}else if(s.t==='shield'){n=Math.round(a.hp*s.v);a.sh=Math.max(a.sh,n)}else if(s.t==='stun'){if(d.wy===1&&!d.wk)d.wk=1;else stun[1-i]=1}
    log.push({i,k:'skill',t:s.t,name:s.n,n,h:snap()});while(late.length)log.push({...late.shift(),h:snap()})};
  const sp=a=>a.spd*(a.my&&a.my[0]===2?MY.spd:1),first=sp(A)>=sp(B)?0:1;let n=0;
  const out=()=>{while(late.length)log.push({...late.shift(),h:snap()})},zap=d=>{if(d.wy===1&&!d.wk){d.wk=1;return 0}return 1};
  // 神話武器與三件大招
  const myth=i=>{const a=f[i],d=f[1-i],y=a.my;if(!y)return;if(y[2]===3&&n>0&&a.h<a.hp){const z=Math.round(a.hp*MY.regen);a.h=Math.min(a.hp,a.h+z);log.push({i,k:'skill',t:'heal',name:'金鳳護體',n:z,h:snap()})}
    const w=y[1],blow=(v,name,u)=>{const z=dmg(a,d,v);hurt(i,z);log.push({i,k:'skill',t:'dmg',name,n:z,h:snap(),my:y[1]||y[0],u});out()};
    if(w&&(n+1)%MY.w[w][0]===0){blow(MY.w[w][1],MYN[w]);if(done)return;if(w===2&&r()*100<MY.stun&&zap(d))stun[1-i]=1;if(w===3){const z=Math.round(a.hp*MY.wheal);a.h=Math.min(a.hp,a.h+z);log.push({i,k:'skill',t:'heal',name:'涅槃之火',n:z,h:snap()})}}
    if(n===2&&y[0]&&y[0]===y[1]&&y[1]===y[2]){blow(MY.u[w],MYU[w],1);if(done)return;if(w===2&&zap(d))stun[1-i]=1;if(w===3){const z=Math.round(a.hp*MY.ush);a.sh=Math.max(a.sh,z);log.push({i,k:'skill',t:'shield',name:'鳳翼天護',n:z,h:snap()})}}};
  for(const i of[first,1-first]){const a=f[i];if(a.my&&a.my[2]===2&&!done){const z=dmg(a,f[1-i],MY.open);hurt(i,z);log.push({i,k:'skill',t:'dmg',name:'雷麟踏空',n:z,h:snap(),my:2});out()}}
  [0,1].forEach(i=>{const a=f[i];if(a.wy===1){const z=Math.round(a.hp*WP.sh*wK(a));a.sh+=z;log.push({i,k:'skill',t:'shield',name:'護體仙光',n:z,h:snap()})}});
  for(;n<max&&!done;n++)for(const i of[first,1-first]){if(done)break;
    {const a=f[i];a.tn=n;if(a.wy===1&&n>0&&a.h<a.hp){const z=Math.round(a.hp*WP.heal*wK(a));a.h=Math.min(a.hp,a.h+z);log.push({i,k:'skill',t:'heal',name:'天人合一',n:z,h:snap()})}}
    if(f[i].my){myth(i);if(done)break}
    for(const s of f[i].sk)if(!done&&(n+1)%s.e===0)cast(i,s);if(done)break;
    if(stun[i]){stun[i]=0;log.push({i,k:'stun',h:snap()});continue}hit(i)}
  return{win:f[1].h<=0,log,dealt,rounds:n}}
// 商店：代碼、內容、幣別、價格（依等級）、每日次數
const SHOP=[['free','dew',60,'',()=>0,1],['c1','dew',50,'coin',l=>260+l*18,4],['c2','grape',20,'coin',l=>200+l*14,4],['c3','oil',5,'coin',l=>320+l*20,3],['c4','invite',1,'coin',l=>1200+l*40,2],['p1','dew',100,'pearl',()=>18,6],['p2','grape',50,'pearl',()=>15,5],['p3','oil',10,'pearl',()=>16,5],['p4','invite',1,'pearl',()=>24,8],['p5','coin',l=>600+l*45,'pearl',()=>15,5],['box','box',1,'pearl',()=>45,3]];
function box(L,v,r=Math.random){let it;do it=roll(L,v,r);while(0);if(it.q<4){const q=r()<.12?5:4,k=Q[q][2]/Q[it.q][2];KEYS.forEach(x=>it[x]=Math.round(it[x]*k));it.q=q;it.x={};it.x[SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.55).toFixed(1);it.x['r_'+SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.5).toFixed(1);finX(it,r)}return it}
const PEARL_MS=12e4; // 1 仙玉縮短 2 分鐘
const bossNeed=k=>Math.round(5000*1.8**(k-1));
function bossTier(sum){let k=0,s=0;while(k<12&&s+bossNeed(k+1)<=sum)s+=bossNeed(++k);return{k,cur:Math.round(sum-s),need:bossNeed(k+1)}}
function plot(lv,r=Math.random){const t=['dew','coin','grape','oil','pearl','invite'],w=[30,26,22,12,8,2];let x=r()*100,i=0;while(i<5&&(x-=w[i])>0)i++;
  const l=1+Math.floor(r()*r()*4),a={dew:22,coin:60+lv*8,grape:14,oil:3,pearl:8,invite:1}[t[i]];return{r:t[i],l,n:Math.round(a*(t[i]==='invite'?1:l)),min:8*l+(t[i]==='invite'?40:0),end:0}}
function fresh(name,look){return{v:2,xv:1,born:Date.now(),t:Date.now(),name,look,lv:1,xp:0,dew:200,dewT:Date.now(),coin:100,pearl:60,grape:20,oil:5,invite:1,vine:1,vineEnd:0,helped:[],ride:0,fruits:Array(9).fill(0),pts:0,trial:0,gear:{},pend:null,pets:{lamb:1},pet:'lamb',heroes:{},shard:{},team:[],stage:1,tower:1,score:1000,give:0,plots:[],day:{},sign:{n:0,last:''},quest:0,qbase:0,chops:0,auto:{q:3,up:true,attr:''},gifts:{},help:{},msgs:[]}}
// 珍寶閣：六件隨機貨，每 4 小時換一批。價格以坊市單價為準再打折；想調整就改這裡
const MK={n:6,hours:4,freeRf:1,rfCost:[10,15,20,30,40,50,60,80],maxRf:8,stock:[20,40,60]};
const MKP=[['dew',[40,80,150],3],['grape',[20,40,80],3],['oil',[5,10,20],3],['invite',[1,2],2],['pearl',[5,10],1.2],['coin',[1,2],1.5],['gear',[3,4,5],4]];
function gearOf(L,q,r){const it=roll(L,1,r),k=Q[q][2]/Q[it.q][2];KEYS.forEach(x=>it[x]=Math.round(it[x]*k));it.q=q;it.x={};if(q>1)it.x[SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.55).toFixed(1);if(q>2)it.x['r_'+SK[Math.floor(r()*6)]]=+(rnd(.8,1.6,r)*q*.5).toFixed(1);return finX(it,r)}
function market(L,v=1,r=Math.random){const up=Math.max(0,Math.min(QM-6,Math.floor((v-1)*.3)-2));const U={coin:{dew:(260+L*18)/50,grape:(200+L*14)/20,oil:(320+L*20)/5,invite:1200+L*40,pearl:120+L*9},pearl:{dew:.18,grape:.3,oil:1.6,invite:24}},a=[],seen={};
  for(let t=0;a.length<MK.n&&t<200;t++){let w=r()*MKP.reduce((s,x)=>s+x[2],0),g=MKP[0];for(const x of MKP){if((w-=x[2])<0){g=x;break}}const k=g[0];if((seen[k]||0)>=(k==='gear'?2:k==='pearl'||k==='coin'?1:2))continue;
    const off=[1,.9,.8,.7,.6][Math.floor(Math.pow(r(),1.4)*5)],o={k,off,b:0};
    if(k==='gear'){const z=r();const g0=z<.5?0:z<.88?1:2;o.q=3+g0+up;o.it=gearOf(L,o.q,r);o.n=1;o.c='pearl';o.p=Math.ceil([20,48,170][g0]*(1+up*.35)*off)}
    else if(k==='coin'){const m=g[1][Math.floor(r()*2)];o.n=(600+L*45)*m;o.c='pearl';o.p=Math.ceil(15*m*off)}
    else{o.n=g[1][Math.floor(r()*g[1].length)];o.c=k==='pearl'||r()<.5?'coin':'pearl';o.p=Math.max(1,Math.ceil(U[o.c][k]*o.n*off))}
    if(a.some(x=>x.k===k&&k!=='gear'&&(x.c===o.c||x.n===o.n)))continue;seen[k]=(seen[k]||0)+1;a.push(o)}return a}
// 充值禮包（點數每天免費發，不收真錢）。代碼、名稱、點數、週期（d 每天／w 每週／o 一次）、次數、內容（依等級）、附贈裝備品質加成
const CZ_DAY=200;
const PACKS=[['d6','每日小禮包',6,'d',1,L=>({dew:120,grape:20,pearl:10})],['d30','每日精進禮包',30,'d',1,L=>({dew:300,pearl:25,oil:12,coin:600+L*45})],['dess','每日精華禮包',30,'d',1,L=>({ess:200,pearl:10})],
 ['new','新手入門禮包',30,'o',1,L=>({dew:500,pearl:150,grape:60,invite:3})],
 ['ast','安鎧助手',648,'o',1,L=>({pearl:300,dew:600}),null,{ast:1},'永久最終增傷 +5%、最終減傷 +5%'],['drake','龍寶降世禮包',648,'o',1,L=>({grape:200,pearl:200}),null,{pet:'drake'},'限定靈獸「雲霄龍寶」，擁有就最終增傷 +3%'],
 ['tpag','玲瓏塔降世禮包',648,'o',1,L=>({ess:500,pearl:200}),null,{art:'tpag'},'限定法寶「九霄玲瓏塔」，直接 10 級'],
 ['rl','秘境探險禮包',68,'w',2,L=>({ess:600}),null,{rt:2,w:1},'今天秘境次數 +2'],['star','法寶升星禮包',128,'w',2,L=>({ess:300}),null,{sh:15,w:1},'本命法寶碎片 ×15'],
 ['chop','豪砍禮包',98,'w',3,L=>({dew:1000})],['vine','仙藤禮包',68,'w',2,L=>({pearl:200,coin:3000+L*220})],['pet','靈寵禮包',68,'w',2,L=>({grape:150+L*2,dew:200})],['ride','坐騎禮包',68,'w',2,L=>({oil:60+Math.floor(L/4),dew:200})],
 ['hero','仙友禮包',128,'w',2,L=>({invite:12,pearl:80})],['gear','神兵禮包',328,'w',1,L=>({pearl:300,oil:50}),0],['top','至尊禮包',648,'w',1,L=>({pearl:900,dew:1500,invite:10,oil:120,grape:400,coin:10000+L*600}),1]];
const packQ=(v,a)=>Math.min(QM-1,5+a+Math.max(0,Math.min(QM-6,Math.floor((v-1)*.3)-2)));
// 掛機收益：每小時產量看等級和冒險進度；最多存 12 小時，聖人境起每境多 1 小時
const IDLE={cut:{at:1798819200000,k:.5},cap:12,min:600,packs:[[4,2,1],[12,1,.9],[24,1,.8]]};
const idleCap=S=>Math.min(24,IDLE.cap+Math.max(0,Math.floor((S.lv-1)/10)-8));
function idleRate(S){const L=S.lv,k=1+Math.min(1,(S.stage||1)*.004);return{xp:(20+need(L)*.06)*k,dew:(60+L*.8)*k,coin:(200+L*60)*k,grape:(3+L*.12)*k,oil:(1+L*.04)*k,pearl:1+L*.015,ess:S.ar&&Object.keys(S.ar).length?(3+L*.06)*k:0}}
// 神遊太虛：花仙玉直接拿幾小時收益；等級越高越貴，當天同一種買越多次越貴
const idlePrice=(S,i,n)=>Math.ceil((24+S.lv*.5)*IDLE.packs[i][0]*IDLE.packs[i][2]*(1+n*.25)/5)*5;
// 宗門戰：時間（秒）、每人基本次數、獎勵
// ---- 秘境 ----
// 機緣：名稱、品階(1靈 2玄 3仙)、圖示、說明、效果；u 表示只能拿一次
const BUFF={a1:['烈陽',1,'sword','攻擊 +20%',{atk:20}],a2:['焚天',2,'axe1','攻擊 +40%',{atk:40}],h1:['厚土',1,'breast','血量上限 +25%，並回復同等血量',{hp:25}],d1:['玄甲',1,'shield','防禦 +40%、最終減傷 +4%',{def:40,fr:4}],
 c1:['銳目',1,'tmirr','暴擊率 +12%',{crit:12}],c2:['連環',1,'swords','連擊率 +14%',{combo:14}],c3:['反震',1,'tbell','反擊率 +18%',{counter:18}],c4:['遊龍',1,'shoes','閃避率 +10%',{dodge:10}],c5:['飲血',2,'grape','吸血 +12%',{heal:12}],c6:['雷印',2,'staff','擊暈率 +14%',{stun:14}],
 f1:['破法',2,'fox','最終增傷 +18%',{fd:18}],f2:['護體',2,'cloak','最終減傷 +10%',{fr:10}],r1:['回春',2,'fruit','每過一關回復 12% 血量',{reg:12}],r2:['仙露',1,'dew','立刻回復 50% 血量',{now:50}],s1:['法寶共鳴',2,'tjian','法寶技能威力 +60%',{sk:60}],
 g1:['捨身',3,'king','血量上限 −40%，最終增傷 +90%',{hp:-40,fd:90},1],g2:['涅槃',3,'candle','倒下時以一半血量復活一次',{rev:1},1],g3:['貪狼',2,'ess','精華 +50%，但妖獸攻擊 +12%',{ess:50,foe:12},1],g4:['天罡',3,'tpag','每關開場獲得 25% 血量護盾',{sh:25},1],g5:['背水',3,'axe2','開打時血量不到一半，最終增傷 +70%',{low:70},1]};
const RL={runs:3,max:40};
function rlSum(b){const o={};(b||[]).forEach(k=>{const e=BUFF[k]&&BUFF[k][4];for(const x in e)o[x]=(o[x]||0)+e[x]});return o}
function rlPick(f,own,r=Math.random){const w=[0,Math.max(30,70-f*1.5),28+f,f%5===1&&f>1?26:5+f*.35],a=[];while(a.length<3){let x=r()*(w[1]+w[2]+w[3]),t=1;while(t<3&&(x-=w[t])>0)t++;const p=Object.keys(BUFF).filter(k=>BUFF[k][1]===t&&!a.includes(k)&&!(BUFF[k][5]&&own.includes(k)));if(p.length)a.push(p[Math.floor(r()*p.length)])}return a}
// 我的狀態：t 是原本屬性，b 是機緣，hp 是剩餘血量比例
function rlMe(t,sk,b,hp){const o=rlSum(b),m={...t};KEYS.forEach(k=>m[k]=Math.max(1,Math.round(t[k]*Math.max(.2,1+(o[k]||0)/100))));SK.forEach(k=>m[k]=(t[k]||0)+(o[k]||0));m.fd=(t.fd||0)+(o.fd||0)+(o.low&&hp<.5?o.low:0);m.fr=(t.fr||0)+(o.fr||0);m.h0=Math.max(1,Math.round(m.hp*hp));m.sh0=Math.round(m.hp*(o.sh||0)/100);m.sk=(sk||[]).map(s=>s.art&&o.sk?{...s,v:s.v?s.v*(1+o.sk/100):0}:s);return m}
// 妖獸依「沒帶法寶的自己」調整，所以新手老手都從同樣難度開始，法寶和機緣決定能走多深
function rlFoe(t,f,b){const boss=f%5===0,o=rlSum(b),z=Math.max(0,f-10),d0=t.atk*t.atk/(t.atk+t.def*2)*(1+(t.fd||0)/100)*(1+((t.crit||0)*.5+(t.combo||0)*.7+(t.counter||0)*.3)/100),hp=d0*(2.3+f*.42+f*f*.03)*(1+z*z*.006)*(boss?1.5:1),q=t.hp*(.05+f*.0075+f*f*.00022)*(1+z*z*.004)*(1+(t.heal||0)*.02)*(boss?1.15:1)*(1+(o.foe||0)/100)/taken(t.fr),x=(q+Math.sqrt(q*q+8*t.def*q))/2,F=FOES[(f-1)%5],st={hp:Math.round(hp),atk:Math.round(x),def:Math.round(t.def*.9),spd:Math.round(t.spd*(.8+f*.02)),fd:0,fr:0};SK.forEach(k=>{st[k]=k==='heal'?0:Math.min(30,3+f*.5);st['r_'+k]=Math.min(Math.max(45,(t[k]||0)*.6),(t[k]||0)*.35+f*.6)});return{boss,name:boss?['噬靈妖王','玄冥獸王','九幽魔君','焚骨天魔','混沌古神'][(f/5-1)%5]:F[1],art:boss?['giant','locustking'][(f/5)%2]:F[0],st,sk:boss?[{n:'妖力爆發',e:4,t:'dmg',v:1.6}]:[],land:Math.floor((f-1)/5)%8}}
const rlGain=(f,b)=>{const boss=f%5===0;return{ess:Math.round((14+3*Math.min(f,15))*(boss?2.2:1)*(1+(rlSum(b).ess||0)/100)),sh:boss?Math.min(5,1+f/5):0}};
const WAR={len:900,atk:3,max:9,min:3,win:{pearl:200,dew:500,grape:50},draw:{pearl:120,dew:300},lose:{pearl:60,dew:200}};
// 飛升淬鍊：品質升一階，四維照品質倍率放大，特殊屬性也跟著變強
function upQ(it){const q=Math.min(QM+1,it.q+1);if(q<=it.q)return it;const k=Q[q][2]/Q[it.q][2],o={...it,q,x:{}};KEYS.forEach(x=>o[x]=Math.round(it[x]*k));for(const x in it.x)o.x[x]=+Math.min(999,it.x[x]*(q+1)/(it.q+1)).toFixed(1);return o}
// 比武大會獎勵：冠軍、亞軍、4 強、8 強…128 強
const CUPZ=[['冠軍',{pearl:5000,dew:8000,xt:100,ess:600,invite:20},'t5','a4'],['亞軍',{pearl:3000,dew:5000,xt:60,ess:400,invite:12},'t6','a5'],['4 強',{pearl:2000,dew:3500,xt:40,ess:280,invite:8},'t7','a6'],['8 強',{pearl:1200,dew:2500,xt:30,ess:200,invite:5},'t8'],['16 強',{pearl:800,dew:1800,xt:20,ess:140,invite:3},'t9'],['32 強',{pearl:550,dew:1300,xt:15,ess:100,invite:2},'t10'],['64 強',{pearl:400,dew:900,xt:10,ess:60},'t11'],['128 強',{pearl:250,dew:600,xt:5,ess:30},'t12']];
const api={MYS,MYN,MYU,MY,myOn,SKIN,SKL,SKM,skNeed,skLv,SKC,SKD,skinSum,fromP,itemP,WP,wNeed,wLv,wK,gCap,CUPZ,FFIN,taken,QM,setAsc,setNew,NQ,qTop,upQ,TOP,HMAX,HVN,heaven,xeCap,ascReady,ASC,IDLE,idleCap,idleRate,idlePrice,ARTS,AK,ASTAR,AOPEN,artCap,artCost,artStat,artSkill,artAll,BUFF,RL,rlSum,rlPick,rlMe,rlFoe,rlGain,WAR,gv,gq,gmax,fitLv,MENTOR,MULT,TITLES,OUTFIT,raidB,RGOAL,raidPrize,RUNE,RUNE_LV,rune,BONDS,bondMul,FMARK,VQ,TACK,tackCost,tackSet,CZ_DAY,PACKS,packQ,gearOf,FIN,realm,TR,MK,market,SHOP,box,PEARL_MS,SLOTS,Q,SEC,SK,KN,FRUIT,PETS,HEROES,RIDES,RES,DROPS,TIERS,KEYS,odds,roll,drops,rideTier,total,skills,power,stage,trial,tower,need,HIT_XP,coinOf,vineCost,vineMin,petCost,rideCost,churchLv,capped,gain,tierName,fight,bossTier,plot,fresh,mk};
if(typeof module!=='undefined')module.exports=api;else g.C=api;
})(this);
