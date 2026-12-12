(()=>{
let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');
x.fillStyle='#E8DCC8';x.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const px=rnd()*512,py=rnd()*512,r=40+rnd()*90,g=x.createRadialGradient(px,py,0,px,py,r),l=rnd()>.5;g.addColorStop(0,l?'rgba(255,248,235,.22)':'rgba(190,160,120,.14)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,512,512)}
for(let i=0;i<16;i++){x.beginPath();let px=rnd()*512,py=rnd()*512;x.moveTo(px,py);for(let k=0;k<3;k++){x.bezierCurveTo(px+(rnd()-.5)*200,py+(rnd()-.5)*200,px+(rnd()-.5)*200,py+(rnd()-.5)*200,px=rnd()*512,py=rnd()*512)}x.strokeStyle=`rgba(${165+rnd()*20|0},${125+rnd()*20|0},${85+rnd()*20|0},${.18+rnd()*.25})`;x.lineWidth=.6+rnd()*1.6;x.stroke()}
x.strokeStyle='#bfae92';x.lineWidth=3;x.strokeRect(0,0,512,512);
const base=new THREE.CanvasTexture(cv);base.wrapS=base.wrapT=THREE.RepeatWrapping;base.anisotropy=4;
const floors=sc.children.filter(o=>o.isMesh&&o.geometry.type=='BoxGeometry'&&Math.abs(o.geometry.parameters.height-.06)<1e-4);
for(let i=0;i<18;i++){
 const r=RC(i),f=floors.find(o=>Math.abs(o.position.x-r.x)<.01&&Math.abs(o.position.z-r.z)<.01&&Math.abs(o.position.y-(r.y+.03))<.01);
 if(!f)continue;
 const t=base.clone();t.needsUpdate=true;t.repeat.set((r.w-.5)/4,(r.d-.5)/4);
 f.material.dispose();
 f.material=new THREE.MeshPhongMaterial({map:t,color:0xffffff,specular:0x666655,shininess:90});
}
})();
