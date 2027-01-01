// 連線層：用 Firebase 登入（Google 或訪客）與即時資料庫，提供遊戲需要的 db、user、room
window.OPEN_WEB=true;
// LINE 內建瀏覽器不能登入 Google，直接改用外部瀏覽器開啟
if(/ Line\//i.test(navigator.userAgent)&&!/openExternalBrowser=1/.test(location.search))location.replace(location.pathname+'?openExternalBrowser=1');
{
const cfg=window.FIREBASE_CONFIG||{},on=!!(cfg.apiKey&&cfg.databaseURL&&window.firebase);let auth,base,me=null,cred=null,why='';
if(on){firebase.initializeApp(cfg);auth=firebase.auth();base=firebase.database();if(window.EMU){auth.useEmulator(EMU.auth);base.useEmulator('localhost',EMU.db)}}
const first=on&&new Promise(r=>{const u=auth.onAuthStateChanged(x=>{u();r(x)})});
const wait=(p,ms,c)=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x({code:c}),ms))]);
let going=null,own=false;
const login=()=>me?Promise.resolve(me):going||(going=(async()=>{try{await wait(first,25000,'storage-blocked');me=auth.currentUser||(await wait(auth.signInAnonymously(),25000,'login-timeout')).user;why='';watch();return me}catch(e){why=String(e&&e.code||e);throw e}finally{going=null}})());
// 同一個瀏覽器的其他分頁換了帳號：這一頁立刻重新載入，不再寫入舊角色
let seen=false;const watch=()=>{if(seen)return;seen=true;auth.onAuthStateChanged(x=>{if(!own&&me&&(!x||x.uid!==me.uid)&&window.onAcctSwap)window.onAcctSwap()})};
// 帳號密碼：帳號轉成只在這個遊戲使用的代號，不是真的信箱
const DOM='@vineyard.'+(cfg.authDomain||'local'),mail=id=>id.toLowerCase()+DOM,pwCode=e=>{why=String(e&&e.code||e);return/already-in-use|provider-already/.test(why)?'taken':/wrong-password|user-not-found|invalid-credential|invalid-login/.test(why)?'wrong':/weak/.test(why)?'weak':/too-many/.test(why)?'many':/recent/.test(why)?'recent':/network|timeout/.test(why)?'net':'fail'};
const soon=p=>wait(p,2500,'slow').catch(()=>{}),leave=()=>Promise.all([mine&&mine.off('value'),mine&&soon(mine.onDisconnect().cancel()),mine&&soon(mine.remove()),me&&me.isAnonymous&&soon(base.ref('players/'+me.uid).remove())]);
const bad=e=>(why=String(e&&(e.code||e.message)||e).slice(0,80),{code:/permission/i.test(String(e&&(e.code||e.message)))?'invalid_argument':'unavailable',message:String(e)});
// 資料以 JSON 字串存放，避免資料庫改動空物件與數字鍵
const at=p=>base.ref(p.startsWith('players/')?p:'saves/'+p.split('/')[2]);
const read=v=>{try{return v&&typeof v.j==='string'?JSON.parse(v.j):null}catch(e){return null}};
const snap=(id,v)=>{const d=read(v);return{id,exists:!!d,data:()=>d||undefined,metadata:{fromCache:false,hasPendingWrites:false}}};
const db={doc:p=>({get:()=>at(p).once('value').then(s=>snap(s.key,s.val()),e=>{throw bad(e)}),set:d=>at(p).set({j:JSON.stringify(d),t:firebase.database.ServerValue.TIMESTAMP}).catch(e=>{throw bad(e)}),
  onSnapshot(f,err){const q=at(p),h=q.on('value',s=>f(snap(s.key,s.val())),e=>err&&err(bad(e)));return()=>q.off('value',h)}}),
 collection:name=>({limit:n=>({onSnapshot(f,err){const q=base.ref(name).orderByChild('t').limitToLast(Math.min(n,100)),h=q.on('value',s=>{const docs=[];s.forEach(c=>{const x=snap(c.key,c.val());if(x.exists)docs.push(x)});f({docs,metadata:{fromCache:false}})},e=>err&&err(bad(e)));return()=>q.off('value',h)}})})};
