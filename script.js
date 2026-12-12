/* EDIT GUIDE (Acode me Ctrl+F / search karke section dhundo)
// ---------- three setup
// ---------- world: 4-floor luxury house (ground, floor 1, floor 2, rooftop)
// ---------- avatars
// ---------- objects (every one is interactive)
// ---------- house activities
// ---------- modal
// ---------- interact
// ---------- network (BroadcastChannel: real cross-tab sync)
// ---------- controls
// ---------- loop

Tips:
- Room ke naam: 'names' array (// ---------- world section)
- Furniture add: F(roomIndex,'type',dx,dz,color,rotation)
- Naya interactive object: add(room,dx,dz,'type','label') + X.type=()=>{...} handlers
- Colors: 0xRRGGBB, rooms ke floor colors: 'rc' array
- Messages/quotes: FL (flowers), TQ (truth or dare)
- App ke andar: Menu → ✏️ Edit everything (naam, colors, texts; export/import config)
*/
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const S={get(k,d){try{return JSON.parse(localStorage.getItem('fmm_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('fmm_'+k,JSON.stringify(v));return true}catch{alert('Storage full — purani photos delete karo');return false}}};
const uid=()=>Math.random().toString(36).slice(2,9),today=()=>new Date().toISOString().slice(0,10);
const RW=24;
const cols=[0xf5e6d0,0xe8d5e8,0xd9c9a8,0xc9a77c,0xffd6e0,0xc8d0ff,0x2a2050,0x2f5a3a,0x3a1a3a,0x10103a],rx=i=>i*RW;
// ---------- three setup
const R=new THREE.WebGLRenderer({antialias:true});let Q=S.get('q',1.5);R.setPixelRatio(Math.min(devicePixelRatio,Q));R.setSize(innerWidth,innerHeight);document.body.prepend(R.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color(0x12163a);sc.fog=new THREE.Fog(0x12163a,18,55);
const cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);
sc.add(new THREE.AmbientLight(0xc8b6ff,.7));const dl=new THREE.DirectionalLight(0xffd9a0,.6);dl.position.set(5,10,5);sc.add(dl);
const M=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0});
const box=(w,h,d,c,x,y,z,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c,e));m.position.set(x,y,z);sc.add(m);return m};
const cyl=(r,h,c,x,y,z,e,r2)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r2??r,r,h,14),M(c,e));m.position.set(x,y,z);sc.add(m);return m};
const sph=(r,c,x,y,z,e)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),M(c,e));m.position.set(x,y,z);sc.add(m);return m};
function tsp(t,o={}){const{size=64,color='#e8c06a',w=512,h=128,sh=1.2}=o,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.font=`bold ${size}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.shadowColor='#000';x.shadowBlur=8;x.fillText(t,w/2,h/2);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));s.scale.set(sh*w/h,sh,1);return s}
// ---------- world: 4-floor luxury house (ground, floor 1, floor 2, rooftop)
const gold=0xe8c06a,FH=10,XS=[-30,-12.7,4.6,22],gz=46,ph=()=>S.get('photos',{});
const names=['Living Room','Grand Entrance','Dining Room','Kitchen','Anime Library','Couple Photo Gallery','Master Bedroom','Love Letter Room','Bathroom','Walk-in Closet','Personal Diary Room','Memory Timeline','Private Cinema','Game Room','Music Room','Gym','Secret Memory Room','Lounge & Bar','Romantic Garden (Rooftop)','Dream Universe (Rooftop)'];
const rc=[0x8a5a3a,0xf3e9d8,0x6a3a2a,0xeeeeee,0xb08a5a,0xe8d5e8,0xc9a0b8,0xffd6e0,0x9ad0d8,0xd8c0e0,0xc9a77c,0xc8d0ff,0x2a2050,0x3a3a6a,0x5a3a6a,0x4a5a4a,0x3a1a3a,0x5a2a2a,0x2f5a3a,0x10103a];
const CFG=S.get('cfg',{});(CFG.names||[]).forEach((n,i)=>{if(n)names[i]=n});(CFG.rc||[]).forEach((c,i)=>{if(c)rc[i]=parseInt(c.slice(1),16)});const TITLE=CFG.title||'FOREVER MEMORY MUSEUM';
const RC=i=>{if(i>17){const a=i==18;return{x0:a?-30:-3,x1:a?-3:22,z0:-20,z1:20,y:30,x:a?-16.5:9.5,z:0,w:a?27:25,d:40}}const f=i/6|0,k=i%6,row=k<3?1:0,c=k%3,x0=XS[c],x1=XS[c+1],z0=row?0:-20,z1=row?20:0;return{x0,x1,z0,z1,y:f*FH,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:20}};
const SF=[],W=[],LAMP=[];let tvScr=null,rainM=null;
function gy(x,z,yn){let b=0;for(const s of SF)if(x>=s.x0&&x<=s.x1&&z>=s.z0&&z<=s.z1){const y=s.ax?s.y0+(s.y1-s.y0)*(z-s.z0)/(s.z1-s.z0):s.y0;if(y<=yn+1.3&&y>b)b=y}return b}
function roomAt(x,z,y){for(let i=0;i<20;i++){const r=RC(i);if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1&&Math.abs(y-r.y)<2.5)return i}return-1}
function collide(){for(const w of W){if((w.lock&&unlocked)||me.y<w.y0-1||me.y>w.y1-.5)continue;const cx=Math.max(w.x0,Math.min(me.x,w.x1)),cz=Math.max(w.z0,Math.min(me.z,w.z1)),dx=me.x-cx,dz=me.z-cz,d=Math.hypot(dx,dz);if(d<.5){if(d>1e-4){me.x=cx+dx/d*.5;me.z=cz+dz/d*.5}else me.x=w.x0-.5}}}
const wm=new THREE.MeshLambertMaterial({color:0xf3e6e0}),gm=new THREE.MeshLambertMaterial({color:0xc8d8ff,transparent:true,opacity:.2,depthWrite:false});
function wall(x0,x1,z0,z1,fy,h,mat,lock){const mt=mat||wm.clone();if(!mat)mt.userData.fade=1;const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),mt);m.position.set((x0+x1)/2,fy+h/2,(z0+z1)/2);sc.add(m);const o={x0,x1,z0,z1,y0:fy,y1:fy+h,lock,m};W.push(o);return o}
const seg=(h,c,a,b,fy,ht,mat)=>h?wall(a,b,c-.25,c+.25,fy,ht,mat):wall(c-.25,c+.25,a,b,fy,ht,mat);
function line(h,c,a,b,fy,gaps,mat){let p=a;[...(gaps||[]),[b,b]].forEach(([g0,g1])=>{if(g0>p)seg(h,c,p,g0,fy,10,mat);if(g1>g0){const m=(g0+g1)/2;box(h?g1-g0:.5,3,h?.5:g1-g0,0xf3e6e0,h?m:c,fy+8.5,h?c:m);box(h?g1-g0:.6,.25,h?.6:g1-g0,gold,h?m:c,fy+7,h?c:m,0x302008)}p=g1})}
function slab(x0,x1,z0,z1,y,c){box(x1-x0,.4,z1-z0,c,(x0+x1)/2,y-.2,(z0+z1)/2);SF.push({x0,x1,z0,z1,y0:y,y1:y})}
// ground, courtyard, floors, walls
box(300,.2,300,0x3f7a4f,0,-.15,0);box(60,.2,40,0x5a4a3a,0,-.1,0);
for(let f=0;f<3;f++){const fy=f*FH,cs=[0,1,2].map(k=>(XS[k]+XS[k+1])/2);
 line(1,0,-30,22,fy,cs.map(c=>[c-2,c+2]));[XS[1],XS[2]].forEach(x=>line(0,x,-20,20,fy,[[-12,-8],[8,12]]));
 line(1,-20,-30,30,fy);line(1,20,-30,30,fy,f?[]:[[cs[1]-2.5,cs[1]+2.5]],gm);line(0,-30,-20,20,fy);line(0,30,-20,20,fy);line(0,22,-20,20,fy,[[-19,-15],[15,19]])}
[10,20,30].forEach(y=>{slab(-30,22,-20,20,y,0x4a3a60);slab(22,30,14,20,y,0x4a3a60);slab(22,30,-20,-14,y,0x4a3a60)});
[[1,-20,-30,30],[1,20,-30,30],[0,-30,-20,20],[0,30,-20,20]].forEach(([h,c,a,b])=>seg(h,c,a,b,30,1.4));
const locks=[[-6.05,-2.05,-.25,.25],[-12.95,-12.45,-12,-8],[4.35,4.85,-12,-8]].map(([a,b,c,d])=>wall(a,b,c,d,20,6,new THREE.MeshLambertMaterial({color:0x6a1a3a,emissive:0x200510}),1));
// stairs (real walkable ramps)
[[22,26,-14,14,0,10],[26,30,14,-14,10,20],[22,26,-14,14,20,30]].forEach(([x0,x1,za,zb,y0,y1])=>{const up=za<zb;SF.push({x0,x1,z0:-14,z1:14,y0:up?y0:y1,y1:up?y1:y0,ax:1});
 for(let j=0;j<14;j++){const y=y0+(y1-y0)*(j+1)/14;box(x1-x0,.3,2,0xe8d5b0,(x0+x1)/2,y-.15,za+(zb-za)*(j+.5)/14)}
 const r=box(x1-x0,.4,Math.hypot(28,10),0x6a4a3a,(x0+x1)/2,(y0+y1)/2-.35,0);r.rotation.x=(up?-1:1)*Math.atan2(10,28);box(.15,1.2,28,gold,x0+.1,(y0+y1)/2+.6,0,0x302008).rotation.x=(up?-1:1)*Math.atan2(10,28)});
// rooms: floors, lamps, labels
for(let i=0;i<20;i++){const r=RC(i);box(r.w-.5,.06,r.d-.5,rc[i],r.x,r.y+.03,r.z);if(i<18)LAMP[i]=box(r.w*.35,.12,r.d*.25,0xfff2d0,r.x,r.y+9.8,r.z,0xffe0a0);const t=tsp(names[i],{size:46,sh:.9,w:640});t.position.set(r.x,r.y+8.6,i>17?-18:r.z);sc.add(t)}
sc.add(new THREE.HemisphereLight(0xfff0e0,0x403060,.8));[0,10,20,30].forEach(y=>{const L=new THREE.PointLight(0xffe0b0,1,70);L.position.set(-4,y+8,0);sc.add(L)});
// front door, courtyard, gate
const sg=tsp(TITLE+' ❤',{size:58,sh:1.6,w:900,h:128});sg.position.set(-4.05,8.4,20.8);sc.add(sg);
[-7,-1.1].forEach(x=>{cyl(.45,9,0xfff6e9,x,4.5,20.6);cyl(.6,.4,gold,x,9.1,20.6,0x302008)});
box(5,.04,26,0xe8dcc0,-4.05,.02,33);
[[-12,32],[8,32],[-12,40],[8,40]].forEach(([x,z])=>{cyl(.25,3,0x5a3a2a,x,1.5,z);[0,1,2].forEach(j=>sph(1.3-j*.2,0xffb7d5,x+(j-1)*.6,3.4+j*.5,z+(j%2?.4:-.3),0x301020))});
[[-8,28],[-.2,28],[-8,38],[-.2,38]].forEach(([x,z])=>{cyl(.08,3.2,0x333344,x,1.6,z);sph(.28,0xffe9a0,x,3.3,z,0xffc040)});
cyl(2.6,.8,0x9ab0c0,-4.05,.4,31);cyl(.4,2.2,0x9ab0c0,-4.05,1.5,31);const fw=sph(.5,0x80c8ff,-4.05,2.9,31,0x2060a0);
box(25.5,1.8,.5,0xf0e0d0,-17.25,.9,gz);box(25.5,1.8,.5,0xf0e0d0,17.25,.9,gz);wall(-30,-4.5,gz-.3,gz+.3,0,2,wm);wall(4.5,30,gz-.3,gz+.3,0,2,wm);
const GG=new THREE.Group();GG.position.set(-.05,0,gz);GG.rotation.y=Math.PI/2;sc.add(GG);
const gm1=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);GG.add(m);return m};
[3.9,-3.9].forEach(z=>{gm1(new THREE.BoxGeometry(1.4,7.5,1.4),M(0xfff6e9),0,3.75,z);gm1(new THREE.SphereGeometry(.35,10,8),M(0xffe9a0,0xffc040),0,8.2,z)});
const leaves=[1,-1].map(s=>{const l=new THREE.Group();l.position.set(0,0,s*3.1);l.userData.s=-s;GG.add(l);for(let k=0;k<7;k++){const z=-s*(.2+k*.42),b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,6,8),M(gold,0x302008));b.position.set(0,3,z);l.add(b);const t=new THREE.Mesh(new THREE.ConeGeometry(.1,.3,6),M(gold,0x504010));t.position.set(0,6.15,z);l.add(t)}[.3,5.8].forEach(y=>{const r=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,3),M(gold,0x302008));r.position.set(0,y,-s*1.5);l.add(r)});return l});
gm1(new THREE.TorusGeometry(3.9,.2,10,32,Math.PI),M(gold,0x403010),0,7.4,0).rotation.y=Math.PI/2;
const gs=tsp(TITLE,{size:58,sh:1.6,w:900,h:128});sc.add(gs);gs.position.set(0,9,gz);
// furniture
function F(i,t,dx,dz,c,ry){const r=RC(i),G=new THREE.Group();G.position.set(r.x+dx,r.y,r.z+dz);G.rotation.y=ry||0;sc.add(G);c=c||0x8a5a3a;
 const b=(w,h,d,col,x,y,z,e)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(col,e));m.position.set(x,y,z);G.add(m);return m},
 cl=(rd,h,col,x,y,z,e,r2)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r2??rd,rd,h,12),M(col,e));m.position.set(x,y,z);G.add(m);return m},
 sp=(rd,col,x,y,z,e)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(rd,10,8),M(col,e));m.position.set(x,y,z);G.add(m);return m};
 const FT={sofa(){b(3,.6,1.2,c,0,.4,0);b(3,1,.3,c,0,.9,-.5);b(.3,.8,1.2,c,-1.5,.6,0);b(.3,.8,1.2,c,1.5,.6,0)},
 bed(){b(3,.5,4,0x6a4a3a,0,.3,0);b(2.8,.4,3.4,0xfff0f5,0,.7,.2);b(1,.25,.6,0xffb7d5,-.7,1,-1.4);b(1,.25,.6,0xffb7d5,.7,1,-1.4);b(3.2,2.4,.3,0x6a4a3a,0,1.5,-2)},
 table(){b(3.4,.2,1.8,c,0,1,0);[[-1.5,.7],[1.5,.7],[-1.5,-.7],[1.5,-.7]].forEach(([x,z])=>b(.2,1,.2,c,x,.5,z));sp(.1,0xffd070,0,1.3,0,0xffa030)},
 chair(){b(.9,.15,.9,c,0,.6,0);b(.9,1,.15,c,0,1.15,-.4);[[-.35,.35],[.35,.35],[-.35,-.35],[.35,-.35]].forEach(([x,z])=>b(.1,.6,.1,0x333333,x,.3,z))},
 tv(){b(4.4,2.4,.2,0x111111,0,2.6,0);tvScr=b(4,2,.05,0x111122,0,2.6,.13);b(4.6,.8,.8,0x442a1a,0,.4,0)},
 counter(){b(5,1,1.2,0xf0f0f0,0,.5,0);b(5.1,.1,1.3,0x555566,0,1.05,0)},
 fridge(){b(1.5,3.4,1.3,0xdddddd,0,1.7,0);b(.08,1.2,.08,0x666666,.6,2,.7)},
 stove(){b(2,1.1,1.4,0x333333,0,.55,0);b(1.6,.05,1,0xff4400,0,1.12,0,0x601000)},
 coffee(){b(.8,1,.7,0x222222,0,1.5,0)},
 shelf(){b(5,5.5,.9,0x6b4a2a,0,2.75,0);for(let j=0;j<5;j++)for(let k=0;k<6;k++)b(.55,.7,.6,[0xff8aa8,0x8ac0ff,0xffd36a,0xa89aff][(j+k)%4],-2.1+k*.8,.8+j*1,.1)},
 wardrobe(){b(3,5,1.1,0x8a6a4a,0,2.5,0);b(.08,3.8,.06,gold,-.1,2.5,.58);b(.08,3.8,.06,gold,.1,2.5,.58)},
 mirror(){b(1.9,3.5,.15,gold,0,2.2,0);b(1.6,3.1,.05,0xcfe8ff,0,2.2,.1,0x405060)},
 desk(){b(3.6,.2,1.6,0x7a4a22,0,1.1,0);b(.2,1.1,1.4,0x7a4a22,-1.7,.55,0);b(.2,1.1,1.4,0x7a4a22,1.7,.55,0);b(.9,.1,.7,0xfff0e0,0,1.25,0,0x302020)},
 tub(){b(3.2,.9,1.7,0xffffff,0,.45,0);b(2.8,.1,1.3,0x80c8ff,0,.92,0,0x2060a0)},
 shower(){const s=b(2,3.4,2,0xaad8ff,0,1.7,0,0x103050);s.material.transparent=true;s.material.opacity=.25;rainM=b(.15,3.2,.15,0x80c8ff,0,1.7,0,0x2060a0);rainM.visible=false},
 toilet(){b(.8,.6,1.1,0xffffff,0,.3,0);b(.8,1,.3,0xffffff,0,.9,-.5)},
 cseat(){b(1.3,.7,1.3,0x802050,0,.4,0);b(1.3,1,.3,0x802050,0,.9,-.5)},
 arcade(){b(1.4,3,1.2,0x2a1a5a,0,1.5,0);b(1.1,1,.05,0x44ffaa,0,2.2,.62,0x20a060)},
 pool(){b(4.4,.9,2.4,0x6a3a1a,0,.45,0);b(4,.1,2,0x1a6a3a,0,.95,0)},
 piano(){b(3.6,1,1.5,0x111111,0,.5,0);b(3.4,.15,.6,0xffffff,0,1.05,.5);b(3.6,1.4,.2,0x111111,0,1.6,-.6)},
 treadmill(){b(1.4,.4,3,0x222222,0,.3,0);b(1.2,1.4,.2,0x444444,0,1.2,-1.3)},
 weights(){b(3,.1,.1,0x888888,0,1.1,0);[-1.4,1.4].forEach(x=>{cl(.4,.2,0x333333,x,1.1,0).rotation.z=Math.PI/2})},
 pedestal(){cl(.8,1.2,0xddddee,0,.6,0);b(.8,.7,.8,0x8a6a2a,0,1.5,0,0x302008)},
 bar(){b(5,1.2,1.2,0x2a1a1a,0,.6,0);b(5.2,.1,1.5,gold,0,1.25,0,0x302008);[-1.5,0,1.5].forEach(x=>cl(.12,.7,0x80ff90,x,1.65,0,0x205020))},
 tree(){cl(.3,3,0x5a3a2a,0,1.5,0);[0,1,2].forEach(j=>sp(1.5-j*.25,0xffb7d5,(j-1)*.7,3.6+j*.6,j%2?.5:-.4,0x301020))},
 bench(){b(2.6,.4,.9,0x7a4a22,0,.6,0);b(2.6,.9,.2,0x7a4a22,0,1.1,-.4);b(.2,.6,.8,0x333333,-1.1,.3,0);b(.2,.6,.8,0x333333,1.1,.3,0)},
 bush(){sp(1,0x3f9a5a,0,.8,0);sp(.5,0xff7aa8,.4,1.4,.3,0x401020)},
 statue(){cl(.9,.8,0xcfc3b0,0,.4,0);cl(.35,1.8,c,0,1.7,0);sp(.42,c,0,2.9,0)},
 plant(){cl(.35,.5,0xb06a4a,0,.25,0);sp(.55,0x3f9a5a,0,1,0)},
 rug(){cl(3,.04,c,0,.1,0)}};(FT[t]||(()=>{}))()}
const PI=Math.PI;[[0,'tv',-8,0,0,PI/2],[0,'sofa',1,-3.5,0xc8869a,-PI/2],[0,'sofa',1,3.5,0xc8869a,-PI/2],[0,'rug',-2,0,0x7a2a4a],[0,'plant',-7.5,-8],[0,'plant',-7.5,8],
[1,'statue',-5.5,-6,0xffb7d5],[1,'statue',5.5,-6,0xc8b6ff],[1,'plant',-6,8],[1,'plant',6,8],[1,'rug',0,0,0x8a1238],
[2,'table',0,0,0x7a4a22],[2,'chair',-2.2,0,0x802030,PI/2],[2,'chair',2.2,0,0x802030,-PI/2],[2,'rug',0,0,0x3a2a1a],
[3,'counter',-4,-9.4],[3,'counter',4,-9.4],[3,'fridge',-7.5,-9.2],[3,'stove',-4,-9],[3,'coffee',4,-9],[3,'table',0,2,0xcccccc],[3,'chair',-1.5,2,0x888888,PI/2],[3,'chair',1.5,2,0x888888,-PI/2],
[4,'shelf',-5,-9.4],[4,'shelf',0,-9.4],[4,'shelf',5,-9.4],[4,'chair',3,0,0xa83a5a,PI],[4,'rug',0,0,0x3a2a5a],
[5,'bench',0,-5],[5,'plant',-7.5,-8],[5,'plant',7.5,-8],
[6,'bed',-5,5],[6,'wardrobe',6,-9.2],[6,'mirror',1,-9.6],[6,'rug',-5,6,0xffb7d5],[6,'plant',7.5,8],
[7,'desk',0,-6],[7,'chair',0,-4.4,0xa83a5a,PI],[7,'rug',0,2,0xff8ab8],[7,'plant',-7,8],[7,'plant',7,8],
[8,'tub',-3.5,-7],[8,'shower',5.5,-8],[8,'toilet',-6.5,6,0,PI],[8,'counter',0,8.8,0,PI],[8,'mirror',0,9.6,0,PI],
[9,'wardrobe',-5,-9.2],[9,'wardrobe',0,-9.2],[9,'wardrobe',5,-9.2],[9,'mirror',-7.9,0,0,PI/2],[9,'rug',0,0,0xd8a0e0],
[10,'desk',0,-6],[10,'chair',0,-4.4,0x7a4a22,PI],[10,'shelf',-5,-9.4],[10,'rug',0,2,0x8a4a2a],
[11,'bench',0,5],[11,'plant',-7.5,8],[11,'plant',7.5,8],
[13,'arcade',-6,-8.5],[13,'arcade',-3,-8.5],[13,'pool',4,-1],[13,'sofa',-6,5,0x3a6a9a,PI/2],
[14,'piano',0,-6],[14,'chair',0,-4,0x222222,PI],[14,'plant',-7.5,8],[14,'plant',7.5,8],
[15,'treadmill',-5,-5],[15,'treadmill',-1.5,-5],[15,'weights',4,-6],[15,'rug',4,0,0x333333],
[16,'pedestal',0,0],[16,'shelf',-5,-9.4],[16,'shelf',5,-9.4],[16,'rug',0,0,0x8a2a5a],
[17,'bar',0,-8.6],[17,'chair',-1.5,-6.8,0xc03040],[17,'chair',0,-6.8,0xc03040],[17,'chair',1.5,-6.8,0xc03040],[17,'sofa',-5,3,0x802a5a,PI/2],[17,'sofa',6,3,0x802a5a,-PI/2],[17,'rug',0,3,0x2a1a3a],
[18,'tree',-9,-15],[18,'tree',-9,15],[18,'tree',9,-15],[18,'tree',9,15],[18,'tree',0,-16],[18,'tree',0,16],[18,'bench',-6,5,0,PI/2],[18,'bench',6,-5,0,-PI/2],[18,'bush',-9,-5],[18,'bush',9,5],[18,'bush',-3,10],[18,'bush',3,-10]].forEach(a=>F(...a));
for(let r=0;r<3;r++)for(let c=-1;c<=1;c++)F(12,'cseat',-3+r*3.5,c*3.5,0,-PI/2);
// rooftop garden + dream sky
{const g=RC(18);cyl(2.5,.7,0x9ab0c0,g.x,30.35,0);cyl(.4,2,0x9ab0c0,g.x,31.2,0);for(let k=0;k<6;k++){const x=g.x-12+k*4.8;cyl(.06,2.4,0x444444,x,31.2,18);sph(.22,0xffd070,x,32.5,18,0xffa030)}}
const fwr=sph(.5,0x80c8ff,RC(18).x,32.5,0,0x2060a0);
const ff=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...Array(150)].map((_,i)=>i%3==0?-30+Math.random()*27:i%3==1?31+Math.random()*3:(Math.random()-.5)*36),3)),new THREE.PointsMaterial({color:0xffee88,size:.2}));sc.add(ff);
const dstars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...Array(1200)].map((_,i)=>i%3==0?-3+Math.random()*25:i%3==1?31+Math.random()*14:(Math.random()-.5)*38),3)),new THREE.PointsMaterial({color:0xffffff,size:.15}));sc.add(dstars);
{const sky=[...Array(1800)].map((_,i)=>{const a=Math.random()*6.28,b=Math.acos(Math.random()*.9),r=110;return i%3==0?Math.sin(b)*Math.cos(a)*r:i%3==1?Math.cos(b)*r+10:Math.sin(b)*Math.sin(a)*r}),sk=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(sky,3)),new THREE.PointsMaterial({color:0xffffff,size:.5,fog:false}));sc.add(sk);sph(4,0xfff8d0,50,60,-90,0xfff0b0)}
{const r=RC(19);for(let k=0;k<5;k++){const s=sph(1.6+k*.3,[0x6a5acd,0xff8ac0,0x5ac8c8][k%3],r.x-8+k*4,36+(k%2)*3,-8+k*4,0x201050);s.scale.y=.4}box(2,.1,30,0xfff0b0,r.x,30.1,0,0x806020)}
fw.userData.o=fwr;
// photo frames (gallery), timeline markers, cinema screen, couple name
const frames=[];{const r=RC(5);for(let k=0;k<6;k++){const x=r.x+(k-2.5)*2.8,w=k%2?1.9:2.3,h=k%2?2.8:2;box(w+.4,h+.4,.2,[gold,0x7a4a22,0xffb7d5][k%3],x,r.y+4.5,-19.75);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xffb7d5}));m.position.set(x,r.y+4.5,-19.6);sc.add(m);frames.push(m)}}
function paintFrames(){const P=ph();frames.forEach((m,k)=>{const p=P[k];if(!p)return;const im=new Image();im.onload=()=>{const t=new THREE.Texture(im);t.needsUpdate=true;m.material.map=t;m.material.color.set(0xffffff);m.material.needsUpdate=true};im.src=p.src})}paintFrames();
const tlGroup=new THREE.Group();sc.add(tlGroup);{const r=RC(11);box(15,.05,.6,0xc8d0ff,r.x,r.y+.1,r.z-2,0x303060)}
function paintTL(){while(tlGroup.children.length)tlGroup.remove(tlGroup.children[0]);const r=RC(11),E=S.get('events',[]).sort((a,b)=>a.date<b.date?-1:1);E.slice(0,9).forEach((e,i)=>{const x=r.x-7+i*1.75,s=sph(.35,0xffd070,x,r.y+1,r.z-2,0xc08020);tlGroup.add(s);const t=tsp(e.title.slice(0,14),{size:40,sh:.6,w:384,h:96});t.position.set(x,r.y+2+(i%2)*.6,r.z-2);tlGroup.add(t)})}paintTL();
const scr=new THREE.Mesh(new THREE.PlaneGeometry(13,6.5),new THREE.MeshBasicMaterial({color:0x222244}));{const r=RC(12);scr.position.set(-29.6,r.y+5,r.z);scr.rotation.y=Math.PI/2;sc.add(scr)}
let dsp=null;function setDream(){if(dsp)sc.remove(dsp);const n=S.get('couple','Our Names'),r=RC(19);dsp=tsp('✦ '+n+' ✦',{size:70,sh:2.6,w:640});dsp.position.set(r.x,r.y+7,-3);sc.add(dsp)}setDream();
// ---------- avatars
function avatar(o){const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c});
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,1,12),m(o.oc));body.position.y=.9;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.3,14,12),m(o.sk));head.position.y=1.7;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10,0,6.3,0,o.hs?2.2:1.6),m(o.hc));hair.position.y=1.74;g.add(hair);
 if(o.hs)[-1,1].forEach(s=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.1,.04,.7,8),m(o.hc));t.position.set(s*.36,1.45,-.05);g.add(t)});
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.05,8,8),m(o.ec));e.position.set(s*.12,1.72,.27);g.add(e)});
 const arm=new THREE.Group();arm.position.set(.34,1.3,0);const a=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.6,8),m(o.oc));a.position.y=-.3;arm.add(a);g.add(arm);g.userData={arm,body};
 const t=tsp(o.name,{size:56,sh:.5,w:384,h:96});t.position.y=2.4;g.add(t);return g}
function avatar(o){const g=new THREE.Group(),m=(c,e)=>new THREE.MeshLambertMaterial({color:c,emissive:e||0}),f=o.hs==1,add=(geo,mat,x,y,z,p)=>{const k=new THREE.Mesh(geo,mat);k.position.set(x,y,z);(p||g).add(k);return k},sp=(r,mat,x,y,z,p)=>add(new THREE.SphereGeometry(r,14,12),mat,x,y,z,p);
 const cl=m(o.oc),skin=m(o.sk),hair=m(o.hc),dk=m(f?0x5a2a6a:0x1e2a55),gd=m(0xe8c06a,0x302008);
 const legs=[-1,1].map(s=>{const l=new THREE.Group();l.position.set(s*.13,.62,0);g.add(l);add(new THREE.CylinderGeometry(.075,.07,.5,8),f?skin:dk,0,-.25,0,l);add(new THREE.BoxGeometry(.17,.1,.28),m(0x2a1a3a),0,-.54,.05,l);return l});
 add(new THREE.CylinderGeometry(.2,.26,.6,12),cl,0,.95,0);add(new THREE.CylinderGeometry(.3,.26,.1,12),gd,0,.67,0);
 if(f)add(new THREE.CylinderGeometry(.22,.46,.38,14),dk,0,.55,0);else add(new THREE.CylinderGeometry(.27,.29,.2,12),dk,0,.6,0);
 add(new THREE.BoxGeometry(.2,.1,.06),m(f?0xff5a8a:0xe8c06a),0,1.18,.22);sp(.045,gd,0,1.18,.26);
 const arms=[1,-1].map(s=>{const a=new THREE.Group();a.position.set(s*.3,1.2,0);g.add(a);add(new THREE.CylinderGeometry(.065,.06,.5,8),cl,0,-.25,0,a);sp(.07,skin,0,-.54,0,a);return a});
 add(new THREE.CylinderGeometry(.07,.08,.1,8),skin,0,1.3,0);sp(.36,skin,0,1.64,0);
 [-1,1].forEach(s=>{const e=sp(.09,m(o.ec,0x101030),s*.14,1.62,.31);e.scale.set(1,1.4,.35);const p=sp(.04,m(0x111122),s*.14,1.6,.335);p.scale.set(1,1.3,.3);sp(.022,m(0xffffff,0xffffff),s*.12,1.66,.345).scale.z=.3;const b=sp(.06,m(0xff9aa8),s*.22,1.52,.25);b.scale.set(1,.6,.3)});
 const mo=sp(.025,m(0xd04a60),0,1.48,.325);mo.scale.set(1.8,.6,.5);
 const cap=add(new THREE.SphereGeometry(.4,16,12,Math.PI/2+.95,Math.PI*2-1.9,0,Math.PI*.7),hair,0,1.66,0);
 for(let k=-2;k<=2;k++){const b=add(new THREE.ConeGeometry(.1,.32,6),hair,k*.12,1.88,.27-Math.abs(k)*.04);b.rotation.x=Math.PI-.25;b.rotation.z=k*.15}
 [-1,1].forEach(s=>{add(new THREE.CylinderGeometry(.05,.03,.5,8),hair,s*.37,1.42,.08)});
 if(f)[-1,1].forEach(s=>{add(new THREE.CylinderGeometry(.1,.03,.8,8),hair,s*.5,1.4,-.1);sp(.07,m(0xff5a8a),s*.44,1.82,-.05)});
 else for(let k=-1;k<=1;k++){const c=add(new THREE.ConeGeometry(.1,.3,6),hair,k*.16,2.08,-.02);c.rotation.z=-k*.4}
 const ah=add(new THREE.ConeGeometry(.04,.3,5),hair,0,2.1,.1);ah.rotation.x=-.6;
 const t=tsp(o.name,{size:56,sh:.5,w:384,h:96});t.position.y=2.55;g.add(t);g.userData={arm:arms[0],arm2:arms[1],body:new THREE.Group(),legs};return g}
let me={id:uid(),name:'Guest',x:0,z:56,y:0,ry:Math.PI,hc:'#5a3a8a',oc:'#ff8ab8',sk:'#ffe0cc',ec:'#4a90e2',hs:1},mg=null,sit=false,wave=0,unlocked=false;
function rebuild(){if(mg)sc.remove(mg);mg=avatar(me);mg.position.set(me.x,0,me.z);sc.add(mg)}
// ---------- objects (every one is interactive)
const O=[];let tvOn=false;
const add=(i,dx,dz,type,label,ex)=>{const r=RC(i);O.push({r:i,x:r.x+dx,z:r.z+dz,y:r.y,type,label,ex})};
add(0,-6,0,'tv','📺 TV on/off');add(0,1,-3.5,'sit','🛋 Sit on sofa');add(0,1,3.5,'sit','🛋 Sit on sofa');add(0,5,0,'music','🎵 Music player');add(0,-7,7,'sw','💡 Light switch');
add(1,-2,2,'guest','📖 Guest book');add(1,3,-3,'flower','🌸 Flowers');add(1,6,2,'clock','⏰ Clock');add(1,0,-7,'music','🎵 Music player');
add(2,0,2.8,'dine','🍽 Dinner');add(2,-2.2,0,'sit','🪑 Sit');add(2,2.2,0,'sit','🪑 Sit');add(2,6,6,'sw','💡 Light switch');
add(3,-7.5,-7,'fridge','🧊 Fridge');add(3,-4,-7,'stove','🍳 Stove');add(3,4,-7,'coffee','☕ Coffee machine');add(3,0,3.5,'sit','🪑 Sit');add(3,7,6,'sw','💡 Light switch');
add(4,0,-7.5,'books','📚 Library books');add(4,3,0,'sit','🪑 Reading chair');add(4,7,6,'sw','💡 Light switch');
for(let k=0;k<6;k++)add(5,(k-2.5)*2.8,-8,'photo','🖼 Photo frame '+(k+1),k);add(5,0,-4,'sit','🛋 Bench');
add(6,-5,3,'bed','🛏 Bed (sleep)');add(6,6,-7.5,'wardrobe','👗 Wardrobe (outfits)');add(6,1,-8,'mirror','🪞 Mirror (customize)');add(6,7,7,'sw','💡 Light switch');
add(7,0,-4.5,'letters','✉️ Love letters');add(7,5,5,'flower','🌸 Flowers');add(7,-7,6,'sw','💡 Light switch');
add(8,-3.5,-5.5,'tub','🛁 Bathtub');add(8,5.5,-6.5,'shower','🚿 Shower on/off');add(8,0,7.5,'sink','🚰 Sink & mirror');
add(9,-5,-7.5,'wardrobe','👗 Wardrobe');add(9,0,-7.5,'wardrobe','👔 Wardrobe');add(9,-7,0,'mirror','🪞 Mirror');
add(10,0,-4.5,'diary','📖 Diary');add(10,0,-2.5,'sit','🪑 Chair');add(10,7,6,'sw','💡 Light switch');
add(11,0,-3.5,'timeline','🕰 Timeline');add(11,6,-6,'clock','⏰ Clock');add(11,0,4,'sit','🛋 Bench');
add(12,6,6,'cinema','🎬 Cinema controls');add(12,0,0,'sit','💺 Seat');add(12,3.5,0,'sit','💺 Seat');
add(13,-4.5,-7,'arcade','🕹 Arcade game');add(13,0,-8,'secretdoor','🔐 Secret room door');add(13,-6,3,'sit','🛋 Sit');
add(14,0,-4,'piano','🎹 Piano');add(14,6,6,'music','🎵 Music player');
add(15,-3,-3,'gym','🏋️ Treadmill / workout');add(15,4,-4,'gym','🏋️ Weights');
add(16,0,2,'box','🎁 Memory box');add(16,6,-6,'flower','🌸 Flower');
add(17,0,-6,'bar','🍹 Mocktail bar');add(17,-5,3,'truth','🎲 Truth or dare');add(17,6,3,'sit','🛋 Sofa');
add(18,-6,3,'sit','🪑 Bench');add(18,6,-3,'sit','🪑 Bench');add(18,0,-6,'flower','🌸 Flowers');add(18,0,10,'music','🎵 Music player');add(18,-3,0,'sw','🏮 Lanterns');
add(19,0,-4,'dream','✨ Couple name');add(19,5,2,'telescope','🔭 Telescope');add(19,-5,2,'clock','⏰ Special date');
// ---------- house activities
const toast=t=>{let d=$('#toast');if(!d){d=document.createElement('div');d.id='toast';d.className='glass';d.style.cssText='position:fixed;top:22%;left:50%;transform:translateX(-50%);padding:10px 16px;z-index:8;transition:opacity .4s;pointer-events:none;text-align:center';document.body.append(d)}d.textContent=t;d.style.opacity=1;clearTimeout(d.t);d.t=setTimeout(()=>d.style.opacity=0,2400)};
const pick=(title,items,fn)=>show(`<h3>${title}</h3>`+items.map((x,i)=>`<button class="b" data-i="${i}">${x}</button>`).join(''),()=>document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{hide();fn(items[+b.dataset.i])}));
const OUT={'Pink':'#ff8ab8','Royal Blue':'#3a5aff','Gold':'#e8c06a','Black':'#222233','#ffc3c3':'#f5f0ff','Red':'#e0304a','Emerald':'#1f9a6a'};
const TQ=['Meri sabse pyaari yaad kaunsi hai?','Pehli baar tumhe dekha to kya socha?','Ek secret jo ab tak nahi bataya?','Mujhme tumhe sabse zyada kya pasand hai?','Hum 5 saal baad kahan honge?','Aaj raat mere liye ek gaana gao 🎤','Mujhe 10 seconds tak tight hug do 🤗','Ek love line bolo, filmy style me 🎬'];if(CFG.tq?.length)TQ.splice(0,TQ.length,...CFG.tq);
const X={
 tv:()=>{tvOn=!tvOn;if(!tvOn)tvScr.material.color.setHex(0x111122);toast(tvOn?'📺 TV on — colourful show chal raha hai':'TV off')},
 fridge:()=>pick('🧊 Fridge',['🍓 Strawberries','🍫 Chocolate','🥛 Milk','🍰 Cake'],f=>{toast('Yum! '+f);net({t:'c',name:me.name,text:'ate '+f})}),
 stove:()=>{toast('🍳 Cooking… 3 sec');setTimeout(()=>show('<h3>🍝 Dinner ready!</h3><p>Pasta by '+esc(me.name)+' ❤️ Dining room me le jao.</p>'),3000)},
 coffee:()=>toast('☕ Coffee ready — garam garam!'),
 dine:()=>pick('🍽 Dinner date',['Pasta 🍝','Pizza 🍕','Sushi 🍣','Cake 🍰'],f=>{toast('Romantic dinner: '+f+' ❤️');net({t:'c',name:me.name,text:'is having '+f})}),
 bed:()=>{const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1s;z-index:7;display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;pointer-events:none';f.textContent='😴 Good night… 💤';document.body.append(f);setTimeout(()=>f.style.opacity=1,10);setTimeout(()=>f.style.opacity=0,2400);setTimeout(()=>{f.remove();toast('☀️ Good morning!')},3500)},
 wardrobe:()=>pick('👗 Choose outfit',Object.keys(OUT),n=>{me.oc=OUT[n];S.set('av',me);rebuild();toast('Outfit: '+n)}),
 mirror:()=>menuUI(),
 tub:()=>{toast('🛁 Relaxing… bubbles 🫧');setTimeout(()=>toast('Fresh & relaxed ✨'),3000)},
 shower:()=>{rainM.visible=!rainM.visible;toast(rainM.visible?'🚿 Shower on':'Shower off')},
 sink:()=>toast('🚰 Face wash — glowing skin ✨'),
 piano:()=>{const f=[261.6,293.7,329.6,349.2,392,440,493.9,523.3];show('<h3>🎹 Piano</h3><div class="row" style="flex-wrap:wrap">'+f.map((x,i)=>`<button class="b" data-n="${x}" style="flex:1;padding:24px 0">${'CDEFGABC'[i]}</button>`).join('')+'</div>',()=>document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=+b.dataset.n;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+1.2);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+1.3)}))},
 arcade:()=>{let pts=0,t=10;show('<h3>🕹 Catch the heart!</h3><div style="position:relative;height:220px;background:#10103a;border-radius:12px;overflow:hidden"><button id="ah" style="position:absolute;font-size:34px;background:none;border:0">❤️</button></div><p id="as">Score 0 · 10s</p>',()=>{const h=$('#ah'),mv=()=>{h.style.left=Math.random()*80+'%';h.style.top=Math.random()*75+'%'};mv();h.onclick=()=>{pts++;mv();$('#as').textContent=`Score ${pts} · ${t}s`};const iv=setInterval(()=>{if(!$('#as')){clearInterval(iv);return}t--;if(t>0)$('#as').textContent=`Score ${pts} · ${t}s`;else{clearInterval(iv);const b=Math.max(pts,S.get('best',0));S.set('best',b);$('#as').textContent=`Time up! Score ${pts} 🏆 Best ${b}`;h.style.display='none'}},1000)})},
 gym:()=>show(`<h3>🏋️ Workout</h3><p id="rp" style="font-size:28px">${S.get('reps',0)} reps total</p><button class="b" id="rb">+1 rep 💪</button>`,()=>$('#rb').onclick=()=>{S.set('reps',S.get('reps',0)+1);$('#rp').textContent=S.get('reps',0)+' reps total'}),
 bar:()=>pick('🍹 Mocktail',['Strawberry Love 🍓','Blue Lagoon 💙','Mango Mojito 🥭','Rose Fizz 🌹'],f=>toast('Cheers! '+f)),
 truth:()=>show(`<h3>🎲 Truth or dare</h3><p class="hand" style="font-size:20px">${TQ[Math.random()*TQ.length|0]}</p><button class="b" id="tr">Next</button>`,()=>$('#tr').onclick=X.truth),
 guest:()=>{const G=S.get('guest',[]);show(`<h3>📖 Guest book</h3>${G.map(g=>`<div class="card"><b>${esc(g.n)}</b>: ${esc(g.t)}</div>`).join('')||'<small>Pehla message likho.</small>'}<input id="gt" placeholder="Likho…"><button class="b" id="gs">Sign</button>`,()=>$('#gs').onclick=()=>{if(!$('#gt').value)return;G.push({n:me.name,t:$('#gt').value});S.set('guest',G);X.guest()})},
 sw:o=>{const l=LAMP[o.r];if(!l){toast('🏮 Lanterns toggled');return}const on=l.userData.on!==false;l.userData.on=!on;l.material.emissive.setHex(on?0:0xffe0a0);l.material.color.setHex(on?0x555555:0xfff2d0);toast(on?'💡 Light off':'💡 Light on')},
 secretdoor:()=>unlocked?toast('🔓 Secret room already open'):secretDoor()
};
// ---------- modal
const modal=$('#modal'),mbox=$('#mbox');let mopen=false;
function show(html,bind){mbox.innerHTML=html+'<div style="text-align:right"><button class="b s" id="x">Close</button></div>';modal.style.display='flex';mopen=true;$('#x').onclick=hide;bind&&bind()}
function hide(){modal.style.display='none';mopen=false;mbox.innerHTML=''}
modal.onclick=e=>{if(e.target===modal)hide()};
const fileTo=(f,max,cb)=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.8))};im.src=r.result};r.readAsDataURL(f)};
// photo
function photoUI(k){const P=ph(),p=P[k];show(`<h3>🖼 Frame ${k+1}</h3>${p?`<img id="pi" src="${p.src}" style="width:100%;border-radius:10px;cursor:zoom-in"><small>${esc(p.date)} · ${esc(p.album)} ${p.fav?'⭐':''}</small><p>${esc(p.cap)}</p>`:'<p>Khaali frame — photo upload karo.</p>'}
<input type="file" id="pf" accept="image/*"><input id="pc" placeholder="Caption / description" value="${esc(p?.cap)}"><div class="row"><input id="pd" type="date" value="${p?.date||today()}"><input id="pa" placeholder="Album" value="${esc(p?.album||'Our Album')}"></div>
<button class="b" id="ps">Save</button><button class="b s" id="pv">⭐ Favorite</button><button class="b s" id="pdl">Delete</button>`,()=>{
 let src=p?.src;$('#pf').onchange=e=>fileTo(e.target.files[0],900,d=>{src=d});
 $('#ps').onclick=()=>{if(!src)return;const P=ph();P[k]={src,cap:$('#pc').value,date:$('#pd').value,album:$('#pa').value,fav:p?.fav};if(S.set('photos',P)){paintFrames();photoUI(k)}};
 $('#pv').onclick=()=>{const P=ph();if(P[k]){P[k].fav=!P[k].fav;S.set('photos',P);photoUI(k)}};
 $('#pdl').onclick=()=>{const P=ph();delete P[k];S.set('photos',P);location.reload()};
 const pi=$('#pi');if(pi)pi.onclick=()=>{const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;background:#000d;z-index:20;display:flex;align-items:center;justify-content:center';v.innerHTML=`<img src="${p.src}" style="max-width:100%;max-height:100%">`;v.onclick=()=>v.remove();document.body.append(v)}})}
// books
function booksUI(id,pg=0,q=''){const B=S.get('books',[]),bk=S.get('bookmarks',{});
 if(id){const b=B.find(x=>x.id===id),pages=b.text.match(/[\s\S]{1,420}/g)||[''];pg=Math.min(pg,pages.length-1);
  show(`<h3>${esc(b.title)}</h3><div class="card page hand" style="min-height:140px;white-space:pre-wrap">${esc(pages[pg])}</div><div class="row"><button class="b" id="pp">◀</button><small>${pg+1}/${pages.length}</small><button class="b" id="pn">▶</button><button class="b s" id="bkm">${bk[id]===pg?'🔖 Bookmarked':'🔖 Bookmark'}</button><button class="b s" id="bd">Delete</button></div>`,()=>{
  $('#pp').onclick=()=>booksUI(id,pg-1);$('#pn').onclick=()=>booksUI(id,pg+1);$('#bkm').onclick=()=>{bk[id]=pg;S.set('bookmarks',bk);booksUI(id,pg)};$('#bd').onclick=()=>{S.set('books',B.filter(x=>x.id!==id));booksUI()}});return}
 show(`<h3>📚 Library</h3><input id="bq" placeholder="Search books…" value="${esc(q)}">${B.filter(b=>(b.title+b.text).toLowerCase().includes(q.toLowerCase())).map(b=>`<div class="card"><b>${esc(b.title)}</b> ${bk[b.id]!=null?'🔖':''}<br><button class="b" data-o="${b.id}" data-p="${bk[b.id]||0}">Open${bk[b.id]!=null?' (bookmark)':''}</button></div>`).join('')||'<small>Koi book nahi — neeche likho.</small>'}
 <h3>Create book</h3><input id="bt" placeholder="Title"><textarea id="bx" rows="5" placeholder="Our story… (pages auto-ban jaate hain)"></textarea><button class="b" id="bs">Save book</button>`,()=>{
 $('#bq').oninput=e=>booksUI(null,0,e.target.value);document.querySelectorAll('[data-o]').forEach(el=>el.onclick=()=>booksUI(el.dataset.o,+el.dataset.p));
 $('#bs').onclick=()=>{if(!$('#bt').value)return;B.push({id:uid(),title:$('#bt').value,text:$('#bx').value});S.set('books',B);booksUI()}})}
// diary
function diaryUI(q='',ed){const D=S.get('diary',[]),e=D.find(x=>x.id===ed);show(`<h3>📖 Diary</h3><input id="dq" placeholder="Search entries…" value="${esc(q)}">
${D.filter(x=>x.text.toLowerCase().includes(q.toLowerCase())).reverse().map(x=>`<div class="card"><small>${x.date}</small><div class="hand" style="white-space:pre-wrap">${esc(x.text)}</div><button class="b s" data-e="${x.id}">Edit</button><button class="b s" data-d="${x.id}">Delete</button></div>`).join('')||'<small>Koi entry nahi.</small>'}
<h3>${e?'Edit':'New'} entry</h3><input id="dd" type="date" value="${e?.date||today()}"><textarea id="dt" rows="4" class="hand">${esc(e?.text)}</textarea><button class="b" id="ds">Save</button>`,()=>{
 $('#dq').oninput=v=>diaryUI(v.target.value);document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>diaryUI(q,b.dataset.e));document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{S.set('diary',D.filter(x=>x.id!==b.dataset.d));diaryUI(q)});
 $('#ds').onclick=()=>{if(!$('#dt').value)return;if(e){e.text=$('#dt').value;e.date=$('#dd').value}else D.push({id:uid(),date:$('#dd').value,text:$('#dt').value});S.set('diary',D);diaryUI(q)}})}
// letters
function lettersUI(id){const L=S.get('letters',[]);if(id){const l=L.find(x=>x.id===id);if(l.at>today()){show(`<h3>💌 Locked</h3><p>Ye letter ${l.at} ko khulega 💕</p>`);return}show(`<h3>💌 To ${esc(l.to)}</h3><div class="card page hand" style="white-space:pre-wrap">${esc(l.text)}</div><button class="b s" id="ld">Delete</button>`,()=>$('#ld').onclick=()=>{S.set('letters',L.filter(x=>x.id!==id));lettersUI()});return}
 show(`<h3>✉️ Love letters</h3>${L.map(l=>`<div class="card">💌 To ${esc(l.to)} ${l.at>today()?'🔒 '+l.at:''}${l.sur?' 🎁':''}<br><button class="b" data-l="${l.id}">Open</button></div>`).join('')||'<small>Koi letter nahi.</small>'}
 <h3>Write</h3><input id="lt" placeholder="To"><textarea id="lx" rows="4" class="hand" placeholder="Dil ki baat…"></textarea><div class="row"><small>Open on:</small><input id="la" type="date" value="${today()}"></div><label><input type="checkbox" id="ls" style="width:auto"> Surprise letter 🎁</label><br><button class="b" id="lsv">Save letter</button>`,()=>{
 document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>lettersUI(b.dataset.l));$('#lsv').onclick=()=>{if(!$('#lx').value)return;L.push({id:uid(),to:$('#lt').value||'You',text:$('#lx').value,at:$('#la').value,sur:$('#ls').checked});S.set('letters',L);lettersUI()}})}
// timeline
function tlUI(){const E=S.get('events',[]).sort((a,b)=>a.date<b.date?-1:1);show(`<h3>🕰 Timeline</h3>${E.map(e=>`<div class="card"><small>${e.date} · ${esc(e.cat)}</small><br><b>${esc(e.title)}</b><div>${esc(e.note)}</div><button class="b s" data-t="${e.id}">Delete</button></div>`).join('')||'<small>Koi event nahi.</small>'}
<h3>Add event</h3><input id="et" placeholder="Title (First meeting…)"><input id="ed" type="date" value="${today()}"><select id="ec">${['First meeting','First conversation','Special date','Birthday','Anniversary','Event','Achievement','Future plan'].map(c=>`<option>${c}</option>`)}</select><textarea id="en" rows="2" placeholder="Notes / story"></textarea><button class="b" id="es">Add</button>`,()=>{
 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.set('events',E.filter(x=>x.id!==b.dataset.t));paintTL();tlUI()});$('#es').onclick=()=>{if(!$('#et').value)return;E.push({id:uid(),title:$('#et').value,date:$('#ed').value,cat:$('#ec').value,note:$('#en').value});S.set('events',E);paintTL();tlUI()}})}
// cinema
const vid=document.createElement('video');vid.playsInline=true;vid.loop=true;const vtex=new THREE.VideoTexture(vid);let slide=null,slT=0,pbk=false;
const scanvas=document.createElement('canvas');scanvas.width=640;scanvas.height=340;const stex=new THREE.CanvasTexture(scanvas);
function slideStep(){const P=Object.values(ph());if(!P.length)return;const im=new Image();im.onload=()=>{const x=scanvas.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,640,340);const k=Math.min(640/im.width,340/im.height);x.drawImage(im,(640-im.width*k)/2,(340-im.height*k)/2,im.width*k,im.height*k);stex.needsUpdate=true};im.src=P[slT++%P.length].src}
function cineUI(){show(`<h3>🎬 Cinema</h3><input type="file" id="vf" accept="video/*"><div class="row"><button class="b" id="vp">▶ / ⏸</button><input type="range" id="vs" min="0" max="100" value="0"></div><button class="b s" id="sl">${slide?'Stop':'Start'} photo slideshow</button><br><small>Play/pause/seek dusre tab ke saath sync hota hai. Video sirf is session me rehta hai (storage limit).</small>`,()=>{
 $('#vf').onchange=e=>{vid.src=URL.createObjectURL(e.target.files[0]);scr.material.map=vtex;scr.material.color.set(0xffffff);scr.material.needsUpdate=true;slide=null};
 $('#vp').onclick=()=>{vid.paused?vid.play():vid.pause();net({t:'v',a:vid.paused?'pause':'play',ct:vid.currentTime})};
 $('#vs').oninput=e=>{vid.currentTime=vid.duration*e.target.value/100;net({t:'v',a:'seek',ct:vid.currentTime})};
 $('#sl').onclick=()=>{slide=!slide;if(slide){scr.material.map=stex;scr.material.color.set(0xffffff);scr.material.needsUpdate=true;slideStep()}cineUI()}})}
setInterval(()=>{if(slide)slideStep()},3000);
// music (generated, no copyrighted assets)
let ac,mi=null;const NOTES=[261.6,329.6,392,493.9,440,349.2];let ni=0;
function music(on){if(on&&!mi){ac=ac||new AudioContext();mi=setInterval(()=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=NOTES[ni++%6];g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+1.6);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+1.7)},700)}else if(!on&&mi){clearInterval(mi);mi=null}}
// secret + misc
function secretDoor(){const pw=S.get('pw',null);show(`<h3>🔐 Secret Memory Room</h3><p>${pw?'Password daalo':'Pehli baar — naya password set karo'}</p><input id="pwi" type="password"><button class="b" id="pwo">${pw?'Unlock':'Set & Unlock'}</button>`,()=>$('#pwo').onclick=async()=>{const h=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');const v=await h($('#pwi').value);if(!pw){if(!$('#pwi').value)return;S.set('pw',v)}else if(pw!==v){alert('Galat password');return}unlocked=true;W.forEach(w=>{if(w.lock)w.m.visible=false});hide();tp(16)})}
function boxUI(){const N=S.get('secrets',[]);show(`<h3>🎁 Memory box (secret)</h3>${N.map(n=>`<div class="card hand" style="white-space:pre-wrap">${esc(n.t)}<br><button class="b s" data-s="${n.id}">Delete</button></div>`).join('')||'<small>Abhi khaali.</small>'}<textarea id="sn" rows="3" placeholder="Secret note / surprise"></textarea><button class="b" id="ss">Hide it</button>`,()=>{document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.set('secrets',N.filter(x=>x.id!==b.dataset.s));boxUI()});$('#ss').onclick=()=>{if(!$('#sn').value)return;N.push({id:uid(),t:$('#sn').value});S.set('secrets',N);boxUI()}})}
function skyUI(){show(`<h3>🔭 Telescope</h3><canvas id="sk" width="520" height="300" style="width:100%;border-radius:10px;background:#05051a"></canvas><small>Tap kisi tare pe — constellation ban jaata hai.</small>`,()=>{const c=$('#sk'),x=c.getContext('2d'),st=[...Array(60)].map(()=>[Math.random()*520,Math.random()*300]),ln=[];const draw=()=>{x.clearRect(0,0,520,300);x.strokeStyle='#e8c06a';ln.forEach((p,i)=>{if(i){x.beginPath();x.moveTo(...ln[i-1]);x.lineTo(...p);x.stroke()}});x.fillStyle='#fff';st.forEach(s=>{x.beginPath();x.arc(s[0],s[1],2,0,7);x.fill()})};draw();c.onclick=e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)*520/r.width,py=(e.clientY-r.top)*300/r.height;const s=st.reduce((a,b)=>Math.hypot(a[0]-px,a[1]-py)<Math.hypot(b[0]-px,b[1]-py)?a:b);ln.push(s);draw()}})}
const FL=['Tum meri sabse khoobsurat yaad ho 🌸','Har din tumse pyaar aur badhta hai 💕','Forever & always ❤️','Tumhari muskaan meri duniya hai ✨'];if(CFG.fl?.length)FL.splice(0,FL.length,...CFG.fl);
// ---------- interact
function interact(o){const t=o.type;if(X[t]){X[t](o);return}
 if(t=='photo')photoUI(o.ex);else if(t=='books')booksUI();else if(t=='diary')diaryUI();else if(t=='letters')lettersUI();else if(t=='timeline')tlUI();else if(t=='cinema')cineUI();
 else if(t=='music'){const on=!mi;music(on);net({t:'m',on});$('#hud').dataset.m=on}else if(t=='sit')sit=!sit;
 else if(t=='flower')show(`<h3>🌸</h3><p class="hand" style="font-size:20px">${FL[Math.random()*FL.length|0]}</p>`);
 else if(t=='clock'){const e=S.get('events',[]).filter(x=>x.date>=today()).sort((a,b)=>a.date<b.date?-1:1)[0];show(`<h3>⏰ Special date</h3><p>${e?`Next: <b>${esc(e.title)}</b> on ${e.date}`:'Aaj: '+today()+' — timeline me future event add karo.'}</p>`)}
 else if(t=='door'){if(o.ex==8&&!unlocked)secretDoor();else tp(o.ex)}else if(t=='box')boxUI();else if(t=='telescope')skyUI();
 else if(t=='dream')show(`<h3>✨ Couple name</h3><input id="cn" value="${esc(S.get('couple',''))}" placeholder="Dono ke naam"><button class="b" id="cb">Show in sky</button>`,()=>$('#cb').onclick=()=>{S.set('couple',$('#cn').value);setDream();hide()})}
function tp(i){if(i==16&&!unlocked){secretDoor();return}const r=RC(i);me.x=r.x;me.z=r.z+4;me.y=r.y;sit=false}
$('#nav').innerHTML=names.map((n,i)=>`<option value="${i}">${i+1}. ${n}</option>`).join('');$('#nav').onchange=e=>{tp(+e.target.value)};
// menu
function menuUI(){const cnt=k=>Object.keys(S.get(k,[])).length;show(`<h3>☰ Menu</h3><div class="card"><b>Customize avatar</b><div class="row"><label>Hair<input type="color" id="ah" value="${me.hc}"></label><label>Outfit<input type="color" id="ao" value="${me.oc}"></label><label>Skin<input type="color" id="ak" value="${me.sk}"></label><label>Eyes<input type="color" id="ae" value="${me.ec}"></label></div><select id="as"><option value="0">Short hair (male)</option><option value="1" ${me.hs?'selected':''}>Twin tails (female)</option></select></div>
<div class="card"><b>📊 Dashboard</b><br>Photos ${cnt('photos')} · Books ${cnt('books')} · Diary ${cnt('diary')} · Letters ${cnt('letters')} · Events ${cnt('events')} · Secrets ${cnt('secrets')}<br><button class="b" id="bk">⬇ Backup</button><label class="b s" style="display:inline-block">⬆ Restore<input type="file" id="rs" hidden></label></div>
<div class="card"><b>🎮 Controller layout</b><br><button class="b" id="layoutEdit">✏️ Arrange & resize controls</button><small>Joystick, action button, map, HUD, menu and chat ko apni jagah set karein.</small></div>
<div class="card"><b>⚙ Settings</b><br><select id="gq"><option value="1">Graphics: Low</option><option value="1.5">Medium</option><option value="2">High</option></select><button class="b s" id="fs">⛶ Fullscreen</button><br><button class="b" id="edt">✏️ Edit everything</button></div>
<div class="card"><b>✅ Status — kya ho gaya / kya bacha</b><small><br>✅ 4-floor luxury house, 20 rooms, working stairs, house activities (TV, kitchen, bed, bath, piano, arcade, gym, bar…), photos+zoom+albums+favorites, books (search/bookmark/page flip), diary CRUD, letters (schedule/surprise), timeline, cinema (video, slideshow, sync), music, secret room password, telescope, dashboard, backup/restore, avatar colors, mobile joystick, quality, fullscreen<br>🟡 Multiplayer + chat: sirf same-browser tabs (BroadcastChannel). Internet multiplayer = Supabase (zip project)<br>🟡 Avatars: simple 3D shapes, real anime GLB nahi (asset chahiye)<br>❌ Real accounts/invite links/RLS/private storage/public preview link/members admin/voice chat/ambient sound files/hand-holding/sit-run animations — Supabase project phases me</small></div>`,()=>{
 const up=()=>{me.hc=$('#ah').value;me.oc=$('#ao').value;me.sk=$('#ak').value;me.ec=$('#ae').value;me.hs=+$('#as').value;S.set('av',me);rebuild()};['ah','ao','ak','ae','as'].forEach(i=>$('#'+i).onchange=up);
 $('#layoutEdit').onclick=controllerUI;$('#gq').value=Q;$('#gq').onchange=e=>{Q=+e.target.value;S.set('q',Q);R.setPixelRatio(Math.min(devicePixelRatio,Q))};$('#fs').onclick=()=>document.documentElement.requestFullscreen?.();$('#edt').onclick=editUI;
 $('#bk').onclick=()=>{const d={};Object.keys(localStorage).filter(k=>k.startsWith('fmm_')&&k!='fmm_pw').forEach(k=>d[k]=localStorage[k]);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)]));a.download='memory-backup.json';a.click()};
 $('#rs').onchange=e=>{const r=new FileReader();r.onload=()=>{try{Object.entries(JSON.parse(r.result)).forEach(([k,v])=>localStorage.setItem(k,v));location.reload()}catch{alert('Invalid file')}};r.readAsText(e.target.files[0])}})}
function controllerUI(){
 const ids=['joy','act','mm','hud','top','chat'];
 const labels={joy:'Joystick',act:'Action button',mm:'Mini map',hud:'Player info',top:'Menu & room list',chat:'Chat panel'};
 const lay=S.get('layout',{});let selected='joy';
 show(`<h3>🎮 Controller customize</h3><p>Control select karein, size set karein. Arrange mode ON karke screen par control ko drag karein. Save dabayein.</p>
 <select id="ctlPick">${ids.map(id=>`<option value="${id}">${labels[id]}</option>`).join('')}</select>
 <label>Size: <input id="ctlSize" type="range" min="60" max="160" value="100"></label><b id="ctlVal">100%</b><br>
 <button class="b" id="ctlMove">↔ Arrange mode: OFF</button><button class="b" id="ctlReset">Reset positions</button><button class="b" id="ctlSave">💾 Save layout</button>
 <p><small>Tip: Arrange mode ON hone par kisi control ko ungli se kheench kar jagah badlein. Size har control ka alag save hota hai.</small></p>`,()=>{
 const get=()=>S.get('layout',{}),apply=()=>{const all=get();ids.forEach(id=>{const el=$('#'+id),v=all[id];if(!el||!v)return;el.style.zoom=(v.size||100)/100;if(v.x!=null){el.style.left=v.x+'px';el.style.top=v.y+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='none'}})};
 apply();const pick=$('#ctlPick'),slider=$('#ctlSize');selected=pick.value;slider.value=get()[selected]?.size||100;$('#ctlVal').textContent=slider.value+'%';
 pick.onchange=()=>{selected=pick.value;slider.value=get()[selected]?.size||100;$('#ctlVal').textContent=slider.value+'%'};
 slider.oninput=()=>{const all=get();all[selected]={...(all[selected]||{}),size:+slider.value};S.set('layout',all);$('#ctlVal').textContent=slider.value+'%';apply()};
 let moving=false,drag=null;const toggle=$('#ctlMove');toggle.onclick=()=>{moving=!moving;toggle.textContent='↔ Arrange mode: '+(moving?'ON':'OFF');ids.forEach(id=>{const el=$('#'+id);if(!el)return;el.style.outline=moving?'2px dashed #e8c06a':'';el.style.touchAction=moving?'none':''})};
 ids.forEach(id=>{const el=$('#'+id);if(!el)return;el.onpointerdown=e=>{if(!moving||e.target.closest('button,select,input'))return;drag={id,dx:e.clientX-el.getBoundingClientRect().left,dy:e.clientY-el.getBoundingClientRect().top};el.setPointerCapture(e.pointerId);e.preventDefault()};el.onpointermove=e=>{if(!drag||drag.id!==id)return;el.style.left=Math.max(0,e.clientX-drag.dx)+'px';el.style.top=Math.max(0,e.clientY-drag.dy)+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='none'};el.onpointerup=()=>{if(drag?.id===id){const r=el.getBoundingClientRect(),all=get();all[id]={...(all[id]||{}),x:r.left,y:r.top};S.set('layout',all);drag=null}}});
 $('#ctlReset').onclick=()=>{S.set('layout',{});ids.forEach(id=>{const el=$('#'+id);el.style.zoom='';el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';el.style.transform=''});toast('Default layout restored')};
 $('#ctlSave').onclick=()=>{const all=get();ids.forEach(id=>{const el=$('#'+id),r=el.getBoundingClientRect();all[id]={...(all[id]||{}),x:r.left,y:r.top,size:all[id]?.size||100}});S.set('layout',all);toast('Controller layout saved ❤️');hide()};
 });
}
function applyControllerLayout(){const a=S.get('layout',{});['joy','act','mm','hud','top','chat'].forEach(id=>{const el=$('#'+id),v=a[id];if(!el||!v)return;el.style.zoom=(v.size||100)/100;if(v.x!=null){el.style.left=v.x+'px';el.style.top=v.y+'px';el.style.right='auto';el.style.bottom='auto';el.style.transform='none'}})}
applyControllerLayout();
$('#bm').onclick=menuUI;$('#bc').onclick=()=>{const c=$('#chat');c.style.display=c.style.display=='block'?'none':'block'};
// ---------- network (BroadcastChannel: real cross-tab sync)
const bc='BroadcastChannel'in window?new BroadcastChannel('fmm'):null,peers=new Map();const net=m=>bc&&bc.postMessage({...m,id:me.id});
const log=(n,t)=>{const d=document.createElement('div');d.textContent=n+': '+t;$('#msgs').append(d);$('#msgs').scrollTop=1e5};
if(bc)bc.onmessage=({data:m})=>{if(m.id===me.id)return;
 if(m.t=='p'){let p=peers.get(m.id);if(!p||p.n!==m.name+m.hc+m.oc+m.sk+m.ec+m.hs){if(p)sc.remove(p.g);p={g:avatar({...m,name:m.name}),n:m.name+m.hc+m.oc+m.sk+m.ec+m.hs};sc.add(p.g);peers.set(m.id,p)}p.tx=m.x;p.tz=m.z;p.ty=m.y||0;p.ry=m.ry;p.last=Date.now()}
 else if(m.t=='c')log(m.name,m.text);else if(m.t=='m')music(m.on);else if(m.t=='v'){m.a=='seek'?vid.currentTime=m.ct:m.a=='play'?(vid.currentTime=m.ct,vid.play()):vid.pause()}else if(m.t=='r')log(m.name,m.text)};
const send=t=>{if(!t)return;log(me.name,t);net({t:'c',name:me.name,text:t})};$('#cs').onclick=()=>{send($('#ci').value);$('#ci').value=''};$('#ci').onkeydown=e=>{e.stopPropagation();if(e.key=='Enter')$('#cs').click()};
$('#qk').innerHTML=['❤️','😊','👋','Miss you 💕','Chalo garden! 🌸'].map(q=>`<button class="b s" style="padding:3px 7px">${q}</button>`).join('');$('#qk').onclick=e=>e.target.tagName=='BUTTON'&&send(e.target.textContent);
// ---------- controls
const K={};addEventListener('keydown',e=>{if(mopen||e.target.tagName=='INPUT'||e.target.tagName=='TEXTAREA')return;K[e.code]=1;if(e.code=='KeyE'&&cur)interact(cur);if(e.code=='KeyQ')wave=1.2});addEventListener('keyup',e=>K[e.code]=0);
let jx=0,jz=0;const joy=$('#joy'),kn=joy.firstElementChild;let joyPointer=null;const jm=e=>{const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dz=e.clientY-(r.top+r.height/2),radius=Math.max(20,Math.min(r.width,r.height)*.41),m=Math.min(1,Math.hypot(dx,dz)/radius),a=Math.atan2(dz,dx);jx=Math.cos(a)*m;jz=Math.sin(a)*m;const travel=Math.max(10,(Math.min(r.width,r.height)-kn.offsetWidth)/2);kn.style.transform=`translate(${jx*travel}px,${jz*travel}px)`};
// addEventListener keeps movement working even after opening the controller-layout editor
joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);jm(e);e.preventDefault()});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)jm(e)});const joyStop=e=>{if(e.pointerId!==joyPointer)return;joyPointer=null;jx=jz=0;kn.style.transform=''};joy.addEventListener('pointerup',joyStop);joy.addEventListener('pointercancel',joyStop);
let cur=null;$('#act').onclick=()=>cur&&interact(cur);
let yaw=0,pitch=.45,dist=7.5;const ptr=new Map();let pd=0;const cv=R.domElement;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);pd=0};
cv.onpointermove=e=>{if(!ptr.has(e.pointerId))return;const p=ptr.get(e.pointerId);if(ptr.size==1){yaw-=(e.clientX-p[0])*.008;pitch=Math.max(.08,Math.min(1.3,pitch+(e.clientY-p[1])*.006))}else{const o=[...ptr.entries()].find(([k])=>k!=e.pointerId)[1],d=Math.hypot(e.clientX-o[0],e.clientY-o[1]);if(pd)dist=Math.max(3,Math.min(13,dist-(d-pd)*.03));pd=d}p[0]=e.clientX;p[1]=e.clientY};
cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0};
cv.onwheel=e=>{dist=Math.max(3,Math.min(13,dist+e.deltaY*.01))};
$('#go').onclick=()=>{Object.assign(me,S.get('av',{}));me.x=0;me.z=56;me.y=0;me.ry=Math.PI;me.name=$('#nm').value.slice(0,14)||'Guest';me.id=uid();$('#welcome').remove();$('#mm').style.display='block';rebuild();(S.get('visited')?0:(S.set('visited',1),show('<h3>Welcome ❤️</h3><p>Photos frames pe, diary desk pe, letters, timeline, cinema — har object ke paas jao aur <b>E</b> dabao (mobile: button tap). Menu me poora status dekho.</p>')))};
function segHit(ax,az,bx,bz,w){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;for(const [p,q,lo,hi] of [[dx,ax,w.x0-.3,w.x1+.3],[dz,az,w.z0-.3,w.z1+.3]]){if(Math.abs(p)<1e-6){if(q<lo||q>hi)return false}else{let a=(lo-q)/p,b=(hi-q)/p;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}}return true}
setInterval(()=>{if(!mg)return;W.forEach(w=>{const mt=w.m.material;if(!mt.userData.fade)return;const hit=me.y>=w.y0-1&&me.y<w.y1&&segHit(cam.position.x,cam.position.z,me.x,me.z,w);const tg=hit?.12:1;mt.opacity+=(tg-mt.opacity)*.35;mt.transparent=mt.opacity<.99;mt.depthWrite=!mt.transparent})},50);
// ---------- loop
const mm=$('#mm');mm.width=320;mm.height=48;const mx=mm.getContext('2d');let t0=performance.now(),nt=0;const v=new THREE.Vector3();
function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,(performance.now()-t0)/1e3);t0=performance.now();const T=t0/1e3;
 if(mg){let ix=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+jx,iz=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+jz;v.set(ix,0,iz);const px0=me.x,mv=v.length()>.1&&!mopen&&!sit;
  if(mv){v.normalize();const mxw=v.x*Math.cos(yaw)+v.z*Math.sin(yaw),mzw=-v.x*Math.sin(yaw)+v.z*Math.cos(yaw),spd=5*(K.ShiftLeft?1.8:1)*dt;me.x+=mxw*spd;me.z+=mzw*spd;me.ry=Math.atan2(mxw,mzw)}
  me.x=Math.max(-70,Math.min(70,me.x));me.z=Math.max(-70,Math.min(70,me.z));collide();{const g=gy(me.x,me.z,me.y);me.y+=(g-me.y)*Math.min(1,dt*(g>me.y?14:8))}
  mg.position.set(me.x,me.y+(sit?-.35:Math.abs(mv?Math.sin(T*10)*.06:0)),me.z);mg.rotation.y=me.ry;mg.userData.arm.rotation.z=wave>0?(wave-=dt,Math.PI*.8+Math.sin(T*14)*.4):mv?Math.sin(T*10)*.5:0;{const lg=mg.userData.legs,sw=mv?Math.sin(T*10)*.7:0;lg[0].rotation.x=sit?-1.4:sw;lg[1].rotation.x=sit?-1.4:-sw;mg.userData.arm2.rotation.z=mv?-Math.sin(T*10)*.5:0}
  {const cx=me.x+Math.sin(yaw)*Math.cos(pitch)*dist,cz=me.z+Math.cos(yaw)*Math.cos(pitch)*dist,cy=Math.min(me.y+9.4,me.y+1.5+Math.sin(pitch)*dist);cam.position.lerp(v.set(cx,cy,Math.max(-80,Math.min(90,cz))),.25);cam.lookAt(me.x,me.y+1.4,me.z)}
  cur=null;let best=3;O.forEach(o=>{const d=Math.hypot(o.x-me.x,o.z-me.z);if(d<best&&Math.abs(o.y-me.y)<5){best=d;cur=o}});const a=$('#act');a.style.display=cur&&!mopen?'block':'none';if(cur)a.textContent='E · '+cur.label+(cur.type=='sit'&&sit?' (stand)':'');
  if((nt+=dt)>.1){nt=0;net({t:'p',name:me.name,x:me.x,y:me.y,z:me.z,ry:me.ry,hc:me.hc,oc:me.oc,sk:me.sk,ec:me.ec,hs:me.hs})}
  const room=roomAt(me.x,me.z,me.y);$('#hud').innerHTML=`<b>${esc(me.name)}</b> · ${room<0?(me.x>-30&&me.x<30&&me.z>-20&&me.z<20?'Stairwell':'Courtyard'):names[room]}<br>🟢 ${peers.size+1} online · 🎵 ${mi?'on':'off'}`;
  mx.clearRect(0,0,320,48);{const fl=Math.max(0,Math.min(3,Math.round(me.y/FH)));mx.fillStyle='#f1a1a4';mx.font='11px sans-serif';mx.fillText('Floor '+fl,4,12);for(let i=fl*6;i<fl*6+6&&i<20;i++){const r=RC(i);mx.fillStyle=i==room?'#e8c06a':'#ffffff44';mx.fillRect(60+(r.x0+30)*3.9,(r.z0+20)*1.1+2,(r.x1-r.x0)*3.9-2,(r.z1-r.z0)*1.1-2)}mx.fillStyle='#ff4d88';mx.fillRect(60+(me.x+30)*3.9-3,Math.max(0,Math.min(44,(me.z+20)*1.1-2)),6,6)}}
 peers.forEach((p,id)=>{if(Date.now()-p.last>3000){sc.remove(p.g);peers.delete(id);return}p.g.position.x+=(p.tx-p.g.position.x)*.2;p.g.position.z+=(p.tz-p.g.position.z)*.2;p.g.position.y+=((p.ty||0)-p.g.position.y)*.2;p.g.rotation.y=p.ry});
 const pa=ff.geometry.attributes.position;for(let i=0;i<pa.count;i++)pa.setY(i,pa.getY(i)+Math.sin(T+i)*.004);pa.needsUpdate=true;fw.position.y=2.9+Math.sin(T*2)*.15;fwr.position.y=32.5+Math.sin(T*2)*.15;if(tvOn&&tvScr)tvScr.material.color.setHSL((T*.1)%1,.6,.5);{const op=Math.hypot(me.x,me.z-gz)<9?1.45:0;leaves.forEach(l=>l.rotation.y+=(l.userData.s*op-l.rotation.y)*.06)}dstars.rotation.y=T*.01;
 R.render(sc,cam)}
loop();addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
// ---------- edit everything (names, colors, texts) — saved in browser, applied on reload
function editUI(){const c=S.get('cfg',{});show(`<h3>✏️ Edit everything</h3><small>Naam, rang aur text badlo → Save → page reload hoga. Photos, diary, letters, timeline, books pehle se object pe edit hote hain.</small>
<input id="et1" placeholder="Museum title" value="${esc(c.title||'FOREVER MEMORY MUSEUM')}"><input id="et2" placeholder="Tagline" value="${esc(c.tagline||'Two Souls. One World. Infinite Memories.')}"><input id="et3" placeholder="Couple name (Dream Universe)" value="${esc(S.get('couple',''))}">
<b>Rooms: naam + floor color</b>${names.map((n,i)=>`<div class="row"><input data-rn="${i}" value="${esc(n)}"><input type="color" data-rc="${i}" value="#${rc[i].toString(16).padStart(6,'0')}" style="width:56px;padding:0"></div>`).join('')}
<b>Flower messages (ek line = ek message)</b><textarea id="efl" rows="4">${esc(FL.join('\n'))}</textarea>
<b>Truth or dare questions</b><textarea id="etq" rows="4">${esc(TQ.join('\n'))}</textarea>
<button class="b" id="esv">💾 Save & reload</button><button class="b s" id="ers">Reset default</button><br><button class="b s" id="eex">⬇ Export config</button><label class="b s" style="display:inline-block">⬆ Import config<input type="file" id="eim" hidden></label>`,()=>{
 const get=()=>({title:$('#et1').value,tagline:$('#et2').value,names:[...document.querySelectorAll('[data-rn]')].map(x=>x.value),rc:[...document.querySelectorAll('[data-rc]')].map(x=>x.value),fl:$('#efl').value.split('\n').filter(Boolean),tq:$('#etq').value.split('\n').filter(Boolean)});
 $('#esv').onclick=()=>{if($('#et3').value)S.set('couple',$('#et3').value);S.set('cfg',get());location.reload()};
 $('#ers').onclick=()=>{localStorage.removeItem('fmm_cfg');location.reload()};
 $('#eex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(get())]));a.download='museum-config.json';a.click()};
 $('#eim').onchange=e=>{const r=new FileReader();r.onload=()=>{try{S.set('cfg',JSON.parse(r.result));location.reload()}catch{alert('Invalid file')}};r.readAsText(e.target.files[0])}})}
if(CFG.tagline)document.querySelector('#welcome p').textContent=CFG.tagline;
(()=>{try{
let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');
x.fillStyle='#E8DCC8';x.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const px=rnd()*512,py=rnd()*512,r=40+rnd()*90,g=x.createRadialGradient(px,py,0,px,py,r),l=rnd()>.5;g.addColorStop(0,l?'rgba(255,248,235,.22)':'rgba(190,160,120,.14)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)}
for(let i=0;i<16;i++){x.beginPath();let px=rnd()*512,py=rnd()*512;x.moveTo(px,py);for(let k=0;k<3;k++){x.bezierCurveTo(px+(rnd()-.5)*200,py+(rnd()-.5)*200,px+(rnd()-.5)*200,py+(rnd()-.5)*200,px=rnd()*512,py=rnd()*512)}x.strokeStyle='rgba('+(165+rnd()*20|0)+','+(125+rnd()*20|0)+','+(85+rnd()*20|0)+','+(.18+rnd()*.25)+')';x.lineWidth=.6+rnd()*1.6;x.stroke()}
x.strokeStyle='#bfae92';x.lineWidth=3;x.strokeRect(0,0,512,512);
const base=new THREE.CanvasTexture(cv);base.wrapS=base.wrapT=THREE.RepeatWrapping;base.anisotropy=4;
const fl=[];
sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters;if(p&&Math.abs(p.height-.06)<.001)fl.push(o)}});
fl.forEach(o=>{const p=o.geometry.parameters,t=base.clone();t.needsUpdate=true;t.repeat.set(p.width/4,p.depth/4);o.material.dispose();o.material=new THREE.MeshPhongMaterial({map:t,color:0xffffff,specular:0x666655,shininess:90})});
console.log('Marble floors: '+fl.length);
}catch(e){alert('floor error: '+e.message)}})();