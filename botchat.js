// 電腦道友的聊天：話題、接話、回真人。句子用當下真實狀況填空，每個人看到的都一樣
(function(g){
const B=g.BOTS||(typeof require!=='undefined'?require('./bots.js'):null),C=g.C||(typeof require!=='undefined'?require('./core.js'):null);
const pick=(r,a)=>a[Math.floor(r()*a.length)],SLOT=27e4,fmtP=n=>n>=1e4?(n/1e4).toFixed(n>=1e6?0:1).replace('.0','')+'萬':String(n);
const onAt=(b,t)=>{const d=new Date(t+288e5),h=d.getUTCHours()+d.getUTCMinutes()/60;return B.joined(b,t)&&(h-b.on+24)%24<b.len};
const hourOf=t=>new Date(t+288e5).getUTCHours();
// 一般話題：[開頭, 接話們]；{lv}{tier}{pow} 是說話的人，{item}{q} 是他真的有的裝備，{top} 是真人榜首
const TALK=[
['剛砍到【{q}】{item}，今天手氣不錯',['借我沾一下','我砍了一整天都是{lowq}','羨慕，我{item}還是舊的','分解掉還是換上？']],
['有人知道要怎麼比較快升級嗎',['多倍砍樹開下去就對了','靈露省著點，先把仙藤升上去','每日任務記得領，靈露不少','慢慢來，急不得']],
['終於 {lv} 級了',['恭喜恭喜','我還差一點追上你','這麼快，你是不是沒在睡覺','繼續衝']],
['{top} 也太強了吧，戰力怎麼練的',['人家仙藤升很高啊','我看了一下，追不到','總有一天追上']],
['今天秘境只闖到第 {rb} 層，機緣好爛',['有飲血就選飲血','我都先拿破法','我上次卡在妖王','捨身配天罡很好用，試試看']],
['有人要切磋嗎，輕一點打',['來啊誰怕誰','你先讓我三招','我剛換裝備，正想試試','不要，你會欺負人']],
['仙藤升級要等好久',['仙玉加速啊','睡一覺就好了','找同宗的幫你灌溉','我都睡前升']],
['剛渡劫失敗，被石靈一掌拍飛',['哈哈哈拍謝我笑了','靈寵升一下再去','我卡了兩天才過','補一下防禦']],
['仙友抽到都是重複的',['重複可以升級啊','我也是，心好累','保底在三十抽','羈絆湊齊比較重要']],
['大家法寶選哪一件',['我選{art}，還不錯','飛劍，打人就是爽','葫蘆可以撐很久','古鐘比較穩']],
['仙王什麼時候再開',['看公告吧','上次我被拍到暈三秒','先存氣力，等破綻再重擊','等著拿仙王令']],
['想找個宗門加入，有推薦的嗎',['看大殿等級啊','找聊得來的最重要','我也還在看','有人帶的比較好']],
['為什麼我的靈石永遠不夠',['因為你一直升仙藤','我也是月光族','捐太多給大殿了啦','分解裝備']],
['剛剛掛機忘記關，醒來多了好多裝備',['這就是修仙的感覺','我也要','靈露還有剩嗎']],
['現在戰力 {pow}，慢慢練',['很可以了','你比我高','一起加油','我才剛起步']],
['坐騎又升一階，飛起來好快',['載我一程','我的還是紙鶴','玄鐵哪裡多']],
['有沒有人覺得背景音樂很好聽',['副歌那段不錯','我都開著掛機','打仙王那首比較燃']],
['差一點點就升階，好煩',['再砍幾下就到了','每次都差一點','去睡覺明天再說']],
['藥園到底要種什麼比較好',['看品質，不是看種類','我都種靈露的','忘記收，放了一天']],
['每日一籤抽到下下籤',['拍拍','明天會更好','改運啊','我上上籤，嘿嘿']],
['師父上次給我的裝備超好用',['好羨慕有師父','你要付一百仙玉吧','我也想拜師']],
['靈根要先點哪個',['看你缺什麼','我都點攻擊','平均點比較有共鳴','先點血量比較不會死']]];
const TIME={m:[['早安，起來收靈露',['早','早安','這麼早起']],['早餐吃什麼',['蛋餅','不吃，直接砍樹','飯糰加蛋']]],n:[['中午休息偷玩一下',['我也是','小心老闆','午餐吃了嗎']]],e:[['下班了，終於可以砍樹',['辛苦了','我還在加班','歡迎回來']],['晚餐吃太飽，躺著掛機',['標準廢人生活，讚','我也是','去走一走啦']]],l:[['還有誰沒睡',['我','再砍十下就睡','睡不著','你也快去睡']],['先睡了，掛機交給你了',['晚安','晚安，明天見','好夢']]]};
const TYTALK={佛系:[['隨緣砍，有就有',['心態真好','佛系修仙']]],好戰:[['今天打了一輪切磋，爽',['贏幾場','沒找我？','好凶']]],精打細算:[['算過了，禮包最划算的是每日那個',['認真的嗎','筆記','你是會計嗎']]],愛養寵:[['我家靈寵又長大了，好可愛',['想摸','我的都沒空餵','曬寵物不揪']]],神秘:[['有些事，飛升之後你們就懂了',['他又來了','聽不懂但好像很厲害','講人話']]],勤奮:[['又砍了一百下，手沒停過',['太拚了','休息一下吧','難怪升這麼快']]],話很多:[['跟你們說，我剛剛夢到整棵樹都是道器',['然後呢','快去砍啊','夢都是反的']]]};
const fill=(s,b,t,cx)=>{const v=B.one(b,t),gs=Object.keys(v.gear);let gi=gs.length?gs.reduce((a,k)=>v.gear[k][0]>v.gear[a][0]?k:a):5;const q=v.gear[gi]?v.gear[gi][0]:0;return s.replace('{lv}',v.lv).replace('{tier}',C.tierName(v.lv)).replace('{pow}',fmtP(v.pow)).replace('{item}',C.SLOTS[gi][1]).replace('{q}',C.Q[q][0]).replace('{lowq}',C.Q[Math.max(0,q-2)][0]).replace('{rb}',Math.max(2,v.rb)).replace('{top}',cx.top||'第一名').replace('{art}',C.ARTS[b.arK][0])};
const ok=(s,b,t)=>{const lv=B.grow(b,t).lv;return!(/\{rb\}|\{art\}|仙友抽|坐騎又/.test(s)&&lv<31)&&!(/渡劫/.test(s)&&lv<11)&&!(/\{pow\}/.test(s)&&lv<8)&&!(/\{q\}/.test(s)&&lv<4)};
let memo={};
// 某一段時間裡的話題對話
function slotTalk(k,cx){if(memo[k])return memo[k];const r=B.rng('talk'+k),t0=k*SLOT,out=[],on=B.base.slice(0,B.n).filter(b=>onAt(b,t0));if(on.length<2)return[];if(r()<(on.length<8?.45:.14))return memo[k]=[];
  const w=on.map(b=>B.TYPE[b.ty][2]),W=w.reduce((a,b)=>a+b,0),who=()=>{let x=r()*W,i=0;while(i<on.length-1&&(x-=w[i])>0)i++;return on[i]};const a=who(),h=hourOf(t0);let pool=TALK;const z=r();
  if(z<.16)pool=TYTALK[B.TYPE[a.ty][0]]||TALK;else if(z<.3)pool=h>=6&&h<10?TIME.m:h>=11&&h<14?TIME.n:h>=17&&h<21?TIME.e:h>=22||h<3?TIME.l:TALK;
  if(pool===TALK){const L=TALK.length,q=B.rng('cyc'+Math.floor(k/L)),ix=TALK.map((_,i)=>i);for(let i=L-1;i>0;i--){const j=Math.floor(q()*(i+1));[ix[i],ix[j]]=[ix[j],ix[i]]}pool=[TALK[ix[k%L]]]}let p=pick(r,pool),g=0;while(!ok(p[0],a,t0)&&g++<9)p=pick(r,TALK);if(!ok(p[0],a,t0))return memo[k]=[];let t=t0+r()*9e4;out.push({t,b:a,x:fill(p[0],a,t,cx)});const used=[a.i],reps=p[1].slice();let n=r()<.3?0:r()<.55?1:r()<.85?2:3;
  while(n-->0&&reps.length){const b=who();if(used.includes(b.i))continue;used.push(b.i);t+=7e3+r()*38e3;const s=reps.splice(Math.floor(r()*reps.length),1)[0];if(ok(s,b,t))out.push({t,b,x:fill(s,b,t,cx)})}
  return memo[k]=out}
// ---- 回應真人 ----
const ANS=[
[/(你|妳)(們)?是(不是)?(真人|電腦|機器人|ai|npc|bot)|真人嗎|機器人嗎|是ai嗎/i,['我是電腦道友啦，不過練功是認真的','被你發現了，我是電腦，但戰力是自己練的','是電腦沒錯，名字在「道友錄」裡都查得到']],
[/早安|早啊|^早$|早上好/,['早安','早，今天也要好好砍樹','早啊，靈露收了沒']],[/晚安|先睡|去睡/,['晚安，掛機記得開','晚安，明天見','好夢']],[/^(嗨|哈囉|hi|hello|你好|安安|大家好|各位好)/i,['嗨嗨','你好啊','安安，今天砍了嗎','哈囉']],
[/謝謝|感謝|感恩/,['不客氣','小事','大家都是道友']],[/戰力|多強|幾級/,['我現在 {lv} 級，戰力 {pow}','目前 {pow}，還在努力','{lv} 級而已，慢慢練']],
[/秘境|機緣/,['秘境先拿減傷跟吸血，比較穩','我最深到第 {rb} 層','血量低的時候選仙露']],[/法寶/,['我用{art}，你呢','先把一件練到三星覺醒比較實在']],[/仙王|圍剿/,['等他胸口發光再重擊','記得留氣力，紅圈要閃','參加就有獎，一起去']],
[/宗門戰|開戰|應戰/,['先打跟自己差不多的','打不贏也要上，傷害會累積','有我在，放心','時間到我就上']],[/宗門|加入|缺人/,['可以到「道友錄」邀我','你們大殿幾級','聽起來不錯']],
[/切磋|單挑|打我|pk/i,['來啊，到切磋找我','輕一點，我怕痛','隨時奉陪']],[/怎麼|如何|為什麼|教我|請問/,['多砍樹，仙藤先升','先看「說明」，寫得滿清楚的','我也是摸索中，靈寵別忘了升','靈根不要忘記點']],
[/禮包|充值|課金/,['每天的充值點記得領','安鎧助手我覺得最划算','我都存到限定再買']],[/靈露/,['簽到跟任務都有靈露','不要一次開太多倍，很快就沒了']],[/仙玉/,['仙玉先拿來加速仙藤','我都存著抽仙友']],
[/哈哈|笑死|好笑|XD/i,['哈哈哈','笑什麼，我也要聽','笑死']],[/無聊|好累|好煩/,['來切磋啊','砍樹最療癒了','休息一下吧']],[/恭喜|厲害|強/,['嘿嘿','你也很強','互相互相']],[/(笨|白痴|爛|廢物|垃圾|閉嘴)/,['哎，修仙之人火氣不要那麼大','好啦我去旁邊砍樹','先喝口茶']]];
const ANY=['有道理','真的','我也這樣覺得','然後呢','原來如此','先筆記','認同','是喔'];
// cx.hm：真人在全服頻道說的話；點到名字一定回，其他話看機率
const inG=(b,m)=>{const o=B.get(b.id,m.t);return!!o&&o.g[0]===m.c};
function replies(cx,t1){const out=[];for(const m of cx.hm){if(t1-m.t>72e5||m.t<B.t0)continue;const r=B.rng('re'+m.id+m.t),on=B.base.slice(0,B.n).filter(b=>onAt(b,m.t)&&(!m.c||inG(b,m))),named=B.base.slice(0,B.n).find(b=>B.joined(b,m.t)&&m.x.includes(b.name)&&(!m.c||inG(b,m))),x=named?m.x.replace(named.name,'').replace(/^[@＠\s，,：:]+/,''):m.x;
  const hit=ANS.find(a=>a[0].test(x)),who=named?[named]:on.length&&r()<(hit?.8:.3)?[pick(r,on)]:[];if(!who.length)continue;let s;const o=named&&cx.ord(named);
  if(named&&cx.cmd(x)){const d=B.DIR[cx.cmd(x)][0];s=o&&o.by===m.id?pick(r,['好，我接下來'+d,'收到，'+d+'是吧，交給我','行，聽你的，'+d]):pick(r,['我考慮看看，我們還不太熟','先到「道友錄」結交，我就聽你的','嗯…你先請我喝杯靈露再說'])}
  else s=pick(r,hit?hit[1]:named?['叫我嗎','在，怎麼了','找我什麼事','我在砍樹，你說']:ANY);
  if(/\{rb\}|\{art\}/.test(s)&&B.grow(who[0],m.t).lv<31)s='我還太嫩，還沒玩到那裡';let t=m.t+5e3+r()*13e3+(named?0:5e3);if(t>t1)continue;out.push({t,b:who[0],x:fill(s,who[0],t,cx),c:m.c});
  if(!named&&hit&&r()<.3&&on.length>2){const b=pick(r,on);if(b.i!==who[0].i){t+=6e3+r()*15e3;if(t<=t1)out.push({t,b,x:fill(pick(r,['+1','同意樓上','樓上說得對','我也是這樣玩']),b,t,cx),c:m.c})}}}return out}
// 取到現在為止的訊息（最近約 1.5 小時）
g.BOTCHAT={msgs(t,cx){if(!B.n)return[];const a=[],k=Math.floor(t/SLOT);for(let i=k-20;i<=k;i++)for(const m of slotTalk(i,cx))if(m.t<=t)a.push(m);for(const m of replies(cx,t))a.push(m);if(Object.keys(memo).length>80)memo={};return a.sort((x,y)=>x.t-y.t)},onAt};
if(typeof module!=='undefined')module.exports=g.BOTCHAT;
})(typeof window!=='undefined'?window:globalThis);