const user={id:async()=>(await login()).uid,can:async()=>null};
let mine=null,lastP='{}';
const room={presence:async d=>{lastP=JSON.stringify(d);if(!mine){mine=base.ref('online/'+me.uid);mine.on('value',s=>{if(!s.exists()&&mine&&!own&&auth.currentUser&&auth.currentUser.uid===me.uid&&!window.GONE)mine.set({p:lastP}).catch(()=>{})},()=>{});base.ref('.info/connected').on('value',s=>{if(s.val()){mine.onDisconnect().remove().catch(()=>{});mine.set({p:lastP}).catch(()=>{})}})}else await mine.update({p:lastP})},
 onPeers(f){base.ref('online').on('value',s=>{const peers=[];s.forEach(c=>{let p={};try{p=JSON.parse(c.val().p)||{}}catch(e){}peers.push({peer:c.key,by:c.key,kind:'viewer',isMe:c.key===me.uid,presence:p})});f({peers})},()=>{})},
 emit:async(_,d)=>{if(mine)await mine.update({c:JSON.stringify(d),ct:firebase.database.ServerValue.TIMESTAMP})},
 on(_,f){const seen={};let ready=false;setTimeout(()=>ready=true,3000);const h=c=>{const v=c.val()||{};if(v.ct&&seen[c.key]!==v.ct){seen[c.key]=v.ct;if(ready&&v.c)try{f({isMe:c.key===me.uid,data:JSON.parse(v.c)})}catch(e){}}};base.ref('online').on('child_added',h,()=>{});base.ref('online').on('child_changed',h,()=>{})}};
window.ACCT={get why(){return why},
 pass:()=>{const u=auth&&auth.currentUser,p=u&&u.providerData.find(x=>x.providerId==='password');return p?String(p.email||p.uid).split('@')[0]:''},
 google:()=>{const u=auth&&auth.currentUser,p=u&&u.providerData.find(x=>x.providerId==='google.com');return p?p.email||'Google':''},
 // 替目前的角色設定帳號密碼，進度原封不動
 async pwNew(id,pw){try{await login();await auth.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(mail(id),pw));await auth.currentUser.getIdToken(true).catch(()=>{});return'ok'}catch(e){return pwCode(e)}},
 // 登入既有帳號：先在旁邊確認密碼正確，再離開目前的身分
 async pwIn(id,pw){let t;try{t=firebase.apps.find(a=>a.name==='check')||firebase.initializeApp(cfg,'check');const a=t.auth();if(window.EMU&&!t.emu){t.emu=1;a.useEmulator(EMU.auth)}await a.setPersistence('none');await wait(a.signInWithEmailAndPassword(mail(id),pw),25000,'timeout');await a.signOut()}catch(e){return{x:pwCode(e)}}
  own=true;try{const guest=!me||me.isAnonymous;await leave();const u=(await auth.signInWithEmailAndPassword(mail(id),pw)).user,s=await wait(base.ref('saves/'+u.uid).once('value'),15000,'timeout').catch(()=>({exists:()=>true}));return{x:'ok',uid:u.uid,has:s.exists(),guest}}catch(e){own=false;return{x:pwCode(e)}}},
 // 登入過久時，Firebase 要求再確認一次身分
 async again(){const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({login_hint:ACCT.google()});try{await auth.currentUser.reauthenticateWithPopup(p);return'ok'}catch(e){why=String(e&&e.code||e);return/closed|cancelled/.test(why)?'closed':/blocked/.test(why)?'blocked':/mismatch/.test(why)?'mismatch':'fail'}},
 async pwSet(old,pw){try{const u=auth.currentUser;await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(mail(ACCT.pass()),old));await u.updatePassword(pw);return'ok'}catch(e){return pwCode(e)}},inApp:()=>/ Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|Threads|; wv\)/i.test(navigator.userAgent),linked:()=>!!(on&&auth.currentUser&&!auth.currentUser.isAnonymous),
 // 一定要在按下按鈕的當下直接開視窗，中間不能等待，否則 Safari 會擋
 async link(){if(!on)return'fail';const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});const u=auth.currentUser;try{if(u&&(u.isAnonymous||!ACCT.google())){await u.linkWithPopup(p);await u.getIdToken(true).catch(()=>{});return'ok'}own=true;await auth.signInWithPopup(p);return'signed'}catch(e){own=false;why=String(e&&e.code||e);if(/credential-already-in-use|email-already-in-use/.test(why)&&e.credential){cred=e.credential;return'exists'}return/closed|cancelled/.test(why)?'closed':/blocked/.test(why)?'blocked':'fail'}},
 // 改用 Google 帳號原有的進度；那邊若沒有存檔，就把目前的進度帶過去
 async use(){own=true;try{await leave();const u=(await auth.signInWithCredential(cred)).user,s=await wait(base.ref('saves/'+u.uid).once('value'),15000,'timeout').catch(()=>({exists:()=>true}));return{uid:u.uid,has:s.exists()}}catch(e){own=false;why=String(e&&e.code||e);return null}}};
