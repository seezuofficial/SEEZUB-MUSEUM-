window.__fx={f:0,c:0,g:0};

// ===== 1: Gates =====
(()=>{
const cs=[0,1,2].map(k=>(XS[k]+XS[k+1])/2),D=[];
const lbl=(x,z,y)=>{const i=roomAt(x,z,y);return i>=0?names[i]:(x>22?'Stairwell':'Outside')};
const woodM=M(0x7a4a22),goldM=M(gold,0x302008);
function mk(cx,cz,ax,w,fy){
 const hw=w/2,h=7,g=new THREE.Group();g.position.set(cx,fy,cz);g.rotation.y=ax=='z'?Math.PI/2:0;sc.add(g);
 const p=[-1,1].map(s=>{
  const P=new THREE.Group();P.position.set(s*hw,h/2,0);P.userData.s=s;g.add(P);
  const L=new THREE.Mesh(new THREE.BoxGeometry(hw,h,.22),woodM);L.position.x=-s*hw/2;P.add(L);
  const H=new THREE.Mesh(new THREE.BoxGeometry(.1,1.2,.34),goldM);H.position.set(-s*(hw-.15),-1.5,0);P.add(H);
  const T=new THREE.Mesh(new THREE.BoxGeometry(hw-.2,.15,.26),goldM);T.position.set(-s*hw/2,h/2-.4,0);P.add(T);
  return P});
 const col=ax=='x'?{x0:cx-hw,x1:cx+hw,z0:cz-.25,z1:cz+.25}:{x0:cx-.25,x1:cx+.25,z0:cz-hw,z1:cz+hw};
 col.y0=fy;col.y1=fy+h;col.m=g;W.push(col);
 const sa=ax=='x'?[[cx,cz-3],[cx,cz+3]]:[[cx-3,cz],[cx+3,cz]];
 D.push({id:D.length,cx,cz,ax,w,fy,t:0,tg:0,p,col,a:lbl(sa[0][0],sa[0][1],fy),b:lbl(sa[1][0],sa[1][1],fy)})
}
for(let f=0;f<3;f++){const fy=f*FH;
 cs.forEach((c,k)=>{if(f==2&&k==1)return;mk(c,0,'x',4,fy)});
 [XS[1],XS[2]].forEach((x,k)=>[-10,10].forEach(z=>{if(f==2&&z==-10)return;mk(x,z,'z',4,fy)}));
 [-17,17].forEach(z=>mk(22,z,'z',4,fy));
 if(f==0)mk(cs[1],20,'x',5,fy)}
window.__fx.g=D.length;
const btn=document.createElement('button');btn.className='b';btn.style.cssText='position:fixed;right:10px;top:42%;z-index:4;display:none;padding:12px 14px;font-size:15px;line-height:1.3;box-shadow:0 0 14px #e8c06a';document.body.append(btn);
let cur2=null;
function toggle(d){
 if(d.tg){const al=d.ax=='x'?Math.abs(me.x-d.cx):Math.abs(me.z-d.cz),ac=d.ax=='x'?Math.abs(me.z-d.cz):Math.abs(me.x-d.cx);
  if(al<d.w/2+.6&&ac<1.2){toast('Darwaze se thoda hato 🚪');return}
  d.tg=0;d.col.y0=d.fy;d.col.y1=d.fy+7}
 else{d.tg=1;d.col.y0=1e9;d.col.y1=1e9+1}
 btn.dataset.k=''}
btn.onclick=()=>cur2&&toggle(cur2);
addEventListener('keydown',e=>{if(e.code=='KeyG'&&!mopen&&cur2&&e.target.tagName!='INPUT'&&e.target.tagName!='TEXTAREA')toggle(cur2)});
setInterval(()=>{let b=null,bd=3.8;
 if(mg&&!mopen)D.forEach(d=>{const k=Math.hypot(me.x-d.cx,me.z-d.cz);if(k<bd&&Math.abs(me.y-d.fy)<4){bd=k;b=d}});
 cur2=b;
 if(b){btn.style.display='block';const key=b.id+'_'+b.tg;if(btn.dataset.k!=key){btn.dataset.k=key;btn.innerHTML='🚪 '+(b.tg?'Close':'Open')+' gate<br><small>'+esc(b.a)+' ⇄ '+esc(b.b)+'</small>'}}
 else btn.style.display='none'},80);
(function an(){requestAnimationFrame(an);
 D.forEach(d=>{d.t+=(d.tg-d.t)*.1;if(Math.abs(d.tg-d.t)<.002)d.t=d.tg;d.p.forEach(p=>p.rotation.y=p.userData.s*Math.PI/2*d.t)})})();
function segHit2(ax,az,bx,bz,w){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const [p,q,lo,hi] of [[dx,ax,w.x0-.3,w.x1+.3],[dz,az,w.z0-.3,w.z1+.3]]){if(Math.abs(p)<1e-6){if(q<lo||q>hi)return false}else{let a=(lo-q)/p,b=(hi-q)/p;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}}return true}
setInterval(()=>{if(!mg)return;W.forEach(w=>{const mt=w.m&&w.m.material;if(!mt||!mt.userData||!mt.userData.fade)return;const hit=me.y>=w.y0-1&&me.y<w.y1&&segHit2(cam.position.x,cam.position.z,me.x,me.z,w);const tg=hit?.12:1;mt.opacity+=(tg-mt.opacity)*.35;mt.transparent=mt.opacity<.99;mt.depthWrite=!mt.transparent})},50);
})();

