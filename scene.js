// 3D 場景：主畫面（教堂庭院與葡萄樹）、戰鬥場、圖示快照
(function(g){
const T=THREE,{M,m,grp,at,S,B,Y,K,O,ext,tube,hero,MODELS}=MD,{wood,leafM,leafD,grapeM,stoneM,gold}=MD.mats;
const lights=(s,sh)=>{s.add(new T.HemisphereLight('#fff1e4','#8a7486',1.0));const d=new T.DirectionalLight('#ffe6c4',1.55);d.position.set(-5,8,7);if(sh){d.castShadow=true;d.shadow.mapSize.set(1024,1024);Object.assign(d.shadow.camera,{left:-7,right:7,top:8,bottom:-3,near:1,far:26});d.shadow.bias=-.0012;d.shadow.normalBias=.03}s.add(d,d.target);const b=new T.DirectionalLight('#9fb2ff',.4);b.position.set(5,3,-6);s.add(b);return d};
// ---- 圖示快照：把模型拍成小圖 ----
const pics={};let tr,ts,tc;
function pic(key,make){if(pics[key])return pics[key];try{
  if(!tr){tr=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});tr.setSize(168,168,false);tr.outputEncoding=T.sRGBEncoding;ts=new T.Scene();lights(ts);tc=new T.PerspectiveCamera(24,1,.1,50)}
  const o=make?make():MODELS[key]();const w=grp(o);w.rotation.set(.14,key in{sword:1,staff:1,cross:1,shield:1,harp:1,swords:1,axe:1,helmet:1,breast:1}?-.28:-.45,0);ts.add(w);w.updateMatrixWorld(true);
  const bx=new T.Box3().setFromObject(w),c=bx.getCenter(new T.Vector3()),z=bx.getSize(new T.Vector3());const d=Math.max(z.x,z.y)/2/Math.tan(.209)*1.06+z.z*.35;tc.position.set(c.x,c.y,c.z+d);tc.lookAt(c);
  tr.render(ts,tc);pics[key]=tr.domElement.toDataURL();ts.remove(w);
}catch(e){pics[key]='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}return pics[key]}
// 臉部特寫
const face=(key,L)=>pic('f_'+key,()=>{const h=hero(L).userData.head;h.position.set(0,0,0);return grp(h)});
function donePics(){if(tr){tr.dispose();tr.forceContextLoss&&tr.forceContextLoss();tr=null}}

let R,scene,cam,sun,cv,ok=false,mode='home',t0=0,home,arena,vineG,heroG,petG,churchG,friendG,rideG,motes,leaves=[],chopT=-1,chopCb,orbit=0,orbitTo=0,items3=[],shake=0,W=1,H=1,still=false;
const vineLvl={v:0};
function sky(a,b,c){const k=document.createElement('canvas');k.width=4;k.height=256;const x=k.getContext('2d'),q=x.createLinearGradient(0,0,0,256);q.addColorStop(0,a);q.addColorStop(.55,b);q.addColorStop(1,c);x.fillStyle=q;x.fillRect(0,0,4,256);const t=new T.CanvasTexture(k);t.encoding=T.sRGBEncoding;return t}
let skyH,skyB;
function leafCloud(n,f,size){const geo=ext('leafI',MD.leafShape,.03,0),out=[];[leafM,leafD,M('#86b545')].forEach((mt,j)=>{const im=new T.InstancedMesh(geo,mt,Math.ceil(n/3)),o=new T.Object3D();for(let i=0;i<im.count;i++){const p=f(i*3+j);o.position.set(...p);o.rotation.set(Math.random()*2-1,Math.random()*6.3,Math.random()*2-1);o.scale.setScalar(size*(.7+Math.random()*.6));o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=im.receiveShadow=true;out.push(im)});return out}
const R3=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
function buildVine(v){const q=new T.Group(),k=Math.min(1,.55+v*.04),bark=M('#6e4a35',{roughness:.95}),b2=M('#573725',{roughness:.95});
  q.add(m(tube('v1',[[-.1,0,.05],[.2,.5,0],[-.15,1.1,.1],[.18,1.75,-.05],[-.05,2.4,0],[.1,3,0]],.3,60),bark),m(tube('v2',[[.35,0,-.1],[-.1,.6,.22],[.28,1.2,-.1],[-.12,1.9,.18],[.2,2.6,0]],.17,60),b2));
  [[-.5,.3],[.55,.25],[.1,.6],[-.2,-.45],[.5,-.35]].forEach((p,i)=>q.add(m(tube('vr'+i,[[0,.35,0],[p[0]*.8,.12,p[1]*.8],[p[0]*1.7,-.05,p[1]*1.7]],.12,12),b2)));
  const br=[[-1.9,3.2,.2],[1.7,3.3,.1],[-1.1,3.9,-.4],[1,4,-.3],[.1,4.2,.3],[-.7,3,.9],[.9,2.9,.8]];
  br.forEach((p,i)=>q.add(m(tube('vb'+i,[[0,2.3,0],[p[0]*.45,2.75,p[2]*.5],[p[0],p[1],p[2]]],.1,16),bark)));
  const n=Math.round(330+280*k),fol=grp();leafCloud(n,()=>{const c=br[Math.floor(R3()*7)],a=R3()*6.28,u=R3()*2-1,r=.95*Math.cbrt(R3())*k+.15,s=Math.sqrt(1-u*u);return[c[0]*k+Math.cos(a)*s*r,c[1]+u*r*.62,c[2]+Math.sin(a)*s*r]},.36).forEach(x=>fol.add(x));
  const mt=v>=15?M('#e8b33c',{metalness:.4,roughness:.25,emissive:'#a86a10',emissiveIntensity:.35}):v>=8?M('#a83a6a',{roughness:.25}):grapeM;
  const spots=[[-1.6,2.75,.8],[-.85,2.55,1.05],[.95,2.45,1.1],[1.65,2.7,.7],[.3,2.95,1.2],[-2.1,3.1,.3],[2.05,3.15,.2],[-.3,3.45,1.15],[1.2,3.5,.9],[-1.3,3.6,.7]].slice(0,Math.min(10,4+Math.floor(v/2)));
  spots.forEach((p,i)=>{const b=at(MD.bunch(mt,5),[p[0]*k,p[1],p[2]*k],0,.95+(i%3)*.14);b.userData.ph=i;fol.add(b);q.userData['b'+i]=b});
  q.add(fol);q.userData.fol=fol;return q}
function buildHome(){home=new T.Group();
  home.add(at(m(G('gr',()=>new T.CircleGeometry(16,48)),M('#8fae4e',{roughness:1})),[0,0,-2],[-1.57,0,0]));
  // 石板路
  for(let i=0;i<15;i++)home.add(m(Y(.3+.1*(i%3),.32+.1*(i%3),.06,7),stoneM,[-2.4+i*.1+Math.sin(i*2)*.3,.02,-3.4+i*.52],[0,i,0]));
  // 遠山與葡萄園
  [['#b98aa0',-7,-13,5.5],['#a87a96',3,-15,7],['#c79aa4',9,-12,4.6],['#8f9f5c',-5,-10,3.2],['#86a052',6,-9.5,3.4]].forEach(a=>home.add(m(S(1,24,14),M(a[0],{roughness:1}),[a[1],-.8,a[2]],[0,0,0],[a[3]*1.35,a[3]*.62,a[3]*.6])));
  for(let r=0;r<4;r++)for(let i=0;i<7;i++)home.add(m(S(.2,8,6),r%2?leafD:leafM,[2.4+i*.55+r*.12,.18+r*.05,-3.4-r*.85],[0,i,0],[1.35,1.1,.8]));
  // 花與草
  const fl=['#f2c14e','#e87a8c','#ffffff','#b48be0'];for(let i=0;i<46;i++){const a=R3()*6.28,r=2.2+R3()*4,x=Math.cos(a)*r,z=Math.sin(a)*r*.7+.8;if(Math.abs(x+1.8)<.6&&z<1)continue;home.add(m(S(.055,7,5),M(fl[i%4]),[x,.13,z]),m(Y(.012,.012,.13,4),leafD,[x,.06,z]))}
  for(let i=0;i<9;i++)home.add(m(S(.16+R3()*.14,8,6),stoneM,[(R3()-.5)*8,.05,1.5+R3()*2.4],[R3(),R3(),0],[1.3,.7,1]));
  // 光束
  const ray=new T.MeshBasicMaterial({color:'#ffe9b0',transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide});for(let i=0;i<4;i++){const q=new T.Mesh(new T.PlaneGeometry(.7+i*.25,10),ray);q.position.set(-3+i*1.7,3.6,-2.6-i*.2);q.rotation.z=-.42;home.add(q)}
  const pt=new T.BufferGeometry(),ps=[];for(let i=0;i<60;i++)ps.push((R3()-.5)*8,R3()*4.6,(R3()-.5)*5+.6);pt.setAttribute('position',new T.Float32BufferAttribute(ps,3));motes=new T.Points(pt,new T.PointsMaterial({color:'#fff2b8',size:.05,transparent:true,opacity:.85,depthWrite:false}));home.add(motes);
  friendG=new T.Group();home.add(friendG);scene.add(home)}
const G=(k,f)=>f();
function swap(old,neu,pos,rot,s){if(old)home.remove(old);at(neu,pos,rot,s);home.add(neu);return neu}
const lookOf=i=>MD.LOOKS[i]||MD.LOOKS[0];
const API={pic,face,donePics,lookOf,get ok(){return ok},
init(c){cv=c;try{
  R=new T.WebGLRenderer({canvas:c,antialias:true});R.outputEncoding=T.sRGBEncoding;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();skyH=sky('#5a3a78','#e79a86','#ffdca2');scene.background=skyH;scene.fog=new T.Fog(MD.lin('#eeb79c'),16,40);cam=new T.PerspectiveCamera(32,1,.1,80);sun=lights(scene,true);buildHome();ok=true;
  still=matchMedia('(prefers-reduced-motion:reduce)').matches;new ResizeObserver(API.size).observe(c.parentElement);API.size();
  let dn=null;c.addEventListener('pointerdown',e=>{dn=[e.clientX,orbitTo];c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(dn)orbitTo=Math.max(-.75,Math.min(.75,dn[1]-(e.clientX-dn[0])*.006))});['pointerup','pointercancel'].forEach(k=>c.addEventListener(k,()=>dn=null));
  requestAnimationFrame(loop)}catch(e){console.warn(e);ok=false}return ok},
size(){if(!R)return;const b=cv.parentElement.getBoundingClientRect();W=Math.max(10,b.width);H=Math.max(10,b.height);R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()},
hero(i){if(!ok)return;heroG=swap(heroG,hero(lookOf(i),{item:'axe'}),[-.95,0,1.75],[0,.75,0],1.12)},
pet(id){if(!ok)return;petG=swap(petG,MODELS[id]?MODELS[id]():MODELS.lamb(),[-2.35,0,2],[0,.5,0],.92)},
vine(v){if(!ok||vineLvl.v===v)return;vineLvl.v=v;vineG=swap(vineG,buildVine(v),[1.05,0,.35],0,1.02)},
church(l){if(!ok||churchG&&churchG.userData.l===l)return;const c=MD.church(l);c.userData.l=l;churchG=swap(churchG,c,[-2.3,0,-6.2],[0,.3,0],1.36)},
friends(a){if(!ok)return;friendG.clear();a.slice(0,4).forEach((f,i)=>{const h=hero(lookOf(f.look),{item:'staff'});at(h,[[2.25,0,1.7],[.15,0,-1],[-2.75,0,-.4],[2.6,0,-.6]][i],[0,[-.6,.1,.6,-.3][i],0],.86);h.userData.ph=i*2;friendG.add(h)})},
chop(cb){if(!ok||still){cb&&cb();return}chopT=0;chopCb=cb},
// 座標轉成畫面位置，給飄字使用
where(x,y,z){const v=new T.Vector3(x,y,z).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H]},
dropAt:()=>API.where(.3,1.2,1.9),
battle(o){if(!ok)return;if(arena)scene.remove(arena.g);const a=arena={g:new T.Group(),f:[],an:[]},gc=['#93ac52','#b9a65a','#7fae86','#d7b276','#dcd6c8','#6f9b5a','#dfe6ee','#b8a58c'][o.land%8];
  a.g.position.x=60;a.g.add(m(new T.CylinderGeometry(3.3,2.7,.7,40),M(gc,{roughness:1}),[0,-.35,0]),m(new T.TorusGeometry(3.3,.12,10,48),stoneM,[0,0,0],[1.57,0,0]),m(new T.CylinderGeometry(26,26,.2,40),M(gc,{roughness:1}),[0,-1.6,-6]));
  for(let i=0;i<6;i++){const t=(i-2.5)*.42,x=Math.sin(t)*4.3,z=-Math.cos(t)*4;a.g.add(o.land%8===7||o.kind==='tower'?grp(m(Y(.3,.34,3,14),stoneM,[x,.5,z]),m(B(.85,.25,.85),stoneM,[x,2.05,z])):grp(m(Y(.09,.13,1.6,8),wood,[x,-.1,z]),m(S(.75,12,9),i%2?leafM:leafD,[x,1.1,z],[0,0,0],[1,1.2,1])))}
  const me=hero(lookOf(o.look),{item:'axe'});at(me,[-1.45,0,.3],[0,1.05,0],1.15);const fo=o.foeLook!=null?hero(lookOf(o.foeLook),{item:'staff'}):(MODELS[o.art]||MODELS.fox)();at(fo,[1.45,0,.3],[0,-.95,0],(o.boss?1.55:1.2)*(o.art==='giant'?.95:1));
  a.g.add(me,fo);a.f=[me,fo];if(MODELS[o.pet])a.g.add(a.pet=at(MODELS[o.pet](),[-2.25,0,-1],[0,.9,0],.8));
  (o.team||[]).forEach((id,i)=>{if(MD.HL[id])a.g.add(at(hero(MD.HL[id]),[-1.5+i*.85-.4,0,-1.9-(i%2)*.2],[0,.55,0],.78))});
  scene.add(a.g);skyB=skyB||{};const k=o.land%8;scene.background=skyB[k]||(skyB[k]=sky(...[['#4b7fb0','#a9d4dc','#fff0c4'],['#6a4a86','#e79a86','#ffdca2'],['#3f86a8','#a6dbd0','#f4f3cf'],['#b5653f','#eebb78','#fff0c0'],['#7f93b8','#d9dfe6','#fff6e0'],['#2f5f5a','#8dbb8f','#eaf0c0'],['#5f7fb4','#c7d9ef','#ffffff'],['#4a3560','#a0688a','#f3c092']][k]));mode='battle'},
act(ev){if(!arena)return;arena.an.push({...ev,t:0})},
spot:i=>{const f=arena&&arena.f[i];return f?API.where(60+f.position.x,2.1*f.scale.y*.85,.3):[W/2,H/2]},
endBattle(){mode='home';scene&&(scene.background=skyH);if(arena){scene.remove(arena.g);arena=null}},
shot:()=>{R.render(scene,cam)}};
const ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2;
let last=0;
function loop(ts){requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(.05,(ts-last)/1000||0);last=ts;const t=still?0:ts/1000;orbit+=(orbitTo-orbit)*.1;
  if(mode==='home'){sun.position.set(-5,8,7);sun.target.position.set(0,0,0);const n=W/H,d=n<1.05?12.2/Math.max(.74,n):11.8,a=orbit+Math.sin(t*.25)*.03;cam.position.set(Math.sin(a)*d,2.75,Math.cos(a)*d);cam.lookAt(0,1.86,0);
    if(heroG){const u=heroG.userData;u.body.scale.y=1+Math.sin(t*2.2)*.012;u.head.rotation.z=Math.sin(t*1.1)*.04;
      if(chopT>=0){chopT+=dt*2.9;const p=Math.min(1,chopT);u.aR.rotation.x=p<.45?-.8-ease(p/.45)*1.9:-2.7+ease((p-.45)/.55)*2.3;u.body.rotation.x=p>.45?.14*Math.sin((p-.45)/.55*3.14):-.08*p;heroG.rotation.y=.75+.5*Math.sin(p*3.14);
        if(p>.72&&chopCb){shake=1;for(let i=0;i<6;i++)if(leaves.length<40){const l=m(ext('leafI',MD.leafShape,.03,0),i%2?leafM:leafD,[1+(Math.random()-.5)*3,3.4+Math.random(),1+Math.random()*.6],[0,0,0],.2);l.userData.v=[(Math.random()-.5)*.8,-.9-Math.random()*.6,Math.random()*6];home.add(l);leaves.push(l)}const c=chopCb;chopCb=null;c()}
        if(p>=1){chopT=-1;u.aR.rotation.x=-.8;u.body.rotation.x=0;heroG.rotation.y=.75}}}
    if(vineG){shake*=.9;vineG.rotation.z=Math.sin(ts*.04)*.03*shake;const f=vineG.userData.fol;f.rotation.z=Math.sin(t*.8)*.008;for(let i=0;i<10;i++){const b=vineG.userData['b'+i];if(b)b.rotation.z=Math.sin(t*1.4+i)*.09+Math.sin(ts*.03+i)*.2*shake}}
    if(petG)alive(petG,t,0);friendG.children.forEach(h=>{h.userData.body.scale.y=1+Math.sin(t*2+h.userData.ph)*.012;h.userData.aL.rotation.z=-.45-Math.max(0,Math.sin(t*.9+h.userData.ph))*.6});
    leaves=leaves.filter(l=>{const v=l.userData.v;l.position.x+=v[0]*dt;l.position.y+=v[1]*dt;l.rotation.x+=dt*3;l.rotation.z+=dt*2;if(l.position.y<.05){home.remove(l);return false}return true});
    motes.rotation.y=t*.03;motes.position.y=Math.sin(t*.4)*.2;
  }else if(arena){sun.position.set(55,8,7);sun.target.position.set(60,0,0);const n=W/H,d=n<1.05?9.4/Math.max(.72,n):9;cam.position.set(60+Math.sin(orbit+Math.sin(t*.3)*.08)*d,2.7+.3*shake,Math.cos(orbit)*d);cam.lookAt(60,1.15,0);shake*=.86;
    const[a,b]=arena.f;a.position.x=-1.45;b.position.x=1.45;[a,b].forEach((f,i)=>{f.position.y=0;f.rotation.z=0;alive(f,t,i)});if(arena.pet)alive(arena.pet,t,2);
    arena.an=arena.an.filter(e=>{e.t+=dt*(e.sp||3.4);const p=Math.min(1,e.t),f=arena.f[e.i],o=arena.f[1-e.i],s=e.i?-1:1;
      if(e.k==='die'){o.rotation.z=-s*1.5*ease(p);o.position.y=.12*p;return true}
      if(e.k==='skill'){f.position.y=Math.sin(p*3.14)*.7;f.rotation.z=0;if(e.t2==='dmg'&&p>.5)o.position.x+=s*Math.sin((p-.5)*6.28)*.3;if(p>.5&&!e.b){e.b=1;shake=1.4}return p<1}
      if(e.k==='stun'){f.rotation.z=Math.sin(p*20)*.12;return p<1}
      f.position.x+=s*Math.sin(p*3.14)*1.35;const u=f.userData;if(u.aR&&u.hold)u.aR.rotation.x=-.8-Math.sin(p*3.14)*1.6;
      if(e.k==='miss')o.position.x+=s*Math.sin(p*3.14)*.7;else if(p>.45){o.position.x+=s*Math.sin((p-.45)/.55*3.14)*.25;o.rotation.z=-s*Math.sin((p-.45)/.55*3.14)*.16;if(!e.b){e.b=1;shake=e.c?1.5:.6}}return p<1})}
  R.render(scene,cam)}
function alive(o,t,i){const u=o.userData;if(u.wings)u.wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.25+Math.sin(t*7+i)*.4));if(u.float)o.position.y=.12+Math.sin(t*2+i)*.1;if(u.head){u.head.rotation.z=Math.sin(t*1.5+i)*.06;u.head.rotation.y=Math.sin(t*.7+i)*.12}if(u.body)u.body.scale.y=1+Math.sin(t*2.4+i)*.012;if(u.tail)u.tail.rotation.z=Math.sin(t*3)*.25}
g.SC=API;
})(this);
