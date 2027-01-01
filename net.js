// 連線層：用 Firebase 登入（Google 或訪客）與即時資料庫，提供遊戲需要的 db、user、room
window.OPEN_WEB=true;
// LINE 內建瀏覽器不能登入 Google，直接改用外部瀏覽器開啟
if(/ Line\//i.test(navigator.userAgent)&&!/openExternalBrowser=1/.test(location.search))location.replace(location.pathname+'?openExternalBrowser=1');
{
const cfg=window.FIREBASE_CONFIG||{},on=!!(cfg.apiKey&&cfg.databaseURL&&window.firebase);let auth,base,me=null,cred=null,why='';
if(on){firebase.initializeApp(cfg);auth=firebase.auth();base=firebase.database();if(window.EMU){auth.useEmulator(EMU.auth);base.useEmulator('localhost',EMU.db)}}
const first=on&&new Promise(r=>{const u=auth.onAuthStateChanged(x=>{u();r(x)})});
const wait=(p,ms,c)=>Promise.race([p,new Promise((_,x)=>setTimeout(()=>x({code:c}),ms))]);
let going=null;
const login=()=>me?Promise.resolve(me):going||(going=(async()=>{try{await wait(first,25000,'storage-blocked');me=auth.currentUser||(await wait(auth.signInAnonymously(),25000,'login-timeout')).user;why='';return me}catch(e){why=String(e&&e.code||e);throw e}finally{going=null}})());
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
const room={presence:async d=>{lastP=JSON.stringify(d);if(!mine){mine=base.ref('online/'+me.uid);base.ref('.info/connected').on('value',s=>{if(s.val()){mine.onDisconnect().remove().catch(()=>{});mine.set({p:lastP}).catch(()=>{})}})}else await mine.update({p:lastP})},
 onPeers(f){base.ref('online').on('value',s=>{const peers=[];s.forEach(c=>{let p={};try{p=JSON.parse(c.val().p)||{}}catch(e){}peers.push({peer:c.key,by:c.key,kind:'viewer',isMe:c.key===me.uid,presence:p})});f({peers})},()=>{})},
 emit:async(_,d)=>{if(mine)await mine.update({c:JSON.stringify(d),ct:firebase.database.ServerValue.TIMESTAMP})},
 on(_,f){const seen={};let ready=false;setTimeout(()=>ready=true,3000);const h=c=>{const v=c.val()||{};if(v.ct&&seen[c.key]!==v.ct){seen[c.key]=v.ct;if(ready&&v.c)try{f({isMe:c.key===me.uid,data:JSON.parse(v.c)})}catch(e){}}};base.ref('online').on('child_added',h,()=>{});base.ref('online').on('child_changed',h,()=>{})}};
window.ACCT={get why(){return why},email:()=>auth&&auth.currentUser&&auth.currentUser.email||'',inApp:()=>/ Line\/|FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|Threads|; wv\)/i.test(navigator.userAgent),linked:()=>!!(on&&auth.currentUser&&!auth.currentUser.isAnonymous),
 // 一定要在按下按鈕的當下直接開視窗，中間不能等待，否則 Safari 會擋
 async link(){if(!on)return'fail';const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});const u=auth.currentUser;try{if(u&&u.isAnonymous){await u.linkWithPopup(p);await u.getIdToken(true).catch(()=>{});return'ok'}await auth.signInWithPopup(p);return'signed'}catch(e){why=String(e&&e.code||e);if(/credential-already-in-use|email-already-in-use/.test(why)&&e.credential){cred=e.credential;return'exists'}return/closed|cancelled/.test(why)?'closed':/blocked/.test(why)?'blocked':'fail'}},
 // 改用 Google 帳號原有的進度；那邊若沒有存檔，就把目前的進度帶過去
 async use(){try{const old=me&&me.uid;if(old){if(mine){await mine.onDisconnect().cancel().catch(()=>{});await mine.remove().catch(()=>{})}await base.ref('players/'+old).remove().catch(()=>{})}const u=(await auth.signInWithCredential(cred)).user,s=await base.ref('saves/'+u.uid).once('value');return{uid:u.uid,has:s.exists()}}catch(e){why=String(e&&e.code||e);return null}}};
// 先把登入元件載好：手機瀏覽器只允許「按下的瞬間」開視窗，臨時載入會太慢而被擋
window.ACCT.warm=async()=>{if(!on)return'off';try{const d=auth._delegate||auth,r=d._popupRedirectResolver;if(r&&r._initialize){await r._initialize(d);return'ready'}return'none'}catch(e){return String(e&&e.code||e)}};
if(on)first.then(()=>setTimeout(()=>ACCT.warm(),1500)).catch(()=>{});
window.claude={use:async n=>{if(!on)return null;try{await login();return{db,user,room}[n]||null}catch(e){console.warn('連線失敗',e&&e.code);return null}}};
}