// ===== 2: Floor / Walls / Ceiling / Lights =====
(()=>{
try{
 sc.children.slice().forEach(o=>{if(!o.isMesh||!o.geometry)return;const t=o.geometry.type;
  if(t==='PlaneGeometry'&&Math.abs(Math.abs(o.rotation.x)-Math.PI/2)<.01)sc.remove(o);
  else if(t==='BoxGeometry'&&Math.abs(o.geometry.parameters.height-.3)<.001&&o.material.color&&o.material.color.getHex()===gold)sc.remove(o)});
 let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');
 x.fillStyle='#E8DCC8';x.fillRect(0,0,512,512);
 for(let i=0;i<60;i++){const px=rnd()*512,py=rnd()*512,r=40+rnd()*90,g=x.createRadialGradient(px,py,0,px,py,r),l=rnd()>.5;g.addColorStop(0,l?'rgba(255,248,235,.22)':'rgba(190,160,120,.14)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)}
 for(let i=0;i<16;i++){x.beginPath();let px=rnd()*512,py=rnd()*512;x.moveTo(px,py);for(let k=0;k<3;k++){x.bezierCurveTo(px+(rnd()-.5)*200,py+(rnd()-.5)*200,px+(rnd()-.5)*200,py+(rnd()-.5)*200,px=rnd()*512,py=rnd()*512)}x.strokeStyle='rgba('+(165+rnd()*20|0)+','+(125+rnd()*20|0)+','+(85+rnd()*20|0)+','+(.18+rnd()*.25)+')';x.lineWidth=.6+rnd()*1.6;x.stroke()}
 x.strokeStyle='#bfae92';x.lineWidth=3;x.strokeRect(0,0,512,512);
 const base=new THREE.CanvasTexture(cv);base.wrapS=base.wrapT=THREE.RepeatWrapping;base.anisotropy=4;
 const fl=[];
 sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.geometry.parameters.height-.06)<.001)fl.push(o)});
 fl.forEach(o=>{const p=o.geometry.parameters,t=base.clone();t.needsUpdate=true;t.repeat.set(p.width/4,p.depth/4);o.material.dispose();o.material=new THREE.MeshPhongMaterial({map:t,color:0xffffff,specular:0x666655,shininess:90})});
 window.__fx.f=fl.length;
}catch(e){alert('Floor error: '+e.message)}
try{
 const sk=new THREE.MeshLambertMaterial({color:0xC8A66D,emissive:0x2a1e08});
 W.forEach(w=>{const mt=w.m&&w.m.material;if(!mt||!mt.userData||!mt.userData.fade)return;
  mt.color.setHex(0xffffff);
  if(w.y1-w.y0<5)return;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w.x1-w.x0+.06,.35,w.z1-w.z0+.06),sk);
  b.position.set((w.x0+w.x1)/2,w.y0+.175,(w.z0+w.z1)/2);sc.add(b)});
}catch(e){alert('Wall error: '+e.message)}
try{
 const cm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x303030});let nc=0;
 sc.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.geometry.parameters.height-.4)<.001&&[9.8,19.8,29.8].some(y=>Math.abs(o.position.y-y)<.01)){const om=o.material;o.material=[om,om,om,cm,om,om];nc++}});
 window.__fx.c=nc;
 sc.traverse(o=>{if(o.isPointLight)o.color.setHex(0xffd9a0)});
 const dg=new THREE.CylinderGeometry(.32,.32,.05,16),rg=new THREE.CylinderGeometry(.42,.42,.04,16),rm=new THREE.MeshLambertMaterial({color:0xC8A66D,emissive:0x2a1e08}),DM=[];
 for(let i=0;i<18;i++){const r=RC(i),dm=new THREE.MeshBasicMaterial({color:0xffe2a8});DM[i]=dm;
  if(LAMP[i])LAMP[i].position.y=r.y+9.55;
  const nx=Math.max(2,Math.round(r.w/6));
  for(let a=0;a<nx;a++)for(let b=0;b<2;b++){
   const px=r.x-(r.w-3)/2+(r.w-3)*(a+.5)/nx,pz=r.z-(r.d-3)/2+(r.d-3)*(b+.5)/2;
   const d=new THREE.Mesh(dg,dm);d.position.set(px,r.y+9.56,pz);sc.add(d);
   const g=new THREE.Mesh(rg,rm);g.position.set(px,r.y+9.58,pz);sc.add(g)}}
 setInterval(()=>{for(let i=0;i<18;i++){const on=!LAMP[i]||LAMP[i].userData.on!==false;DM[i].color.setHex(on?0xffe2a8:0x554a3a)}},300);
}catch(e){alert('Ceiling error: '+e.message)}
})();