// 先把登入元件載好：手機瀏覽器只允許「按下的瞬間」開視窗，臨時載入會太慢而被擋
// 圍剿仙王：伺服器時間、同場傷害
let skew=0;if(on)base.ref('.info/serverTimeOffset').on('value',s=>skew=s.val()||0);const evMap=s=>{const o={};s.forEach(c=>{const d=read(c.val());if(d)o[c.key]=d});return o};
window.ACCT.raid={skew:()=>skew,join(id,f){if(!on||!me)return()=>{};const q=base.ref('ev/'+id),h=q.on('value',s=>f(evMap(s)),()=>f(null));return()=>q.off('value',h)},get:async id=>{if(!on||!me)return null;try{return evMap(await wait(base.ref('ev/'+id).once('value'),9000,'slow'))}catch(e){return null}},put:(id,o)=>!on||!me?Promise.resolve():base.ref('ev/'+id+'/'+me.uid).set({j:JSON.stringify(o),t:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})};
// 收支明細：自己寫、自己和管理員看
window.ACCT.log={get:async()=>{if(!on||!me)return null;try{return read((await wait(base.ref('logs/'+me.uid).once('value'),8000,'slow')).val())}catch(e){return null}},set:async o=>{if(!on||!me)return true;try{await wait(base.ref('logs/'+me.uid).set({j:JSON.stringify(o),t:firebase.database.ServerValue.TIMESTAMP}),15000,'slow');return true}catch(e){return/permission/i.test(String(e&&(e.code||e.message)))}}};
// 接手：如果同一個帳號正在別的地方玩，先請那邊把最新進度存好，再讀存檔
window.ACCT.claim=async dev=>{if(!on||!me)return false;const o=base.ref('online/'+me.uid),q=base.ref('saves/'+me.uid);try{const [s,sv,of]=await wait(Promise.all([o.once('value'),q.child('t').once('value'),base.ref('.info/serverTimeOffset').once('value')]),5000,'slow');
  // 沒有別人在線，而且 90 秒內沒有存檔，就不用等
  if(!s.exists()&&!(sv.val()>Date.now()+(of.val()||0)-9e4))return false;
  return await new Promise(res=>{let t0,got=false;const h=q.on('value',s=>{const v=s.val(),t=v&&v.t;if(!got){got=true;t0=t;o.update({c:JSON.stringify({y:dev}),ct:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{})}else if(t!==t0)done(true)},()=>done(false)),k=setTimeout(()=>done(false),2200);function done(x){clearTimeout(k);q.off('value',h);res(x)}})}catch(e){return false}};
// 郵件與伺服器設定：只讀，寫入只有管理員可以（由資料庫規則把關）
window.ACCT.feed=f=>{if(!on||!me)return;const one=(k,p)=>base.ref(p).on('value',s=>{const o={};s.forEach(c=>{const d=read(c.val());if(d)o[c.key]=d});f(k,o)},()=>{});one('all','mail/all');one('me','mail/u/'+me.uid);base.ref('cfg').on('value',s=>f('cfg',read(s.val())||{}),()=>{})};
window.ACCT.warm=async()=>{if(!on)return'off';try{const d=auth._delegate||auth,r=d._popupRedirectResolver;if(r&&r._initialize){await r._initialize(d);return'ready'}return'none'}catch(e){return String(e&&e.code||e)}};
if(on)first.then(()=>setTimeout(()=>ACCT.warm(),1500)).catch(()=>{});
window.claude={use:async n=>{if(!on)return null;try{await login();return{db,user,room}[n]||null}catch(e){console.warn('連線失敗',e&&e.code);return null}}};
}
