// 連線層：用 Firebase 匿名登入與即時資料庫，提供遊戲需要的 db、user、room
window.OPEN_WEB=true;
{
const cfg=window.FIREBASE_CONFIG||{},on=!!(cfg.apiKey&&cfg.databaseURL&&window.firebase);let auth,base,me=null,cred=null;
if(on){firebase.initializeApp(cfg);auth=firebase.auth();base=firebase.database();if(window.EMU){auth.useEmulator(EMU.auth);base.useEmulator('localhost',EMU.db)}}
const first=on&&new Promise(r=>{const u=auth.onAuthStateChanged(x=>{u();r(x)})});
const login=async()=>{if(me)return me;me=auth.currentUser||await first||auth.currentUser||(await auth.signInAnonymously()).user;return me};
const bad=e=>({code:/permission/i.test(String(e&&(e.code||e.message)))?'invalid_argument':'unavailable',message:String(e)});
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
window.ACCT={linked:()=>!!(on&&auth.currentUser&&!auth.currentUser.isAnonymous),
 async link(){try{await auth.currentUser.linkWithPopup(new firebase.auth.GoogleAuthProvider());return'ok'}catch(e){if(e.code==='auth/credential-already-in-use'&&e.credential){cred=e.credential;return'exists'}return/closed|cancelled/.test(e.code||'')?'closed':'fail'}},
 async use(){try{if(mine){await mine.onDisconnect().cancel();await mine.remove()}await auth.signInWithCredential(cred);return true}catch(e){return false}}};
window.claude={use:async n=>{if(!on)return null;try{await login();return{db,user,room}[n]||null}catch(e){console.warn('連線失敗',e&&e.code);return null}}};
}