// ===== 3: Android TV (TV + Theatre) =====
(()=>{try{
const css=[
'#atv{position:fixed;left:0;top:0;width:960px;height:480px;transform-origin:0 0;display:none;flex-direction:column;background:#0b0f1a;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;pointer-events:none;touch-action:auto}',
'#atv.ctl{pointer-events:auto}',
'#atv.fs{left:0!important;top:0!important;width:100vw!important;height:100vh!important;transform:none!important;z-index:6;pointer-events:auto}',
'#atv .ab{height:34px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:15px;background:#05070d;color:#9fb4ff}',
'#atv .am{flex:1;min-height:0;display:flex;flex-direction:column;position:relative}',
'#atv .ar{height:46px;flex:none;display:flex;gap:8px;justify-content:center;align-items:center;background:#05070d}',
'#atv .hm{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 5%;gap:16px;background:linear-gradient(135deg,#0b0f1a,#1b2a5c)}',
'#atv .hi{font-size:26px;font-weight:700}',
'#atv .tl{display:flex;flex-wrap:wrap;gap:14px}',
'#atv .tile{width:132px;height:100px;border:0;border-radius:14px;background:rgba(255,255,255,.12);color:#fff;font:600 15px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}',
'#atv .tile span{font-size:34px}',
'#atv .bar{flex:none;display:flex;gap:6px;align-items:center;padding:6px 10px;background:#111830}',
'#atv .bar input{flex:1;margin:0;padding:8px;font-size:15px}',
'#atv .bar button,#atv .ar button{border:0;border-radius:8px;padding:7px 12px;background:#2c3e8f;color:#fff;font:600 14px system-ui}',
'#atv .fr{flex:1;min-height:0;position:relative;background:#000}',
'#atv iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}'
].join('\n');
const sty=document.createElement('style');sty.textContent=css;document.head.append(sty);

const ytId=u=>{u=(u||'').trim();let m;
 if(/^[\w-]{11}$/.test(u))return{v:u};
 if(m=u.match(/[?&]v=([\w-]{11})/))return{v:m[1]};
 if(m=u.match(/youtu\.be\/([\w-]{11})/))return{v:m[1]};
 if(m=u.match(/youtube\.com\/(?:live|embed|shorts)\/([\w-]{11})/))return{v:m[1]};
 if(m=u.match(/youtube\.com\/channel\/([\w-]+)/))return{c:m[1]};
 return null};
const APPS={
 yt:{n:'YouTube',ph:'YouTube video / live link paste karo',url:q=>{const p=ytId(q);if(!p){toast('YouTube link paste karo');return null}return p.v?'https://www.youtube.com/embed/'+p.v+'?autoplay=1&rel=0&playsinline=1':'https://www.youtube.com/embed/live_stream?channel='+p.c+'&autoplay=1'}},
 br:{n:'Browser',ph:'Website address (jaise wikipedia.org)',start:'https://en.m.wikipedia.org/',url:q=>/^https?:\/\//i.test(q)?q:/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q)?'https://'+q:'https://www.google.com/search?igu=1&q='+encodeURIComponent(q)},
 wk:{n:'Wikipedia',ph:'Kuch bhi search karo',start:'https://en.m.wikipedia.org/',url:q=>'https://en.m.wikipedia.org/w/index.php?search='+encodeURIComponent(q)},
 mp:{n:'Maps',ph:'Jagah ka naam',start:'https://maps.google.com/maps?output=embed&q=India',url:q=>'https://maps.google.com/maps?output=embed&q='+encodeURIComponent(q)}
};

let on=false,dev='tv',ctl=false,fs=false,real=false,app='home',st=null,prev=null;
const el=document.createElement('div');el.id='atv';
el.innerHTML='<div class="ab"><b>▶ Android TV</b><span id="atc"></span></div><div class="am" id="atm"></div><div class="ar"><button id="a_h">🏠 Home</button><button id="a_f">⛶ Full screen</button><button id="a_c">🎮 Camera wapas</button><button id="a_p">⏻ Off</button></div>';
R.domElement.after(el);
const $a=s=>el.querySelector(s);

const cv2=document.createElement('canvas');cv2.width=960;cv2.height=480;const tex=new THREE.CanvasTexture(cv2);
function paintTex(){const c=cv2.getContext('2d'),g=c.createLinearGradient(0,0,960,480);g.addColorStop(0,'#0b0f1a');g.addColorStop(1,'#1a2a5a');c.fillStyle=g;c.fillRect(0,0,960,480);c.fillStyle='#9fb4ff';c.font='bold 54px system-ui';c.textAlign='center';c.fillText('▶ Android TV',480,230);c.font='28px system-ui';c.fillStyle='#fff';c.fillText(new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),480,290);tex.needsUpdate=true}

function apply(){el.classList.toggle('ctl',ctl)}
function stopShare(){if(st){st.getTracks().forEach(t=>t.stop());st=null}}
function home(){
 stopShare();app='home';
 const T=[['yt','▶','YouTube'],['br','🌐','Browser'],['wk','📚','Wikipedia'],['mp','🗺','Maps'],['sh','🖥','Screen share']];
 if(dev=='cin')T.push(['lv','🎞','Video / Slideshow']);
 $a('#atm').innerHTML='<div class="hm"><div class="hi">Welcome ❤️</div><div class="tl">'+T.map(t=>'<button class="tile" data-a="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+'</button>').join('')+'</div></div>';
 $a('#atm').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>openApp(b.dataset.a))}
function openApp(k){
 if(k=='sh'){shareUI();return}
 if(k=='lv'){power(false);cineUI();return}
 stopShare();app=k;const a=APPS[k];
 $a('#atm').innerHTML='<div class="bar"><b>'+a.n+'</b><input id="atq" placeholder="'+esc(a.ph)+'"><button id="atg">▶ Go</button><button id="atn">↗</button></div><div class="fr"><iframe id="atf" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
 const q=$a('#atq'),f=$a('#atf');
 const go=()=>{const u=a.url(q.value.trim());if(u)f.src=u};
 $a('#atg').onclick=go;q.onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')go()};
 $a('#atn').onclick=()=>{const u=f.src&&f.src!='about:blank'?f.src:a.url(q.value.trim());if(u)window.open(u,'_blank')};
 if(a.start)f.src=a.start}
function shareUI(){
 app='sh';
 $a('#atm').innerHTML='<div class="bar"><b>Screen share</b><button id="s1">🖥 Start</button><button id="s2">⏹ Stop</button><button id="s3">🔊</button></div><div class="fr"><video id="atvid" autoplay playsinline muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000"></video><div id="atn2" style="position:absolute;left:0;right:0;top:38%;text-align:center;opacity:.7">Start dabao aur screen / window / tab chuno<br><small>(computer ke Chrome me chalta hai, phone/tablet me nahi)</small></div></div>';
 const v=$a('#atvid');
 if(st){v.srcObject=st;$a('#atn2').style.display='none'}
 $a('#s1').onclick=async()=>{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia){toast('Is browser me screen share nahi hai (computer Chrome me chalega)');return}
  try{st=await navigator.mediaDevices.getDisplayMedia({video:true,audio:true});v.srcObject=st;$a('#atn2').style.display='none';st.getVideoTracks()[0].onended=()=>{stopShare();if(app=='sh')shareUI()}}
  catch(e){toast('Screen share nahi hua: '+e.name)}};
 $a('#s2').onclick=()=>{stopShare();shareUI()};
 $a('#s3').onclick=()=>{v.muted=!v.muted;toast(v.muted?'🔇 mute':'🔊 awaaz on')}}

function power(v,d){
 if(d)dev=d;
 if(!v&&fs)setFs(false);
 on=v;const m=dev=='cin'?scr:tvScr;
 if(v){
  if(dev=='cin'&&m.material.map!==tex)prev={map:m.material.map,color:m.material.color.getHex()};
  paintTex();m.material.map=tex;m.material.color.setHex(0xffffff);m.material.needsUpdate=true;
 }else{
  [tvScr,scr].forEach(x=>{if(x&&x.material.map===tex){x.material.map=null;x.material.color.setHex(x===scr?0x222244:0x111122);x.material.needsUpdate=true}});
  if(prev){scr.material.map=prev.map;scr.material.color.setHex(prev.color);scr.material.needsUpdate=true;prev=null}
  stopShare();ctl=false;apply();el.style.display='none'}}
function setFs(v){
 fs=v;el.classList.toggle('fs',v);
 if(v){el.style.transform='none';ctl=true;apply();
  try{el.requestFullscreen&&el.requestFullscreen().then(()=>{real=true;try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}}
 else{try{if(document.fullscreenElement===el)document.exitFullscreen()}catch(e){}try{screen.orientation.unlock()}catch(e){}real=false}
 $a('#a_f').textContent=v?'⤡ Exit full screen':'⛶ Full screen'}
document.addEventListener('fullscreenchange',()=>{if(fs&&real&&!document.fullscreenElement)setFs(false)});

$a('#a_h').onclick=()=>{if(on)home()};
$a('#a_f').onclick=()=>setFs(!fs);
$a('#a_c').onclick=()=>{if(fs)setFs(false);ctl=false;apply()};
$a('#a_p').onclick=()=>power(false);

function enter(d){
 if(on&&dev!=d)power(false);
 if(!on){power(true,d);home();ctl=true;apply();toast('📺 Android TV chalu · screen touch karo, chalne par camera wapas milega')}
 else{ctl=!ctl;apply();toast(ctl?'🎮 TV control ON':'🎮 Camera control wapas')}}
X.tv=()=>enter('tv');X.cinema=()=>enter('cin');
O.forEach(o=>{if(o.type=='tv')o.label='📺 Android TV';if(o.type=='cinema')o.label='🎬 Theatre Android TV'});

// 3D -> screen quad mapping
const adj=m=>[m[4]*m[8]-m[5]*m[7],m[2]*m[7]-m[1]*m[8],m[1]*m[5]-m[2]*m[4],m[5]*m[6]-m[3]*m[8],m[0]*m[8]-m[2]*m[6],m[2]*m[3]-m[0]*m[5],m[3]*m[7]-m[4]*m[6],m[1]*m[6]-m[0]*m[7],m[0]*m[4]-m[1]*m[3]];
const mmm=(a,b)=>{const c=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=a[3*i+k]*b[3*k+j];c[3*i+j]=s}return c};
const mmv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const bas=p=>{const m=[p[0][0],p[1][0],p[2][0],p[0][1],p[1][1],p[2][1],1,1,1],v=mmv(adj(m),[p[3][0],p[3][1],1]);return mmm(m,[v[0],0,0,0,v[1],0,0,0,v[2]])};
function quad(w,h,a,b,c,d){
 const s=bas([[0,0],[w,0],[0,h],[w,h]]),t=bas([a,b,c,d]);const m=mmm(t,adj(s));
 for(let i=0;i<9;i++)m[i]/=m[8];
 return 'matrix3d('+[m[0],m[3],0,m[6],m[1],m[4],0,m[7],0,0,1,0,m[2],m[5],0,m[8]].join(',')+')'}
const V=new THREE.Vector3(),PT=[[-1,1],[1,1],[1,-1],[-1,-1]];
function sync(){
 if(!on||!mg){el.style.display='none';return}
 if(fs){el.style.display='flex';return}
 if(ctl&&(Math.abs(jx)+Math.abs(jz)>.3||K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight)){ctl=false;apply()}
 if(roomAt(me.x,me.z,me.y)!==(dev=='cin'?12:0)){el.style.display='none';return}
 const m=dev=='cin'?scr:tvScr,hw=dev=='cin'?6.5:2,hh=dev=='cin'?3.25:1,z=dev=='cin'?.02:.03;
 m.updateMatrixWorld(true);
 const q=[];
 for(const [sx,sy] of PT){V.set(sx*hw,sy*hh,z);m.localToWorld(V);
  if(V.clone().applyMatrix4(cam.matrixWorldInverse).z>-.3){el.style.display='none';return}
  V.project(cam);q.push([(V.x*.5+.5)*innerWidth,(-V.y*.5+.5)*innerHeight])}
 let A=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];A+=a[0]*b[1]-b[0]*a[1]}
 if(A<2000){el.style.display='none';return}
 el.style.display='flex';
 el.style.transform=quad(960,480,q[0],q[1],q[3],q[2])}
const _r=R.render.bind(R);R.render=(a,b)=>{_r(a,b);try{sync()}catch(e){}};
setInterval(()=>{if(!on)return;const c=$a('#atc');if(c)c.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});if(!tex.userT||Date.now()-tex.userT>20000){tex.userT=Date.now();paintTex()}},1000);
}catch(e){alert('Android TV error: '+e.message)}})();

// ===== Check message (Enter Museum dabane ke baad) =====
$('#go').addEventListener('click',()=>setTimeout(()=>toast('Gates '+window.__fx.g+' · Floor '+window.__fx.f+' · Ceil '+window.__fx.c),700));
// ===== Fix: deewarein white, lights wapas normal =====
(()=>{try{
 wm.color.setHex(0xffffff);
 sc.traverse(o=>{
  if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&o.material&&!Array.isArray(o.material)&&o.material.color){
   const h=o.material.color.getHex();
   if(h===0xf3e6e0||h===0xf0e0d0)o.material.color.setHex(0xffffff)}
  if(o.isAmbientLight){o.color.setHex(0xfff4e6);o.intensity=.45}
  if(o.isHemisphereLight){o.color.setHex(0xfff0e0);o.groundColor.setHex(0x403060);o.intensity=.5}
  if(o.isDirectionalLight)o.intensity=.4;
  if(o.isPointLight)o.intensity=.8;
 });
}catch(e){alert('White fix error: '+e.message)}})();
// ===== WALL COLOR (sirf yahin badalna hai) =====
(()=>{try{
const WALL=0xffffff;          // sab deewaron ka default rang
const ROOM={                  // kisi room ka alag rang chahiye to // hatao
 // 0:0xfbeaf0,   // Living Room
 // 6:0xe8f0fb,   // Master Bedroom
 // 7:0xffe8f0,   // Love Letter Room
};
let n=0;
W.forEach(w=>{const mt=w.m&&w.m.material;if(!mt||!mt.userData||!mt.userData.fade)return;
 const cx=(w.x0+w.x1)/2,cz=(w.z0+w.z1)/2,hz=(w.x1-w.x0)>(w.z1-w.z0);
 const pts=hz?[[cx,cz-1.2],[cx,cz+1.2]]:[[cx-1.2,cz],[cx+1.2,cz]];
 let c=WALL;
 for(const [px,pz] of pts){const i=roomAt(px,pz,w.y0+1);if(i>=0&&ROOM[i]!=null){c=ROOM[i];break}}
 mt.color.setHex(c);n++});
$('#go').addEventListener('click',()=>setTimeout(()=>toast('Walls recolored: '+n),1200));
}catch(e){alert('Wall color error: '+e.message)}})();
// ===== Cinema/TV: camera screen ki taraf + full screen fallback =====
(()=>{try{
 const wrap=(k,m)=>{const f=X[k];X[k]=o=>{
  const mp=m().material.map,was=!!(mp&&mp.image&&mp.image.width===960&&mp.image.height===480);
  f(o);
  if(!was){yaw=Math.PI/2;pitch=.3;dist=7;
   setTimeout(()=>{const a=document.getElementById('atv');
    if(a&&!a.classList.contains('fs')&&a.style.display==='none'){a.querySelector('#a_f').click();toast('Screen frame me nahi aayi, isliye full screen kiya')}},900)}}};
 wrap('cinema',()=>scr);wrap('tv',()=>tvScr);
}catch(e){alert('Cinema fix error: '+e.message)}})();